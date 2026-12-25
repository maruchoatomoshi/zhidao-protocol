#!/usr/bin/env python3
"""Собирает 3D-сцену таможни «BlueJoy 2.1» для живой «Контрабанды».

Берёт файл Codex `design/zhidao-os/games/BlueJoy-Customs-2.1.html` (одна страница
с встроенными шрифтами, стилями и скриптом — CSP приложения такое не пускает) и
раскладывает его на отдельные файлы, а вместо вымышленных героев Саши и Маши и
шести тестовых исходов подставляет данные решения таможенника: имена, товар,
вес, штраф, взятку, деньги. Сцена ничего не решает: `smuggle-scene.js` присылает
готовый план, она его только проигрывает.

Выход (не править руками):
  zhidao_v4/static/app/customs-scene.{html,js,css,sc.otf,barlow.woff2}

    python3 tools/build_customs_scene.py          # собрать
    python3 tools/build_customs_scene.py --check  # проверить, что файлы актуальны
"""
from __future__ import annotations

import base64
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "design/zhidao-os/games/BlueJoy-Customs-2.1.html"
APP = ROOT / "zhidao_v4/static/app"

# Каждая замена обязана сработать ровно один раз: если Codex обновит сцену и
# текст сдвинется, генератор падает, а не молча собирает сломанную.
PATCHES = [
    # Реплики сцены: имена, товар, вес, деньги — из решения.
    ('"Саша заявляет три манго · 三个芒果"', 'LIVE.say'),
    ('"На весах "+n+" кг. Заявлено 6 кг."', '"На весах "+LIVE.shown+" кг. Заявлено "+LIVE.expected+" кг."'),
    ('"Маша проверяет вес багажа."', 'LIVE.o+" проверяет вес багажа."'),
    ('["Маша открывает чемодан","Маша сверяет багаж с декларацией","Маша пропускает чемодан","Саша предлагает 3 元","Сканер отключился","Маша открывает чемодан"]',
     '[LIVE.o+" открывает чемодан",LIVE.o+" сверяет багаж с декларацией",LIVE.o+" пропускает чемодан",LIVE.m+" предлагает "+LIVE.bribe+" 元","Сканер отключился",LIVE.o+" открывает чемодан"]'),
    ('p="珍珠  ·  zhēnzhū  ·  жемчуг"', 'p=LIVE.conf'),
    ('p="三个芒果  ·  sān ge mángguǒ  ·  три манго"', 'p=LIVE.decl'),
    ('"Саша "+(30+t)+" 元    /    Маша "+(30-t)+" 元"',
     'LIVE.m+" "+(LIVE.m0+LIVE.dm)+" 元    /    "+LIVE.o+" "+(LIVE.o0+LIVE.dof)+" 元"'),
    # Итог плохой/хороший — по деньгам купца из решения.
    ('At<8.13?"":t<0||r?"bad":"good"', 'At<8.13?"":LIVE.dm<0||r?"bad":"good"'),
    # Конец фильма сообщаем игре.
    ('At>=Ii&&(rn=!1,ci())', 'At>=Ii&&(rn=!1,ci(),LIVEDONE())'),
    # Подключение к игре: после запуска сцены, до первого кадра.
    ('Gc();je.render(fe,we);window.ready=1;', '@@LIVE@@Gc();je.render(fe,we);window.ready=1;'),
]

LIVE = r"""
var LIVE={m:"Купец",o:"Таможенник",m0:0,o0:0,dm:0,dof:0,bribe:0,expected:0,shown:0,say:"",decl:"",conf:""};
function LIVEDONE(){setTimeout(()=>parent.postMessage({zhidao:"customs",type:"done"},location.origin),1600)}
function livePlay(p){
 let n=Math.max(0,Math.round(p.shown));
 Ju[1]=Ju[2]=on(n+".0  kg","#061525","#70ffdc",98);
 Object.assign(LIVE,{m:p.m,o:p.o,m0:p.m0,o0:p.o0,dm:p.dm,dof:p.dof,bribe:p.bribe,expected:p.expected,shown:n,say:p.say,decl:p.decl,conf:p.conf});
 rl[p.scenario]=[rl[p.scenario][0],5,p.dm,p.caption,rl[p.scenario][4]];
 be=p.scenario;jr=!0;ol();Gc();Hc()
}
window.addEventListener("message",e=>{
 if(e.origin!==location.origin||!e.data||e.data.zhidao!=="customs")return;
 if(e.data.type==="play"&&e.data.plan)livePlay(e.data.plan);
 if(e.data.type==="stop"){ol();Gc()}
});
document.body.classList.add("live");
parent.postMessage({zhidao:"customs",type:"ready"},location.origin);
"""

LIVE_CSS = """
/* Живая игра: выбор сценария, камера и пауза не нужны — всё показывает решение. */
body.live #menu, body.live #picker, body.live #hud .row, body.live #full, body.live #quality, body.live header .brand { display: none !important; }
body.live header { justify-content: flex-end; }
"""


def parts() -> tuple[str, str, str, list[tuple[str, bytes]]]:
    html = SRC.read_text(encoding="utf-8")
    style = re.search(r"<style>(.*?)</style>", html, re.S)
    script = re.search(r"<script>(.*?)</script>", html, re.S)
    assert style and script, "в странице нет style/script"
    css = style.group(1)
    fonts: list[tuple[str, bytes]] = []

    def font(m: re.Match) -> str:
        kind = {"font/otf": "sc.otf", "font/woff2": "barlow.woff2"}[m.group(1)]
        fonts.append((f"customs-scene.{kind}", base64.b64decode(m.group(2))))
        return f"url(customs-scene.{kind})"

    css = re.sub(r"url\(data:(font/[a-z0-9]+);base64,([A-Za-z0-9+/=]+)\)", font, css)
    assert len(fonts) == 2, "ожидались два встроенных шрифта"
    body = html[html.index("<body>"): html.index("<script>")]
    return css, script.group(1), body, fonts


def build() -> dict[str, str | bytes]:
    css, js, body, fonts = parts()
    # Кириллица и китайский в разметке скрипта записаны \uXXXX — раскрываем, чтобы заменять по тексту.
    js = re.sub(r"\\u([0-9A-Fa-f]{4})", lambda m: chr(int(m[1], 16)) if int(m[1], 16) >= 0xA0 and not 0xD800 <= int(m[1], 16) <= 0xDFFF and int(m[1], 16) not in (0x2028, 0x2029) else m[0], js)
    js = re.sub(r"\\x([0-9A-Fa-f]{2})", lambda m: chr(int(m[1], 16)) if int(m[1], 16) >= 0xA0 else m[0], js)
    for old, new in PATCHES:
        if js.count(old) != 1:
            raise SystemExit(f"Не нашёл ровно одно место для замены: {old[:60]!r} (нашёл {js.count(old)})")
        js = js.replace(old, new.replace("@@LIVE@@", LIVE))
    # Проект не допускает шрифт мельче 11px ни в одной таблице стилей (test_common_pass_ui).
    small = re.compile(r"(font(?:-size)?\s*:\s*(?:(?:normal|italic|bold|bolder|\d{3}|small-caps|[a-z]+)\s+){0,3})(\d+(?:\.\d+)?)px")
    css = small.sub(lambda m: m[0] if float(m[2]) >= 11 else m[1] + "11px", css)
    css += LIVE_CSS
    tag = lambda text: hashlib.sha1(text.encode("utf-8")).hexdigest()[:10]
    page = (
        '<!doctype html>\n<html lang="ru">\n<head><meta charset="utf-8">'
        '<meta name="color-scheme" content="only light">'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        "<title>BlueJoy · Таможня</title>"
        f'<link rel="stylesheet" href="customs-scene.css?v={tag(css)}"></head>\n'
        + body + f'<script src="customs-scene.js?v={tag(js)}"></script>\n</body></html>\n'
    )
    out: dict[str, str | bytes] = {"customs-scene.html": page, "customs-scene.css": css, "customs-scene.js": js}
    out.update(dict(fonts))
    return out


def host_tag(files: dict) -> str:
    return hashlib.sha1(files["customs-scene.html"].encode("utf-8")).hexdigest()[:10]


def main() -> int:
    files = build()
    host = APP / "smuggle-scene.js"
    host_text = host.read_text(encoding="utf-8")
    want = "customs-scene.html?v=" + host_tag(files)
    if "--check" in sys.argv:
        stale = [] if want in host_text else ["smuggle-scene.js"]
        for name, data in files.items():
            raw = data if isinstance(data, bytes) else data.encode("utf-8")
            if not (APP / name).exists() or (APP / name).read_bytes() != raw:
                stale.append(name)
        if stale:
            print("Устарели:", ", ".join(stale))
            return 1
        print("Сцена таможни актуальна")
        return 0
    tagged = re.sub(r"customs-scene\.html\?v=[0-9a-f]*", want, host_text)
    if tagged != host_text:
        host.write_text(tagged, encoding="utf-8")
    for name, data in files.items():
        raw = data if isinstance(data, bytes) else data.encode("utf-8")
        (APP / name).write_bytes(raw)
        print("записан", name, len(raw))
    return 0


if __name__ == "__main__":
    sys.exit(main())
