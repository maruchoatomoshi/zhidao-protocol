"use strict";
const tripAnalytics = (() => {
  const panel=byId("analyticsPanel"), report=byId("anReport"), status=byId("anStatus");
  const from=byId("anFrom"), to=byId("anTo");
  let generation=0, sid=null;
  function clear(){
    generation++;
    sid=null;
    from.value=to.value=status.textContent="";
    report.replaceChildren();
  }
  function add(parent,tag,text=""){
    const node=document.createElement(tag);
    node.textContent=text;
    parent.append(node);
    return node;
  }
  function signed(n){return (n>0?"+":"")+n.toLocaleString("ru-RU",{maximumFractionDigits:1});}
  function table(title,headers,rows,empty){
    add(report,"h3",title);
    if(!rows.length){add(report,"p",empty);return;}
    const scroller=add(report,"div");
    scroller.className="anScroll";
    scroller.tabIndex=0;
    const grid=add(scroller,"table");
    grid.setAttribute("aria-label",title);
    const head=add(add(grid,"thead"),"tr");
    for(const text of headers)add(head,"th",text).scope="col";
    const body=add(grid,"tbody");
    for(const row of rows){
      const tr=add(body,"tr");
      row.forEach((v,i)=>{
        const cell=add(tr,"td",Array.isArray(v)?v[0]:v);
        if(Array.isArray(v)){
          const meter=add(cell,"progress");
          meter.max=Math.max(1,v[2]);
          meter.value=v[1];
          meter.setAttribute("aria-label",headers[i]);
        }else if(headers[i].includes("REP")){
          cell.className=String(v).startsWith("-")?"anLoss":"anGain";
        }
      });
    }
  }
  function render(d){
    const tiles=add(report,"div");
    tiles.className="anTiles";
    for(const [label,value] of [["Активные",d.active+" / "+d.size],["Изменение REP",signed(d.rep)],
      ["Открыто капсул",d.cases],["Покупателей",d.buyers],["Покупок",d.purchases],["Потрачено",d.spent+" ★"]]){
      const tile=add(tiles,"div");
      add(tile,"strong",value);add(tile,"span",label);
    }
    add(report,"small","Активность учитывает участие в играх, открытие капсул и покупки. Каждый участник считается один раз за период. Организаторы исключены.");
    table("По дням",["Дата","Активные","Δ REP","Капсулы"],
      d.days.map(r=>[r.day.split("-").reverse().join("."),[r.active,r.active,d.size],signed(r.rep),r.cases]),"Нет данных за период.");
    table("Отряды",["Отряд","Активные","Доля","Δ REP","Δ REP на чел.","Расход ★"],
      d.groups.map(g=>[g.name,g.active+" / "+g.size,[Math.round(100*g.active/g.size)+"%",g.active,g.size],
        signed(g.rep),signed(g.rep/g.size),g.spent]),"В сезоне ещё нет участников.");
    add(report,"small","Распределение по текущему составу отрядов. Изменение REP включает начисления и списания по журналу.");
    table("Популярность игр",["Игра","Игроки","Дней участия"],
      d.games.map(g=>[g.name,[g.players,g.players,d.size],g.days]),"Участий пока нет.");
    add(report,"small","Учитываем вход в игру, для захвата кампуса — игровое действие. Дни участия суммируются по игрокам. До установки аналитики история может быть неполной.");
    table("Магазин",["Товар","Покупки","Потрачено ★"],
      d.products.map(p=>[p.name,[p.count,p.count,d.products[0].count],p.spent]),"Покупок за период нет.");
  }
  async function load(){
    const id=++generation;
    report.replaceChildren();
    if(!sid){status.textContent="Выберите сезон.";return;}
    if(from.value&&to.value&&from.value>to.value){status.textContent="Начало периода позже окончания.";return;}
    const params=new URLSearchParams();
    if(from.value)params.set("start",from.value);
    if(to.value)params.set("end",to.value);
    const range=params.size?(from.value||"Начало")+" — "+(to.value||"Конец"):"Весь сезон";
    status.textContent="Собираем отчёт…";
    try{
      const data=await api("/api/v4/admin/analytics/"+sid+"?"+params);
      if(id!==generation)return;
      status.textContent=[data.name,range,data.timezone].join(" · ");
      render(data);
    }catch(error){
      if(id!==generation)return;
      if(error.status===401){resetState();showLogin();return;}
      status.textContent=friendlyError(error,"Не удалось получить отчёт.");
    }
  }
  function change(){
    const next=state.selectedSeason?.id;
    if(next!==sid)clear();
    sid=next;
    if(panel.open)load();
  }
  panel.ontoggle=()=>{if(panel.open)load();};
  byId("anForm").onsubmit=e=>{e.preventDefault();load();};
  byId("anAll").onclick=()=>{from.value=to.value="";load();};
  return {change,clear};
})();
