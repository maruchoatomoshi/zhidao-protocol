import json
import unittest
from pathlib import Path

OS = Path(__file__).resolve().parents[1] / "zhidao_v4/static/app/os-1.9"
BANK = json.loads((OS / "sound-bank19.js").read_text().split(" = ", 1)[1].strip().rstrip(";"))


class Sound19Tests(unittest.TestCase):
    def test_segments(self):
        ends = {}
        for url, start, length, channel, *_ in sorted(BANK.values()):
            path = OS / url.split("?")[0]
            self.assertGreater(path.stat().st_size, 1000)
            self.assertGreater(length, 0)
            self.assertGreaterEqual(start, ends.get(path, 0) - 0.001)
            ends[path] = start + length
            self.assertIn(channel, {"system", "game", "music", "air", "voice"})

    def test_dialogue_is_not_voiced(self):
        for key in ("mu", "asya", "architect", "tianhao"):
            self.assertEqual(BANK[key][3], "music")
        for key, row in BANK.items():
            if row[3] == "voice":
                self.assertRegex(key, r"^(say|learn)[0-9]+$")
        self.assertNotIn(".speak(", (OS.parent / "zero-os.js").read_text())

    def test_boot(self):
        html = (OS / "index.html").read_text()
        self.assertLess(html.index("sound-bank19.js"), html.index("sound19.js"))
        self.assertNotIn("sound19.js", (OS.parent / "index.html").read_text())
        for key in ("boot", "prism", "dawn"):
            self.assertIn(key, BANK)
