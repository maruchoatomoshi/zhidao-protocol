import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace

from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

from zhidao_v4.db import connect_database
from zhidao_v4.participant_cards import register_cards


class MedalTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        app = FastAPI()
        app.state.db_path = Path(tmp.name)/"test.db"
        self.db = connect_database(app.state.db_path)
        self.addCleanup(self.db.close)
        self.db.executescript("""
        CREATE TABLE v4_seasons(id,name,timezone,status);
        INSERT INTO v4_seasons VALUES(1,'Hainan','Asia/Shanghai','active'),(2,'Other','Asia/Shanghai','active');
        CREATE TABLE v4_accounts(id,display_name,status);
        INSERT INTO v4_accounts VALUES(1,'A','active'),(2,'B','active');
        CREATE TABLE v4_season_memberships(id,season_id,account_id,status);
        INSERT INTO v4_season_memberships VALUES(1,1,1,'active'),(2,1,2,'active'),(3,2,2,'active');
        CREATE TABLE v4_groups(id,name,status);
        CREATE TABLE v4_group_memberships(season_membership_id,group_id,left_at,membership_role);
        CREATE TABLE v4_role_assignments(account_id,role_code,revoked_at);
        CREATE TABLE v4_case_wallets(season_id,account_id,stars,scans,rep);
        INSERT INTO v4_case_wallets VALUES(1,1,25,1,40);
        CREATE TABLE v4_audit_log(season_id,entity_id,entity_type,action,after_json);
        CREATE TABLE v4_diary_ratings(season_id,account_id,entry_date,stars DEFAULT 3,bonus DEFAULT 0,revision DEFAULT 1);
        CREATE TABLE v4_game_participation(season_id,account_id,game,stamp);
        CREATE TABLE v4_economy_operations(id INTEGER PRIMARY KEY,season_id,account_id,operation,
            stars_delta DEFAULT 0,rep_delta DEFAULT 0,scans_delta DEFAULT 0,details_json DEFAULT '{}',
            created_at DEFAULT '2027-01-03T11:00:00Z');
        """)
        self.staff = False

        def reader():
            if not self.staff:
                raise HTTPException(403)

        register_cards(app,reader,lambda: SimpleNamespace(account_id=1))
        self.client = TestClient(app)
        self.addCleanup(self.client.close)
        self.url = "/api/v4/seasons/1/medals"

    def mine(self):
        r = self.client.get(self.url)
        self.assertEqual(r.status_code,200)
        return r.json()

    def test_isolation_and_secrets(self):
        self.db.execute("INSERT INTO v4_game_participation VALUES(1,2,'spy','2027-01-01'),(2,1,'spy','2027-01-01')")
        result = self.client.get(self.url+"?account_id=2").json()
        self.assertEqual(result["earned"],0)
        self.assertEqual(result["items"][-3:], [dict(secret=True,earned=False)]*3)
        self.assertEqual(self.client.get("/api/v4/admin/cards/1").status_code,403)
        self.assertEqual(self.client.get("/api/v4/seasons/2/medals").status_code,403)
        self.db.execute("UPDATE v4_seasons SET status='archived'")
        self.db.execute("UPDATE v4_season_memberships SET status='completed'")
        self.assertEqual(self.mine()["earned"],0)
        self.db.execute("UPDATE v4_season_memberships SET status='removed'")
        self.assertEqual(self.client.get(self.url).status_code,403)

    def test_local_day_and_repeated_games(self):
        for game, stamp in [('spy','2027-01-01T15:59:59Z'),('spy','2027-01-01T16:00:00Z'),
                            ('spy','2027-01-01T17:00:00Z'),('capture','2027-01-02')]:
            self.db.execute("INSERT INTO v4_game_participation VALUES(1,1,?,?)",(game,stamp))
        items = self.mine()["items"]
        self.assertEqual([i["progress"] for i in items[4:6]],[2,2])
        self.assertFalse(items[9]["earned"])
        self.db.execute("INSERT INTO v4_game_participation VALUES(1,1,'market','2027-01-02T03:00:00Z')")
        self.assertTrue(self.mine()["items"][9]["earned"])

    def test_streak_and_immutable_balance(self):
        for day in [1,2,4,5,6,7,8]:
            self.db.execute("INSERT INTO v4_diary_ratings(season_id,account_id,entry_date) VALUES(1,1,?)",
                            (f"2027-01-{day:02}",))
        self.assertFalse(self.mine()["items"][10]["earned"])
        self.db.execute("INSERT INTO v4_diary_ratings(season_id,account_id,entry_date) VALUES(1,1,'2027-01-03')")
        for day in range(1,6):
            for game in ("spy","duel","agent"):
                self.db.execute("INSERT INTO v4_game_participation VALUES(1,1,?,?)",(game,f"2027-01-0{day}T08:00:00Z"))
        for op in ["case.open"]*5+["shop.buy"]:
            self.db.execute("INSERT INTO v4_economy_operations(season_id,account_id,operation) VALUES(1,1,?)",(op,))
        before = list(self.db.iterdump())
        self.assertEqual(self.mine()["earned"],12)
        self.assertEqual(self.mine()["earned"],12)
        self.staff = True
        roster = self.client.get("/api/v4/admin/cards/1").json()
        self.assertEqual([m["total"] for m in roster["medals"]],[1]*12)
        self.assertEqual([p["medals"] for p in roster["people"]],[12,0])
        detail = self.client.get("/api/v4/admin/cards/1/1").json()
        self.assertEqual(detail["medals"]["earned"],12)
        self.assertEqual(before,list(self.db.iterdump()))
