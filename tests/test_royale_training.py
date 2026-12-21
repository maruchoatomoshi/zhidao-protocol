"""Тренировка Протокола 60 из демо OS: собирается генератором, берёт слова живой игры, ничего не шлёт на сервер."""
import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "zhidao_v4" / "static" / "app"


class RoyaleTrainingTests(unittest.TestCase):
    def test_generated_files_are_current(self):
        done = subprocess.run([sys.executable, str(ROOT / "tools/build_royale_training.py"), "--check"],
                              capture_output=True, text=True)
        self.assertEqual(done.returncode, 0, done.stdout + done.stderr)

    def test_training_uses_live_word_list_and_never_talks_to_server_state(self):
        js = (APP / "royale-training.js").read_text(encoding="utf-8")
        self.assertIn("assets/games/cipher.json", js)
        self.assertNotIn("parent.", js)  # демо сообщало победу окну OS; здесь окна нет
        # ни звёзд, ни REP: единственный запрос отмечает кубок «Чистая серия»
        self.assertEqual(js.count("/api/"), 1)
        self.assertIn("/api/v4/cups/claim", js)
        words = json.loads((APP / "assets/games/cipher.json").read_text(encoding="utf-8"))["words"]
        self.assertGreaterEqual(len([w for w in words if len(w["zh"]) <= 4]), 12)
        html = (APP / "royale-training.html").read_text(encoding="utf-8")
        self.assertNotIn("style=", html)  # CSP
        self.assertRegex(html, r"royale-training\.js\?v=[0-9a-f]{10}")

    def test_button_and_overlay_are_wired(self):
        index = (APP / "index.html").read_text(encoding="utf-8")
        self.assertIn("data-royale-train", index)
        host = (APP / "royale.js").read_text(encoding="utf-8")
        self.assertRegex(host, r"royale-training\.html\?v=[0-9a-f]{10}")
        self.assertIn("closeTraining", host)


if __name__ == "__main__":
    unittest.main()
