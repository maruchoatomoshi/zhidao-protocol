"""Кубки витрины «Награды»: выдаются по делам сезона и не пропадают."""
import json
import unittest

from tests import test_v4_shop as shop_tests
from zhidao_v4 import shop
from zhidao_v4 import cups
from zhidao_v4.cases import CaseError
from zhidao_v4.db import connect_database, immediate_transaction


class CupsTests(unittest.TestCase):
    setUp, tearDown, sql = shop_tests.ShopTests.setUp, shop_tests.ShopTests.tearDown, shop_tests.ShopTests.sql
    state, buy, equip = shop_tests.ShopTests.state, shop_tests.ShopTests.buy, shop_tests.ShopTests.equip
    cosmetic_on_vitrine = shop_tests.ShopTests.cosmetic_on_vitrine
    def cups(self, name, claim=None):
        conn = connect_database(self.path)
        try:
            with immediate_transaction(conn):
                args = (conn, self.ids[name], 1)
                return (cups.claim(*args, claim) if claim else cups.view(*args))["earned"]
        finally:
            conn.close()

    def test_deeds_give_cups_and_they_stay(self):
        self.assertEqual(self.cups("alice"), [])
        code = self.cosmetic_on_vitrine()["code"]
        self.assertEqual(self.buy(code).status_code, 200)
        self.assertEqual(self.equip(shop.items_by_code()[code]["slot"], code).status_code, 200)
        self.assertIn("style", self.cups("alice"))
        self.sql("DELETE FROM v4_cosmetics_equipped")           # сняли обои: кубок остаётся
        self.assertIn("style", self.cups("alice"))
        self.assertEqual(self.cups("boris"), [])

    def test_games_and_diary_grades(self):
        for game in ("royale", "sabotage", "spy", "cipher", "capture"):
            self.sql("INSERT INTO v4_game_participation VALUES (1,?,?,'2026-09-11')", (self.ids["alice"], game))
        self.sql("""INSERT INTO v4_diary_ratings(season_id,account_id,entry_date,stars,bonus,rated_by_account_id)
                    VALUES (1,?,'2026-09-11',3,0,?)""", (self.ids["alice"], self.ids["staff"]))
        earned = self.cups("alice")
        for code in ("royale", "sabotage", "allgames", "flag", "grade", "excellent"):
            self.assertIn(code, earned)
        self.assertNotIn("chronicle", earned)
        self.assertNotIn("prize", earned)

    def test_a_whole_collection(self):
        for code in shop.catalogue()["sets"][0]["codes"]:
            self.sql("INSERT INTO v4_case_inventory(season_id,account_id,item_code,quantity,effect_state) VALUES (1,?,?,1,'active')",
                     (self.ids["alice"], code))
        self.assertIn("collector", self.cups("alice"))

    def test_new_cups_from_games_friends_and_study(self):
        alice = self.ids["alice"]
        new = ("market", "duel", "table", "swap", "craft", "archive", "gift", "daily", "brilliant", "souvenir")
        self.assertFalse(set(new) & set(self.cups("alice")))
        for game in ("market", "duel", "spy", "cipher", "outage"):
            self.sql("INSERT INTO v4_game_participation VALUES (1,?,?,'2026-09-11')", (alice, game))
        for operation in ("trade.swap", "workshop.craft", "story.finale"):
            self.sql("""INSERT INTO v4_economy_operations(season_id,account_id,actor_account_id,operation,stars_delta,
                        scans_delta,rep_delta,stars_after,scans_after,rep_after,details_json)
                        VALUES (1,?,?,?,0,0,0,0,0,0,'{}')""", (alice, alice, operation))
        self.sql("INSERT INTO v4_street_mail(season_id,sender,recipient,code,gift) VALUES (1,?,?,'post',NULL)",
                 (alice, self.ids["boris"]))
        for day in range(11, 16):
            self.sql("INSERT INTO v4_daily_chinese VALUES (1,?,?,0,0)", (alice, f"2026-09-{day}"))
        for day in range(11, 14):
            self.sql("""INSERT INTO v4_diary_ratings(season_id,account_id,entry_date,stars,bonus,rated_by_account_id)
                        VALUES (1,?,?,3,0,?)""", (alice, f"2026-09-{day}", self.ids["staff"]))
        for code in ("coconut", "ticket", "coin", "sand", "pearl"):     # подаренный дальше тоже считается
            self.sql("INSERT INTO v4_street_items(season_id,account_id,code,qty) VALUES (1,?,?,0)", (alice, code))
        earned = self.cups("alice")
        for code in new:
            self.assertIn(code, earned)
        self.assertNotIn("rollcall", earned)
        self.assertEqual(self.cups("boris"), [])

    def test_five_roll_calls_present(self):
        alice = self.ids["alice"]
        def sheet(number, status):
            day = f"2026-09-{10 + number}"
            rows = [("rollcall.start", {"title": "Сбор", "members": {str(alice): {"status": status}}}),
                    ("rollcall.close", {"id": None, "awards": []})]
            start = None
            for action, data in rows:
                if start:
                    data["id"] = start
                self.sql("""INSERT INTO v4_audit_log(actor_account_id,season_id,action,entity_type,entity_id,after_json)
                            VALUES (?,1,?,'rollcall',?,?)""", (self.ids["staff"], action, f"1:{day}", json.dumps(data)))
                start = start or self.sql("SELECT max(id) FROM v4_audit_log")[0][0]
        for number in range(1, 5):
            sheet(number, "present")
        sheet(5, "absent")
        self.assertNotIn("rollcall", self.cups("alice"))
        sheet(6, "present")
        self.assertIn("rollcall", self.cups("alice"))

    def test_only_screen_deeds_can_be_claimed(self):
        self.assertEqual(self.cups("alice", claim="compass"), ["compass"])
        with self.assertRaises(CaseError):
            self.cups("alice", claim="hainan")
        response = self.clients["alice"].post("/api/v4/cups/claim", json={"code": "series"},
                                              headers={"X-CSRF-Token": self.tokens["alice"]})
        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(response.json()["earned"], ["compass", "series"])
        self.assertEqual(self.clients["alice"].post("/api/v4/cups/claim", json={"code": "series"}).status_code, 403)
