"""Дата окончания уже запущенного сезона. Панель меняет даты только у черновика.

    python tools/season_end.py /var/lib/zhidao-v4/zhidao.db                 показать сезоны
    python tools/season_end.py /var/lib/zhidao-v4/zhidao.db ID 2027-01-16   поменять окончание

Меняется только ends_on одного сезона, с записью в AuditLog. На сервере запускать
от www-data, чтобы файлы -wal/-shm не достались root.
"""

from __future__ import annotations

import json
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from zhidao_v4.db import connect_database, immediate_transaction  # noqa: E402


def set_end(conn, season_id: int, ends_on: str) -> tuple[str | None, str]:
    new = date.fromisoformat(ends_on).isoformat()
    with immediate_transaction(conn):
        row = conn.execute("SELECT starts_on, ends_on, metadata_json FROM v4_seasons WHERE id=?", (season_id,)).fetchone()
        if not row:
            raise ValueError("Нет такого сезона.")
        if row["starts_on"] and new < row["starts_on"]:
            raise ValueError("Окончание раньше начала сезона.")
        late = [e["day"] for e in json.loads(row["metadata_json"] or "{}").get("trip_events", []) if e["day"] > new]
        if late:
            raise ValueError("Сначала перенесите события расписания после новой даты: " + ", ".join(sorted(set(late))))
        conn.execute("UPDATE v4_seasons SET ends_on=?, revision=revision+1 WHERE id=?", (new, season_id))
        conn.execute("""INSERT INTO v4_audit_log(actor_account_id, season_id, action, entity_type, entity_id, after_json)
                        VALUES (NULL,?,?,?,?,?)""",
                     (season_id, "season.end_date", "season", str(season_id),
                      json.dumps({"was": row["ends_on"], "now": new})))
    return row["ends_on"], new


def main(argv: list[str]) -> None:
    if len(argv) not in (1, 3) or not Path(argv[0]).is_file():
        raise SystemExit(__doc__)
    conn = connect_database(argv[0])
    try:
        if len(argv) == 3:
            try:
                was, now = set_end(conn, int(argv[1]), argv[2])
            except ValueError as error:
                raise SystemExit(str(error))
            print(f"Окончание сезона {argv[1]}: было {was}, стало {now}")
        for row in conn.execute("SELECT id, code, name, status, starts_on, ends_on FROM v4_seasons ORDER BY id"):
            print(row["id"], row["code"], row["status"], f"{row['starts_on']} — {row['ends_on']}", row["name"], sep=" | ")
    finally:
        conn.close()


if __name__ == "__main__":
    main(sys.argv[1:])
