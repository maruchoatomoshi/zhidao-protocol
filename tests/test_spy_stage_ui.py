"""Стол «Шпиона» (spy-stage.js, spy-wardrobe.js, game-spy.css): проверки по тексту
и по данным: каждая роль из spy.json должна найти наряд."""
import json
import re
import shutil
import subprocess
from pathlib import Path

import pytest

APP = Path(__file__).resolve().parents[1] / "zhidao_v4" / "static" / "app"


def read(name: str) -> str:
    return (APP / name).read_text(encoding="utf-8")


def test_wiring_order() -> None:
    html = read("index.html")
    assert html.index("games-polish.css") < html.index("game-spy.css")
    assert html.index("spy-wardrobe.js") < html.index("spy-stage.js") < html.index("game-spy.js")


def test_stage_has_no_network_and_no_inline_style_markup() -> None:
    for name in ("spy-stage.js", "spy-wardrobe.js"):
        js = read(name)
        assert "fetch(" not in js and "innerHTML" not in js, name
        assert 'setAttribute("style"' not in js, name


def test_animation_only_under_full_motion() -> None:
    for line in read("game-spy.css").splitlines():
        if "animation:" in line or "transition:" in line or "animation-delay" in line:
            assert line.lstrip().startswith(':root[data-motion="full"]'), line


def test_font_floor() -> None:
    css = read("game-spy.css")
    for size in re.findall(r"font:\s*(?:\d+\s+)?(\d+)px", css):
        assert int(size) >= 12


def test_css_classes_are_prefixed() -> None:
    css = read("game-spy.css")
    body = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    for selector in re.findall(r"([^{}]+)\{", body):
        if selector.strip().startswith("@"):
            continue
        for cls in re.findall(r"\.([A-Za-z][\w-]*)", selector):
            assert cls.startswith(("sp-", "spy-", "is-")) or cls in {"games-screen"}, (cls, selector)


def test_framework_hooks() -> None:
    games = read("games.js")
    assert '.closest(".sp-ring")' in games
    spy = read("game-spy.js")
    assert "ownFinale: true" in spy
    assert "ZhidaoSpyStage.draw" in spy


def test_reveal_is_instant_without_motion() -> None:
    js = read("spy-stage.js")
    assert 'dataset.motion === "full"' in js and "finalReveal(s, result)" in js


def _node_rules() -> dict:
    script = (
        "global.window={};require(process.argv[1]);const W=window.ZhidaoSpyWardrobe;"
        "const places=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8')).locations;"
        "const miss=[];const used=new Set();"
        "for(const p of places)for(const r of p.roles){const k=W.ruleFor(p.id,r);if(!k||!W.OUTFITS[k])miss.push([p.id,r]);else used.add(k);}"
        "console.log(JSON.stringify({miss,outfits:W.OUTFITS,used:[...used]}));"
    )
    out = subprocess.run(
        ["node", "-e", script, str(APP / "spy-wardrobe.js"), str(APP / "assets" / "games" / "spy.json")],
        capture_output=True, text=True, check=True,
    ).stdout
    return json.loads(out)


@pytest.mark.skipif(shutil.which("node") is None, reason="нужен node")
def test_every_role_has_an_outfit_and_every_part_has_css() -> None:
    data = _node_rules()
    assert data["miss"] == [], data["miss"]
    css = read("game-spy.css")
    for name, o in data["outfits"].items():
        for prefix, key in (("h", "h"), ("f", "f"), ("c", "c"), ("k", "k")):
            if o[key] != "-":
                assert f".sp-{prefix}-{o[key]} " in css, (name, prefix, o[key])
