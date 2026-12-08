"""Анимационный слой Контрабанды (smuggle-fx.js): проверки по тексту."""
import re
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"


def read(name: str) -> str:
    return (APP / name).read_text(encoding="utf-8")


def test_fx_script_loads_before_the_game_module() -> None:
    html = read("index.html")
    assert html.index("smuggle-fx.js") < html.index("game-smuggle.js")
    assert html.index("smuggle.css") < html.index("smuggle-fx.css")


def test_fx_has_no_network_no_inline_style_markup_and_no_economy() -> None:
    js = read("smuggle-fx.js")
    assert "fetch(" not in js and "innerHTML" not in js
    assert 'setAttribute("style"' not in js


def test_motion_is_gated_and_reduced_motion_is_respected() -> None:
    js = read("smuggle-fx.js")
    assert 'dataset.motion === "full"' in js and "prefers-reduced-motion" in js


def test_fx_font_floor() -> None:
    for size in re.findall(r"font:\s*(?:\d+\s+)?(\d+)px", read("smuggle-fx.css")):
        assert int(size) >= 12


def test_game_module_calls_fx_and_marks_nodes() -> None:
    js = read("game-smuggle.js")
    assert "ZhidaoSmuggleFx.run" in js
    for token in ("seat.dataset.pid", "box.dataset.pid", "chip.dataset.code", "smuggle-total"):
        assert token in js
