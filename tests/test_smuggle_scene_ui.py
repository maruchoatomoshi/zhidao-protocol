"""3D-сцена таможни Контрабанды (smuggle-scene.js/css): проверки по тексту."""
import re
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"


def read(name: str) -> str:
    return (APP / name).read_text(encoding="utf-8")


def test_wiring_order() -> None:
    html = read("index.html")
    assert html.index("smuggle-scene.js") < html.index("smuggle-fx.js") < html.index("game-smuggle.js")
    assert "smuggle-scene.css" in html


def test_scene_has_no_network_no_markup_styles_and_no_economy() -> None:
    js = read("smuggle-scene.js")
    assert "fetch(" not in js and "innerHTML" not in js
    assert 'setAttribute("style"' not in js


def test_scene_only_plays_in_full_motion() -> None:
    js = read("smuggle-scene.js")
    assert 'dataset.motion === "full"' in js and "prefers-reduced-motion" in js
    assert "prefers-reduced-motion: reduce" in read("smuggle-scene.css")


def test_every_css_class_is_prefixed() -> None:
    css = re.sub(r"/\*.*?\*/", "", read("smuggle-scene.css"), flags=re.S)
    css = re.sub(r"@keyframes[^{]*\{(?:[^{}]|\{[^{}]*\})*\}", "", css)
    for name in re.findall(r"\.([A-Za-z][\w-]*)", css):
        assert name.startswith("s3-"), name


def test_text_the_child_reads_is_not_tiny() -> None:
    css = read("smuggle-scene.css")
    for selector in (".s3-cap{", ".s3-skip{", ".s3-chip{", ".s3-steps i{"):
        rule = css[css.index(selector):].split("}", 1)[0]
        size = int(re.search(r"font:[^;]*?(\d+)px", rule).group(1))
        assert size >= 12, selector


def test_tap_skips_and_hidden_info_is_not_drawn() -> None:
    js = read("smuggle-scene.js")
    assert 'addEventListener("click", finish)' in js and "Escape" in js
    # накладной весов у зрителей нет: сцена опирается только на публичное решение
    assert "manifest" not in js and "you.peek" not in js


def test_fx_hands_decisions_to_the_scene() -> None:
    fx = read("smuggle-fx.js")
    assert "ZhidaoSmuggleScene" in fx and "last_round" in fx
