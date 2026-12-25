"""Окно без объявленной цветовой схемы тёмная тема телефона перекрашивает сама:
в MAX на Android золотые кнопки становились бурыми, а подписи — еле видными."""
import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4/static/app"
META = re.compile(r'<meta name="color-scheme" content="[^"]+"')


class ColorSchemeTests(unittest.TestCase):
    def test_every_window_declares_a_color_scheme(self):
        pages = sorted(APP.glob("*.html")) + sorted((APP / "os-1.9").glob("*.html"))
        self.assertGreater(len(pages), 10)
        missing = [p.relative_to(APP).as_posix() for p in pages
                   if not META.search(p.read_text(encoding="utf-8"))]
        self.assertEqual(missing, [])

    def test_shop_and_capsules_get_it_when_opened(self):
        # Автомат и капсулы открываются из строки, своего файла .html у них нет.
        signed = (APP / "os-1.9/signed.js").read_text(encoding="utf-8")
        self.assertIn('<meta name="color-scheme" content="only light">', signed)


if __name__ == "__main__":
    unittest.main()
