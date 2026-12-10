"""Сквозной проход (дизайн-проход 2026-12-08): статические проверки.

Живой прогон по всем экранам — tools/check_v4_common_pass.cjs.
"""
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "zhidao_v4" / "static" / "app"
read = lambda name: (APP / name).read_text(encoding="utf-8")

SMALL_FONT = re.compile(r"font(?:-size)?\s*:\s*(?:(?:normal|italic|bold|bolder|\d{3}|small-caps|[a-z]+)\s+){0,3}(\d+(?:\.\d+)?)px")


class CommonPassTests(unittest.TestCase):
    def test_every_guide_button_is_the_unified_component(self):
        html = read("index.html")
        buttons = re.findall(r"<button[^>]*data-game-guide=\"[^\"]*\"[^>]*>.*?</button>", html, flags=re.S)
        self.assertGreaterEqual(len(buttons), 15)
        for tag in buttons:
            self.assertIn("guide-btn", tag)
            self.assertIn('class="guide-q"', tag)
        self.assertIn('aria-label="Как играть?"', html)

    def test_stylesheet_order(self):
        html = read("index.html")
        order = [html.index(f'href="./{n}') for n in ("design-pass.css", "design-system-bridge.css", "common-pass.css", "motion-kit.css")]
        self.assertEqual(order, sorted(order))

    def test_no_font_below_11px_in_any_stylesheet(self):
        files = [f for f in APP.glob("*.css")] + list((ROOT / "design" / "reference").rglob("*.css"))
        bad = []
        for path in files:
            for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
                for match in SMALL_FONT.finditer(line):
                    if float(match.group(1)) < 11:
                        bad.append(f"{path.name}:{number}: {line.strip()[:80]}")
        self.assertEqual(bad, [])

    def test_back_button_and_action_heights(self):
        self.assertRegex(read("common-pass.css"), r"\.map-back\s*\{[^}]*min-width:\s*44px;[^}]*min-height:\s*44px")
        self.assertIn("min-height: 44px", read("campus-model.css"))
        self.assertIn("min-height: 44px;", read("aero-grade.css"))

    def test_motion_only_under_full_motion(self):
        css = read("common-pass.css")
        for m in re.finditer(r"transform\s*:", css):
            start = css.rfind("}", 0, m.start()) + 1
            self.assertIn('data-motion="full"', css[start:css.index("{", start)])


if __name__ == "__main__":
    unittest.main()
