"""Чипы: два гнезда, бонусы только за дела, легендарные."""
import json
import unittest
import uuid
from datetime import datetime, timezone
from pathlib import Path
from unittest import mock
from zoneinfo import ZoneInfo

from tests import test_v4_shop as shop_tests
from zhidao_v4 import cases, chips, diary, shop
from zhidao_v4.db import connect_database, immediate_transaction

API = "/api/v4/seasons/1/chips"
ROOT = Path(__file__).resolve().parents[1] / "zhidao_v4/static/app/assets"


class ChipTests(unittest.TestCase):
    setUp, tearDown, sql = shop_tests.ShopTests.setUp, shop_tests.ShopTests.tearDown, shop_tests.ShopTests.sql
    state, buy = shop_tests.ShopTests.state, shop_tests.ShopTests.buy

    def give(self, code, who="alice"):
        self.sql("""INSERT INTO v4_case_inventory(season_id,account_id,item_code,quantity,effect_state)
                    VALUES (1,?,?,1,'pending')""", (self.ids[who], code))

    def wear(self, code, who="alice"):
        return self.clients[who].post(API, json={"item_code": code}, headers={"X-CSRF-Token": self.tokens[who]})

    def put_on(self, code, who="alice"):
        self.give(code, who)
        answer = self.wear(code, who)
        self.assertEqual(answer.status_code, 200, answer.text)

    def run_in(self, work):
        conn = connect_database(self.path)
        try:
            with immediate_transaction(conn):
                return work(conn)
        finally:
            conn.close()

    def stars(self, who="alice"):
        return self.sql("SELECT stars FROM v4_case_wallets WHERE account_id=?", (self.ids[who],))[0][0]

    def scans(self, who="alice"):
        return self.sql("SELECT scans FROM v4_case_wallets WHERE account_id=?", (self.ids[who],))[0][0]

    def test_every_chip_is_a_real_item_and_upgrades_are_stronger(self):
        items = cases.items_by_code()
        table = chips.config()["chips"]
        for code, chip in table.items():
            self.assertIn(code, items)
            self.assertTrue(chip["text_ru"])
        recipes = json.loads((ROOT / "workshop/workshop.json").read_text(encoding="utf-8"))["recipes"]
        for recipe in recipes:
            small, big = table[recipe["from"]]["effect"], table[recipe["to"]]["effect"]
            self.assertEqual({k: v * 2 for k, v in small.items()}, big, recipe["to"])
        shown = {x["code"]: x["effect_ru"] for x in
                 json.loads((ROOT / "implants/implants.json").read_text(encoding="utf-8"))["implants"]}
        for code, chip in table.items():
            self.assertEqual(shown[code], chip["text_ru"], code)

    def test_one_chip_and_one_legend_change_once_a_day(self):
        self.assertEqual(self.wear("implant_shaolin").status_code, 409)       # нет в коллекции
        self.assertEqual(self.wear("walk").status_code, 404)
        self.put_on("implant_shaolin")
        self.assertEqual(self.wear("implant_shaolin").status_code, 200)       # тот же — ничего не меняет
        self.give("implant_panda")
        self.assertEqual(self.wear("implant_panda").status_code, 409)         # второй раз за день нельзя
        self.put_on("implant_red_dragon")                                     # легендарный — своё гнездо
        state = self.clients["alice"].get(API).json()
        self.assertEqual(state["worn"], {"chip": "implant_shaolin", "legend": "implant_red_dragon"})
        self.assertEqual(state["frame"], "fr_legend_dragon")
        self.sql("UPDATE v4_chip_slots SET changed_day='2000-01-01'")
        self.assertEqual(self.wear("implant_panda").json()["worn"]["chip"], "implant_panda")
        frames = self.run_in(lambda db: shop.frames_for(db, [self.ids["alice"], self.ids["boris"]]))
        self.assertEqual(frames, {self.ids["alice"]: "fr_legend_dragon"})

    def test_a_chip_that_left_the_collection_does_nothing_and_frees_the_socket(self):
        self.put_on("implant_shaolin")
        self.sql("UPDATE v4_case_inventory SET quantity=0 WHERE item_code='implant_shaolin'")
        self.assertEqual(self.run_in(lambda db: chips.power(db, 1, self.ids["alice"])), {})
        self.put_on("implant_taiji")

    def test_rollcall_bonus_is_paid_once_a_kind_and_never_for_extra_calls(self):
        self.put_on("implant_shaolin")
        aid = self.ids["alice"]
        for kind in ("morning", "morning", "evening", "extra"):
            self.run_in(lambda db: chips.on_rollcall(db, self.ids["staff"], 1, aid, kind, "2026-09-11"))
        self.assertEqual(self.stars(), 510)

    def test_qilin_pays_for_other_wearers_and_terracotta_adds_a_morning_capsule(self):
        self.put_on("implant_qilin")
        aid = self.ids["alice"]
        call = lambda day: self.run_in(lambda db: chips.on_rollcall(db, self.ids["staff"], 1, aid, "morning", day))
        call("2026-09-11")
        self.assertEqual(self.stars(), 500)                                   # один носитель — нечего платить
        self.put_on("implant_qilin", "boris")
        self.put_on("implant_terracota")
        before = self.scans()
        call("2026-09-12")
        self.assertEqual((self.stars(), self.scans()), (501, before + 1))

    def test_diary_bonus_follows_the_grade(self):
        self.put_on("implant_linguasoft")
        aid = self.ids["alice"]
        grade = lambda stars: self.run_in(lambda db: chips.on_diary(db, self.ids["staff"], 1, aid, "2026-09-11", stars))
        for stars, total in ((2, 500), (3, 510), (3, 510), (2, 500), (3, 510)):
            grade(stars)
            self.assertEqual(self.stars(), total, stars)

    def test_orders_and_prizes(self):
        self.put_on("implant_caishen")
        self.put_on("implant_red_dragon")
        aid = self.ids["alice"]
        self.assertEqual(self.run_in(lambda db: chips.on_orders(db, 1, aid, "2026-09-11", 5)), 15)
        self.assertEqual(self.run_in(lambda db: chips.on_orders(db, 1, aid, "2026-09-11", 5)), 0)
        self.assertEqual(self.run_in(lambda db: chips.on_prize(db, 1, aid, 30, "royale")), 30)
        self.assertEqual(self.run_in(lambda db: chips.on_prize(db, 1, self.ids["boris"], 30, "royale")), 0)

    def open(self, code, who="alice"):
        tier = next(t for t in cases.rules()["tiers"] if any(p["code"] == code for p in t["prizes"]))
        prize = next(p for p in tier["prizes"] if p["code"] == code)
        self.sql("UPDATE v4_case_wallets SET scans=7 WHERE account_id=?", (self.ids[who],))
        with mock.patch("zhidao_v4.cases.weighted", side_effect=[tier, prize]):
            answer = self.clients[who].post("/api/v4/seasons/1/cases/open", headers={
                "X-CSRF-Token": self.tokens[who], "X-Idempotency-Key": uuid.uuid4().hex})
        self.assertEqual(answer.status_code, 200, answer.text)
        return answer.json()

    def test_empty_bowl_pays_panda_once_a_day_and_terracotta_every_time(self):
        self.put_on("implant_panda")
        self.assertEqual(self.open("empty")["chip_bonus"], 10)
        self.assertNotIn("chip_bonus", self.open("empty"))
        self.put_on("implant_terracota")
        for _ in range(2):
            opened = self.open("empty")
            self.assertEqual((opened["chip_bonus"], opened["stars"]), (30, self.stars()))

    def test_first_legendary_brings_a_coupon_and_tells_everyone(self):
        first = self.open("implant_red_dragon")
        self.assertEqual(first["legend"], {"code": "implant_red_dragon", "coupon": True})
        self.assertNotIn("legend", self.open("implant_red_dragon"))
        self.assertEqual(self.sql("SELECT quantity FROM v4_case_inventory WHERE item_code='walk'")[0][0], 1)
        body = self.sql("SELECT body FROM v4_notices")
        self.assertEqual(len(body), 1)
        self.assertIn("Alice", body[0][0])
        readers = {r[0] for r in self.sql("SELECT account_id FROM v4_notice_recipients")}
        self.assertEqual(readers, {self.ids[n] for n in ("alice", "boris", "staff")})
        # награды — только детям
        self.assertIsNone(self.run_in(lambda db: chips.legend_drop(db, 1, self.ids["staff"], "implant_terracota")))

    def test_guanxi_discount_is_what_the_vitrine_shows_and_the_till_takes(self):
        plain = {i["code"]: i["price"] for i in self.state()["vitrine"]}
        self.put_on("implant_guanxi")
        seen = {i["code"]: i["price"] for i in self.state()["vitrine"]}
        self.assertEqual(seen["walk"], 108)
        self.assertEqual(seen, {code: price * 90 // 100 for code, price in plain.items()})
        answer = self.buy("walk")
        self.assertEqual(answer.status_code, 200, answer.text)
        self.assertEqual((answer.json()["price"], self.stars()), (108, 392))


if __name__ == "__main__":
    unittest.main()
