"""«Я здесь впервые»: вход выдаётся по имени и кодовому слову один раз."""
import unittest

from fastapi.testclient import TestClient

from tests import test_v4_shop as shop
from zhidao_v4.db import connect_database

GATE = "/api/v4/seasons/1/first-login"


class FirstLogin(unittest.TestCase):
    tearDown = shop.ShopTests.tearDown
    sql = shop.ShopTests.sql

    def headers(self, name):
        return {"X-CSRF-Token": self.tokens[name]}

    def open_gate(self, **extra):
        answer = self.clients["staff"].post(GATE, json={"open": True, "word": "Кокос", **extra}, headers=self.headers("staff"))
        self.assertEqual(answer.status_code, 200, answer.text)
        return answer.json()

    def claim(self, name, word="кокос"):
        return self.anon.post("/api/v4/first-login", json={"name": name, "word": word})

    def setUp(self):
        shop.ShopTests.setUp(self)
        self.anon = TestClient(self.app)
        conn = connect_database(self.path)
        try:
            self.name = conn.execute("""SELECT a.display_name FROM v4_accounts a JOIN v4_external_identities e
                ON e.account_id=a.id WHERE e.provider_subject='alice'""").fetchone()[0]
            conn.execute("DELETE FROM v4_sessions WHERE account_id=(SELECT account_id FROM v4_external_identities WHERE provider_subject='alice')")
            conn.commit()
        finally:
            conn.close()

    def test_closed_until_staff_opens_and_only_once(self):
        self.assertEqual(self.anon.get("/api/v4/first-login").json(), {"open": False})
        self.assertEqual(self.claim(self.name).status_code, 403)
        self.assertEqual(self.open_gate()["word"], "Кокос")
        self.assertEqual(self.anon.get("/api/v4/first-login").json(), {"open": True})
        self.assertEqual(self.claim(self.name, "манго").status_code, 403)
        self.assertEqual(self.claim("Никто Такой").status_code, 404)
        got = self.claim("  " + " ".join(reversed(self.name.split())).upper() + " ", " КОКОС ")
        self.assertEqual(got.status_code, 200, got.text)
        data = got.json()
        self.assertEqual((data["login"], len(data["password"]) >= 4), ("alice", True))
        login = self.anon.post("/api/v4/auth/login", json={"username": data["login"], "password": data["password"]})
        self.assertEqual(login.status_code, 200)
        self.assertEqual(self.claim(self.name).status_code, 409)

    def test_kid_who_already_signed_in_is_not_reissued(self):
        conn = connect_database(self.path)
        try:
            conn.execute("""INSERT INTO v4_audit_log(action,entity_type,entity_id) VALUES ('auth.password_reset','account',
                (SELECT CAST(account_id AS TEXT) FROM v4_external_identities WHERE provider_subject='alice'))""")
            conn.commit()
        finally:
            conn.close()
        self.open_gate()
        self.assertEqual(self.claim(self.name).status_code, 409)

    def test_only_staff_controls_the_gate_and_staff_cannot_be_claimed(self):
        login = self.clients["alice"].post("/api/v4/auth/login", json={"username": "alice", "password": shop.PASSWORD})
        self.tokens["alice"] = login.json()["csrf_token"]
        self.assertEqual(self.clients["alice"].get(GATE).status_code, 403)
        self.assertEqual(self.clients["alice"].post(GATE, json={"open": True}, headers=self.headers("alice")).status_code, 403)
        state = self.open_gate()
        self.assertEqual(state["got"] + state["waiting"], 2)
        self.assertEqual(sum(len(names) for names in state["who"].values()), 2)
