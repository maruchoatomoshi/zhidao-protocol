"use strict";
(() => {
  const $=id=>document.getElementById(id);
  const put=(id,t)=>$(id).textContent=t;
  const scope=()=>"/api/v4/seasons/"+$("season").value+"/";
  const group=m=>m.squad||"Без отряда";
  const grade=m=>m.grade===null?"Без оценки":m.grade+" из 3"+(m.bonus?" + бонус":"");
  const signed=n=>n>0?"+"+n:String(n);
  const phases={active:"Активен",draft:"Черновик",paused:"На паузе",closed:"Завершён",archived:"Архив"};
  let data,student,filter="all",generation=0,historyId=0,pending=null,busy=false;
  function add(host,tag,text=""){
    const e=document.createElement(tag);
    e.textContent=text;
    host.append(e);
    return e;
  }
  async function api(path,body,key){
    const headers={Accept:"application/json"};
    if(body){
      const token=document.cookie.split(/; */).find(v=>v.startsWith("zhidao_v4_csrf="));
      headers["X-CSRF-Token"]=decodeURIComponent(token?.split("=")[1]||"");
      headers["X-Idempotency-Key"]=key;
      headers["Content-Type"]="application/json";
    }
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
    try{
      const response=await fetch(path,{headers,credentials:"same-origin",cache:"no-store",
        method:body?"POST":"GET",body:JSON.stringify(body),signal:controller.signal});
      const result=await response.json();
      if(!response.ok){
        const msg=response.status===401?"Войдите заново.":typeof result.detail==="string"?result.detail:"Запрос отклонён.";
        throw Object.assign(new Error(msg),{status:response.status});
      }
      return result;
    }finally{clearTimeout(timer);}
  }
  function showPeople(){
    const list=$("members"),search=$("query").value.trim().toLowerCase();
    list.replaceChildren();
    for(const m of data.members){
      if($("squad").value&&group(m)!==$("squad").value)continue;
      if(!(m.name+" №"+m.id).toLowerCase().includes(search))continue;
      if(filter==="unread"&&m.grade!==null||filter==="coupon"&&!m.coupons)continue;
      const button=add(list,"button"),left=add(button,"span"),right=add(button,"span");
      add(left,"b",m.name);
      add(left,"small",group(m)+" · № "+m.id+(m.role==="leader"?" · староста":""));
      add(right,"b",m.stars+" ★");
      add(right,"small",m.rep+" REP");
      if(m.coupons)add(right,"small","Купоны · "+m.coupons);
      button.onclick=()=>openCard(m);
    }
    put("size",list.childElementCount+" из "+data.members.length);
    if(!list.children.length)add(list,"p",data.members.length?"Нет совпадений.":"В поездке пока нет участников.");
    for(const b of $("tabs").children)b.setAttribute("aria-pressed",b.value===filter);
  }
  function draw(){
    const d=data, open=d.calls.filter(c=>!c.closed);
    put("stamp",d.today.split("-").reverse().join(".")+" · "+d.timezone+" · "+(phases[d.status]||d.status));
    put("attendance",d.calls.length?"Открыто "+open.length+" из "+d.calls.length:"Сегодня сборов нет");
    put("graded","Проверено "+d.members.filter(m=>m.grade!==null).length+" из "+d.members.length);
    $("calls").href="./rollcall.html?season="+d.season;
    $("diaries").href="./diaries.html?season="+d.season;
    $("stamps").href="./stamps.html?season="+d.season;
    $("reports").replaceChildren();
    for(const c of open){
      const link=add($("reports"),"a");
      link.dataset.tool="rollcall";
      link.href=$("calls").href+"&call="+c.id;
      add(link,"b",c.title+" ›");
      add(link,"small","На месте "+c.present+" · без отметки "+c.pending+" · отпущено "+c.excused);
      if(c.absent)add(link,"strong","Нет на месте · "+c.absent);
    }
    const squad=$("squad"), previous=squad.value;
    squad.replaceChildren(new Option("Все отряды",""));
    for(const g of new Set(d.members.map(group)))squad.add(new Option(g,g,false,g===previous));
    showPeople();
    $("desk").hidden=false;
  }
  async function load(){
    const id=++generation;
    $("desk").hidden=true;
    put("notice","Обновляю данные…");
    put("stamp","");
    try{
      const d=await api(scope()+"counselor");
      if(id!==generation)return;
      data=d;
      draw();
      put("notice",data.status==="active"?"":"Только просмотр. Награды доступны в активном сезоне.");
      return true;
    }catch(e){
      if(id===generation)put("notice",e.status?e.message:"Не удалось загрузить данные. Нажмите «Обновить».");
      return false;
    }
  }
  async function history(){
    const id=++historyId;
    put("history","Загрузка…");
    try{
      const page=await api(scope()+"economy/journal?account_id="+student.id);
      if(id!==historyId)return;
      put("history",page.items.length?"":"Операций пока нет.");
      for(const row of page.items.slice(0,6)){
        const box=add($("history"),"article");
        add(box,"b",signed(row.stars_delta)+" ★ · "+signed(row.rep_delta)+" REP");
        add(box,"div",row.reason||({"diary.rate":"Дневник","case.open":"Кейс","shop.buy":"Магазин"}[row.operation]||row.operation));
        add(box,"small",new Date(row.created_at).toLocaleString("ru-RU",{timeZone:data.timezone,dateStyle:"short",timeStyle:"short"})+
          (row.staff?" · "+row.staff:""));
      }
    }catch{if(id===historyId)put("history","История недоступна.");}
  }
  function draft(){
    const kind=$("kind").value, reason=$("why").value.trim(), id=student.id;
    const stars=Number($("stars").value), rep=Number($("rep").value), amount=Number($("amount").value);
    if(kind==="redeem")return {url:"economy/coupons/redeem",body:{account_id:id},
      text:"Погасить один купон +30 минут",valid:student.coupons>0};
    if(kind==="scans")return {url:"cases/admin/grants",body:{account_ids:[id],amount,reason},
      text:"Попытки · "+student.scans+" → "+(student.scans+amount),valid:amount>0&&amount<=data.caps.scans-student.scans&&reason.length>=3};
    return {url:"economy/grant",body:{account_id:id,stars_delta:stars,rep_delta:rep,reason},
      text:"Баланс · "+(student.stars+stars)+" ★ · "+(student.rep+rep)+" REP",
      valid:stars>=0&&rep>=0&&stars+rep>0&&reason.length>=3};
  }
  function preview(){
    const kind=$("kind").value;
    for(const [key,inputs] of [["points",["rep","stars"]],["scans",["amount"]],["reason",["why"]]]){
      const hide=key==="reason"?kind==="redeem":key!==kind;
      $(key).hidden=hide;
      for(const name of inputs)$(name).disabled=hide;
    }
    const d=draft();
    put("result",d.text);
    $("submit").disabled=!d.valid;
  }
  function edit(){
    pending=null;
    $("edit").hidden=true;
    $("fields").disabled=false;
    put("submit","Проверить");
    preview();
  }
  function openCard(m){
    student=m;
    put("meta",group(m)+" · № "+m.id);
    put("student",m.name);
    put("wallet",m.stars+" ★ · "+m.rep+" REP · попытки "+m.scans+" / "+data.caps.scans);
    put("grade","Дневник сегодня · "+grade(m)+"　Купоны · "+m.coupons);
    put("status","");
    $("grant").reset();
    $("grant").hidden=data.status!=="active";
    $("kind").options[1].disabled=m.scans>=data.caps.scans;
    $("kind").options[2].disabled=!m.coupons;
    $("amount").max=data.caps.scans-m.scans;
    $("stars").max=data.caps.stars;
    $("rep").max=data.caps.rep;
    edit();
    history();
    $("card").showModal();
    $("card").scrollTop=0;
  }
  $("grant").oninput=preview;
  $("grant").onsubmit=async e=>{
    e.preventDefault();
    if(busy||data.status!=="active")return;
    if(!pending){
      const d=draft();
      if(!d.valid)return;
      pending={...d,key:crypto.randomUUID()};
      $("fields").disabled=true;
      $("edit").hidden=false;
      put("result",[student.name+" № "+student.id,d.text,d.body.reason].filter(Boolean).join("\n"));
      put("submit","Подтвердить");
      return;
    }
    busy=$("close").disabled=$("edit").disabled=$("submit").disabled=true;
    put("status","Сохраняю…");
    try{
      const r=await api(scope()+pending.url,pending.body,pending.key);
      const note=student.name+" · "+(r.results?"Выдано попыток · "+r.results[0].granted:
        r.wallet?signed(r.stars_delta)+" ★ · "+signed(r.rep_delta)+" REP":"Купон погашен. Осталось "+r.quantity);
      pending=null;
      $("card").close();
      const ok=await load();
      put("notice",note+(ok?"":" Список не обновился. Нажмите «Обновить»."));
      $("notice").scrollIntoView({block:"center"});
    }catch(err){
      put("status",err.status&&err.status<500?err.message:"Ответ не получен. Повторите подтверждение с теми же данными.");
    }finally{busy=$("close").disabled=$("edit").disabled=$("submit").disabled=false;}
  };
  $("card").oncancel=e=>{if(busy)e.preventDefault();};
  $("edit").onclick=edit;
  $("close").onclick=()=>$("card").close();
  $("squad").onchange=$("query").oninput=showPeople;
  for(const b of $("tabs").children)b.onclick=()=>{filter=b.value;showPeople();};
  $("refresh").onclick=load;
  $("season").onchange=()=>{filter="all";$("query").value=$("squad").value="";load();};
  async function start(){
    const ctx=await api("/api/v4/cases/context"), options=ctx.seasons.filter(s=>s.can_manage);
    if(!options.length){put("notice","Панель доступна только организаторам поездки.");return;}
    const sid=new URLSearchParams(location.search).get("season");
    const current=options.find(s=>String(s.id)===sid)||options.find(s=>s.status==="active")||options[0];
    for(const s of options)$("season").add(new Option(s.name,s.id,false,s===current));
    $("picker").hidden=false;
    await load();
  }
  window.addEventListener("pageshow",e=>{if(e.persisted)location.reload();});
  start().catch(e=>put("notice",e.status?e.message:"Обновите страницу для повторного входа."));
})();
