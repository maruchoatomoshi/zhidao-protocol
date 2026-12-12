import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
read = lambda n: (APP / n).read_text(encoding="utf-8")


class PlacesUiTests(unittest.TestCase):
    def test_assets_wired(self):
        html = read("index.html")
        self.assertLess(html.index("places.css"), html.index("motion-kit.css"))
        self.assertIn('src="./places.js', html)
        for element in ("campusPlaceOpen", "placeCard", "placeComposer", "placeQueue", "placeFilters", "staffMapTile"):
            self.assertIn(f'id="{element}"', html)

    def test_staff_tile_lives_in_the_privileged_grid(self):
        html = read("index.html")
        grid = html[html.index('id="adminHubGrid"'):]
        self.assertLess(grid.index('id="staffMapTile"'), grid.index('id="adminHubTile"'))
        self.assertIn('data-map-mode="staff"', html)

    def test_no_innerhtml_and_font_floor(self):
        self.assertNotIn("innerHTML", read("places.js"))
        for size in re.findall(r"font(?:-size)?:[^;]*?(\d+(?:\.\d+)?)px", read("places.css")):
            self.assertGreaterEqual(float(size), 11, size)

    def test_map_click_reaches_places(self):
        self.assertIn("zhidao:campus-place", read("campus-map.js"))
        self.assertIn("zhidao:campus-place", read("places.js"))

    def test_tap_to_place_uses_the_maps_own_projection(self):
        js = read("campus-map.js")
        self.assertIn("function unproject", js)
        self.assertIn("pointAt(", js)
        self.assertIn("campusState.pick", js)
        self.assertIn("ZhidaoCampus.pick", read("places.js"))

    def test_staff_mode_known_to_map_modes(self):
        self.assertIn("staff:", read("map-modes.js"))
        self.assertIn("zhidao:map-mode", read("map-modes.js"))


if __name__ == "__main__":
    unittest.main()
