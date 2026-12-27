from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

from zhidao_v4 import games_admin, rooms, smuggle
from zhidao_v4.api import create_app
from zhidao_v4.auth import provision_local_account
from zhidao_v4.bootstrap import bootstrap_system_admin
from zhidao_v4.db import connect_database, immediate_transaction


ADMIN_PASSWORD = "correct horse battery staple"
USER_PASSWORD = "another correct horse battery"
KIDS = ("kid1", "kid2", "kid3", "kid4")


class SmuggleTests(unittest.TestCase):
    """Контрабанда (V4_GAMES.md §4.12).

    Обещания (решения пользователя 2026-09-13 и 2026-12-27): рука и сумка видны
    только владельцу; заявить можно только разрешённый товар, число товаров
    честное; взятка — одна из трёх сумм; пропуск отдаёт взятку и все товары;
    открытую сумку сервер проверяет сам — за ложь платит купец, за зря открытую
    сумку таможенник; ролей, событий и бонусов нет; побеждает тот, у кого
    больше «юани + товары»; победитель партии от четырёх игроков получает 10★,
    но не чаще раза в день; юани — только в комнате.
    """

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "zhidao.db"
        bootstrap = bootstrap_system_admin(self.db_path, username="architect", password=ADMIN_PASSWORD,
                                           display_name="Архитектор")
        self.ids: dict[str, int] = {}
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                for index, name in enumerate(KIDS, start=1):
                    account = provision_local_account(conn, username=name, password=USER_PASSWORD,
                                                      display_name=f"Купец {index}", role_code="participant",
                                                      actor_account_id=bootstrap["account"]["id"])
                    self.ids[name] = int(account["id"])
                    conn.execute("INSERT INTO v4_season_memberships(season_id, account_id, status) VALUES (1, ?, 'active')",
                                 (self.ids[name],))
                conn.execute("UPDATE v4_seasons SET status='active' WHERE id=1")
        finally:
            conn.close()
        self.app = create_app(self.db_path, cookie_secure=False, session_hours=1)
        self.sessions: dict[str, tuple[TestClient, str]] = {}
        self.code = None

    def tearDown(self):
        for client, _ in self.sessions.values():
            client.close()
        self.temp_dir.cleanup()

    # --- помощники ---------------------------------------------------------------------

    def session(self, username):
        if username not in self.sessions:
            client = TestClient(self.app)
            response = client.post("/api/v4/auth/login", json={"username": username, "password": USER_PASSWORD})
            self.assertEqual(response.status_code, 200, response.text)
            self.sessions[username] = (client, response.json()["csrf_token"])
        return self.sessions[username]

    def post(self, who, path, body=None):
        client, csrf = self.session(who)
        return client.post(path, json=body or {}, headers={"X-CSRF-Token": csrf})

    def act(self, who, action, body=None):
        return self.post(who, f"/api/v4/games/rooms/{self.code}/smuggle/{action}", body)

    def ok(self, response):
        self.assertLess(response.status_code, 300, response.text)
        return response.json()

    def seen(self, who):
        return self.ok(self.session(who)[0].get(f"/api/v4/games/rooms/{self.code}"))["game"]

    def state(self):
        conn = connect_database(self.db_path)
        try:
            return json.loads(rooms.load_room(conn, self.code)["state_json"])
        finally:
            conn.close()

    def write_state(self, state):
        conn = connect_database(self.db_path)
        try:
            conn.execute("UPDATE v4_game_rooms SET state_json=? WHERE code=?", (json.dumps(state, ensure_ascii=False), self.code))
        finally:
            conn.close()

    def pid(self, who):
        return str(self.ids[who])

    def table(self, players=KIDS):
        host, *others = players
        self.code = self.ok(self.post(host, "/api/v4/games/rooms", {"game": "smuggle"}))["room"]["code"]
        for who in others:
            self.ok(self.post(who, "/api/v4/games/rooms/join", {"code": self.code}))
        self.ok(self.act(host, "start"))

    def rig(self, players=KIDS, officer="kid1", hands=None, stalls=None, rounds=None):
        """Раскладывает раунд по-своему: кто таможенник и что на руках."""
        state = self.state()
        hands, stalls = hands or {}, stalls or {}
        state["order"] = [self.pid(p) for p in players]
        state["officer"] = self.pid(officer)
        state["round"] = 1
        state["rounds"] = rounds or len(players)
        for who in players:
            state["players"][self.pid(who)].update(hand=list(hands.get(who, ["mango"] * 6)), money=30,
                                                   stall=[{"code": c} for c in stalls.get(who, [])])
        state.update(phase="pack", bags={}, decisions={}, last_round=None, result=None)
        self.write_state(state)

    def pack(self, who, cards=(0,), declared="mango", bribe=0):
        return self.act(who, "pack", {"cards": list(cards), "declared": declared, "bribe": bribe})

    def decide(self, action, who, officer="kid1"):
        return self.act(officer, action, {"merchant": self.ids[who]})

    def money(self, who):
        return self.state()["players"][self.pid(who)]["money"]

    def stall(self, who):
        return [item["code"] for item in self.state()["players"][self.pid(who)]["stall"]]

    def sql(self, query, values=()):
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                return conn.execute(query, values).fetchall()
        finally:
            conn.close()

    def wallet(self, who):
        conn = connect_database(self.db_path)
        try:
            row = conn.execute("SELECT stars FROM v4_case_wallets WHERE season_id=1 AND account_id=?", (self.ids[who],)).fetchone()
            return int(row["stars"]) if row else 0
        finally:
            conn.close()

    # --- тайны --------------------------------------------------------------------------

    def test_hands_and_bags_stay_private(self):
        self.table()
        self.rig(hands={"kid2": ["pearl", "mango", "mango", "rice", "tea", "tea"]})
        self.assertEqual(len(self.seen("kid2")["you"]["hand"]), 6)
        self.ok(self.pack("kid2", cards=(0, 1), bribe=5))
        self.ok(self.pack("kid3"))
        self.ok(self.pack("kid4"))
        rival = json.dumps(self.seen("kid3"), ensure_ascii=False)
        self.assertNotIn("pearl", rival)
        self.assertNotIn("珍珠", rival)
        officer = self.seen("kid1")
        self.assertEqual(officer["bags"][self.pid("kid2")], {"declared": "mango", "count": 2})
        self.assertEqual(officer["you"]["bribes"][self.pid("kid2")], 5)
        self.assertNotIn("pearl", json.dumps(officer))

    def test_only_your_own_stall_value_is_shown(self):
        self.table()
        self.rig(stalls={"kid2": ["pearl", "mango"], "kid3": ["mango"]})
        self.assertEqual(self.seen("kid2")["worth"], 10)
        self.assertEqual(self.seen("kid3")["worth"], 2)
        self.assertEqual(self.seen("kid3")["table"][self.pid("kid2")], {"money": 30, "legal": {"mango": 1}, "hidden": 1})

    # --- сумка ------------------------------------------------------------------------------

    def test_packing_rules(self):
        self.table()
        self.rig(hands={"kid2": ["pearl"] + ["mango"] * 5})
        self.assertEqual(self.pack("kid2", declared="pearl").status_code, 400)
        self.assertEqual(self.pack("kid2", cards=()).status_code, 400)
        self.assertEqual(self.pack("kid2", cards=(0, 1, 2, 3, 4, 5)).status_code, 400)
        self.assertEqual(self.pack("kid2", bribe=3).status_code, 400)               # только 0, 2 или 5
        self.assertEqual(self.pack("kid1").status_code, 403)                        # таможенник
        self.ok(self.pack("kid2"))
        self.assertEqual(self.pack("kid2").status_code, 409)
        self.ok(self.act("kid2", "unpack"))
        self.assertEqual(len(self.seen("kid2")["you"]["hand"]), 6)
        state = self.state()
        state["players"][self.pid("kid2")]["money"] = 1
        self.write_state(state)
        self.assertEqual(self.pack("kid2", bribe=2).status_code, 409)

    def test_there_are_no_settings_roles_or_events(self):
        self.table()
        game = self.seen("kid2")
        for key in ("mode", "event", "tare"):
            self.assertNotIn(key, game)
        self.assertNotIn("role", game["you"])
        response = self.post("kid1", f"/api/v4/games/rooms/{self.code}/settings", {"mode": "hanzi"})
        self.assertEqual(response.status_code, 409)
        for action in ("peek", "double", "judge"):
            self.assertEqual(self.act("kid1", action, {"merchant": self.ids["kid2"]}).status_code, 404, action)

    # --- досмотр ------------------------------------------------------------------------------

    def test_passing_pays_the_bribe_and_every_good_reaches_the_stall(self):
        self.table()
        self.rig(hands={"kid2": ["pearl", "mango"] + ["rice"] * 4})
        self.ok(self.pack("kid2", cards=(0, 1), bribe=5))
        self.assertEqual(self.decide("pass", "kid2").status_code, 409)              # ещё не все сдали сумки
        self.ok(self.pack("kid3"))
        self.ok(self.pack("kid4"))
        self.assertEqual(self.act("kid2", "pass", {"merchant": self.ids["kid3"]}).status_code, 403)
        self.ok(self.decide("pass", "kid2"))
        self.assertEqual((self.money("kid2"), self.money("kid1")), (25, 35))
        self.assertEqual(sorted(self.stall("kid2")), ["mango", "pearl"])
        self.assertEqual(self.decide("open", "kid2").status_code, 409)

    def test_an_honest_bag_that_was_opened_costs_the_officer(self):
        self.table()
        self.rig()
        self.ok(self.pack("kid2", cards=(0, 1, 2)))
        self.ok(self.pack("kid3"))
        self.ok(self.pack("kid4"))
        self.ok(self.decide("open", "kid2"))
        self.assertEqual((self.money("kid2"), self.money("kid1")), (36, 24))
        self.assertEqual(self.stall("kid2"), ["mango"] * 3)
        self.assertTrue(self.seen("kid1")["decisions"][self.pid("kid2")]["honest"])

    def test_opening_a_lie_takes_everything_that_was_not_declared(self):
        self.table()
        self.rig(hands={"kid2": ["pearl", "disc", "mango", "rice", "rice", "tea"]})
        self.ok(self.pack("kid2", cards=(0, 1, 2), bribe=2))
        self.ok(self.pack("kid3"))
        self.ok(self.pack("kid4"))
        self.ok(self.decide("open", "kid2"))
        self.assertEqual((self.money("kid2"), self.money("kid1")), (30 - 9, 30 + 9))   # взятка не в счёт
        self.assertEqual(self.stall("kid2"), ["mango"])
        self.ok(self.decide("pass", "kid3"))
        self.ok(self.decide("pass", "kid4"))
        decision = self.seen("kid3")["last_round"]["decisions"][self.pid("kid2")]
        self.assertEqual((decision["confiscated"], decision["fine"]), (["pearl", "disc"], 9))
        self.assertEqual(self.seen("kid3")["round"], 2)

    # --- весы и накладная -----------------------------------------------------------------

    def test_the_manifest_shows_the_scale_and_the_expected_weight_only_to_the_officer(self):
        self.table()
        # манго 2 кг, жемчуг 1 кг: манго+жемчуг под видом двух манго весят 3 вместо 4
        self.rig(hands={"kid3": ["mango", "pearl", "mango"], "kid4": ["disc", "disc", "tea"]})
        self.ok(self.pack("kid2", cards=(0, 1)))
        self.ok(self.pack("kid3", cards=(0, 1)))
        self.ok(self.pack("kid4", cards=(0, 1), declared="tea"))
        manifest = self.seen("kid1")["you"]["manifest"]
        self.assertEqual(manifest[self.pid("kid2")], {"weight": 4, "expected": 4})
        self.assertEqual(manifest[self.pid("kid3")], {"weight": 3, "expected": 4})      # расхождение -- улика
        self.assertEqual(manifest[self.pid("kid4")], {"weight": 2, "expected": 2})      # диски весят как чай
        for who in ("kid2", "kid3", "kid4"):
            self.assertNotIn("manifest", json.dumps(self.seen(who)))
        self.ok(self.decide("open", "kid4"))
        self.assertEqual(self.stall("kid4"), [])                              # вес сошёлся, а запрещёнка поймана

    def test_every_good_has_a_weight_and_the_phrase_words(self):
        for good in smuggle.content()["goods"]:
            self.assertGreater(good["weight"], 0)
            if good["legal"]:
                self.assertEqual(len(good["ru_count"]), 3)
                self.assertEqual(set(good["counter"]), {"zh", "pinyin", "one"})
        self.assertEqual(smuggle.content()["bribe_options"], [0, 2, 5])

    # --- колода и стол --------------------------------------------------------------------

    def test_the_deck_never_runs_dry_so_a_full_table_reaches_the_end(self):
        # Живая находка 2026-12-25: впятером-вшестером колода кончалась к 4–6 раунду,
        # у купцов пустели руки, сумку собрать было не из чего, и партия вставала.
        now = rooms.utcnow()
        for players in range(3, 9):
            for _ in range(15):
                state, seated = {}, set(range(1, players + 1))
                common = {"seated": seated, "host": 1, "now": now, "settings": {}}
                smuggle.act("start", state, 1, {}, **common)
                while smuggle.in_round(state):
                    merchants = [pid for pid in state["order"] if pid != state["officer"]]
                    if state["phase"] == "pack":
                        for pid in merchants:
                            self.assertEqual(len(state["players"][pid]["hand"]), smuggle.content()["hand"])
                            cards = list(range(smuggle.content()["max_bag"]))
                            smuggle.act("pack", state, int(pid), {"cards": cards, "declared": "mango", "bribe": 0}, **common)
                    else:
                        waiting = next(pid for pid in merchants if pid not in state["decisions"])
                        smuggle.act("pass", state, int(state["officer"]), {"merchant": int(waiting)}, **common)
                self.assertEqual(state["result"]["reason"], "done")

    def test_a_table_seats_six_unless_the_organizer_says_otherwise(self):
        self.assertEqual(games_admin.limit({}, "smuggle"), 6)
        self.assertEqual(games_admin.limit({"seats": {"smuggle": 8}}, "smuggle"), 8)
        self.assertEqual(games_admin.limit({}, "spy"), 8)

    # --- итоги и приз ----------------------------------------------------------------------------

    def finish_with_kid2_ahead(self):
        self.rig(rounds=1, stalls={"kid2": ["mango"] * 3, "kid3": ["mango"]})
        for who in ("kid2", "kid3", "kid4"):
            self.ok(self.pack(who))
        for who in ("kid2", "kid3", "kid4"):
            self.ok(self.act("kid1", "pass", {"merchant": self.ids[who]}))
        return self.seen("kid2")

    def test_the_final_score_is_money_plus_goods_and_the_winner_gets_ten_stars_once_a_day(self):
        self.table()
        game = self.finish_with_kid2_ahead()
        self.assertEqual(game["phase"], "over")
        scores = game["result"]["scores"]
        self.assertEqual(scores[self.pid("kid2")], {"money": 30, "goods": 8, "contraband": 0, "total": 38})
        self.assertEqual(scores[self.pid("kid3")]["total"], 34)
        self.assertEqual(game["result"]["winners"], [self.ids["kid2"]])
        self.assertEqual(game["result"]["prizes"], {self.pid("kid2"): "granted"})
        self.assertEqual(self.wallet("kid2"), 10)
        self.ok(self.act("kid1", "start"))
        again = self.finish_with_kid2_ahead()
        self.assertEqual(again["game"], 2)
        self.assertEqual(again["result"]["prizes"], {self.pid("kid2"): "limited"})
        self.assertEqual(self.wallet("kid2"), 10)

    def test_no_more_than_three_prizes_in_seven_days(self):
        self.table()
        game = self.finish_with_kid2_ahead()
        day = self.sql("SELECT prize_day FROM v4_smuggle_prize_days")[0]["prize_day"]
        for back in (1, 3, 6):
            self.sql("INSERT INTO v4_smuggle_prize_days VALUES (1,?,date(?, ?))", (self.ids["kid2"], day, f"-{back} days"))
        self.sql("DELETE FROM v4_smuggle_prize_days WHERE prize_day=?", (day,))
        self.ok(self.act("kid1", "start"))
        game = self.finish_with_kid2_ahead()
        self.assertEqual(game["result"]["prizes"], {self.pid("kid2"): "weekly"})
        self.assertEqual(self.wallet("kid2"), 10)
        self.sql("UPDATE v4_smuggle_prize_days SET prize_day=date(prize_day, '-1 days')")     # самый старый ушёл из недели
        self.ok(self.act("kid1", "start"))
        self.assertEqual(self.finish_with_kid2_ahead()["result"]["prizes"], {self.pid("kid2"): "granted"})

    def test_a_counselor_who_wins_leaves_the_prize_to_the_best_child(self):
        self.table()
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                conn.execute("INSERT INTO v4_role_assignments(account_id, role_code, season_id) VALUES (?,'operator',1)",
                             (self.ids["kid2"],))
        finally:
            conn.close()
        game = self.finish_with_kid2_ahead()
        scores = game["result"]["scores"]
        children = {pid: row["total"] for pid, row in scores.items() if pid != self.pid("kid2")}
        best = [pid for pid, total in children.items() if total == max(children.values())]
        self.assertEqual(game["result"]["winners"], [self.ids["kid2"]])
        self.assertEqual(game["result"]["prizes"], {pid: "granted" for pid in best})
        self.assertEqual(self.wallet("kid2"), 0)

    def test_a_three_player_game_brings_no_prize_and_leaving_below_three_ends_it(self):
        self.table(players=("kid1", "kid2", "kid3"))
        self.rig(players=("kid1", "kid2", "kid3"), rounds=1, stalls={"kid2": ["pearl"]})
        for who in ("kid2", "kid3"):
            self.ok(self.pack(who))
        for who in ("kid2", "kid3"):
            self.ok(self.act("kid1", "pass", {"merchant": self.ids[who]}))
        self.assertEqual(self.seen("kid1")["result"]["prizes"], {})
        self.assertEqual(self.wallet("kid2"), 0)
        self.ok(self.act("kid1", "start"))
        self.ok(self.post("kid3", f"/api/v4/games/rooms/{self.code}/leave"))
        game = self.seen("kid1")
        self.assertEqual((game["phase"], game["result"]["reason"]), ("over", "too_few"))


if __name__ == "__main__":
    unittest.main()
