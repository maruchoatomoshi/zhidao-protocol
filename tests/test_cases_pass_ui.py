import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"


def read(name):
    return (APP / name).read_text(encoding="utf-8")


class CasesPassTests(unittest.TestCase):
    def test_sheet_sits_before_motion_kit(self):
        html = read("index.html")
        self.assertIn("cases-pass.css", html)
        self.assertLess(html.index("cases-pass.css"), html.index("motion-kit.css"))
        self.assertLess(html.index("collection-pass.css"), html.index("cases-pass.css"))

    def test_font_floor(self):
        for size in re.findall(r"font(?:-size)?:[^;]*?(\d+(?:\.\d+)?)px", read("cases-pass.css")):
            self.assertGreaterEqual(float(size), 11, size)

    def test_animation_only_under_full_motion(self):
        css = read("cases-pass.css")
        for block in re.findall(r"([^{}]+)\{[^{}]*animation\s*:", css):
            self.assertIn('data-motion="full"', block)

    def test_scanner_shows_cells_not_percentages(self):
        html = read("index.html")
        self.assertIn("data-scan-cells", html)
        self.assertNotIn("%", re.search(r'<div class="case-meter".*?</div>', html, re.S).group(0))

    def test_silhouettes_and_no_innerhtml(self):
        js = read("case-play.js")
        self.assertIn("coll-ghost", js)
        self.assertNotIn("innerHTML", js)
        self.assertNotIn("innerHTML", read("implants.js"))


if __name__ == "__main__":
    unittest.main()
