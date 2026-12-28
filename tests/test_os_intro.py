"""Заставка ZHIDAO OS 1.9: картинка обязана идти вместе с мелодией."""

import json
import re
import shutil
import subprocess
from pathlib import Path

import pytest

OS = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app" / "os-1.9"
JS = (OS / "intro.js").read_text(encoding="utf-8")
SOUND = (OS / "sound19.js").read_text(encoding="utf-8")


@pytest.mark.skipif(not shutil.which("node"), reason="нужен Node")
def test_every_theme_has_ordered_marks_inside_its_recording() -> None:
    notes = re.search(r"const NOTES = (\{.*?\n  \});", JS, re.S).group(1)
    script = (
        "global.window={};require(process.argv[1]);"
        f"const n={notes};console.log(JSON.stringify([n,window.SoundBank19]))"
    )
    raw = subprocess.run(["node", "-e", script, str(OS / "sound-bank19.js")], capture_output=True, text=True, check=True)
    marks, bank = json.loads(raw.stdout)
    assert set(marks) == {k for k, v in bank.items() if v[4] == "boot"}
    for theme, cue in marks.items():
        line = [*cue["lights"], cue["merge"], cue["hello"], cue["end"]]
        assert len(cue["lights"]) == 4
        assert line == sorted(set(line)), theme
        assert cue["end"] <= bank[theme][2], theme
        # «Музыка» у всех по умолчанию 0 %, а мелодия должна звучать сразу.
        assert bank[theme][3] == "system", theme


def test_picture_follows_the_audio_clock() -> None:
    assert "session?.ready()" in JS and "await session?.play()" in JS
    body = SOUND[SOUND.index("window.ZhidaoIntroSound="):SOUND.index("function background(key)")]
    # Сначала загрузка, потом старт; громкость и выключатели уважаются.
    assert "await load(bank[key][0])" in body and "buffers.has" in body
    assert "ctx.currentTime-v.start" in body
    assert "if(!volume('system'))return" in body


def test_plays_once_respects_motion_and_fits_the_csp() -> None:
    assert "prefers-reduced-motion: reduce" in JS and "zhidao.v4.motion" in JS and "sessionStorage" in JS
    assert "style=" not in JS and "<style" not in JS and "innerHTML" not in JS
    html = (OS / "index.html").read_text(encoding="utf-8")
    assert html.index("sound19.js") < html.index('src="intro.js?v=')
    assert not re.search(r'<script defer src="intro\.js', html)
