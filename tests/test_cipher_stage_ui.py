"""Сцена Шифровальщиков (game-cipher.js, game-cipher.css): проверки по тексту."""
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"


def read(name: str) -> str:
    return (APP / name).read_text(encoding="utf-8")


def test_stylesheet_is_linked_after_game_shell() -> None:
    html = read("index.html")
    assert html.index("game-shell.css") < html.index("game-cipher.css")


def test_stage_has_no_network_and_no_inline_style_markup() -> None:
    js = read("game-cipher.js")
    assert "fetch(" not in js and "innerHTML" not in js
    assert 'setAttribute("style"' not in js


def test_animation_only_under_full_motion() -> None:
    css = read("game-cipher.css")
    for line in css.splitlines():
        if "animation:" in line or "transition:" in line:
            assert line.lstrip().startswith(':root[data-motion="full"]'), line


def test_font_floor() -> None:
    import re
    css = read("game-cipher.css")
    for size in re.findall(r"font:\s*(?:\d+\s+)?(\d+)px", css):
        assert int(size) >= 12


def test_framework_keeps_nodes_and_supports_own_finale() -> None:
    games = read("games.js")
    assert "reconcile(" in games and "renderer.ownFinale" in games
    assert "ownFinale: true" in read("game-cipher.js")
