#!/usr/bin/env python3
"""Собирает 3D-станцию «Сбоя системы» для живой игры по комнате.

Берёт демо из OS 1.9 (`os-1.9/fault-0.js`, `fault.css`, страница из
`desktop-0.js`) и делает из него клиента серверной игры: вместо локальной
партии станция рисует состояние, которое пришло от сервера, а нажатия отдаёт
наружу. Ответов у станции нет — их знает только сервер.

Выход (не править руками, перезапуск генератора затирает правки):
  zhidao_v4/static/app/outage-station.js, outage-station.css, outage-station.html

    python3 tools/build_outage_station.py          # собрать
    python3 tools/build_outage_station.py --check  # проверить, что файлы актуальны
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

# Каждая замена обязана сработать ровно один раз: если демо обновят и текст
# сдвинется, генератор падает, а не молча собирает сломанную станцию.
PATCHES = [
    # 1. Нажатие: проверку ответа делает сервер, а не станция.
    ("let t=g_(Ut,Wt,i.id);", "let t=live?liveAct(Ut,Wt,i.id):g_(Ut,Wt,i.id);"),
    # 2. Время вышло — решает сервер; станция только показывает отсчёт.
    ("!li)){Ut.reason=\"timeout\",Tf();return}", "!li&&!live)){Ut.reason=\"timeout\",Tf();return}"),
    # 3. Итог показывает общий экран комнаты, а не окно демо.
    ("ee===\"done\"&&se-Br>1.92&&D_()", "ee===\"done\"&&se-Br>1.92&&!live&&D_()"),
    # 4. Пауза при сворачивании вкладки в живой игре запрещена: время идёт на сервере.
    ("document.hidden&&ee===\"play\"&&!Pe&&il(\"break\")", "document.hidden&&ee===\"play\"&&!Pe&&!live&&il(\"break\")"),
    ("if(i.key===\"Escape\")return il(\"break\");", "if(i.key===\"Escape\")return live?void 0:il(\"break\");"),
    # 5. Подключение к станции: после запуска демо, до первого кадра.
    ("Sf();wf();tl();el();window.ready=!0;", "@@LIVE@@Sf();wf();tl();el();window.ready=!0;"),
]

LIVE = r"""
var live=!1,busy=!1,sent=!1,liveRound=null,srv={},prevStrikes=0,prevDone=0;
var TYPES=["wires","keypad","compass","number"];
var COLOR_BY_ZH=Object.fromEntries(Object.entries(Pr).map(([k,v])=>[v[0],k]));
function liveSend(action,body){busy=!0;parent.postMessage({zhidao:"station",type:"act",action,body},location.origin)}
function liveAct(S,t,e){
 let n=S.list[t];if(!n.on||n.done||S.reason||busy)return"ignore";
 if(t===0){if(!Number.isInteger(e)||!n.v[e]||n.cut.includes(e))return"ignore";if(n.armed!==e)return n.armed=e,"arm";n.armed=-1}
 if(t===1&&(!n.v.includes(e)||n.answer.slice(0,n.step).includes(e))||t===2&&!Ja[e])return"ignore";
 if(t===3){if(e==="del")return n.entry=n.entry.slice(0,-1),"edit";if(e!=="ok")return!/^\d$/.test(e)||n.entry.length>=2?"ignore":(n.entry+=e,"edit");if(!n.entry)return"ignore";e=n.entry}
 let m=srv[t];
 if(t===0)liveSend("cut",{module:m,wire:e});
 else if(t===1)liveSend("press",{module:m,symbol:n.v.indexOf(e)});
 else if(t===2)liveSend("direction",{module:m,direction:e});
 else liveSend("number",{module:m,value:+e});
 return"pending"
}
function liveBuild(g){
 srv={};let list=[0,1,2,3].map(i=>({i,v:[],answer:[],on:!1,step:0,done:!1,cut:[],armed:-1,entry:""}));
 g.modules.forEach((m,si)=>{let i=TYPES.indexOf(m.type);if(i<0)return;srv[i]=si;let o=list[i];o.on=!0;
  if(i===0)o.v=m.wires.map(w=>COLOR_BY_ZH[w.zh]);
  if(i===1)o.v=m.symbols.map(s=>s.zh);
  if(i===2)o.v=m.sequence.slice();
  if(i===3)o.v=m.zh});
 return{active:list.filter(o=>o.on).map(o=>o.i),list,level:As,total:g.seconds_left||300,strikes:0,reason:"",solved:0}
}
function liveFill(g){
 g.modules.forEach((m,si)=>{let i=TYPES.indexOf(m.type),o=Ut.list[i];if(!o)return;
  o.done=!!m.solved;
  if(i===0){o.cut=m.wires.map((w,k)=>w.cut?k:-1).filter(k=>k>=0)}
  if(i===1){let on=m.symbols.filter(s=>s.pressed).map(s=>s.zh);o.answer=on.concat(m.symbols.map(s=>s.zh).filter(z=>!on.includes(z)));o.step=on.length}
  if(i===2){o.step=m.progress}
  if(i===3&&m.solved&&!o.answer[0])o.answer=[o.entry]});
 Ut.strikes=g.strikes||0;Ut.solved=Ut.active.filter(i=>Ut.list[i].done).length
}
function liveApply(g){
 if(!g||!g.modules)return;
 if(g.round!==liveRound||!live){
  live=!0;liveRound=g.round;busy=!1;Ut=liveBuild(g);liveFill(g);prevStrikes=Ut.strikes;prevDone=Ut.solved;
  Bn=null;ee="play";Wt=-1;Pe=!1;li=g.seconds_left;Ls=-10;Lr="";Br=1/0;xf(Ut);ci=Cs(-1);ja();bf();zr(Ut.active[0]);
  document.body.classList.add("live");return
 }
 busy=!1;
 let was=Ut.strikes,done=Ut.solved;
 liveFill(g);
 for(let i of Ut.active){let o=Ut.list[i];o.armed=-1;if(i===3&&!o.done)o.entry=""}
 if(typeof g.seconds_left==="number"){li=g.seconds_left;bf()}
 if(Ut.strikes>was){Lr="error";Ls=se;L_("error");zn("Ошибка · "+Ut.strikes+"/3","bad",1.68)}
 else if(Ut.solved>done){Lr="solved";Ls=se;L_("solved");zn("Модуль восстановлен","ok");kn=se+.84}
 if(g.phase==="over"||g.result){Ut.reason=g.result&&g.result.success?"success":"strikes";Tf()}
 qc();Qa();Ni=!0;hi()
}
window.addEventListener("message",e=>{
 if(e.origin!==location.origin||!e.data||e.data.zhidao!=="station")return;
 if(e.data.type==="view")liveApply(e.data.game);
 if(e.data.type==="ack")busy=!1;
});
parent.postMessage({zhidao:"station",type:"ready"},location.origin);
"""


MANUAL_JS = r"""(() => {
  "use strict";
  // Инструкция экспертов в оформлении демо OS. Текст и правила приходят от сервера
  // (game.manual): у техника их нет, а здесь ничего не придумано.
  const ARROWS = { up: "↑", down: "↓", left: "←", right: "→" };
  const NAMES = { wires: "Провода", keypad: "Замок", compass: "Навигация", number: "Счётчик" };
  const root = document.getElementById("manual");
  let shown = "";
  let page = "";
  let manual = {};
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tile = (zh, py, extra) => `<div class="tile"><b>${esc(zh)}</b><small>${esc(py)}</small>${extra || ""}</div>`;
  function body(type) {
    const m = manual[type];
    if (!m) return "";
    let html = `<p>${esc(m.intro)}</p>`;
    if (type === "wires") {
      html += `<div class="tiles colors">${m.colors.map((c) => tile(c.zh, c.pinyin, esc(c.ru))).join("")}</div><div class="rules">`;
      html += Object.entries(m.rules).map(([n, rules]) => `<details ${n === "4" ? "open" : ""}><summary>${n} ${n > 4 ? "проводов" : "провода"}</summary><ol>${rules.map((r) => `<li>${esc(r)}</li>`).join("")}</ol></details>`).join("");
      html += "</div>";
    } else if (type === "keypad") {
      html += `<div class="columns">${m.columns.map((col, i) => `<section><strong>0${i + 1}</strong>${col.map((c) => tile(c.zh, c.pinyin, `<span>${esc(c.ru)}</span>`)).join("")}</section>`).join("")}</div>`;
    } else if (type === "compass") {
      html += `<div class="tiles">${m.table.map((r) => tile(r.zh, r.pinyin, `${ARROWS[r.direction] || ""} ${esc(r.ru)}`)).join("")}</div>`;
    } else if (type === "number") {
      html += `<div class="example">十三 = 13　 二十 = 20　 四十五 = 45</div><div class="tiles nums">${m.digits.map((d) => tile(d.zh, d.pinyin, String(d.value))).join("")}</div>`;
    }
    return html;
  }
  function draw() {
    const types = Object.keys(NAMES).filter((t) => manual[t]);
    if (!types.length) { root.innerHTML = ""; return; }
    if (!types.includes(page)) page = types[0];
    const keep = root.querySelector(".text") ? root.scrollTop : 0;
    root.innerHTML = `<nav class="n${types.length}">${types.map((t) => `<button data-page="${t}" class="${t === page ? "on" : ""}">${NAMES[t]}</button>`).join("")}</nav><div class="text">${body(page)}</div>`;
    root.scrollTop = keep;
  }
  root.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-page]");
    if (button) { page = button.dataset.page; draw(); root.scrollTop = 0; }
  });
  window.addEventListener("message", (event) => {
    if (event.origin !== location.origin || !event.data || event.data.zhidao !== "manual" || event.data.type !== "manual") return;
    const key = JSON.stringify(event.data.manual || {});
    if (key === shown) return;
    shown = key;
    manual = event.data.manual || {};
    draw();
  });
  parent.postMessage({ zhidao: "manual", type: "ready" }, location.origin);
})();
"""

MANUAL_CSS = """
/* Инструкция экспертов: обычная прокручиваемая страница, а не 3D-сцена. */
html, body { height: 100%; }
body.manual { overflow: auto; user-select: text; background: #071834; }
body.manual #manual { padding: 10px 12px 24px; }
body.manual nav { top: 0; }
nav.n1 { grid-template-columns: 1fr; }
nav.n2 { grid-template-columns: repeat(2, 1fr); }
nav.n3 { grid-template-columns: repeat(3, 1fr); }
"""


def extract_html() -> str:
    sources = (OS / "desktop-0.js").read_text(encoding="utf-8")
    match = re.search(r'"fault":\s*"([^"]+)"', sources)
    assert match, "в desktop-0.js нет страницы fault"
    return base64.b64decode(match.group(1)).decode("utf-8")


def build() -> dict[str, str]:
    js = (OS / "fault-0.js").read_text(encoding="utf-8")
    for old, new in PATCHES:
        if js.count(old) != 1:
            raise SystemExit(f"Не нашёл ровно одно место для замены: {old[:60]!r} (нашёл {js.count(old)})")
        js = js.replace(old, new.replace("@@LIVE@@", LIVE))
    css = '@import "os-1.9/fonts19.css";\n' + (OS / "fault.css").read_text(encoding="utf-8").replace("url(font-", "url(os-1.9/font-")
    # Проект не допускает шрифт мельче 11px ни в одной таблице стилей (test_common_pass_ui).
    small = re.compile(r"(font(?:-size)?\s*:\s*(?:(?:normal|italic|bold|bolder|\d{3}|small-caps|[a-z]+)\s+){0,3})(\d+(?:\.\d+)?)px")
    css = small.sub(lambda m: m[0] if float(m[2]) >= 11 else m[1] + "11px", css)
    css = css.replace("clamp(8px, 2.4vw, 10px)", "11px")      # перевод знака в инструкции на узком телефоне
    css += """
/* Живая игра: паузы, настройки и инструкция недоступны, время ведёт сервер. */
body.live #pause, body.live #help, body.live #intro, body.live #expand { display: none !important; }
"""
    html = extract_html()
    marker = '<script src="fault-0.js"></script>'
    assert html.count(marker) == 1
    page = html[: html.index(marker)].replace('href="fault.css"', 'href="outage-station.css"') + \
        '<script src="outage-station.js"></script>\n  </body>\n</html>\n'
    tag = lambda text: hashlib.sha1(text.encode("utf-8")).hexdigest()[:10]
    page = page.replace('href="outage-station.css"', f'href="outage-station.css?v={tag(css)}"') \
        .replace('src="outage-station.js"', f'src="outage-station.js?v={tag(js)}"')
    mcss = css + MANUAL_CSS
    mpage = f'''<!doctype html>
<html lang="ru">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Инструкция · Сбой системы</title>
  <link rel="stylesheet" href="outage-manual.css?v={tag(mcss)}"></head>
  <body class="manual"><div id="manual"></div><script src="outage-manual.js?v={tag(MANUAL_JS)}"></script></body>
</html>
'''
    # Без этого тёмная тема телефона перекрашивает окно: золотые кнопки и бумага темнеют.
    scheme = '<meta name="color-scheme" content="only light">'
    page = page.replace('<meta charset="utf-8" />', '<meta charset="utf-8" />' + scheme, 1)
    mpage = mpage.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + scheme, 1)
    return {"outage-station.js": js, "outage-station.css": css, "outage-station.html": page,
            "outage-manual.css": mcss, "outage-manual.js": MANUAL_JS, "outage-manual.html": mpage}


def main() -> int:
    files = build()
    if "--check" in sys.argv:
        host_text = (APP / "game-outage.js").read_text(encoding="utf-8")
        want = ["%s.html?v=%s" % (n, hashlib.sha1(files[n + ".html"].encode("utf-8")).hexdigest()[:10]) for n in ("outage-station", "outage-manual")]
        stale = [] if all(w in host_text for w in want) else ["game-outage.js"]
        stale += [name for name, text in files.items() if not (APP / name).exists() or (APP / name).read_text(encoding="utf-8") != text]
        if stale:
            print("Устарели:", ", ".join(stale))
            return 1
        print("Станция «Сбоя» актуальна")
        return 0
    host = APP / "game-outage.js"
    host_text = host.read_text(encoding="utf-8")
    tagged = host_text
    for name in ("outage-station", "outage-manual"):
        tagged = re.sub(name + r"\.html\?v=[0-9a-f]*", name + ".html?v=" + hashlib.sha1(files[name + ".html"].encode("utf-8")).hexdigest()[:10], tagged)
    if tagged != host_text:
        host.write_text(tagged, encoding="utf-8")
    for name, text in files.items():
        (APP / name).write_text(text, encoding="utf-8")
        print("записан", name, len(text))
    return 0


if __name__ == "__main__":
    sys.exit(main())
