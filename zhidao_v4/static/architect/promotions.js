"use strict";
const promotionCenter=(()=>{
  const el=k=>byId("pm"+k), panel=byId("promoPanel"), form=el("Form"), fields=el("Fields");
  const status=el("Status"), kind=el("Kind"), item=el("Item"), rate=el("Percent");
  let generation=0, sid, data, at, saving=false;
  const stamp=s=>s.slice(0,10).split("-").reverse().join(".")+" "+s.slice(11);
  const local=(minutes=0)=>new Date(Date.parse(data.now+":00Z")+
    (Math.floor((Date.now()-at)/60000)+minutes)*60000).toISOString().slice(0,16);
  const url=()=>"/api/v4/admin/promotions/"+sid;
  function clear(){
    generation++;
    sid=null;data=null;saving=false;
    form.reset();fields.disabled=true;
    el("Reload").disabled=false;
    item.replaceChildren();el("Events").replaceChildren();
    status.textContent=el("Preview").textContent=el("Season").textContent="";
  }
  function draft(){
    const sale=kind.value==="sale";
    return {kind:kind.value,title:el("Title").value.trim(),text:el("Text").value.trim(),
      start:el("Start").value,end:el("End").value,percent:sale?Number(rate.value):0,item:sale?item.value:""};
  }
  function effect(e){
    if(e.kind==="holiday")return "Праздничное объявление в расписании";
    if(e.kind==="double")return "Звёздные призы из капсул ×2. Шансы и остальные награды сохраняются.";
    const product=data.items.find(p=>p.code===e.item);
    return "−"+e.percent+"% · "+(e.product||product?.name||"вся витрина")+
      (e.item?" · только когда товар на витрине":"");
  }
  function preview(){
    el("Rate").hidden=el("Offer").hidden=rate.disabled=kind.value!=="sale";
    if(!data)return;
    const e=draft(), product=data.items.find(p=>p.code===e.item);
    let text=effect(e);
    if(product)text+="\n"+product.price+" ★ → "+Math.max(1,Math.floor(product.price*(100-e.percent)/100))+" ★";
    el("Preview").textContent=text;
  }
  function hour(){
    el("Start").value=local();el("End").value=local(60);preview();
  }
  function render(){
    const editable=["active","draft"].includes(data.status);
    fields.disabled=!editable||saving;
    const list=el("Events");
    list.textContent=data.events.length?"":"Событий пока нет.";
    function add(parent,tag,text){
      const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;
    }
    const now=local();
    const sorted=[...data.events].sort((a,b)=>Number(a.end<=now)-Number(b.end<=now));
    for(const e of sorted){
      const box=add(list,"article",""), ended=e.end<=now, live=!ended&&e.start<=now&&data.status==="active";
      box.dataset.live=String(live);
      const phase=ended?"Завершено":live?"Сейчас":data.status==="active"?"Запланировано":"Сезон не активен";
      add(box,"small",phase+" · "+stamp(e.start)+" — "+stamp(e.end));
      add(box,"strong",e.title);
      add(box,"span",effect(e));
      if(e.text)add(box,"span",e.text);
      if(editable&&!ended){
        const b=add(box,"button",live?"Завершить сейчас":"Отменить событие");
        b.type="button";b.className="ghost-button";b.disabled=saving;
        b.onclick=()=>{if(confirm("Остановить событие «"+e.title+"»? Прошлые начисления и покупки сохранятся."))save({cancel:e.id});};
      }
    }
  }
  async function load(message=""){
    if(!sid||saving)return;
    const id=++generation;
    status.textContent="Загружаем события…";fields.disabled=true;el("Events").replaceChildren();
    try{
      const result=await api(url());
      if(id!==generation)return;
      data=result;at=Date.now();
      el("Season").textContent=state.selectedSeason.name+" · "+data.zone;
      item.replaceChildren(new Option("Вся витрина",""),...data.items.map(p=>new Option(p.group+" · "+p.name,p.code)));
      form.reset();hour();render();
      status.textContent=message||(data.status==="draft"?"Акции начнут действовать только в активном сезоне.":
        data.status==="active"?"Время поездки на момент проверки · "+stamp(data.now):"Сезон закрыт.");
    }catch(e){if(id===generation)status.textContent=friendlyError(e,"Не удалось загрузить события.");}
  }
  async function save(change){
    if(saving||!data)return;
    const id=generation;
    saving=true;el("Reload").disabled=true;render();
    try{
      await api(url(),{method:"POST",body:{revision:data.revision,...change}});
      if(id!==generation)return;
      saving=false;el("Reload").disabled=false;
      await load(change.cancel?"Событие остановлено.":"Событие сохранено.");
    }catch(e){
      if(id!==generation)return;
      saving=false;el("Reload").disabled=false;render();
      status.textContent=e.status===422?"Проверьте поля события.":friendlyError(e,"Обновите список событий.");
    }
  }
  form.oninput=form.onchange=preview;
  form.onsubmit=e=>{
    e.preventDefault();
    const event=draft();
    if(!event.title||event.end<=event.start||event.end<=local()){
      status.textContent="Проверьте название и время окончания.";return;
    }
    if(confirm([event.title,stamp(event.start)+" — "+stamp(event.end),data.zone,effect(event),"Сохранить для всего сезона?"].join("\n")))save({event});
  };
  el("Hour").onclick=hour;
  el("Reload").onclick=()=>load();
  panel.ontoggle=()=>{if(panel.open)load();};
  function change(){
    const next=state.selectedSeason?.id;
    if(next!==sid)clear();
    sid=next;
    if(panel.open)load();
  }
  return {change,clear};
})();
