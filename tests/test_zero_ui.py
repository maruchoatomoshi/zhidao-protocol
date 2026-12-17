"""PROJECT ZERO в ZHIDAO OS 1.9: статические правила страницы «Сигнал 00» и моста (CSP, безопасный вывод, размеры)."""
from __future__ import annotations

import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
SVG_NS = "http://www.w3.org/2000/svg"


def read(name: str) -> str:
    return (APP / name).read_text(encoding="utf-8")


class ZeroUiRules(unittest.TestCase):
    def test_scripts_never_write_server_text_as_html(self):
        for name in ("zero-os.js", "zero-bridge.js"):
            js = read(name)
            for bad in ("innerHTML", "outerHTML", "insertAdjacentHTML", "document.write", "eval("):
                self.assertNotIn(bad, js, name)
            self.assertNotRegex(js.replace(SVG_NS, ""), r"https?://", name)

    def test_css_has_no_external_urls_and_no_tiny_fonts(self):
        for name in ("zero-os.css", "zero-bridge.css"):
            css = read(name)
            self.assertNotRegex(css, r"https?://|@import", name)
            for size in re.findall(r"font(?:-size)?:[^;]*?(\d+(?:\.\d+)?)px", css):
                self.assertGreaterEqual(float(size), 11, f"{name}: {size}")

    def test_no_inline_style_or_scripts_in_page(self):
        html = read("zero-os.html")
        self.assertNotIn("style=", html)
        self.assertNotIn("<style", html)
        self.assertNotRegex(html, r"<script(?![^>]*\bsrc=)")

    def test_motion_respects_reduced_motion(self):
        for name in ("zero-os.css", "zero-bridge.css"):
            self.assertIn("prefers-reduced-motion: reduce", read(name), name)
        self.assertIn("prefers-reduced-motion", read("zero-os.js"))

    def test_os_build_loads_exactly_the_bridge(self):
        html = read("os-1.9/index.html")
        self.assertRegex(html, r'href="\.\./zero-bridge\.css\?v=[0-9a-f]{10}"')
        self.assertRegex(html, r'src="\.\./zero-bridge\.js\?v=[0-9a-f]{10}"')
        self.assertIn('frame.src = "../zero-os.html"', read("zero-bridge.js"))

    def test_old_app_has_no_zero_markup(self):
        html = read("index.html")
        for token in ("zero.js", "zero.css", "homeZero", "zeroBlackout", "zeroNotice", 'data-screen="zero"'):
            self.assertNotIn(token, html)

    def test_assets_exist(self):
        for rel in ("assets/zero/track00.mp3", "assets/zero/zero-icon.svg", "assets/zero/asya.svg"):
            self.assertTrue((APP / rel).is_file(), rel)
        for pose in ("mu-happy", "mu-code", "tianhao-think", "tianhao-explain", "tianhao-idea",
                     "architect-explain", "architect-happy", "architect-surprised"):
            self.assertTrue((APP / "assets" / "zero" / "portraits" / f"{pose}.webp").is_file(), pose)

    def test_answers_are_never_decided_in_the_browser(self):
        js = read("zero-os.js")
        for call in ("/api/v4/zero/answer", "/solve", "/hint"):
            self.assertIn(call, js)
        self.assertNotIn("women zai", js.lower())
        self.assertNotIn("zhèlǐ", js)

    def test_bridge_checks_message_origin_and_source(self):
        js = read("zero-bridge.js")
        self.assertIn("event.origin !== location.origin", js)
        self.assertIn("event.source !== frame.contentWindow", js)
        self.assertIn("location.origin", read("zero-os.js"))


if __name__ == "__main__":
    unittest.main()
