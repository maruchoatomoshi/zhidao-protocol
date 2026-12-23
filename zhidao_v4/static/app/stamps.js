"use strict";
(() => {
  const $=id=>document.getElementById(id);
  const put=(id,t)=>$(id).textContent=t;
  const codes={
    arrival:["Прилёт","Участник прилетел в Китай."],
    talk:["Разговор","Сам поговорил по-китайски с местным жителем."],
    visit:["Экскурсия","Побывал на достопримечательности с группой."],
    buy:["Покупка","Сам сделал покупку на китайском."],
  };
  const params=new URLSearchParams(location.search);
  const url=()=>"/api/v4/seasons/"+$("season").value+"/event-stamps";
  let data,code="arrival";
  function add(host,tag,text="",cls=""){
    const e=document.createElement(tag);
    e.textContent=text;
    if(cls)e.className=cls;
    host.append(e);
    return e;
  }
  function notice(text,problem=false){
    put("notice",text);
    $("notice").classList.toggle("problem",problem);
  }
  async function api(path,body){
    const headers={Accept:"application/json"};
    if(body){
      const token=document.cookie.split(/; */).find(v=>v.startsWith("zhidao_v4_csrf="));
      headers["X-CSRF-Token"]=decodeURIComponent(token?.split("=")[1]||"");
      headers["Content-Type"]="application/json";
    }
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),15000);
    try{
      const response=await fetch(path,{headers,method:body?"PUT":"GET",body:body&&JSON.stringify(body),
        credentials:"same-origin",cache:"no-store",signal:ctl.signal});
      const result=await response.json();
      if(!response.ok){
        const msg=response.status===401?"Войдите через приложение.":typeof result.detail==="string"?result.detail:"Проверьте данные.";
        throw Object.assign(new Error(msg),{status:response.status});
      }
      return result;
    }finally{clearTimeout(timer);}
  }
  // Опасное действие — со второго нажатия.
  function confirmTap(button,question,action){
    button.onclick=()=>{
      if(button.dataset.sure){action();return;}
      const text=button.textContent;
      button.dataset.sure="1";
      button.textContent=question;
      setTimeout(()=>{if(button.isConnected){delete button.dataset.sure;button.textContent=text;}},4000);
    };
  }
  async function mark(ids,on){
    $("panel").disabled=true;
    try{
      await api(url(),{code,account_ids:ids,on});
      await load();
      notice(on?"Печать поставлена.":"Печать убрана.");
    }catch(e){
      if(e.status===409)await load();
      notice(e.status?e.message:"Нет подтверждения. Обновите список перед повтором.",true);
    }finally{$("panel").disabled=false;}
  }
  function draw(){
    for(const b of $("codes").children)b.setAttribute("aria-pressed",b.value===code);
    put("about",codes[code][1]+(data.active?"":" Сезон не активен: только просмотр."));
    const group=$("group").value,term=$("search").value.trim().toLowerCase();
    const shown=data.people.filter(p=>(!group||(p.group||"Без отряда")===group)&&p.name.toLowerCase().includes(term));
    const waiting=shown.filter(p=>!p.stamps[code]);
    put("count","Есть печать: "+(shown.length-waiting.length)+" из "+shown.length);
    const all=$("all");
    delete all.dataset.sure;
    all.hidden=!data.active||waiting.length<2;
    all.textContent="Поставить всем в списке · "+waiting.length;
    confirmTap(all,"Точно? "+codes[code][0]+" · "+waiting.length,()=>mark(waiting.map(p=>p.account_id),true));
    const list=$("list");
    list.replaceChildren();
    for(const p of shown){
      const row=add(list,"article"),who=add(row,"div");
      add(who,"b",p.name);
      add(who,"small",(p.group||"Без отряда")+(p.stamps[code]?" · печать от "+p.stamps[code].split("-").reverse().join("."):""));
      if(!data.active)continue;
      const b=add(row,"button",p.stamps[code]?"✓ Убрать":"Поставить",p.stamps[code]?"":"primary");
      b.type="button";
      b.setAttribute("aria-label",b.textContent+" · "+p.name);
      if(p.stamps[code])confirmTap(b,"Точно убрать?",()=>mark([p.account_id],false));
      else b.onclick=()=>mark([p.account_id],true);
    }
    if(!shown.length)add(list,"p",data.people.length?"Нет совпадений.":"В поездке пока нет участников.");
  }
  async function load(){
    try{
      data=await api(url()+"/staff");
      const group=$("group"),previous=group.value;
      group.replaceChildren(new Option("Все отряды",""));
      for(const g of new Set(data.people.map(p=>p.group||"Без отряда")))group.add(new Option(g,g,false,g===previous));
      draw();
      $("panel").hidden=false;
      notice("");
    }catch(e){
      $("panel").hidden=false;
      $("list").replaceChildren();
      $("all").hidden=true;
      put("count","");
      notice(e.status?e.message:"Не удалось загрузить список. Обновите страницу.",true);
    }
  }
  for(const [key,[title]] of Object.entries(codes)){
    const b=add($("codes"),"button",title);
    b.type="button";
    b.value=key;
    b.onclick=()=>{code=key;if(data)draw();};
  }
  $("search").oninput=$("group").onchange=()=>{if(data)draw();};
  $("refresh").onclick=load;
  $("season").onchange=()=>{$("group").value=$("search").value="";load();};
  async function start(){
    const context=await api("/api/v4/cases/context");
    const choices=context.seasons.filter(s=>s.can_manage);
    if(!choices.length){notice("Печати ставят только организаторы поездки.");return;}
    const current=choices.find(s=>String(s.id)===params.get("season"))||choices.find(s=>s.status==="active")||choices[0];
    for(const s of choices)$("season").add(new Option(s.name,s.id,false,s===current));
    await load();
  }
  start().catch(e=>notice(e.status?e.message:"Не удалось открыть список. Обновите страницу.",true));
})();
