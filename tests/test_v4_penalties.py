"""Штрафы: дневной предел, не ниже нуля, отмена в тот же день, только детям."""
import unittest

from tests import test_v4_shop as shop_tests
from zhidao_v4 import penalties

API = "/api/v4/seasons/1/penalties"


class PenaltyTests(unittest.TestCase):
    setUp, tearDown, sql = shop_tests.ShopTests.setUp, shop_tests.ShopTests.tearDown, shop_tests.ShopTests.sql

    def fine(self, level, reason="Шум после отбоя", who="alice", by="staff", key=None):
        self.count = getattr(self, "count", 0) + 1
        return self.clients[by].post(
            API, json={"account_id": self.ids[who], "level": level, "reason": reason},
            headers={"X-CSRF-Token": self.tokens[by], "X-Idempotency-Key": key or f"fine-{self.count:08d}"})

    def cancel(self, penalty_id, by="staff"):
        return self.clients[by].post(f"{API}/{penalty_id}/cancel", json={},
                                     headers={"X-CSRF-Token": self.tokens[by]})

    def money(self, who="alice"):
        return tuple(self.sql("SELECT stars, rep FROM v4_case_wallets WHERE account_id=?", (self.ids[who],))[0])

    def notices(self, who="alice"):
        return [tuple(r) for r in self.sql(
            """SELECT n.title, n.body FROM v4_notices n JOIN v4_notice_recipients r ON r.notice_id=n.id
               WHERE r.account_id=? ORDER BY n.id""", (self.ids[who],))]

    def test_amounts_are_the_owner_decision(self):
        table = {x["code"]: (x["stars"], x["rep"]) for x in penalties.rules()["levels"]}
        self.assertEqual(table, {"warning": (0, 0), "minor": (10, 0), "regime": (20, 5), "serious": (50, 20)})
        self.assertEqual(penalties.rules()["daily_cap"], {"stars": 50, "rep": 20})

    def test_fine_takes_money_and_tells_only_the_child(self):
        self.sql("UPDATE v4_case_wallets SET rep=30")
        answer = self.fine("regime", "Опоздание на сбор")
        self.assertEqual(answer.status_code, 200, answer.text)
        self.assertEqual((answer.json()["stars"], answer.json()["rep"]), (20, 5))
        self.assertEqual(self.money(), (480, 25))
        title, body = self.notices()[-1]
        self.assertEqual(title, "Штраф")
        self.assertIn("Опоздание на сбор.\nСнято: 20★ и 5 REP.\nВожатый: Staff", body)
        self.assertEqual(self.notices("boris"), [])

    def test_warning_takes_nothing(self):
        self.assertEqual(self.fine("warning", "Шум").status_code, 200)
        self.assertEqual(self.money(), (500, 0))
        self.assertEqual(self.notices()[-1][0], "Предупреждение")

    def test_daily_cap(self):
        self.sql("UPDATE v4_case_wallets SET rep=100")
        self.assertEqual(self.fine("regime").json()["stars"], 20)
        self.assertEqual(self.fine("regime").json()["stars"], 20)
        third = self.fine("serious").json()
        self.assertEqual((third["stars"], third["rep"]), (10, 10))
        self.assertEqual(self.fine("minor").json()["stars"], 0)
        self.assertEqual(self.money(), (450, 80))
        state = self.clients["staff"].get(f"{API}?account_id={self.ids['alice']}").json()
        self.assertEqual(state["left"], {"stars": 0, "rep": 0})
        self.assertEqual(len(state["items"]), 4)

    def test_never_below_zero_and_cancel_returns_exactly_what_was_taken(self):
        self.sql("UPDATE v4_case_wallets SET stars=7, rep=3")
        taken = self.fine("serious").json()
        self.assertEqual((taken["stars"], taken["rep"]), (7, 3))
        self.assertEqual(self.money(), (0, 0))
        self.assertEqual(self.cancel(taken["id"]).status_code, 200)
        self.assertEqual(self.cancel(taken["id"]).status_code, 200)      # второй раз ничего не добавляет
        self.assertEqual(self.money(), (7, 3))
        self.assertEqual(self.notices()[-1][0], "Штраф отменён")
        operations = [r[0] for r in self.sql(
            "SELECT operation FROM v4_economy_operations WHERE operation LIKE 'penalty.%' ORDER BY id")]
        self.assertEqual(operations, ["penalty.apply", "penalty.refund"])

    def test_cancel_only_the_same_day(self):
        penalty = self.fine("minor").json()["id"]
        self.sql("UPDATE v4_penalties SET day='2000-01-01'")
        self.assertEqual(self.cancel(penalty).status_code, 409)
        self.assertEqual(self.money(), (490, 0))

    def test_repeated_request_fines_once(self):
        self.assertEqual(self.fine("minor", key="same-key-0001").status_code, 200)
        self.assertEqual(self.fine("minor", key="same-key-0001").status_code, 200)
        self.assertEqual(self.money(), (490, 0))

    def test_children_cannot_fine_and_staff_cannot_be_fined(self):
        self.assertEqual(self.fine("minor", who="boris", by="alice").status_code, 403)
        self.assertEqual(self.clients["alice"].get(f"{API}?account_id={self.ids['boris']}").status_code, 403)
        self.assertEqual(self.fine("minor", who="staff").status_code, 404)
        self.assertEqual(self.fine("minor", who="stranger").status_code, 404)
        self.assertEqual(self.fine("huge").status_code, 404)
        self.assertGreaterEqual(self.fine("minor", "  а ").status_code, 400)
        self.assertEqual(self.money("boris"), (500, 0))


if __name__ == "__main__":
    unittest.main()
