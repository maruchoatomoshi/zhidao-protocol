"""Экран «Тайного агента» из демо OS: собирается генератором и подключён к серверной игре."""
import re
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "zhidao_v4" / "static" / "app"


class AgentStationTests(unittest.TestCase):
    def test_generated_files_are_current(self):
        done = subprocess.run([sys.executable, str(ROOT / "tools/build_agent_station.py"), "--check"],
                              capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stdout + done.stderr)

    def test_station_decides_nothing_and_trusts_only_its_parent(self):
        js = (APP / "agent-station.js").read_text(encoding="utf-8")
        self.assertIn("e.origin!==location.origin", js)
        self.assertIn("parent.postMessage", js)
        # очки, цель и догадка — только от сервера: станция шлёт действия наружу
        for action in ('aSend("join")', 'aSend("ask")', 'aSend("answer"', 'aSend("guess"'):
            self.assertIn(action, js)
        # имена игроков попадают в разметку только экранированными
        self.assertIn("esc(t.name)", js)
        self.assertIn("esc(s.name)", js)
        html = (APP / "agent-station.html").read_text(encoding="utf-8")
        self.assertNotIn("ДЕМО", html)
        self.assertNotIn("style=", html)

    def test_host_mounts_iframe_with_origin_checks_and_fallback(self):
        host = (APP / "agent.js").read_text(encoding="utf-8")
        self.assertIn("agent-station.html?v=", host)
        self.assertRegex(host, r"agent-station\.html\?v=[0-9a-f]{10}")
        self.assertIn("event.origin !== location.origin", host)
        self.assertIn("event.source !== station.frame.contentWindow", host)
        self.assertIn("hasWebgl2", host)  # без WebGL 2 остаётся прежняя панель
        self.assertIn('new Set(["join", "ask", "answer", "guess"])', host)  # «выйти» и вожатые действия — не из фрейма
        self.assertIn("Number(body.suspect)", host)

    def test_no_demo_dialogues_reach_the_live_flow(self):
        js = (APP / "agent-station.js").read_text(encoding="utf-8")
        self.assertIn("function fi_demo(){", js)  # демо-досье отодвинуто, живое — fi()
        self.assertEqual(len(re.findall(r"function fi\(\)\{sub=", js)), 1)


if __name__ == "__main__":
    unittest.main()
