"""«Захват кампуса»: лист точки, «только что на карте», вспышки (capture.js,
capture-sheet.css). Проверки по тексту; правила хода — в test_v4_capture.py."""
import re
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"


def read(name: str) -> str:
    return (APP / name).read_text(encoding="utf-8")


def test_wiring_order() -> None:
    html = read("index.html")
    assert html.index("capture.css") < html.index("capture-sheet.css") < html.index("campus-map-pass.css")


def test_animation_only_under_full_motion() -> None:
    for line in read("capture-sheet.css").splitlines():
        if "animation:" in line or "transition:" in line:
            assert line.lstrip().startswith(':root[data-motion="full"]'), line


def test_font_floor() -> None:
    for size in re.findall(r"font:\s*(?:\d+\s+)?(\d+)px", read("capture-sheet.css")):
        assert int(size) >= 12


def test_every_new_class_has_css() -> None:
    css, js = read("capture-sheet.css"), read("capture.js")
    for name in ("capture-sheet-close", "capture-sheet-head", "capture-distance", "capture-fold", "capture-feed", "capture-drain", "is-flash", "has-capture-sheet", "is-question"):
        assert name in js, name
        assert f".{name}" in css, name


def test_the_sheet_is_opaque_over_the_design_system_bridge() -> None:
    # design-system-bridge.css красит .glass-card полупрозрачно; лист над картой читается только на глухом фоне
    css = read("capture-sheet.css")
    assert "html[data-design] .glass-card.capture-card" in css
    assert re.search(r"background:\s*#f2f8fd", css)


def test_feed_has_no_player_names_and_gps_is_never_prompted_by_the_sheet() -> None:
    js = read("capture.js")
    body = js[js.index("function noteChanges("):js.index("async function refresh(")]
    assert "display_name" not in body and "account" not in body
    fix = js[js.index("async function refreshFix("):js.index("function distanceText(")]
    assert 'state !== "granted"' in fix        # молчаливо: запроса разрешения лист не вызывает
