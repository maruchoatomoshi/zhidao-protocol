"""«Добавить ребёнка»: только имя → логин и цифровой пароль; вход и защита от дублей."""
import unittest

from tests import test_v4_password_reset as base
from zhidao_v4.roster_api import login_for

PATH = "/api/v4/seasons/1/participants"


class AddKidTests(unittest.TestCase):
    setUp, tearDown, sql = base.PasswordResetTests.setUp, base.PasswordResetTests.tearDown, base.PasswordResetTests.sql
    login = base.PasswordResetTests.login

    def add(self, name, who="stranger", again=False):
        if who == "stranger" and not self.sql("SELECT 1 FROM v4_role_assignments WHERE role_code='system_admin'"):
            self.sql("INSERT INTO v4_role_assignments(account_id,role_code) VALUES (?,'system_admin')",
                     (self.ids["stranger"],))
        return self.clients[who].post(PATH, json={"name": name, "again": again},
                                      headers={"X-CSRF-Token": self.tokens[who]})

    def test_logins_are_short_and_never_repeat(self):
        self.assertEqual(login_for("Саша Иванов", set()), "sasha.i")
        self.assertEqual(login_for("Саша Ильин", {"sasha.i"}), "sasha.il")
        self.assertEqual(login_for("Саша", {"sasha"}), "sasha2")
        self.assertEqual(login_for("Ян", set()), "yan")
        self.assertEqual(login_for("Ли", set()), "kid.li")
        self.assertEqual(login_for("Ъъ", set()), "kid")
        self.assertEqual(login_for("Мария-Анна Щукина", set()), "mariyaanna.s")

    def test_a_name_is_enough_and_the_child_can_sign_in_with_digits(self):
        made = self.add("  Саша   Иванов ")
        self.assertEqual(made.status_code, 200, made.text)
        kid = made.json()
        self.assertEqual((kid["name"], kid["login"]), ("Саша Иванов", "sasha.i"))
        self.assertRegex(kid["password"], r"^[1-9][0-9]{7}$")
        self.assertEqual(self.login("sasha.i", kid["password"]), 200)
        people = self.clients["stranger"].get("/api/v4/seasons/1/passwords").json()["people"]
        self.assertIn("sasha.i", [p["login"] for p in people])
        log = self.sql("SELECT * FROM v4_audit_log")
        self.assertNotIn(kid["password"], " ".join(str(v) for row in log for v in dict(row).values()))

    def test_the_same_person_is_not_added_twice_by_accident(self):
        self.add("Алёна Петрова")
        second = self.add("петрова Алена")
        self.assertEqual(second.status_code, 409, second.text)
        self.assertIn("alena.p", second.json()["detail"])
        namesake = self.add("Алёна Петрова", again=True)
        self.assertEqual(namesake.json()["login"], "alena.pe")

    def test_only_the_organiser_can_add(self):
        self.assertEqual(self.add("Кто-то Чужой", who="staff").status_code, 403)
        self.assertEqual(self.add("Кто-то Чужой", who="alice").status_code, 403)
        self.assertEqual(self.add("12345").status_code, 400)


if __name__ == "__main__":
    unittest.main()
