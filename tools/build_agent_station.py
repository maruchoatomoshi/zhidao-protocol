#!/usr/bin/env python3
"""Собирает экран «Тайного агента» для живой игры по серверу.

Берёт демо из OS 1.9 (`os-1.9/agent-0.js`, `agent.css`, страница из
`desktop-0.js`): 3D-кейс с анимацией открытия и терминал с досье. Тренировочные
диалоги, иероглиф и коды демо выкинуты из потока: досье, вопрос «Это правда?»,
догадка и рейтинг рисуются из ответа сервера (`GET /api/v4/agent`), а нажатия
уходят наружу в `agent.js`, который и говорит с сервером. Здесь ничего не
решается: ни миссии, ни очки, ни цели.

Выход (не править руками — перезапуск генератора затирает правки):
  zhidao_v4/static/app/agent-station.js, agent-station.css, agent-station.html

    python3 tools/build_agent_station.py          # собрать
    python3 tools/build_agent_station.py --check  # проверить, что файлы актуальны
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
# сдвинется, генератор падает, а не молча собирает сломанный экран.
PATCHES = [
    # Демо-досье остаётся в коде, но живое досье называется так же и вызывается
    # из анимации открытия кейса.
    ('function fi(){Wt("file")', 'function fi_demo(){Wt("file")'),
    # Подключение к серверу: после запуска демо, до первого кадра.
    ('Dc();Lc();Or&&(document.documentElement.dataset.film="true");',
     '@@LIVE@@Dc();Lc();Or&&(document.documentElement.dataset.film="true");'),
]

LIVE = r"""
var D=null,sub="file",seen="",hostBusy=!1,lastAct="",deferred=!1,lastNews="";
var esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function aSend(action,body){if(hostBusy)return;hostBusy=!0;lastAct=action;parent.postMessage({zhidao:"agent",type:"act",action,body},location.origin)}
function aOn(id,fn){let n=Pe(id);if(n)n.onclick=()=>{if(!hostBusy)hn(),fn()}}
function liveOn(){return!!D&&Sn!=="home"&&Sn!=="opening"&&Sn!=="closing"}
function closeCase(){Pc=performance.now(),Sn="closing",Pr.classList.add("out"),Pe("controls").hidden=!0,hn("seal"),Ns=!0}
function newsLine(n){
 if(!n)return"";
 if(n.kind==="mission")return"Миссия засчитана: +"+n.points+" очка"+(n.stars?", +"+n.stars+" ★":" (звёзды за сегодня уже получены)")+". У вас новая цель.";
 if(n.kind==="refused")return"Цель ответила «нет». Миссия осталась за вами.";
 if(n.kind==="exposed")return"Вас вычислили! Цель сменилась.";
 if(n.kind==="guess")return n.right?"Вы вычислили своего агента: +"+n.points+" очка.":"Не угадали агента: "+n.points+" очко.";
 return""
}
function show(title,html,foot,feed){
 let keep=sub===show.sub?Pr.scrollTop:0;
 Ht=D&&D.you&&D.you.joined?D.you.points:0;li=D&&D.you&&D.you.stars_today||0;
 Wt("live");xi(title,html,foot,feed||"",!1);show.sub=sub;Pr.scrollTop=keep
}
var btn=(id,label,primary)=>Wn(id,label,!!primary);
function statsFeed(y){
 let n=newsLine(y&&y.news);
 return(n?"<p>"+esc(n)+"</p>":"")+(y&&y.joined?"<p>Очки агента: "+y.points+" · миссий "+y.missions+" · раскрытий "+y.reveals+" · ★ сегодня "+y.stars_today+" из "+D.reward.daily_limit+"</p>":"")
}
function drawWait(){
 sub="file";show("ДОСЬЕ ЦЕЛИ",'<div class="kicker">ZHIDAO · HN–07</div><h2>Связь со штабом</h2><div class="after"><p class="note">Загружаем досье…</p></div>',btn("close","Закрыть кейс",!1))
}
function drawFile(){
 if(!D)return drawWait();
 let y=D.you,t=D.target;
 if(y&&y.excluded){
  show("ДОПУСК",'<div class="kicker">Смена '+D.shift+'</div><h2>Доступ закрыт</h2><div class="after"><p>Вожатый исключил вас из этой смены агентов.</p></div>',btn("close","Закрыть кейс",!1));
  return aOn("close",closeCase)
 }
 if(!y||!y.joined){
  show("ДОПУСК",'<div class="kicker">Смена '+D.shift+(D.running?"":" · не идёт")+'</div><h2>Вступить в игру</h2><div class="after"><p>У каждого агента — тайная цель и безобидная миссия на день. Выполни её рядом с целью — получишь очки и ★. А ещё кто-то охотится за тобой: вычисли своего агента.</p><p class="note">'+(D.running?"":"Смену запускает вожатый. ")+"Агентов в игре: "+D.players+", нужно не меньше "+D.min_players+".</p></div>",
   (D.can_play?btn("join","Вступить в игру",!0):"")+btn("rate","Рейтинг",!1)+btn("close","Закрыть кейс",!1));
  aOn("join",()=>aSend("join"));aOn("rate",()=>{sub="rating";drawRating()});return aOn("close",closeCase)
 }
 if(D.incoming&&!deferred){
  show("ПЕРЕХВАТ",'<div class="kicker">Входящий запрос</div><h2>Агент '+esc(D.incoming.agent)+'</h2><div class="after"><p>Говорит, что выполнил миссию:</p><p class="note">'+esc(D.incoming.mission_text)+'</p><p>Это правда?</p></div>',
   btn("yes","Да, меня поймали",!0)+btn("no","Нет",!1)+btn("later","Позже",!1),statsFeed(y));
  aOn("yes",()=>aSend("answer",{yes:!0}));
  aOn("no",()=>ja("Точно нет?","Агент останется без очков за эту миссию.","Да, нет",()=>aSend("answer",{yes:!1})));
  return aOn("later",()=>{deferred=!0;drawFile()})
 }
 let who=D.running&&D.suspects.length&&!y.guess_used,body,buttons="";
 if(t){
  body='<div class="kicker">Ваша цель</div><h2>'+esc(t.name)+'</h2><p class="note">Задание штаба</p><div class="after"><p>'+esc(t.mission.text_ru)+'</p><p class="note">'+esc(t.mission.hint_ru)+"</p>"+
   (t.mission.kind==="confirm"?(t.asking?'<p class="note">Ждём ответа цели…</p>':t.asks_left>0?"":'<p class="note">На сегодня вопросов этой цели больше нет.</p>'):"")+"</div>";
  if(t.mission.kind==="confirm"&&!t.asking&&t.asks_left>0)buttons+=btn("ask","Миссия выполнена",!0)
 }else{
  body='<div class="kicker">Ваша цель</div><h2>Пока без цели</h2><div class="after"><p>'+(!D.running?"Смена не идёт. Её запускает вожатый.":D.players<D.min_players?"Ждём агентов: нужно "+D.min_players+", вступило "+D.players+".":"Цель придёт с новым кругом — завтра в "+D.hours[0]+".")+"</p></div>"
 }
 if(who)buttons+=btn("who","Кто мой агент?",!1);
 buttons+=btn("rate","Рейтинг",!1)+btn("close","Закрыть кейс",!1);
 show("ДОСЬЕ ЦЕЛИ",body,buttons,statsFeed(y));
 aOn("ask",()=>ja("Запросить подтверждение?","Цель узнает, что вы её агент.","Запросить",()=>aSend("ask")));
 aOn("who",()=>{sub="guess";drawGuess()});aOn("rate",()=>{sub="rating";drawRating()});aOn("close",closeCase)
}
function drawGuess(){
 let y=D&&D.you;if(!y||!y.joined||!D.running)return fi();
 if(y.guess_used){
  show("ПЕРЕХВАТ",'<div class="kicker">Одна попытка за день</div><h2>Кто твой агент?</h2><div class="after"><p>Сегодня вы уже называли агента. Завтра — снова.</p></div>',btn("back","Назад",!1));
  return aOn("back",fi)
 }
 show("ПЕРЕХВАТ",'<div class="kicker">Одна попытка за день</div><h2>Кто твой агент?</h2><p class="note">Угадали — +'+D.points.reveal+' очка, агент теряет цель. Ошиблись — −'+D.points.wrong_guess+'.</p><div class="after">'+
  D.suspects.map((s,k)=>'<button class="choice"><span class="num">'+(k<9?"0":"")+(k+1)+'</span><span><b>'+esc(s.name)+"</b></span></button>").join("")+"</div>",btn("back","Назад",!1));
 aOn("back",fi);
 Us.querySelectorAll(".choice").forEach((b,k)=>b.onclick=()=>{if(hostBusy)return;hn();let s=D.suspects[k];ja("Агент «"+esc(s.name)+"»?","Назвать можно один раз в день.","Подтвердить",()=>aSend("guess",{suspect:s.account_id}))})
}
function drawDecision(){
 let n=D&&D.you&&D.you.news;
 if(!n||n.kind!=="guess")return fi();
 hn(n.right?"ok":"no");
 show("ЦЕНТР СВЯЗИ",'<div class="kicker">Перехват</div><h2>'+(n.right?"Агент раскрыт":"Мимо")+'</h2><div class="after"><p>'+esc(newsLine(n))+"</p></div>",btn("back","К досье",!0));
 aOn("back",fi)
}
function drawRating(){
 let r=(D&&D.rating)||[];
 show("РЕЙТИНГ АГЕНТОВ",'<div class="kicker">Смена '+(D?D.shift:"")+'</div><h2>Лучшие агенты</h2><div class="after">'+(r.length?r.slice(0,10).map((x,k)=>"<p><b>"+(k+1)+". "+esc(x.name)+"</b> — "+x.points+" очк. · миссий "+x.missions+"</p>").join(""):'<p class="note">Пока никто не вступил.</p>')+"</div>",btn("back","К досье",!0));
 aOn("back",fi)
}
function render(){
 if(!liveOn())return;
 if(sub==="guess")return drawGuess();
 if(sub==="rating")return drawRating();
 if(sub==="decision")return drawDecision();
 drawFile()
}
function fi(){sub="file";deferred=!1;drawFile()}
function applyView(d){
 if(!d)return;
 let key=JSON.stringify(d);if(key===seen)return;seen=key;
 let at=d.you&&d.you.news?d.you.news.at:"",fresh=lastNews&&at&&at!==lastNews;
 if(d.incoming&&(!D||!D.incoming))deferred=!1;
 D=d;lastNews=at||lastNews;
 let tiny=Pe("tiny");if(tiny)tiny.textContent=d.running?"СМЕНА "+d.shift+" // АГЕНТОВ "+d.players:"СМЕНА НЕ ИДЁТ // АГЕНТОВ "+d.players;
 if(fresh&&liveOn())hn(d.you.news.kind==="mission"||d.you.news.right?"ok":"no");
 if(liveOn()&&!Rs.open)render()
}
Rs.addEventListener("close",()=>{if(liveOn()&&D)render()});
Pe("help").onclick=()=>ja("Тайный агент","У каждого агента — тайная цель и безобидная миссия на день. Выполни её рядом с целью — очки и ★ засчитает сервер.</p><p>«Миссия выполнена» нажимай, когда цель уже рядом: она ответит, правда ли. Звёзды за миссии идут не больше двух раз в день.</p><p>Кто-то охотится и за тобой. Раз в день можно назвать своего агента: угадал — очки, ошибся — минус очко.","Понятно");
addEventListener("message",e=>{
 if(e.origin!==location.origin||!e.data||e.data.zhidao!=="agent")return;
 if(e.data.type==="view")applyView(e.data.data);
 if(e.data.type==="ack"){
  hostBusy=!1;
  if(e.data.message)return ja("Не получилось",esc(e.data.message),"Понятно");
  if(lastAct==="guess"&&liveOn()){sub="decision";return render()}
  if(liveOn())render()
 }
});
parent.postMessage({zhidao:"agent",type:"ready"},location.origin);
"""


def extract_html() -> str:
    sources = (OS / "desktop-0.js").read_text(encoding="utf-8")
    match = re.search(r'"agent":\s*"([^"]+)"', sources)
    assert match, "в desktop-0.js нет страницы agent"
    return base64.b64decode(match.group(1)).decode("utf-8")


def build() -> dict[str, str]:
    js = (OS / "agent-0.js").read_text(encoding="utf-8")
    for old, new in PATCHES:
        if js.count(old) != 1:
            raise SystemExit(f"Не нашёл ровно одно место для замены: {old[:60]!r} (нашёл {js.count(old)})")
        js = js.replace(old, new.replace("@@LIVE@@", LIVE))
    css = '@import "os-1.9/fonts19.css";\n' + (OS / "agent.css").read_text(encoding="utf-8").replace("url(font-", "url(os-1.9/font-")
    # Проект не допускает шрифт мельче 11px ни в одной таблице стилей (test_common_pass_ui).
    small = re.compile(r"(font(?:-size)?\s*:\s*(?:(?:normal|italic|bold|bolder|\d{3}|small-caps|[a-z]+)\s+){0,3})(\d+(?:\.\d+)?)px")
    css = small.sub(lambda m: m[0] if float(m[2]) >= 11 else m[1] + "11px", css)
    html = extract_html()
    marker = '<script src="agent-0.js"></script>'
    assert html.count(marker) == 1
    demo = '<div class="tiny">ДЕМО &nbsp; / &nbsp; 03 МИССИИ</div>'
    assert html.count(demo) == 1
    html = html.replace(demo, '<div class="tiny" id="tiny">ЖДЁМ СВЯЗЬ СО ШТАБОМ</div>')
    page = html[: html.index(marker)].replace('href="agent.css"', 'href="agent-station.css"') + \
        '<script src="agent-station.js"></script></body></html>\n'
    tag = lambda text: hashlib.sha1(text.encode("utf-8")).hexdigest()[:10]
    page = page.replace('href="agent-station.css"', f'href="agent-station.css?v={tag(css)}"') \
        .replace('src="agent-station.js"', f'src="agent-station.js?v={tag(js)}"')
    # Без этого тёмная тема телефона перекрашивает окно: золотые кнопки и бумага темнеют.
    page = page.replace('<meta charset="utf-8">', '<meta charset="utf-8"><meta name="color-scheme" content="only light">', 1)
    return {"agent-station.js": js, "agent-station.css": css, "agent-station.html": page}


def host_tag(files: dict[str, str]) -> str:
    return hashlib.sha1(files["agent-station.html"].encode("utf-8")).hexdigest()[:10]


def main() -> int:
    files = build()
    host = APP / "agent.js"
    host_text = host.read_text(encoding="utf-8")
    want = "agent-station.html?v=" + host_tag(files)
    if "--check" in sys.argv:
        stale = [] if want in host_text else ["agent.js"]
        stale += [n for n, t in files.items() if not (APP / n).exists() or (APP / n).read_text(encoding="utf-8") != t]
        if stale:
            print("Устарели:", ", ".join(stale))
            return 1
        print("Экран «Тайного агента» актуален")
        return 0
    tagged = re.sub(r"agent-station\.html\?v=[0-9a-f]*", want, host_text)
    if tagged != host_text:
        host.write_text(tagged, encoding="utf-8")
    for name, text in files.items():
        (APP / name).write_text(text, encoding="utf-8")
        print("записан", name, len(text))
    return 0


if __name__ == "__main__":
    sys.exit(main())
