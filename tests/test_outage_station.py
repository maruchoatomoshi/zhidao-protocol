"""3D-станция «Сбоя системы»: собирается генератором и подключена к комнате."""
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "zhidao_v4" / "static" / "app"


class OutageStationTests(unittest.TestCase):
    def test_generated_files_are_current(self):
        done = subprocess.run([sys.executable, str(ROOT / "tools/build_outage_station.py"), "--check"],
                              capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stdout + done.stderr)

    def test_station_has_no_answers_and_trusts_only_its_parent(self):
        js = (APP / "outage-station.js").read_text(encoding="utf-8")
        # ответы приходят только от сервера: станция не создаёт задачу сама
        self.assertIn("let t=live?liveAct(Ut,Wt,i.id):g_(Ut,Wt,i.id);", js)
        self.assertIn("e.origin!==location.origin", js)
        self.assertIn("parent.postMessage", js)

    def test_host_mounts_iframe_for_technician_only_with_fallback(self):
        host = (APP / "game-outage.js").read_text(encoding="utf-8")
        self.assertIn("outage-station.html?v=", host)
        self.assertIn("event.origin !== location.origin", host)
        self.assertIn("event.source !== station.frame.contentWindow", host)
        self.assertIn("hasWebgl2", host)  # без WebGL 2 остаётся прежняя стойка
        self.assertIn("stationDrop();\n        parts.push(...stage.draw(c, { rack: false }));", host)  # эксперт станции не видит

    def test_expert_manual_comes_from_server_data(self):
        js = (APP / "outage-manual.js").read_text(encoding="utf-8")
        self.assertIn("event.data.zhidao !== \"manual\"", js)
        self.assertNotIn("style=", js)  # CSP запрещает inline style
        host = (APP / "game-outage.js").read_text(encoding="utf-8")
        self.assertIn("outage-manual.html?v=", host)
        self.assertIn("manual: guide.c.game.manual", host)


if __name__ == "__main__":
    unittest.main()
