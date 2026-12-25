"""3D-сцены «Рынка», «Саботажа» и «Захвата» в OS 1.9 (os-1.9/campus19.js, stage19-*.js)."""
import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
SCENES = ["campus19.js", "stage19-kit.js", "stage19-market.js", "stage19-sabotage.js", "stage19-capture.js"]


class CampusHeroTests(unittest.TestCase):
    def test_the_os_window_loads_the_look_and_the_scenes(self):
        signed = (APP / "os-1.9" / "signed.js").read_text(encoding="utf-8")
        self.assertIn("os-1.9/campus19.css?v=", signed)
        self.assertIn("os-1.9/campus19.js?v=", signed)
        # Старая версия приложения эти файлы не подключает.
        self.assertNotIn("campus19", (APP / "index.html").read_text(encoding="utf-8"))

    def test_the_scenes_only_read(self):
        for name in SCENES:
            js = (APP / "os-1.9" / name).read_text(encoding="utf-8")
            self.assertNotRegex(js, r"method\s*:|POST", name)
        self.assertIn("vendor/three.min.js", (APP / "os-1.9" / "campus19.js").read_text(encoding="utf-8"))
        self.assertTrue((APP / "vendor" / "three.min.js").is_file())

    def test_every_scene_is_loaded_and_versioned(self):
        hero = (APP / "os-1.9" / "campus19.js").read_text(encoding="utf-8")
        for name in SCENES[1:]:
            self.assertIn(f"os-1.9/{name}?v=", hero)

    def test_the_scenes_show_what_the_game_itself_received(self):
        hero = (APP / "os-1.9" / "campus19.js").read_text(encoding="utf-8")
        # Свой запрос -- только за картой: ответы игр приходят от самих игр.
        for name in SCENES:
            self.assertNotIn("/api/v4/", (APP / "os-1.9" / name).read_text(encoding="utf-8"), name)
        self.assertIn("zhidao:game-data", hero)
        for name in ("market.js", "sabotage.js", "capture-intro.js"):
            js = (APP / name).read_text(encoding="utf-8")
            self.assertIn("zhidao:game-data", js, name)
            self.assertIn("share(true)", js, name)

    def test_a_closed_game_window_does_not_poll_faster_than_before(self):
        for name, idle in (("sabotage.js", "open ? 5000 : 20000"), ("royale.js", "open ? 5000 : 15000")):
            self.assertIn(idle, (APP / name).read_text(encoding="utf-8"), name)

    def test_no_type_smaller_than_11px(self):
        css = (APP / "os-1.9" / "campus19.css").read_text(encoding="utf-8")
        sizes = [float(x) for x in re.findall(r"font(?:-size)?\s*:\s*(?:[a-z0-9]+\s+)?([\d.]+)px", css)]
        self.assertTrue(sizes)
        self.assertGreaterEqual(min(sizes), 11)


if __name__ == "__main__":
    unittest.main()
