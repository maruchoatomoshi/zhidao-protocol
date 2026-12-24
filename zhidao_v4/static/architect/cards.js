"use strict";
const participantCards=(()=>{
  const panel=byId("cardsPanel"), el=k=>byId("pc"+k);
  const query=el("Query"), group=el("Group"), list=el("List"), card=el("Card"), status=el("Status");
  let sid=null, people=[], selected=null, generation=0, request=0;
  function add(parent,tag,text=""){
    const node=document.createElement(tag);
    node.textContent=text;
    parent.append(node);
    return node;
  }
  function button(parent,text,click){
    const node=add(parent,"button",text);
    node.type="button";node.onclick=click;
    return node;
  }
  function forget(){
    request++;
    selected=null;
    card.replaceChildren();
  }
  function clear(){
    generation++;
    forget();
    people=[];sid=null;
    query.value=el("Season").textContent=status.textContent="";
    list.replaceChildren();group.replaceChildren();el("Medals").replaceChildren();
  }
  function error(e,node){
    if(e.status===401){resetState();showLogin();return;}
    node.textContent=friendlyError(e,"Не удалось получить данные. Обновите список.");
  }
  const date=d=>d?d.split("-").reverse().join("."):"—";
  const delta=r=>[[r.stars,"★"],[r.rep,"REP"],[r.scans,"попыт."]]
    .filter(([n])=>n).map(([n,label])=>(n>0?"+":"")+n+" "+label).join(" · ")||"Баланс без изменений";
  function entry(parent,name,info,stamp){
    const row=add(parent,"article");
    add(row,"strong",name);
    if(info)add(row,"span",info);
    if(stamp)add(row,"small",stamp);
  }
  function draw(d){
    card.replaceChildren();
    const p=d.person,w=d.wallet,head=add(card,"header");
    add(head,"small",p.group+" · аккаунт #"+p.account_id);
    add(head,"h3",p.display_name);
    add(head,"span",p.rank+" место · "+w.rep+" REP · "+w.stars+" ★ · попыток "+w.scans);
    if(d.titles.length)add(head,"strong","🏆 "+d.titles.join(" · "));
    const tabs=add(card,"div"), body=add(card,"div");
    tabs.className="pcTabs";body.className="pcHistory";
    const choices=[
      ["Дневник",d.ratings,()=>{
        const sum=d.ratings.reduce((n,r)=>n+r.stars,0);
        add(body,"p","Сумма оценок "+sum+" ★ · бонусов "+d.ratings.filter(r=>r.bonus).length);
        for(const r of d.ratings)entry(body,date(r.entry_date),r.stars+" / 3 ★"+(r.bonus?" · бонус":""),
          r.revision>1?"Оценка изменялась":"");
        if(d.revisions.length){
          const log=add(body,"details");
          add(log,"summary","История оценок и начислений");
          for(const r of d.revisions)entry(log,date(r.day)+" · "+r.grade+" / 3"+(r.bonus?" + бонус":""),delta(r),r.time);
        }
      }],
      ["Медали",d.medals.items.filter(m=>m.earned),()=>{
        add(body,"p","Получено "+d.medals.earned+" из "+d.medals.total);
        for(const m of d.medals.items)entry(body,m.symbol+" · "+m.title+(m.secret?" · секретная":""),
          m.hint,m.earned?"Получена":m.progress+" из "+m.goal);
      }],
      ["Награды и капсулы",d.rewards,()=>{
        for(const r of d.rewards)entry(body,r.name+(r.detail?" · "+r.detail:""),delta(r),r.time);
        if(!d.rewards.length&&d.titles.length)add(body,"p","Титулы указаны в карточке. Начислений нет.");
      }],
      ["Покупки",d.purchases,()=>{
        add(body,"p","Потрачено в магазине "+d.purchases.reduce((n,r)=>n-r.stars,0)+" ★");
        for(const r of d.purchases)entry(body,r.name,delta(r),r.time);
      }],
      ["Игры",d.games,()=>{
        add(body,"p","Дней участия · "+d.games.length+". Повторные входы за день объединены.");
        for(const r of d.games)entry(body,date(r.day),r.names.join(" · "));
      }]
    ];
    const buttons=choices.map(([name,items,render],i)=>button(tabs,name+" · "+items.length,()=>{
      buttons.forEach((b,j)=>b.setAttribute("aria-pressed",String(j===i)));
      body.replaceChildren();
      render();
      if(!body.children.length)add(body,"p","В этом сезоне записей пока нет.");
      body.scrollTop=0;
    }));
    buttons[0].click();
    add(card,"small","Время поездки · "+d.timezone+". Игры до установки аналитики могли не сохраниться.");
  }
  async function open(id,focus=true){
    const token=++request;
    selected=id;
    for(const b of list.children)b.setAttribute("aria-pressed",String(b.dataset.id===String(id)));
    card.textContent="Загружаем карточку…";
    if(focus)card.focus();
    try{
      const data=await api("/api/v4/admin/cards/"+sid+"/"+id);
      if(token===request)draw(data);
    }catch(e){if(token===request)error(e,card);}
  }
  function filter(){
    const term=query.value.trim().toLocaleLowerCase("ru");
    const rows=people.filter(p=>(!group.value||group.value===String(p.group_id))&&
      (p.display_name.toLocaleLowerCase("ru").includes(term)||String(p.account_id)===term.replace(/^#/,"")));
    if(!rows.some(p=>p.account_id===selected))forget();
    status.textContent="Найдено "+rows.length+" из "+people.length;
    list.replaceChildren();
    for(const p of rows){
      const b=button(list,"",()=>open(p.account_id));
      b.dataset.id=p.account_id;
      b.setAttribute("aria-pressed",String(p.account_id===selected));
      add(b,"strong",p.display_name);
      add(b,"small",p.group+" · #"+p.account_id+" · "+p.rep+" REP · медалей "+p.medals);
    }
    if(!selected)card.textContent=rows.length?"Выберите участника в списке.":"Нет подходящих участников.";
  }
  async function load(){
    const previous=selected, current=group.value, id=++generation;
    forget();
    people=[];list.replaceChildren();group.replaceChildren();el("Medals").replaceChildren();
    if(!sid){status.textContent="Выберите сезон.";return;}
    status.textContent="Загружаем участников…";
    try{
      const result=await api("/api/v4/admin/cards/"+sid);
      if(id!==generation)return;
      people=result.people;
      for(const m of result.medals)add(el("Medals"),"p",m.symbol+" · "+m.title+" — "+m.total+" из "+people.length);
      el("Season").textContent=result.name;
      group.add(new Option("Все отряды",""));
      const groups=new Map(people.map(p=>[String(p.group_id),p.group]));
      for(const [key,name] of [...groups].sort((a,b)=>a[1].localeCompare(b[1],"ru")))group.add(new Option(name,key));
      if(groups.has(current))group.value=current;
      selected=previous;filter();
      if(selected)open(selected,false);
    }catch(e){if(id===generation)error(e,status);}
  }
  function change(){
    const next=state.selectedSeason?.id;
    if(next!==sid)clear();
    sid=next;
    if(panel.open)load();
  }
  panel.ontoggle=()=>{if(panel.open)load();else{clear();sid=state.selectedSeason?.id;}};
  query.oninput=group.onchange=filter;
  el("Refresh").onclick=load;
  return {change,clear};
})();
