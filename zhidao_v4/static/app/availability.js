"use strict";
(() => {
  const section = {games:"games",antivirus:"games",meet:"games",story:"games",shop:"shop",cases:"cases"};
  const tab = id => document.querySelector('[data-tab-group="rating"] [data-tab="'+id+'"]');
  let denied={}, serial=0;
  function reason(screen){
    if(screen==="rating")return denied.rating && denied.diary;
    return denied[section[screen]];
  }
  function guard(screen){
    const message=reason(screen);
    if(message){
      showScreen("schedule");
      showToast(message);
    }else if(screen==="rating"){
      if(denied.rating && !denied.diary && tab("season").classList.contains("active"))selectTab("rating","diary");
      if(denied.diary && !denied.rating && tab("diary").classList.contains("active"))selectTab("rating","season");
    }
  }
  function paint(blocked){
    const prior=denied;
    denied=blocked;
    for(const button of document.querySelectorAll("[data-target], [data-open-screen], [data-tab-group=rating] [data-tab]")){
      const message=button.dataset.tab ? denied[button.dataset.tab==="season"?"rating":"diary"] :
        reason(button.dataset.target||button.dataset.openScreen);
      if(message){
        button.dataset.closedReason=message;
        button.title=message;
      }else if(button.dataset.closedReason){
        delete button.dataset.closedReason;
        button.removeAttribute("title");
      }
    }
    const screen=document.documentElement.dataset.currentScreen;
    if(denied.rating||denied.diary)document.querySelector("#diaryBoard")?.replaceChildren();
    guard(screen);
    if(screen==="rating"&&prior.rating&&!denied.rating&&tab("diary").classList.contains("active"))selectTab("rating","diary");
  }
  async function refresh(){
    const id=++serial;
    if(window.ZhidaoSession?.mode!=="authenticated")return paint({});
    try{
      const response=await fetch("/api/v4/availability",{credentials:"same-origin",cache:"no-store"});
      if(!response.ok)return;
      const data=await response.json();
      if(id===serial)paint(data.denied);
    }catch{ /* The API checks every protected operation even when the preview is stale. */ }
  }
  document.addEventListener("click",event=>{
    const button=event.target.closest("[data-closed-reason]");
    if(!button)return;
    event.preventDefault();
    event.stopImmediatePropagation();
    showToast(button.dataset.closedReason);
    refresh();
  },true);
  window.addEventListener("zhidao:auth",refresh);
  window.addEventListener("zhidao:screen",e=>guard(e.detail));
  window.addEventListener("zhidao:tab",e=>{
    if(e.detail.dataset.tabPanel.startsWith("rating:")&&!reason("rating"))guard("rating");
  });
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});
  setInterval(()=>{if(!document.hidden)refresh();},30000);
  refresh();
})();
