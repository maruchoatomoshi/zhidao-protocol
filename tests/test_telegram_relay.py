import os
import sqlite3
import tempfile
import time
import unittest
from datetime import datetime, timezone
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient
from zhidao_v4.telegram_relay import PREFIX, Relay, register_relay, max_notice

class RelayTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        p = Path(self.temp.name)
        self.core = p/"core.db"
        self.env = dict(RELAY_ENABLED="yes",RELAY_STAFF_INFORMED="yes",RELAY_END_UNIX=str(int(time.time())+3600),
            RELAY_SECRET="s"*48,RELAY_INGEST_SECRET="i"*48,RELAY_SEASON_ID="1",
            RELAY_STAFF_IDS="11,12,13,14",RELAY_RECIPIENT_IDS="21,22",RELAY_DB_PATH=str(p/"relay.db"))
        with sqlite3.connect(self.core) as c:
            c.executescript("""
            CREATE TABLE v4_accounts(id INTEGER,status TEXT);
            CREATE TABLE v4_season_memberships(account_id INTEGER,season_id INTEGER,status TEXT);
            CREATE TABLE v4_seasons(id INTEGER,status TEXT);
            CREATE TABLE v4_notices(id INTEGER,season_id INTEGER,author_id INTEGER,audience TEXT,title TEXT,body TEXT,created_at TEXT);
            CREATE TABLE v4_notice_recipients(notice_id INTEGER,account_id INTEGER);
            INSERT INTO v4_seasons VALUES(1,'draft'),(2,'active');
            """)
            for id in (11,12,13,14,21,22,23):
                c.execute("INSERT INTO v4_accounts VALUES(?,'active')",(id,))
                c.execute("INSERT INTO v4_season_memberships VALUES(?,1,'active')",(id,))
        self.relay = Relay(self.env,self.core)
        app = FastAPI()
        app.state.db_path = self.core
        with patch.dict(os.environ,self.env):
            register_relay(app)
        self.client = TestClient(app)
        self.header = {"Authorization":"Bearer "+self.env["RELAY_SECRET"]}
        self.ingest_header = {"Authorization":"Bearer "+self.env["RELAY_INGEST_SECRET"]}

    def post(self,name,data=None,header=None):
        return self.client.post(PREFIX+"/"+name,json=data or {},headers=header or self.header)

    def bind(self,account,chat):
        code = self.relay.issue(account)
        self.assertEqual(self.post("pair",{"code":code,"chat_id":chat}).json(),{"accepted":True})
        self.assertEqual(self.post("pair",{"code":code,"chat_id":chat}).json(),{"accepted":False})
        return code

    def notice(self,nid=1,author=11,season=1,audience="До старта · вся поездка",title="#орг",body="Обед в 12:00",targets=(21,22,23),stamp=None):
        with sqlite3.connect(self.core) as c:
            c.execute("INSERT INTO v4_notices VALUES(?,?,?,?,?,?,?)",(nid,season,author,audience,title,body,stamp or datetime.now(timezone.utc).isoformat()))
            c.executemany("INSERT INTO v4_notice_recipients VALUES(?,?)",[(nid,t) for t in targets])

    def claim(self):
        r=self.post("claim")
        self.assertEqual(r.status_code,200,r.text)
        return r.json()["job"]

    def ack(self,job,outcome,**kw):
        return self.post("ack",dict(id=job["id"],claim_token=job["claim_token"],outcome=outcome,**kw))

    def test_auth_and_opt_in_scope(self):
        self.assertEqual(self.post("claim",header={"Authorization":"Bearer wrong"}).status_code,403)
        with self.assertRaises(ValueError): self.relay.issue(23)
        self.bind(21,"101")
        self.assertIsNone(self.claim())
        self.relay.approve(21,"101")
        time.sleep(.01)
        self.notice()
        self.notice(2,author=23)
        self.notice(3,season=2)
        self.notice(4,audience="Группа · test")
        self.notice(5,body="Сообщение с именами")
        self.notice(6,targets=(22,))
        self.notice(7,title="Not marked")
        job=self.claim()
        self.assertEqual((job["chat_id"],job["text"]),("101","Обед в 12:00"))
        self.assertEqual(self.ack(job,"sent").status_code,200)
        self.assertEqual(self.ack(job,"sent").status_code,200)
        self.assertIsNone(self.claim())

    def test_dual_recipient_stop_unknown_retry(self):
        self.bind(21,"101"); self.bind(22,"102")
        self.relay.approve(21,"101"); self.relay.approve(22,"102")
        time.sleep(.01)
        item={"event":"a"*64,"text":"Сбор в холле в 08:00","stamp":int(time.time()*1000)}
        self.assertEqual(self.post("ingest",item).status_code,403)
        self.assertEqual(self.post("ingest",item,self.ingest_header).status_code,200)
        self.assertEqual(self.post("ingest",item,self.ingest_header).status_code,200)
        first=self.claim(); second=self.claim()
        self.assertEqual({first["chat_id"],second["chat_id"]},{"101","102"})
        self.assertEqual(self.ack(first,"retry",retry_after_seconds=1).status_code,200)
        self.assertEqual(self.ack(second,"unknown").status_code,200)
        self.assertIsNone(self.claim())
        time.sleep(1.1)
        retry=self.claim()
        self.assertEqual(retry["id"],first["id"])
        self.assertNotEqual(retry["claim_token"],first["claim_token"])
        self.assertEqual(self.ack(first,"sent").status_code,409)
        self.assertEqual(self.post("stop",{"chat_id":retry["chat_id"]}).status_code,200)
        self.assertEqual(self.ack(retry,"sent").status_code,409)
        self.assertIsNone(self.claim())

    def test_three_recipients_and_invalid_scope(self):
        env = dict(self.env, RELAY_RECIPIENT_IDS="21,22,23",
                   RELAY_DB_PATH=str(Path(self.temp.name)/"relay-three.db"))
        relay = Relay(env, self.core)
        app=FastAPI()
        app.state.db_path=self.core
        with patch.dict(os.environ,env):
            register_relay(app)
        self.relay, self.client = relay, TestClient(app)
        with sqlite3.connect(self.core) as core:
            core.execute("INSERT INTO v4_accounts VALUES(24,'active')")
            core.execute("INSERT INTO v4_season_memberships VALUES(24,1,'active')")
        with self.assertRaises(ValueError): relay.issue(24)
        for numbers in ("21", "21,22,22", "21,22,23,24"):
            with self.assertRaises(ValueError):
                Relay(dict(env, RELAY_RECIPIENT_IDS=numbers),self.core)
        for account,chat in ((21,"101"),(22,"102"),(23,"103")):
            self.bind(account,chat)
            relay.approve(account,chat)
        time.sleep(.01)
        item={"event":"b"*64,"text":"Сбор в холле в 08:00","stamp":int(time.time()*1000)}
        self.assertEqual(self.post("ingest",item,self.ingest_header).status_code,200)
        self.assertEqual(self.post("ingest",item,self.ingest_header).status_code,200)
        received = set()
        for _ in range(3):
            job=self.claim()
            received.add(job["chat_id"])
            self.assertEqual(job["text"],item["text"])
            self.assertEqual(self.ack(job,"sent").status_code,200)
        self.assertEqual(received,{"101","102","103"})
        self.assertIsNone(self.claim())

    def test_old_notice_and_ambiguous_claim(self):
        self.notice(stamp="2020-01-01T00:00:00Z")
        self.bind(21,"101"); self.relay.approve(21,"101"); time.sleep(.01)
        self.notice(2)
        job=self.claim()
        with self.relay.db() as db:
            db.execute("UPDATE jobs SET claimed=0 WHERE id=?",(job["id"],))
        self.assertIsNone(self.claim())
        with self.relay.db() as db:
            self.assertEqual(tuple(db.execute("SELECT state,text FROM jobs").fetchone()),("unknown",""))

    def test_invalid_config_and_expired_pending(self):
        app=FastAPI()
        app.state.db_path=self.core
        with patch.dict(os.environ,dict(self.env,RELAY_SECRET="bad")):
            register_relay(app)
        self.assertEqual(TestClient(app).post(PREFIX+"/claim").status_code,404)
        self.bind(21,"101")
        with self.relay.db() as db:
            db.execute("UPDATE recipients SET expires=0 WHERE account=21")
        code=self.relay.issue(21)
        self.assertEqual(self.post("pair",{"code":code,"chat_id":"102"}).json(),{"accepted":True})
        with self.assertRaises(ValueError): self.relay.approve(21,"101")
        self.relay.approve(21,"102")

    def test_reviewed_notice_marker(self):
        self.bind(21,"101"); self.relay.approve(21,"101"); time.sleep(.01)
        self.notice(1,title="#орг План",body="Увидимся после обеда.")
        self.notice(2,title="#орг План",body="https://example.com")
        self.notice(3,title="План",body="Увидимся после обеда.")
        self.assertIsNone(self.claim())
        self.relay.approve_notice(1)
        for nid in (2,3):
            with self.assertRaises(ValueError): self.relay.approve_notice(nid)
        self.assertEqual(self.claim()["text"],"План\n\nУвидимся после обеда.")

    def test_max_filter(self):
        t=int(time.time()*1000)
        u={"update_type":"message_created","timestamp":t,"message":{
            "sender":{"user_id":11,"is_bot":False},"recipient":{"chat_id":-123,"chat_type":"chat"},
            "timestamp":t,"body":{"mid":"id","text":"#орг Обед в 12:00"}}}
        self.assertEqual(max_notice(u,-123,(11,12,13,14),t)["text"],"Обед в 12:00")
        self.assertIsNone(max_notice(u,-124,(11,12,13,14),t))
        self.assertIsNone(max_notice(u,-123,(12,13,14,15),t))
        u["message"]["body"]["attachments"]=[{"type":"image"}]
        self.assertIsNone(max_notice(u,-123,(11,12,13,14),t))

    def test_max_untagged_safe_templates(self):
        t=int(time.time()*1000)
        body={"mid":"id","text":""}
        u={"update_type":"message_created","timestamp":t,"message":{
            "sender":{"user_id":11,"is_bot":False},"recipient":{"chat_id":-123,"chat_type":"chat"},
            "timestamp":t,"body":body}}
        for raw,expected in (
            ("Сбор в холле в 08:00","Сбор в холле в 08:00"),
            ("Ребята, сбор в 8:05!","Сбор в 08:05!"),
            ("завтрак в 07:30","Завтрак в 07:30"),
            ("#орг Выезд в 09:30.","Выезд в 09:30."),
        ):
            body["text"]=raw
            self.assertEqual(max_notice(u,-123,(11,12,13,14),t)["text"],expected)
        for raw in ("Обед в 12:00 для Пети","Завтра обед в 12:00","А обед в 12:00?",
                    "Сбор в 31:20","Обед в 12:00\nЗвоните маме","Ребята, привет"):
            body["text"]=raw
            self.assertIsNone(max_notice(u,-123,(11,12,13,14),t))
        body["text"]="Ужин в 18:00"
        self.assertIsNone(max_notice(u,-123,(12,13,14,15),t))
        self.assertIsNone(max_notice(u,-124,(11,12,13,14),t))
        body["attachments"]=[{"type":"image"}]
        self.assertIsNone(max_notice(u,-123,(11,12,13,14),t))

if __name__ == "__main__": unittest.main()
