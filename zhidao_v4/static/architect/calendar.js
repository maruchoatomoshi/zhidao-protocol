"use strict";
const tripCalendar = (() => {
  const el=byId, modal=el("tripDialog"), list=el("tripEvents"), form=el("tripForm");
  const labels={draft:"Черновик",active:"В поездке",paused:"На паузе",closed:"Завершён",archived:"Архив"};
  const titles={start:"Запустить",pause:"Приостановить",resume:"Возобновить",close:"Завершить",archive:"В архив",remove:"Удалить событие",create:"Новый сезон",save:"Событие"};
  const prompts={start:"Участникам откроются расписание и сезонные активности.",pause:"Расписание скроется. Таймеры уже начатых игр продолжат отсчёт.",resume:"Сезонные активности и расписание снова станут доступны.",close:"Вернуться к активному сезону не получится. Балансы сохранятся без переноса.",archive:"Сезон останется доступен для просмотра.",remove:"Событие исчезнет из расписания."};
  let data, day, selectedId, seq=0, submit, busy=false;
  const dateText=d=>new Date(d+"T12:00:00Z").toLocaleDateString("ru-RU",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"});
  function add(parent,tag,text,click){
    const node=document.createElement(tag);
    node.textContent=text;
    if(click){node.type="button";node.onclick=click;}
    parent.append(node);
    return node;
  }
  function clear(){
    seq++;
    data=null;
    list.replaceChildren();
    el("tripDays").replaceChildren();
    el("tripActions").replaceChildren();
    el("tripSelect").replaceChildren();
    el("tripCountdown").textContent=el("heroDay").textContent="";
    el("newActivity").disabled=true;
    modal.close();
    form.reset();
  }
  function showDay(d){
    day=d;
    for(const b of el("tripDays").children) b.setAttribute("aria-pressed",String(b.dataset.day===day));
    list.replaceChildren();
    const events=data.events.filter(e=>e.day===d);
    if(!events.length) add(list,"p","На этот день пока ничего не запланировано.");
    for(const e of events){
      const row=add(list,"div","");
      add(row,"time",e.start+" – "+e.end);
      const box=add(row,"div","");
      add(box,"strong",e.title);
      const group=e.group ? data.groups.find(g=>g.id===e.group)?.name||"Архивный отряд" : "Все отряды";
      const kind=[...el("activityKind").options].find(o=>o.value===e.kind)?.textContent;
      add(box,"small",[kind,group,e.place].filter(Boolean).join(" · "));
      if(!el("newActivity").disabled){
        add(row,"button","Изменить",()=>open("save",e));
        add(row,"button","Удалить",()=>open("remove",e));
      }
    }
  }
  async function update(){
    window.firstLoginPanel?.update();
    clear();
    const id=seq,s=state.selectedSeason;
    el("tripSelect").replaceChildren(...state.seasons.map(t=>new Option(t.name+" · "+labels[t.status],t.id,false,t.id===s?.id)));
    if(!s){list.textContent="Создайте сезон для планирования поездки.";return;}
    if(selectedId!==s.id){selectedId=s.id;day=null;}
    list.textContent="Загружаем расписание…";
    try{
      const result=await api("/api/v4/admin/calendar/"+s.id);
      if(seq!==id)return;
      if(result.revision!==s.revision){list.textContent="Сезон изменился. Нажмите ↻ для обновления.";return;}
      data=result;
      const phase=data.phase;
      el("seasonStatusBadge").lastChild.textContent=el("heroSeasonStatus").textContent=labels[phase];
      el("tripSelect").selectedOptions[0].textContent=s.name+" · "+labels[phase];
      el("tripZone").textContent="ВРЕМЯ ПОЕЗДКИ / "+data.timezone;
      const actions={active:["pause","close"],draft:["start"],paused:["resume","close"],closed:["archive"],archived:[]};
      for(const action of actions[phase])add(el("tripActions"),"button",titles[action],()=>open(action)).disabled=action==="start"&&!(s.starts_on&&s.ends_on);
      if(!s.starts_on||!s.ends_on){list.textContent="Укажите даты поездки в «Настройках сезона» и сохраните их.";return;}
      const delta=(Date.parse(s.starts_on)-Date.parse(data.today))/86400000;
      const total=1+(Date.parse(s.ends_on)-Date.parse(s.starts_on))/86400000;
      el("tripCountdown").textContent=el("heroDay").textContent=["closed","archived"].includes(phase)?labels[phase]:delta>0?"До начала · "+delta+" дн.":-delta<total?"День "+(1-delta)+" из "+total:"Даты поездки прошли";
      el("newActivity").disabled=["closed","archived"].includes(phase);
      if(!day||day<s.starts_on||day>s.ends_on)day=data.today>=s.starts_on&&data.today<=s.ends_on?data.today:s.starts_on;
      const counts=new Map();
      for(const e of data.events)counts.set(e.day,(counts.get(e.day)||0)+1);
      if(total>90){
        const picker=add(el("tripDays"),"input","");
        picker.type="date";picker.min=s.starts_on;picker.max=s.ends_on;picker.value=day;
        picker.onchange=()=>{if(picker.value&&picker.validity.valid)showDay(picker.value);};
      }else for(let i=0;i<total;i++){
        const d=new Date(Date.parse(s.starts_on)+86400000*i).toISOString().slice(0,10);
        const b=add(el("tripDays"),"button",dateText(d)+(counts.has(d)?" · "+counts.get(d):""),()=>showDay(d));
        b.dataset.day=d;
      }
      showDay(day);
      const active=el("tripDays").querySelector('[aria-pressed=true]');
      if(active)el("tripDays").scrollLeft=active.offsetLeft-el("tripDays").offsetLeft-15;
    }catch(e){if(id===seq)list.textContent="Не удалось загрузить календарь. Обновите панель.";}
  }
  function open(action,event){
    const s=state.selectedSeason;
    const revision=data?.revision;
    form.reset();
    for(const [key,id] of [["save","activityFields"],["create","tripFields"]]){
      el(id).disabled=el(id).hidden=action!==key;
    }
    el("tripTitle").textContent=titles[action];
    el("tripPrompt").textContent=prompts[action]?[event?.title||s.name,prompts[action]].join(". "):"";
    el("tripError").textContent="";
    el("tripSubmit").textContent=prompts[action]?titles[action]:"Сохранить";
    if(action==="save"){
      el("activityName").value=event?.title||"";
      el("activityDay").min=s.starts_on;el("activityDay").max=s.ends_on;
      el("activityDay").value=day;
      el("activityFrom").value=event?.start||"09:00";
      el("activityTo").value=event?.end||"10:00";
      el("activityPlace").value=event?.place||"";
      el("activityKind").value=event?.kind||"tour";
      el("activityGroup").replaceChildren(new Option("Все отряды",""),...data.groups.map(g=>new Option(g.name,g.id)));
      el("activityGroup").value=event?.group||"";
      if(el("activityGroup").selectedIndex<0)el("activityGroup").add(new Option("Архивный отряд",event.group,true,true));
    }
    const key=crypto.randomUUID();
    submit=async()=>{
      const v=id=>el(id).value.trim();
      if(action==="create"){
        const body={name:v("tripName"),code:v("tripCode"),starts_on:v("tripStart"),ends_on:v("tripEnd"),timezone:v("tripTimezone"),theme_key:"hainan-aqua"};
        if(body.ends_on<body.starts_on)throw Error("Проверьте даты поездки.");
        state.selectedSeason=await api("/api/v4/seasons",{method:"POST",idempotencyKey:key,body});
      }else{
        const body={action,revision,event_id:event?.id};
        if(action==="save")body.event={day:v("activityDay"),start:v("activityFrom"),end:v("activityTo"),kind:v("activityKind"),place:v("activityPlace"),group:Number(v("activityGroup"))||null,title:v("activityName")};
        await api("/api/v4/admin/calendar/"+s.id,{method:"POST",body});
        if(body.event)day=body.event.day;
      }
      modal.close();
      await loadConsole(false);
      showToast("Изменения сохранены");
    };
    modal.showModal();
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    if(busy)return;
    busy=el("tripSubmit").disabled=el("tripCancel").disabled=true;
    try{await submit();}
    catch(err){
      if(err.status===401){resetState();showLogin();return;}
      el("tripError").textContent=err.status===422?"Проверьте поля формы.":err.message.includes("Season code already")?"Такой код сезона уже занят.":friendlyError(err,"Ошибка сохранения");
    }finally{busy=el("tripSubmit").disabled=el("tripCancel").disabled=false;}
  };
  el("tripCancel").onclick=()=>modal.close();
  modal.oncancel=e=>{if(busy)e.preventDefault();};
  el("newTrip").onclick=()=>open("create");
  el("newActivity").onclick=()=>open("save");
  el("tripSelect").onchange=()=>{
    state.selectedSeason=state.seasons.find(t=>t.id===Number(el("tripSelect").value));
    renderConsole();
  };
  return {update,clear};
})();
