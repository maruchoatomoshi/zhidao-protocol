"use strict";
window.Recap19 = (() => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = host.attachShadow({mode:"open"});
  root.innerHTML = `<style>
  dialog{margin:auto;border:none;padding:0;width:100%;height:100%;max-width:none;max-height:none;background:#01030c;color:white;font:16px Arial,sans-serif;touch-action:none;user-select:none}
  dialog[open],main,header,footer,button,nav{display:flex;align-items:center;justify-content:center}
  dialog[open],main{flex-direction:column;text-align:center}
  dialog::backdrop{background:black}
  canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;filter:hue-rotate(calc((var(--h) - 200)*1deg));transition:filter .9s}
  header,footer{position:absolute;left:4%;right:4%;gap:8px}
  header{top:max(12px,env(safe-area-inset-top));font-size:12px;letter-spacing:.08em}
  header b{margin-right:auto}header span{color:#b7d6ff}
  footer{bottom:max(16px,env(safe-area-inset-bottom))}
  nav{gap:4px;flex:1;max-width:270px}
  i{background:#ffffff69;height:4px;flex:1;max-width:7px;border-radius:6px;transition:.3s}
  i.on{background:white;flex:4;max-width:26px;box-shadow:0 0 8px white}
  button{font:20px Arial;color:white;border:1px solid #ffffff40;border-radius:40px;background:#02082090;min-width:40px;height:40px;cursor:pointer}
  button:disabled{opacity:.35}
  main{position:relative;width:91%;height:calc(100% - 150px);gap:min(2.4vh,22px);overflow-wrap:anywhere}
  small{font-size:clamp(13px,2vh,19px);letter-spacing:.1em;color:hsl(var(--h) 95% 81%);text-transform:uppercase}
  h1,p{margin:0;text-wrap:balance;max-width:24em;font-weight:400}
  h1{font-size:min(7vw,5vh,54px);letter-spacing:-.04em}
  strong{font-size:min(24vw,21vh,160px);letter-spacing:-.055em;line-height:1.05;background:linear-gradient(white 25%,hsl(var(--h) 100% 75%));background-clip:text;color:transparent;max-width:100%;padding:0 .08em .1em}
  strong.long{font-size:min(11vw,10vh,88px)}
  p{font-size:min(5vw,3vh,25px);text-shadow:0 2px 8px #000;line-height:1.3}
  main button{background:white;color:#041035;font:bold 15px Arial;padding:0 21px;min-height:39px}
  .orb{width:min(28vw,16vh);aspect-ratio:1;border-radius:50%;background:radial-gradient(at 37% 14%,white 6%,#7affff 32%,#166bff 58%,#07018a 78%,cyan);box-shadow:0 0 45px #006eff94,inset 0 0 11px #fff;animation:float 4s infinite alternate}
  @keyframes float{to{transform:translateY(-8px) rotate(40deg)}}
  @keyframes rise{from{opacity:0;transform:translateY(12px)}}
  @media(prefers-reduced-motion:no-preference){main>*{animation:rise .45s both}main strong{animation-delay:.55s}main p{animation-delay:1.1s}}
  @media(max-height:450px){main{height:calc(100% - 106px);gap:5px}header{top:5px}footer{bottom:5px}}
  </style><dialog aria-label="Итоги поездки"><canvas aria-hidden="true"></canvas>
  <header><b>ZHIDAO <span> / REWIND</span></b><button id="auto" aria-label="Автопоказ">▷</button><button id="exit" aria-label="Закрыть">×</button></header>
  <main aria-live="polite"></main><footer><button id="prev" aria-label="Назад">‹</button><nav></nav><button id="next" aria-label="Дальше">›</button></footer></dialog>`;
  const $ = s=>root.querySelector(s), dialog=$("dialog"), main=$("main"), canvas=$("canvas");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let slides=[], step=0, ticket=0, timer, frame, playing=false, sound, data, title;
  function build(d){
    const rows=[];
    const add=(...row)=>rows.push(row);
    add(200,"海南 · "+d.season,"Это твои итоги",d.name,"");
    if(d.earned>0) add(175,"Звёзды","За поездку заработано",d.earned+" ★","Звёзды с неба сами не падают.");
    if(d.spent>0) add(172,"Расходы","Всего потрачено",d.spent+" ★","У звёзд тоже были планы на отпуск.");
    else if(d.earned>0) add(165,"Расходы","Всего потрачено","0 ★","Магазин до сих пор ждёт.");
    if(d.purchases) add(325,"Магазин","Покупок за поездку",d.purchases,d.purchases>4?"«Я просто посмотреть» — любимая фраза кассира.":"Чек оставить?");
    if(d.capsules) add(34,"Капсулы","Открыто капсул",d.capsules,d.capsules>3?"Ещё одну. Точно последнюю.":"Щёлк!");
    if(d.best) add(39,"Коллекция","Лучшая находка",d.best,"Вот что было внутри.");
    if(d.games){
      add(262,"Игры","Участий в играх",d.games,"Комната или день Захвата считаются за одно участие.");
      if(d.kinds>1)add(267,"Игры","Разных игр опробовано",d.kinds,"А куда тянуло больше всего?");
      if(d.favorite)add(280,"Игры","Чаще всего в твоём расписании",d.favorite,"Реванш считается частью культурной программы.");
    }
    if(d.diary_days)add(151,"Дневник","Оценок за поездку",d.diary_days,"У этой поездки есть своя история.");
    if(d.diary_top)add(150,"Дневник","Дней на три звезды",d.diary_top,"★ ★ ★");
    if(d.rep>0)add(212,"Репутация","Твой результат",d.rep+" REP","Эту цифру в магазине не потратишь.");
    if(d.place&&d.rep>0)add(224,"Первая десятка","Твоё место в рейтинге","№ "+d.place,"");
    title=d.kinds>=3?"Исследователь игр":d.best?"Коллекционер":d.diary_top?"Звёздный хронист":d.games?"Игрок":d.earned&&!d.spent?"Хранитель звёзд":"Путешественник";
    add(189,"Твоё звание","Протокол запомнит тебя так",title,"");
    add(22,"海南 · 再见","Система закроется. Воспоминания останутся.","До встречи!","谢谢你。Спасибо за эту поездку.");
    return rows;
  }
  function waves(c,t){
    const g=c.getContext("2d"),w=c.width,h=c.height;
    g.fillStyle="#01030c";g.fillRect(0,0,w,h);
    for(let j=0;j<85;j++){
      g.fillStyle="rgba(190,222,255,"+(.32+.26*Math.sin(j+t))+")";
      g.fillRect((j*731%997)*w/997,(j*479%953)*h/953,2,2);
    }
    g.save();g.globalCompositeOperation="lighter";
    for(let k=0;k<3;k++){
      const line=new Path2D();
      for(let x=0;x<=1.01;x+=.01){
        const y=.925-(w>h?.29:.16)*(2*x-1)**2+.057*Math.sin(x*10+t+k*1.6)+.024*Math.cos(17*x-t+k);
        line.lineTo(x*w,y*h);
      }
      for(const [width,color] of [[.085,"#0033ff52"],[.023,"#007aff80"],[.003,"#52caffbb"]]){
        g.strokeStyle=color;g.shadowColor=color;g.shadowBlur=width*h;
        g.lineWidth=Math.max(1,width*h);g.stroke(line);
      }
      g.shadowBlur=0;g.lineWidth=1;g.strokeStyle="#77eeff44";
      for(let i=-6;i<=6;i++){g.save();g.transform(1,i*.007*h/w,0,1,0,-i*.003*h);g.stroke(line);g.restore()}
    }
    g.restore();
  }
  let last=-100;
  function animate(ms){
    if(!dialog.open)return;
    if(ms-last>48){
      last=ms;
      const scale=Math.min(1.5,1000/Math.max(dialog.clientWidth,dialog.clientHeight));
      canvas.width=dialog.clientWidth*scale;canvas.height=dialog.clientHeight*scale;
      waves(canvas,ms*.00062);
    }
    if(!reduced.matches)frame=requestAnimationFrame(animate);
  }
  function save(){
    const c=document.createElement("canvas");c.width=1080;c.height=1920;waves(c,2);
    const g=c.getContext("2d");g.textAlign="center";g.fillStyle="white";
    ["ZHIDAO  /  REWIND",data.season,data.name,title,"海南  ·  谢谢你"].forEach((x,i)=>{
      g.font=[44,50,114,76,48][i]+"px Arial";g.fillText(x,540,[176,550,835,1000,1390][i],940);
    });
    const a=document.createElement("a");a.download="ZHIDAO-Rewind.png";a.href=c.toDataURL();a.click();
  }
  function schedule(){
    clearTimeout(timer);
    $("#auto").textContent=playing?"Ⅱ":"▷";
    $("#auto").ariaLabel=playing?"Пауза":"Автопоказ";
    if(playing)timer=setTimeout(()=>paint(step+1),6100);
  }
  function paint(i){
    if(!slides.length)return;
    step=Math.max(0,Math.min(i,slides.length-1));
    const end=step===slides.length-1;
    if(end)playing=false;
    const [h,category,q,value,caption]=slides[step];
    dialog.style.setProperty("--h",h);
    main.replaceChildren();
    function put(tag,text,cls=""){
      const el=document.createElement(tag);el.className=cls;el.textContent=text;main.append(el);return el;
    }
    if(!step)put("div","","orb");
    put("small",category);put("h1",q);put("strong",value,String(value).length>5?"long":"");
    if(caption)put("p",caption);
    if(!step)put("button","Смотреть  ▶").onclick=()=>{playing=true;paint(1)};
    if(end)put("button","Сохранить карточку").onclick=save;
    for(const el of main.querySelectorAll("strong,h1,p,small")){
      let size=parseFloat(getComputedStyle(el).fontSize);
      while(main.scrollHeight>main.clientHeight && size>14 && el.matches("strong,h1,p,small")){
        size-=2;el.style.fontSize=size+"px";
      }
    }
    $("nav").replaceChildren(...slides.map((_,j)=>{const dot=document.createElement("i");if(j===step)dot.className="on";return dot}));
    $("#prev").disabled=!step;
    $("#next").textContent=end?"↻":"›";$("#next").ariaLabel=end?"Сначала":"Дальше";
    schedule();
    if(step===1||end||step===0){
      sound?.abort();sound=new AbortController();
      if(step)window.Sound19?.play(end?"asya":"jade",false,0,sound.signal);
    }
  }
  $("#auto").onclick=()=>{playing=!playing;if(playing&&(!step||step===slides.length-1))paint(1);else schedule()};
  $("#prev").onclick=()=>paint(step-1);
  $("#next").onclick=()=>paint((step+1)%slides.length);
  $("#exit").onclick=close;
  let start;
  dialog.onpointerdown=e=>{start=e.target.closest("button")?null:e.clientX};
  dialog.onpointerup=e=>{if(start!=null&&Math.abs(start-e.clientX)>40)paint(step+Math.sign(start-e.clientX));start=null};
  dialog.onclick=e=>e.stopPropagation();
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==="ArrowRight")paint(step+1);
    if(e.key==="ArrowLeft")paint(step-1);
  };
  function close(){
    ticket++;sound?.abort();clearTimeout(timer);cancelAnimationFrame(frame);
    playing=false;slides=[];data=null;start=null;
    main.replaceChildren();dialog.close();
  }
  dialog.oncancel=e=>{e.preventDefault();close()};
  async function open(context){
    close();const mine=ticket;
    dialog.showModal();last=-100;animate(0);
    $("footer").style.visibility=$("#auto").style.visibility="hidden";
    main.textContent="Собираем воспоминания…";
    try{
      const d=await context.load();
      if(mine!==ticket)return;
      data=d;slides=build(d);paint(0);
      $("footer").style.visibility=$("#auto").style.visibility="visible";
      main.querySelector("button").focus();
    }catch(error){
      if(mine!==ticket)return;
      main.textContent=error?.detail||"Нет связи. Попробуй позже.";
      const retry=document.createElement("button");retry.textContent="Повторить";retry.onclick=()=>open(context);main.append(retry);
    }
  }
  return {open,close};
})();
