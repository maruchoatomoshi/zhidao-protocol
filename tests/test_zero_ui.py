"""PROJECT ZERO: статические правила интерфейса (CSP, безопасный вывод, размеры, звук)."""
from __future__ import annotations

import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"


class ZeroUiRules(unittest.TestCase):
    def test_script_never_writes_server_text_as_html(self):
        js = (APP / "zero.js").read_text(encoding="utf-8")
        for bad in ("innerHTML", "outerHTML", "insertAdjacentHTML", "document.write", "eval("):
            self.assertNotIn(bad, js)
        self.assertNotRegex(js.replace("http://www.w3.org/2000/svg", ""), r"https?://")   # кроме пространства имён SVG

    def test_no_inline_style_or_external_urls_in_markup_and_css(self):
        css = (APP / "zero.css").read_text(encoding="utf-8")
        self.assertNotRegex(css, r"https?://|@import")
        for size in re.findall(r"font(?:-size)?:[^;]*?(\d+(?:\.\d+)?)px", css):
            self.assertGreaterEqual(float(size), 11, size)
        html = (APP / "index.html").read_text(encoding="utf-8")
        block = html[html.index('id="homeZero"'):html.index('id="homeZero"') + 800]
        self.assertNotIn("style=", block)

    def test_motion_respects_reduced_motion(self):
        css = (APP / "zero.css").read_text(encoding="utf-8")
        self.assertIn("prefers-reduced-motion: reduce", css)
        self.assertIn("animation: none !important", css)

    def test_screen_and_overlays_are_wired(self):
        html = (APP / "index.html").read_text(encoding="utf-8")
        for token in ('data-screen="zero"', 'id="zeroNotice"', 'id="zeroBlackout"', 'data-open-screen="zero"',
                      "./zero.js?v=", "./zero.css?v="):
            self.assertIn(token, html)
        self.assertTrue((APP / "assets" / "zero" / "track00.mp3").is_file())

    def test_answers_are_never_decided_in_the_browser(self):
        js = (APP / "zero.js").read_text(encoding="utf-8")
        for call in ("/api/v4/zero/answer", "/solve", "/hint", "/api/v4/zero/ghosts"):
            self.assertIn(call, js)
        self.assertNotIn("women zai", js.lower())          # проверки ключа в браузере нет
        self.assertNotIn("zhèlǐ", js)


if __name__ == "__main__":
    unittest.main()
