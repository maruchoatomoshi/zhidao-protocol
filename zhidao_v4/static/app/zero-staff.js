"use strict";
(() => {
  const $=id=>document.getElementById(id);
  const params=new URLSearchParams(location.search);
  const faction={agent:"Агент",engineer:"Инженер",netrunner:"Нетраннер",liaison:"Связной",observer:"Наблюдатель"};
  let data,day;
  function add(host,tag,text="",css=""){
    const e=document.createElement(tag);
    e.textContent=text;
    if(css)e.className=css;
    host.append(e);
    return e;
  }
  function notice(text,problem=false){
    $("notice").textContent=text;
    $("notice").classList.toggle("problem",problem);
  }
  async function api(path){
    const response=await fetch(path,{headers:{Accept:"application/json"},credentials:"same-origin",cache:"no-store"});
    const result=await response.json().catch(()=>({}));
    if(!response.ok)throw Object.assign(new Error(typeof result.detail==="string"?result.detail:"Запрос отклонён."),{status:response.status});
    return result;
  }
  const dayText=d=>new Date(d+"T12:00:00Z").toLocaleDateString("ru-RU",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"});
  function draw(){
    const box=$("days");
    box.replaceChildren();
    for(const row of data.days){
      const b=add(box,"button",dayText(row.date));
      b.type="button";
      b.setAttribute("aria-pressed",String(row.date===day));
      b.onclick=()=>{day=row.date;draw();};
    }
    const active=box.querySelector("[aria-pressed=true]");
    if(active)box.scrollLeft=active.offsetLeft-box.offsetLeft-12;
    const row=data.days.find(r=>r.date===day);
    $("came").textContent=row.came;
    $("question").textContent=row.question;
    $("ask").textContent=row.ask;
  }
  async function marks(){
    const host=$("marks");
    host.replaceChildren(add(host,"p","Загружаю…"));
    try{
      const m=await api("/api/v4/zero/marks");
      host.replaceChildren();
      for(const g of m.groups){
        const card=add(host,"article");
        add(card,"b","Метка "+g.label+(g.lonely?" · пара не набралась":""),g.lonely?"lonely":"");
        for(const p of g.members){
          add(card,"span",p.name+" · "+(faction[p.faction]||p.faction)+" · часть "+p.part+" · цвет "+(p.colour==="red"?"красный":"синий")+
            " · ключ\u00a0"+(p.key?"✓":"—")+" · история\u00a0"+(p.story?"✓":"—")+" · сегодня\u00a0"+(p.today?"✓":"—"),"who");
        }
      }
      if(!m.groups.length)add(host,"p","Пока никто не открыл «Сигнал 00».");
      if(m.not_started.length)add(host,"p","Ещё не открыли «Сигнал 00» ("+m.not_started.length+"): "+m.not_started.join(", "));
      if(m.silent_today.length)add(host,"p","Сегодня ничего не отвечали ("+m.silent_today.length+"): "+m.silent_today.join(", "));
    }catch(e){
      host.replaceChildren(add(host,"p",e.status===403?"Метки доступны вожатым этого сезона.":e.status===404||e.status===409?"У сезона пока нет сюжета ZERO.":"Не удалось загрузить метки."));
    }
  }
  $("marksLoad").onclick=marks;
  $("refresh").onclick=()=>marks();
  if(params.get("from")==="architect"){$("back").href="/architect/";$("back").textContent="‹ Консоль";}
  (async()=>{
    try{
      data=await (await fetch("./zero-staff.json",{cache:"no-store"})).json();
      try{
        const seasons=await api("/api/v4/seasons");
        const items=(seasons.items||[]);
        $("season").replaceChildren(...items.map(s=>new Option(s.name,s.id)));
        const want=Number(params.get("season"));
        if(want&&items.some(s=>s.id===want))$("season").value=String(want);
        $("picker").hidden=!items.length;
      }catch(e){/* без входа памятка всё равно читается */}
      const today=new Date().toLocaleDateString("sv",{timeZone:"Asia/Shanghai"});
      day=data.days.some(r=>r.date===today)?today:data.days[0].date;
      notice("");
      $("desk").hidden=false;
      $("rules").replaceChildren(...data.rules.map(t=>{const li=document.createElement("li");li.textContent=t;return li;}));
      draw();
    }catch(e){notice("Не удалось загрузить памятку.",true);}
  })();
})();
