import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"


class SeasonAdminUiTests(unittest.TestCase):
    def test_every_element_the_script_uses_exists_in_the_page(self):
        html = (APP / "index.html").read_text(encoding="utf-8")
        script = (APP / "season-admin.js").read_text(encoding="utf-8")
        ids = set(re.findall(r'\$\("([A-Za-z0-9]+)"\)', script))
        ids |= set(re.findall(r'getElementById\("([A-Za-z0-9]+)"\)', script))
        missing = [i for i in sorted(ids) if f'id="{i}"' not in html]
        self.assertEqual(missing, [])
        self.assertIn("season-admin.js", html)

    def test_no_inline_styles_or_external_urls(self):
        script = (APP / "season-admin.js").read_text(encoding="utf-8")
        self.assertNotIn("http://", script)
        self.assertNotIn("https://", script)
        self.assertNotIn(".style.", script)


if __name__ == "__main__":
    unittest.main()
