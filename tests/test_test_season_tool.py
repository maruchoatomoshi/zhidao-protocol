"""tools/test_season.py: создаёт полигон, не трогает боевой сезон и закрывается."""
import argparse
import tempfile
import unittest
from pathlib import Path

from tools import test_season
from zhidao_v4.bootstrap import bootstrap_system_admin
from zhidao_v4.db import connect_database


class TestSeasonTool(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.db = Path(self.dir.name) / "z.db"
        bootstrap_system_admin(self.db, username="architect", password="correct horse battery staple", display_name="A")

    def tearDown(self):
        self.dir.cleanup()

    def args(self, **kw):
        base = dict(db=str(self.db), code="hainan-test", apply=True, people=["maria:Мария"], start=None,
                    password_length=12, credentials_out=str(Path(self.dir.name) / "c.csv"))
        base.update(kw)
        return argparse.Namespace(**base)

    def rows(self, query):
        conn = connect_database(self.db)
        try:
            return conn.execute(query).fetchall()
        finally:
            conn.close()

    def test_plan_writes_nothing_and_real_season_is_refused(self):
        test_season.cmd_create(self.args(apply=False))
        self.assertEqual(self.rows("SELECT * FROM v4_seasons WHERE code='hainan-test'"), [])
        with self.assertRaises(SystemExit):
            test_season.cmd_create(self.args(code="hainan-v4"))

    def test_create_enrols_and_close_deactivates_without_deleting(self):
        test_season.cmd_create(self.args())
        season = self.rows("SELECT * FROM v4_seasons WHERE code='hainan-test'")[0]
        self.assertEqual(season["status"], "active")
        self.assertEqual(self.rows(f"SELECT COUNT(*) AS n FROM v4_season_memberships WHERE season_id={season['id']}")[0]["n"], 1)
        creds = (Path(self.dir.name) / "c.csv")
        self.assertEqual(oct(creds.stat().st_mode & 0o777), "0o600")
        self.assertIn("maria", creds.read_text(encoding="utf-8"))
        test_season.cmd_close(self.args())
        self.assertEqual(self.rows("SELECT status FROM v4_seasons WHERE code='hainan-test'")[0]["status"], "closed")
        self.assertEqual(self.rows(f"SELECT COUNT(*) AS n FROM v4_season_memberships WHERE season_id={season['id']}")[0]["n"], 1)
