"""Админка (дизайн-проход 2026-12-08): статические проверки.

Живой прогон под оператором — tools/check_v4_admin.cjs.
"""
import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
read = lambda name: (APP / name).read_text(encoding="utf-8")


class AdminCleanupTests(unittest.TestCase):
    def test_six_live_sections_in_order(self):
        html = read("index.html")
        grid = html[html.index('class="admin-nav-grid"'): html.index('data-tab-panel="admin:overview"')]
        self.assertEqual(re.findall(r'data-tab="(\w+)"', grid), ["overview", "roster", "grants", "diary", "economy", "seasons"])

    def test_no_inert_placeholder_tiles(self):
        html = read("index.html")
        grid = html[html.index('class="admin-nav-grid"'): html.index('data-tab-panel="admin:overview"')]
        self.assertNotIn("is-standby", grid)
        self.assertNotIn("data-toast", grid)
        for word in ("Объявления", "Перекличка", "Стирка"):
            self.assertNotIn(word, grid)
        self.assertNotIn("is-standby", read("aero-grade.css"))

    def test_every_tab_has_a_panel(self):
        html = read("index.html")
        for tab in ("overview", "roster", "grants", "diary", "economy", "seasons"):
            self.assertIn(f'data-tab-panel="admin:{tab}"', html)

    def test_role_badge_sits_in_the_access_plate(self):
        html = read("index.html")
        plate = html[html.index('class="admin-plate"'): html.index('class="admin-nav-grid"')]
        self.assertIn('id="adminBadge"', plate)
        head = html[html.index('data-screen="admin"'): html.index('class="admin-plate"')]
        self.assertNotIn("adminBadge", head)

    def test_two_row_grid(self):
        css = read("aero-grade.css")
        self.assertRegex(css, r"\.admin-nav-grid \{[^}]*grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)")


if __name__ == "__main__":
    unittest.main()
