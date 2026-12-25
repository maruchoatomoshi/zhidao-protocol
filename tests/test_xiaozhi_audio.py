"""Check the real scenario without publishing the lines in the web client."""
import base64
import hashlib
import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1] / "zhidao_v4"
APP = ROOT / "static/app"
OS = APP / "os-1.9"


def utterances(data):
    for e in data["events"].values():
        if e.get("intro", {}).get("sender") == "xiaozhi":
            yield e["intro"]["ru"]
            for group in e["options"].values():
                for choice in group:
                    if choice.get("reply_ru"):
                        yield choice["reply_ru"]
        for mapping in (e.get("prelude", {}).get("texts", {}), e.get("result_texts", {})):
            for message in mapping.values():
                if message.get("sender") == "xiaozhi":
                    yield message["ru"]
    for m in data["memories"]:
        for line in m["lines"]:
            if line["who"] == "xiaozhi":
                yield line["ru"]
        if m["hero"] == "xiaozhi":
            for reaction in m["reactions"]:
                yield reaction["reply_ru"]
                yield reaction["next_ru"]
    for group in data["finale"]["epilogues"].values():
        for ep in group:
            if ep["speaker_ru"] == data["senders"]["xiaozhi"]:
                yield ep["text_ru"]
    yield data["echoes"]["none"]["text_ru"]
    yield data["blackout"]["xiaozhi_ru"]
    bye = data["farewell"]["heroes"]["xiaozhi"]
    yield from bye["quotes"].values()
    for k in ("start", "end", "zh"):
        yield bye[k]
    yield bye["silent"]["ru"]
    yield bye["silent"]["zh"]


class StoryVoice(unittest.TestCase):
    def test_current_scenario_matches_recordings(self):
        data = json.loads((ROOT / "zero_scenario.json").read_text(encoding="utf-8"))
        expected = set()
        for text in utterances(data):
            key = hashlib.sha256(("zhidao:xz:v1:" + text).encode()).digest()
            expected.add(hashlib.sha256(key).hexdigest()[:24])
        assets = list((OS / "voice19").glob("*.json"))
        self.assertEqual(expected, {p.stem for p in assets})
        for p in assets:
            payload = base64.b64decode(json.loads(p.read_text()), validate=True)
            self.assertGreater(len(payload), 1000)

    def test_playback_is_opt_in(self):
        mixer = (OS / "sound19.js").read_text()
        self.assertIn("if(!volume('voice'))", mixer)
        self.assertIn("v.controller?.abort()", mixer)
        self.assertIn("crypto.subtle.decrypt", mixer)
        self.assertNotIn("voice19/", (OS / "sound-bank19.js").read_text())
        self.assertNotIn("voice19/", (OS / "sound-lab.js").read_text())
