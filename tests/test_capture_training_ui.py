"""Тренировка «Захват»: автономный модуль без сети, с кнопкой на карточке игры."""
import re
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"


def test_training_is_offline_and_wired():
    js = (APP / "capture-training.js").read_text(encoding="utf-8")
    html = (APP / "index.html").read_text(encoding="utf-8")
    assert not re.search(r"fetch\(|innerHTML|setAttribute\(\s*[\"']style|XMLHttpRequest|geolocation", js)
    assert html.index("capture.js") < html.index("capture-training.js")
    assert "data-capture-train" in html and 'id="captureTrainingBody"' in html
    assert "capture-training.css" in html


def test_training_css_motion_and_font_floor():
    css = (APP / "capture-training.css").read_text(encoding="utf-8")
    for m in re.finditer(r"font:\s*[\w ]*?(\d+)px", css):
        assert int(m.group(1)) >= 12
    for line in css.splitlines():
        if re.search(r"\b(animation|transition)\s*:", line):
            assert line.lstrip().startswith(':root[data-motion="full"]')
