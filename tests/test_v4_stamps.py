"""Печати вожатого: ставит только команда, ребёнок видит только свои."""
import unittest

from tests import test_v4_shop as shop_tests

PATH = "/api/v4/seasons/1/event-stamps"


class EventStampTests(unittest.TestCase):
    setUp, tearDown, sql = shop_tests.ShopTests.setUp, shop_tests.ShopTests.tearDown, shop_tests.ShopTests.sql

    def put(self, who, **body):
        return self.clients[who].put(PATH, json=body, headers={"X-CSRF-Token": self.tokens[who]})

    def mine(self, who):
        return self.clients[who].get(PATH).json()["events"]

    def test_staff_marks_and_removes_a_participant(self):
        kids = [self.ids["alice"], self.ids["boris"]]
        self.assertEqual(self.put("staff", code="arrival", account_ids=kids, on=True).json(), {"changed": 2})
        self.assertEqual(self.put("staff", code="arrival", account_ids=kids, on=True).json(), {"changed": 0})
        self.assertEqual(list(self.mine("alice")), ["arrival"])
        board = self.clients["staff"].get(PATH + "/staff").json()
        names = {p["account_id"] for p in board["people"]}
        self.assertIn(self.ids["alice"], names)
        self.assertNotIn(self.ids["staff"], names)
        self.assertEqual(self.put("staff", code="arrival", account_ids=kids[:1], on=False).status_code, 200)
        self.assertEqual(self.mine("alice"), {})
        self.assertEqual(list(self.mine("boris")), ["arrival"])

    def test_a_child_cannot_mark_or_see_the_others(self):
        self.assertEqual(self.put("alice", code="talk", account_ids=[self.ids["alice"]], on=True).status_code, 403)
        self.assertEqual(self.clients["alice"].get(PATH + "/staff").status_code, 403)
        self.assertEqual(self.put("staff", code="talk", account_ids=[self.ids["staff"]], on=True).status_code, 409)
        self.assertEqual(self.put("staff", code="swim", account_ids=[self.ids["alice"]], on=True).status_code, 422)

    def test_stamps_are_frozen_when_the_season_is_over(self):
        self.sql("UPDATE v4_seasons SET status='closed' WHERE id=1")
        self.assertEqual(self.put("staff", code="buy", account_ids=[self.ids["alice"]], on=True).status_code, 409)


if __name__ == "__main__":
    unittest.main()
