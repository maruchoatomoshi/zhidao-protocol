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

    @mock.patch.object(zero, "SMALL_SEASON", 0)          # обычная смена: десять меток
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
        self.now = JAN(6, 4)                 # 12:00 по Хайнаню
        self.get("kid1")
        self.assertEqual(self.post("kid1", "/puzzles/d3_key/hint").status_code, 409)
        self.now = JAN(6, 11)                # 19:00: вечер даты ключа, подсказка открывается сама
        self.assertEqual(self.post("kid1", "/puzzles/d3_key/hint").status_code, 200)
        self.now = JAN(6, 4)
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

    def test_marks_page_for_counselors_shows_pairs_without_answers(self):
        self.now = JAN(7)
        self.get("kid1")
        self.post("kid1", "/answer", {"event": "d4_file", "option": "kept"})
        self.assertEqual(self.get("kid1", "/api/v4/zero/marks").status_code, 403)
        body = self.get("architect", "/api/v4/zero/marks").json()
        members = [m for g in body["groups"] for m in g["members"]]
        self.assertEqual(len(members), 1)
        self.assertTrue(members[0]["today"])
        self.assertNotIn("kept", json.dumps(body))
        self.assertTrue(body["groups"][0]["lonely"])
        self.assertEqual(body["silent_today"], [])

    def test_director_sees_which_finale_is_coming(self):
        self.now = JAN(10)
        body = self.get("architect", "/api/v4/zero/director").json()
        self.assertFalse(body["finale"]["settled"])
        self.assertFalse(body["finale"]["open"])
        self.assertIn(body["finale"]["ending"], ("control", "balance", "freedom", "reboot"))
        self.assertIn(body["finale"]["after_credits"]["version"], ("A", "B"))

    def test_staff_without_a_membership_gets_no_player_row(self):
        body = self.get("architect").json()
        self.assertTrue(body.get("staff"))
        self.assertEqual(self.sql("SELECT 1 FROM v4_zero_players"), [])

    def test_scenario_is_consistent(self):
        data = zero.scenario()
        only_some = {"d9_second_key": {"netrunner"}, "d10_share": {"liaison"},
                     "d8_dat_stamps": {"netrunner"}, "d8_order": {"observer"},
                     "d9_agent_log": {"agent"}, "d10_power": {"engineer"}}
        for code, event in data["events"].items():
            for faction in zero.FACTIONS:
                expected = faction in only_some.get(code, set(zero.FACTIONS))
                self.assertEqual(bool(zero.event_options(event, faction)), expected, (code, faction))
        for ending in zero.ENDINGS:                       # у каждого финала есть тёплая строка «иначе»
            self.assertNotIn("any", data["finale"]["epilogues"][ending][-1])
            self.assertNotIn("all", data["finale"]["epilogues"][ending][-1])
        flags = {f for e in data["events"].values() for opts in e["options"].values() for o in opts
                 for f in zero.option_flags(o)}
        for ending in zero.ENDINGS:                       # эпилоги ссылаются только на существующие следы
            for row in data["finale"]["epilogues"][ending]:
                self.assertLessEqual(set(row.get("any", [])) | set(row.get("all", [])), flags | {"anchor_restore"}, row)
        for code, event in data["events"].items():             # у каждого события есть вступление для каждого допуска
            for faction in zero.FACTIONS:
                intro = event["intro"] if "sender" in event["intro"] else (
                    event["intro"].get(faction) or event["intro"].get("all"))
                self.assertIn(intro["sender"], data["senders"], (code, faction))
        for event in data["events"].values():
            if event.get("requires"):
                self.assertIn(event["requires"], flags)


class FinaleTableTests(unittest.TestCase):
    """ZERO_DAYS_13-18.md §4–5: каждая строка таблиц финала, модификаторов, сцены после титров и эпилогов."""

    def test_main_ending_follows_the_day15_vote(self):
        for stand, ending in (("mu", "control"), ("architect", "balance"), ("zero", "freedom")):
            self.assertEqual(zero.ending_for({"d15_stand": stand}), ending)

    def test_mixed_day15_falls_back_to_the_blackout_cause(self):
        for cause, ending in (("c1_zero", "freedom"), ("c2_purge", "control"), ("c3_protect", "balance"),
                              ("c4_plan", "balance")):
            self.assertEqual(zero.ending_for({"d15_stand": "mixed", "_cause": cause}), ending)

    def test_day15_tie_is_broken_by_cause_and_neutral_goes_to_the_architect(self):
        event = zero.scenario()["events"]["d15_stand"]
        tie = {"neutral": False, "weights": {"mu": 1.0, "zero": 1.0}}
        self.assertEqual(zero.decide(event, tie, set(), {"_cause": "c1_zero"}), "zero")
        self.assertEqual(zero.decide(event, tie, set(), {"_cause": "c2_purge"}), "mu")
        self.assertEqual(zero.decide(event, tie, set(), {"_cause": "c3_protect"}), "mixed")
        tie3 = {"neutral": False, "weights": {"mu": 1.0, "architect": 1.0}}
        self.assertEqual(zero.decide(event, tie3, set(), {"_cause": "c4_plan"}), "architect")
        self.assertEqual(zero.decide(event, {"neutral": True, "weights": {}}, set(), {}), "architect")

    def test_reboot_needs_freedom_restored_anchor_and_destroyed_copy(self):
        base = {"d15_stand": "zero", "asya_anchor": "restore", "d8_copy": "destroyed"}
        self.assertEqual(zero.ending_for(base), "reboot")
        self.assertEqual(zero.ending_for(dict(base, d8_copy="saved")), "freedom")
        self.assertEqual(zero.ending_for(dict(base, asya_anchor="hide")), "freedom")
        self.assertEqual(zero.ending_for(dict(base, d15_stand="architect")), "balance")

    def test_modifiers(self):
        hide, publish = {"asya_anchor": "hide"}, {"tianhao_archive": "publish"}
        self.assertEqual(zero.modifiers_for("freedom", hide, False), ["butterfly"])
        self.assertEqual(zero.modifiers_for("balance", hide, False), ["butterfly"])
        self.assertEqual(zero.modifiers_for("control", hide, False), [])
        self.assertEqual(zero.modifiers_for("reboot", hide, False), [])
        self.assertEqual(zero.modifiers_for("balance", publish, False), ["white_tiger"])
        self.assertEqual(zero.modifiers_for("control", publish, False), ["white_tiger", "new_order"])
        self.assertEqual(zero.modifiers_for("control", {"tianhao_archive": "keep"}, False), [])
        self.assertEqual(zero.modifiers_for("control", {}, True), ["genesis"])

    def test_after_credits(self):
        self.assertEqual(zero.after_credits("control", ["white_tiger", "new_order"])["version"], "B")
        self.assertEqual(zero.after_credits("freedom", ["white_tiger"]),
                         {"version": "B", "teaser": False, "genesis": False})
        for ending in ("freedom", "balance"):
            self.assertEqual(zero.after_credits(ending, []), {"version": "A", "teaser": True, "genesis": False})
        for ending in ("control", "reboot"):
            self.assertEqual(zero.after_credits(ending, []), {"version": "A", "teaser": False, "genesis": False})
        self.assertTrue(zero.after_credits("reboot", ["genesis"])["genesis"])

    def test_every_epilogue_row(self):
        cases = [
            ("control", {"order_obeyed", "file_kept"}, 0), ("control", {"copy_saved"}, 1), ("control", {"file_kept"}, 1),
            ("control", set(), 3), ("control", {"anchor_restore"}, 2),
            ("balance", {"phrase_shared", "false_report", "confessed"}, 0), ("balance", {"false_report", "confessed"}, 1),
            ("balance", {"false_report"}, 3), ("balance", set(), 3), ("balance", {"anchor_restore"}, 2),
            ("freedom", {"d2_see", "anchor_restore"}, 0), ("freedom", {"d2_see", "own_path"}, 1),
            ("freedom", {"own_path"}, 2), ("freedom", set(), 3),
            ("reboot", {"view_alive_yes", "d1_listened"}, 0), ("reboot", {"d1_listened"}, 1), ("reboot", set(), 2),
        ]
        for ending, traces, row in cases:
            self.assertEqual(zero.epilogue_for(ending, traces)["row"], row, (ending, traces))


class ZeroCampaignTests(ZeroCoreTests):
    """Дни 4–18 на живой базе: слитые даты, закрытие, смена допуска, решения героев, финал."""

    def run_sql(self, query, values=()):
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                conn.execute(query, values)
        finally:
            conn.close()

    def result(self, code, value):
        self.run_sql("INSERT INTO v4_zero_results(season_id, event_code, result, detail_json, resolved_at)"
                     " VALUES (1, ?, ?, '{}', ?)", (code, value, JAN(3).isoformat()))

    def set_faction(self, who, faction):
        self.get(who)
        self.run_sql("UPDATE v4_zero_players SET faction=? WHERE account_id=?", (faction, self.kids[who]))

    def events(self, who):
        return {e["code"]: e for e in self.get(who).json()["events"]}

    def test_merged_dates_keep_both_days_open_until_the_date_ends(self):
        self.now = JAN(14, 4)                  # 14 января, 12:00 по Хайнаню: дни 15 и 16
        events = self.events("kid1")
        self.assertFalse(events["d16_advice"]["closed"])
        self.assertEqual(self.post("kid1", "/answer", {"event": "d16_advice", "option": "publish"}).status_code, 200)

    def test_personal_choice_closes_when_its_date_passes_and_the_file_waits_until_day12(self):
        self.now = JAN(5)
        self.assertEqual(self.post("kid1", "/answer", {"event": "d2_reply", "option": "see"}).status_code, 200)
        self.now = JAN(6)
        self.assertEqual(self.post("kid1", "/answer", {"event": "d2_reply", "option": "who"}).status_code, 409)
        self.now = JAN(12)                     # день 12: файл ещё можно решить
        self.assertEqual(self.post("kid1", "/answer", {"event": "d4_file", "option": "kept"}).status_code, 200)
        self.now = JAN(12, 4)                  # 12:00 по Хайнаню: письма МЮ ещё нет
        self.assertNotIn("d13_mu_compare", self.events("kid1"))
        self.assertEqual(self.post("kid1", "/answer", {"event": "d13_mu_compare", "option": "match"}).status_code, 409)
        self.now = JAN(12, 12)                 # 20:00: после БЛЭКАУТА
        self.assertEqual(self.events("kid1")["d13_mu_compare"]["code"], "d13_mu_compare")   # открыт файлом
        self.now = JAN(13)
        self.assertEqual(self.post("kid1", "/answer", {"event": "d4_file", "option": "deleted"}).status_code, 409)

    def test_a_neutral_result_is_told_as_neutral_not_as_a_winner(self):
        self.now = JAN(13)                      # голосов нет вовсе: d11_key уходит в нейтральный итог «architect»
        events = self.events("kid1")
        self.assertEqual(events["d11_key"]["result"], "architect")
        self.assertTrue(events["d11_key"]["neutral"])
        self.assertIn("Марк Альбертович", events["d11_key"]["neutral_ru"])
        self.assertTrue(events["d3_choice"]["neutral"])

    def test_reply_to_the_file_depends_on_the_faction(self):
        self.set_faction("kid1", "agent")
        self.now = JAN(7)
        body = self.post("kid1", "/answer", {"event": "d4_file", "option": "to_asya"}).json()
        self.assertEqual(body["reply_ru"], "Если найдёшь ещё записи, сохрани их.")
        self.assertEqual(self.events("kid1")["d4_file"]["reply_ru"], body["reply_ru"])

    def test_passport_badge_for_agents_who_played_to_the_finale(self):
        self.set_faction("kid1", "agent")
        self.set_faction("kid2", "agent")
        self.set_faction("kid3", "engineer")
        codes = list(zero.scenario()["events"])[:10]
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                for code in codes:
                    for who in ("kid1", "kid3"):
                        conn.execute("INSERT INTO v4_zero_answers(season_id, account_id, event_code, option_code, answered_at)"
                                     " VALUES (1,?,?,?,?)", (self.kids[who], code, "x", "2027-01-10T00:00:00Z"))
                conn.execute("INSERT INTO v4_zero_answers(season_id, account_id, event_code, option_code, answered_at)"
                             " VALUES (1,?,?,?,?)", (self.kids["kid2"], codes[0], "x", "2027-01-10T00:00:00Z"))
        finally:
            conn.close()

        def badge(who):
            return self.get(who, "/api/v4/zero/passport").json()["badge"]
        self.now = JAN(14, 12)
        self.assertIsNone(badge("kid1"))                       # финал ещё не открыт
        self.now = JAN(15, 12)
        found = badge("kid1")
        self.assertEqual((found["faction"], found["title_ru"]), ("agent", "ZERO · Агент"))
        self.assertNotIn("reviewed", found)
        self.assertIsNone(badge("kid2"))                       # агент, но почти не играл
        self.assertIsNone(badge("kid3"))                       # другой допуск: значка пока нет

    def test_late_votes_count_with_one_voter_per_faction(self):
        events = zero.scenario()["events"]
        for code in ("d11_key", "d14_advice", "d15_stand", "d16_advice"):
            self.assertEqual(events[code]["min_voters"], 1)
        self.assertEqual(events["d7_friend"]["min_count"], 3)
        votes = {"agent": ["zero"], "engineer": ["zero"], "netrunner": ["mu"], "liaison": ["zero"]}
        sizes = {"agent": 6, "engineer": 6, "netrunner": 6, "liaison": 6, "observer": 6}
        self.assertTrue(zero.tally(votes, sizes, **{**RULES, "min_voters": 2})["neutral"])
        self.assertFalse(zero.tally(votes, sizes, **{**RULES, "min_voters": 1})["neutral"])

    def test_agent_and_engineer_have_their_own_tasks(self):
        self.set_faction("kid1", "agent")
        self.set_faction("kid2", "engineer")
        self.now = JAN(10)          # 10 января по Хайнаню: дни 9 и 10
        self.assertEqual(self.post("kid1", "/answer", {"event": "d9_agent_log", "option": "out"}).status_code, 200)
        self.assertNotIn("agent_sharp", self.traces("kid1"))
        self.post("kid1", "/answer", {"event": "d9_agent_log", "option": "door"})
        self.assertIn("agent_sharp", self.traces("kid1"))
        self.assertEqual(self.post("kid2", "/answer", {"event": "d9_agent_log", "option": "door"}).status_code, 404)
        self.post("kid2", "/answer", {"event": "d10_power", "option": "extra"})
        self.assertIn("engineer_found", self.traces("kid2"))
        self.now = JAN(14)
        self.assertIn("Ты нашёл лишний источник питания", self.get("kid2").json()["echoes"][0]["text_ru"])
        self.assertIn("Ты заметил запись", self.get("kid1").json()["echoes"][0]["text_ru"])

    def test_memories_open_by_day_and_change_nothing(self):
        memories = zero.scenario()["memories"]
        self.assertEqual(len(memories), 16)
        self.assertEqual(len({m["code"] for m in memories}), 16)
        self.assertEqual(sum(len(m["panels"]) for m in memories), 40)
        self.now = JAN(6)           # день 3
        self.assertEqual([m["code"] for m in self.get("kid1").json()["memories"]], ["xiaozhi_quiet"])
        self.assertEqual(self.post("kid1", "/memory", {"code": "mu_night", "reaction": "care"}).status_code, 409)
        self.assertEqual(self.post("kid1", "/memory", {"code": "NOPE", "reaction": "x"}).status_code, 404)
        self.assertEqual(self.post("kid1", "/memory", {"code": "xiaozhi_quiet", "reaction": "x"}).status_code, 400)
        body = self.post("kid1", "/memory", {"code": "xiaozhi_quiet", "reaction": "need"}).json()
        self.assertIn("Спасибо", body["reply_ru"])
        again = self.post("kid1", "/memory", {"code": "xiaozhi_quiet", "reaction": "more"}).json()
        self.assertEqual(again["reaction"], "need")           # первая реакция остаётся
        shown = self.get("kid1").json()["memories"][0]
        self.assertEqual((shown["my_reaction"], shown["reply_ru"] is not None), ("need", True))
        self.assertNotIn("reply_ru", shown["reactions"][0])
        conn = connect_database(self.db_path)
        try:
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM v4_zero_answers WHERE event_code NOT LIKE 'memory:%'").fetchone()[0], 0)
            self.assertFalse({s for s in zero.traces_of(conn, 1, self.kids["kid1"])} - {"voted_d3"})
        finally:
            conn.close()
        self.now = JAN(14)
        cond = ("blackout_", "asya_re", "asya_hid", "tianhao_pub", "tianhao_kept")
        codes = [m["code"] for m in self.get("kid1").json()["memories"]]
        self.assertEqual(len([c for c in codes if not c.startswith(cond)]), 8)     # 8 общих сцен
        self.assertEqual(len([c for c in codes if c.startswith("blackout_")]), 1)  # из четырёх сцен BLACKOUT только одна
        conn = connect_database(self.db_path)
        try:
            cause = zero._results(conn, 1)["_cause"]
        finally:
            conn.close()
        mine = [m["code"] for m in memories if m.get("when", {}).get("_cause") == cause]
        self.assertEqual([c for c in codes if c.startswith("blackout_")], mine)      # показана сцена именно своей причины

    def test_faction_switch_happens_once(self):
        self.set_faction("kid1", "agent")
        self.now = JAN(7)
        self.assertEqual(self.post("kid1", "/answer", {"event": "d6_switch", "option": "stay"}).status_code, 200)
        self.assertEqual(self.post("kid1", "/answer", {"event": "d6_switch", "option": "liaison"}).status_code, 200)
        self.assertEqual(self.get("kid1").json()["faction"]["code"], "liaison")
        self.assertEqual(self.post("kid1", "/answer", {"event": "d6_switch", "option": "observer"}).status_code, 409)
        self.assertTrue(self.events("kid1")["d6_switch"]["closed"])
        self.assertIn("faction_switched", self.traces("kid1"))

    def traces(self, who):
        conn = connect_database(self.db_path)
        try:
            return zero.traces_of(conn, 1, self.kids[who])
        finally:
            conn.close()

    def test_events_with_requirements_and_faction_only_events_stay_hidden(self):
        self.set_faction("kid1", "engineer")
        self.set_faction("kid2", "netrunner")
        self.now = JAN(9)
        self.post("kid1", "/answer", {"event": "d8_copy", "option": "false_report"})
        self.post("kid2", "/answer", {"event": "d8_copy", "option": "note"})
        self.now = JAN(10)
        self.assertNotIn("d9_second_key", self.events("kid1"))
        self.assertIn("d9_second_key", self.events("kid2"))
        self.assertNotIn("d10_share", self.events("kid2"))
        self.assertEqual(self.post("kid1", "/answer", {"event": "d9_second_key", "option": "open"}).status_code, 404)
        self.now = JAN(14)
        self.assertIn("d16_confess", self.events("kid1"))
        self.assertNotIn("d16_confess", self.events("kid2"))
        self.assertEqual(self.post("kid1", "/answer", {"event": "d16_confess", "option": "confess"}).status_code, 200)

    def test_own_path_is_marked_only_against_the_faction_line(self):
        self.set_faction("kid1", "agent")
        self.set_faction("kid2", "observer")
        self.now = JAN(14)
        self.post("kid1", "/answer", {"event": "d15_stand", "option": "zero"})
        self.post("kid2", "/answer", {"event": "d15_stand", "option": "zero"})
        self.assertIn("own_path", self.traces("kid1"))
        self.assertNotIn("own_path", self.traces("kid2"))
        self.post("kid1", "/answer", {"event": "d15_stand", "option": "mu"})
        self.assertNotIn("own_path", self.traces("kid1"))
        self.assertTrue(self.events("kid1")["d15_stand"]["note_ru"])

    def test_friend_phrase_needs_five_answers(self):
        self.now = JAN(9)
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                for account_id in range(2000, 2005):
                    zero.assign(conn, 1, account_id, JAN(9))
                    conn.execute("INSERT INTO v4_zero_answers VALUES (1, ?, 'd7_friend', 'listens', ?)",
                                 (account_id, JAN(9).isoformat()))
                conn.execute("INSERT INTO v4_zero_answers VALUES (1, 2009, 'd7_friend', 'icecream', ?)",
                             (JAN(9).isoformat(),))
        finally:
            conn.close()
        self.now = JAN(13)
        body = self.get("kid1").json()
        self.assertEqual(body["friend_phrase_ru"], "Друг слушает")
        self.assertEqual(self.sql("SELECT result FROM v4_zero_results WHERE event_code='d7_friend'")[0]["result"], "listens")

    def test_friend_phrase_with_few_answers_is_none(self):
        self.now = JAN(9)
        self.post("kid1", "/answer", {"event": "d7_friend", "option": "listens"})
        self.now = JAN(13)
        self.assertNotIn("friend_phrase_ru", self.get("kid1").json())

    def test_hero_decision_is_staff_only_and_irreversible(self):
        self.now = JAN(9)
        self.assertEqual(self.post("architect", "/director/decide",
                                   {"decision": "asya_anchor", "value": "restore"}).status_code, 409)   # рано
        self.now = JAN(13, 10)               # 18:00 по Хайнаню
        self.assertEqual(self.post("kid1", "/director/decide",
                                   {"decision": "asya_anchor", "value": "hide"}).status_code, 403)
        self.assertEqual(self.post("architect", "/director/decide",
                                   {"decision": "asya_anchor", "value": "maybe"}).status_code, 400)
        done = self.post("architect", "/director/decide", {"decision": "asya_anchor", "value": "restore"})
        self.assertEqual(done.json(), {"decision": "asya_anchor", "value": "restore"})
        self.assertEqual(self.post("architect", "/director/decide",
                                   {"decision": "asya_anchor", "value": "hide"}).status_code, 409)
        self.assertEqual(self.sql("SELECT result FROM v4_zero_results WHERE event_code='asya_anchor'")[0]["result"],
                         "restore")
        self.assertEqual(len(self.sql("SELECT 1 FROM v4_zero_results WHERE event_code='d14_advice'")), 0)  # совет не закрыт
        self.assertEqual(len(self.sql("SELECT 1 FROM v4_audit_log WHERE action='zero.decide'")), 1)          # кто нажал, записано
        decision = self.get("architect", "/api/v4/zero/director").json()["decisions"][0]
        self.assertEqual((decision["value"], decision["by"]), ("restore", "staff"))
        self.assertEqual(self.get("kid1").json()["decisions"], {"asya_anchor": "restore"})

    def test_hero_button_opens_only_in_the_evening_and_future_votes_cannot_be_resolved(self):
        self.now = JAN(13, 2)                # 10:00: рано, совет смены ещё собирает голоса
        self.assertEqual(self.post("architect", "/director/decide",
                                   {"decision": "asya_anchor", "value": "restore"}).status_code, 409)
        self.now = JAN(9)
        self.assertEqual(self.post("architect", "/director/resolve", {"event": "d15_stand"}).status_code, 409)
        self.assertEqual(self.sql("SELECT 1 FROM v4_zero_results WHERE event_code='d15_stand'"), [])

    def test_morning_of_day_4_answers_the_day_3_result_and_decisions_get_cards(self):
        self.post("kid1", "/answer", {"event": "d3_choice", "option": "reply"})
        self.post("kid2", "/answer", {"event": "d3_choice", "option": "reply"})
        self.post("kid3", "/answer", {"event": "d3_choice", "option": "reply"})
        self.now = JAN(7)
        d4 = next(e for e in self.get("kid1").json()["events"] if e["code"] == "d4_file")
        self.assertIn("prelude", d4)
        self.assertIn(d4["prelude"]["sender"], ("zero", "xiaozhi"))     # три «ответить»: голос ZERO, а при нейтральном итоге Сяочжи
        self.result("asya_anchor", "hide")
        self.now = JAN(13)
        cards = self.get("kid1").json()["decision_cards"]
        self.assertEqual(cards[0]["sender"], "asya")
        self.assertIn("спрятала", cards[0]["ru"])

    def test_forced_day_never_closes_votes_by_itself(self):
        self.get("kid1")
        self.assertEqual(self.post("architect", "/director/day", {"day": 15}).status_code, 200)
        self.get("kid1")
        self.assertEqual(self.sql("SELECT 1 FROM v4_zero_results"), [])
        self.assertEqual(self.post("architect", "/director/day", {"day": None}).status_code, 200)

    def test_staff_run_the_game_but_do_not_play_it(self):
        self.assertEqual(self.post("architect", "/answer", {"event": "d3_choice", "option": "reply"}).status_code, 403)
        self.assertTrue(self.get("architect").json().get("staff"))
        self.assertEqual(self.sql("SELECT 1 FROM v4_zero_answers"), [])

    def test_without_a_press_the_decision_follows_the_advice_at_21(self):
        self.now = JAN(14, 12)               # 20:00 — ещё ждём
        self.get("kid1")
        self.assertEqual(self.sql("SELECT 1 FROM v4_zero_results WHERE event_code='tianhao_archive'"), [])
        self.result("d16_advice", "publish")
        self.now = JAN(14, 13)               # 21:00 — срок
        self.assertEqual(self.get("kid1").json()["decisions"]["tianhao_archive"], "publish")

    def test_neutral_advice_falls_back_to_the_default(self):
        self.now = JAN(13, 13)
        self.post("kid1", "/answer", {"event": "d14_advice", "option": "restore"})      # один голос — нейтрально
        self.assertEqual(self.get("kid1").json()["decisions"]["asya_anchor"], "hide")
        self.now = JAN(15, 2)                # ночь после 14-го: срок Тяньхао тоже прошёл
        self.assertEqual(self.get("kid1").json()["decisions"]["tianhao_archive"], "keep")

    def test_documents_colours_and_reveal(self):
        self.now = JAN(7)
        documents = self.get("kid1").json()["documents"]["d5"]
        self.assertEqual(list(documents["items"]), [documents["mine"]])
        self.post("kid1", "/answer", {"event": "d5_compare", "option": "mismatch"})
        self.assertEqual(set(self.get("kid1").json()["documents"]["d5"]["items"]), {"red", "blue"})
        self.now = JAN(8)
        self.assertEqual(set(self.get("kid2").json()["documents"]["d5"]["items"]), {"red", "blue"})

    def test_ghosts_only_on_their_day(self):
        self.now = JAN(7)
        self.assertEqual(self.post("kid1", "/ghosts", {"tab": "rep"}).status_code, 409)
        self.now = JAN(8)
        self.assertEqual(self.post("kid1", "/ghosts", {"tab": "rep"}).json(), {"tab": "rep", "word": "не"})
        self.assertEqual(self.post("kid1", "/ghosts", {"tab": "nowhere"}).status_code, 404)
        ghosts = self.get("kid1").json()["ghosts"]
        self.assertEqual((ghosts["found"], len(ghosts["pending"]), ghosts["active"]), ({"rep": "не"}, 4, True))
        self.assertNotIn("complete_count", ghosts)
        self.now = JAN(9)
        self.assertEqual(self.get("kid1").json()["ghosts"]["pending"], [])

    def test_voices_echoes_and_experiment(self):
        self.now = JAN(11)
        voices = self.get("kid1").json()["voices"]
        self.assertEqual(len({v["code"] for v in voices}), 2)
        self.now = JAN(14)                      # дни 15 и 16: отголоски
        self.assertEqual(self.get("kid1").json()["echoes"][0]["speaker_ru"], "Сяочжи")
        self.now = JAN(15)                      # дни 17 и 18: без нажатия архив остался закрытым
        self.assertFalse(self.get("kid1").json()["experiment04"])
        self.run_sql("UPDATE v4_zero_results SET result='publish' WHERE event_code='tianhao_archive'")
        self.assertTrue(self.get("kid1").json()["experiment04"])

    def test_day2_reply_comes_with_the_message_and_earns_stamps(self):
        self.now = JAN(5)
        body = self.post("kid1", "/answer", {"event": "d2_reply", "option": "where"}).json()
        self.assertEqual(body["reply"]["zh"], "我在……很黑。")
        self.assertEqual(self.post("kid1", "/answer", {"event": "d2_reply", "option": "later"}).json().get("reply"), None)
        self.assertEqual(self.get("kid1").json()["stamps"], [])
        self.post("kid1", "/answer", {"event": "d2_reply", "option": "see"})
        self.assertEqual([st["code"] for st in self.get("kid1").json()["stamps"]], ["first_contact"])
        self.post("kid1", "/answer", {"event": "d1_track", "option": "listened"})
        self.assertEqual([st["code"] for st in self.get("kid1").json()["stamps"]], ["signal00", "first_contact"])
        self.now = JAN(5)
        self.assertEqual(self.events("kid1")["d2_reply"]["reply"]["pinyin"], "tài hǎo le!")

    def test_key_stamp_and_vote_stamp(self):
        self.post("kid1", "/puzzles/d3_key/solve", {"phrase": "我们在这里"})
        self.post("kid1", "/answer", {"event": "d3_choice", "option": "ask"})
        self.assertEqual([st["code"] for st in self.get("kid1").json()["stamps"]], ["key_done", "voice_counted"])

    def test_key_count_is_public_only_from_five(self):
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                for account_id in range(3000, 3004):
                    zero.assign(conn, 1, account_id, JAN(6))
                    conn.execute("INSERT INTO v4_zero_solved VALUES (1, ?, 'd3_key', ?)", (account_id, JAN(6).isoformat()))
            self.assertNotIn("keys_solved", self.get("kid1").json())
            with immediate_transaction(conn):
                zero.assign(conn, 1, 3005, JAN(6))
                conn.execute("INSERT INTO v4_zero_solved VALUES (1, 3005, 'd3_key', ?)", (JAN(6).isoformat(),))
        finally:
            conn.close()
        self.assertEqual(self.get("kid1").json()["keys_solved"], 5)

    def test_blackout_opens_at_19_on_day_12_and_carries_the_cause(self):
        self.result("d11_key", "mu")
        self.now = JAN(12, 4)                # 12:00 по Хайнаню
        blackout = self.get("kid1").json()["blackout"]
        self.assertEqual((blackout["open"], blackout["cause"], blackout["texts"]["cause"]["tone"]), (False, "c2_purge", "gold"))
        self.now = JAN(12, 11)               # 19:00
        self.assertTrue(self.get("kid1").json()["blackout"]["open"])
        self.now = JAN(11, 11)
        self.assertNotIn("blackout", self.get("kid1").json())

    def test_a_hero_answers_next_day_and_writes_the_farewell(self):
        self.now = JAN(6)           # день 3
        self.post("kid1", "/memory", {"code": "xiaozhi_quiet", "reaction": "need"})
        self.assertEqual(self.get("kid1").json()["followups"], [])            # в тот же день тихо
        self.now = JAN(7)
        note, = self.get("kid1").json()["followups"]
        self.assertEqual((note["hero"], note["ru"].startswith("Я сегодня всё утро повторял «вы нужны»")), ("xiaozhi", True))
        self.now = JAN(11)
        self.post("kid1", "/memory", {"code": "mu_night", "reaction": "care"})
        conn = connect_database(self.db_path)
        try:                        # поровну: пишет тот, кому отвечали последним
            letter = zero.farewell(conn, 1, self.kids["kid1"], "balance")
            self.assertEqual((letter["speaker_ru"], letter["zh"]), ("Михаил Юрьевич", "一路平安。"))
            self.assertIn("Вы просто заботитесь", letter["parts"][1])
            silent = zero.farewell(conn, 1, self.kids["kid2"], "balance")     # не отвечал никому
            self.assertEqual((silent["hero"], len(silent["parts"])), ("xiaozhi", 1))
        finally:
            conn.close()
        self.now = JAN(17, 11)
        self.assertEqual(self.get("kid1").json()["finale"]["farewell"]["hero"], "mu")

    def test_every_reaction_has_a_follow_up_and_a_line_in_the_letter(self):
        data = zero.scenario()
        for memory in data["memories"]:
            for reaction in memory["reactions"]:
                self.assertTrue(reaction["next_ru"], memory["code"])
                self.assertIn(reaction["code"], data["farewell"]["heroes"][memory["hero"]]["quotes"])

    def test_finale_opens_on_the_evening_of_january_15(self):
        self.result("d11_key", "zero")
        self.result("d8_copy", "saved")
        self.result("asya_anchor", "hide")
        self.result("tianhao_archive", "keep")
        self.result("d15_stand", "zero")
        self.now = JAN(15, 4)                # 12:00 — финала ещё нет
        self.assertNotIn("finale", self.get("kid1").json())
        self.now = JAN(15, 11)               # 19:00
        finale = self.get("kid1").json()["finale"]
        self.assertEqual((finale["ending"], finale["modifiers"]), ("freedom", ["butterfly"]))
        self.assertEqual(finale["after_credits"], {"version": "A", "teaser": True, "genesis": False})
        self.assertEqual(finale["epilogue"]["row"], 3)
        self.assertEqual(finale["counts"], {})           # меньше пяти — числа прячутся
        self.now = JAN(16, 3)                # день вылета: финал остаётся
        self.assertIn("finale", self.get("kid1").json())

    def test_switch_is_closed_after_its_date_even_if_the_director_rewinds_the_day(self):
        self.set_faction("kid1", "agent")
        self.now = JAN(11)
        self.post("architect", "/director/day", {"day": 5})
        body = self.post("kid1", "/answer", {"event": "d6_switch", "option": "liaison"})
        self.assertEqual(body.status_code, 409)
        self.assertEqual(self.get("kid1").json()["faction"]["code"], "agent")

    def test_switch_is_closed_once_the_kid_answered_later_days(self):
        self.set_faction("kid1", "agent")
        self.now = JAN(8)
        self.post("architect", "/director/day", {"day": 8})
        self.assertEqual(self.post("kid1", "/answer", {"event": "d8_copy", "option": "keep"}).status_code, 200)
        self.post("architect", "/director/day", {"day": 5})
        self.assertEqual(self.post("kid1", "/answer", {"event": "d6_switch", "option": "liaison"}).status_code, 409)

    def test_switch_refuses_a_faction_that_is_already_full(self):
        self.set_faction("kid1", "agent")
        for i in range(8):
            self.run_sql("INSERT INTO v4_zero_players VALUES (1, ?, 'observer', 1, 0, ?)", (9000 + i, JAN(6).isoformat()))
        self.now = JAN(7)
        self.assertEqual(self.post("kid1", "/answer", {"event": "d6_switch", "option": "observer"}).status_code, 409)
        self.assertEqual(self.post("kid1", "/answer", {"event": "d6_switch", "option": "liaison"}).status_code, 200)

    def test_genesis_is_frozen_when_the_finale_opens(self):
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                for name in ("kid1", "kid2", "kid3"):
                    zero.assign(conn, 1, self.kids[name], JAN(6))
                    conn.execute("INSERT INTO v4_zero_solved VALUES (1, ?, 'd3_key', ?)", (self.kids[name], JAN(6).isoformat()))
                    conn.execute("INSERT INTO v4_zero_answers VALUES (1, ?, 'd9_conclusion', 'zero', ?)",
                                 (self.kids[name], JAN(11).isoformat()))
                conn.execute("INSERT INTO v4_zero_results VALUES (1, 'd7_friend', 'listens', '{}', ?)", (JAN(11).isoformat(),))
                zero.freeze_genesis(conn, 1, JAN(17))
                conn.execute("DELETE FROM v4_zero_solved")
            results = zero._results(conn, 1)
            self.assertEqual(results["_genesis"], "yes")
            self.assertTrue(zero.genesis_reached(conn, 1, results))
        finally:
            conn.close()

    def test_small_season_makes_one_label_per_trio_and_every_part_is_present(self):
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                for name in ("kid1", "kid2", "kid3"):
                    zero.assign(conn, 1, self.kids[name], JAN(6))
            rows = [dict(r) for r in conn.execute("SELECT label, holder FROM v4_zero_players")]
            self.assertEqual({r["label"] for r in rows}, {1})          # 4 участника: одна метка
            self.assertEqual(sorted(r["holder"] for r in rows), [0, 1, 2])
            self.assertEqual(zero.small_size(conn, 1), len(self.kids))
        finally:
            conn.close()

    def test_small_season_votes_by_answer_and_polls_need_fewer_voices(self):
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                for name in ("kid1", "kid2", "kid3"):
                    zero.assign(conn, 1, self.kids[name], JAN(6))
                    conn.execute("UPDATE v4_zero_players SET faction='agent' WHERE account_id=?", (self.kids[name],))
                    conn.execute("INSERT INTO v4_zero_answers VALUES (1, ?, 'd7_friend', 'listens', ?)",
                                 (self.kids[name], JAN(9).isoformat()))
                conn.execute("INSERT INTO v4_zero_answers VALUES (1, ?, 'd8_copy', 'keep', ?)",
                             (self.kids["kid1"], JAN(10).isoformat()))
                conn.execute("INSERT INTO v4_zero_answers VALUES (1, ?, 'd8_copy', 'keep', ?)",
                             (self.kids["kid2"], JAN(10).isoformat()))
            self.assertEqual(zero.compute(conn, 1, "d7_friend")[1], "listens")      # 3 одинаковых ответа при пороге 2
            outcome, result = zero.compute(conn, 1, "d8_copy")
            self.assertFalse(outcome["neutral"])                                      # два ответа одного допуска = два голоса
            self.assertEqual(result, "saved")
        finally:
            conn.close()

    def test_genesis_needs_most_labels_not_every_one(self):
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                for label in range(1, 11):
                    conn.execute("INSERT INTO v4_zero_players VALUES (1, ?, 'agent', ?, 0, ?)",
                                 (9100 + label, label, JAN(6).isoformat()))
                for label in range(1, 8):
                    conn.execute("INSERT INTO v4_zero_solved VALUES (1, ?, 'd3_key', ?)", (9100 + label, JAN(6).isoformat()))
                    conn.execute("INSERT INTO v4_zero_answers VALUES (1, ?, 'd9_conclusion', 'zero', ?)",
                                 (9100 + label, JAN(11).isoformat()))
            self.assertTrue(zero.genesis_reached(conn, 1, {"d7_friend": "listens"}))      # 7 из 10 меток
            with immediate_transaction(conn):
                conn.execute("DELETE FROM v4_zero_solved WHERE account_id=9107")
            self.assertFalse(zero.genesis_reached(conn, 1, {"d7_friend": "listens"}))     # 6 из 10
        finally:
            conn.close()

    @mock.patch.object(zero, "SMALL_SEASON", 0)
    def test_genesis_needs_every_label(self):
        conn = connect_database(self.db_path)
        try:
            with immediate_transaction(conn):
                for name in ("kid1", "kid2", "kid3"):
                    zero.assign(conn, 1, self.kids[name], JAN(6))
                    conn.execute("INSERT INTO v4_zero_solved VALUES (1, ?, 'd3_key', ?)", (self.kids[name], JAN(6).isoformat()))
                    conn.execute("INSERT INTO v4_zero_answers VALUES (1, ?, 'd9_conclusion', 'zero', ?)",
                                 (self.kids[name], JAN(11).isoformat()))
            self.assertFalse(zero.genesis_reached(conn, 1, {"d7_friend": "none"}))
            self.assertTrue(zero.genesis_reached(conn, 1, {"d7_friend": "listens"}))
            with immediate_transaction(conn):
                conn.execute("DELETE FROM v4_zero_answers WHERE account_id=?", (self.kids["kid2"],))
            self.assertFalse(zero.genesis_reached(conn, 1, {"d7_friend": "listens"}))      # 2 из 3 меток: ниже 70 %
        finally:
            conn.close()


if __name__ == "__main__":
    unittest.main()
