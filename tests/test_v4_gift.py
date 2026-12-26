"""Подарочный код, отбой и итоги поездки."""
import unittest
from datetime import datetime
from zoneinfo import ZoneInfo

from tests import test_v4_shop as shop_tests
from zhidao_v4 import pulse

BASE = "/api/v4/seasons/1/gift"


class GiftTests(unittest.TestCase):
    setUp, tearDown, sql = shop_tests.ShopTests.setUp, shop_tests.ShopTests.tearDown, shop_tests.ShopTests.sql

    def post(self, who, path, body=None):
        return self.clients[who].post(BASE + path, json=body, headers={"X-CSRF-Token": self.tokens[who]})

    def stars(self, who):
        rows = self.sql("SELECT stars FROM v4_case_wallets WHERE season_id=1 AND account_id=?", (self.ids[who],))
        return rows[0]["stars"] if rows else 0

    def test_first_ones_get_stars_and_kids_never_see_the_code(self):
        new = {"reward": 10, "places": 1, "minutes": 5, "code": " пан да "}
        self.assertEqual(self.post("alice", "", new).status_code, 403)
        made = self.post("staff", "", new)
        self.assertEqual(made.status_code, 200, made.text)
        self.assertEqual(made.json()["active"]["code"], "ПАНДА")
        seen = self.clients["alice"].get(BASE)
        self.assertEqual(seen.json()["active"]["left"], 1)
        self.assertNotIn("ПАНДА", seen.text)
        self.assertEqual(self.clients["alice"].get("/api/v4/seasons/1/pulse").json()["gift"]["reward"], 10)

        before = self.stars("alice")
        self.assertEqual(self.post("alice", "/claim", {"code": "мимо"}).status_code, 404)
        self.assertEqual(self.post("staff", "/claim", {"code": "панда"}).status_code, 403)   # призы только детям
        self.assertEqual(self.post("alice", "/claim", {"code": "панда"}).json()["stars"], 10)
        self.assertEqual(self.post("alice", "/claim", {"code": "панда"}).status_code, 409)
        self.assertEqual(self.post("boris", "/claim", {"code": "ПАНДА"}).status_code, 409)   # разобрали
        self.assertEqual(self.stars("alice"), before + 10)
        self.assertIsNone(self.clients["boris"].get(BASE).json()["active"])
        ops = self.sql("SELECT stars_delta FROM v4_economy_operations WHERE operation='gift.code'")
        self.assertEqual([r["stars_delta"] for r in ops], [10])

    def test_stop_expiry_and_guessing(self):
        self.post("staff", "", {"reward": 5, "places": 3, "minutes": 5})
        code = self.clients["staff"].get(BASE).json()["active"]["code"]
        self.assertRegex(code, r"^\d{4}$")
        self.assertEqual(self.post("staff", "/stop").json()["active"], None)
        self.assertEqual(self.post("alice", "/claim", {"code": code}).status_code, 409)
        for _ in range(5):
            self.assertEqual(self.post("boris", "/claim", {"code": "нет-такого"}).status_code, 404)
        self.assertEqual(self.post("boris", "/claim", {"code": code}).status_code, 429)
        self.sql("UPDATE v4_seasons SET status='draft' WHERE id=1")
        self.assertEqual(self.post("staff", "", {"reward": 5, "places": 3, "minutes": 5}).status_code, 409)

    def test_recap_waits_for_the_last_evening(self):
        self.sql("UPDATE v4_seasons SET starts_on='2099-01-03', ends_on='2099-01-18' WHERE id=1")
        self.assertEqual(self.clients["alice"].get("/api/v4/seasons/1/recap").status_code, 409)
        self.assertEqual(self.clients["stranger"].get("/api/v4/seasons/1/recap").status_code, 403)
        self.post("staff", "", {"reward": 7, "places": 3, "minutes": 5, "code": "ABC"})
        self.post("alice", "/claim", {"code": "abc"})
        self.sql("UPDATE v4_seasons SET status='closed' WHERE id=1")
        data = self.clients["alice"].get("/api/v4/seasons/1/recap")
        self.assertEqual(data.status_code, 200, data.text)
        self.assertEqual(data.json()["earned"], 7)
        self.assertTrue(self.clients["alice"].get("/api/v4/seasons/1/pulse").json()["recap"])

    def test_dossier_is_open_all_trip_and_shows_only_your_own_numbers(self):
        self.sql("UPDATE v4_seasons SET starts_on='2099-01-03', ends_on='2099-01-18' WHERE id=1")
        self.post("staff", "", {"reward": 7, "places": 3, "minutes": 5, "code": "ABC"})
        self.post("alice", "/claim", {"code": "abc"})
        alice = self.ids["alice"]
        # Ставка с возвратом не трата и не заработок; штраф и его отмена -- тоже.
        for operation, delta in (("auction.bid", -5), ("auction.refund", 5), ("penalty.apply", -3),
                                 ("penalty.refund", 3), ("shop.buy", -2)):
            self.sql("""INSERT INTO v4_economy_operations(season_id,account_id,actor_account_id,operation,
                stars_delta,scans_delta,rep_delta,stars_after,scans_after,rep_after,details_json)
                VALUES (1,?,?,?,?,0,0,0,0,0,'{}')""", (alice, alice, operation, delta))
        data = self.clients["alice"].get("/api/v4/seasons/1/dossier")
        self.assertEqual(data.status_code, 200, data.text)
        self.assertEqual((data.json()["earned"], data.json()["spent"]), (7, 2))
        self.assertNotIn("place", data.json())
        self.assertEqual(self.clients["boris"].get("/api/v4/seasons/1/dossier").json()["earned"], 0)
        self.assertEqual(self.clients["stranger"].get("/api/v4/seasons/1/dossier").status_code, 403)

    def test_curfew_is_one_reminder_per_night(self):
        season = {"metadata_json": "{}"}
        zone = ZoneInfo("Asia/Shanghai")
        self.assertIsNone(pulse.curfew(season, datetime(2027, 1, 5, 22, 59, tzinfo=zone)))
        self.assertEqual(pulse.curfew(season, datetime(2027, 1, 5, 23, 5, tzinfo=zone)), "2027-01-05")
        self.assertEqual(pulse.curfew(season, datetime(2027, 1, 6, 1, 0, tzinfo=zone)), "2027-01-05")
        custom = {"metadata_json": '{"availability": {"night": {"start": "22:00", "end": "08:00"}}}'}
        self.assertEqual(pulse.curfew(custom, datetime(2027, 1, 5, 22, 30, tzinfo=zone)), "2027-01-05")


if __name__ == "__main__":
    unittest.main()
