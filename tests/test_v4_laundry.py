"""Стирка: время задаёт вожатый, участник занимает одно место."""
import unittest

from tests import test_v4_shop as shop_tests

BASE = "/api/v4/seasons/1/laundry"
DAY = "2099-01-05"


class LaundryTests(unittest.TestCase):
    setUp, tearDown, sql = shop_tests.ShopTests.setUp, shop_tests.ShopTests.tearDown, shop_tests.ShopTests.sql

    def post(self, who, path, body=None):
        return self.clients[who].post(BASE + path, json=body, headers={"X-CSRF-Token": self.tokens[who]})

    def test_counselor_sets_time_and_kids_book_one_place(self):
        self.sql("UPDATE v4_seasons SET starts_on=NULL, ends_on=NULL WHERE id=1")
        slot = {"day": DAY, "time": "19:00", "places": 1, "days": 2}
        self.assertEqual(self.post("alice", "/slots", slot).status_code, 403)
        made = self.post("staff", "/slots", slot)
        self.assertEqual(made.status_code, 200, made.text)
        first, second = made.json()["slots"]
        self.assertEqual((first["day"], second["day"]), ("2099-01-05", "2099-01-06"))

        self.assertEqual(self.post("alice", f"/slots/{first['id']}/book").status_code, 200)
        self.assertEqual(self.post("alice", f"/slots/{first['id']}/book").status_code, 200)   # повтор не занимает
        self.assertEqual(self.post("alice", f"/slots/{second['id']}/book").status_code, 409)  # одна запись
        self.assertEqual(self.post("boris", f"/slots/{first['id']}/book").status_code, 409)     # мест нет

        seen = self.clients["boris"].get(BASE).json()["slots"][0]
        self.assertEqual((seen["taken"], seen["mine"], seen["names"]), (1, False, []))        # имён детям не даём
        staff = self.clients["staff"].get(BASE).json()["slots"][0]
        self.assertEqual([n["id"] for n in staff["names"]], [self.ids["alice"]])

        mine = {"account_id": self.ids["alice"]}
        self.assertEqual(self.post("boris", f"/slots/{first['id']}/cancel", mine).status_code, 403)
        self.assertEqual(self.post("staff", f"/slots/{first['id']}/cancel", mine).status_code, 200)
        self.assertEqual(self.post("boris", f"/slots/{first['id']}/book").status_code, 200)
        left = self.post("staff", f"/slots/{first['id']}/remove").json()["slots"]
        self.assertEqual([s["id"] for s in left], [second["id"]])
        self.assertEqual(self.sql("SELECT COUNT(*) AS n FROM v4_laundry_bookings")[0]["n"], 0)

    def test_draft_lets_staff_prepare_but_not_kids_book(self):
        self.sql("UPDATE v4_seasons SET status='draft', starts_on='2099-01-03', ends_on='2099-01-05' WHERE id=1")
        bad = {"day": "2099-02-01", "time": "19:00", "places": 2}
        self.assertEqual(self.post("staff", "/slots", bad).status_code, 400)
        made = self.post("staff", "/slots", {"day": "2099-01-04", "time": "19:00", "places": 2, "days": 9})
        self.assertEqual([s["day"] for s in made.json()["slots"]], ["2099-01-04", "2099-01-05"])
        self.assertEqual(self.post("alice", f"/slots/{made.json()['slots'][0]['id']}/book").status_code, 409)
        self.assertEqual(self.clients["stranger"].get(BASE).status_code, 403)


if __name__ == "__main__":
    unittest.main()
