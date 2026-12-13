const shelf=[
 ['agent','Тайный агент','秘密特工','ТАЙНЫЙ|АГЕНТ','@cover-agent.webp','36%','#4de2ff','Личная миссия','Выполни миссию, не выдав себя.','Найди указанного участника. Выполни миссию из досье так, чтобы он не догадался о твоей роли. В демо можно изучить три миссии.','Открыть досье'],
 ['fault','Сбой системы','系统故障','СБОЙ|СИСТЕМЫ','@cover-outage.webp','62%','#bb9bff','Тренировка','Восстанови четыре модуля до конца отсчёта.','Техник видит панель, а эксперты читают инструкцию. Договоритесь, что нажать. Для знакомства есть одиночная тренировка без таймера.','Запустить'],
 ['customs','Контрабанда','海关检查','КОНТРАБАНДА','@cover-smuggle.webp','44%','#ffad5c','Сцена таможни','Проверь декларацию купца в порту Хайнаня.','Купец объявляет содержимое сумки. Таможенник решает, довериться ему или проверить груз. Демо показывает сцену досмотра с двух точек зрения.','На таможню'],
 ['royale','Протокол 60','大逃杀','ПРОТОКОЛ|60','@cover-royale.webp','50%','#ffd665','Тренировка','Выбери перевод. Первая ошибка завершает забег.','В поездке ведущий собирает общее лобби. Здесь можно потренироваться одному. Ответь на шесть вопросов без ошибки. Звёзды в тренировке не списываются.','Тренироваться'],
 ['spy','Шпион Протокола','间谍','ШПИОН|ПРОТОКОЛА','@cover-spy.webp','48%','#57efff','За столом','Задавай вопросы и найди того, кто не знает место.','Один игрок создаёт комнату и передаёт код остальным. Всем, кроме шпиона, открывается одно место. Слушайте ответы и решайте, кого подозревать.','4–8 игроков · 5–12 минут'],
 ['cipher','Шифровальщики','密码','ШИФРОВАЛЬЩИКИ','@cover-cipher.webp','49%','#ff92ee','За столом','Найди слова своей команды по подсказке капитана.','Две команды видят 25 китайских слов. Капитан называет одно слово и число. Его команда открывает подходящие клетки, стараясь обойти вирус.','4–8 игроков · две команды'],
 ['capture','Захват кампуса','占领校园','ЗАХВАТ|КАМПУСА','@cover-capture.webp','47%','#6effc3','Фракции','Возьми под контроль точки кампуса вместе с командой.','В игровое окно подойди к точке на карте и ответь на вопрос по китайскому. Участник другой фракции может вызвать тебя на дуэль. Демоверсия не запрашивает геолокацию.','Три фракции · нужен GPS'],
 ['zombie','Зомби-протокол','丧尸','ЗОМБИ|ПРОТОКОЛ','@cover-zombie.webp','60%','#bdff61','Общий раунд','Продержись до конца раунда в кампусе.','Ведущий запускает раунд. У каждого есть роль. При встрече с зомби отвечай на вопрос по китайскому, чтобы остаться среди выживших.','Ведёт вожатый · 20 минут'],
 ['market','Рынок Контрабанды','黑市','РЫНОК|КОНТРАБАНДЫ','@cover-market.webp','41%','#ffcc58','Обмен','Договорись о сделке и собери полный набор.','Участники получают товары и игровые юани. Предлагай свой обмен, проверяй, что отдаёшь и получаешь. Патруль меняет ход торгов.','По времени Хайнаня · 09–21 ч'],
 ['sabotage','Саботаж','破坏行动','САБОТАЖ','@cover-sabotage.webp','15%','#ff9077','Общий раунд','Выполни задания и вычисли саботажника.','Команда выполняет задания кампуса. На собрании сравните версии и решите, кого подозревать. Свою роль держи в секрете.','Ведёт вожатый · 30 минут']
].map(([key,name,hz,title,img,x,color,tag,about,info,button],i)=>({key,name,hz,title,img,x,color,tag,about,info,button,i,play:i<4,num:String(i+1).padStart(2,'0')}))
let picked=Math.max(0,shelf.findIndex(g=>g.key===load('shelf','agent'))),stars=new Set(load('favs',[])),musicOn=load('tune',true),prevScreen=false,spinTimer=0,gridMode='all',drag=null,noClick=0,onStage=false
const song=new Audio('@lagoon.mp3'),sfx=new Audio('@load.mp3')
song.loop=true;song.volume=.46;sfx.volume=.62
const glyph=(path)=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+path+'</svg>'
const ico={list:glyph('<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>'),star:glyph('<path d="m12 2 3.1 6.3 7 1-5.1 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5.1-5 7-1Z"/>'),music:glyph('<path d="M9 18V6l12-3v12M9 10l12-3"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="15" rx="3" ry="2.5"/>'),left:glyph('<path d="m15 5-7 7 7 7"/>'),right:glyph('<path d="m9 5 7 7-7 7"/>')}
function syncTune(){
 let ok=page==='events'&&musicOn&&cfg.sound&&!document.hidden&&!spinTimer
 if(ok){song.volume=.46;song.play().catch(()=>{})}else song.pause()
 if($('tune')){$('tune').setAttribute('aria-pressed',musicOn&&cfg.sound);$('tune').setAttribute('aria-label',!cfg.sound?'Звук выключен в системе':musicOn?'Выключить музыку':'Включить музыку')}
}
function leaveShelf(){joining=false;clearTimeout(spinTimer);spinTimer=0;drag=null;song.pause();sfx.pause();if($('content'))$('content').replaceChildren()}
function eventView(){
 return '<div id="hall"><div id="tools"><button id="catalog">'+ico.list+' Каталог</button><button id="flagGame" aria-label="Избранное">'+ico.star+'</button><button id="tune">'+ico.music+'<i></i></button></div><div id="deck"><div class="rails"></div><div class="spot"></div><div id="ringBase"></div><div id="rack">'+shelf.map(pack).join('')+'</div><div id="track"><button id="prevGame" aria-label="Предыдущая игра">'+ico.left+'</button><div id="points"></div><button id="nextGame" aria-label="Следующая игра">'+ico.right+'</button></div></div><div id="sleeve" class="trim"><div id="liner"></div></div><div id="extra" hidden></div><button id="skipIntro" hidden>Пропустить　›</button></div>'
}
/*editions*/
function arrange(instant=false){
 const g=shelf[picked];$('hall').style.setProperty('--tint',g.color)
 q('#hall .spot').style.backgroundImage='url('+g.img+')'
 let boxes=document.querySelectorAll('.box')
 for(const el of boxes){
  const dist=(+el.dataset.num-picked+15)%10-5
  el.dataset.d=dist;el.disabled=Math.abs(dist)>1;el.tabIndex=dist===0?0:-1;el.setAttribute('aria-current',dist===0)
 }
 $('points').innerHTML='<b>'+g.num+'</b><span>'+shelf.map(a=>'<i class="'+(a.i===picked?'sel':'')+'"></i>').join('')+'</span>10'
 $('liner').innerHTML='<div class="genre"><span class="'+(g.play?'ready':'look')+'">'+(g.play?'ДОСТУПНО':'ОБЗОР')+'</span>'+g.tag+'</div><h2 aria-live="polite">'+g.name+'</h2><div class="blurb">'+g.about+'</div><div class="gameBtns">'+(g.play?'<button class="how" id="rules">Коробка</button><button class="gold" id="startDisc">'+g.button+'　›</button>':'<button id="rules" class="gold">Рассмотреть коробку　›</button>')+'</div>'
 $('flagGame').setAttribute('aria-pressed',stars.has(g.key));save('shelf',g.key)
}
function moveBox(n){if(spinTimer||!$('extra').hidden)return;picked=(picked+n+10)%10;arrange()}
function closeExtra(){$('extra').classList.remove('viewing');$('extra').hidden=true;$('extra').innerHTML='';$('hall').classList.remove('dialogUp')}
function showExtra(label,body){
 $('extra').classList.remove('viewing')
 $('hall').classList.add('dialogUp')
 $('extra').innerHTML='<div class="extraTop"><button id="goShelf">'+ico.left+' Полка</button><b>'+label+'</b></div>'+body
 $('extra').hidden=false;$('extra').scrollTop=0
}
function infoCard(){
 const g=shelf[picked]
 showExtra('Об игре','<div class="manual"><img src="'+g.img+'" alt=""><small>'+g.hz+'　 /　 '+g.num+'</small><h2>'+g.name+'</h2><p>'+g.info+'</p>'+(g.play?'<button class="gold" id="startDisc">'+g.button+'　›</button>':'<b>'+g.button+'</b><p>В этой сборке доступен обзор. Для общего раунда нужен сервер сезона.</p><button class="gold" data-filter="live">К доступным играм</button>')+'<button id="inspect" class="line">К коробке　›</button></div>')
}
function listGames(mode){
 gridMode=mode
 const games=shelf.filter(g=>mode==='all'||(mode==='live'?g.play:stars.has(g.key)))
 showExtra('Каталог　 /　 '+games.length,'<div id="filters">'+[['all','Все'],['live','Доступны'],['favorites','Избранное']].map(([key,t])=>'<button aria-pressed="'+(key===mode)+'" data-filter="'+key+'">'+t+'</button>').join('')+'</div><div class="catalogGrid">'+games.map(g=>'<button data-pick="'+g.i+'"><span class="miniature" style="'+pair(g)+'">'+jacket(g)+'</span><small>'+(g.play?'▶　'+g.tag:'Обзор　·　'+g.hz)+'</small></button>').join('')+'</div>'+(!games.length?'<p>Нажми на звезду над коробкой, чтобы добавить игру сюда.</p>':'')+(mode!=='favorites'?'<button id="bonus" class="line"><img alt="" src="@nav-cases.png">Бонус　·　Кейсы<span>›</span></button>':''))
}
function eject(){
 if(!spinTimer||page!=='events')return
 clearTimeout(spinTimer);spinTimer=0
 if(joining){joining=false;openPanel('lounge');return}
 const g=shelf[picked];prevScreen=true;launch(g.key)
}
function startDisc(){
 if(spinTimer||!shelf[picked].play)return
 closeExtra();if(!song.paused){let fading=setInterval(()=>{if(!spinTimer||song.paused||song.volume<.06){clearInterval(fading);if(spinTimer)song.pause()}else song.volume=Math.max(0,song.volume-.055)},37)}
 if(reduced.matches){spinTimer=-1;eject();return}
 $('hall').classList.add('unpack');$('skipIntro').hidden=false
 if(cfg.sound){sfx.currentTime=0;sfx.play().catch(()=>{})}
 spinTimer=setTimeout(eject,1680)
}
function initShelf(){
 arrange(true);syncTune()
 const deck=$('deck')
 deck.onpointerdown=e=>{if(e.target.closest('#track')||spinTimer||!e.isPrimary)return;drag={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId}}
 deck.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||spinTimer)return
  const dx=e.clientX-drag.x
  if(Math.abs(dx)>9){deck.setPointerCapture(e.pointerId);$('rack').style.transform='translateX('+Math.max(-58,Math.min(58,dx*.4))+'px)'}
 }
 deck.onpointercancel=()=>{drag=null;$('rack').style.transform=''}
 deck.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;$('rack').style.transform='';if(Math.abs(dx)>26&&Math.abs(dx)>Math.abs(dy)){noClick=performance.now()+260;tone();moveBox(dx<0?1:-1)}}
 $('hall').onclick=e=>{
  const b=e.target.closest('button');if(!b||!$('hall'))return
  if(spinTimer){if(b.id==='skipIntro')eject();return}
  if(b.dataset.face){updateInspect(b.dataset.face);return}
  if(b.dataset.num!==undefined){
   if(performance.now()<noClick)return
   if(+b.dataset.d)moveBox(+b.dataset.d);else showcase()
  }else if(b.dataset.filter)listGames(b.dataset.filter)
  else if(b.dataset.pick!==undefined){picked=+b.dataset.pick;closeExtra();arrange()}
  else switch(b.id){
   case 'catalog':listGames('all');break
   case 'prevGame':moveBox(-1);break
   case 'nextGame':moveBox(1);break
   case 'goShelf':closeExtra();break
   case 'tune':if(!cfg.sound){toast('Включи звук в разделе «Система»');break}musicOn=!musicOn;save('tune',musicOn);syncTune();break
   case 'flagGame':{const k=shelf[picked].key;if(stars.has(k))stars.delete(k);else stars.add(k);save('favs',[...stars]);b.setAttribute('aria-pressed',stars.has(k));break}
   case 'rules':showcase();break
   case 'book':infoCard();break
   case 'backRack':closeExtra();break
   case 'inspect':showcase();break
   case 'startDisc':startDisc();break
   case 'bonus':prevScreen=true;launch('cases');break
  }
 }
}
document.addEventListener('visibilitychange',syncTune)
document.addEventListener('keydown',e=>{
 if(page!=='events')return
 if(e.key==='Escape'&&!$('extra').hidden){closeExtra();e.stopImmediatePropagation()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveBox(e.key==='ArrowRight'?1:-1)}
})
