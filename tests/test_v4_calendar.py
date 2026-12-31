import tempfile
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

from tools.preview_v4_cases import seed
from zhidao_v4.api import create_app
from zhidao_v4.db import connect_database


class CalendarTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        path = Path(tmp.name) / "test.db"
        seed(path)
        self.db = connect_database(path)
        self.addCleanup(self.db.close)
        self.db.execute("UPDATE v4_seasons SET starts_on='2027-01-01', ends_on='2027-01-10'")
        self.db.execute("INSERT INTO v4_groups(id,season_id,code,name) VALUES (2,1,'other','Другие')")
        app = create_app(path, cookie_secure=False)
        self.admin, self.student = TestClient(app), TestClient(app)
        for c, login in [(self.admin,"case.operator"),(self.student,"case.student")]:
            self.addCleanup(c.close)
            auth = c.post("/api/v4/auth/login",json={"username":login,"password":"preview-only-passphrase"})
            c.headers.update({"X-CSRF-Token":auth.json()["csrf_token"]})
        self.url = "/api/v4/admin/calendar/1"
        self.public = "/api/v4/itinerary/1"
        self.entry = dict(day="2027-01-02",start="09:00",end="10:00",title="Урок",kind="lesson")

    def post(self, action, expected=200, **kw):
        rev = self.admin.get(self.url).json()["revision"]
        reply = self.admin.post(self.url,json={"action":action,"revision":rev,**kw})
        self.assertEqual(reply.status_code,expected,reply.text)
        return reply.json()

    def test_visibility_and_collisions(self):
        self.post("save",event=dict(self.entry,group=1))
        self.post("save",event=dict(self.entry,group=2,title="Скрытое событие"))
        self.post("save",409,event=self.entry)
        self.post("save",event=dict(self.entry,start="10:00",end="11:00"))
        self.assertEqual(len(self.student.get(self.public).json()["events"]),2)
        self.assertNotIn("Скрытое событие",self.student.get(self.public).text)
        self.assertNotIn("Скрытое событие",self.student.get("/api/v4/seasons").text)
        self.db.execute("UPDATE v4_group_memberships SET left_at='2099-01-01'")
        self.assertEqual(len(self.student.get(self.public).json()["events"]),1)

    def test_access(self):
        self.assertEqual(self.student.get(self.url).status_code,403)
        self.assertEqual(self.student.post(self.url,json=dict(action="pause",revision=1)).status_code,403)
        self.assertEqual(self.admin.get(self.public).status_code,403)
        self.admin.headers.pop("X-CSRF-Token")
        self.assertEqual(self.admin.post(self.url,json=dict(action="pause",revision=1)).status_code,403)

    def test_lifecycle(self):
        self.post("save",event=self.entry)
        self.post("pause")
        self.assertEqual(self.student.get(self.public).json()["events"],[])
        self.post("start",409)
        self.post("resume")
        self.assertEqual(len(self.student.get(self.public).json()["events"]),1)
        self.post("close")
        self.post("archive")
        self.post("resume",409)
        self.post("save",409,event=self.entry)
        self.assertEqual(len(self.admin.get(self.url).json()["events"]),1)

    def test_revision_and_dates(self):
        self.post("save",400,event=dict(self.entry,day="2027-01-12"))
        self.post("save",400,event=dict(self.entry,group=999))
        self.post("save",400,event=dict(self.entry,end="08:30"))
        self.post("save",event=self.entry)
        event = self.admin.get(self.url).json()["events"][0]
        self.post("save",event_id=event["id"],event=dict(self.entry,title="Другая тема"))
        self.post("pause",409,revision=1)
        self.post("pause")
        rev=self.admin.get(self.url).json()["revision"]
        reply=self.admin.patch("/api/v4/seasons/1",headers={"X-Idempotency-Key":"test-calendar-1"},
            json=dict(name="Test",starts_on="2027-01-03",ends_on="2027-01-04",expected_revision=rev))
        self.assertEqual(reply.status_code,400)
        self.post("remove",event_id=event["id"])
        self.assertEqual(self.admin.get(self.url).json()["events"],[])
