const editionArt=['@label-agent.webp','@label-fault.webp','@label-customs.webp','@label-royale.webp','@label-spy.webp','@label-cipher.webp','@label-capture.webp','@label-zombie.webp','@label-market.webp','@label-sabotage.webp']
const titles=[
 ['Миссия под прикрытием','ТАЙНЫЙ|АГЕНТ','Досье','Личная цель'],
 ['Четыре модуля. Одна команда.','СБОЙ|СИСТЕМЫ','2–8 игроков','4–5 минут'],
 ['Блеф в порту Хайнаня','КОНТРАБАНДА','За столом','Досмотр'],
 ['Ответ решает всё','ПРОТОКОЛ|60','Викторина','Выбывание'],
 ['Чужой за вашим столом','ШПИОН|ПРОТОКОЛА','4–8 игроков','5–12 минут'],
 ['Одно слово. Две команды.','ШИФРОВАЛЬЩИКИ','4–8 игроков','25 слов'],
 ['Битва за точки кампуса','ЗАХВАТ|КАМПУСА','Фракции','Геолокация'],
 ['Двадцать минут до спасения','ЗОМБИ|ПРОТОКОЛ','Кампус','20 минут'],
 ['У каждой сделки своя цена','РЫНОК|КОНТРАБАНДЫ','Обмен','Торговля'],
 ['Кому можно доверять?','САБОТАЖ','Командная игра','30 минут']
]
shelf.forEach(g=>{g.paint=editionArt[g.i];g.ed=titles[g.i]})
const pair=(g)=>'--art:url('+g.paint+');--still:url('+g.img+');--ink:'+g.color+';--pos:50%'
function lettering(g){return '<span class="coverTitle">'+g.ed[1].split('|').map(txt=>'<b style="font-size:'+Math.min(24,154/txt.length)+'cqw">'+txt+'</b>').join('')+'<strong>'+g.hz+'</strong></span>'}
const logo='<b class="zmark">Z</b>'
function jacket(g){
 return '<span class="printFront vol-'+g.key+'"><span class="artwork"></span><span class="etch"></span><span class="stripe">'+logo+'<b>ZHIDAO</b><small>PROTOCOL</small><i>海南</i></span>'+lettering(g)+'<span class="folio"><i>'+g.num+'</i><span>HN · 04　/　典藏版</span><b>光盘</b></span></span>'
}
function bind(g){return '<span class="binding"><i>'+logo+'</i><b>'+g.name+'</b><span>'+g.hz+'</span><strong>'+g.num+'</strong></span>'}
function rear(g){
 let desc=g.info.split(/ В демо| Демо| Здесь можно| Для знакомства/)[0]
 if(g.key==='royale')desc='Поднимись на сцену и выбери верный перевод. Ошибка прервёт серию ответов. Кто из участников продержится до финала?'
 if(g.key==='agent')desc='Изучи секретное досье. Найди своего человека и выполни миссию так, чтобы он не догадался о твоей роли.'
 return '<span class="printBack"><span class="backStrip">ZHIDAO　/　海南 <b>HN – 04 – '+g.num+'</b></span><span class="backScene"></span><strong class="headline">'+g.ed[0]+'</strong><span class="abstract">'+desc+'</span><span class="stamps"><b>'+g.ed[2]+'</b><b>'+g.ed[3]+'</b></span><span class="imprintBack">'+logo+'<span>ZHIDAO PROTOCOL<br>海南　·　典藏版</span><i></i></span></span>'
}
function discPrint(g){
 return '<span class="disc"><span class="dye"></span><span class="discBrand">ZHIDAO <small>04</small></span><span class="hubRing"></span><span class="dText">'+g.hz+'</span><span class="dNum">HN 04 — '+g.num+'</span></span>'
}
function booklet(g){return '<span class="guideCase"><span class="bookTitle">游戏手册　/　'+g.num+'</span><b>'+g.name+'</b><small>ZHIDAO　·　海南</small></span>'}
function caseBody(g,complete){
 return '<span class="jewel"><span class="spine">'+bind(g)+'</span><span class="edge"></span><span class="lip topLip"></span><span class="lip lowerLip"></span>'+(complete?'<span class="backCover">'+rear(g)+'</span>':'')+'<span class="tray"><span class="well"></span></span>'+discPrint(g)+'<span class="lid"><span class="poster">'+jacket(g)+'</span><span class="inside">'+booklet(g)+'</span></span></span>'
}
function pack(g){
 return '<button aria-label="Рассмотреть · '+g.name+'" class="box vol-'+g.key+'" data-num="'+g.i+'" style="'+pair(g)+'">'+caseBody(g,false)+'</button>'
}
function updateInspect(k){
 const host=$('exhibit');if(!host)return
 host.dataset.face=k
 document.querySelectorAll('.views button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.face===k))
 $('clue').textContent=({front:'Проведи пальцем по коробке, чтобы повернуть её',back:'Оборот　·　Описание игры',inside:'Буклет и диск　·　Нажми на диск',disc:'Нажми на диск, чтобы вернуть его в футляр'})[k]
}
function showcase(){
 const g=shelf[picked]
 showExtra('Издание '+g.num+' / 10','<section id="exhibit" data-face="front" style="'+pair(g)+'"><div class="showStage"><div class="turntable"><div class="model vol-'+g.key+'">'+caseBody(g,true)+'</div></div></div><div class="exControls"><h2>'+g.name+'</h2><div id="clue"></div><div class="views">'+[['front','Обложка'],['back','Оборот'],['inside','Внутри'],['disc','Диск']].map(([face,label])=>'<button data-face="'+face+'">'+label+'</button>').join('')+'</div><div class="gameBtns"><button class="how" id="book">Инструкция</button>'+(g.play?'<button class="gold" id="startDisc">'+g.button+' ›</button>':'<button class="gold" id="backRack">На полку ›</button>')+'</div></div></section>')
 $('extra').classList.add('viewing');updateInspect('front')
 const stage=q('.showStage'),obj=q('.turntable');let origin
 stage.onpointerdown=e=>{
  if(!e.isPrimary)return
  origin=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId);obj.classList.add('grab')
 }
 stage.onpointermove=e=>{
  if(!origin)return
  const dx=e.clientX-origin[0],dy=e.clientY-origin[1]
  obj.style.setProperty('--swing',Math.max(-95,Math.min(95,dx*.65))+'deg')
  obj.style.setProperty('--tip',Math.max(-15,Math.min(15,-dy*.21))+'deg')
 }
 stage.onpointercancel=()=>{origin=null;obj.classList.remove('grab');obj.removeAttribute('style')}
 stage.onpointerup=e=>{
  if(!origin)return
  let x=e.clientX-origin[0],y=e.clientY-origin[1],k=$('exhibit').dataset.face
  stage.onpointercancel()
  if(Math.abs(x)>44){updateInspect(k==='front'?'back':k==='back'?'front':k==='inside'?'disc':'inside');tone()}
  else if(Math.hypot(x,y)<10){
   if(k==='inside'&&e.clientX<stage.getBoundingClientRect().left+stage.offsetWidth*.48){infoCard();return}
   updateInspect(({front:'back',back:'inside',inside:'disc',disc:'inside'})[k]);tone()
  }
 }
}
