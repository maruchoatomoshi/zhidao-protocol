import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

from tools.preview_v4_cases import seed
from zhidao_v4.api import create_app
from zhidao_v4.availability import Settings, evaluate
from zhidao_v4.db import connect_database


class AvailabilityTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        path = Path(tmp.name) / "test.db"
        seed(path)
        self.db = connect_database(path)
        self.addCleanup(self.db.close)
        self.db.execute("""UPDATE v4_seasons SET metadata_json='{"trip_events":[{"id":"keep"}]}'""")
        app = create_app(path, cookie_secure=False)
        self.admin, self.student = TestClient(app), TestClient(app)
        for c, login in [(self.admin,"case.operator"),(self.student,"case.student")]:
            self.addCleanup(c.close)
            auth = c.post("/api/v4/auth/login",json={"username":login,"password":"preview-only-passphrase"})
            c.headers.update({"X-CSRF-Token":auth.json()["csrf_token"]})
        self.url = "/api/v4/admin/availability/1"
        self.payload = self.admin.get(self.url).json()
        self.cmd = {k:self.payload[k] for k in ("revision","settings")}
        self.rules = self.cmd["settings"]

    def save(self):
        r = self.admin.put(self.url,json=self.cmd)
        self.assertEqual(r.status_code,200,r.text)

    def test_windows_and_night(self):
        self.rules["night"] = {"start":"22:00","end":"07:00"}
        self.rules["rating"]["hours"] = {"start":"20:00","end":"03:00"}
        policy = Settings.model_validate(self.rules)
        self.assertNotIn("games",evaluate(policy,"21:59"))
        self.assertIn("games",evaluate(policy,"22:00"))
        self.assertIn("games",evaluate(policy,"06:59"))
        self.assertNotIn("games",evaluate(policy,"07:00"))
        self.assertNotIn("rating",evaluate(policy,"02:59"))
        self.assertIn("rating",evaluate(policy,"03:00"))
        self.assertNotIn("diary",evaluate(policy,"23:59"))
        self.save()
        with patch("zhidao_v4.availability.datetime") as dt:
            dt.now.return_value.strftime.return_value = "23:00"
            self.assertEqual(self.student.get("/api/v4/games/rooms/current").status_code,403)
            self.assertEqual(str(dt.now.call_args.args[0]),"Asia/Shanghai")

    def test_admin_only_and_csrf(self):
        self.assertEqual(self.student.get(self.url).status_code,403)
        self.assertEqual(self.student.put(self.url,json=self.cmd).status_code,403)
        self.admin.headers.pop("X-CSRF-Token")
        self.assertEqual(self.admin.put(self.url,json=self.cmd).status_code,403)

    def test_defaults_conflict_and_preservation(self):
        self.assertEqual(self.student.get("/api/v4/availability").json()["denied"],{})
        self.rules["shop"]["enabled"]=False
        self.save()
        self.assertEqual(self.admin.put(self.url,json=self.cmd).status_code,409)
        stored=json.loads(self.db.execute("SELECT metadata_json FROM v4_seasons").fetchone()[0])
        self.assertEqual(stored["trip_events"],[{"id":"keep"}])
        self.assertEqual(self.db.execute("SELECT count(*) FROM v4_audit_log WHERE action='season.availability'").fetchone()[0],1)

    def test_block_api_not_wallet(self):
        for name in ("cases","shop","rating","games","diary"):
            self.rules[name]["enabled"]=False
        self.save()
        for path in ["cases/state","shop","rep/board","diary/leaderboard","diary/mine","virus"]:
            self.assertEqual(self.student.get("/api/v4/seasons/1/"+path).status_code,403,path)
        for path in ["seasons/1/cases/open","seasons/1/shop/buy","seasons/1/diary/ratings",
                     "games/rooms","agent/join","market/join","zombie/join","royale/join",
                     "capture/duel/answer","sabotage/join","story/code/answer"]:
            self.assertEqual(self.student.post("/api/v4/"+path,json={}).status_code,403,path)
        self.assertEqual(self.student.get("/api/v4/seasons/1/balance").json()["scans"],7)
        self.assertEqual(self.admin.get("/api/v4/availability").json()["denied"],{})
        self.assertEqual(self.admin.get("/api/v4/games/rooms/current").status_code,200)
        self.assertEqual(self.student.get("/api/v4/cases/context").status_code,200)

    def test_independent_diary(self):
        self.rules["rating"]["enabled"]=False
        self.save()
        self.assertEqual(self.student.get("/api/v4/seasons/1/diary/mine").status_code,200)
        self.assertEqual(self.student.get("/api/v4/seasons/1/diary/leaderboard").status_code,403)

    def test_bad_period_and_archive(self):
        self.rules["night"]={"start":"08:00","end":"08:00"}
        self.assertEqual(self.admin.put(self.url,json=self.cmd).status_code,422)
        self.rules["night"]=None
        self.db.execute("UPDATE v4_seasons SET status='archived'")
        self.assertEqual(self.admin.put(self.url,json=self.cmd).status_code,409)
