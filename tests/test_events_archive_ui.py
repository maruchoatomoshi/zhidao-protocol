"""«Ивенты» и «Архив» — дизайн-проход 2026-12-07 (games-catalog.js, story.js, events-archive.css).

Без браузера: разметка и правила, которые легко сломать правкой в другом месте.
Живой прогон на мок-данных — tools/check_v4_events_archive.cjs.
"""
import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4/static/app"


class EventsArchiveUiTests(unittest.TestCase):
    def setUp(self):
        self.html = (APP / "index.html").read_text(encoding="utf-8")
        self.catalog = (APP / "games-catalog.js").read_text(encoding="utf-8")
        self.story = (APP / "story.js").read_text(encoding="utf-8")
        self.css = (APP / "events-archive.css").read_text(encoding="utf-8")

    def test_stylesheet_loads_after_the_layers_it_overrides_and_before_motion_kit(self):
        order = [self.html.index(name) for name in ("design-pass.css", "design-system.css", "design-system-bridge.css", "events-archive.css", "motion-kit.css")]
        self.assertEqual(order, sorted(order))

    def test_no_inline_styles_are_built_by_the_scripts(self):
        # CSP: style-src 'self'. Позицию и размеры ставит CSS или element.style.
        for name, source in (("games-catalog.js", self.catalog), ("story.js", self.story)):
            self.assertNotRegex(source, r'<[a-z]+[^>]*\sstyle=', name)
            self.assertNotIn('setAttribute("style"', source, name)

    def test_archive_markup_has_the_new_slots(self):
        for ident in ("storyMessage", "storyMeter", "storyCaption", "storyFinale", "storyToday", "storyTodayBody", "storyList", "storyProgress"):
            self.assertIn(f'id="{ident}"', self.html, ident)
        self.assertIn("arc-term", self.html)

    def test_archive_does_not_name_unreleased_files(self):
        # Названия ещё не вышедших дней — спойлер: клиенту их не присылают,
        # и рисовать их из головы нельзя.
        self.assertIn("скрытый файл", self.story)
        self.assertNotRegex(self.story, r"Коралловый|BlueJoy|Движок PEK")

    def test_chinese_headings_are_not_invented(self):
        # Китайский в интерфейсе — только согласованный; новые заголовки без него.
        self.assertIn('{ key: "soon", title: "Дальше сегодня", zh: "" }', self.catalog)
        self.assertNotIn("此刻", self.catalog + self.html)

    def test_motion_is_gated_and_reduced_motion_is_respected(self):
        for animation in ("ev-sweep", "ev-ken", "ev-beat", "arc-beat", "arc-flash", "arc-glow"):
            for rule in re.finditer(rf"animation:[^;]*\b{animation}\b", self.css):
                brace = self.css.rfind("{", 0, rule.start())
                selector = self.css[self.css.rfind("}", 0, brace) + 1:brace]
                self.assertIn('[data-motion="full"]', selector, animation)
        self.assertIn("Kit.on", self.story)
        self.assertIn("Kit.enter", self.catalog)

    def test_touch_targets_are_at_least_44px(self):
        for selector in (".ev-go", ".arc-today-body .btn", ".arc-file .btn"):
            block = re.search(re.escape(selector) + r"\s*\{[^}]*min-height:\s*44px", self.css)
            self.assertIsNotNone(block, selector)

    def test_season_clock_is_hainan(self):
        # Время рынка приходит строкой «09:00» без пояса; файл выходит в 07:00.
        self.assertIn("+08:00", self.catalog)
        self.assertIn("T07:00:00+08:00", self.story)


if __name__ == "__main__":
    unittest.main()
