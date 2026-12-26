"""Verify on-demand ZERO audio against the private scenario, not a client manifest."""
import hashlib
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "zhidao_v4"
APP = ROOT / "static/app"
OS = APP / "os-1.9"


def lines(d):
    def visit(o):
        if isinstance(o, list):
            for child in o:
                yield from visit(child)
        if isinstance(o, dict):
            if "zero" in (o.get("sender"), o.get("who")) or o.get("speaker_ru") == "ZERO":
                if o.get("ru") or o.get("text_ru"):
                    yield " ".join(filter(None, (o.get("ru") or o.get("text_ru"), o.get("tail"))))
            for child in o.values():
                yield from visit(child)

    yield from visit(d)
    for event in d["events"].values():
        if event.get("intro", {}).get("sender") == "zero":
            for options in event["options"].values():
                for opt in options:
                    if opt.get("reply_ru"):
                        yield opt["reply_ru"]
                    if opt.get("reply"):
                        reply = opt["reply"]
                        yield " ".join(filter(None, (reply["ru"], reply.get("tail"))))
    for m in d["memories"]:
        if m["hero"] == "zero":
            for r in m["reactions"]:
                yield r["reply_ru"]
                yield r["next_ru"]
    bye = d["farewell"]["heroes"]["zero"]
    yield from bye["quotes"].values()
    for field in ("start", "end", "tail", "reboot"):
        if bye.get(field):
            yield bye[field]


class ZeroVoice(unittest.TestCase):
    def test_coverage(self):
        scenario = json.loads((ROOT / "zero_scenario.json").read_text(encoding="utf-8"))
        ids = set()
        for line in lines(scenario):
            key = hashlib.sha256(("zhidao:zero:v1:" + line).encode()).digest()
            ids.add(hashlib.sha256(key).hexdigest()[:24])
        self.assertEqual(ids, {p.stem for p in (OS / "zero19").glob("*.json")})

    def test_no_public_list(self):
        catalog = (OS / "sound-lab.js").read_text() + (OS / "sound-bank19.js").read_text()
        for p in (OS / "zero19").glob("*.json"):
            self.assertNotIn(p.stem, catalog)
        self.assertIn("t.cause.sender==='zero'", (APP / "zero-bridge.js").read_text())
