"""Блок «Финал» на экране «Сегодня»: подключение, шрифты, движение."""
import re
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
HTML = (APP / "index.html").read_text(encoding="utf-8")
JS = (APP / "home-finale.js").read_text(encoding="utf-8")
CSS = (APP / "home-finale.css").read_text(encoding="utf-8")


def test_section_sits_after_campaign_on_today_screen():
    assert HTML.index('id="homeCampaign"') < HTML.index('id="homeFinale"') < HTML.index('id="homeNow"')


def test_assets_are_wired_before_the_motion_kit():
    assert 'src="./home-finale.js' in HTML
    assert HTML.index('href="./home-finale.css') < HTML.index('href="./motion-kit.css')


def test_module_uses_text_nodes_and_timeouts():
    assert "innerHTML" not in JS
    assert "AbortController" in JS and "/api/v4/campaign/finale" in JS
    assert "/api/v4/campaign/auction/bid" in JS


def test_font_floor_and_motion_gating():
    for size in re.findall(r"font:[^;]*?(\d+(?:\.\d+)?)px", CSS):
        assert float(size) >= 12
    for size in re.findall(r"font-size:\s*(\d+(?:\.\d+)?)px", CSS):
        assert float(size) >= 12
    for line in CSS.splitlines():
        if re.search(r"\banimation\s*:", line) and "none" not in line:
            assert line.lstrip().startswith(':root[data-motion="full"]'), line
