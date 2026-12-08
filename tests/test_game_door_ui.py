"""Единый вход в игру (2026-12-08): статические проверки."""
import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
read = lambda n: (APP / n).read_text(encoding="utf-8")


class GameDoorTests(unittest.TestCase):
    def test_files_wired_in_order(self):
        html = read("index.html")
        self.assertLess(html.index("game-door.css"), html.index("motion-kit.css"))
        self.assertLess(html.index("game-door.js"), html.index("royale.js"))
        self.assertLess(html.index("game-door.js"), html.index("market.js"))

    def test_games_use_door(self):
        self.assertIn("ZhidaoGameDoor.build", read("royale.js"))
        self.assertIn("ZhidaoGameDoor.build", read("market.js"))
        self.assertIn("door-state", read("index.html"))

    def test_no_inline_style_and_font_floor(self):
        self.assertNotIn("style=", read("game-door.js"))
        for size in re.findall(r"font-size:\s*(\d+)px", read("game-door.css")):
            self.assertGreaterEqual(int(size), 12)

    def test_door_has_state_pitch_facts_steps(self):
        js = read("game-door.js")
        for cls in ("door-state", "door-pitch", "door-facts", "door-how", "door-steps", "door-prizes"):
            self.assertIn(cls, js)


if __name__ == "__main__":
    unittest.main()
