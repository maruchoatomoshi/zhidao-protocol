"""Значок «приказ» в каталоге игр: плитка помечается, если приказ дня или Дома ещё не выполнен."""
import json
import re
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"
JS = (APP / "games-catalog.js").read_text(encoding="utf-8")
CSS = (APP / "design-pass.css").read_text(encoding="utf-8")
ORDERS = json.loads((APP / "assets" / "campaign" / "campaign.json").read_text(encoding="utf-8"))["orders"]
# Скрытый рынок приказов не выдаёт, и плитки у него нет.
HIDDEN = {"market"} if json.loads((APP / "assets" / "games" / "market.json").read_text(encoding="utf-8")).get("hidden") else set()


def test_every_order_kind_that_opens_a_game_is_mapped():
    block = re.search(r"const ORDER_GAME = \{([^}]*)\}", JS).group(1)
    mapped = set(re.findall(r"(\w+):", block))
    for kind, spec in ORDERS.items():
        if spec["screen"] in ("games", "campus-map") and kind not in HIDDEN:
            assert kind in mapped, kind


def test_mapped_games_exist_in_the_catalog():
    block = re.search(r"const ORDER_GAME = \{([^}]*)\}", JS).group(1)
    for key in re.findall(r':\s*"(\w+)"', block):
        assert f'key: "{key}"' in JS


def test_catalog_asks_the_campaign_and_survives_its_failure():
    assert "/api/v4/campaign" in JS and ".catch(() => {})" in JS
    assert "textContent" in JS and "innerHTML" not in JS


def test_badge_font_floor():
    block = CSS[CSS.index(".catalog-order {"):]
    block = block[:block.index("}")]
    assert float(re.search(r"font:[^;]*?(\d+)px", block).group(1)) >= 12
