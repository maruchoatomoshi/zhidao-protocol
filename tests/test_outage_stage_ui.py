"""«Сбой системы» — серверная (outage-stage.js, game-outage.js, game-outage.css):
проверки по тексту. Поведение сервера проверяет test_v4_outage.py."""
import re
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"


def read(name: str) -> str:
    return (APP / name).read_text(encoding="utf-8")


def test_wiring_order() -> None:
    html = read("index.html")
    assert html.index("game-spy.css") < html.index("game-outage.css")
    assert html.index("outage-stage.js") < html.index("game-outage.js")


def test_stage_has_no_network_and_no_inline_style_markup() -> None:
    js = read("outage-stage.js")
    assert "fetch(" not in js and "innerHTML" not in js
    assert 'setAttribute("style"' not in js


def test_animation_only_under_full_motion() -> None:
    for line in read("game-outage.css").splitlines():
        if "animation:" in line or "transition:" in line or "animation-delay" in line:
            assert line.lstrip().startswith(':root[data-motion="full"]'), line


def test_font_floor() -> None:
    for size in re.findall(r"font:\s*(?:\d+\s+)?(\d+)px", read("game-outage.css")):
        assert int(size) >= 12


def test_every_stage_class_has_css() -> None:
    css = read("game-outage.css")
    source = read("outage-stage.js") + read("game-outage.js")
    names = set(re.findall(r'"(out-[a-z0-9-]+)(?: [^"]*)?"', source))
    names |= set(re.findall(r"`(out-[a-z0-9-]+)", source))
    assert names, "в коде не нашлось ни одного out-* класса"
    for name in sorted(names):
        assert f".{name}" in css, name


def test_games_js_drives_pressure_and_game_draws_its_own_finale() -> None:
    games = read("games.js")
    assert "ZhidaoOutageStage.pressure" in games
    assert ".outage-module" not in games
    assert re.search(r'register\("outage",[^)]*ownFinale: true', read("game-outage.js"))


def test_no_stale_module_rules_left_in_games_css() -> None:
    css = read("games.css")
    for old in (".outage-wire", ".outage-key", ".outage-module", ".outage-lamp", ".outage-chip"):
        assert old not in css, old


def test_experts_never_get_modules_from_the_stage() -> None:
    # Эксперты рисуют табло без стойки: rack:true только у техника и в итоге.
    source = read("game-outage.js")
    assert source.count("rack: true") == 2 and source.count("rack: false") == 2  # техник: станция или стойка; эксперт: без стойки
