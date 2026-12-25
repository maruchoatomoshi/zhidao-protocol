"""До старта сезона игры не притворяются доступными: своей копии в приложении нет."""
import unittest
from pathlib import Path

SIGNED = Path(__file__).resolve().parents[1] / "zhidao_v4/static/app/os-1.9/signed.js"


class GamesBeforeTripTests(unittest.TestCase):
    def test_shelf_is_closed_until_the_season_gives_access(self):
        code = SIGNED.read_text(encoding="utf-8")
        self.assertIn("button,i,play:false,", code)
        self.assertNotIn("play:i<4", code)

    def test_a_game_without_local_copy_never_opens_a_blank_screen(self):
        code = SIGNED.read_text(encoding="utf-8")
        start = code.index("function launchNow(k){")
        self.assertLess(code.index("if(!apps[name]&&shelf.some", start), code.index("atob(apps[name])", start))


if __name__ == "__main__":
    unittest.main()
