"use strict";
(() => {
  const $=id=>document.getElementById(id);
  const put=(id,t)=>$(id).textContent=t;
  const scope=()=>"/api/v4/seasons/"+$("season").value+"/";
  const group=m=>m.squad||"Без отряда";
  const grade=m=>m.grade===null?"Без оценки":m.grade+" из 3"+(m.bonus?" + бонус":"");
  const signed=n=>n>0?"+"+n:String(n);
  const phases={active:"Активен",draft:"Черновик",paused:"На паузе",closed:"Завершён",archived:"Архив"};
  let data,student,filter="all",generation=0,historyId=0,pending=null,busy=false;
  let logins=new Map();   // account_id → {login, locked}
  function add(host,tag,text=""){
    const e=document.createElement(tag);
    e.textContent=text;
    host.append(e);
    return e;
  }
  async function api(path,body,key){
    const headers={Accept:"application/json"};
    if(body){
      const token=document.cookie.split(/; */).find(v=>v.startsWith("zhidao_v4_csrf="));
      headers["X-CSRF-Token"]=decodeURIComponent(token?.split("=")[1]||"");
      headers["X-Idempotency-Key"]=key;
      headers["Content-Type"]="application/json";
    }
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
    try{
      const response=await fetch(path,{headers,credentials:"same-origin",cache:"no-store",
        method:body?"POST":"GET",body:JSON.stringify(body),signal:controller.signal});
      const result=await response.json();
      if(!response.ok){
        const msg=response.status===401?"Войдите заново.":typeof result.detail==="string"?result.detail:"Запрос отклонён.";
        throw Object.assign(new Error(msg),{status:response.status});
      }
      return result;
    }finally{clearTimeout(timer);}
  }
  const faceUrl=m=>"/api/v4/avatars/"+m.id+"?v="+m.avatar;
  // Чужую или неподходящую аватарку вожатый убирает из карточки ребёнка.
  function showFace(){
    $("photo").hidden=!student?.avatar;
    if(student?.avatar)$("photoImg").src=faceUrl(student);
  }
  $("photoDrop").onclick=async()=>{
    const who=student;
    $("photoDrop").disabled=true;
    try{
      await api(scope()+"avatar/remove",{account_id:who.id});
      who.avatar=null;
      if(student===who){showFace();put("status","Аватарка убрана.");}
      showPeople();
    }catch(e){put("status",e.status&&e.status<500?e.message:"Ответ не получен. Нажмите ещё раз.");}
    $("photoDrop").disabled=false;
  };
  function showPeople(){
    const list=$("members"),search=$("query").value.trim().toLowerCase();
    list.replaceChildren();
    for(const m of data.members){
      if($("squad").value&&group(m)!==$("squad").value)continue;
      if(!(m.name+" №"+m.id).toLowerCase().includes(search))continue;
      if(filter==="unread"&&m.grade!==null||filter==="coupon"&&!m.coupons)continue;
      const button=add(list,"button"),left=add(button,"span"),right=add(button,"span");
      const title=add(left,"b",m.name);
      if(m.avatar){const face=document.createElement("img");face.alt="";face.className="face";face.src=faceUrl(m);title.prepend(face);}
      add(left,"small",group(m)+" · № "+m.id+(m.room?" · комната "+m.room:"")+(m.role==="leader"?" · староста":""));
      add(right,"b",m.stars+" ★");
      add(right,"small",m.rep+" REP");
      if(m.coupons)add(right,"small","Купоны · "+m.coupons);
      button.onclick=()=>openCard(m);
    }
    put("size",list.childElementCount+" из "+data.members.length);
    if(!list.children.length)add(list,"p",data.members.length?"Нет совпадений.":"В поездке пока нет участников.");
    for(const b of $("tabs").children)b.setAttribute("aria-pressed",b.value===filter);
  }
  // То, что не может ждать: открытый сбор и дети, которых приложение не пускает.
  function showNow(){
    const d=data, host=$("reports");
    host.replaceChildren();
    function rollcall(title,note,call){
      const link=add(host,"a");
      link.dataset.tool="rollcall";
      link.href=$("calls").href+(call?"&call="+call:"");
      link.className="primary";
      add(link,"b",title+" ›");
      if(note)add(link,"small",note);
      return link;
    }
    for(const c of d.calls.filter(c=>!c.closed)){
      const link=rollcall(c.title+(c.pending?" · отметить "+c.pending:" · все отмечены, завершить"),
        "На месте "+c.present+" · отпущено "+c.excused,c.id);
      if(c.absent)add(link,"strong","Нет на месте · "+c.absent);
    }
    if(d.status==="active"&&!d.calls.length)rollcall("Начать перекличку","Сегодня сборов ещё не было");
    for(const m of d.members){
      if(!logins.get(m.id)?.locked)continue;
      const button=add(host,"button","Не может войти: "+m.name+" ›");
      button.type="button";
      button.onclick=()=>openCard(m);
    }
  }
  function draw(){
    const d=data, open=d.calls.filter(c=>!c.closed);
    put("stamp",d.today.split("-").reverse().join(".")+" · "+(phases[d.status]||d.status));
    put("attendance",!d.calls.length?"сегодня нет":open.length?"открыто "+open.length:"все завершены");
    put("graded",d.members.filter(m=>m.grade!==null).length+" из "+d.members.length);
    $("calls").href="./rollcall.html?season="+d.season;
    $("diaries").href="./diaries.html?season="+d.season;
    $("stamps").href="./stamps.html?season="+d.season;
    showNow();
    const squad=$("squad"), previous=squad.value;
    squad.replaceChildren(new Option("Все отряды",""));
    for(const g of new Set(d.members.map(group)))squad.add(new Option(g,g,false,g===previous));
    showPeople();
    $("desk").hidden=false;
  }
  const bulletin=$("bulletin"), form=$("announcement"), submit=$("announceSubmit");
  let draftNotice=null;
  function resetNotice(){
    draftNotice=null;
    submit.textContent="Проверить объявление";
    put("announceStatus","");
  }
  form.oninput=resetNotice;
  form.onsubmit=async event=>{
    event.preventDefault();
    if(submit.disabled||bulletin.hidden)return;
    const id=generation, draft=draftNotice;
    const text={title:$("announceTitle").value.trim(),body:$("announceBody").value.trim(),target:"all"};
    const base=scope()+"notices/";
    submit.disabled=true;
    $("announceTitle").readOnly=$("announceBody").readOnly=true;
    try{
      if(!draft){
        const view=await api(base+"preview",text,crypto.randomUUID());
        if(id!==generation)return;
        draftNotice={payload:{...text,preview:view.preview},key:crypto.randomUUID()};
        put("announceStatus",data.name+" · получателей: "+view.count+". Только в ZHIDAO.");
        submit.textContent="Опубликовать всем";
      }else{
        await api(base+"publish",draft.payload,draft.key);
        if(id!==generation)return;
        form.reset();
        resetNotice();
        put("announceStatus","Опубликовано в уведомлениях поездки.");
      }
    }catch(e){
      if(id!==generation)return;
      if(e.status&&e.status<500){resetNotice();put("announceStatus",e.message);}
      else put("announceStatus","Нет подтверждения. Повторите без изменения текста.");
    }finally{
      submit.disabled=false;
      $("announceTitle").readOnly=$("announceBody").readOnly=false;
    }
  };
  async function load(){
    bulletin.open=false;
    form.reset();
    resetNotice();
    const id=++generation;
    $("desk").hidden=true;
    put("notice","Обновляю данные…");
    put("stamp","");
    try{
      const [d,access]=await Promise.all([api(scope()+"counselor"),
        api(scope()+"passwords").catch(()=>({people:[]}))]);
      if(id!==generation)return;
      data=d;
      bulletin.hidden=!["draft","active"].includes(d.status);
      logins=new Map(access.people.map(p=>[p.account_id,p]));
      draw();
      put("notice",d.status==="draft"?"До старта объявления получат только уже добавленные участники. Сезон останется закрытым.":
        d.status==="active"?"":"Только просмотр. Награды доступны в активном сезоне.");
      return true;
    }catch(e){
      if(id===generation)put("notice",e.status?e.message:"Не удалось загрузить данные. Нажмите «Обновить».");
      return false;
    }
  }
  async function history(){
    const id=++historyId;
    put("history","Загрузка…");
    try{
      const page=await api(scope()+"economy/journal?account_id="+student.id);
      if(id!==historyId)return;
      put("history",page.items.length?"":"Операций пока нет.");
      for(const row of page.items.slice(0,6)){
        const box=add($("history"),"article");
        add(box,"b",signed(row.stars_delta)+" ★ · "+signed(row.rep_delta)+" REP");
        add(box,"div",row.reason||({"diary.rate":"Дневник","penalty.apply":"Штраф","penalty.refund":"Штраф отменён","case.open":"Капсула","shop.buy":"Магазин"}[row.operation]||row.operation));
        add(box,"small",new Date(row.created_at).toLocaleString("ru-RU",{timeZone:data.timezone,dateStyle:"short",timeStyle:"short"})+
          (row.staff?" · "+row.staff:""));
      }
    }catch{if(id===historyId)put("history","История недоступна.");}
  }
  function draft(){
    const kind=$("kind").value, reason=$("why").value.trim(), id=student.id;
    const stars=Number($("stars").value), rep=Number($("rep").value), amount=Number($("amount").value);
    if(kind==="redeem")return {url:"economy/coupons/redeem",body:{account_id:id},
      text:"Погасить один купон +30 минут",valid:student.coupons>0};
    if(kind==="scans")return {url:"cases/admin/grants",body:{account_ids:[id],amount,reason},
      text:"Попытки · "+student.scans+" → "+(student.scans+amount),valid:amount>0&&amount<=data.caps.scans-student.scans&&reason.length>=3};
    return {url:"economy/grant",body:{account_id:id,stars_delta:stars,rep_delta:rep,reason},
      text:"Баланс · "+(student.stars+stars)+" ★ · "+(student.rep+rep)+" REP",
      valid:stars>=0&&rep>=0&&stars+rep>0&&reason.length>=3};
  }
  function preview(){
    const kind=$("kind").value;
    for(const [key,inputs] of [["points",["rep","stars"]],["scans",["amount"]],["reason",["why"]]]){
      const hide=key==="reason"?kind==="redeem":key!==kind;
      $(key).hidden=hide;
      for(const name of inputs)$(name).disabled=hide;
    }
    const d=draft();
    put("result",d.text);
    $("submit").disabled=!d.valid;
  }
  function edit(){
    pending=null;
    $("edit").hidden=true;
    $("fields").disabled=false;
    put("submit","Проверить");
    preview();
  }
  function showAccess(){
    const entry=logins.get(student.id), button=$("reset");
    $("access").hidden=!entry;
    $("fresh").hidden=true;
    put("password","");
    delete button.dataset.sure;
    button.textContent="Новый пароль";
    button.disabled=false;
    if(!entry)return;
    put("login",entry.login);
    $("locked").hidden=!entry.locked;
  }
  $("reset").onclick=async()=>{
    const button=$("reset"), who=student;
    if(!button.dataset.sure){
      button.dataset.sure="1";
      button.textContent="Точно? Старый перестанет работать";
      setTimeout(()=>{if(button.dataset.sure&&!button.disabled){delete button.dataset.sure;button.textContent="Новый пароль";}},4000);
      return;
    }
    button.disabled=true;
    button.textContent="Меняю…";
    try{
      const result=await api(scope()+"passwords/"+who.id,{},crypto.randomUUID());
      const entry=logins.get(who.id);
      if(entry)entry.locked=false;
      showNow();
      if(student!==who||!$("card").open)return;
      showAccess();
      put("password",result.password);
      $("fresh").hidden=false;
      put("status","");
    }catch(e){
      if(student!==who)return;
      showAccess();
      put("status",e.status&&e.status<500?e.message:"Ответ не получен. Нажмите «Новый пароль» ещё раз.");
    }
  };
  $("card").addEventListener("close",()=>put("password",""));

  // Штраф: причина одним нажатием, потом одна кнопка с суммой.
  let fines=null,chosen=null,fineId=0;
  const cost=(stars,rep)=>[stars?stars+"★":"",rep?rep+" REP":""].filter(Boolean).join(" и ");
  function takes(level){
    return {stars:Math.min(level.stars,fines.left.stars,student.stars),rep:Math.min(level.rep,fines.left.rep,student.rep)};
  }
  function fineMode(on){
    chosen=null;
    $("fine").hidden=!on;
    $("fineOwn").hidden=$("fineGo").hidden=true;
    $("fineText").value="";
    put("finePreview","");
    put("fineOpen",on?"Не штрафовать":"Оштрафовать");
    $("grant").hidden=on||data.status!=="active";
    for(const b of $("fineList").querySelectorAll("button"))b.setAttribute("aria-pressed","false");
  }
  function pick(level,reason,button){
    for(const b of $("fineList").querySelectorAll("button"))b.setAttribute("aria-pressed",String(b===button));
    const own=reason===null;
    $("fineOwn").hidden=!own;
    chosen={level,reason,key:null};
    showFine();
    if(own)$("fineText").focus();
    else $("fineGo").scrollIntoView({block:"nearest"});
  }
  function showFine(){
    if(!chosen)return;
    const reason=chosen.reason??$("fineText").value.trim(), t=takes(chosen.level), sum=cost(t.stars,t.rep);
    const short=chosen.level.stars&&(t.stars<chosen.level.stars||t.rep<chosen.level.rep);
    put("finePreview",short?(sum?"Снимется меньше: дневной предел или пустой баланс.":"Списывать нечего: дневной предел или пустой баланс. Ребёнок получит только уведомление."):"");
    $("fineGo").hidden=reason.length<3;
    put("fineGo",!chosen.level.stars?"Вынести предупреждение":sum?"Снять "+sum:"Отметить без списания");
  }
  $("fineText").oninput=()=>{if(chosen)chosen.key=null;showFine();};
  $("fineOpen").onclick=()=>fineMode($("fine").hidden);
  function drawFines(){
    put("fineLeft","Сегодня с этого участника ещё можно снять "+(cost(fines.left.stars,fines.left.rep)||"0")+".");
    $("fineList").replaceChildren();
    for(const level of fines.rules.levels){
      add($("fineList"),"h4",level.title_ru+" · "+(level.stars?"−"+level.stars+"★"+(level.rep?" и −"+level.rep+" REP":""):"без списания"));
      const row=add($("fineList"),"div");
      for(const reason of [...level.reasons_ru,null]){
        const b=add(row,"button",reason??"Своя причина…");
        b.type="button";
        b.setAttribute("aria-pressed","false");
        b.onclick=()=>pick(level,reason,b);
      }
    }
    const list=$("fines");
    list.replaceChildren();
    if(fines.items.length)add(list,"h3","Штрафы");
    for(const item of fines.items.slice(0,5)){
      const box=add(list,"article");
      add(box,"b",item.reason+" · "+(item.cancelled?"отменён":cost(item.stars,item.rep)?"−"+cost(item.stars,item.rep):"без списания"));
      add(box,"small",new Date(item.at).toLocaleString("ru-RU",{timeZone:data.timezone,dateStyle:"short",timeStyle:"short"})+" · "+item.by);
      if(item.can_cancel){
        const b=add(box,"button","Отменить");
        b.type="button";
        b.onclick=()=>cancelFine(item,b);
      }
    }
  }
  async function loadFines(){
    const id=++fineId;
    fines=null;
    $("fineOpen").hidden=$("fine").hidden=true;
    $("fines").replaceChildren();
    try{
      const result=await api(scope()+"penalties?account_id="+student.id);
      if(id!==fineId)return;
      fines=result;
      drawFines();
      $("fineOpen").hidden=data.status!=="active";
      put("fineOpen","Оштрафовать");
    }catch{}   // сотрудников не штрафуют: кнопки просто нет
  }
  async function afterFine(text){
    $("card").close();
    const ok=await load();
    put("notice",text+(ok?"":" Список не обновился. Нажмите «Обновить»."));
    $("notice").scrollIntoView({block:"center"});
  }
  $("fineGo").onclick=async()=>{
    if(busy||!chosen)return;
    const who=student, reason=chosen.reason??$("fineText").value.trim();
    chosen.key??=crypto.randomUUID();
    busy=$("close").disabled=$("fineGo").disabled=$("fineOpen").disabled=true;
    put("status","Сохраняю…");
    try{
      const r=await api(scope()+"penalties",{account_id:who.id,level:chosen.level.code,reason},chosen.key);
      await afterFine(who.name+" · "+(cost(r.stars,r.rep)?"снято "+cost(r.stars,r.rep):"без списания")+" · "+reason);
    }catch(err){
      put("status",err.status&&err.status<500?err.message:"Ответ не получен. Нажмите кнопку ещё раз: дважды не снимется.");
    }finally{busy=$("close").disabled=$("fineGo").disabled=$("fineOpen").disabled=false;}
  };
  async function cancelFine(item,button){
    if(busy)return;
    if(!button.dataset.sure){button.dataset.sure="1";button.textContent="Точно отменить?";return;}
    const who=student;
    busy=$("close").disabled=button.disabled=true;
    try{
      const r=await api(scope()+"penalties/"+item.id+"/cancel",{},crypto.randomUUID());
      await afterFine(who.name+" · штраф отменён"+(cost(r.stars,r.rep)?", возвращено "+cost(r.stars,r.rep):""));
    }catch(err){
      put("status",err.status&&err.status<500?err.message:"Ответ не получен. Нажмите ещё раз.");
      button.disabled=false;
    }finally{busy=$("close").disabled=false;}
  }
  function openCard(m){
    student=m;
    showAccess();
    put("meta",group(m)+" · № "+m.id);
    put("student",m.name);
    showFace();
    put("wallet",m.stars+" ★ · "+m.rep+" REP · попытки "+m.scans+" / "+data.caps.scans);
    put("grade","Дневник сегодня · "+grade(m)+"　Купоны · "+m.coupons);
    put("status","");
    $("grant").reset();
    $("grant").hidden=data.status!=="active";
    $("kind").options[1].disabled=m.scans>=data.caps.scans;
    $("kind").options[2].disabled=!m.coupons;
    $("amount").max=data.caps.scans-m.scans;
    $("stars").max=data.caps.stars;
    $("rep").max=data.caps.rep;
    edit();
    history();
    loadFines();
    $("card").showModal();
    $("card").scrollTop=0;
  }
  $("grant").oninput=preview;
  $("grant").onsubmit=async e=>{
    e.preventDefault();
    if(busy||data.status!=="active")return;
    if(!pending){
      const d=draft();
      if(!d.valid)return;
      pending={...d,key:crypto.randomUUID()};
      $("fields").disabled=true;
      $("edit").hidden=false;
      put("result",[student.name+" № "+student.id,d.text,d.body.reason].filter(Boolean).join("\n"));
      put("submit","Подтвердить");
      return;
    }
    busy=$("close").disabled=$("edit").disabled=$("submit").disabled=true;
    put("status","Сохраняю…");
    try{
      const r=await api(scope()+pending.url,pending.body,pending.key);
      const note=student.name+" · "+(r.results?"Выдано попыток · "+r.results[0].granted:
        r.wallet?signed(r.stars_delta)+" ★ · "+signed(r.rep_delta)+" REP":"Купон погашен. Осталось "+r.quantity);
      pending=null;
      $("card").close();
      const ok=await load();
      put("notice",note+(ok?"":" Список не обновился. Нажмите «Обновить»."));
      $("notice").scrollIntoView({block:"center"});
    }catch(err){
      put("status",err.status&&err.status<500?err.message:"Ответ не получен. Повторите подтверждение с теми же данными.");
    }finally{busy=$("close").disabled=$("edit").disabled=$("submit").disabled=false;}
  };
  $("card").oncancel=e=>{if(busy)e.preventDefault();};
  $("edit").onclick=edit;
  $("close").onclick=()=>$("card").close();
  $("squad").onchange=$("query").oninput=showPeople;
  for(const b of $("tabs").children)b.onclick=()=>{filter=b.value;showPeople();};
  $("refresh").onclick=load;
  $("season").onchange=()=>{filter="all";$("query").value=$("squad").value="";load();};
  async function start(){
    const ctx=await api("/api/v4/cases/context"), options=ctx.seasons.filter(s=>s.can_manage);
    if(!options.length){put("notice","Панель доступна только организаторам поездки.");return;}
    const sid=new URLSearchParams(location.search).get("season");
    const current=options.find(s=>String(s.id)===sid)||options.find(s=>s.status==="active")||options[0];
    for(const s of options)$("season").add(new Option(s.name,s.id,false,s===current));
    $("picker").hidden=false;
    $("season").hidden=options.length<2;
    await load();
  }
  window.addEventListener("pageshow",e=>{if(e.persisted)location.reload();});
  start().catch(e=>put("notice",e.status?e.message:"Обновите страницу для повторного входа."));
})();
