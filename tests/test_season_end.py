"""tools/season_end.py: окончание запущенного сезона меняется и остаётся в AuditLog."""

import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))

import season_end  # noqa: E402
from zhidao_v4.db import connect_database  # noqa: E402
from zhidao_v4.migrations import apply_migrations  # noqa: E402


class SeasonEndTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        path = Path(self.tmp.name) / "s.db"
        apply_migrations(path)
        self.conn = connect_database(path)
        self.conn.execute("""INSERT INTO v4_seasons(id, code, name, status, starts_on, ends_on, timezone, metadata_json)
                             VALUES (1,'hainan','Hainan','active','2027-01-03','2027-01-18','Asia/Shanghai',
                                     '{"trip_events": [{"day": "2027-01-17"}]}')""")

    def tearDown(self):
        self.conn.close()
        self.tmp.cleanup()

    def test_end_date_changes_only_when_nothing_is_left_behind(self):
        with self.assertRaises(ValueError):
            season_end.set_end(self.conn, 1, "2027-01-16")          # событие на 17-е
        self.conn.execute("UPDATE v4_seasons SET metadata_json='{}'")
        with self.assertRaises(ValueError):
            season_end.set_end(self.conn, 1, "2027-01-01")
        self.assertEqual(season_end.set_end(self.conn, 1, "2027-01-16"), ("2027-01-18", "2027-01-16"))
        self.assertEqual(self.conn.execute("SELECT ends_on FROM v4_seasons").fetchone()[0], "2027-01-16")
        self.assertEqual(self.conn.execute("SELECT COUNT(*) FROM v4_audit_log WHERE action='season.end_date'").fetchone()[0], 1)


if __name__ == "__main__":
    unittest.main()
