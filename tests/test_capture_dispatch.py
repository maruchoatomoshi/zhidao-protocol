"""Донесение и вспышка при смене владельца точки (capture.js, capture-sheet.css, capture-hq.css)."""
import re
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
JS = (APP / "capture.js").read_text(encoding="utf-8")
SHEET = (APP / "capture-sheet.css").read_text(encoding="utf-8")
HQ = (APP / "capture-hq.css").read_text(encoding="utf-8")


def test_dispatch_is_built_without_innerhtml_and_is_a_live_region():
    assert "innerHTML" not in JS
    assert 'setAttribute("role", "status")' in JS
    assert "showDispatches()" in JS and "dispatches.push" in JS


def test_flash_does_not_touch_hatch_fill_or_transform():
    block = SHEET[SHEET.index("вспышка смены владельца"):SHEET.index("вопрос: полоса времени")]
    assert "fill-opacity" not in block
    pop = re.search(r"@keyframes capture-pop \{.*?\}\s*\}?", block, re.S).group(0)
    assert "transform" not in pop  # у знака transform задан атрибутом (масштаб зума)


def test_motion_is_gated():
    for css in (SHEET, HQ):
        for line in css.splitlines():
            if re.search(r"\banimation\s*:", line) and "none" not in line:
                assert line.lstrip().startswith(':root[data-motion="full"]'), line
