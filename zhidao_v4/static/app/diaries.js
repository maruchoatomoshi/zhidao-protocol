"use strict";
(() => {
  const $=id=>document.getElementById(id);
  const put=(id,value)=>$(id).textContent=value;
  const add=(parent,tag,text)=>{
    const node=document.createElement(tag);
    node.textContent=text;
    parent.append(node);
    return node;
  };
  const signed=n=>n>0?"+"+n:String(n);
  const format=(stars,rep)=>signed(stars)+" ★ · "+signed(rep)+" REP";
  const label=m=>m.stars+" из 3"+(m.bonus?" + бонус":"");
  const path=()=>"/api/v4/seasons/"+$("season").value+"/diary/";
  let rules, sheet, selected, score, retry, busy=false, version=0, filter="all";

  async function api(url,body,key){
    const headers={Accept:"application/json"};
    if(body){
      const token=document.cookie.split(/; */).find(v=>v.startsWith("zhidao_v4_csrf="));
      headers["X-CSRF-Token"]=decodeURIComponent(token?.split("=")[1]||"");
      headers["X-Idempotency-Key"]=key;
      headers["Content-Type"]="application/json";
    }
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),15000);
    try{
      const response=await fetch(url,{headers,method:body?"POST":"GET",body:JSON.stringify(body),
        credentials:"same-origin",cache:"no-store",signal:controller.signal});
      const data=await response.json();
      if(!response.ok){
        const msg=response.status===401?"Войдите через приложение.":typeof data.detail==="string"?data.detail:"Запрос отклонён.";
        throw Object.assign(new Error(msg),{status:response.status});
      }
      return data;
    }finally{clearTimeout(timer);}
  }
  function reward(n,bonus){
    return [rules.stars[n]+(bonus?rules.stars_bonus:0),rules.rep[n]+(bonus?rules.rep_bonus:0)];
  }
  function draw(){
    if(!sheet)return;
    const group=$("group").value, term=$("search").value.trim().toLowerCase();
    const members=sheet.members.filter(m=>!group||group===(m.group||"Без группы"));
    const rated=members.filter(m=>m.revision>0).length;
    put("count","Проверено "+rated+" из "+members.length);
    put("left","Осталось "+(members.length-rated));
    $("bar").max=members.length||1;
    $("bar").value=rated;
    const list=$("list");
    list.replaceChildren();
    for(const m of members){
      if(filter!=="all"&&Boolean(m.revision)!==(filter==="done"))continue;
      if(!(m.display_name+" #"+m.account_id).toLowerCase().includes(term))continue;
      const row=add(list,"article","");
      const info=add(row,"div","");
      add(info,"b",m.display_name);
      add(info,"small",(m.group||"Без группы")+" · № "+m.account_id);
      if(m.revision){
        add(info,"strong",label(m)+" · "+format(...reward(m.stars,m.bonus)));
        add(info,"small",m.rated_by+" · "+new Date(m.rated_at).toLocaleTimeString("ru-RU",
          {timeZone:sheet.timezone,hour:"2-digit",minute:"2-digit"}));
      }else add(info,"small","Не проверено");
      if(sheet.season_status==="active"){
        const b=add(row,"button",m.revision?"Изменить":"Оценить");
        b.classList.toggle("primary",!m.revision);
        b.onclick=()=>openReview(m);
      }
    }
    if(!list.children.length)add(list,"p",!members.length?"Нет активных участников.":
      filter==="todo"&&rated===members.length?"Все дневники проверены.":"Нет совпадений.");
  }
  async function load(date="",message=""){
    const id=++version;
    sheet=null;
    $("progress").hidden=$("roster").hidden=true;
    $("day").disabled=$("prev").disabled=$("next").disabled=true;
    $("day").value=date;
    put("zone","");
    put("notice","Загружаю список…");
    try{
      const result=await api(path()+"day"+(date?"?date="+encodeURIComponent(date):""));
      if(id!==version)return;
      sheet=result;
      const day=$("day");
      day.disabled=false;
      day.value=sheet.entry_date;
      day.min=sheet.earliest||"";
      day.max=sheet.latest;
      $("prev").disabled=day.value===day.min;
      $("next").disabled=day.value>=day.max;
      put("zone",sheet.timezone==="Asia/Shanghai"?"Время китайское":"Время поездки · "+sheet.timezone);
      put("notice",message||(sheet.season_status==="active"?"":"Сезон не активен. Доступен только просмотр."));
      put("attempt",rules.scan_for_three_stars?"Первая тройка за день даёт попытку капсулы при запасе меньше "+sheet.scan_cap+". Повторная тройка её не добавляет.":"");
      const group=$("group"), current=group.value;
      group.replaceChildren(new Option("Все группы",""));
      for(const name of new Set(sheet.members.map(m=>m.group||"Без группы")))group.add(new Option(name,name,false,name===current));
      $("progress").hidden=$("roster").hidden=false;
      draw();
    }catch(e){
      if(id===version)put("notice",e.status?e.message:"Не удалось загрузить список. Обновите страницу.");
    }
  }
  function preview(){
    const bonus=$("bonus").checked;
    for(const b of $("marks").children)b.setAttribute("aria-pressed",Number(b.value)===score);
    $("save").disabled=score===null||Boolean(selected.revision&&selected.stars===score&&selected.bonus===bonus);
    put("scan","");
    if(score===null){put("preview","Выберите оценку");return;}
    const now=reward(score,bonus), was=reward(selected.stars,selected.bonus);
    put("preview","За день · "+format(...now));
    if(selected.revision)add($("preview"),"div","Изменение · "+format(now[0]-was[0],now[1]-was[1]));
    if(score===3&&rules.scan_for_three_stars)put("scan",selected.scan_granted?"Попытка за этот день уже учтена.":
      "Ещё одна попытка капсулы, если запас меньше "+sheet.scan_cap+".");
    if(now[0]<was[0])add($("scan"),"div","Списание звёзд ограничено остатком.");
  }
  function openReview(m){
    selected=m;
    score=m.revision?m.stars:null;
    put("info",sheet.entry_date.split("-").reverse().join(".")+" · "+(m.group||"Без группы")+" · № "+m.account_id);
    put("name",m.display_name);
    put("previous",m.revision?"Было · "+label(m)+" · "+m.rated_by:"Дневник ещё не проверен");
    $("bonus").checked=m.bonus;
    put("error","");
    preview();
    $("modal").showModal();
  }
  $("form").onsubmit=async e=>{
    e.preventDefault();
    if(busy||$("save").disabled)return;
    const date=sheet.entry_date, m=selected;
    const body={account_id:m.account_id,entry_date:date,stars:score,bonus:$("bonus").checked,expected_revision:m.revision};
    const payload=path()+JSON.stringify(body);
    if(retry?.payload!==payload)retry={payload,key:crypto.randomUUID()};
    busy=$("fields").disabled=$("cancel").disabled=$("save").disabled=true;
    put("error","");
    try{
      const r=await api(path()+"ratings",body,retry.key);
      retry=null;
      $("modal").close();
      let msg=m.display_name+" · "+(r.changed?format(r.stars_delta,r.rep_delta):"Без изменений");
      if(r.scans_delta)msg+=" · +1 попытка капсулы";
      if(r.stars_clamped)msg+=" · списано в пределах остатка";
      await load(date,msg);
    }catch(err){
      if([401,403,409].includes(err.status)){
        $("modal").close();
        await load(date,err.message);
      }else put("error",err.status&&err.status<500?err.message:"Нет подтверждения. Повторите сохранение или обновите список.");
    }finally{
      busy=$("fields").disabled=$("cancel").disabled=false;
      if($("modal").open)preview();
    }
  };
  $("modal").oncancel=e=>{if(busy)e.preventDefault();};
  $("cancel").onclick=()=>$("modal").close();
  $("bonus").onchange=preview;
  $("group").onchange=$("search").oninput=draw;
  $("season").onchange=()=>{$("group").value=$("search").value="";load();};
  $("day").onchange=()=>load($("day").value);
  $("refresh").onclick=()=>load(sheet?.entry_date);
  for(const [name,n] of [["prev",-1],["next",1]])$(name).onclick=()=>load(new Date($("day").valueAsNumber+n*86400000).toISOString().slice(0,10));
  for(const b of $("tabs").children)b.onclick=()=>{
    filter=b.dataset.filter;
    for(const tab of $("tabs").children)tab.setAttribute("aria-pressed",tab===b);
    draw();
  };
  async function start(){
    const context=await api("/api/v4/cases/context");
    const seasons=context.seasons.filter(s=>s.can_manage);
    if(!seasons.length){put("notice","Проверка доступна только организаторам поездки.");return;}
    rules=await api("/api/v4/diary/rules");
    const requested=new URLSearchParams(location.search).get("season");
    const s=seasons.find(x=>String(x.id)===requested)||seasons.find(x=>x.status==="active")||seasons[0];
    for(const item of seasons)$("season").add(new Option(item.name,item.id,false,item.id===s.id));
    for(let i=0;i<=3;i++){
      const b=add($("marks"),"button",i);
      b.type="button";
      b.value=i;
      b.onclick=()=>{score=i;preview();};
      add(add($("scale"),"div",i+" из 3"),"strong",format(...reward(i,false)));
    }
    const extra=format(rules.stars_bonus,rules.rep_bonus);
    add(add($("scale"),"div","Бонус"),"strong",extra);
    put("extra","Бонус · "+extra);
    $("controls").hidden=false;
    await load();
  }
  window.addEventListener("pageshow",e=>{if(e.persisted)location.reload();});
  start().catch(e=>put("notice",e.status?e.message:"Нет связи. Обновите страницу."));
})();
