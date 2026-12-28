import hashlib
import re
import unittest
from pathlib import Path

OS = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app" / "os-1.9"


class RewindTests(unittest.TestCase):
    """Rewind (recap19.js) под CSP приложения: ни встроенных стилей, ни data:-музыки."""

    def setUp(self):
        self.js = (OS / "recap19.js").read_text(encoding="utf-8")
        self.css = (OS / "rewind19.css").read_text(encoding="utf-8")

    def test_styles_and_music_are_files(self):
        self.assertNotIn("<style", self.js)
        self.assertNotIn("data:audio", self.js)
        self.assertNotIn('style="', self.js)
        self.assertTrue((OS / "audio19" / "rewind.mp3").stat().st_size > 1000)

    def test_stylesheet_version_follows_its_content(self):
        # ?v= внутри JS не виден tools/stamp_assets.py, а адрес с версией кешируется на год.
        tag = re.search(r"rewind19\.css\?v=([0-9a-f]+)", self.js).group(1)
        digest = hashlib.sha256((OS / "rewind19.css").read_bytes()).hexdigest()
        self.assertTrue(digest.startswith(tag), f"обнови rewind19.css?v= на {digest[:8]}")

    def test_text_is_readable_on_a_phone(self):
        sizes = [float(x) for x in re.findall(r"font(?:-size)?:(?:bold )?(\d+(?:\.\d+)?)px", self.css)]
        self.assertTrue(sizes)
        self.assertGreaterEqual(min(sizes), 11)


if __name__ == "__main__":
    unittest.main()
