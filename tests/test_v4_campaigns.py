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
        db.execute("ALTER TABLE v4_seasons ADD COLUMN metadata_json TEXT")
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

    def test_promotions_in_inbox(self):
        import json
        event = dict(title="Скидка", start=self.item["starts"], end=self.item["ends"],
                     kind="sale", percent=20, item="gift")
        self.db.execute("UPDATE v4_seasons SET metadata_json=?", (json.dumps({"promotions":[event]}),))
        self.assertEqual(visible(self.db,3), [])
        row, = visible(self.db,2)
        self.assertTrue(row["single"])
        self.assertEqual(row["percent"], 20)
        self.assertFalse(row["live"])
        self.now.return_value = event["end"]
        self.assertEqual(visible(self.db,2), [])

    def test_limits(self):
        for end in ("2027-01-19T13:00","2027-01-02T18:00","2027-01-03T25:00"):
            self.assertEqual(self.client.post(self.url,json=dict(self.item,ends=end)).status_code,422)
        self.assertEqual(self.client.post(self.url,json=dict(self.item,multiplier=2)).status_code,422)
        self.allowed = False
        self.assertEqual(self.client.get(self.url).status_code,403)
        self.assertEqual(self.client.post(self.url,json=self.item).status_code,403)

    def test_inbox_and_economy_share_window(self):
        import json
        from zhidao_v4 import shop, cases
        timer = self.enterContext(patch("zhidao_v4.promotions.clock"))
        self.db.execute("""CREATE TABLE v4_shop_stock(season_id,shop_day,item_code,stock,sold,
                         PRIMARY KEY(season_id,shop_day,item_code))""")
        group = shop.catalogue()["sets"][0]
        code = group["codes"][0]
        name = shop.items_by_code()[code]["name_ru"]
        window = dict(start=self.item["starts"], end=self.item["ends"], title="Праздник")
        sale = dict(window, id="s", kind="sale", item=code, percent=50, product=name)
        bonus = dict(window, id="b", kind="double")
        baseline = shop.offers({"metadata_json":"{}"})
        def prizes(data):
            return [p["reward"] for tier in data["tiers"] for p in tier["prizes"]]
        regular = prizes(cases.rules())
        self.assertTrue(any(r["kind"] == "stars" for r in regular))
        for target in (code, ""):
            sale.update(item=target, product=name if target else "")
            meta = json.dumps({"promotions":[sale,bonus]})
            self.db.execute("UPDATE v4_seasons SET metadata_json=? WHERE id=1", (meta,))
            season = self.db.execute("SELECT * FROM v4_seasons WHERE id=1").fetchone()
            for now, live in [("2027-01-02T17:59",False),(window["start"],True),
                              ("2027-01-03T00:59",True),(window["end"],False)]:
                timer.return_value = self.now.return_value = now
                rows = visible(self.db,2)
                if now == window["end"]:
                    self.assertEqual(rows, [])
                else:
                    self.assertEqual([r["live"] for r in rows], [live,live])
                    self.assertEqual(rows[0]["product"],sale["product"])
                stock = shop._ensure_stock(self.db,season,now[:10],group)
                self.assertIn(code,stock)
                for key, item in stock.items():
                    price = baseline[key]["price"]
                    expected = max(1,price//2) if live and target in ("",key) else price
                    self.assertEqual(item["price"],expected)
                expected = [dict(r,amount=r["amount"]*2) if live and r["kind"]=="stars" else r
                            for r in regular]
                self.assertEqual(prizes(cases.season_rules(season)),expected)
