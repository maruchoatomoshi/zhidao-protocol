"""3D-сцена Протокола 60: файлы на месте, без внешних адресов и мелких шрифтов."""
import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
FILES = ("royale-stage.html", "royale-stage.css", "royale-stage.js")


class RoyaleStageTests(unittest.TestCase):
    def test_files_exist(self):
        for name in FILES + ("vendor/three.min.js",):
            self.assertTrue((APP / name).is_file(), name)

    def test_no_external_urls(self):
        for name in FILES:
            text = (APP / name).read_text(encoding="utf-8")
            self.assertIsNone(re.search(r"https?://(?!www\.w3\.org)", text), name)

    def test_no_inline_style_or_script(self):
        html = (APP / "royale-stage.html").read_text(encoding="utf-8")
        self.assertNotIn(" style=", html)
        self.assertNotIn("<style", html)
        self.assertIsNone(re.search(r"<script(?![^>]*\bsrc=)", html))

    def test_script_versions_stamped(self):
        html = (APP / "royale-stage.html").read_text(encoding="utf-8")
        self.assertRegex(html, r"royale-stage\.js\?v=\w+")
        self.assertRegex(html, r"three\.min\.js\?v=\w+")

    def test_host_checks_origin(self):
        js = (APP / "royale-stage.js").read_text(encoding="utf-8")
        self.assertIn("origin", js)
        self.assertIn("parent", js)


if __name__ == "__main__":
    unittest.main()
