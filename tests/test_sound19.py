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

    def test_hidden_roles_share_public_cues(self):
        import shutil
        import subprocess
        if not shutil.which("node"):
            self.skipTest("Node.js required")
        code = (OS / "signed.js").read_text()
        bridge = code.split("w.osSoundCue19=", 1)[1].split("w.addEventListener(", 1)[0]
        subprocess.run(["node", "-e", """
            const assert=require('node:assert/strict')
            const out=[], f={isConnected:true}, game='live', play19=id=>out.push(id)
            const cue=""" + bridge + """
            for (const key of ['sabotage','table']) {
              for (const event of ['win','lose','alert','turn','buy']) cue(event,key)
            }
            cue('start','sabotage')
            cue('start','agent')
            f.isConnected=false
            cue('start','sabotage')
            assert.deepEqual(out,['finish','finish','finish','finish','role'])
        """], check=True)

    def test_lab_catalog(self):
        js = (OS / "sound-lab.js").read_text()
        notes = json.loads(js.splitlines()[0].split("=", 1)[1].rstrip(";"))
        self.assertEqual(set(notes), {k for k, v in BANK.items() if v[4] not in {"dark", "themes"}})
        for key, note in notes.items():
            path = BANK[key][0].split("?")[0]
            self.assertIn(path, note)
            self.assertIn(str((OS / path).stat().st_size), note)

    def test_zero_choice_has_no_answer_specific_sound(self):
        code = (OS.parent / "zero-os.js").read_text()
        choices = code.split("const choices = () => {", 1)[1].split("const end =", 1)[0]
        self.assertIn("!current.closed && current.my_option == null", choices)
        self.assertEqual(code.count("onceSound('duel')"), 1)
        self.assertNotIn("duel", (OS / "sound-lab.js").read_text())
