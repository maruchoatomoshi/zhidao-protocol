"""Хаб «Ещё» — дизайн-проход 2026-12-07 (index.html, more-hub.css, story.js).

Без браузера: переходы, id, метки NEW и порядок стилей. Живой прогон —
tools/check_v4_more_hub.cjs.
"""
import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4/static/app"


class MoreHubTests(unittest.TestCase):
    def setUp(self):
        self.html = (APP / "index.html").read_text(encoding="utf-8")
        start = self.html.index('data-screen="more"')
        self.hub = self.html[start:self.html.index("</section>", start)]
        self.css = (APP / "more-hub.css").read_text(encoding="utf-8")

    def test_every_tile_leads_to_an_existing_screen(self):
        screens = set(re.findall(r'<section[^>]*\sdata-screen="([\w-]+)"', self.html))
        for target in re.findall(r'class="more-(?:tile|me)[^"]*"[^>]*data-open-screen="([\w-]+)"', self.hub):
            self.assertIn(target, screens, target)
        # Все прежние разделы хаба на месте.
        for target in ("profile", "collection", "trade", "workshop", "antivirus", "meet", "story", "shop", "campus-map", "campus-model", "admin"):
            self.assertRegex(self.hub, rf'data-open-screen="{target}"')

    def test_ids_used_by_scripts_survive(self):
        # story.js и admin.js находят плитки по id.
        for ident in ("storyBinTile", "storyLinkTile", "storyArchiveTile", "storyArchiveSub", "adminHubTile", "adminHubDivider", "adminHubGrid"):
            self.assertIn(f'id="{ident}"', self.hub, ident)
        for key in ("meet", "trade", "antivirus", "workshop"):
            self.assertIn(f'data-new="{key}"', self.hub, key)

    def test_secret_tiles_and_staff_tile_stay_hidden_by_default(self):
        for ident in ("storyBinTile", "storyLinkTile", "storyArchiveTile", "adminHubTile"):
            self.assertRegex(self.hub, rf'id="{ident}"[^>]*\shidden')
        self.assertRegex(self.hub, r'id="adminHubGrid"[^>]*\shidden')

    def test_old_hint_is_gone_and_profile_is_first(self):
        self.assertNotIn("more-profile-hint", self.hub)
        self.assertLess(self.hub.index("more-me"), self.hub.index("more-tile"))
        self.assertIn("data-account-name", self.hub[self.hub.index("more-me"):self.hub.index("more-tile")])

    def test_only_approved_chinese_is_used(self):
        # Новых иероглифов в хабе нет: только то, что уже стояло в интерфейсе.
        # Плюс прежние скрытые заглушки служебного ряда: 小组 成就 洗衣 饮水 天气 通知.
        allowed = set("更多游戏收藏交换工坊杀毒相遇档案回收站快捷方式商店校园地图模型管理小组成就洗衣饮水天气通知")
        used = set(re.findall(r"[一-鿿]", self.hub))
        self.assertLessEqual(used, allowed, used - allowed)

    def test_stylesheet_order_and_selectors(self):
        order = [self.html.index(n) for n in ("design-pass.css", "design-system-bridge.css", "more-hub.css", "motion-kit.css")]
        self.assertEqual(order, sorted(order))
        for name in ("motion-kit.js", "retro.js"):
            self.assertIn(".more-tile", (APP / name).read_text(encoding="utf-8"), name)
        self.assertIn(".more-ic", (APP / "retro.css").read_text(encoding="utf-8"))

    def test_motion_is_gated_and_touch_targets_are_big(self):
        for animation in ("more-rise", "more-beat"):
            for rule in re.finditer(rf"animation:[^;]*\b{animation}\b", self.css):
                brace = self.css.rfind("{", 0, rule.start())
                selector = self.css[self.css.rfind("}", 0, brace) + 1:brace]
                self.assertIn('[data-motion="full"]', selector, animation)
        self.assertRegex(self.css, r"\.more-tile \{[^}]*min-height: 62px")
        self.assertRegex(self.css, r"\.more-me \{[^}]*min-height: 64px")

    def test_archive_tile_shows_pending_file(self):
        story = (APP / "story.js").read_text(encoding="utf-8")
        self.assertIn("has-file", story)
        self.assertIn("Файл ждёт ответа", story)


if __name__ == "__main__":
    unittest.main()
