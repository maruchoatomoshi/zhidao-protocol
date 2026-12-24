"""Новый пароль из приложения: кому можно и что происходит со старым."""
import unittest

from fastapi.testclient import TestClient

from tests import test_v4_shop as shop_tests

PATH = "/api/v4/seasons/1/passwords"


class PasswordResetTests(unittest.TestCase):
    setUp, tearDown, sql = shop_tests.ShopTests.setUp, shop_tests.ShopTests.tearDown, shop_tests.ShopTests.sql

    def reset(self, who, target, path=None):
        return self.clients[who].post(path or f"{PATH}/{self.ids[target]}", json={},
                                      headers={"X-CSRF-Token": self.tokens[who]})

    def admin(self, who, target):
        return self.reset(who, target, f"/api/v4/admin/accounts/{self.ids[target]}/password")

    def login(self, username, password):
        with TestClient(self.app) as client:
            return client.post("/api/v4/auth/login", json={"username": username, "password": password}).status_code

    def test_counsellor_unlocks_a_child_and_old_sessions_end(self):
        for _ in range(5):
            self.assertEqual(self.login("alice", "wrong password here"), 401)
        people = self.clients["staff"].get(PATH).json()["people"]
        self.assertEqual([p["login"] for p in people], ["alice", "boris"])   # заблокированные сверху, команды нет
        self.assertTrue(people[0]["locked"])
        fresh = self.reset("staff", "alice").json()
        self.assertEqual(fresh["login"], "alice")
        self.assertEqual(self.clients["alice"].get(PATH).status_code, 401)
        self.assertEqual(self.login("alice", shop_tests.PASSWORD), 401)
        self.assertEqual(self.login("alice", fresh["password"]), 200)
        self.assertFalse(self.clients["staff"].get(PATH).json()["people"][0]["locked"])
        rows = self.sql("SELECT * FROM v4_audit_log WHERE action='auth.password_reset'")
        self.assertEqual(len(rows), 1)
        self.assertNotIn(fresh["password"], " ".join(str(v) for v in dict(rows[0]).values()))

    def test_counsellor_is_limited_to_this_trips_children(self):
        self.assertEqual(self.reset("alice", "boris").status_code, 403)
        self.assertEqual(self.clients["alice"].get(PATH).status_code, 403)
        self.assertEqual(self.reset("staff", "stranger").status_code, 403)
        self.assertEqual(self.reset("staff", "staff").status_code, 403)
        # вожатый другой смены, записанный участником этой, всё равно команда
        self.sql("INSERT INTO v4_role_assignments(account_id,role_code) VALUES (?,'operator')", (self.ids["boris"],))
        self.assertEqual(self.reset("staff", "boris").status_code, 403)
        self.assertEqual(self.admin("staff", "alice").status_code, 403)
        self.assertEqual(self.login("boris", shop_tests.PASSWORD), 200)

    def test_architect_resets_the_team_but_not_himself_or_the_bot(self):
        self.sql("INSERT INTO v4_role_assignments(account_id,role_code) VALUES (?,'system_admin')",
                 (self.ids["stranger"],))
        fresh = self.admin("stranger", "staff")
        self.assertEqual(fresh.status_code, 200, fresh.text)
        self.assertEqual(self.login("staff", fresh.json()["password"]), 200)
        self.assertEqual(self.admin("stranger", "stranger").status_code, 409)
        self.sql("UPDATE v4_external_identities SET provider_subject='bot' WHERE account_id=?", (self.ids["staff"],))
        self.assertEqual(self.admin("stranger", "staff").status_code, 409)


if __name__ == "__main__":
    unittest.main()
