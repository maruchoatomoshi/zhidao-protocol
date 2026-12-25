"""3D-витрины «Рынка», «Саботажа» и «Захвата» в OS 1.9 (os-1.9/campus19.js)."""
import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"


class CampusHeroTests(unittest.TestCase):
    def test_the_os_window_loads_the_look_and_the_scenes(self):
        signed = (APP / "os-1.9" / "signed.js").read_text(encoding="utf-8")
        self.assertIn("os-1.9/campus19.css?v=", signed)
        self.assertIn("os-1.9/campus19.js?v=", signed)
        # Старая версия приложения эти файлы не подключает.
        self.assertNotIn("campus19", (APP / "index.html").read_text(encoding="utf-8"))

    def test_the_scenes_only_read(self):
        js = (APP / "os-1.9" / "campus19.js").read_text(encoding="utf-8")
        self.assertNotRegex(js, r"method\s*:|POST")
        self.assertIn("vendor/three.min.js", js)
        self.assertTrue((APP / "vendor" / "three.min.js").is_file())

    def test_no_type_smaller_than_11px(self):
        css = (APP / "os-1.9" / "campus19.css").read_text(encoding="utf-8")
        sizes = [float(x) for x in re.findall(r"font(?:-size)?\s*:\s*(?:[a-z0-9]+\s+)?([\d.]+)px", css)]
        self.assertTrue(sizes)
        self.assertGreaterEqual(min(sizes), 11)


if __name__ == "__main__":
    unittest.main()
