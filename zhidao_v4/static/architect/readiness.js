"use strict";
const readiness = (() => {
  const el = key => byId("ready"+key);
  let generation = 0;
  function summary(text) {
    el("Summary").textContent = el("Brief").textContent = text;
  }
  function clear() {
    generation++;
    summary("");
    el("Jump").hidden = true;
    el("Name").textContent = el("Status").textContent = "";
    for(const key of ["Stats","Issues","Groups"]) el(key).replaceChildren();
    el("Reload").disabled = true;
  }
  function add(parent,tag,text) {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  }
  function go(target) {
    if(target==="accounts") return switchView("accounts");
    const node=byId(target);
    for(let fold=node.closest("details");fold;fold=fold.parentElement.closest("details"))fold.open=true;
    node.scrollIntoView({block:"center"});
    if(target==="tripSelect")node.focus();
    if(target==="tripDays")node.querySelector("button,input")?.focus({preventScroll:true});
  }
  function render(d) {
    const blocks=d.issues.filter(i=>i.level==="block").length;
    const reviews=d.issues.filter(i=>i.level==="review").length;
    const hints=d.issues.length-blocks-reviews;
    const states={active:"Поездка идёт",closed:"Поездка завершена",archived:"Архив",paused:"На паузе",draft:"Черновик"};
    const label=blocks?"Мешает запуску · "+blocks:reviews?"Нужно проверить · "+reviews:
      hints?"Есть подсказки · "+hints:"Замечаний нет";
    summary(label);
    el("Name").textContent=d.name+" · "+states[d.phase];
    el("Status").textContent="Проверено в "+new Date().toLocaleTimeString("ru-RU")+
      ". Замечания по составу, расписанию и MAX не блокируют запуск.";
    const stats=el("Stats");
    for(const [name,value] of [["Дней",d.days||"—"],["Участников",d.participants],
        ["В отрядах",d.assigned],["С привязкой MAX",d.linked]]) {
      const tile=add(stats,"div","");
      add(tile,"strong",value);
      add(tile,"span",name);
    }
    const actions={seasonForm:"Настроить даты",accounts:"Аккаунты и MAX",tripDays:"Календарь",tripSelect:"Сезоны"};
    const labels={block:"Мешает запуску",review:"Проверить",info:"Подсказка"};
    for(const level of Object.keys(labels)){
      for(const issue of d.issues.filter(i=>i.level===level)){
        const box=add(el("Issues"),"article","");
        box.dataset.level=level;
        add(box,"small",labels[level]);
        add(box,"strong",issue.title+" · "+issue.details.length);
        const list=add(box,"ul","");
        for(const text of issue.details)add(list,"li",text);
        const button=add(box,"button",actions[issue.target]);
        button.type="button";button.className="ghost-button";
        button.onclick=()=>go(issue.target);
      }
    }
    if(d.groups.length)add(el("Groups"),"h3","Отряды");
    for(const g of d.groups)add(el("Groups"),"p",g.name+" · участников "+g.members+" · вожатых "+g.counselors);
  }
  async function load() {
    clear();
    const season=state.selectedSeason, id=generation;
    if(!season){summary("Выберите сезон");return;}
    el("Jump").hidden=false;
    summary("Проверяем…");
    try {
      const result=await api("/api/v4/admin/readiness/"+season.id);
      if(id===generation)render(result);
    } catch(error) {
      if(id!==generation)return;
      if(error.status===401){resetState();showLogin();return;}
      summary("Не удалось проверить");
      el("Status").textContent=friendlyError(error,"Повторите проверку.");
    } finally {
      if(id===generation)el("Reload").disabled=false;
    }
  }
  el("Reload").onclick=load;
  el("Jump").onclick=()=>{
    switchView("season");
    el("Panel").open=true;
    el("Panel").scrollIntoView({block:"start"});
  };
  return {load,clear};
})();
