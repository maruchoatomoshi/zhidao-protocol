"use strict";
(()=>{
  const old=document.getElementById("ring");
  const style=document.createElement("link");
  style.rel="stylesheet";
  style.href="/app/inbox.css?v=1";
  document.head.append(style);
  const button=document.createElement("button"), dialog=document.createElement("dialog");
  button.type="button";
  button.id="noticeBell";
  button.hidden=true;
  if(old){
    button.className="glass";
    button.append(old.querySelector("img").cloneNode());
    old.before(button);
  }else{
    button.className="btn btn-secondary";
    document.querySelector('[data-screen="schedule"] .screen-intro')?.after(button);
  }
  dialog.id="noticeInbox";
  dialog.setAttribute("aria-label","Уведомления");
  dialog.innerHTML='<div><strong>Уведомления</strong><button type="button" aria-label="Закрыть">×</button></div>'+
    '<p role="status"></p><section></section><button type="button">Показать ещё</button>';
  document.body.append(dialog);
  const [close,more]=dialog.querySelectorAll("button"), list=dialog.querySelector("section"), note=dialog.querySelector("p");
  let owner, generation=0, cursor, unread=0;
  function badge(n){
    unread=n;
    button.dataset.unread=n>99?"99+":String(n);
    button.setAttribute("aria-label","Уведомления · непрочитанных "+n);
    if(!old)button.textContent=n?"Уведомления · "+n:"Уведомления";
  }
  function entry(row){
    const details=document.createElement("details");
    const title=document.createElement("summary"), body=document.createElement("p"), stamp=document.createElement("small");
    title.textContent=row.title;
    stamp.textContent=row.season+" · "+new Date(row.created_at).toLocaleString("ru-RU");
    body.textContent=row.body;
    details.dataset.fresh=String(!row.read_at);
    details.append(title,stamp,body);
    const id=generation;
    let saving=false;
    details.ontoggle=async()=>{
      if(!details.open||row.read_at||saving||generation!==id)return;
      saving=true;
      try{
        const cookie=document.cookie.split("; ").find(x=>x.startsWith("zhidao_v4_csrf="));
        const response=await fetch("/api/v4/notices/"+row.id+"/read",{method:"POST",
          headers:{"X-CSRF-Token":decodeURIComponent(cookie?.split("=")[1]||"")}});
        if(!response.ok)throw Error();
        if(id!==generation)return;
        details.dataset.fresh="false";
        row.read_at=true;
        badge(Math.max(0,unread-1));
      }catch{if(id===generation)note.textContent="Не удалось отметить прочитанным. Открой сообщение ещё раз.";}
      finally{saving=false;}
    };
    return details;
  }
  function campaign(row){
    const details=document.createElement("details"), title=document.createElement("summary"),
      stamp=document.createElement("small"), body=document.createElement("p");
    const kind={holiday:"Праздник",challenge:"Испытание",shop:"Магазин",double:"×2 звёзд из кейсов",
      sale:"Скидка "+row.percent+"%"+(row.single?(row.product?" · "+row.product:" на один товар"):" на всю витрину")}[row.kind];
    title.textContent=(row.live?"Сейчас":"Скоро")+" · "+kind+" · "+row.title;
    stamp.textContent=row.season+" · "+row.starts.replace("T"," ")+" — "+row.ends.replace("T"," ")+" · "+row.timezone;
    body.textContent=row.body;
    details.append(title,stamp,body);
    return details;
  }
  async function load(show=false,before=null){
    if(!owner)return;
    const id=generation;
    if(show){more.disabled=true;note.textContent="Загружаем…";}
    try{
      const path=show?(before?"?before="+before:""):"?count_only=true";
      const r=await fetch("/api/v4/notices"+path,{cache:"no-store"});
      if(id!==generation)return;
      if(r.status===401){mount(null);return;}
      if(!r.ok)throw Error();
      const data=await r.json();
      if(id!==generation)return;
      if(data.account_id!==owner){mount(null);return;}
      if(!show&&dialog.open)return;
      badge(data.unread);
      if(!show)return;
      if(!before)list.replaceChildren(...(data.campaigns||[]).map(campaign));
      list.append(...data.items.map(entry));
      note.textContent=list.childElementCount?"":"Новых объявлений пока нет.";
      cursor=data.next_before;
      more.hidden=!cursor;
    }catch{if(show&&id===generation)note.textContent="Нет связи. Закрой уведомления и открой снова.";}
    finally{if(id===generation)more.disabled=false;}
  }
  function mount(account){
    generation++;
    if(dialog.open)dialog.close();
    list.replaceChildren();
    owner=account;
    button.hidden=!owner;
    badge(0);
    if(owner)load();
  }
  close.onclick=()=>dialog.close();
  more.onclick=()=>load(true,cursor);
  button.onclick=e=>{
    e.stopPropagation();
    generation++;
    list.replaceChildren();
    more.hidden=true;
    dialog.showModal();
    load(true);
  };
  dialog.addEventListener("click",e=>e.stopPropagation());
  dialog.addEventListener("keydown",e=>e.stopPropagation());
  dialog.onclose=()=>{generation++;list.replaceChildren();load();};
  function refresh(){if(!document.hidden&&!dialog.open)load();}
  document.addEventListener("visibilitychange",refresh);
  setInterval(refresh,60000);
  if(old)window.mountInbox=mount;
  else{
    window.addEventListener("zhidao:auth",e=>mount(e.detail?.account?.id));
    mount(window.ZhidaoSession?.account?.id);
  }
})();
