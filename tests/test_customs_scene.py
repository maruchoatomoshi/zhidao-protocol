"""3D-сцена таможни BlueJoy 2.1: собирается генератором, играет данные решения, без вымышленных героев."""
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "zhidao_v4" / "static" / "app"


class CustomsSceneTests(unittest.TestCase):
    def test_generated_files_are_current(self):
        done = subprocess.run([sys.executable, str(ROOT / "tools/build_customs_scene.py"), "--check"],
                              capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stdout + done.stderr)

    def test_scene_plays_server_data_and_trusts_only_its_parent(self):
        js = (APP / "customs-scene.js").read_text(encoding="utf-8")
        self.assertIn("e.origin!==location.origin", js)
        self.assertIn("parent.postMessage", js)
        for fiction in ("Саша заявляет", "Маша проверяет", "Маша открывает", "Саша предлагает", "Заявлено 6 кг"):
            self.assertNotIn(fiction, js)
        html = (APP / "customs-scene.html").read_text(encoding="utf-8")
        self.assertNotIn("style=", html)  # CSP
        self.assertNotIn("<script>", html)
        self.assertNotIn("data:font", (APP / "customs-scene.css").read_text(encoding="utf-8"))

    def test_host_falls_back_to_cube_scene_and_checks_origin(self):
        host = (APP / "smuggle-scene.js").read_text(encoding="utf-8")
        self.assertRegex(host, r"customs-scene\.html\?v=[0-9a-f]{10}")
        self.assertIn("event.origin !== location.origin", host)
        self.assertIn("event.source !== film.frame.contentWindow", host)
        self.assertIn("hasWebgl2 && !film.broken", host)  # без WebGL 2 или при сбое — прежний ролик
        self.assertIn("film.broken = true", host)


if __name__ == "__main__":
    unittest.main()
