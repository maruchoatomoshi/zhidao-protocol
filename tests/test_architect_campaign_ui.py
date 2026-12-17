"""Панель «Кампания» в консоли Архитектора: подключение и правила вёрстки."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "architect"
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
JS = (ROOT / "architect-campaign.js").read_text(encoding="utf-8")
CSS = (ROOT / "architect-campaign.css").read_text(encoding="utf-8")


def test_panel_and_both_navs_are_wired():
    assert 'data-panel="campaign"' in HTML
    assert HTML.count('data-view="campaign"') == 2
    assert 'architect-campaign.js' in HTML and 'architect-campaign.css' in HTML


def test_script_uses_only_staff_routes_and_no_innerhtml():
    assert "innerHTML" not in JS
    for route in ("/api/v4/campaign/staff", "/api/v4/campaign/finale",
                  "/api/v4/campaign/skip-day", "/api/v4/campaign/auction/close"):
        assert route in JS


def test_closing_the_auction_asks_for_confirmation():
    assert "confirm(" in JS


def test_no_font_below_12px():
    for size in re.findall(r"font(?:-size)?:[^;]*?(\d+(?:\.\d+)?)px", CSS):
        assert float(size) >= 12


def test_zero_director_card_is_wired_and_decisions_are_confirmed():
    assert 'id="zeroDirector"' in HTML
    for route in ("/api/v4/zero/director", "director/${path}"):
        assert route in JS
    for call in ('"decide"', '"day"', '"hints"', '"resolve"'):
        assert call in JS
    assert JS.count("window.confirm(") >= 3
