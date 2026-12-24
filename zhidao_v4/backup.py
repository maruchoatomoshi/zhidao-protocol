"""Копии базы V4: `python -m zhidao_v4.backup --db ... --dir ...`.

Копия снимается на ходу средствами SQLite (сервер останавливать не нужно),
проверяется и сжимается. Хранятся последние `--keep` копий; чужие файлы в
папке не трогаются. Восстановление (`--restore FILE --yes`) — только при
остановленных службах: текущая база не удаляется, а переименовывается.
"""
from __future__ import annotations

import argparse
import gzip
import os
import shutil
import sqlite3
import tempfile
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path

PATTERN = "zhidao-????????-??????.db.gz"


def _stamp() -> str:
    return datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")


def _check(path: Path) -> None:
    with closing(sqlite3.connect(path)) as conn:
        result = conn.execute("PRAGMA integrity_check").fetchone()[0]
    if result != "ok":
        raise SystemExit(f"Проверка копии не пройдена: {result}")


def backup(db: Path, folder: Path, keep: int) -> Path:
    if not db.is_file():
        raise SystemExit(f"База не найдена: {db}")
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    target = folder / f"zhidao-{_stamp()}.db.gz"
    with tempfile.TemporaryDirectory(dir=folder) as temporary:
        raw = Path(temporary) / "copy.db"
        with closing(sqlite3.connect(f"{db.resolve().as_uri()}?mode=ro", uri=True, timeout=30)) as source, \
                closing(sqlite3.connect(raw)) as copy:
            source.backup(copy)
        _check(raw)
        packed = Path(temporary) / "copy.db.gz"
        with raw.open("rb") as plain, gzip.open(packed, "wb") as out:
            shutil.copyfileobj(plain, out)
        os.chmod(packed, 0o600)
        os.replace(packed, target)
    for old in sorted(folder.glob(PATTERN))[:-keep]:
        old.unlink()
    return target


def restore(db: Path, source: Path) -> Path | None:
    """Ставит копию на место базы. Возвращает, куда убрана прежняя база."""
    if not source.is_file():
        raise SystemExit(f"Копия не найдена: {source}")
    fresh = db.with_name(db.name + ".restoring")
    with gzip.open(source, "rb") as packed, fresh.open("wb") as out:
        shutil.copyfileobj(packed, out)
    _check(fresh)
    os.chmod(fresh, db.stat().st_mode & 0o777 if db.exists() else 0o600)
    aside = None
    if db.exists():
        aside = db.with_name(f"{db.name}.before-restore-{_stamp()}")
        # Журнал WAL принадлежит прежней базе и уезжает вместе с ней.
        for suffix in ("", "-wal", "-shm"):
            old = db.with_name(db.name + suffix)
            if old.exists():
                os.replace(old, aside.with_name(aside.name + suffix))
    os.replace(fresh, db)
    return aside


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="python -m zhidao_v4.backup",
                                     description="Back up or restore the V4 database")
    parser.add_argument("--db", required=True, type=Path)
    parser.add_argument("--dir", type=Path, help="Folder for backups")
    parser.add_argument("--keep", type=int, default=120, help="How many copies to keep")
    parser.add_argument("--restore", type=Path, help="Backup file to put back")
    parser.add_argument("--yes", action="store_true", help="Confirm that the services are stopped")
    args = parser.parse_args(argv)
    if args.restore:
        if not args.yes:
            raise SystemExit("Сначала остановите zhidao-v4 и zhidao-v4-bot, затем повторите с --yes")
        aside = restore(args.db, args.restore)
        print(f"Восстановлено из {args.restore.name}." + (f" Прежняя база: {aside}" if aside else ""))
        return 0
    if not args.dir or args.keep < 1:
        raise SystemExit("Нужны --dir и --keep не меньше 1")
    target = backup(args.db, args.dir, args.keep)
    print(f"Копия: {target} ({target.stat().st_size // 1024} КБ), всего копий: "
          f"{len(list(args.dir.glob(PATTERN)))}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
