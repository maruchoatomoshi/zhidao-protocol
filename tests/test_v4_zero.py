from __future__ import annotations

import json
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from unittest import mock

from fastapi.testclient import TestClient

from zhidao_v4 import zero
from zhidao_v4.api import create_app
from zhidao_v4.auth import provision_local_account
from zhidao_v4.bootstrap import bootstrap_system_admin
from zhidao_v4.db import connect_database, immediate_transaction

ADMIN_PASSWORD = "correct horse battery staple"
USER_PASSWORD = "another correct horse battery"
JAN = lambda d, h=12: datetime(2027, 1, d, h, 0, tzinfo=timezone.utc)  # noqa: E731
RULES = dict(min_voters=2, full_share_pct=40, min_factions=3)


class TallyTests(unittest.TestCase):
    """Алгоритм общего решения (ZERO_SLICE_DAYS_8-12.md §8): по допускам, а не по головам."""

    sizes = {"agent": 5, "engineer": 5, "netrunner": 5, "liaison": 5, "observer": 4}

    def test_day11_example_tie_is_broken_by_the_day8_result(self):
        votes = {"liaison": ["zero"] * 3 + ["asya"], "agent": ["mu"] * 3, "observer": ["tianhao"] * 2,
                 "engineer": ["architect", "architect", "asya"], "netrunner": ["zero"]}
        outcome = zero.tally(votes, self.sizes, **RULES)
        self.assertEqual(outcome["weights"], {"zero": 1.0, "mu": 1.0, "tianhao": 1.0, "architect": 1.0})
        self.assertEqual(outcome["detail"]["netrunner"]["voted"], None)   # одного ответа мало
        event = zero.scenario()["events"]["d11_key"]
        self.assertEqual(zero.decide(event, outcome, set(), {"d8_copy": "saved"}), "zero")
        self.assertEqual(zero.decide(event, outcome, set(), {"d8_copy": "destroyed"}), "mu")
        self.assertEqual(zero.decide(event, outcome, set(), {"d8_copy": "architect"}), "architect")

    def test_nobody_answered_is_neutral_and_nobody_is_blamed(self):
        outcome = zero.tally({}, self.sizes, **RULES)
        self.assertTrue(outcome["neutral"])
        event = zero.scenario()["events"]["d11_key"]
        self.assertEqual(zero.decide(event, outcome, set(), {}), "architect")

    def test_three_friends_in_one_faction_are_one_vote(self):
        votes = {"netrunner": ["tianhao"] * 3, "agent": ["mu", "mu"], "engineer": ["architect", "architect"],
                 "liaison": ["zero", "zero"]}
        outcome = zero.tally(votes, self.sizes, **RULES)
        self.assertEqual(outcome["weights"]["tianhao"], 1.0)
        self.assertEqual(outcome["weights"]["mu"], 1.0)

    def test_split_faction_abstains_and_small_share_weighs_half(self):
        outcome = zero.tally({"agent": ["a", "b"], "engineer": ["a", "a"]}, {"agent": 5, "engineer": 10}, **RULES)
        self.assertEqual(outcome["detail"]["agent"]["voted"], None)
        self.assertEqual(outcome["weights"], {"a": 0.5})       # 2 из 10 — меньше 40%

    def test_fewer_than_three_factions_is_neutral(self):
        outcome = zero.tally({"agent": ["x", "x"], "engineer": ["x", "x"]}, self.sizes, **RULES)
        self.assertEqual((outcome["voting_factions"], outcome["neutral"]), (2, True))

    def test_unresolvable_tie_is_mixed(self):
        event = zero.scenario()["events"]["d3_choice"]
        votes = {"agent": ["reply"] * 2, "engineer": ["ask"] * 2, "liaison": ["staff"] * 2}
        outcome = zero.tally(votes, self.sizes, **RULES)
        self.assertEqual(zero.decide(event, outcome, set(), {}), "mixed")


class ZeroCoreTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "zhidao.db"
        self.bootstrap = bootstrap_system_admin(self.db_path, username="architect", password=ADMIN_PASSWORD,
                                                display_name="Архитектор")
        conn = connect_database(self.db_path)
        self.kids = {}
        try:
            with immediate_transaction(conn):
                for name in ("kid1", "kid2", "kid3"):
                    account = provision_local_account(conn, username=name, password=USER_PASSWORD, display_name=name,
                                                      role_code="participant",
                                                      actor_account_id=self.bootstrap["account"]["id"])
                    self.kids[name] = account["id"]
                    conn.execute("INSERT INTO v4_season_memberships(season_id, account_id, status) VALUES (1, ?, 'active')",
                                 (account["id"],))
                conn.execute("UPDATE v4_seasons SET status='active', starts_on=NULL WHERE id=1")
        finally:
            conn.close()
        self.now = JAN(6)
        self.clock = mock.patch("zhidao_v4.zero.utcnow", side_effect=lambda: self.now)
        self.clock.start()
        self.app = create_app(self.db_path, cookie_secure=False, session_hours=1)
        self.clients, self.tokens = {}, {}
        for name, password in (("architect", ADMIN_PASSWORD), ("kid1", USER_PASSWORD), ("kid2", USER_PASSWORD),
                               ("kid3", USER_PASSWORD)):
            client = TestClient(self.app)
            response = client.post("/api/v4/auth/login", json={"username": name, "password": password})
            self.assertEqual(response.status_code, 200, response.text)
            self.clients[name], self.tokens[name] = client, response.json()["csrf_token"]

    def tearDown(self):
        self.clock.stop()
        for client in self.clients.values():
            client.close()
        self.temp_dir.cleanup()

    def sql(self, query, values=()):
        conn = connect_database(self.db_path)
        try:
            return [dict(row) for row in conn.execute(query, values)]
        finally:
            conn.close()

    def get(self, who, path="/api/v4/zero"):
        return self.clients[who].get(path)

    def post(self, who, path, body=None):
        return self.clients[who].post("/api/v4/zero" + path, json=body or {}, headers={"X-CSRF-Token": self.tokens[who]})

    # --- назначение --------------------------------------------------------------------------------

    def test_faction_and_label_are_assigned_once_and_stay(self):
        first = self.get("kid1").json()
        again = self.get("kid1").json()
        self.assertEqual(first["faction"], again["faction"])
        self.assertIn(first["faction"]["code"], zero.FACTIONS)
        self.assertEqual(len(self.sql("SELECT 1 FROM v4_zero_players")), 1)

    def test_distribution_is_even_and_any_two_holders_cover_the_key(self):
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                for account_id in range(1000, 1030):
                    zero.assign(conn, 1, account_id, JAN(6))
        finally:
            conn.close()
        rows = self.sql("SELECT faction, label, holder FROM v4_zero_players")
        per_faction = {f: sum(r["faction"] == f for r in rows) for f in zero.FACTIONS}
        self.assertEqual(max(per_faction.values()) - min(per_faction.values()), 0)      # 30 / 5 = по 6
        per_label = {}
        for row in rows:
            per_label.setdefault(row["label"], []).append(row)
        self.assertTrue(all(len(group) == 3 for group in per_label.values()))
        for group in per_label.values():
            self.assertEqual(len({r["holder"] for r in group}), 3)
            for a in group:
                for b in group:
                    if a is not b:
                        visible = {0, 1, 2} - {zero.HIDDEN_BLOCK[a["holder"]]} | {0, 1, 2} - {zero.HIDDEN_BLOCK[b["holder"]]}
                        self.assertEqual(visible, {0, 1, 2})

    # --- календарь, личные выборы --------------------------------------------------------------------

    def test_events_open_by_calendar_and_director_can_move_the_day(self):
        body = self.get("kid1").json()
        self.assertEqual(body["day"], 3)
        self.assertEqual({e["code"] for e in body["events"]}, {"d1_track", "d2_reply", "d3_choice"})
        self.assertEqual(self.post("kid1", "/answer", {"event": "d8_copy", "option": "keep"}).status_code, 409)
        self.assertEqual(self.post("architect", "/director/day", {"day": 8}).status_code, 200)
        self.assertEqual(self.get("kid1").json()["day"], 8)
        self.assertEqual(self.post("architect", "/director/day", {"day": None}).status_code, 200)
        self.assertEqual(self.get("kid1").json()["day"], 3)
        self.assertEqual(self.post("kid1", "/director/day", {"day": 5}).status_code, 403)

    def test_answer_can_change_until_the_vote_is_closed_and_wrong_option_is_refused(self):
        self.assertEqual(self.post("kid1", "/answer", {"event": "d3_choice", "option": "nonsense"}).status_code, 400)
        self.assertEqual(self.post("kid1", "/answer", {"event": "d3_choice", "option": "reply"}).status_code, 200)
        self.assertEqual(self.post("kid1", "/answer", {"event": "d3_choice", "option": "ask"}).status_code, 200)
        rows = self.sql("SELECT option_code FROM v4_zero_answers")
        self.assertEqual([r["option_code"] for r in rows], ["ask"])
        self.now = JAN(7)           # день 4: голосование дня 3 закрывается, итог записан и не меняется
        self.assertEqual(self.post("kid1", "/answer", {"event": "d3_choice", "option": "reply"}).status_code, 409)
        result = self.sql("SELECT result FROM v4_zero_results WHERE event_code='d3_choice'")
        self.assertEqual(len(result), 1)
        self.assertEqual(result[0]["result"], "neutral")       # один ответивший — мало допусков

    def test_other_players_answers_never_leak(self):
        self.post("kid2", "/answer", {"event": "d1_track", "option": "listened"})
        body = self.get("kid1").json()
        self.assertTrue(all(e["my_option"] is None for e in body["events"]))
        self.assertNotIn("kid2", json.dumps(body, ensure_ascii=False))
        director = self.get("architect", "/api/v4/zero/director").json()
        self.assertNotIn("kid2", json.dumps(director))

    # --- ключ-фраза ------------------------------------------------------------------------------------

    def test_key_phrase_accepts_pinyin_without_tones_and_hanzi_and_hides_one_block(self):
        body = self.get("kid1").json()
        blocks = body["puzzles"]["d3_key"]["blocks"]
        self.assertEqual(sum(b is None for b in blocks), 1)
        self.assertEqual(self.post("kid1", "/puzzles/d3_key/solve", {"phrase": "wo men"}).json(), {"solved": False})
        self.assertEqual(self.post("kid1", "/puzzles/d3_key/solve", {"phrase": "Wǒmen zài zhèlǐ"}).json(), {"solved": True})
        self.assertEqual(self.post("kid2", "/puzzles/d3_key/solve", {"phrase": "我们在这里"}).json(), {"solved": True})
        self.assertTrue(self.get("kid1").json()["puzzles"]["d3_key"]["solved"])

    def test_hint_waits_for_the_evening_or_the_director(self):
        self.get("kid1")
        self.assertEqual(self.post("kid1", "/puzzles/d3_key/hint").status_code, 409)
        self.assertEqual(self.post("architect", "/director/hints", {"open": True}).status_code, 200)
        hint = self.post("kid1", "/puzzles/d3_key/hint")
        self.assertEqual(hint.status_code, 200)
        self.assertIn("zh", hint.json()["block"])

    # --- режиссёр и итоги --------------------------------------------------------------------------------

    def test_director_sees_counts_not_names_and_can_resolve(self):
        self.post("kid1", "/answer", {"event": "d3_choice", "option": "reply"})
        director = self.get("architect", "/api/v4/zero/director").json()
        vote = next(e for e in director["events"] if e["code"] == "d3_choice")
        self.assertEqual(sum(vote["answered"].values()), 1)
        self.assertEqual(vote["provisional"]["result"], "neutral")
        resolved = self.post("architect", "/director/resolve", {"event": "d3_choice"})
        self.assertEqual(resolved.json()["result"], "neutral")
        self.assertEqual(self.post("architect", "/director/resolve", {"event": "d1_track"}).status_code, 404)

    def test_cause_of_blackout_follows_the_key_result(self):
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                conn.execute("INSERT INTO v4_zero_results(season_id, event_code, result, detail_json, resolved_at)"
                             " VALUES (1, 'd11_key', 'mu', '{}', ?)", (JAN(12).isoformat(),))
        finally:
            conn.close()
        self.now = JAN(13)
        self.assertEqual(self.get("kid1").json()["cause"], "c2_purge")

    def test_staff_without_a_membership_gets_no_player_row(self):
        body = self.get("architect").json()
        self.assertTrue(body.get("staff"))
        self.assertEqual(self.sql("SELECT 1 FROM v4_zero_players"), [])

    def test_scenario_is_consistent(self):
        data = zero.scenario()
        for code, event in data["events"].items():
            for faction in zero.FACTIONS:
                self.assertTrue(zero.event_options(event, faction), (code, faction))


if __name__ == "__main__":
    unittest.main()
