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

    def test_children_go_into_a_squad_in_one_go(self):
        kids = [self.add(n).json()["account_id"] for n in ("Саша Иванов", "Маша Петрова", "Ваня Сидоров")]

        def enroll(**body):
            return self.clients["stranger"].post("/api/v4/admin/roster", json={"season": 1, "mode": "assign", **body},
                                                 headers={"X-CSRF-Token": self.tokens["stranger"]})
        self.assertEqual(enroll(accounts=[kids[0], kids[0]], group="Море").status_code, 400)
        self.assertEqual(enroll(accounts=kids, group="Море", staff=True).status_code, 400)
        self.assertEqual(enroll(accounts=[*kids, 99999], group="Море").status_code, 409)
        seen = enroll(accounts=kids, group="Море")
        self.assertEqual(seen.status_code, 200, seen.text)
        self.assertEqual(len(seen.json()["plan"]), 3)
        self.assertFalse(self.sql("SELECT 1 FROM v4_group_memberships WHERE left_at IS NULL AND group_id="
                                  "(SELECT id FROM v4_groups WHERE name='Море')"))
        done = enroll(accounts=kids, group="Море", review=seen.json()["review"])
        self.assertEqual((done.json()["count"], done.json()["passwords"]), (3, []))
        rows = self.sql("""SELECT s.account_id, g.name FROM v4_group_memberships m JOIN v4_groups g ON g.id=m.group_id
            JOIN v4_season_memberships s ON s.id=m.season_membership_id WHERE m.left_at IS NULL AND g.name='Море'""")
        self.assertEqual(sorted(r["account_id"] for r in rows), sorted(kids))
        self.assertEqual(len(self.sql("SELECT 1 FROM v4_groups WHERE name='Море'")), 1)

    def test_a_plain_list_of_names_becomes_accounts(self):
        self.add("Саша Иванов")                                       # уже заведён на регистрации

        def enroll(**body):
            return self.clients["stranger"].post("/api/v4/admin/roster", json={"season": 1, "mode": "import", **body},
                                                 headers={"X-CSRF-Token": self.tokens["stranger"]})
        sheet = "ФИО\n1. Иванов Саша Петрович\n2.Петрова\tМаша\t12.03.2015\n\n3) Сидоров Ваня +7 900 000-00-00"
        seen = enroll(sheet=sheet, surname_first=True)
        self.assertEqual(seen.status_code, 200, seen.text)
        self.assertEqual([(p["name"], p["login"]) for p in seen.json()["plan"]],
                         [("Маша Петрова", "masha.p"), ("Ваня Сидоров", "vanya.s")])
        self.assertEqual(seen.json()["skipped"], [{"name": "Саша Иванов", "login": "sasha.i"}])
        done = enroll(sheet=sheet, surname_first=True, review=seen.json()["review"]).json()
        self.assertEqual(done["count"], 2)
        for made in done["passwords"]:
            self.assertEqual(self.login(made["login"], made["password"]), 200)
        self.assertFalse(self.sql("SELECT 1 FROM v4_groups WHERE name=''"))
        self.assertEqual(enroll(sheet=sheet, surname_first=True).status_code, 400)      # все уже есть
        self.assertEqual(enroll(sheet="Ким Аня\nАня Ким").status_code, 400)              # повтор в списке
        self.assertEqual(enroll(sheet="Оля Белова").json()["plan"][0]["name"], "Оля Белова")
        table = enroll(sheet="Анна;hainan.01;Море").json()["plan"][0]                  # прежняя таблица работает
        self.assertEqual((table["login"], table["group"]), ("hainan.01", "Море"))

    def test_only_the_organiser_can_add(self):
        self.assertEqual(self.add("Кто-то Чужой", who="staff").status_code, 403)
        self.assertEqual(self.add("Кто-то Чужой", who="alice").status_code, 403)
        self.assertEqual(self.add("12345").status_code, 400)


if __name__ == "__main__":
    unittest.main()
