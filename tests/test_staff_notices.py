"""Synthetic local logins, no MAX bindings or external delivery."""
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from tests import test_v4_shop as shop
from zhidao_v4.auth import provision_local_account
from zhidao_v4.db import connect_database, immediate_transaction


BASE = "/api/v4/seasons/1/notices/"
TEXT = dict(title="Сбор", body="В холле в 08:30", target="all")


class StaffNotices(unittest.TestCase):
    setUp, tearDown, sql = shop.ShopTests.setUp, shop.ShopTests.tearDown, shop.ShopTests.sql

    def post(self, action, name="staff", data=TEXT, root=BASE):
        return self.clients[name].post(root + action, json=data, headers={
            "X-CSRF-Token": self.tokens[name], "X-Idempotency-Key": "test-notice-1"})

    @patch("zhidao_v4.notices.deliver")
    def test_four_season_operators_and_local_inbox(self, deliver):
        db = connect_database(self.path)
        try:
            with immediate_transaction(db):
                for n in range(4):
                    provision_local_account(db, username=f"guide{n}", display_name=f"Guide {n}",
                                            password=shop.PASSWORD, role_code="operator", season_id=1)
        finally:
            db.close()
        for n in range(4):
            name = f"guide{n}"
            client = self.clients[name] = TestClient(self.app)
            login = client.post("/api/v4/auth/login", json=dict(username=name, password=shop.PASSWORD))
            self.tokens[name] = login.json()["csrf_token"]
            preview = self.post("preview", name).json()
            self.assertEqual(preview["count"], 2)
            data = dict(TEXT, preview=preview["preview"])
            sent = self.post("publish", name, data)
            self.assertEqual(sent.status_code, 200, sent.text)
            self.assertEqual(self.post("publish", name, data).json(), sent.json())
            self.assertEqual(client.get("/api/v4/admin/notices/1").status_code, 403)
        deliver.assert_not_called()
        self.assertEqual(len(self.sql("SELECT DISTINCT author_id FROM v4_notices")), 4)
        inbox = "/api/v4/notices"
        reader = self.clients["alice"]
        result = reader.get(inbox).json()
        self.assertEqual(result["unread"], 4)
        self.assertEqual([item["body"] for item in result["items"]], [TEXT["body"]] * 4)
        path = inbox + "/" + str(result["items"][0]["id"]) + "/read"
        self.assertEqual(reader.post(path, headers={"X-CSRF-Token": self.tokens["alice"]}).status_code, 200)
        self.assertEqual(reader.get(inbox + "?count_only=true").json()["unread"], 3)
        self.assertEqual(self.clients["stranger"].get(inbox).json()["items"], [])

    def test_boundaries(self):
        self.sql("UPDATE v4_role_assignments SET season_id=1 WHERE role_code='operator'")
        self.sql("INSERT INTO v4_seasons(id,code,name,status) VALUES (2,'else','Else','active')")
        self.assertEqual(self.clients["staff"].post(BASE+"preview", json=TEXT).status_code, 403)
        data = dict(TEXT, preview=self.post("preview").json()["preview"])
        for action, payload in [("preview", TEXT), ("publish", data)]:
            self.assertEqual(self.post(action, "alice", payload).status_code, 403)
            self.assertEqual(self.post(action, "staff", payload, BASE.replace("/1/", "/2/")).status_code, 403)
            for option in [dict(via_max=True), dict(target="person", target_id=self.ids["alice"]),
                           dict(target="group", target_id=1)]:
                self.assertEqual(self.post(action, data=dict(payload, **option)).status_code, 422)
        self.assertEqual(self.post("publish", data=dict(data, body="Другое")).status_code, 409)
        self.sql("UPDATE v4_seasons SET status='closed'")
        self.assertEqual(self.post("publish", data=data).status_code, 409)
        self.sql("UPDATE v4_role_assignments SET revoked_at=granted_at WHERE role_code='operator'")
        self.assertEqual(self.post("publish", data=data).status_code, 403)
        self.assertFalse(self.sql("SELECT id FROM v4_notices"))

    def test_architect_can_still_target_one_person(self):
        self.sql("UPDATE v4_role_assignments SET role_code='architect' WHERE role_code='operator'")
        root = "/api/v4/admin/notices/1/"
        data = dict(TEXT, target="person", target_id=self.ids["alice"])
        data["preview"] = self.post("preview", data=data, root=root).json()["preview"]
        self.assertEqual(self.post("publish", data=data, root=root).status_code, 200)
        self.assertEqual(self.clients["boris"].get("/api/v4/notices").json()["unread"], 0)
