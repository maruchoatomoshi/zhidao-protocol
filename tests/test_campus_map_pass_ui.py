"""Экран «Карта кампуса» (дизайн-проход 2026-12-08): статические проверки.

Живой прогон — tools/check_v4_campus_map.cjs на preview-сервере.
"""
import json
import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
read = lambda name: (APP / name).read_text(encoding="utf-8")


class CampusMapPassTests(unittest.TestCase):
    def test_stylesheet_order(self):
        html = read("index.html")
        order = [html.index(f'href="./{n}') for n in ("design-pass.css", "design-system-bridge.css", "campus-map-pass.css", "motion-kit.css")]
        self.assertEqual(order, sorted(order))

    def test_hooks_used_by_scripts_are_kept(self):
        html = read("index.html")
        for hook in ("campusCanvas", "campusLocate", "campusStatus", "campusMarkOpen", "campusBeaconScan", "captureHud", "captureDuel", "beaconPanel",
                     "campusInfo", "campusRouteBtn", "campusLegend", "campusSourceNote", "campusMarkCard", "campusMarkComposer", "storyPlaceCard", "capturePointCard",
                     "mapGame", "captureNow", "captureTabs", "campusZoomIn", "campusZoomOut", "campusInfoClose"):
            self.assertEqual(html.count(f'id="{hook}"'), 1, hook)

    def test_locate_zoom_and_point_card_live_on_the_map(self):
        html = read("index.html")
        start = html.index('<article class="campus-map"')
        end = html.index('<p class="campus-status-line">')
        inside = html[start:end]
        for hook in ("campusLocate", "campusZoomIn", "campusInfo"):
            self.assertIn(f'id="{hook}"', inside)

    def test_library_label_confirmed_without_touching_verified(self):
        data = json.loads((APP / "assets/maps/campus.geojson").read_text(encoding="utf-8"))
        group = next(g for g in data["landmark_groups"] if g["id"] == "library-complex")
        self.assertTrue(group["label_confirmed"])
        self.assertFalse(group["verified"])
        by_id = {f["properties"]["id"]: f["properties"] for f in data["features"]}
        for fid in group["feature_ids"]:
            self.assertEqual(by_id[fid]["name_zh"], "图书馆")
            self.assertFalse(by_id[fid]["verified"])
        self.assertIn("label_confirmed", read("campus-map.js"))

    def test_every_other_feature_stays_unverified(self):
        data = json.loads((APP / "assets/maps/campus.geojson").read_text(encoding="utf-8"))
        self.assertTrue(all(f["properties"]["verified"] is False for f in data["features"]))

    def test_motion_only_under_full_motion(self):
        css = read("campus-map-pass.css")
        for m in re.finditer(r"animation\s*:", css):
            start = css.rfind("}", 0, m.start()) + 1
            self.assertIn('data-motion="full"', css[start:css.index("{", start)])

    def test_no_new_chinese_in_styles_and_script_edits(self):
        self.assertFalse(re.search(r"[一-鿿]", read("campus-map-pass.css")))


if __name__ == "__main__":
    unittest.main()
