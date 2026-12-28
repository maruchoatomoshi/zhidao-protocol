"use strict";
(() => {
  const $=id=>document.getElementById(id);
  const put=(id,t)=>$(id).textContent=t;
  const labels={pending:"Без отметки",present:"На месте",absent:"Нет на месте",excused:"Отпущен"};
  const award={granted:" +1 попытка капсулы",full:" Запас полон",inactive:" Вне активного состава"};
  const params=new URLSearchParams(location.search);
  const url=()=>"/api/v4/seasons/"+$("season").value+"/rollcalls";
  const date=d=>d.split("-").reverse().join(".");
  const clock=t=>new Date(t).toLocaleTimeString("ru-RU",{timeZone:data.timezone,hour:"2-digit",minute:"2-digit"});
  let data,call,mode,filter="all",retry,order,opened=new Set();
  if(params.get("from")==="architect"){
    $("back").href="/architect/";
    put("back","‹ Консоль");
  }
  function notice(text,problem=false){
    put("notice",text);
    $("notice").classList.toggle("problem",problem);
  }
  function add(host,tag,text,css=""){
    const e=document.createElement(tag);
    e.textContent=text;
    e.className=css;
    host.append(e);
    return e;
  }
  function button(host,text,selected,fn,css=""){
    const b=add(host,"button",text,css);
    b.type="button";
    b.setAttribute("aria-pressed",selected);
    b.onclick=fn;
    return b;
  }
  async function api(path,body,key){
    const headers={Accept:"application/json"};
    if(body){
      const token=document.cookie.split(/; */).find(v=>v.startsWith("zhidao_v4_csrf="));
      headers["X-CSRF-Token"]=decodeURIComponent(token?.split("=")[1]||"");
      headers["X-Idempotency-Key"]=key;
      headers["Content-Type"]="application/json";
    }
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),15000);
    try{
      const response=await fetch(path,{headers,method:body?"POST":"GET",body:JSON.stringify(body),
        credentials:"same-origin",cache:"no-store",signal:ctl.signal});
      const result=await response.json();
      if(!response.ok){
        const msg=response.status===401?"Войдите через приложение.":typeof result.detail==="string"?result.detail:"Проверьте данные.";
        throw Object.assign(new Error(msg),{status:response.status});
      }
      return result;
    }finally{clearTimeout(timer);}
  }
  function totals(members){
    const n={pending:0,absent:0,present:0,excused:0};
    for(const m of members)n[m.status]++;
    return n;
  }
  function draw(){
    const group=$("group").value,term=$("search").value.trim().toLowerCase();
    const members=Object.entries(call.members).filter(([,m])=>!group||group===(m.group||"Без группы"))
      .sort((a,b)=>a[1].name.localeCompare(b[1].name,"ru"));
    const n=totals(members.map(([,m])=>m)),all=totals(Object.values(call.members));
    put("count",(group?"Группа":"Всего")+" · "+(members.length-n.pending)+" из "+members.length);
    put("left","Осталось "+n.pending);
    $("bar").max=members.length||1;
    $("bar").value=members.length-n.pending;
    $("tags").replaceChildren();
    for(const [k,text] of Object.entries({all:"Все",...labels})){
      button($("tags"),text+" · "+(k==="all"?members.length:n[k]),k===filter,()=>{filter=k;draw();},k);
    }
    const list=$("list"),editable=data.active&&!call.closed;
    const rooms=call.rooms||{},settled=Object.keys(rooms).length>0;
    // Утром и вечером вожатый идёт по коридору, на внеплановом сборе дети стоят вперемешку.
    const byRoom=settled&&(order||(call.kind==="extra"?"name":"room"))==="room";
    $("view").replaceChildren();
    if(settled)for(const [k,text] of [["room","По комнатам"],["name","По алфавиту"]]){
      button($("view"),text,byRoom===(k==="room"),()=>{order=k;draw();});
    }
    const matches=([id,m])=>(m.name+" №"+id+(rooms[id]?" комната "+rooms[id]:"")).toLowerCase().includes(term);
    list.replaceChildren();
    function person(host,[id,m]){
      const row=add(host,"article","");
      add(row,"b",m.name);
      add(row,"small",(m.group||"Без группы")+(byRoom||!rooms[id]?"":" · комната "+rooms[id])+" · № "+id);
      if(!byRoom||m.status!=="pending")add(row,"strong",labels[m.status]+(m.by?" · "+m.by+" · "+clock(m.at):""),m.status);
      if(call.awards?.[id])add(row,"small",award[call.awards[id]]);
      if(editable){
        const controls=add(row,"div","","options");
        for(const k of ["present","absent","excused","pending"]){
          if(byRoom&&k==="pending"&&m.status===k)continue;
          const b=button(controls,byRoom&&k==="absent"?"Нет":byRoom&&k==="pending"?"Снять":labels[k],k===m.status,()=>send("mark",{
            account_id:Number(id),status:k,revision:m.revision
          }),k);
          b.disabled=k===m.status;
          b.setAttribute("aria-label",m.name+" · "+labels[k]);
        }
      }
    }
    const seen=members.filter(one=>(filter==="all"||one[1].status===filter)&&matches(one));
    if(!byRoom)for(const one of seen)person(list,one);
    else{
      const known=[...new Set(seen.map(([id])=>rooms[id]||""))]
        .sort((a,b)=>!a-!b||a.localeCompare(b,"ru",{numeric:true}));
      for(const room of known){
        const here=members.filter(([id])=>(rooms[id]||"")===room);
        const left=here.filter(([,m])=>m.status==="pending").map(([id])=>Number(id));
        const missing=here.filter(([,m])=>m.status==="absent").length;
        const box=add(list,"section","","room"+(missing?" missing":left.length?"":" done")), head=add(box,"div","","roomHead");
        const name=add(head,"h3",room?"Комната "+room:"Без комнаты");
        add(name,"small",missing?"нет на месте · "+missing:left.length?"отмечено "+(here.length-left.length)+" из "+here.length:"все отмечены ✓",missing?"absent":"");
        // Кнопка не отмечает тех, кого сейчас скрыл поиск или фильтр.
        if(editable&&left.length&&left.every(id=>seen.some(one=>Number(one[0])===id)))button(head,left.length===here.length?"Все на месте":"Остальные на месте",false,()=>send("present",{account_ids:left},true),"primary")
          .setAttribute("aria-label",(room?"Комната "+room:"Без комнаты")+": на месте · "+left.length);
        // Проверенная комната сворачивается в строку имён, чтобы дойти до следующей без прокрутки.
        const folded=!left.length&&!missing&&filter==="all"&&!term&&!opened.has(room);
        if(folded){
          add(box,"p",here.map(([,m])=>m.name+(m.status==="excused"?" (отпущен)":"")).join(", "));
          if(editable)button(head,"Изменить",false,()=>{opened.add(room);draw();});
        }else for(const one of seen)if((rooms[one[0]]||"")===room)person(box,one);
      }
    }
    // Всем без отметки из того, что сейчас на экране; «нет на месте» и «отпущен» не трогаются.
    const waiting=members.filter(([id,m])=>m.status==="pending"&&(filter==="all"||filter==="pending")&&
      matches([id,m])).map(([id])=>Number(id));
    const every=$("all");
    delete every.dataset.sure;
    every.hidden=!editable||waiting.length<2;
    every.textContent="Все на месте · "+waiting.length;
    every.onclick=()=>{
      if(every.dataset.sure){send("present",{account_ids:waiting});return;}
      every.dataset.sure="1";
      every.textContent="Точно? На месте · "+waiting.length;
      setTimeout(()=>{if(every.dataset.sure){delete every.dataset.sure;every.textContent="Все на месте · "+waiting.length;}},4000);
    };
    if(!list.children.length)add(list,"p","Нет участников по выбранному фильтру.");
    $("finish").hidden=!editable;
    $("finish").disabled=!!all.pending;
    put("foot",call.closed?"Завершил(а) "+call.closed_by+" · "+clock(call.closed_at):
      !editable?"Сезон не активен. Только просмотр.":all.pending?"Без отметки по всей поездке · "+all.pending:
      "Все участники отмечены. Завершение действует для всех групп.");
  }
  function show(id){
    const before=call?.id;
    call=data.calls.find(c=>c.id===id)||data.calls.at(-1);
    if(call?.id!==before)opened.clear();
    $("calls").replaceChildren();
    for(const c of data.calls){
      button($("calls"),c.title+(c.closed?" ✓":" · "+clock(c.at)),c===call,()=>{
        filter="all";$("search").value="";show(c.id);
      });
    }
    $("sheet").hidden=$("progress").hidden=!call;
    put("empty",call?"":data.can_start?"За этот день перекличек пока нет.":"За этот день нет перекличек. Начать можно в даты активной поездки.");
    if(!call)return;
    put("title",call.title);
    put("meta",(call.closed?"Завершена":"Открыта")+" · "+date(data.day)+" · "+clock(call.at)+" · "+call.by);
    const group=$("group"),prev=group.value;
    group.replaceChildren(new Option("Все группы",""));
    for(const g of new Set(Object.values(call.members).map(m=>m.group||"Без группы")))group.add(new Option(g,g,false,g===prev));
    draw();
  }
  async function load(day="",id=null){
    $("panel").disabled=true;
    try{
      data=await api(url()+(day?"?day="+encodeURIComponent(day):""));
      $("date").replaceChildren();
      for(const d of new Set([data.today,...data.dates])){
        $("date").add(new Option((d===data.today?"Сегодня · ":"")+date(d),d,false,d===data.day));
      }
      put("zone",data.timezone==="Asia/Shanghai"?"Время китайское":"Время поездки · "+data.timezone);
      $("new").disabled=!data.can_start;
      show(id);
      $("panel").hidden=false;
      notice("");
      return true;
    }catch(e){
      $("progress").hidden=$("sheet").hidden=$("new").disabled=true;
      $("calls").replaceChildren();
      put("empty","");
      notice(e.status?e.message:"Не удалось загрузить список. Обновите страницу.",true);
      return false;
    }finally{$("panel").disabled=false;}
  }
  // quiet: комната сама станет зелёной, а строка наверху сдвинула бы список под пальцем.
  async function send(action,body,quiet){
    if($("panel").disabled)return;
    $("panel").disabled=true;
    const path=url()+(action==="start"?"":"/"+data.day+"/"+call.id+"/"+action);
    const payload=JSON.stringify([path,body]);
    try{
      if(retry?.payload!==payload)retry={payload,key:crypto.randomUUID()};
      const r=await api(path,body,retry.key);
      retry=null;
      if(action==="start"||action==="close"){filter="all";$("search").value="";$("group").value="";}
      if(await load(r.day,r.id)){
        if(action==="present"&&!quiet)notice("Отмечено на месте · "+r.marked);
        if(action==="close"){
          const granted=Object.values(call.awards).filter(x=>x==="granted").length;
          notice("Перекличка завершена. Выдано попыток · "+granted);
        }
      }
    }catch(e){
      if(e.status===409||e.status===403||e.status===401)await load(data.day,call?.id);
      notice(e.status&&e.status<500?e.message:"Нет подтверждения. Обновите список перед повтором.",true);
      $("notice").scrollIntoView({block:"center"});
    }finally{$("panel").disabled=false;}
  }
  function describe(){
    const extra=$("kind").value==="extra";
    $("reason").hidden=$("reason").disabled=!extra;
    $("reason").required=extra;
    put("description","В список войдут все активные участники поездки. "+
      (extra?"Внеплановый сбор без наград.":"После завершения каждый отмеченный на месте получит одну попытку капсулы при запасе меньше семи."));
  }
  $("new").onclick=()=>{
    mode="start";
    put("modalTitle","Новая перекличка");
    put("confirm","Начать");
    $("creation").hidden=false;
    for(const o of $("kind").options)o.disabled=o.value!=="extra"&&data.calls.some(c=>c.kind===o.value);
    // После 14:00 по времени поездки сначала предлагаем «Вечер».
    const hour=Number(new Intl.DateTimeFormat("en-GB",{hour:"2-digit",hourCycle:"h23",timeZone:data.timezone}).format(new Date()));
    const free=Array.from($("kind").options).filter(o=>!o.disabled);
    $("kind").value=(hour>=14&&free.find(o=>o.value==="evening")||free[0]).value;
    $("reason").value="";
    describe();
    $("modal").showModal();
  };
  $("finish").onclick=()=>{
    mode="close";
    $("creation").hidden=$("reason").disabled=true;
    put("modalTitle","Завершить для всех групп?");
    put("confirm","Завершить");
    const n=totals(Object.values(call.members));
    const missing=Object.entries(call.members).filter(([,m])=>m.status==="absent")
      .map(([id,m])=>m.name+" · "+(m.group||"Без группы")+(call.rooms?.[id]?" · комната "+call.rooms[id]:""));
    put("description",[call.title+" · "+date(data.day),"На месте "+n.present+" · отпущено "+n.excused+" · отсутствуют "+n.absent,
      ...missing,call.kind==="extra"?"Без наград.":"Присутствующим начислится попытка капсулы, если запас не полон.",
      "После завершения отметки изменить нельзя."].join("\n"));
    $("modal").showModal();
  };
  $("form").onsubmit=e=>{
    e.preventDefault();
    $("modal").close();
    send(mode,mode==="start"?{kind:$("kind").value,title:$("reason").value.trim(),day:data.day}:{revision:call.revision});
  };
  $("kind").onchange=describe;
  $("cancel").onclick=()=>$("modal").close();
  $("search").oninput=$("group").onchange=draw;
  $("refresh").onclick=()=>load($("date").value,call?.id);
  $("date").onchange=()=>{filter="all";$("search").value="";load($("date").value);};
  $("season").onchange=()=>{filter="all";$("group").value=$("search").value="";load();};
  window.addEventListener("pageshow",e=>{if(e.persisted)location.reload();});
  async function start(){
    const context=await api("/api/v4/cases/context");
    const choices=context.seasons.filter(s=>s.can_manage);
    if(!choices.length){notice("Переклички доступны только организаторам поездки.");return;}
    const current=choices.find(s=>String(s.id)===params.get("season"))||choices.find(s=>s.status==="active")||choices[0];
    for(const s of choices)$("season").add(new Option(s.name,s.id,false,s===current));
    await load("",Number(params.get("call")));
  }
  start().catch(e=>notice(e.status?e.message:"Не удалось открыть список. Обновите страницу.",true));
})();
