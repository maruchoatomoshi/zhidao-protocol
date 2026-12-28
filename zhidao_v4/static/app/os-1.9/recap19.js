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
  dialog>canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;filter:hue-rotate(calc((var(--h) - 200)*1deg));transition:filter .9s}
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
  main .poster{position:static;display:block;height:auto;max-height:calc(100% - 54px);width:auto;max-width:100%;aspect-ratio:9/16;object-fit:contain;border-radius:15px;box-shadow:0 0 0 1px #b7eeff55,0 6px 32px #001d6070}
  main .orb{background:radial-gradient(ellipse at 25% 22%,white,transparent 35%),radial-gradient(ellipse at 65% 90%,#0201c7,transparent 45%),linear-gradient(33deg,#244eff 18%,#00caff 44%,#b9fcff 58%,white 72%);box-shadow:inset 0 -4px 10px #7dfaff,inset 0 0 16px white,0 0 55px #004bff88}
  main .intro{font-size:min(8vw,6vh,76px);letter-spacing:-.055em}
  header button{font-size:15px}main button{height:50px;padding:0 26px}
  main small{text-transform:none;letter-spacing:0}
  @media(max-width:460px){header{font-size:10px;gap:4px}header button{min-width:35px;height:35px}}
  </style><dialog aria-label="Итоги поездки"><canvas aria-hidden="true"></canvas>
  <header><b>ZHIDAO <span> / REWIND</span></b><button id="mute" aria-label="Музыка">♫</button><button id="full" aria-label="Во весь экран">⛶</button><button id="auto" aria-label="Автопоказ">▷</button><button id="exit" aria-label="Закрыть">×</button></header>
  <main aria-live="polite"></main><footer><button id="prev" aria-label="Назад">‹</button><nav></nav><button id="next" aria-label="Дальше">›</button></footer></dialog>`;
  const $ = s=>root.querySelector(s), dialog=$("dialog"), main=$("main"), canvas=$("canvas");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let slides=[], step=0, ticket=0, timer, frame, playing=false, data, title;
  const music=new Audio();music.preload="none";music.src="audio19/rewind.mp3";
  music.loop=true;music.volume=.42;
  let release,musicStarted=false;
  function syncMusic(){
    $("#mute").textContent=music.paused?"▷♫":"♫";
    $("#mute").ariaLabel=music.paused?"Включить музыку":"Выключить музыку";
  }
  music.onplay=music.onpause=syncMusic;
  $("#mute").onclick=()=>{
    musicStarted=true;if(!music.paused){music.pause();return}
    if(window.Sound19 && !window.Sound19.volume("music")){
      $("#mute").textContent="Звук в ОС";
      setTimeout(syncMusic,2200);return;
    }
    music.play().catch(syncMusic);
  };
  $("#full").hidden=!document.fullscreenEnabled;
  if(!document.fullscreenEnabled)$("#full").style.display="none";
  let expanded=false;
  $("#full").onclick=async()=>{
    try{
      if(document.fullscreenElement){await document.exitFullscreen();expanded=false}
      else{await document.documentElement.requestFullscreen();expanded=true}
    }catch{$("#full").style.display="none"}
  };
  function build(d){
    const rows=[];
    const add=(...row)=>rows.push(row);
    add(200,d.season,"Это твои итоги, "+d.name,"","");
    if(d.earned>0) add(175,"Звёзды","За поездку заработано",d.earned+" ★","А теперь посмотрим, сколько ушло…");
    if(d.spent>0) add(172,"Расходы","Всего потрачено",d.spent+" ★",d.spent>=d.earned && d.earned?"Звёзды зашли в кошелёк просто поздороваться.":"У звёзд тоже были планы на отпуск.");
    else if(d.earned>0) add(165,"Расходы","Всего потрачено","0 ★","Магазин до сих пор ждёт.");
    if(d.earned>d.spent && d.spent>0 && d.earned-d.spent<d.earned*.1)
      add(170,"Финансовая подушка","Разница между заработком и расходами",(d.earned-d.spent)+" ★","Подушка получилась походная.");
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
    add(200,"","","","");
    return rows;
  }
  function waves(c,t){
    const W=c.width,H=c.height,g=c.getContext("2d"),b=document.createElement("canvas");
    g.save();
    g.globalCompositeOperation='source-over';g.fillStyle='#010208';g.fillRect(0,0,W,H);
for(let j=0;j<98;j++){const x=(j*731%997)/997,y=(j*479%953)/953,z=j%7/7;g.fillStyle='rgba(185,222,255,'+(.28+.23*Math.sin(t+z*31))+')';g.fillRect(x*W,y*H,1+z,1+z)}
g.globalCompositeOperation='lighter';
for(let k=0;k<4;k++){
let path=new Path2D(),pts=[];
for(let j=0;j<=144;j++){let x=j/144,f=x*2-1,y=.91-(W>H?.31:.21)*f*f+.069*Math.sin(9*x+t+k*1.42)+.028*Math.cos(17*x-t*1.3+k)+.04*Math.sin(4*x+t);pts.push(y);path.lineTo(x*W,y*H)}
for(let [width,color] of [[.35,'#0015ff24'],[.15,'#003bff40'],[.055,'#007fff38'],[.013,'#29eaff45']]){b.width=240;b.height=140;let p=b.getContext('2d');p.scale(240/W,140/H);p.strokeStyle=color;p.lineWidth=H*width;p.filter='blur('+Math.max(1,width*58)+'px)';p.stroke(path);g.drawImage(b,0,0,W,H);g.filter='none'}
for(let l=-15;l<=15;l++){g.beginPath();for(let j=0;j<=144;j++){let x=j/144;g.lineTo(x*W,H*(pts[j]+l*.004*Math.sin(x*7+k+t*.7+l*.03)))}g.strokeStyle=l===0?'#abffffa0':'#52cdff26';g.lineWidth=l===0?1.6:.8;g.stroke()}}
    g.restore();
  }
  window.addEventListener("resize",()=>{if(dialog.open&&reduced.matches)animate(last+60)});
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
  // Один и тот же холст для предпросмотра и загрузки.
  function poster(d,rank){
    const c=document.createElement("canvas");c.width=1080;c.height=1920;
    waves(c,2);
    const g=c.getContext("2d");
    const cyan="#80faff", ice="#c1d7fb";
    const draw=(s,x,y,size,max=900,color="white",weight=500,align="center")=>{
      const str=String(s);
      do{g.font=weight+" "+size--+"px DejaVu Sans, Arial, sans-serif"}while(size>26&&g.measureText(str).width>max);
      g.fillStyle=color;g.textAlign=align;g.fillText(str,x,y,max);
    };
    function spark(x,y,r){
      g.beginPath();g.moveTo(x,y-r);
      for(let j=0;j<4;j++){
        const a=j*Math.PI/2;
        g.quadraticCurveTo(x+r*.12*(Math.cos(a)+Math.sin(a)),y+r*.12*(Math.sin(a)-Math.cos(a)),x+r*Math.cos(a),y+r*Math.sin(a));
      }
      g.fillStyle="#efffff";g.fill();
    }
    const shade=g.createLinearGradient(0,900,0,1640);
    shade.addColorStop(0,"#01020800");shade.addColorStop(.62,"#030921bd");shade.addColorStop(1,"#01020800");
    g.fillStyle=shade;g.fillRect(0,900,1080,740);
    const halo=g.createRadialGradient(540,390,70,540,390,565);
    halo.addColorStop(0,"#058fffaa");halo.addColorStop(.45,"#243ef955");halo.addColorStop(1,"#13046000");
    g.fillStyle=halo;g.fillRect(0,0,1080,960);
    draw("ZHIDAO   /   REWIND",68,99,34,420,"white",700,"left");
    draw(d.season,1012,99,34,480,cyan,500,"right");
    const rim=g.createLinearGradient(134,0,940,0);
    ["#5770ff22",cyan,"#fcfeff","#937dff","#396aff22"].forEach((v,i)=>rim.addColorStop(i/4,v));
    function orbit(start){
      g.beginPath();g.ellipse(540,387,376,74,-.33,start,start+Math.PI);
      g.strokeStyle=rim;g.lineWidth=4;g.stroke();
    }
    orbit(Math.PI);
    const orb=g.createRadialGradient(493,266,13,540,385,191);
    ["#ffffff","#bffeff","#05cdfc","#2264ff","#08139b","#59dfff"].forEach((v,i)=>orb.addColorStop([0,.34,.56,.72,.94,1][i],v));
    g.beginPath();g.arc(540,385,190,0,7);g.fillStyle=orb;g.fill();
    g.save();g.clip();
    for(let j=0;j<33;j++){
      g.beginPath();g.moveTo(342,338+j*2);g.bezierCurveTo(511,285+j*3,548,577-j*3,754,378+j*2);
      g.strokeStyle="#b7ffff40";g.stroke();
    }
    g.restore();orbit(0);spark(811,253,29);spark(280,546,19);spark(222,359,9);spark(740,517,11);
    draw(d.name,540,726,118,922,"white",700);
    draw(rank,540,803,48,920,cyan);
    const stats=[
      [d.earned,"Звёзд получено"],[d.games,"Участий в играх"],[d.rep,"Репутация"],
      [d.capsules,"Открыто капсул"],[d.purchases,"Покупок"],[d.diary_top,"Дней на 3 звезды"],
      [d.kinds,"Разных игр"],[d.diary_days,"Оценок"],[d.spent,"Звёзд потрачено"]
    ].filter(([n])=>n>0).slice(0,6);
    const rows=stats.length>3?2:1;
    for(let r=0;r<rows;r++){
      const items=stats.slice(r*3,r*3+3);
      items.forEach(([n,s],i)=>{
        const x=540+972/items.length*(i-(items.length-1)/2),y=rows===1?1060:974+r*169;
        draw(n.toLocaleString("ru-RU"),x,y,84,290,"white",700);
        draw(s,x,y+52,31,302,ice);
      });
    }
    const highlights=[["ИГРА ПОЕЗДКИ",d.favorite],["ЛУЧШАЯ НАХОДКА",d.best]].filter(x=>x[1]);
    if(!stats.length)draw("海南 · До встречи!",540,1075,68);
    if(!highlights.length)highlights.push(["海南","Спасибо за эту поездку!"]);
    g.fillStyle=rim;g.fillRect(52,864,976,2);g.fillRect(52,1258,976,2);
    highlights.forEach(([key,val],i)=>{
      const x=540+478*(i-(highlights.length-1)/2),width=highlights.length===2?438:910;
      draw(key,x,1348,26,width,cyan,700);draw(val,x,1419,46,width,"white",700);
    });
    return c;
  }
  function save(c){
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
    if(end){
      const card=poster(data,title);card.className="poster";card.ariaLabel="Памятная карточка "+data.name;
      main.append(card);put("button","Сохранить PNG").onclick=()=>save(card);
    }else if(!step){
      put("div","","orb");put("h1",q,"intro");
      put("button","▶  Смотреть").onclick=()=>{playing=true;paint(1)};
    }else{
    put("small",category);put("h1",q);put("strong",value,String(value).length>5?"long":"");
    if(caption)put("p",caption);
    if(step===slides.length-2)put("button","Моя карточка").onclick=()=>paint(step+1);
    }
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
      
      if(step===1 && !musicStarted){
        musicStarted=true;
        if(music.paused && (!window.Sound19 || window.Sound19.volume("music")))music.play().catch(syncMusic);
      }
      if(!step){music.pause();music.currentTime=0;musicStarted=false}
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
    ticket++;music.pause();music.currentTime=0;musicStarted=false;release?.();release=null;music.volume=.42;
    if(expanded&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    expanded=false;clearTimeout(timer);cancelAnimationFrame(frame);
    playing=false;slides=[];data=null;start=null;
    main.replaceChildren();dialog.close();
  }
  dialog.oncancel=e=>{e.preventDefault();close()};
  async function open(context){
    close();const mine=ticket;
    release=window.Sound19?.media(music,"music");syncMusic();dialog.showModal();last=-100;animate(0);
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
