from __future__ import annotations

import sqlite3
import tempfile
import threading
import time
import unittest
from pathlib import Path
from unittest import mock

from fastapi.testclient import TestClient

from zhidao_v4 import db
from zhidao_v4.api import create_app
from zhidao_v4.db import connect_database, immediate_transaction


class WriteQueueTests(unittest.TestCase):
    """Тридцать детей нажимают разом: запись ждёт своей очереди, а не падает."""

    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.path = Path(self.dir.name) / "queue.db"

    def tearDown(self):
        self.dir.cleanup()

    def test_thirty_writers_all_get_through_even_when_the_wait_beats_busy_timeout(self):
        conn = connect_database(self.path)
        conn.execute("PRAGMA journal_mode=WAL")
        conn.execute("CREATE TABLE hits(n INTEGER)")
        # conn держим открытым: закрытие последнего соединения убирает WAL под
        # исключительным замком, и ожидание в 1 мс ниже спотыкалось бы о него.
        errors, gate = [], threading.Barrier(30)

        def press(number):
            own = connect_database(self.path)
            own.execute("PRAGMA busy_timeout=1")          # сам SQLite здесь никого бы не дождался
            try:
                gate.wait()
                with immediate_transaction(own):
                    time.sleep(0.005)
                    own.execute("INSERT INTO hits VALUES (?)", (number,))
            except sqlite3.OperationalError as error:
                errors.append(error)
            finally:
                own.close()

        threads = [threading.Thread(target=press, args=(n,)) for n in range(30)]
        [t.start() for t in threads]
        [t.join() for t in threads]
        self.assertEqual((errors, conn.execute("SELECT COUNT(*) FROM hits").fetchone()[0]), ([], 30))
        conn.close()

    def test_a_failed_write_lets_the_next_one_in(self):
        conn = connect_database(self.path)
        conn.execute("CREATE TABLE hits(n INTEGER)")
        with self.assertRaises(ValueError):
            with immediate_transaction(conn):
                conn.execute("INSERT INTO hits VALUES (1)")
                raise ValueError
        with immediate_transaction(conn):
            conn.execute("INSERT INTO hits VALUES (2)")
        self.assertEqual([r[0] for r in conn.execute("SELECT n FROM hits")], [2])
        conn.close()

    def test_overload_answers_in_words_not_with_a_crash(self):
        app = create_app(self.path, cookie_secure=False, session_hours=1)
        with TestClient(app, raise_server_exceptions=False) as client, \
                mock.patch.object(db, "WRITE_WAIT_SECONDS", 0.05), db._writer:
            answer = client.post("/api/v4/auth/login", json={"username": "nobody", "password": "12345678"})
            self.assertIn(answer.status_code, (401, 503))

            @app.get("/api/v4/test-write")
            def write():
                own = connect_database(self.path)
                try:
                    with immediate_transaction(own):
                        return {}
                finally:
                    own.close()

            answer = client.get("/api/v4/test-write")
        self.assertEqual(answer.status_code, 503)
        self.assertIn("Попробуй ещё раз", answer.json()["detail"])


if __name__ == "__main__":
    unittest.main()
