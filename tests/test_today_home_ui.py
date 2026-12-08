"""Главная «Сегодня» (дизайн-проход 2026-12-08): статические проверки.

Живой прогон — tools/check_v4_today_home.cjs на preview-сервере.
"""
import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
read = lambda name: (APP / name).read_text(encoding="utf-8")


class TodayHomeUiTests(unittest.TestCase):
    def test_stylesheet_loads_before_motion_kit_and_after_design_pass(self):
        html = read("index.html")
        order = [html.index(f'href="./{n}') for n in ("design-pass.css", "design-system-bridge.css", "today-home.css", "motion-kit.css")]
        self.assertEqual(order, sorted(order))

    def test_markup_keeps_hooks_and_drops_placeholder(self):
        html = read("index.html")
        for hook in ('id="homeNow"', 'id="homeNowList"', 'id="homeDay"', 'id="homeFeedList"', 'id="homeFeedMore"', 'id="homeFeedEmpty"', "journey-logo", "journey-copy"):
            self.assertIn(hook, html)
        self.assertNotIn("Маршрут ещё не активирован", html)
        self.assertNotIn("Все планы", html)

    def test_no_inline_style_attributes_in_scripts(self):
        for name in ("home-now.js", "home-sky.js"):
            self.assertFalse(re.search(r"setAttribute\(\s*[\"']style", read(name)), name)

    def test_no_new_chinese_characters(self):
        for name in ("home-now.js", "today-home.css"):
            self.assertFalse(re.search(r"[一-鿿]", read(name)), name)

    def test_motion_only_under_full_motion(self):
        css = read("today-home.css")
        for m in re.finditer(r"animation\s*:", css):
            rule_start = css.rfind("}", 0, m.start()) + 1
            selector = css[rule_start:css.index("{", rule_start)]
            self.assertIn('data-motion="full"', selector)

    def test_trip_dates_and_release_hour(self):
        self.assertIn("Date.UTC(2027, 0, 3)", read("home-sky.js"))
        self.assertIn("TRIP_DAYS = 16", read("home-sky.js"))
        self.assertIn('hainanAt("07:00")', read("home-now.js"))


if __name__ == "__main__":
    unittest.main()
