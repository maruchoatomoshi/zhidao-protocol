"""Тренировка с ботами для игр за столом (2026-12-08): статические проверки.

Живой проход — tools/check_v4_tutorial.cjs.
"""
import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
read = lambda n: (APP / n).read_text(encoding="utf-8")


class TutorialTests(unittest.TestCase):
    def test_wired_in_order(self):
        html = read("index.html")
        self.assertLess(html.index("games.js"), html.index("tutorial.js"))
        self.assertLess(html.index("tutorial.js"), html.index("tutorial-spy.js"))
        self.assertIn("tutorial.css", html)
        self.assertIn('data-tutorial="spy"', html)

    def test_cipher_scenario_wired(self):
        html = read("index.html")
        self.assertLess(html.index("tutorial.js"), html.index("tutorial-cipher.js"))
        self.assertIn('data-tutorial="cipher"', html)
        js = read("tutorial-cipher.js")
        self.assertNotIn("style=", js)
        self.assertEqual(re.findall(r"fetch\(\"([^\"]+)\"", js), ["./assets/games/cipher.json"])

    def test_outage_scenario_wired_and_keeps_the_real_manual_secret(self):
        html = read("index.html")
        self.assertLess(html.index("tutorial.js"), html.index("tutorial-outage.js"))
        self.assertIn('data-tutorial="outage"', html)
        js = read("tutorial-outage.js")
        self.assertNotIn("style=", js)
        self.assertNotIn("fetch(", js)
        # настоящие правила проводов остаются на сервере
        for real in ("первый и последний провод одного цвета", "Ровно один 黑", "Нет ни одного 白"):
            self.assertNotIn(real, js)

    def test_smuggle_scenario_wired_and_offline(self):
        html = read("index.html")
        self.assertLess(html.index("tutorial.js"), html.index("tutorial-smuggle.js"))
        self.assertIn('data-tutorial="smuggle"', html)
        js = read("tutorial-smuggle.js")
        self.assertNotIn("style=", js)
        self.assertEqual(re.findall(r"fetch\(\"([^\"]+)\"", js), ["./assets/games/smuggle.json"])
        self.assertNotIn("method: \"POST\"", js)

    def test_games_js_hands_the_network_to_the_trainer(self):
        js = read("games.js")
        self.assertIn("ZhidaoTutorial.active()", js)
        for name in ("enterTutorial", "leaveTutorial", "poke"):
            self.assertIn(name, js)

    def test_trainer_never_calls_the_network_or_the_economy(self):
        for name in ("tutorial.js", "tutorial-spy.js", "tutorial-cipher.js"):
            js = read(name)
            self.assertNotIn("/api/v4/economy", js)
            self.assertNotIn("method: \"POST\"", js)
            self.assertNotIn("style=", js)
        # единственное обращение к сети — статичный справочник мест
        self.assertEqual(re.findall(r"fetch\(\"([^\"]+)\"", read("tutorial-spy.js")), ["./assets/games/spy.json"])
        self.assertNotIn("fetch(", read("tutorial.js"))

    def test_coach_says_nothing_is_charged(self):
        self.assertIn("★ и REP не меняются", read("tutorial.js"))

    def test_font_floor(self):
        for size in re.findall(r"font-size:\s*(\d+)px", read("tutorial.css")):
            self.assertGreaterEqual(int(size), 12)


if __name__ == "__main__":
    unittest.main()
