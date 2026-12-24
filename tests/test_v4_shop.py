from __future__ import annotations

import tempfile
import unittest
import uuid
from datetime import datetime, timezone
from pathlib import Path
from unittest import mock

from fastapi.testclient import TestClient

from zhidao_v4 import shop
from zhidao_v4.api import create_app
from zhidao_v4.auth import provision_local_account
from zhidao_v4.db import connect_database, immediate_transaction
from zhidao_v4.migrations import apply_migrations


PASSWORD = "a secure testing password"
# 10:00 по Шанхаю 11 сентября — витрина дня 2026-09-11.
MORNING = datetime(2026, 9, 11, 2, 0, tzinfo=timezone.utc)


class ShopTests(unittest.TestCase):
    """Витрина дня.

    Проверяются обещания витрины: одна на весь сезон-день и переживает
    перезапуск; день начинается в 07:00 по поясу сезона; покупка списывает ★
    один раз и пишется в журнал; последняя штука достаётся одному; вчерашняя
    витрина не продаёт; косметика покупается один раз, купон копится;
    надеть можно только своё.
    """

    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.path = Path(self.temp.name) / "shop.sqlite"
        apply_migrations(self.path)
        conn = connect_database(self.path)
        with immediate_transaction(conn):
            self.ids = {}
            for name, role in [("staff", "operator"), ("alice", "participant"), ("boris", "participant"),
                               ("stranger", "participant")]:
                self.ids[name] = provision_local_account(conn, username=name, password=PASSWORD,
                                                         display_name=name.capitalize(), role_code=role)["id"]
            conn.execute("INSERT INTO v4_seasons(id,code,name,status,timezone) VALUES (1,'hainan','Hainan','active','Asia/Shanghai')")
            for name in ("alice", "boris"):
                conn.execute("INSERT INTO v4_season_memberships(season_id,account_id,status) VALUES (1,?,'active')",
                             (self.ids[name],))
                conn.execute("INSERT INTO v4_case_wallets(season_id,account_id,stars) VALUES (1,?,500)", (self.ids[name],))
        conn.close()
        self.clock = mock.patch("zhidao_v4.shop.utcnow", return_value=MORNING)
        self.clock.start()
        self.app = create_app(self.path, cookie_secure=False)
        self.clients, self.tokens = {}, {}
        for name in self.ids:
            client = TestClient(self.app)
            response = client.post("/api/v4/auth/login", json={"username": name, "password": PASSWORD})
            self.assertEqual(response.status_code, 200, response.text)
            self.clients[name], self.tokens[name] = client, response.json()["csrf_token"]

    def tearDown(self):
        self.clock.stop()
        for client in self.clients.values():
            client.close()
        self.temp.cleanup()

    def sql(self, query, values=()):
        conn = connect_database(self.path)
        try:
            with immediate_transaction(conn):
                return conn.execute(query, values).fetchall()
        finally:
            conn.close()

    def state(self, who="alice"):
        response = self.clients[who].get("/api/v4/seasons/1/shop")
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()

    def buy(self, code, who="alice", day="2026-09-11", key=None):
        return self.clients[who].post(
            "/api/v4/seasons/1/shop/buy",
            headers={"X-CSRF-Token": self.tokens[who], "X-Idempotency-Key": key or uuid.uuid4().hex},
            json={"item_code": code, "shop_day": day},
        )

    def test_staff_joins_the_season_by_opening_the_shop(self):
        def seen():
            return self.clients["staff"].get("/api/v4/cases/context").json()["seasons"][0]["is_member"]
        self.assertFalse(seen())
        self.assertEqual(self.clients["stranger"].get("/api/v4/seasons/1/shop").status_code, 403)
        self.assertEqual(self.clients["staff"].get("/api/v4/seasons/1/shop").status_code, 200)
        self.assertTrue(seen())
        self.assertEqual(self.clients["staff"].get("/api/v4/seasons/1/shop/street").status_code, 200)

    def equip(self, slot, code, who="alice"):
        return self.clients[who].post("/api/v4/seasons/1/shop/equip",
                                      headers={"X-CSRF-Token": self.tokens[who]},
                                      json={"slot": slot, "item_code": code})

    def cosmetic_on_vitrine(self, state=None):
        return next(item for item in (state or self.state())["vitrine"] if item["kind"] == "cosmetic")

    # --- витрина -----------------------------------------------------------------

    def test_the_catalogue_follows_the_user_decisions(self):
        data = shop.catalogue()
        for item in data["items"]:
            if item["kind"] == "cosmetic":
                self.assertTrue(20 <= item["price"] <= 60, item["code"])
        self.assertEqual(shop.items_by_code()["walk"]["price"], 120)
        self.assertEqual((data["stock_min"], data["stock_max"], data["refresh_hour"]), (3, 5, 7))

    def test_one_vitrine_per_day_for_everyone_and_it_survives_a_restart(self):
        first = self.state("alice")
        self.assertEqual(first["shop_day"], "2026-09-11")
        codes = [item["code"] for item in first["vitrine"]]
        self.assertEqual(codes[0], "walk")
        self.assertEqual(len(codes), 1 + shop.catalogue()["cosmetics_per_day"] + len(shop.catalogue()["standing"]))
        self.assertIn("snd_xiaozhi", codes)    # голос Сяочжи продаётся каждый день, вне коллекций
        self.assertTrue(all(3 <= item["stock"] <= 5 for item in first["vitrine"]))
        self.assertEqual([i["code"] for i in self.state("boris")["vitrine"]], codes)
        restarted = TestClient(create_app(self.path, cookie_secure=False))
        restarted.post("/api/v4/auth/login", json={"username": "boris", "password": PASSWORD})
        self.assertEqual([i["code"] for i in restarted.get("/api/v4/seasons/1/shop").json()["vitrine"]], codes)
        restarted.close()

    def test_the_day_turns_at_seven_in_the_season_time_zone(self):
        season = {"timezone": "Asia/Shanghai"}
        # 06:59 по Шанхаю — ещё вчерашняя витрина, 07:00 — уже сегодняшняя.
        self.assertEqual(shop.shop_day(season, datetime(2026, 9, 10, 22, 59, tzinfo=timezone.utc)), "2026-09-10")
        self.assertEqual(shop.shop_day(season, datetime(2026, 9, 10, 23, 0, tzinfo=timezone.utc)), "2026-09-11")

    # --- покупка ---------------------------------------------------------------------

    def test_buying_charges_once_and_is_journalled(self):
        item = self.cosmetic_on_vitrine()
        first = self.buy(item["code"], key="shop-buy-once")
        self.assertEqual(first.status_code, 200, first.text)
        again = self.buy(item["code"], key="shop-buy-once")
        self.assertEqual(again.json(), first.json())
        self.assertEqual(again.headers["x-idempotent-replayed"], "true")
        state = self.state()
        self.assertEqual(state["stars"], 500 - item["price"])
        bought = next(i for i in state["vitrine"] if i["code"] == item["code"])
        self.assertEqual((bought["remaining"], bought["owned"]), (item["stock"] - 1, 1))
        ops = self.sql("SELECT operation, stars_delta FROM v4_economy_operations")
        self.assertEqual([tuple(r) for r in ops], [(shop.BUY_OPERATION, -item["price"])])

    def test_one_coupon_a_day_and_staff_purchases_leave_the_stock(self):
        self.assertEqual(self.buy("walk").status_code, 200)
        second = self.buy("walk")
        self.assertEqual(second.status_code, 409)
        self.assertIn("один в день", second.json()["detail"])
        mine = next(v for v in self.state()["vitrine"] if v["code"] == "walk")
        self.assertEqual((mine["remaining"], mine["limit_reached"]), (0, True))
        other = next(v for v in self.state("boris")["vitrine"] if v["code"] == "walk")
        self.assertEqual(other["remaining"], other["stock"] - 1)
        self.sql("INSERT INTO v4_role_assignments(account_id, role_code, season_id) VALUES (?,'operator',1)",
                 (self.ids["boris"],))
        self.assertEqual(self.buy("walk", who="boris").status_code, 200)
        self.assertEqual(self.sql("SELECT sold FROM v4_shop_stock WHERE item_code='walk'")[0]["sold"], 1)

    def test_a_cosmetic_is_bought_once_but_coupons_stack(self):
        item = self.cosmetic_on_vitrine()
        self.assertEqual(self.buy(item["code"]).status_code, 200)
        self.assertEqual(self.buy(item["code"]).status_code, 409)
        self.assertEqual(self.buy("walk").status_code, 200)
        self.sql("UPDATE v4_case_inventory SET quantity=2 WHERE item_code='walk'")
        self.assertEqual(self.state()["walk_coupons"], 2)

    def test_not_enough_stars_is_refused(self):
        self.sql("UPDATE v4_case_wallets SET stars=10 WHERE account_id=?", (self.ids["alice"],))
        response = self.buy("walk")
        self.assertEqual(response.status_code, 409)
        self.assertIn("120", response.json()["detail"])

    def test_the_last_one_goes_to_one_buyer(self):
        self.state()
        self.sql("UPDATE v4_shop_stock SET sold = stock - 1 WHERE item_code='walk'")
        self.assertEqual(self.buy("walk", who="alice").status_code, 200)
        sold_out = self.buy("walk", who="boris")
        self.assertEqual(sold_out.status_code, 409)
        self.assertEqual(self.state("boris")["stars"], 500)

    def test_yesterdays_vitrine_does_not_sell(self):
        self.assertEqual(self.buy("walk", day="2026-09-10").status_code, 409)

    def test_items_not_on_todays_vitrine_cannot_be_bought(self):
        on_sale = {item["code"] for item in self.state()["vitrine"]}
        absent = next(item["code"] for item in shop.catalogue()["items"] if item["code"] not in on_sale)
        self.assertEqual(self.buy(absent).status_code, 409)

    def test_outsiders_cannot_shop(self):
        self.assertEqual(self.clients["stranger"].get("/api/v4/seasons/1/shop").status_code, 403)
        self.assertEqual(self.buy("walk", who="stranger").status_code, 403)

    # --- косметика ------------------------------------------------------------------

    def test_only_owned_cosmetics_can_be_worn(self):
        item = self.cosmetic_on_vitrine()
        self.assertEqual(self.equip(item["slot"], item["code"]).status_code, 409)
        self.assertEqual(self.buy(item["code"]).status_code, 200)
        body = self.equip(item["slot"], item["code"])
        self.assertEqual(body.status_code, 200, body.text)
        self.assertEqual(body.json()["equipped"][item["slot"]], item["code"])
        wrong_slot = next(s for s in shop.SLOTS if s != item["slot"])
        self.assertEqual(self.equip(wrong_slot, item["code"]).status_code, 400)
        self.assertIsNone(self.equip(item["slot"], None).json()["equipped"][item["slot"]])

    def test_collections_fit_the_trip_and_the_finale_is_not_left_for_one_day(self):
        # Поездка 3–18 января: шесть коллекций по 3-3-3-3-2-2 дня, финал 17–18.
        self.sql("UPDATE v4_seasons SET starts_on='2027-01-03', ends_on='2027-01-18' WHERE id=1")
        conn = connect_database(self.path)
        try:
            season = conn.execute("SELECT * FROM v4_seasons WHERE id=1").fetchone()
            groups, _ = shop.rotation(conn, season, "2027-01-03")
            self.assertEqual([(g["starts_on"], g["ends_on"]) for g in groups], [
                ("2027-01-03", "2027-01-05"), ("2027-01-06", "2027-01-08"), ("2027-01-09", "2027-01-11"),
                ("2027-01-12", "2027-01-14"), ("2027-01-15", "2027-01-16"), ("2027-01-17", "2027-01-18")])
            for day, number in (("2027-01-05", 1), ("2027-01-06", 2), ("2027-01-16", 5),
                                ("2027-01-17", 6), ("2027-01-18", 6)):
                self.assertEqual(shop.rotation(conn, season, day)[1]["number"], number, day)
        finally:
            conn.close()

    def test_next_collection_is_announced_only_a_day_before(self):
        self.sql("UPDATE v4_seasons SET starts_on='2027-01-03', ends_on='2027-01-18' WHERE id=1")
        conn = connect_database(self.path)
        try:
            season = conn.execute("SELECT * FROM v4_seasons WHERE id=1").fetchone()
            groups, current = shop.rotation(conn, season, "2027-01-05")
            # Коллекция 1 меняется 06.01 в 07:00 по Шанхаю (= 05.01 23:00 UTC).
            early = datetime(2027, 1, 4, 5, 0, tzinfo=timezone.utc)
            late = datetime(2027, 1, 5, 5, 0, tzinfo=timezone.utc)
            self.assertIsNone(shop.announcement(season, groups, current, early))
            note = shop.announcement(season, groups, current, late)
            self.assertEqual(note["number"], 2)
            self.assertEqual(note["name"], groups[1]["name"])
            self.assertEqual(note["hours"], 18)  # 05.01 05:00 UTC → смена в 23:00 UTC
            groups, finale = shop.rotation(conn, season, "2027-01-17")
            self.assertIsNone(shop.announcement(season, groups, finale, late))
        finally:
            conn.close()

    def test_pass_card_is_bought_once_and_worn_in_its_own_slot(self):
        state = self.state()
        self.assertIsNone(state["equipped"]["card"])
        self.assertEqual(self.equip("card", "card_orbit").status_code, 409)     # не куплена
        self.assertEqual(self.buy("card_orbit").status_code, 200)
        self.assertEqual(self.equip("card", "card_orbit").json()["equipped"]["card"], "card_orbit")
        self.assertEqual(self.equip("frame", "card_orbit").status_code, 400)    # не в чужой слот
        self.assertIsNone(self.equip("card", None).json()["equipped"]["card"])   # вернулся «Нефритовый»

    def test_living_wallpapers_are_sold_every_day_and_drawn_by_the_app(self):
        walls = [c for c in shop.catalogue()["standing"] if c.startswith("wp_live_")]
        self.assertEqual(len(walls), 8)
        items = shop.items_by_code()
        self.assertEqual({i["code"] for i in items.values() if i["slot"] == "wallpaper"}, set(walls))
        app = Path(shop.__file__).parent / "static/app"
        drawer = (app / "live-walls.js").read_text(encoding="utf-8")
        for code in walls:
            self.assertIn(f'["{code[8:]}", ', drawer, code)
            self.assertIn(code, (app / "os-1.9/mart-1.js").read_text(encoding="utf-8"))
        self.assertIn('src="../live-walls.js?v=', (app / "os-1.9/index.html").read_text(encoding="utf-8"))

    def test_schedule_hides_future_names_and_marks_a_complete_collection(self):
        self.sql("UPDATE v4_seasons SET starts_on='2027-01-03', ends_on='2027-01-18' WHERE id=1")
        conn = connect_database(self.path)
        try:
            season = conn.execute("SELECT * FROM v4_seasons WHERE id=1").fetchone()
            groups, current = shop.rotation(conn, season, "2027-01-06")
            owned = {code: 1 for code in groups[0]["codes"]}
            owned[groups[1]["codes"][0]] = 1
            rows = shop.schedule(groups, current, None, owned)
            self.assertEqual([r["status"] for r in rows], ["past", "now", "next", "next", "next", "next"])
            self.assertTrue(rows[0]["complete"])
            self.assertEqual((rows[1]["owned"], rows[1]["total"], rows[1]["complete"]), (1, 3, False))
            self.assertEqual([r["name"] for r in rows[2:]], [None] * 4)
            self.assertEqual([r["owned"] for r in rows[2:]], [None] * 4)
            note = {"number": 3, "name": groups[2]["name"], "cn": groups[2]["cn"], "starts_at": "x"}
            rows = shop.schedule(groups, current, note, owned)
            self.assertEqual(rows[2]["name"], groups[2]["name"])
            self.assertIsNone(rows[3]["name"])
        finally:
            conn.close()

    def test_bought_cosmetics_do_not_break_the_collection(self):
        # Косметика лежит в той же таблице, что и призы кейсов. Коллекция её не
        # знает и падала с KeyError на первом же купленном предмете.
        self.sql("""INSERT INTO v4_case_inventory(season_id, account_id, item_code, quantity, effect_state)
                    VALUES (1, ?, 'fr_gold', 1, 'active')""", (self.ids["alice"],))
        response = self.clients["alice"].get("/api/v4/seasons/1/cases/state")
        self.assertEqual(response.status_code, 200, response.text)
        self.assertNotIn("fr_gold", [item["item_code"] for item in response.json()["inventory"]])

    def test_owned_cosmetics_say_whether_they_were_bought_or_awarded(self):
        # Экран подписывает награды («Кубок фракции» и другие) по полю kind из
        # ответа сервера, а не угадывает по коду предмета.
        self.sql("""INSERT INTO v4_case_inventory(season_id, account_id, item_code, quantity, effect_state)
                    VALUES (1, ?, 'fr_cup', 1, 'active'), (1, ?, 'fr_gold', 1, 'active')""",
                 (self.ids["alice"], self.ids["alice"]))
        kinds = {item["code"]: item["kind"] for item in self.state()["cosmetics"]}
        self.assertEqual(kinds, {"fr_cup": "award", "fr_gold": "cosmetic"})

    def test_frames_are_visible_to_others(self):
        frame = "fr_gold"
        self.sql("""INSERT INTO v4_case_inventory(season_id, account_id, item_code, quantity, effect_state)
                    VALUES (1, ?, ?, 1, 'active')""", (self.ids["alice"], frame))
        self.assertEqual(self.equip("frame", frame).status_code, 200)
        conn = connect_database(self.path)
        try:
            self.assertEqual(shop.frames_for(conn, [self.ids["alice"], self.ids["boris"]]), {self.ids["alice"]: frame})
        finally:
            conn.close()
        # В рейтинге дневников — чужими глазами.
        board = self.clients["boris"].get("/api/v4/seasons/1/diary/leaderboard").json()["items"]
        self.assertEqual({row["display_name"]: row["frame"] for row in board}, {"Alice": frame, "Boris": None})
        # И за игровым столом, где сезона нет вовсе.
        headers = {"X-CSRF-Token": self.tokens["boris"]}
        code = self.clients["boris"].post("/api/v4/games/rooms", headers=headers, json={"game": "spy"}).json()["room"]["code"]
        self.clients["alice"].post("/api/v4/games/rooms/join", headers={"X-CSRF-Token": self.tokens["alice"]}, json={"code": code})
        players = self.clients["boris"].get("/api/v4/games/rooms/current").json()["players"]
        self.assertEqual({p["display_name"]: p["frame"] for p in players}, {"Alice": frame, "Boris": None})


if __name__ == "__main__":
    unittest.main()
