import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

from zhidao_v4.campaigns import register_campaigns, visible
from zhidao_v4.db import connect_database


class CampaignTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        app = FastAPI()
        app.state.db_path = Path(tmp.name)/"test.db"
        db = self.db = connect_database(app.state.db_path)
        self.addCleanup(db.close)
        db.executescript("""
        CREATE TABLE v4_seasons(id INTEGER PRIMARY KEY,name,status,timezone,starts_on,ends_on);
        INSERT INTO v4_seasons VALUES(1,'Hainan','active','Asia/Shanghai','2027-01-01','2027-01-18');
        INSERT INTO v4_seasons SELECT 2,name,'draft',timezone,starts_on,ends_on FROM v4_seasons;
        CREATE TABLE v4_accounts(id INTEGER PRIMARY KEY);
        INSERT INTO v4_accounts VALUES(1);
        CREATE TABLE v4_season_memberships(account_id,season_id,status);
        INSERT INTO v4_season_memberships VALUES(2,1,'active'),(3,2,'active');
        CREATE TABLE v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id);
        """)
        db.executescript((Path(__file__).resolve().parents[1]/"migrations/v4/0033_campaigns.sql").read_text())
        self.allowed = True
        def principal():
            if not self.allowed:
                raise HTTPException(403)
            return SimpleNamespace(account_id=1)
        register_campaigns(app, principal, principal)
        self.client = TestClient(app)
        self.addCleanup(self.client.close)
        self.url = "/api/v4/admin/campaigns/1"
        self.client.headers["X-Idempotency-Key"] = "campaign-123456"
        self.item = dict(title="Праздник", body="Сбор", kind="holiday",
                         starts="2027-01-02T18:00", ends="2027-01-03T01:00")
        self.now = self.enterContext(patch("zhidao_v4.campaigns.clock", return_value="2027-01-01T10:00"))

    def test_lifecycle(self):
        for _ in range(2):
            self.assertEqual(self.client.post(self.url,json=self.item).json(), {"id":1})
        self.assertEqual(visible(self.db,2), [])
        self.assertEqual(self.client.post(self.url,json=dict(self.item,title="Другое")).status_code,409)
        self.assertEqual(self.client.post("/api/v4/admin/campaigns/2/1/publish").status_code,404)
        for _ in range(2):
            self.assertEqual(self.client.post(self.url+"/1/publish").status_code,200)
        self.assertFalse(visible(self.db,2)[0]["live"])
        self.assertEqual(visible(self.db,3), [])
        self.now.return_value = self.item["starts"]
        self.assertTrue(visible(self.db,2)[0]["live"])
        self.db.execute("UPDATE v4_seasons SET status='draft'")
        self.assertEqual(visible(self.db,2), [])
        self.db.execute("UPDATE v4_seasons SET status='active' WHERE id=1")
        self.now.return_value = self.item["ends"]
        self.assertEqual(visible(self.db,2), [])
        self.now.return_value = self.item["starts"]
        self.assertEqual(self.client.post(self.url+"/1/cancel").status_code,200)
        self.assertEqual(visible(self.db,2), [])
        self.assertEqual(self.client.post(self.url+"/1/publish").status_code,409)
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM v4_audit_log").fetchone()[0],3)

    def test_limits(self):
        for end in ("2027-01-19T13:00","2027-01-02T18:00","2027-01-03T25:00"):
            self.assertEqual(self.client.post(self.url,json=dict(self.item,ends=end)).status_code,422)
        self.assertEqual(self.client.post(self.url,json=dict(self.item,multiplier=2)).status_code,422)
        self.allowed = False
        self.assertEqual(self.client.get(self.url).status_code,403)
        self.assertEqual(self.client.post(self.url,json=self.item).status_code,403)
