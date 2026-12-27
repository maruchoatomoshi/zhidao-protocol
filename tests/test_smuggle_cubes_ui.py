"""«Контрабанда»: кубики, чемодан, конверт, ворота и рентген (game-smuggle.js,
smuggle-cubes.css). Проверки по тексту; правила партии -- в test_v4_smuggle.py."""
import re
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"


def read(name: str) -> str:
    return (APP / name).read_text(encoding="utf-8")


def test_wiring_order() -> None:
    html = read("index.html")
    assert html.index("smuggle-fx.css") < html.index("smuggle-cubes.css")


def test_animation_only_under_full_motion() -> None:
    for line in read("smuggle-cubes.css").splitlines():
        if "animation:" in line or "transition:" in line:
            assert line.lstrip().startswith(':root[data-motion="full"]'), line


def test_font_floor() -> None:
    for size in re.findall(r"font:\s*(?:\d+\s+)?(\d+)px", read("smuggle-cubes.css")):
        assert int(size) >= 12


def test_every_sm_class_has_css() -> None:
    css = read("smuggle-cubes.css")
    source = read("game-smuggle.js")
    names = set(re.findall(r'"(sm-[a-z0-9-]+)', source)) | set(re.findall(r"`(sm-[a-z0-9-]+)", source))
    names |= set(re.findall(r"\bis-(?:sel|done|on|open|sent|scanning)\b", ""))
    assert names
    for name in sorted(names):
        assert f".{name}" in css, name


def test_every_good_has_a_cube_colour() -> None:
    import json
    goods = json.loads(read("assets/games/smuggle.json"))["goods"]
    css = read("smuggle-cubes.css")
    for good in goods:
        assert f".g-{good['code']}" in css, good["code"]


def test_goods_stay_three_dimensional_cubes() -> None:
    # Пользователь 2026-12-27: «3д надо оставить» — кубики на полке, в чемодане и у таможенника.
    js = read("game-smuggle.js")
    assert js.count("cube(c, ") >= 3
    assert "ZhidaoSmuggleScene" in read("smuggle-fx.js")


def test_hooks_used_by_fx_and_games_js_survive() -> None:
    js = read("game-smuggle.js")
    for hook in ("smuggle-bag", "smuggle-money", "smuggle-hand", "smuggle-card", "smuggle-stamp", "smuggle-scores",
                 "dataset.money", "dataset.pid"):
        assert hook in js or hook in read("smuggle-fx.js") or hook in read("games.js"), hook
    assert js.count("dataset.pid") >= 2


def test_no_network_or_inline_style_markup_added() -> None:
    js = read("game-smuggle.js")
    assert "innerHTML" not in js and 'setAttribute("style"' not in js


def test_podium_is_decoration_and_keeps_the_score_list() -> None:
    js = read("game-smuggle.js")
    body = js[js.index("function podium("):js.index("function drawResult(")]
    assert 'setAttribute("aria-hidden", "true")' in body
    assert "smuggle-scores" in js and "smuggle-total" in js and "smuggle-prize" in js
    css = read("smuggle-cubes.css")
    for name in ("sm-podium", "sm-place", "sm-step", "sm-crown"):
        assert f".{name}" in css
