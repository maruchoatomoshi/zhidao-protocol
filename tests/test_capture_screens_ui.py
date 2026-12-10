"""Вводный экран, складчина и итоги войны Захвата: подключение и правила вёрстки."""
import re
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
HTML = (APP / "index.html").read_text(encoding="utf-8")
INTRO_JS = (APP / "capture-intro.js").read_text(encoding="utf-8")
INTRO_CSS = (APP / "capture-intro.css").read_text(encoding="utf-8")
HQ_CSS = (APP / "capture-hq.css").read_text(encoding="utf-8")
CAPTURE_JS = (APP / "capture.js").read_text(encoding="utf-8")


def test_intro_keeps_the_buttons_other_modules_hook_into():
    block = HTML[HTML.index('id="captureIntro"'):HTML.index('id="gameIntro"')]
    for needle in ("data-capture-train", 'data-open-screen="campus-map"', 'data-game-guide="capture"', 'id="ciHouse"', 'id="ciWindows"'):
        assert needle in block, needle


def test_intro_assets_load_before_motion_kit():
    assert HTML.index("capture-intro.css") < HTML.index("motion-kit.css")
    assert "capture-intro.js" in HTML


def test_intro_script_is_safe_and_times_out():
    assert "innerHTML" not in INTRO_JS and "AbortController" in INTRO_JS and "/api/v4/capture" in INTRO_JS


def test_war_results_and_decision_cards_exist():
    assert "function warResults" in CAPTURE_JS and "state.mine" in CAPTURE_JS
    assert 'node("div", "dc")' in CAPTURE_JS and "pool.contributors" in CAPTURE_JS
    assert "innerHTML" not in CAPTURE_JS


def test_font_floor_and_motion_gating():
    for css in (INTRO_CSS, HQ_CSS):
        for size in re.findall(r"font(?:-size)?:[^;]*?(\d+(?:\.\d+)?)px", css):
            assert float(size) >= 11
        for line in css.splitlines():
            if re.search(r"\banimation\s*:", line) and "none" not in line:
                assert line.lstrip().startswith(':root[data-motion="full"]'), line
