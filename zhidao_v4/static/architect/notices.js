"use strict";
const noticePanel=(()=>{
  const el=id=>byId("nt"+id), form=el("Form"), fields=el("Fields"), note=el("Note");
  const to=el("To"), max=el("Max"), preview=el("Preview"), send=el("Send"), history=el("History");
  let generation=0, url, pending, serial=0;
  function invalidate(){
    preview.hidden=true;
    pending=null;
    note.textContent="";
  }
  function clear(){
    generation++;
    invalidate();
    form.reset();
    fields.disabled=true;
    send.disabled=false;
    to.replaceChildren();
    history.replaceChildren();
    el("Channel").textContent=el("Season").textContent="";
  }
  function showHistory(rows){
    history.replaceChildren();
    if(!rows.length)history.textContent="Публикаций пока нет.";
    for(const row of rows){
      const entry=document.createElement("details");
      const title=document.createElement("summary"), text=document.createElement("p"), stats=document.createElement("small");
      title.textContent=row.title+" · "+new Date(row.created_at).toLocaleString("ru-RU");
      text.textContent=row.body;
      stats.textContent=row.audience+" · прочитано в приложении "+row.opened+" из "+row.total;
      if(row.via_max)stats.textContent+=" · принято MAX "+row.sent+" · в очереди "+row.queued+
        " · без привязки "+row.unlinked+" · пропущено "+row.skipped+" · ошибок "+row.failed+" · без подтверждения "+row.uncertain;
      entry.append(title,text,stats);
      if(row.queued){
        const resume=document.createElement("button");
        resume.type="button";
        resume.className="ghost-button";
        resume.textContent="Продолжить очередь MAX";
        resume.onclick=async()=>{
          if(!confirm("Продолжить отправку ожидающих сообщений в MAX?"))return;
          const id=generation;
          resume.disabled=true;
          try{
            await api(url+"/"+row.id+"/resume",{method:"POST"});
            if(id===generation)note.textContent="Очередь запущена. Обнови историю через несколько секунд.";
          }catch(error){if(id===generation)note.textContent=friendlyError(error,"Не удалось продолжить рассылку");}
          finally{resume.disabled=false;}
        };
        entry.append(resume);
      }
      history.append(entry);
    }
  }
  async function sync(initial=false){
    const id=generation, request=++serial;
    if(!state.selectedSeason)return;
    try{
      const data=await api(url);
      if(id!==generation||request!==serial)return;
      showHistory(data.history);
      if(!initial&&to.options.length)return;
      to.add(new Option("Выбери получателей",""));
      to.add(new Option("Весь активный состав · "+data.people.length,"all"));
      for(const g of data.groups)to.add(new Option("Группа · "+g.name,"group:"+g.id));
      for(const p of data.people)to.add(new Option(p.name+" · #"+p.id+(p.linked?" · MAX":""),"person:"+p.id));
      max.disabled=!data.max_ready;
      el("Channel").textContent=data.max_ready?"Без привязки MAX объявление придёт только в приложение.":"MAX не настроен на сервере. Доступно приложение.";
      fields.disabled=!data.active||!data.people.length;
      if(fields.disabled)note.textContent=data.active?"В сезоне нет активных участников.":"Для публикации нужен активный сезон.";
    }catch(error){if(id===generation)note.textContent=friendlyError(error,"Не удалось загрузить уведомления");}
  }
  function load(){
    clear();
    if(!state.selectedSeason)return;
    url="/api/v4/admin/notices/"+state.selectedSeason.id;
    el("Season").textContent=state.selectedSeason.name;
    return sync(true);
  }
  el("Sync").onclick=()=>sync();
  form.oninput=invalidate;
  form.onsubmit=async event=>{
    event.preventDefault();
    if(fields.disabled)return;
    invalidate();
    const id=generation,[target,key]=to.value.split(":");
    const body={title:el("Title").value.trim(),body:el("Body").value.trim(),target,target_id:key?Number(key):null,via_max:max.checked};
    if(!body.title||!body.body){note.textContent="Заполни заголовок и текст.";return;}
    fields.disabled=true;
    try{
      const result=await api(url+"/preview",{method:"POST",body});
      if(id!==generation)return;
      pending={body:{...body,preview:result.preview},idempotencyKey:crypto.randomUUID()};
      el("Audience").textContent=state.selectedSeason.name+" · "+result.audience+" · в приложении "+result.count+
        (body.via_max?" · копий в MAX "+result.linked+" · только в приложении "+(result.count-result.linked):" · без MAX");
      el("Heading").textContent=body.title;
      el("Copy").textContent=body.body;
      send.textContent=body.via_max?"Опубликовать и отправить в MAX":"Опубликовать в приложении";
      preview.hidden=false;
    }catch(error){if(id===generation)note.textContent=friendlyError(error,"Не удалось проверить получателей");}
    finally{if(id===generation)fields.disabled=false;}
  };
  send.onclick=async()=>{
    if(!pending||send.disabled||fields.disabled)return;
    const id=generation;
    fields.disabled=send.disabled=true;
    try{
      const result=await api(url+"/publish",{method:"POST",...pending});
      if(id!==generation)return;
      const via=pending.body.via_max;
      form.reset();
      invalidate();
      note.textContent="Опубликовано · №"+result.id+(via?". Проверь статус MAX в истории.":"");
      await sync();
      if(via)setTimeout(()=>{if(id===generation)sync();},5000);
    }catch(error){
      if(id!==generation)return;
      if(error.status===409)invalidate();
      note.textContent=error.status?friendlyError(error,"Не удалось опубликовать"):
        "Ответ не получен. Проверь историю или повтори той же кнопкой.";
    }finally{if(id===generation)fields.disabled=send.disabled=false;}
  };
  return {load,clear};
})();
