import hashlib
import re
import unittest
from pathlib import Path

OS = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app" / "os-1.9"


class TrailerTests(unittest.TestCase):
    """Трейлер при первом входе (trailer19.js)."""

    def setUp(self):
        self.js = (OS / "trailer19.js").read_text(encoding="utf-8")

    def test_video_and_poster_versions_follow_content(self):
        # ?v= внутри JS не виден tools/stamp_assets.py, а адрес с версией кешируется на год.
        for name in ("trailer.mp4", "trailer.jpg"):
            tag = re.search(rf"video/{re.escape(name)}\?v=([0-9a-f]+)", self.js).group(1)
            digest = hashlib.sha256((OS / "video" / name).read_bytes()).hexdigest()
            self.assertTrue(digest.startswith(tag), f"обнови video/{name}?v= на {digest[:8]}")

    def test_video_is_light_enough_for_a_phone(self):
        self.assertLess((OS / "video" / "trailer.mp4").stat().st_size, 8_000_000)

    def test_loaded_before_the_account_script(self):
        page = (OS / "index.html").read_text(encoding="utf-8")
        self.assertLess(page.index("trailer19.js"), page.index("account.js"))


if __name__ == "__main__":
    unittest.main()
