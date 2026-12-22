from __future__ import annotations

import json
import sys
import unittest
from datetime import timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import test_v4_royale as base_module   # noqa: E402
KIDS, RULES, Base = base_module.KIDS, base_module.RULES, base_module.RoyaleTests

SCORE = RULES["score"]


class RoyaleScoreTests(unittest.TestCase):
    """Протокол 60, режим «по очкам» (решения пользователя 2026-12-14).

    Обещания: никто не выбывает; у каждого свой уровень, выбранный в лобби; у уровня
    своё время и число вариантов; верно — 10 + до 5 за скорость, «рискнуть» ×2 или −5;
    общий рейтинг — очки × коэффициент (1 / 1,2 / 1,5); игра длится фиксированное число
    раундов; призы и REP — топ-3 по рейтингу, только в играх от 10 участников.
    """

    setUp, tearDown, sql, post, view, wallet = (Base.setUp, Base.tearDown, Base.sql, Base.post, Base.view, Base.wallet)

    def begin(self, levels=None, players=KIDS):
        levels = levels or {}
        self.assertEqual(self.post("architect", "create").status_code, 200)
        for name in players:
            body = {"level": levels[name]} if name in levels else None
            self.assertEqual(self.post(name, "join", body).status_code, 200)
        self.assertEqual(self.post("architect", "start").status_code, 200)
        self.now += timedelta(seconds=RULES["intro_seconds"])

    def state(self):
        return json.loads(self.sql("SELECT state_json FROM v4_royale_games ORDER BY id DESC LIMIT 1")[0]["state_json"])

    def play(self, who, correct=True, risk=False, wait=0):
        state = self.state()
        level = self.sql("SELECT level FROM v4_royale_players WHERE account_id=?", (self.ids[who],))[0]["level"]
        question = state["questions"][str(level)]
        choice = question["answer"] if correct else (question["answer"] + 1) % len(question["options"])
        self.now += timedelta(milliseconds=wait)
        response = self.post(who, "answer", {"choice": choice, "risk": risk})
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()

    def finish_round(self):
        self.now += timedelta(seconds=40)           # раунд закрылся по времени
        self.view()
        self.now += timedelta(seconds=SCORE["reveal_seconds"] + 1)
        return self.view()

    def test_levels_set_time_options_and_hints(self):
        self.begin({"kid01": 1, "kid02": 3})
        game = self.view("kid01")["game"]
        self.assertEqual(game["mode"], "score")
        first = self.view("kid01")["game"]["question"]
        third = self.view("kid02")["game"]["question"]
        self.assertEqual((first["seconds"], len(first["options"]), first["level"]), (25, 3, 1))
        self.assertEqual((third["seconds"], len(third["options"]), third["level"]), (12, 5, 3))
        self.assertIsNotNone(first["prompt"].get("pinyin"))
        self.assertIsNone(third["prompt"].get("pinyin"))
        self.assertNotIn("answer", first)
        self.assertNotIn('"answer":', json.dumps(self.view("kid01")["game"]))
        self.assertEqual(self.post("kid03", "join", {"level": 4}).status_code, 422)

    def test_points_speed_and_risk(self):
        self.begin({n: 1 for n in KIDS})
        self.play("kid01", True, wait=0)                       # мгновенно: 10 + 5
        self.play("kid02", True, risk=True)                    # ×2
        self.play("kid03", False, risk=True)                   # −5, но не ниже нуля
        self.play("kid04", False)                              # 0
        self.finish_round()
        rows = {r["account_id"]: r for r in self.sql("SELECT account_id, score FROM v4_royale_players")}
        self.assertEqual(rows[self.ids["kid01"]]["score"], 15)
        self.assertEqual(rows[self.ids["kid02"]]["score"], 30)
        self.assertEqual(rows[self.ids["kid03"]]["score"], 0)
        self.assertEqual(rows[self.ids["kid04"]]["score"], 0)
        self.assertEqual(rows[self.ids["kid05"]]["score"], 0)   # молчание

    def test_nobody_drops_out_and_coefficients_decide_the_ranking(self):
        levels = {n: 1 for n in KIDS}
        levels["kid02"] = 3
        self.begin(levels)
        self.play("kid01", True)                               # 15 × 1,0
        self.play("kid02", True)                               # 15 × 1,5 = 22
        self.finish_round()
        game = self.view("kid03")["game"]
        self.assertEqual(game["round"], 2)
        self.assertEqual(game["me"]["place"], 3)
        self.assertEqual(game["board"][0]["score"], 22)
        self.assertEqual(game["board"][0]["level"], 3)
        self.assertEqual(self.view("kid02")["game"]["me"]["score"], 22)
        self.assertEqual(self.sql("SELECT COUNT(*) AS n FROM v4_royale_players WHERE alive=0")[0]["n"], 0)

    def test_level_three_answer_after_its_own_deadline_is_refused(self):
        self.begin({"kid01": 3})
        state = self.state()
        self.now += timedelta(seconds=SCORE["levels"]["3"]["seconds"] + 3)
        question = state["questions"]["3"]
        response = self.post("kid01", "answer", {"choice": question["answer"]})
        self.assertEqual(response.status_code, 409)

    def test_whole_shift_ends_after_the_set_rounds_with_prizes_for_the_top_three(self):
        levels = {n: 1 for n in KIDS}
        levels["kid05"] = 2
        self.begin(levels)
        before = {n: self.wallet(n) for n in KIDS}
        for round_no in range(SCORE["rounds"]):
            self.assertEqual(self.view()["game"]["round"], round_no + 1)
            self.play("kid05", True)                            # лучший: уровень 2, всегда верно
            self.play("kid01", True)
            if round_no % 2 == 0:
                self.play("kid02", True)
            self.finish_round()
        game = self.view("kid01")["game"]
        self.assertEqual(game["status"], "over")
        places = {r["name"]: r for r in game["results"]}
        self.assertEqual(game["results"][0]["name"], "KID05")
        self.assertEqual([r["name"] for r in game["results"][:3]], ["KID05", "KID01", "KID02"])
        prizes = RULES["prizes"]
        for name, prize in zip(("kid05", "kid01", "kid02"), prizes):
            self.assertEqual(self.wallet(name), (before[name][0] + prize["stars"], before[name][1] + prize["rep"]))
        self.assertEqual(self.wallet("kid07"), before["kid07"])
        self.assertEqual(game["me"]["place"], 2)
        self.assertIn("KID05", places)

    def test_a_counselor_takes_a_place_but_the_prizes_go_to_children(self):
        self.sql("INSERT INTO v4_role_assignments(account_id, role_code, season_id) VALUES (?,'operator',1)", (self.ids["kid05"],))
        self.begin({**{n: 1 for n in KIDS}, "kid05": 2})
        before = {n: self.wallet(n) for n in KIDS}
        for round_no in range(SCORE["rounds"]):
            self.play("kid05", True)                            # вожатый впереди всех
            self.play("kid01", True)
            if round_no % 2 == 0:
                self.play("kid02", True)
            self.finish_round()
        results = self.view("kid01")["game"]["results"]
        self.assertEqual((results[0]["name"], results[0]["prize"]), ("KID05", None))
        self.assertEqual([r["prize"] for r in results[1:3]], RULES["prizes"][:2])
        self.assertEqual(self.wallet("kid05"), before["kid05"])
        first = RULES["prizes"][0]
        self.assertEqual(self.wallet("kid01"), (before["kid01"][0] + first["stars"], before["kid01"][1] + first["rep"]))

    def test_a_small_game_gives_no_prizes(self):
        small = KIDS[:3]
        self.begin({n: 1 for n in small}, players=small)
        for _ in range(SCORE["rounds"]):
            self.play("kid01", True)
            self.finish_round()
        game = self.view("kid01")["game"]
        self.assertEqual(game["status"], "over")
        self.assertTrue(all(r["prize"] is None for r in game["results"]))
        self.assertEqual(self.wallet("kid01"), (50, 0))

    def test_no_revive_and_no_surprise_votes_in_score_mode(self):
        self.begin()
        self.assertEqual(self.post("kid01", "vote", {"surprise": "fast"}).status_code, 409)
        self.assertEqual(self.post("kid01", "revive").status_code, 409)


del Base   # чтобы pytest не гонял базовые тесты ещё раз

class RoyaleNewKindsTests(unittest.TestCase):
    """«Продолжи ряд» и «Правда или блеф»: вопрос собирается, ответ один, ряд действительно продолжается."""

    def make(self, kind, options=4):
        from datetime import datetime, timezone
        from zhidao_v4 import royale
        state = {}
        royale._make_question(state, 1, datetime(2027, 1, 5, tzinfo=timezone.utc),
                              params={"seconds": 20, "options": options, "pinyin": True, "direction": "zh"}, kind=kind)
        return state["question"]

    def test_seq_answer_continues_row(self):
        from zhidao_v4 import royale
        digits = {c: i for i, c in enumerate(royale.DIGITS)}

        def num(t):
            if "十" in t:
                a, _, b = t.partition("十")
                return (digits[a] if a else 1) * 10 + (digits[b] if b else 0)
            return digits[t]
        for _ in range(60):
            q = self.make("seq", options=_ % 2 + 4)
            row = [num(t) for t in q["prompt"]["zh"].replace("？", "").split()]
            step = row[1] - row[0]
            self.assertEqual([row[i + 1] - row[i] for i in range(3)], [step] * 3)
            self.assertEqual(num(q["options"][q["answer"]]), row[-1] + step)
            self.assertEqual(len(set(q["options"])), len(q["options"]))

    def test_ded_riddle_has_one_right_answer(self):
        from zhidao_v4 import royale
        riddles = {r["zh"]: r["clues"] for r in royale.config()["riddles"]}
        for _ in range(40):
            q = self.make("ded")
            self.assertEqual(q["prompt"]["clues"], riddles[q["options"][q["answer"]]])
            self.assertEqual(len(set(q["options"])), len(q["options"]))

    def test_tf_has_two_fixed_options(self):
        seen = set()
        for _ in range(40):
            q = self.make("tf")
            self.assertEqual(q["options"], ["Правда", "Блеф"])
            seen.add(q["answer"])
        self.assertEqual(seen, {0, 1})



if __name__ == "__main__":
    unittest.main()