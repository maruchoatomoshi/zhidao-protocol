import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from fastapi.testclient import TestClient
from zhidao_v4.api import create_app
from zhidao_v4.auth import provision_local_account
from zhidao_v4.bootstrap import bootstrap_system_admin
from zhidao_v4.db import connect_database, immediate_transaction

URL = "/api/v4/admin/roster"
PASS = "fixture-enrollment-only"


class EnrollmentTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        path = Path(tmp.name) / "test.db"
        bootstrap_system_admin(path, username="architect", password=PASS, display_name="Admin")
        self.db = connect_database(path)
        self.addCleanup(self.db.close)
        self.sid = self.db.execute("SELECT id FROM v4_seasons").fetchone()[0]
        self.client = TestClient(create_app(path, cookie_secure=False))
        self.addCleanup(self.client.close)
        self.login("architect", PASS)
        self.data = dict(mode="import", season=self.sid,
                         sheet="Имя;Логин;Отряд\nМаша;test.one;Море\nСаша;test.two;море")

    def login(self, name, password):
        response = self.client.post("/api/v4/auth/login", json=dict(username=name,password=password))
        self.assertEqual(response.status_code, 200)
        self.headers = {"X-CSRF-Token": response.json()["csrf_token"]}

    def send(self, code=200, **changes):
        response = self.client.post(URL, headers=self.headers, json={**self.data, **changes})
        self.assertEqual(response.status_code, code, response.text if response.status_code != 200 else "unexpected success")
        return response.json()

    def run_plan(self, **changes):
        preview = self.send(**changes)
        return self.send(review=preview["review"], **changes)

    def test_import_and_login(self):
        preview = self.send()
        self.assertNotIn("passwords", preview)
        self.assertEqual(self.db.execute("SELECT count(*) FROM v4_groups").fetchone()[0], 0)
        result = self.send(review=preview["review"])
        self.assertEqual(result["count"], 2)
        self.assertEqual(self.db.execute("SELECT count(*) FROM v4_groups").fetchone()[0], 1)
        self.send(409, review=preview["review"])
        self.assertEqual(self.db.execute("SELECT status FROM v4_seasons").fetchone()[0],"draft")
        pwd = result["passwords"][0]["password"]
        self.assertNotIn(pwd, str([tuple(r) for r in self.db.execute("SELECT * FROM v4_audit_log")]))
        self.login("test.one", pwd)
        self.assertEqual(self.client.get(URL+"/"+str(self.sid)).status_code,403)
        self.send(403)

    def test_batch_limit(self):
        sheet = "\n".join(f"Участник {i}\thn.{i}\tГруппа {i%3}" for i in range(50))
        self.send(400, sheet=sheet+"\nЛишний\textra\tB")
        self.assertEqual(self.run_plan(sheet=sheet)["count"], 50)
        self.assertEqual(self.db.execute("SELECT count(*) FROM v4_groups").fetchone()[0],3)

    def test_review_and_validation(self):
        self.assertEqual(self.client.post(URL,json=self.data).status_code,403)
        self.send(409, sheet="Аня\tA123\tA\nВера\ta123\tB")
        self.send(400, sheet="Нина,кот,A")
        self.send(400, staff=True)
        self.send(400, sheet="Имя,Логин,Отряд")
        self.send(409, review=self.send()["review"], sheet="Иван,abc,Луна")
        self.send(409, sheet="Маша,architect,А")
        self.assertEqual(self.db.execute("SELECT count(*) FROM v4_accounts").fetchone()[0],1)

    def test_atomic(self):
        with patch("zhidao_v4.roster_api.provision_local_account",
                   side_effect=[{"id":1}, RuntimeError("rollback")]):
            with self.assertRaises(RuntimeError):
                self.run_plan()
        self.assertEqual(self.db.execute("SELECT count(*) FROM v4_groups").fetchone()[0],0)
        self.assertEqual(self.db.execute("SELECT count(*) FROM v4_season_memberships").fetchone()[0],0)

    def test_move_and_staff(self):
        self.run_plan(mode="create", name="Учитель", login="teacher", group="Море")
        aid = self.db.execute("SELECT id FROM v4_accounts WHERE display_name='Учитель'").fetchone()[0]
        self.run_plan(mode="assign", account=aid, group="Горы", staff=True)
        self.assertEqual([r[0] for r in self.db.execute("SELECT season_id FROM v4_role_assignments WHERE role_code='operator'")],[self.sid])
        self.assertEqual(self.db.execute("SELECT count(*) FROM v4_group_memberships WHERE left_at IS NOT NULL").fetchone()[0],1)
        self.send(409,mode="assign",account=aid,group="Горы",staff=True)
        self.send(400,mode="assign",account=aid,group="Море")

    def test_capacity_and_access(self):
        self.db.execute("INSERT INTO v4_groups(season_id,name,code,capacity) VALUES (?,'Море','sea',1)",(self.sid,))
        self.send(409)
        for role in ["operator","architect"]:
            with immediate_transaction(self.db):
                provision_local_account(self.db, username="test."+role, display_name=role,
                                        password=PASS,role_code=role)
            self.login("test."+role,PASS)
            self.send(403,mode="create",name="staff",login="test.staff",group="B",staff=True)
        self.run_plan(mode="create",name="Вера",login="test.child",group="B")
