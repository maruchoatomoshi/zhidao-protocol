from __future__ import annotations

import sqlite3
import threading
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator


def connect_database(db_path: str | Path) -> sqlite3.Connection:
    conn = sqlite3.connect(str(db_path), timeout=30, isolation_level=None)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys=ON")
    conn.execute("PRAGMA busy_timeout=5000")
    return conn


# Писатель в SQLite один. Без очереди тридцать одновременных нажатий опрашивают
# замок вслепую с паузами до 100 мс, и невезучий ждёт дольше busy_timeout, хотя
# сама запись занимает миллисекунды. Здесь потоки сервера ждут друг друга по
# очереди; busy_timeout остаётся для чужих процессов (резервная копия, скрипты).
WRITE_WAIT_SECONDS = 20
_writer = threading.Lock()


@contextmanager
def immediate_transaction(conn: sqlite3.Connection) -> Iterator[None]:
    if not _writer.acquire(timeout=WRITE_WAIT_SECONDS):
        raise sqlite3.OperationalError("database is locked")
    try:
        conn.execute("BEGIN IMMEDIATE")
        try:
            yield
        except Exception:
            conn.execute("ROLLBACK")
            raise
        else:
            conn.execute("COMMIT")
    finally:
        _writer.release()
