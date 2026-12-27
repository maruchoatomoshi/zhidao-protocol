from __future__ import annotations

import json
import tempfile
import unittest
from datetime import timedelta
from pathlib import Path
from unittest import mock

from fastapi.testclient import TestClient

from zhidao_v4 import rooms
from zhidao_v4.api import create_app
from zhidao_v4.auth import provision_local_account
from zhidao_v4.bootstrap import bootstrap_system_admin
from zhidao_v4.db import connect_database, immediate_transaction


ADMIN_PASSWORD = "correct horse battery staple"
USER_PASSWORD = "another correct horse battery"


LOGGER = "zhidao_v4.games_api"  # сюда пишется отклонённый ход бота


class GameBotTests(unittest.TestCase):
    """Боты за столом: вожатый проверяет игру один, в том числе до запуска сезона.

    Обещания: сажает ботов только ведущий из персонала и только между партиями;
    под ботом нельзя войти, в списках людей его нет; партия с ботами идёт до
    конца, не даёт ★ и не попадает в задания; комната без людей закрывается.
    """

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "zhidao.db"
        bootstrap = bootstrap_system_admin(self.db_path, username="architect", password=ADMIN_PASSWORD,
                                           display_name="Марк")
        self.ids: dict[str, int] = {}
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                for name, role in (("counselor", "operator"), ("kid1", "participant"), ("kid2", "participant")):
                    account = provision_local_account(
                        conn, username=name, password=USER_PASSWORD, display_name=name,
                        role_code=role, actor_account_id=bootstrap["account"]["id"])
                    self.ids[name] = int(account["id"])
                    if role == "participant":
                        conn.execute("INSERT INTO v4_season_memberships(season_id, account_id, status) "
                                     "VALUES (1, ?, 'active')", (self.ids[name],))
        finally:
            conn.close()
        self.app = create_app(self.db_path, cookie_secure=False, session_hours=1)
        self.sessions: dict[str, tuple[TestClient, str]] = {}
        self.code = self.game = None
        # Часы игр под управлением теста: бот ходит только после паузы.
        self.now = rooms.utcnow()
        clock = mock.patch.object(rooms, "utcnow", lambda: self.now)
        clock.start()
        self.addCleanup(clock.stop)

    def tearDown(self):
        for client, _ in self.sessions.values():
            client.close()
        self.temp_dir.cleanup()

    # --- помощники ---------------------------------------------------------------------

    def session(self, username):
        if username not in self.sessions:
            client = TestClient(self.app)
            password = ADMIN_PASSWORD if username == "architect" else USER_PASSWORD
            response = client.post("/api/v4/auth/login", json={"username": username, "password": password})
            self.assertEqual(response.status_code, 200, response.text)
            self.sessions[username] = (client, response.json()["csrf_token"])
        return self.sessions[username]

    def post(self, who, path, body=None):
        client, csrf = self.session(who)
        return client.post(path, json=body or {}, headers={"X-CSRF-Token": csrf})

    def ok(self, response):
        self.assertLess(response.status_code, 300, response.text)
        return response.json()

    def look(self, who="counselor"):
        return self.ok(self.session(who)[0].get(f"/api/v4/games/rooms/{self.code}"))

    def act(self, action, body=None, who="counselor"):
        return self.ok(self.post(who, f"/api/v4/games/rooms/{self.code}/{self.game}/{action}", body))

    def bot(self, add=True, who="counselor"):
        return self.post(who, f"/api/v4/games/rooms/{self.code}/bots", {"add": add})

    def open_room(self, game, count, who="counselor"):
        self.game = game
        self.code = self.ok(self.post(who, "/api/v4/games/rooms", {"game": game}))["room"]["code"]
        for _ in range(count):
            self.ok(self.bot(who=who))

    def wait(self, seconds=6):
        self.now += timedelta(seconds=seconds)
        return self.look()

    def state(self):
        conn = connect_database(self.db_path)
        try:
            return json.loads(rooms.load_room(conn, self.code)["state_json"])
        finally:
            conn.close()

    def sql(self, query, values=()):
        conn = connect_database(self.db_path)
        try:
            return conn.execute(query, values).fetchall()
        finally:
            conn.close()

    def activate(self):
        conn = connect_database(self.db_path)
        try:
            conn.execute("UPDATE v4_seasons SET status='active' WHERE id=1")
        finally:
            conn.close()

    def assert_no_trace(self):
        self.assertEqual(self.sql("SELECT COUNT(*) FROM v4_campaign_events")[0][0], 0)
        self.assertEqual(self.sql("SELECT COUNT(*) FROM v4_economy_operations")[0][0], 0)

    # --- кто и когда -------------------------------------------------------------------

    def test_staff_play_in_a_draft_season_and_kids_still_cannot_open_rooms(self):
        self.assertEqual(self.sql("SELECT status FROM v4_seasons WHERE id=1")[0][0], "draft")
        self.assertEqual(self.post("kid1", "/api/v4/games/rooms", {"game": "spy"}).status_code, 403)
        self.open_room("spy", 0)
        self.assertEqual(self.look()["bots"], {"count": 0, "can_change": True, "full": False})

    def test_only_the_staff_host_seats_bots_and_only_between_games(self):
        self.activate()
        self.open_room("spy", 0, who="kid1")
        self.assertEqual(self.bot(who="kid1").status_code, 403)
        self.assertIsNone(self.look("kid1")["bots"])
        self.open_room("spy", 3)
        self.ok(self.post("kid2", "/api/v4/games/rooms/join", {"code": self.code}))
        self.assertEqual(self.bot(who="kid2").status_code, 403)
        seats = self.look()
        self.assertEqual([p["display_name"] for p in seats["players"][1:4]], ["Бот Ли", "Бот Чжан", "Бот Ван"])
        self.assertTrue(all(p["present"] for p in seats["players"][1:4]))
        self.assertTrue(seats["room"]["training"])
        self.act("start")
        self.assertEqual(self.bot().status_code, 409)
        self.assertEqual(self.bot(add=False).status_code, 409)

    def test_bots_are_not_people(self):
        self.open_room("spy", 7)
        self.assertEqual(self.bot().status_code, 409)  # все места заняты
        accounts = self.ok(self.session("architect")[0].get("/api/v4/admin/accounts?limit=200"))["items"]
        self.assertFalse([a for a in accounts if a["display_name"].startswith("Бот")])
        self.assertEqual(self.sql("""SELECT COUNT(*) FROM v4_external_identities
            WHERE account_id IN (SELECT account_id FROM v4_bot_accounts)""")[0][0], 0)
        self.assertEqual(self.sql("""SELECT COUNT(*) FROM v4_role_assignments
            WHERE account_id IN (SELECT account_id FROM v4_bot_accounts)""")[0][0], 0)
        # Те же семь ботов садятся в следующую комнату, новые не заводятся.
        self.ok(self.post("counselor", f"/api/v4/games/rooms/{self.code}/leave"))
        self.assertEqual(self.sql("SELECT COUNT(*) FROM v4_game_rooms")[0][0], 0)  # одни боты — комнаты нет
        self.open_room("cipher", 7)
        self.assertEqual(self.sql("SELECT COUNT(*) FROM v4_bot_accounts")[0][0], 7)
        self.ok(self.bot(add=False))
        self.assertEqual(self.look()["bots"]["count"], 6)

    # --- партии до конца ---------------------------------------------------------------

    def test_spy_round_ends_without_anyone_else(self):
        with self.assertNoLogs(LOGGER, "WARNING"):
            self.activate()
            self.open_room("spy", 3)
            self.act("start")
            for _ in range(200):
                room = self.wait(20)
                game = room["game"]["round"]
                if game["phase"] == "reveal":
                    break
                me = room["you"]
                if game["phase"] == "vote" and game["vote"]["can_vote"] and game["vote"]["your_vote"] is None:
                    self.act("vote", {"yes": True})
                elif game["phase"] == "final_vote" and game["final_vote"]["your_vote"] is None:
                    self.act("final-vote", {"target_account_id": next(p for p in game["participants"] if p != me)})
            self.assertEqual(game["phase"], "reveal")
            self.assertTrue(self.state()["result"]["training"])
            self.assert_no_trace()

    def test_spy_bots_talk_and_keep_the_turn_moving(self):
        with self.assertNoLogs(LOGGER, "WARNING"):
            self.open_room("spy", 3)
            self.act("start")
            asked = answered = 0
            turns = set()
            for _ in range(60):
                room = self.wait(8)
                view = room["game"]["round"]
                if view["phase"] != "discussion":
                    break
                me, turn, said = room["you"], view["turn"], room["game"].get("bot_say") or {}
                turns.add(turn["n"])
                if turn["asker"] == me:
                    self.assertEqual(len(said["answers"]), 3)      # по ответу на каждый из трёх вопросов
                    answered += 1
                    self.act("next", {"n": turn["n"]})
                else:
                    self.assertIn("zh", said["question"])
                    asked += 1
                    if turn["target"] == me:
                        self.assertNotIn("answer", said)          # за человека бот не отвечает
                        self.act("next", {"n": turn["n"]})
                    else:
                        self.assertTrue(said["answer"])           # двое ботов: очередь пойдёт сама
            self.assertGreaterEqual(len(turns), 3)
            self.assertTrue(asked or answered)

    def test_cipher_bots_clue_and_guess_while_the_human_is_a_captain(self):
        with self.assertNoLogs(LOGGER, "WARNING"):
            self.open_room("cipher", 3)
            self.act("team", {"team": "red"})
            self.act("captain")
            for _ in range(3):
                room = self.wait()
            self.assertEqual(room["game"]["unassigned"], [])
            self.assertEqual({len(team["members"]) for team in room["game"]["teams"].values()}, {2})
            self.act("start")
            for _ in range(200):
                room = self.wait()
                game = room["game"]
                if game["phase"] == "over":
                    break
                if game["phase"] == "clue" and game["turn"]["team"] == "red":
                    self.act("clue", {"count": 2})
            self.assertEqual(game["phase"], "over")
            self.assert_no_trace()

    def test_cipher_bot_captain_tells_the_human_the_first_letters(self):
        with self.assertNoLogs(LOGGER, "WARNING"):
            self.open_room("cipher", 3)
            self.act("team", {"team": "red"})
            for _ in range(6):
                room = self.wait()
            me = room["you"]
            self.assertNotIn(room["game"]["teams"]["red"]["captain"], (None, me))  # капитаном сел бот
            self.act("start")
            for _ in range(60):
                game = self.wait()["game"]
                if game.get("bot_say"):
                    break
            self.assertEqual((game["phase"], game["turn"]["team"]), ("guess", "red"))
            self.assertIn("Перевод начинается на «", game["bot_say"][0])

    def test_outage_human_fixes_it_by_what_the_bot_experts_say(self):
        with self.assertNoLogs(LOGGER, "WARNING"):
            self.open_room("outage", 2)
            self.act("start")
            room = self.look()
            self.assertTrue(room["game"]["you_technician"])
            self.assertEqual(len(room["game"]["bot_say"]), len(room["game"]["modules"]))
            for index, module in enumerate(self.state()["modules"]):
                if module["type"] == "wires":
                    self.act("cut", {"module": index, "wire": module["answer"]})
                elif module["type"] == "keypad":
                    for zh in module["order"]:
                        self.act("press", {"module": index, "symbol": module["shown"].index(zh)})
                elif module["type"] == "compass":
                    from zhidao_v4 import outage
                    for zh in module["sequence"]:
                        self.act("direction", {"module": index, "direction": outage.DIRECTIONS[zh][1]})
                else:
                    self.act("number", {"module": index, "value": module["value"]})
            self.assertTrue(self.look()["game"]["result"]["success"])
            self.assert_no_trace()

    def test_outage_bot_technician_plays_the_round_out(self):
        with self.assertNoLogs(LOGGER, "WARNING"):
            self.open_room("outage", 2)
            bot_id = self.look()["players"][1]["account_id"]
            self.act("technician", {"account_id": bot_id})
            self.act("start")
            for _ in range(60):
                game = self.wait(5)["game"]
                if game["phase"] == "over":
                    break
            self.assertEqual(game["phase"], "over")
            self.assertIn(game["result"]["reason"], ("defused", "strikes", "time"))

    def test_smuggle_with_bots_runs_to_the_end_and_pays_nothing(self):
        with self.assertNoLogs(LOGGER, "WARNING"):
            self.activate()
            self.open_room("smuggle", 3)
            self.assertEqual(self.look()["room"]["prize_stars"], 0)
            self.ok(self.post("kid1", "/api/v4/games/rooms/join", {"code": self.code}))
            self.act("start")
            for _ in range(400):
                kid = self.look("kid1")["game"]
                room = self.wait()
                game = room["game"]
                if game["phase"] == "over":
                    break
                for who, seen in (("counselor", game), ("kid1", kid)):
                    you = seen.get("you") or {}
                    if seen["phase"] == "pack" and you and not you["officer"] and "bag" not in you:
                        card = next((i for i, c in enumerate(you["hand"]) if c["legal"]), 0)
                        self.post(who, f"/api/v4/games/rooms/{self.code}/smuggle/pack",
                                  {"cards": [card], "bribe": 0, "declared": you["hand"][card]["code"] if you["hand"][card]["legal"] else "mango"})
                    elif seen["phase"] == "inspect" and you.get("officer"):
                        for pid in seen["bags"]:
                            if pid not in seen["decisions"]:
                                self.post(who, f"/api/v4/games/rooms/{self.code}/smuggle/pass", {"merchant": int(pid)})
            self.assertEqual(game["phase"], "over")
            self.assertEqual(game["result"]["reason"], "done")
            self.assertEqual(game["result"]["stars"], 0)
            self.assert_no_trace()


if __name__ == "__main__":
    unittest.main()
