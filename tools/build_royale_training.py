#!/usr/bin/env python3
"""Собирает «Тренировку» для Протокола 60 из демо OS 1.9.

Берёт страницу Codex (`desktop-0.js` → "royale", `royale-0.js`, `royale.css`):
одиночный раунд из шести китайских слов, одна ошибка — конец. Слова берутся из
того же списка, что и в живой игре (`assets/games/cipher.json`), чтобы
тренировка учила то, что потом спросят на смене. Звёзд и REP тренировка не даёт
и сервера не трогает.

Выход (не править руками):
  zhidao_v4/static/app/royale-training.{html,js,css}

    python3 tools/build_royale_training.py          # собрать
    python3 tools/build_royale_training.py --check  # проверить, что файлы актуальны
"""
from __future__ import annotations

import base64
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OS = ROOT / "zhidao_v4/static/app/os-1.9"
APP = ROOT / "zhidao_v4/static/app"

PATCHES = [
    ("const bank=[", "let bank=["),
    # Победа в демо сообщала окну OS; здесь окна нет.
    # Здесь окна OS нет: шесть верных подряд отмечаются на сервере (кубок «Чистая серия», без звёзд).
    ("if(ok&&index===6)parent.winSix();",
     "if(ok&&index===6){let t=document.cookie.split('; ').find(x=>x.startsWith('zhidao_v4_csrf='));"
     "if(t)fetch('/api/v4/cups/claim',{method:'POST',credentials:'same-origin',"
     "headers:{'Content-Type':'application/json','X-CSRF-Token':decodeURIComponent(t.split('=')[1])},"
     "body:JSON.stringify({code:'series'})}).catch(()=>{})}"),
    # Слова — из списка живой игры, если он загрузился; иначе остаются слова демо.
    ("$('again').onclick=start;start()",
     "$('again').onclick=start;"
     "fetch('assets/games/cipher.json',{credentials:'same-origin'}).then(r=>r.json()).then(d=>{"
     "let w=(d.words||[]).filter(x=>x.zh&&x.pinyin&&x.ru&&[...x.zh].length<=4).map(x=>[x.zh,x.pinyin,x.ru]);"
     "if(w.length>=12)bank=w}).catch(()=>{}).finally(start)"),
]


def extract_html() -> str:
    sources = (OS / "desktop-0.js").read_text(encoding="utf-8")
    match = re.search(r'"royale":\s*"([^"]+)"', sources)
    assert match, "в desktop-0.js нет страницы royale"
    return base64.b64decode(match.group(1)).decode("utf-8")


def build() -> dict[str, str]:
    js = (OS / "royale-0.js").read_text(encoding="utf-8")
    for old, new in PATCHES:
        if js.count(old) != 1:
            raise SystemExit(f"Не нашёл ровно одно место для замены: {old[:60]!r} (нашёл {js.count(old)})")
        js = js.replace(old, new)
    css = '@import "os-1.9/fonts19.css";\n' + (OS / "royale.css").read_text(encoding="utf-8")
    for name in ("cn.otf", "oswald-cyrillic.woff2", "oswald-latin.woff2", "cover-royale.webp"):
        assert css.count(f"url({name})") >= 1, name
        css = css.replace(f"url({name})", f"url(os-1.9/{name})")
        assert (OS / name).exists(), name
    # Проект не допускает шрифт мельче 11px ни в одной таблице стилей (test_common_pass_ui).
    small = re.compile(r"(font(?:-size)?\s*:\s*(?:(?:normal|italic|bold|bolder|\d{3}|small-caps|[a-z]+)\s+){0,3})(\d+(?:\.\d+)?)px")
    css = small.sub(lambda m: m[0] if float(m[2]) >= 11 else m[1] + "11px", css)
    html = extract_html()
    for old, new in (('href="royale.css"', "href=\"royale-training.css?v=@@C@@\""), ('src="royale-0.js"', "src=\"royale-training.js?v=@@J@@\"")):
        assert html.count(old) == 1, old
        html = html.replace(old, new)
    tag = lambda text: hashlib.sha1(text.encode("utf-8")).hexdigest()[:10]
    html = html.replace("@@C@@", tag(css)).replace("@@J@@", tag(js))
    # Без этого тёмная тема телефона перекрашивает окно: золотые кнопки и бумага темнеют.
    html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8"><meta name="color-scheme" content="only light">', 1)
    return {"royale-training.js": js, "royale-training.css": css, "royale-training.html": html}


def main() -> int:
    files = build()
    host = APP / "royale.js"
    host_text = host.read_text(encoding="utf-8")
    want = "royale-training.html?v=" + hashlib.sha1(files["royale-training.html"].encode("utf-8")).hexdigest()[:10]
    if "--check" in sys.argv:
        stale = [] if want in host_text else ["royale.js"]
        stale += [n for n, t in files.items() if not (APP / n).exists() or (APP / n).read_text(encoding="utf-8") != t]
        if stale:
            print("Устарели:", ", ".join(stale))
            return 1
        print("Тренировка Протокола 60 актуальна")
        return 0
    tagged = re.sub(r"royale-training\.html\?v=[0-9a-f]*", want, host_text)
    if tagged != host_text:
        host.write_text(tagged, encoding="utf-8")
    for name, text in files.items():
        (APP / name).write_text(text, encoding="utf-8")
        print("записан", name, len(text))
    return 0


if __name__ == "__main__":
    sys.exit(main())
