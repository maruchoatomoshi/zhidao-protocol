import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
read = lambda n: (APP / n).read_text(encoding="utf-8")


class MapModesTests(unittest.TestCase):
    def test_assets_wired_in_order(self):
        html = read("index.html")
        self.assertLess(html.index("map-modes.css"), html.index("motion-kit.css"))
        self.assertLess(html.index('src="./map-modes.js'), html.index('src="./capture.js'))

    def test_capture_entries_set_the_mode(self):
        self.assertIn('data-map-mode="capture"', read("index.html"))
        self.assertIn('ZhidaoMapMode?.set("capture")', read("home-now.js"))

    def test_map_mode_hides_capture_layer(self):
        css = read("map-modes.css")
        self.assertIn(':not([data-map-mode="capture"]) .map-game', css)
        self.assertIn('[class*="capture"]', css)

    def test_mode_resets_when_leaving(self):
        js = read("map-modes.js")
        self.assertIn('set("map")', js)
        self.assertNotIn("innerHTML", js)


if __name__ == "__main__":
    unittest.main()
