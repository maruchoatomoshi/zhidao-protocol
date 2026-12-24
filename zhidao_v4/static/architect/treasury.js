"use strict";
const treasury = (() => {
  const el=name=>byId("eco"+name);
  const panel=byId("treasury"), person=el("Person"), form=el("Form"), rows=el("Rows");
  let generation=0, request=0, data, url, cursor, busy=false, retry=null;
  const member=()=>data?.members.find(m=>m.id===Number(person.value));
  const balance=(stars,rep)=>stars+" ★ · "+rep+" REP";
  const signed=n=>n>0?"+"+n:String(n);
  const change=r=>balance(signed(r.stars_delta),signed(r.rep_delta));
  function add(parent,tag,text){
    const node=document.createElement(tag);
    node.textContent=text;
    parent.append(node);
    return node;
  }
  function clear(){
    generation++;
    request++;
    data=null;
    retry=null;
    panel.open=false;
    form.reset();
    person.replaceChildren();
    rows.replaceChildren();
    el("Manual").checked=false;
    el("Data").hidden=true;
    for(const key of ["Title","Total","Balance","After","Note","Info","Metrics"])el(key).textContent="";
  }
  function display(page){
    const clock=new Intl.DateTimeFormat("ru-RU",{timeZone:data.timezone,dateStyle:"short",timeStyle:"short"});
    for(const r of page.items){
      const entry=add(rows,"article","");
      add(entry,"small",clock.format(new Date(r.created_at))+" · № "+r.id);
      add(entry,"b",r.display_name+" #"+r.account_id);
      const delta=add(entry,"strong",change(r));
      delta.classList.toggle("debit",r.stars_delta<0||r.rep_delta<0);
      add(entry,"div",r.reason||({"case.open":"Открытие капсулы","shop.buy":"Покупка","diary.rate":"Дневник","quiz.reward":"Квиз о Хайнане","gift.code":"Подарочный код"}[r.operation]||r.operation));
      if(r.staff)add(entry,"small","Организатор · "+r.staff);
      add(entry,"small","После операции · "+balance(r.stars_after,r.rep_after));
    }
    cursor=page.next;
    el("More").hidden=!cursor;
    el("Info").textContent=rows.childElementCount?"Время поездки · "+data.timezone:"Операций пока нет.";
  }
  async function history(more=false){
    const id=++request;
    const params=new URLSearchParams({manual:el("Manual").checked});
    if(person.value)params.set("account_id",person.value);
    if(more)params.set("before",cursor);
    else rows.replaceChildren();
    el("More").hidden=true;
    el("Info").textContent="Загружаю…";
    try{
      const page=await api(url+"/journal?"+params);
      if(id===request)display(page);
    }catch(e){
      if(id===request)el("Info").textContent="Не удалось загрузить историю. Нажмите «Обновить».";
    }
  }
  function draft(){
    const sign=Number(el("Kind").value);
    return {account_id:Number(person.value),stars_delta:sign*Number(el("Stars").value),
      rep_delta:sign*Number(el("Rep").value),reason:el("Why").value.trim()};
  }
  function preview(){
    const m=member(), d=draft();
    const debit=el("Kind").value==="-1";
    el("Fields").disabled=busy||!data?.active||!m?.eligible;
    el("Balance").textContent=m?"Сейчас · "+balance(m.stars,m.rep):"Выберите получателя для изменения баланса";
    el("Apply").textContent=busy?"Сохраняю…":debit?"Списать":"Начислить";
    el("After").classList.toggle("debit",debit);
    const stars=(m?.stars||0)+d.stars_delta, rep=(m?.rep||0)+d.rep_delta;
    el("After").textContent=m?"Ожидается · "+balance(Math.max(0,stars),Math.max(0,rep))+
      (stars<0||rep<0?" · списание ограничено остатком":""):"";
    el("Apply").disabled=!m||d.reason.length<3||!(d.stars_delta||d.rep_delta)||
      (debit&&!(m.stars&&d.stars_delta||m.rep&&d.rep_delta));
  }
  async function load(keep=false){
    const id=++generation, s=state.selectedSeason;
    request++;
    const selected=keep?person.value:"";
    if(!keep)el("Manual").checked=false;
    data=null;
    form.reset();
    el("Data").hidden=true;
    el("Total").textContent="";
    el("Note").textContent="";
    el("Title").textContent=s?.name||"Выберите сезон";
    if(!panel.open||!s)return;
    url="/api/v4/seasons/"+s.id+"/economy";
    el("Note").textContent="Загружаю балансы…";
    try{
      const [page,stats]=await Promise.all([api(url+"/journal"),api(url+"/overview")]);
      if(id!==generation)return;
      data=page;
      el("Note").textContent=!page.active?"Изменения доступны только в активном сезоне.":
        !page.members.length?"Добавьте участников в сезон.":"За одну операцию до "+page.caps.stars+" ★ и "+page.caps.rep+" REP.";
      el("Total").textContent=stats.members+" чел. · "+stats.stars_total+" ★";
      el("Metrics").replaceChildren();
      for(const [label,n] of [["На счетах",stats.stars_total],["Начислено",stats.earned],["Списано",stats.spent]]){
        add(add(el("Metrics"),"span",label),"b",n+" ★");
      }
      el("Stars").max=page.caps.stars;
      el("Rep").max=page.caps.rep;
      person.replaceChildren(new Option("Все участники",""));
      for(const m of page.members)person.add(new Option(m.display_name+" #"+m.id+(m.eligible?"":" · просмотр"),m.id));
      if(page.members.some(m=>String(m.id)===selected))person.value=selected;
      rows.replaceChildren();
      if(person.value||el("Manual").checked)history();
      else display(page);
      preview();
      el("Data").hidden=false;
    }catch(e){
      if(id===generation)el("Note").textContent="Не удалось загрузить экономику. Нажмите «Обновить».";
    }
  }
  form.oninput=preview;
  person.onchange=()=>{
    for(const k of ["Stars","Rep","Why","Kind"])el(k).value=k==="Why"?"":k==="Kind"?"1":"0";
    preview();
    history();
  };
  form.onsubmit=async event=>{
    event.preventDefault();
    if(busy||el("Fields").disabled||el("Apply").disabled)return;
    const body=draft(), id=generation, key=JSON.stringify([url,body]);
    if(!confirm([el("Title").textContent,person.selectedOptions[0].textContent,change(body),
      el("After").textContent,body.reason,"Подтвердить операцию?"].join("\n")))return;
    if(retry?.key!==key)retry={key,token:crypto.randomUUID()};
    busy=person.disabled=el("Sync").disabled=true;
    preview();
    try{
      const r=await api(url+"/grant",{method:"POST",body,idempotencyKey:retry.token});
      retry=null;
      if(id!==generation)return;
      showToast("Операция № "+r.operation_id+" · "+change(r));
      await load(true);
    }catch(e){
      if(id===generation)el("Note").textContent=e.status&&e.status<500?e.message:
        "Нет подтверждения. Проверьте историю или повторите без изменения полей.";
    }finally{
      busy=person.disabled=el("Sync").disabled=false;
      if(data)preview();
    }
  };
  panel.ontoggle=()=>{if(panel.open)load();};
  el("Sync").onclick=()=>load(true);
  el("Manual").onchange=()=>history();
  el("More").onclick=()=>history(true);
  return {load,clear};
})();
