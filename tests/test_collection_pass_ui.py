"""«Коллекция» и каталог имплантов (дизайн-проход 2026-12-08): статические проверки.

Живой прогон — tools/check_v4_collection.cjs на preview-сервере.
"""
import json
import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
read = lambda name: (APP / name).read_text(encoding="utf-8")


class CollectionPassTests(unittest.TestCase):
    def test_stylesheet_order(self):
        html = read("index.html")
        order = [html.index(f'href="./{n}') for n in ("design-pass.css", "design-system-bridge.css", "collection-pass.css", "motion-kit.css")]
        self.assertEqual(order, sorted(order))

    def test_hooks_are_present_once(self):
        html = read("index.html")
        for hook in ("caseInventory", "caseItemCount", "collectionStatus", "collectionNote", "collectionProgress", "collectionFilters",
                     "collectionMissing", "collectionMissingBody", "collectionMissingTitle", "implantSheet", "implantList"):
            self.assertEqual(html.count(f'id="{hook}"'), 1, hook)

    def test_inventory_codes_match_the_catalogue_and_art(self):
        catalogue = json.loads((APP / "assets/implants/implants.json").read_text(encoding="utf-8"))["implants"]
        art_map = dict(re.findall(r"(implant_\w+): \"(\w+)\"", read("case-play.js")))
        codes = {i["code"] for i in catalogue}
        self.assertEqual(len(catalogue), 18)
        self.assertEqual(codes, set(art_map))
        for item in catalogue:
            self.assertEqual(art_map[item["code"]] + ".webp", item["art"], item["code"])
            self.assertTrue((APP / "assets/implants" / item["art"]).exists(), item["art"])

    def test_catalogue_opens_on_the_players_tab(self):
        js = read("implants.js")
        self.assertIn('const ORDER = ["legendary", "upgraded", "rare"]', js)
        self.assertIn("function defaultTab()", js)
        self.assertIn("tab = defaultTab();", js)

    def test_effects_are_never_presented_as_working(self):
        js = read("implants.js")
        self.assertIn("ПОКА НЕ ВКЛЮЧЁН", js)
        self.assertIn("Справочник, а не обещание", js)

    def test_old_class_names_kept_for_other_checks(self):
        self.assertIn("case-owned-item", read("case-play.js"))
        self.assertIn("data-item-code", read("case-play.js").replace("dataset.itemCode", "data-item-code"))

    def test_motion_only_under_full_motion(self):
        css = read("collection-pass.css")
        for m in re.finditer(r"animation\s*:", css):
            start = css.rfind("}", 0, m.start()) + 1
            self.assertIn('data-motion="full"', css[start:css.index("{", start)])

    def test_no_new_chinese_in_styles_and_scripts(self):
        for name in ("collection-pass.css", "implants.js"):
            self.assertFalse(re.search(r"[一-鿿]", read(name)), name)


if __name__ == "__main__":
    unittest.main()
