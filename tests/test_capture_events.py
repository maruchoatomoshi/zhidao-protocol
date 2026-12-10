"""Окно события после дуэли Захвата: тексты для всех исходов (capture-events.js)."""
import json
import re
import shutil
import subprocess
from pathlib import Path

import pytest

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
NODE = shutil.which("node")

SCRIPT = """
const {describe}=require(process.argv[1]);
const F=[{code:'azure',ru:'Лазурные'},{code:'crimson',ru:'Алые'}];
const out=[];
const kinds=['quiz','reaction','tactics'];
const effects=[null,{kind:'bonus',faction:'azure',points:3},...['capture','reinforce','attack','flip'].map(a=>({kind:'point',action:a}))];
for (const kind of kinds) for (const res of ['win','lose','draw','cancelled']) for (const eff of effects) for (const forfeit of [null,'you','rival']) {
  const score = kind==='tactics'?{you:2,rival:1}:{you:{correct:4,points:5},rival:{correct:3,points:2}};
  const duel={kind,you:{faction:'azure'},rival:{faction:'crimson'},point:{name_ru:'Стадион'},result:{result:res,effect:eff,forfeit,score}};
  out.push(describe(duel,F));
}
console.log(JSON.stringify(out));
"""


@pytest.mark.skipif(NODE is None, reason="нужен node")
def test_every_outcome_has_title_story_and_no_bad_grammar():
    run = subprocess.run([NODE, "-e", SCRIPT, str(APP / "capture-events.js")], capture_output=True, text=True, check=True)
    results = json.loads(run.stdout)
    assert len(results) == 3 * 4 * 6 * 3
    for r in results:
        assert r["title"].strip() and r["story"].strip()
        assert r["tone"] in {"win", "lose", "draw", "cancelled"}
        blob = r["title"] + " " + r["story"] + " ".join(e["text"] for e in r["effects"])
        assert "undefined" not in blob and "NaN" not in blob
        assert not re.search(r"\bу Алые\b|\bу Лазурные\b|в китайском", blob)


def test_event_window_wiring_and_css():
    html = (APP / "index.html").read_text(encoding="utf-8")
    assert html.index('src="./capture-events.js') < html.index('src="./capture-duel.js')
    assert "capture-event.css" in html
    css = (APP / "capture-event.css").read_text(encoding="utf-8")
    for m in re.finditer(r"font:\s*[\w ]*?(\d+)px", css):
        assert int(m.group(1)) >= 12
    js = (APP / "capture-events.js").read_text(encoding="utf-8")
    assert not re.search(r"fetch\(|innerHTML|document\.", js)
