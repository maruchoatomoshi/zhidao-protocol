"use strict";

// ZHIDAO Rewind: итоги поездки слайдами поверх живых волн, в конце памятная
// карточка. Все цифры считает сервер (pulse.py, GET /api/v4/seasons/{id}/recap).
// Оформление — rewind19.css внутри теневого дерева, чтобы стили ОС не мешали.

window.Recap19 = (() => {
  const dialog = document.createElement("dialog");
  dialog.id = "recap19";
  dialog.setAttribute("aria-label", "Итоги поездки");
  const host = document.createElement("div");
  dialog.append(host);
  document.body.append(dialog);
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<link rel="stylesheet" href="rewind19.css?v=2ec31ab3">
  <div class="stage"><canvas aria-hidden="true"></canvas>
  <header><b>ZHIDAO <span> / REWIND</span></b><button id="mute" type="button" aria-label="Музыка">♫</button><button id="full" type="button" aria-label="Во весь экран">⛶</button><button id="auto" type="button" aria-label="Автопоказ">▷</button><button id="exit" type="button" aria-label="Закрыть">×</button></header>
  <main aria-live="polite"></main><footer><button id="prev" type="button" aria-label="Назад">‹</button><nav></nav><button id="next" type="button" aria-label="Дальше">›</button></footer></div>`;
  const $ = s => root.querySelector(s), stage = $(".stage"), main = $("main"), canvas = $("canvas");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let slides = [], step = 0, ticket = 0, timer, frame, playing = false, data, title;
  const music = new Audio(); music.preload = "none"; music.src = "audio19/rewind.mp3?v=1";
  // Канал «Музыка» в ОС изначально на нуле, а это финальный показ по нажатию:
  // слушаемся общей громкости и общего выключения звука («manual»).
  music.loop = true; music.volume = .85;
  let release, musicStarted = false;
  function syncMusic() {
    $("#mute").textContent = music.paused ? "▷♫" : "♫";
    $("#mute").ariaLabel = music.paused ? "Включить музыку" : "Выключить музыку";
  }
  music.onplay = music.onpause = syncMusic;
  $("#mute").onclick = () => {
    musicStarted = true; if (!music.paused) { music.pause(); return; }
    if (window.Sound19 && !window.Sound19.volume("manual")) {
      $("#mute").textContent = "Звук в ОС";
      setTimeout(syncMusic, 2200); return;
    }
    music.play().catch(syncMusic);
  };
  if (!document.fullscreenEnabled) $("#full").style.display = "none";
  let expanded = false;
  $("#full").onclick = async () => {
    try {
      if (document.fullscreenElement) { await document.exitFullscreen(); expanded = false; }
      else { await document.documentElement.requestFullscreen(); expanded = true; }
    } catch { $("#full").style.display = "none"; }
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
  // Свечение всех волн собирается на одном маленьком холсте и растягивается на
  // экран один раз за кадр: шестнадцать растягиваний телефон не тянул.
  // На айфонах холст не умеет filter: размытие там даёт тень от линии,
  // нарисованной за краем холста.
  const canBlur = "filter" in CanvasRenderingContext2D.prototype;
  const layer = document.createElement("canvas");
  layer.width = 240; layer.height = 140;
  const GLOW = [[.35, "#0015ff24"], [.15, "#003bff40"], [.055, "#007fff38"], [.013, "#29eaff45"]];
  function waves(c, t) {
    const W = c.width, H = c.height, g = c.getContext("2d");
    const paths = [], points = [];
    for (let k = 0; k < 4; k++) {
      const path = new Path2D(), pts = [];
      for (let j = 0; j <= 144; j++) {
        const x = j / 144, f = x * 2 - 1, y = .91 - (W > H ? .31 : .21) * f * f + .069 * Math.sin(9 * x + t + k * 1.42) + .028 * Math.cos(17 * x - t * 1.3 + k) + .04 * Math.sin(4 * x + t);
        pts.push(y); path.lineTo(x * W, y * H);
      }
      paths.push(path); points.push(pts);
    }
    const p = layer.getContext("2d");
    p.setTransform(1, 0, 0, 1, 0, 0); p.clearRect(0, 0, 240, 140);
    p.scale(240 / W, 140 / H); p.globalCompositeOperation = "lighter"; p.lineJoin = "round";
    if (!canBlur) { p.translate(-2 * W, 0); p.shadowOffsetX = 480; }   // с запасом: концы толстых линий не должны выглядывать
    for (const path of paths) for (const [width, color] of GLOW) {
      const blur = Math.max(1, width * 58);
      p.lineWidth = H * width;
      if (canBlur) { p.filter = "blur(" + blur + "px)"; p.strokeStyle = color; }
      else { p.shadowBlur = blur * 2; p.shadowColor = color; p.strokeStyle = color.slice(0, 7); }
      p.stroke(path);
    }
    g.save();
    g.globalCompositeOperation = "source-over"; g.fillStyle = "#010208"; g.fillRect(0, 0, W, H);
    for (let j = 0; j < 98; j++) {
      const x = (j * 731 % 997) / 997, y = (j * 479 % 953) / 953, z = j % 7 / 7;
      g.fillStyle = "rgba(185,222,255," + (.28 + .23 * Math.sin(t + z * 31)) + ")"; g.fillRect(x * W, y * H, 1 + z, 1 + z);
    }
    g.globalCompositeOperation = "lighter";
    g.drawImage(layer, 0, 0, W, H);
    points.forEach((pts, k) => {
      for (let l = -15; l <= 15; l++) {
        g.beginPath();
        for (let j = 0; j <= 144; j++) { const x = j / 144; g.lineTo(x * W, H * (pts[j] + l * .004 * Math.sin(x * 7 + k + t * .7 + l * .03))); }
        g.strokeStyle = l === 0 ? "#abffffa0" : "#52cdff26"; g.lineWidth = l === 0 ? 1.6 : .8; g.stroke();
      }
    });
    g.restore();
  }
  window.addEventListener("resize", () => { if (dialog.open && reduced.matches) animate(last + 60); });
  let last = -100;
  function animate(ms) {
    if (!dialog.open) return;
    if (ms - last > 48) {
      last = ms;
      const scale = Math.min(1.5, 1000 / Math.max(stage.clientWidth, stage.clientHeight));
      canvas.width = stage.clientWidth * scale; canvas.height = stage.clientHeight * scale;
      waves(canvas, ms * .00062);
    }
    if (!reduced.matches) frame = requestAnimationFrame(animate);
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
  // Телефон умеет «Поделиться → Сохранить»; где нет — обычное скачивание.
  // Картинку готовим заранее: «Поделиться» работает только сразу после нажатия.
  let picture = null;
  function prepare(c) {
    picture = null;
    c.toBlob(blob => { picture = blob; }, "image/png");
  }
  async function save(c) {
    const file = picture && new File([picture], "ZHIDAO-Rewind.png", { type: "image/png" });
    if (file && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; }
      catch (error) { if (error?.name === "AbortError") return; }
    }
    const a = document.createElement("a");
    a.download = "ZHIDAO-Rewind.png";
    a.href = picture ? URL.createObjectURL(picture) : c.toDataURL();
    a.click();
    if (picture) setTimeout(() => URL.revokeObjectURL(a.href), 10000);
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
      main.append(card);prepare(card);put("button","Сохранить PNG").onclick=()=>save(card);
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
        if(music.paused && (!window.Sound19 || window.Sound19.volume("manual")))music.play().catch(syncMusic);
      }
      if(!step){music.pause();music.currentTime=0;musicStarted=false}
    }
  }
  $("#auto").onclick = () => { playing = !playing; if (playing && (!step || step === slides.length - 1)) paint(1); else schedule(); };
  $("#prev").onclick = () => paint(step - 1);
  $("#next").onclick = () => paint((step + 1) % slides.length);
  $("#exit").onclick = close;
  let start;
  stage.onpointerdown = e => { start = e.target.closest("button") ? null : e.clientX; };
  stage.onpointerup = e => { if (start != null && Math.abs(start - e.clientX) > 40) paint(step + Math.sign(start - e.clientX)); start = null; };
  stage.onkeydown = e => {
    e.stopPropagation();
    if (e.key === "ArrowRight") paint(step + 1);
    if (e.key === "ArrowLeft") paint(step - 1);
  };
  dialog.onclick = e => e.stopPropagation();
  // Музыка из плеера не должна звучать поверх.
  const hush = on => window.dispatchEvent(new CustomEvent("rewind19", { detail: on }));
  function cleanup() {
    ticket++; music.pause(); music.currentTime = 0; musicStarted = false; release?.(); release = null; music.volume = .85;
    if (expanded && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    expanded = false; clearTimeout(timer); cancelAnimationFrame(frame);
    playing = false; slides = []; data = null; start = null; picture = null;
    main.replaceChildren(); hush(false);
  }
  function close() {
    cleanup();
    if (dialog.open) dialog.close();
  }
  dialog.oncancel = e => { e.preventDefault(); close(); };
  dialog.addEventListener("close", () => { if (!dialog.open) cleanup(); });
  async function open(context) {
    close(); const mine = ticket;
    hush(true);
    release = window.Sound19?.media(music, "manual"); syncMusic(); dialog.showModal(); last = -100; animate(0);
    $("footer").style.visibility = $("#auto").style.visibility = "hidden";
    main.textContent = "Собираем воспоминания…";
    try {
      const d = await context.load();
      if (mine !== ticket) return;
      data = d; slides = build(d); paint(0);
      $("footer").style.visibility = $("#auto").style.visibility = "visible";
      main.querySelector("button").focus();
    } catch (error) {
      if (mine !== ticket) return;
      main.textContent = error?.detail || "Нет связи. Попробуй позже.";
      const retry = document.createElement("button"); retry.type = "button"; retry.textContent = "Повторить"; retry.onclick = () => open(context); main.append(retry);
    }
  }
  return { open, close };
})();
