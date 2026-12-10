"""Блок «Кампания» на экране «Сегодня»: подключение, шрифты, движение."""
import re
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
HTML = (APP / "index.html").read_text(encoding="utf-8")
JS = (APP / "home-campaign.js").read_text(encoding="utf-8")
CSS = (APP / "home-campaign.css").read_text(encoding="utf-8")


def test_section_sits_on_today_screen_before_now_block():
    section = HTML.index('id="homeCampaign"')
    assert section < HTML.index('id="homeNow"')
    assert HTML[HTML.rindex('data-screen=', 0, section):].startswith('data-screen="schedule"')


def test_script_and_styles_load_after_their_neighbours():
    assert HTML.index('src="./home-now.js') < HTML.index('src="./home-campaign.js')
    assert HTML.index('href="./capture-hq.css') < HTML.index('href="./home-campaign.css')


def test_module_uses_text_nodes_and_timeouts():
    assert "innerHTML" not in JS
    assert "AbortController" in JS and "/api/v4/campaign" in JS
    assert "document.hidden" in JS or "visibilitychange" in JS


def test_font_floor_and_motion_gating():
    for size in re.findall(r"font:[^;]*?(\d+(?:\.\d+)?)px", CSS):
        assert float(size) >= 12
    for size in re.findall(r"font-size:\s*(\d+(?:\.\d+)?)px", CSS):
        assert float(size) >= 12
    for line in CSS.splitlines():
        if re.search(r"\banimation\s*:", line) and "none" not in line:
            assert line.lstrip().startswith(':root[data-motion="full"]'), line
