"""Кубки витрины «Награды»: выдаются по делам сезона и не пропадают."""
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

    def test_only_screen_deeds_can_be_claimed(self):
        self.assertEqual(self.cups("alice", claim="compass"), ["compass"])
        with self.assertRaises(CaseError):
            self.cups("alice", claim="hainan")
        response = self.clients["alice"].post("/api/v4/cups/claim", json={"code": "series"},
                                              headers={"X-CSRF-Token": self.tokens["alice"]})
        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(response.json()["earned"], ["compass", "series"])
        self.assertEqual(self.clients["alice"].post("/api/v4/cups/claim", json={"code": "series"}).status_code, 403)
