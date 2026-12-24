"use strict";
const accessPanelView = (() => {
  const names={night:"Ночной режим",shop:"Магазин",cases:"Капсулы",rating:"Рейтинг",games:"Игры",diary:"Дневник"};
  const form=byId("accessForm"), fields=byId("accessFields"), note=byId("accessNote"), host=byId("hoursRows");
  const controls={};
  let generation=0, snapshot=null, changed=false, clockOffset=0;
  function node(parent,tag,text=""){
    const e=document.createElement(tag);
    e.textContent=text;
    parent.append(e);
    return e;
  }
  function input(parent,key,name,text,type="checkbox"){
    const label=node(parent,"label");
    const e=node(label,"input");
    e.id=key+"-"+name;
    e.type=type;
    e.setAttribute("aria-label",names[key]+" · "+text);
    label.append(text);
    return e;
  }
  for(const [key,title] of Object.entries(names)){
    const row=node(host,"section"), head=node(row,"div"), options=node(row,"div");
    const enabled=input(head,key,"on",title);
    const status=node(head,"strong");
    const timed=key==="night"?null:input(options,key,"timed","По часам");
    const range=node(options,"div");
    const start=input(range,key,"start","С","time"),end=input(range,key,"end","До","time");
    const quiet=timed?input(options,key,"quiet","Закрывать ночью"):null;
    controls[key]={enabled,status,timed,range,start,end,quiet};
  }
  function within(t,a,b){return a<b?t>=a&&t<b:t>=a||t<b;}
  function draw(){
    if(!snapshot)return;
    const time=new Intl.DateTimeFormat("en-GB",{timeZone:snapshot.timezone,hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date(Date.now()+clockOffset));
    const n=controls.night, night=n.enabled.checked&&within(time,n.start.value,n.end.value);
    let count=0;
    for(const [key,c] of Object.entries(controls)){
      const on=c.enabled.checked, timed=on&&(!c.timed||c.timed.checked);
      c.range.hidden=!timed;
      c.start.disabled=c.end.disabled=!timed;
      c.start.required=c.end.required=timed;
      c.end.setCustomValidity(timed&&c.start.value===c.end.value?"Укажите разное время начала и окончания":"");
      if(c.timed)c.timed.disabled=c.quiet.disabled=!on;
      const inHours=within(time,c.start.value,c.end.value);
      const closed=!on||(timed&&!inHours)||(night&&c.quiet?.checked);
      c.status.textContent=key==="night"?(night?"Действует":on?"По расписанию":"Выкл"):
        !on?"Отключено":night&&c.quiet.checked?"Ночной режим":closed?"Вне часов":"Открыто";
      c.status.classList.toggle("available",key==="night"?night:!closed);
      if(key!=="night"&&!closed)count++;
    }
    byId("accessSummary").textContent=time+" · "+snapshot.timezone+" · открыто "+count+" из 5"+(changed?" · черновик":"");
    byId("saveAccess").disabled=!changed;
  }
  function restore(){
    for(const [key,c] of Object.entries(controls)){
      const rule=snapshot.settings[key],hours=key==="night"?rule:rule.hours;
      c.enabled.checked=key==="night"?!!rule:rule.enabled;
      if(c.timed){c.timed.checked=!!hours;c.quiet.checked=rule.quiet;}
      c.start.value=hours?.start||(c.timed?"08:00":"22:00");
      c.end.value=hours?.end||(c.timed?"21:00":"07:00");
    }
    changed=false;
    fields.disabled=!snapshot.editable;
    note.textContent=snapshot.editable?"":"Завершённый сезон · только просмотр";
    draw();
  }
  function clear(){
    generation++;
    snapshot=null;
    fields.disabled=true;
    byId("accessSummary").textContent="";
    note.textContent="";
    form.reset();
  }
  async function load(){
    clear();
    const id=generation, season=state.selectedSeason;
    if(!season)return;
    try{
      const data=await api("/api/v4/admin/availability/"+season.id);
      if(id!==generation)return;
      snapshot=data;
      const local=new Intl.DateTimeFormat("en-GB",{timeZone:data.timezone,hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date());
      const mins=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
      clockOffset=(mins(data.time)-mins(local))*60000;
      restore();
    }catch{if(id===generation)note.textContent="Настройки недоступны. Обновите панель.";}
  }
  form.oninput=()=>{changed=true;note.textContent="Изменения не сохранены";draw();};
  byId("undoAccess").onclick=restore;
  form.onsubmit=async e=>{
    e.preventDefault();
    if(fields.disabled||!changed||!snapshot?.editable)return;
    if(byId("seasonSaveState").textContent==="Есть несохранённые изменения"){
      note.textContent="Сначала сохраните параметры сезона ниже.";return;
    }
    const settings={}, id=generation;
    for(const [key,c] of Object.entries(controls)){
      const hours={start:c.start.value,end:c.end.value};
      settings[key]=key==="night"?(c.enabled.checked?hours:null):
        {enabled:c.enabled.checked,hours:c.timed.checked?hours:null,quiet:c.quiet.checked};
    }
    fields.disabled=true;
    note.textContent="Сохраняем…";
    try{
      await api("/api/v4/admin/availability/"+state.selectedSeason.id,{method:"PUT",body:{revision:snapshot.revision,settings}});
      if(id!==generation)return;
      await loadConsole(false);
      showToast("Доступ к функциям обновлён");
    }catch(err){
      if(id!==generation)return;
      if(err.status===401){resetState();showLogin();return;}
      fields.disabled=false;
      note.textContent=err.status===422?"Проверьте время начала и окончания.":friendlyError(err,"Настройки не сохранены.");
    }
  };
  setInterval(draw,30000);
  return {load,clear};
})();
