import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"


class StaffOsSkinTests(unittest.TestCase):
    def test_every_counsellor_page_loads_the_os_skin_last(self):
        for name in ("counselor", "rollcall", "diaries"):
            html = (APP / f"{name}.html").read_text(encoding="utf-8")
            sheets = re.findall(r'<link rel="stylesheet" href="([^"]+)"', html)
            self.assertTrue(sheets[-1].startswith("./staff-os.css?v="), name)

    def test_counsellor_desktop_swaps_icons_and_keeps_a_way_back(self):
        js = (APP / "os-1.9" / "account.js").read_text(encoding="utf-8")
        for label in ("Участники", "Переклички", "Дневники", "Игрок"):
            self.assertIn(label, js)
        self.assertIn("zhidao.asParticipant", js)
        self.assertIn("deskSet(true)", js)


if __name__ == "__main__":
    unittest.main()
