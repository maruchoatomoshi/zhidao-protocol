"use strict";
(() => {
  const $=id=>document.getElementById(id);
  const put=(id,t)=>$(id).textContent=t;
  const params=new URLSearchParams(location.search);
  const phases={draft:"Черновик",active:"В поездке",paused:"На паузе",closed:"Завершён",archived:"Архив"};
  const actionText={start:"Запустить",pause:"Приостановить",resume:"Возобновить",close:"Завершить",archive:"В архив"};
  const actionDone={start:"Сезон запущен.",pause:"Сезон на паузе.",resume:"Сезон снова идёт.",close:"Сезон завершён.",archive:"Сезон в архиве."};
  const actionAsk={
    start:"Участникам откроются расписание и сезонные активности.",
    pause:"Расписание скроется. Таймеры уже начатых игр продолжат отсчёт.",
    resume:"Сезонные активности и расписание снова станут доступны.",
    close:"Вернуться к активному сезону не получится. Балансы сохранятся без переноса.",
    archive:"Сезон останется доступен для просмотра."};
  const phaseActions={draft:["start"],active:["pause","close"],paused:["resume","close"],closed:["archive"],archived:[]};
  const kinds={tour:"Экскурсия",lesson:"Занятие",meal:"Питание",free:"Свободное время",other:"Другое"};
  let seasons=[],season,cal,day,editing,busy=false,serial=0;

  function add(host,tag,text="",css=""){
    const e=document.createElement(tag);
    e.textContent=text;
    if(css)e.className=css;
    host.append(e);
    return e;
  }
  function notice(text,problem=false){
    put("notice",text);
    $("notice").classList.toggle("problem",problem);
  }
  async function api(path,options={}){
    const method=options.method||"GET",headers={Accept:"application/json"};
    if(method!=="GET"){
      const token=document.cookie.split(/; */).find(v=>v.startsWith("zhidao_v4_csrf="));
      headers["X-CSRF-Token"]=decodeURIComponent(token?.split("=")[1]||"");
      headers["Content-Type"]="application/json";
      if(options.key)headers["X-Idempotency-Key"]=options.key;
    }
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),15000);
    try{
      const response=await fetch(path,{method,headers,credentials:"same-origin",cache:"no-store",signal:ctl.signal,
        body:options.body===undefined?undefined:JSON.stringify(options.body)});
      const result=await response.json().catch(()=>({}));
      if(!response.ok)throw Object.assign(new Error(typeof result.detail==="string"?result.detail:"Запрос отклонён."),{status:response.status});
      return result;
    }finally{clearTimeout(timer);}
  }
  function explain(e){
    if(e.status===401)return "Войдите через приложение.";
    if(e.status===403)return "Менять сезон может Марк Альбертович или системный администратор.";
    if(e.status===409)return e.message+" Данные обновлены, повторите.";
    if(e.status===422)return "Проверьте поля формы.";
    return e.message||"Нет связи с сервером.";
  }
  const key=prefix=>prefix+"-"+(crypto.randomUUID?crypto.randomUUID():Date.now()+"-"+Math.random().toString(16).slice(2));
  const dayText=d=>new Date(d+"T12:00:00Z").toLocaleDateString("ru-RU",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"});
  function setSelect(select,value,fallback){
    const wanted=value||fallback;
    if(![...select.options].some(o=>o.value===wanted))select.add(new Option(wanted,wanted));
    select.value=wanted;
  }

  function drawSeason(){
    const draft=season.status==="draft",phase=cal?cal.phase:season.status;
    put("stamp",season.code+" · "+(phases[phase]||phase)+" · "+(season.timezone==="Asia/Shanghai"?"время китайское":season.timezone||""));
    $("code").value=season.code;
    $("name").value=season.name;
    $("starts").value=season.starts_on||"";
    $("ends").value=season.ends_on||"";
    setSelect($("zone"),season.timezone,"Asia/Shanghai");
    setSelect($("theme"),season.theme_key,"hainan-aqua");
    $("paramsFields").disabled=!draft||Boolean(season.denied);
    $("code").disabled=true;
    $("paramsSave").disabled=!draft||Boolean(season.denied);
    put("paramsNote",season.denied?"Параметры меняет только Марк Альбертович.":draft?"Даты и оформление меняются в черновике и на паузе.":"Сезон запущен: параметры закрыты. Чтобы изменить даты, приостановите его.");
    put("paramsState","");
    const box=$("actions");
    box.replaceChildren();
    for(const action of cal?phaseActions[phase]||[]:[]){   // без прав на расписание кнопок нет
      const b=add(box,"button",actionText[action]);
      b.type="button";
      b.disabled=action==="start"&&!(season.starts_on&&season.ends_on);
      b.onclick=()=>runAction(action);
    }
  }
  function drawCalendar(){
    const days=$("days"),list=$("events");
    days.replaceChildren();
    list.replaceChildren();
    $("eventForm").hidden=true;
    $("newEvent").disabled=true;
    put("countdown","");
    if(!cal){add(list,"p",season.calendarError||"Загружаю расписание…");return;}
    if(!season.starts_on||!season.ends_on){add(list,"p","Укажите даты поездки в параметрах и сохраните их.");return;}
    const total=1+(Date.parse(season.ends_on)-Date.parse(season.starts_on))/86400000;
    const delta=(Date.parse(season.starts_on)-Date.parse(cal.today))/86400000;
    put("countdown",["closed","archived"].includes(cal.phase)?phases[cal.phase]:delta>0?"До начала · "+delta+" дн.":-delta<total?"День "+(1-delta)+" из "+total:"Даты прошли");
    const open=!["closed","archived"].includes(cal.phase);
    $("newEvent").disabled=!open;
    if(!day||day<season.starts_on||day>season.ends_on)day=cal.today>=season.starts_on&&cal.today<=season.ends_on?cal.today:season.starts_on;
    const counts=new Map();
    for(const e of cal.events)counts.set(e.day,(counts.get(e.day)||0)+1);
    if(total>90){
      const picker=add(days,"input");
      picker.type="date";picker.min=season.starts_on;picker.max=season.ends_on;picker.value=day;
      picker.setAttribute("aria-label","День");
      picker.onchange=()=>{if(picker.value&&picker.validity.valid){day=picker.value;drawCalendar();}};
    }else for(let i=0;i<total;i++){
      const d=new Date(Date.parse(season.starts_on)+86400000*i).toISOString().slice(0,10);
      const b=add(days,"button",dayText(d)+(counts.has(d)?" · "+counts.get(d):""));
      b.type="button";
      b.setAttribute("aria-pressed",String(d===day));
      b.onclick=()=>{day=d;drawCalendar();};
    }
    const active=days.querySelector("[aria-pressed=true]");
    if(active)days.scrollLeft=active.offsetLeft-days.offsetLeft-12;
    const events=cal.events.filter(e=>e.day===day);
    if(!events.length)add(list,"p","На этот день пока ничего не запланировано.");
    for(const e of events){
      const row=add(list,"article");
      add(row,"b",e.start+" – "+e.end+" · "+e.title);
      const group=e.group?cal.groups.find(g=>g.id===e.group)?.name||"Архивный отряд":"Все отряды";
      add(row,"small",[kinds[e.kind],group,e.place].filter(Boolean).join(" · "));
      if(open){
        const acts=add(row,"div","","acts");
        const edit=add(acts,"button","Изменить");edit.type="button";edit.onclick=()=>openForm(e);
        const del=add(acts,"button","Удалить");del.type="button";del.onclick=()=>removeEvent(e,del);
      }
    }
  }
  function openForm(event){
    editing=event||null;
    $("eTitle").value=event?event.title:"";
    $("eDay").min=season.starts_on;$("eDay").max=season.ends_on;
    $("eDay").value=event?event.day:day;
    $("eFrom").value=event?event.start:"09:00";
    $("eTo").value=event?event.end:"10:00";
    $("eKind").value=event?event.kind:"tour";
    $("ePlace").value=event?.place||"";
    const group=$("eGroup");
    group.replaceChildren(new Option("Все отряды",""),...cal.groups.map(g=>new Option(g.name,g.id)));
    group.value=event?.group?String(event.group):"";
    if(group.selectedIndex<0&&event)group.add(new Option("Архивный отряд",event.group,true,true));
    put("eError","");
    $("eventForm").hidden=false;
    $("eTitle").focus();
  }

  const moment=d=>d.toLocaleString("ru-RU",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"});
  function drawIntro(intro){
    $("intro").hidden=!intro?.manage||!["draft","active"].includes(season.status);
    if($("intro").hidden)return;
    const at=intro.opens_at?new Date(intro.opens_at):null;
    put("introState",!at?"Дети пока не видят. Выбери, когда открыть.":
      !intro.open?"Откроется "+moment(at)+". Дети увидят его сами.":
      intro.replay?"Открыто. Повторить по кнопке можно до "+moment(new Date(at.getTime()+7*86400000))+".":
      "Неделя прошла: кнопка повтора убрана, квиз ещё доступен.");
    $("introOff").hidden=!at;
    $("introLater").hidden=$("introNow").hidden=Boolean(intro.open);
  }
  const loadIntro=()=>api("/api/v4/seasons/"+season.id+"/welcome").catch(()=>null);
  function scheduleIntro(minutes){
    run(()=>api("/api/v4/seasons/"+season.id+"/welcome",{method:"POST",body:{in_minutes:minutes}}),
      minutes===null?"Знакомство закрыто.":minutes?"Знакомство откроется через час.":"Знакомство открыто.");
  }
  $("introLater").onclick=()=>scheduleIntro(60);
  $("introNow").onclick=()=>scheduleIntro(0);
  $("introOff").onclick=()=>scheduleIntro(null);

  // «Я здесь впервые»: открыть и закрыть выдачу входа по имени и кодовому слову.
  const firstPath=()=>"/api/v4/seasons/"+season.id+"/first-login";
  function drawFirst(gate){
    $("firstLogin").hidden=!gate||!["draft","active"].includes(season.status);
    if($("firstLogin").hidden)return;
    $("firstWord").value=gate.word;
    $("firstWho").replaceChildren(...[["entered","Вошли в приложение"],["issued","Получили пароль, но не вошли"],["none","Ещё нет"]].filter(([key])=>gate.who[key].length).flatMap(([key,title])=>{
      const head=document.createElement("b"),line=document.createElement("p");
      head.textContent=title+" ("+gate.who[key].length+")";line.textContent=gate.who[key].join(", ");
      return [head,line];
    }));
    put("firstState",(gate.open?"Открыта. Кодовое слово: "+gate.word+".":"Закрыта.")+
      " Получили вход: "+gate.got+", ещё нет: "+gate.waiting+".");
    $("firstOpen").hidden=gate.open;$("firstClose").hidden=!gate.open;
  }
  const loadFirst=()=>api(firstPath()).catch(()=>null);
  const setFirst=open=>run(()=>api(firstPath(),{method:"POST",body:{open,word:$("firstWord").value}}),
    open?"Выдача открыта. Дети нажимают «Я здесь впервые».":"Выдача закрыта.");
  $("firstOpen").onclick=()=>setFirst(true);
  $("firstClose").onclick=()=>setFirst(false);

  async function load(id){
    const token=++serial;
    $("desk").hidden=true;
    $("intro").hidden=true;
    $("firstLogin").hidden=true;
    try{
      const result=await api("/api/v4/seasons");
      if(token!==serial)return;
      seasons=result.items||[];
      season=seasons.find(s=>s.id===id)||seasons.find(s=>s.status==="active")||seasons[0];
      if(!season){notice("Сезонов пока нет.");return;}
      $("season").value=String(season.id);
      cal=null;
      notice("");
      $("desk").hidden=false;
      drawSeason();drawCalendar();
      loadIntro().then(intro=>{if(token===serial)drawIntro(intro);});
      loadFirst().then(gate=>{if(token===serial)drawFirst(gate);});
      try{cal=await api("/api/v4/admin/calendar/"+season.id);}
      catch(e){season.denied=e.status===403;season.calendarError=e.status===403?"Расписание видит только Марк Альбертович или системный администратор.":"Не удалось загрузить расписание.";}
      if(token!==serial)return;
      drawSeason();drawCalendar();
    }catch(e){notice(explain(e),true);}
  }
  async function run(task,done){
    if(busy)return;
    busy=true;
    try{await task();await load(season.id);notice(done);}
    catch(e){
      notice(explain(e),true);put("eError",explain(e));
      if(e.status===409)await load(season.id);
    }finally{busy=false;}
  }
  function runAction(action){
    if(!cal||busy)return;
    // Спрашиваем на странице: системное окно confirm внутри MAX может не показаться.
    const box=$("actions");
    box.replaceChildren();
    const left=action==="start"&&season.starts_on?(Date.parse(season.starts_on)-Date.parse(cal.today))/86400000:0;
    add(box,"p",actionText[action]+" сезон «"+season.name+"»? "+actionAsk[action]+(left>0?" До начала поездки ещё "+left+" дн. До начала сезона игры, магазин, капсулы, плеер, оформление, дневник, расписание и переклички закрыты и откроются сами.":""));
    // Сезон для ребят можно начать позже поездки: по умолчанию — на третий день, когда все заехали.
    let opens=null;
    if((action==="start"||action==="resume")&&season.starts_on&&season.ends_on){
      const label=add(box,"label","Сезон для ребят начинается ");
      opens=add(label,"input");
      opens.type="date";opens.min=season.starts_on;opens.max=season.ends_on;
      const third=new Date(Date.parse(season.starts_on)+2*86400000).toISOString().slice(0,10);
      opens.value=action==="start"?(third<season.ends_on?third:season.ends_on):cal.opens_on||season.starts_on;
    }
    const yes=add(box,"button","Да, "+actionText[action].toLowerCase(),"primary"),no=add(box,"button","Отмена");
    yes.type=no.type="button";
    no.onclick=drawSeason;
    yes.scrollIntoView({block:"center"});
    yes.onclick=()=>run(()=>api("/api/v4/admin/calendar/"+season.id,{method:"POST",body:{action,revision:cal.revision,...(opens&&opens.value?{opens_on:opens.value}:{})}}),actionDone[action]);
  }
  function removeEvent(e,button){
    if(button.dataset.sure===undefined){button.dataset.sure="";button.textContent="Точно удалить?";return;}
    run(()=>api("/api/v4/admin/calendar/"+season.id,{method:"POST",body:{action:"remove",event_id:e.id,revision:cal.revision}}),"Событие удалено.");
  }

  $("params").onsubmit=e=>{
    e.preventDefault();
    run(()=>api("/api/v4/seasons/"+season.id,{method:"PATCH",key:key("os:season:"+season.id),body:{
      expected_revision:season.revision,name:$("name").value.trim(),starts_on:$("starts").value||null,
      ends_on:$("ends").value||null,timezone:$("zone").value,theme_key:$("theme").value||null}}),"Параметры сохранены.");
  };
  $("eventForm").onsubmit=e=>{
    e.preventDefault();
    const v=id=>$(id).value.trim();
    const event={day:v("eDay"),start:v("eFrom"),end:v("eTo"),kind:v("eKind"),place:v("ePlace"),group:Number(v("eGroup"))||null,title:v("eTitle")};
    day=event.day;
    run(()=>api("/api/v4/admin/calendar/"+season.id,{method:"POST",body:{action:"save",event_id:editing?.id,event,revision:cal.revision}}),"Событие сохранено.");
  };
  $("newEvent").onclick=()=>openForm(null);
  $("eCancel").onclick=()=>{$("eventForm").hidden=true;};
  $("refresh").onclick=()=>load(season?.id);
  $("season").onchange=()=>{day=null;load(Number($("season").value));};
  if(params.get("from")==="architect"){$("back").href="/architect/";put("back","‹ Консоль");}
  (async()=>{
    try{
      const first=await api("/api/v4/seasons");
      const items=first.items||[];
      $("season").replaceChildren(...items.map(s=>new Option(s.name,s.id)));
      $("picker").hidden=!items.length;
      await load(Number(params.get("season"))||undefined);
    }catch(e){notice(explain(e),true);}
  })();
})();
