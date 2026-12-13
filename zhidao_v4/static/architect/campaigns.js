"use strict";
const campaignPanel=(()=>{
  const el=id=>byId("cp"+id), form=el("Form"), fields=el("Fields"), list=el("List");
  const note=el("Note"), refresh=el("Sync");
  const kinds={holiday:"Праздник",challenge:"Испытание",shop:"Магазин"};
  let generation=0, url, key;
  function clear(){
    generation++;
    url=null;
    key=null;
    form.reset();
    fields.disabled=refresh.disabled=true;
    note.textContent=el("Zone").textContent="";
    list.replaceChildren();
  }
  function display(data){
    el("Zone").textContent=state.selectedSeason.name+" · "+data.timezone+" · "+data.now.replace("T"," ")+
      (data.status==="active"?"":" · Участники увидят события только в активном сезоне");
    const writable=["active","draft"].includes(data.status);
    fields.disabled=!writable;
    for(const input of form.querySelectorAll("input[type=datetime-local]")){
      input.min=data.starts_on?data.starts_on+"T00:00":"";
      input.max=data.ends_on?data.ends_on+"T23:59":"";
    }
    list.replaceChildren();
    if(!data.items.length)list.textContent="Пока нет событий.";
    for(const item of data.items){
      const ended=item.ends<=data.now;
      const phase=item.state==="cancelled"?"Отменено":ended?"Завершено":item.state==="draft"?"Черновик":
        data.status!=="active"?"Скрыто до запуска сезона":item.starts>data.now?"Скоро":"Сейчас";
      const entry=document.createElement("article"), head=document.createElement("strong"),
        time=document.createElement("small"), body=document.createElement("p");
      head.textContent=phase+" · "+kinds[item.kind]+" · "+item.title;
      time.textContent=item.starts.replace("T"," ")+" — "+item.ends.replace("T"," ");
      body.textContent=item.body;
      entry.append(head,time,body);
      function action(label,op){
        const button=document.createElement("button");
        button.className="ghost-button";
        button.type="button";
        button.textContent=label;
        button.onclick=()=>{
          if(confirm(label+" «"+item.title+"»?"))sync({method:"POST"},"/"+item.id+"/"+op);
        };
        entry.append(button);
      }
      if(writable&&item.state!=="cancelled"&&!ended){
        if(item.state==="draft")action("Опубликовать","publish");
        action("Отменить","cancel");
      }
      if(writable){
        const copy=document.createElement("button");
        copy.className="ghost-button";
        copy.textContent="Взять за основу";
        copy.type="button";
        copy.onclick=()=>{
          for(const k of ["kind","title","body","starts","ends"])form.elements.namedItem(k).value=item[k];
          key=null;
          form.elements.namedItem("title").focus();
        };
        entry.append(copy);
      }
      list.append(entry);
    }
  }
  async function sync(options,suffix=""){
    if(!url)return;
    const id=++generation;
    fields.disabled=refresh.disabled=list.inert=true;
    note.textContent="Обновляем…";
    try{
      if(options){
        await api(url+suffix,options);
        if(id!==generation)return;
        if(!suffix){form.reset();key=null;}
      }
      const result=await api(url);
      if(id!==generation)return;
      display(result);
      note.textContent=options?(suffix?"Статус обновлён.":"Черновик сохранён. Проверь текст перед публикацией."):"";
    }catch(error){
      if(id!==generation)return;
      list.replaceChildren();
      note.textContent=error.status&&error.status<500&&!error.message.includes("object Object")?
        error.message+" · Обнови список.":"Не удалось получить подтверждение. Обнови список.";
    }finally{
      if(id===generation)refresh.disabled=list.inert=false;
    }
  }
  form.oninput=()=>{key=null;};
  form.onsubmit=e=>{
    e.preventDefault();
    if(fields.disabled)return;
    key??=crypto.randomUUID();
    sync({method:"POST",body:Object.fromEntries(new FormData(form)),idempotencyKey:key});
  };
  refresh.onclick=()=>sync();
  return {clear,load(){
    clear();
    if(!state.selectedSeason)return;
    url="/api/v4/admin/campaigns/"+state.selectedSeason.id;
    return sync();
  }};
})();
