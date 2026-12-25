"use strict";
const gamePanel = (() => {
  const games = {
    spy:["Шпион Протокола"],cipher:["Шифровальщики"],outage:["Сбой системы"],smuggle:["Контрабанда"],
    royale:["Протокол 60","Создание, вход и старт викторины"],
    zombie:["Зомби-протокол","Создание, вход и старт игры"],
    sabotage:["Саботаж","Создание, вход и старт игры"],
    agent:["Тайный агент","Вступление и запуск смены"],
    market:["Рынок Контрабанды","В эту смену скрыт у всех; этот переключатель его не вернёт"],
    capture:["Захват кампуса","Новые задания у точек и новая война"],
    duel:["Дуэли","Вызовы и вход в дуэль"]
  };
  const el=id=>byId("gp"+id), form=el("Form"), fields=el("Fields"), note=el("Note");
  let generation=0, data, path, controls, stars;
  function clear(){
    generation++;
    data=null;
    form.hidden=true;
    fields.disabled=true;
    el("Reload").disabled=false;
    el("Summary").textContent=note.textContent="";
    el("Tables").replaceChildren();
    el("Events").replaceChildren();
  }
  function add(host,tag,text){
    const node=document.createElement(tag);
    if(text!=null)node.textContent=text;
    host.append(node);
    return node;
  }
  function number(host,text,value,min,max){
    const label=add(host,"label",text);
    const input=add(label,"input");
    Object.assign(input,{type:"number",min,max,required:true,value});
    return input;
  }
  function render(){
    controls={};
    const s=data.settings;
    el("Tables").replaceChildren();
    el("Events").replaceChildren();
    for(const [key,[title,hint]] of Object.entries(games)){
      const min=data.minimum[key];
      const card=add(el(min?"Tables":"Events"),"article");
      const label=add(card,"label",title), enabled=add(label,"input");
      enabled.type="checkbox";
      enabled.checked=s.enabled[key];
      const status=add(card,"small");
      controls[key]={enabled,status,card};
      if(min){
        const max=data.maximum;
        add(card,"small","Комнат за последние 30 мин · "+(data.rooms[key]||0));
        controls[key].seats=number(card,"Мест · "+min+"–"+max,s.seats[key],min,max);
        if(key==="smuggle"){
          stars=number(card,"Приз ★ · 0–50",s.stars,0,50);
          add(card,"small","От 4 игроков, один раз в игровой день. 0 отключает приз. Сумма фиксируется при старте.");
        }else add(card,"small","Очки действуют только за столом.");
      }else add(card,"small",hint);
    }
    fields.disabled=!data.editable;
    form.hidden=false;
    update();
    note.textContent=data.editable?"":"Сезон доступен только для чтения.";
  }
  function update(){
    let count=0, changed=stars.valueAsNumber!==data.settings.stars;
    for(const [key,c] of Object.entries(controls)){
      const globalOff=data.global_enabled[key]===false;
      const on=c.enabled.checked && !globalOff;
      if(on)count++;
      c.card.dataset.on=String(on);
      c.status.textContent=globalOff?"Глобально отключено":on?"Разрешено":"Пауза";
      if(c.enabled.checked!==data.settings.enabled[key] ||
        (c.seats && c.seats.valueAsNumber!==data.settings.seats[key]))changed=true;
    }
    el("Summary").textContent="Разрешено в сезоне · "+count+" из "+Object.keys(games).length;
    el("Save").disabled=!changed;
    note.textContent=changed?"Изменения ещё не сохранены.":"";
  }
  async function load(){
    clear();
    const id=generation, sid=state.selectedSeason?.id;
    if(!sid)return;
    path="/api/v4/admin/games/"+sid;
    try{
      const result=await api(path);
      if(id!==generation)return;
      data=result;
      render();
    }catch(error){if(id===generation)note.textContent=friendlyError(error,"Не удалось загрузить игры");}
  }
  el("Reload").onclick=load;
  el("Undo").onclick=render;
  form.oninput=update;
  form.onsubmit=async event=>{
    event.preventDefault();
    if(fields.disabled||el("Save").disabled)return;
    const id=generation, body={revision:data.settings.revision,enabled:{},seats:{},stars:stars.valueAsNumber};
    for(const [key,c] of Object.entries(controls)){
      body.enabled[key]=c.enabled.checked;
      if(c.seats)body.seats[key]=c.seats.valueAsNumber;
    }
    fields.disabled=el("Reload").disabled=true;
    try{
      const result=await api(path,{method:"PUT",body});
      if(id!==generation)return;
      data=result;
      render();
      note.textContent="Настройки игр сохранены.";
    }catch(error){if(id===generation)note.textContent=friendlyError(error,"Не удалось сохранить игры");}
    finally{if(id===generation)fields.disabled=el("Reload").disabled=false;}
  };
  return {clear,load};
})();
