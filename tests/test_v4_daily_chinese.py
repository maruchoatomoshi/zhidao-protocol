import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from datetime import date, timedelta
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from fastapi import FastAPI, Header, HTTPException
from fastapi.testclient import TestClient

from zhidao_v4.daily_chinese import register_daily_chinese
from zhidao_v4.daily_lessons import LESSONS
from zhidao_v4.db import connect_database


class DailyChineseTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        app = FastAPI()
        app.state.db_path = Path(tmp.name)/"test.db"
        self.db = connect_database(app.state.db_path)
        self.addCleanup(self.db.close)
        self.db.executescript("""
        CREATE TABLE v4_seasons(id INTEGER PRIMARY KEY,name,timezone,status,starts_on,ends_on);
        INSERT INTO v4_seasons VALUES(1,'Hainan','Asia/Shanghai','active','2027-01-01','2027-01-18');
        CREATE TABLE v4_accounts(id INTEGER PRIMARY KEY);
        INSERT INTO v4_accounts VALUES(1),(2);
        CREATE TABLE v4_season_memberships(season_id,account_id,status);
        INSERT INTO v4_season_memberships VALUES(1,1,'active'),(1,2,'active');
        """)
        sql = Path(__file__).resolve().parents[1]/"migrations/v4/0034_daily_chinese.sql"
        self.db.executescript(sql.read_text())
        self.actor = 1

        def current():
            return SimpleNamespace(account_id=self.actor)

        def csrf(x_csrf_token: str = Header(default="")):
            if x_csrf_token != "valid":
                raise HTTPException(403)
            return current()

        register_daily_chinese(app,current,csrf)
        self.client = TestClient(app,headers={"X-CSRF-Token":"valid"})
        self.addCleanup(self.client.close)
        self.url = "/api/v4/seasons/1/daily-chinese"
        self.clock = self.enterContext(patch("zhidao_v4.daily_chinese.today",return_value=date(2027,1,1)))

    def view(self):
        r = self.client.get(self.url)
        self.assertEqual(r.status_code,200)
        return r.json()

    def answer(self, data, i):
        lesson = LESSONS[data["lesson"]]
        values = ([lesson[4][0]],lesson[6],[lesson[8][0]])[i]
        return dict(day=data["day"],lesson=data["lesson"],task=i,
                    choices=[data["tasks"][i]["options"].index(v) for v in values])

    def complete(self):
        data = self.view()
        for i in range(3):
            self.assertFalse(data["tasks"][i]["solution"])
            cmd = self.answer(data,i)
            reply = self.client.post(self.url,json=cmd)
            self.assertTrue(reply.json()["correct"])
        return reply.json()

    def test_all_days(self):
        self.assertEqual(len(LESSONS),18)
        for day in range(18):
            self.clock.return_value = date(2027,1,1)+timedelta(days=day)
            result = self.complete()
            self.assertEqual(result["lesson"],day)
            self.assertEqual(len(result["stamps"]),day+1)
            self.assertEqual(result["streak"],day+1)
        self.clock.assert_called_with("Asia/Shanghai")
        self.clock.return_value = date(2027,1,19)
        self.assertFalse(self.view()["tasks"])
        self.assertEqual(self.view()["best"],18)

    def test_replay_and_privacy(self):
        data = self.view()
        cmd = self.answer(data,0)
        wrong = dict(cmd,choices=[(cmd["choices"][0]+1)%3])
        self.assertFalse(self.client.post(self.url,json=wrong).json()["correct"])
        self.assertFalse(self.view()["tasks"][0]["done"])
        with ThreadPoolExecutor(4) as pool:
            codes = list(pool.map(lambda _: self.client.post(self.url,json=cmd).status_code,range(4)))
        self.assertEqual(codes,[200]*4)
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM v4_daily_chinese").fetchone()[0],1)
        self.actor = 2
        self.assertFalse(self.view()["tasks"][0]["done"])
        self.assertEqual(self.client.get("/api/v4/seasons/2/daily-chinese").status_code,403)
        self.assertEqual(self.client.post(self.url,json=cmd,headers={"X-CSRF-Token":"bad"}).status_code,403)
        self.assertEqual(self.client.post(self.url,json=dict(cmd,task=1,choices=[1,1,1])).status_code,422)
        self.db.execute("UPDATE v4_seasons SET status='closed'")
        self.assertFalse(self.view()["tasks"])
        self.assertEqual(self.client.post(self.url,json=cmd).status_code,409)

    def test_time_before_subject(self):
        for day in (14,18):
            self.clock.return_value = date(2027,1,day)
            cmd = self.answer(self.view(),1)
            a,b,c = cmd["choices"]
            cmd["choices"] = [b,a,c]
            self.assertTrue(self.client.post(self.url,json=cmd).json()["correct"])

    def test_rollover(self):
        old = self.answer(self.view(),0)
        self.complete()
        self.clock.return_value = date(2027,1,2)
        self.assertEqual(self.view()["streak"],1)
        self.assertEqual(self.client.post(self.url,json=old).status_code,409)
        self.complete()
        self.clock.return_value = date(2027,1,4)
        self.assertEqual(self.view()["streak"],0)
        data = self.complete()
        self.assertEqual((data["streak"],data["best"]),(1,2))
