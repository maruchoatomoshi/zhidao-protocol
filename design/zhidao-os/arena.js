// Hainan Cup. Demonstration standings stay separate from locally earned awards.
const players16=[[11,1070,0],[8,1025,1],[16,990,2],[9,950,4],[14,910,3],[12,860,2],[7,845,-1],[3,820,4],[10,780,1],[5,765,0],[1,710,3],[13,695,4],[4,670,2],[2,640,1],[6,620,0],[15,590,3]]
const self16=players16.findIndex(a=>a[0]===7)
const cups16=[
 ['Нефритовый компас','翡翠罗盘','Открой рейтинг сезона на Хайнане.',''],
 ['Свой стиль','个人风格','Смени эмблему на пропуске или примени покупку из магазина.','К пропуску'],
 ['Шесть фраз','六句话','Переверни пропуск и посмотри все шесть фраз разговорника.','К разговорнику'],
 ['Орбита','星轨','Открой первую капсулу. Подойдёт любой результат сканирования.','Открыть кейсы'],
 ['Чистая серия','全对','Дай шесть верных ответов подряд в тренировке «Протокол 60».','Начать тренировку'],
 ['Кубок Хайнаня','海南杯','Займи первое место по REP в финале сезона. В демо кубок у игрока 11.','Церемония']
]
const cupPictures=['@award0.webp','@award1.webp','@award2.webp','@award3.webp','@award4.webp','@award5.webp']
const podiumTrack=new Audio('@podium.mp3')
podiumTrack.volume=.67
let arenaMode='table',awardReturn=false,cupId=0,rot16=-.14,pitch16=.12,storeY=0,onlyMine=false,animateCup=0,prizeCanvas,render16,arenaTime=0
const collection16=load('collection16',{won:[],read:[],pin:null})
const owns16=i=>collection16.won.includes(i)
function grant16(i,show=true){
 if(owns16(i)||i>=5)return
 collection16.won.push(i);save('collection16',collection16)
 if(show)toast('Новая награда · '+cups16[i][0])
}
function syncCups(){
 if(Object.values(equip()).some(Boolean)||symbol!==0)grant16(1,false)
 if(capsule.log.length)grant16(3,false)
}
function readPhrase16(i){
 if(!collection16.read.includes(i)){collection16.read.push(i);save('collection16',collection16)}
 if(collection16.read.length===6)grant16(2)
}
window.winSix=()=>{if(game==='royale')grant16(4)}
const medalImage=i=>`<img class="cupImg16" alt="" src="${cupPictures[i]}">`
const btn16=(k,t,cl='',label='')=>`<button class="${cl}" data-arena="${k}" ${label?'aria-label="'+label+'"':''}>${t}</button>`
function pinned16(){
 const i=collection16.pin
 return btn16('profilecup',`${i==null?'<img src="'+icons.rating[1]+'" alt="">':medalImage(i)}<span>${i==null?'Награды сезона':cups16[i][0]}<small>${i==null?'Выбрать награду для пропуска':'Моя награда　·　'+cups16[i][1]}</small></span>${ico.right}`,'pinrow16')
}
const rep16=n=>n.toString().replace(/(\d)(\d{3})$/,'$1 $2')
const crest16=i=>badge(i===self16?symbol:players16[i][2])
const player16=i=>'Игрок '+pad(players16[i][0])
const cupAwarded=()=>collection16.won.length
function arenaTabs(){
 return `<div class="aTabs16">${btn16('table','Рейтинг',arenaMode==='table'?'chosen16':'')}${btn16('shelf','Награды　'+cupAwarded()+'/6',arenaMode!=='table'?'chosen16':'')}</div>`
}
const keys16=[0,1,2].map(i=>{
 let petals=''
 for(let j=0;j<9;j++)for(let dir of [-1,1])petals+=`<i style="--j:${dir*(12+j*9)}deg;--b:${dir*35}deg"></i>`
 return `<div class="stand16 step16-${i}"><div class="champ16">${i===0?'<svg class="crown16" viewBox="0 0 80 42"><defs><linearGradient id="yellow16" x1="0" y1="0" x2="0" y2="1"><stop stop-color="white"/><stop offset=".45" stop-color="#ffcc20"/><stop offset=".8" stop-color="#ed7a00"/><stop offset="1" stop-color="#fff674"/></linearGradient></defs><path d="M4 9l20 13L40 3l16 19L76 9l-9 29H13Z" fill="url(#yellow16)"/><path d="M14 32h52"/><path d="M40 16l5 7-5 6-5-6Z" fill="#f54b09"/></svg>':''}${crest16(i)}<div class="laurel16">${petals}</div></div>
 <div class="block16"><div class="cap16"></div><b>${i+1}</b><strong>${player16(i)}</strong><small>${rep16(players16[i][1])} REP</small></div></div>`
}).join('')
function stadium16(){
 return `<div class="stadium16" aria-hidden="true"><div class="stands16"></div><div class="lamps16"></div><div class="lamps16 right16"></div><i></i><i></i><i></i><i></i><u></u></div>`
}
function platform16(){
 return `<div class="arena16">${stadium16()}<div class="stageName16"><span>海南杯</span> ХАЙНАНЬ　/　04 <span>ДЕМО</span></div>
 <div class="floor16"></div><div class="pod16">${keys16}</div></div>`
}
function standings16(){
 const pts=players16[self16][1],diff=players16[self16-1][1]-pts
 return `<div class="standings16">${platform16()}${btn16('show',medalImage(5)+'<b>Церемония награждения</b>'+fileIcons.play,'showBtn16')}
 <div class="table16"><div class="trhead16"><span>Место</span><b>Участник</b><span>REP</span></div><div id="teams16">${players16.map(([id,rep],i)=>`<div id="rank16-${i}" class="rank16 ${i===self16?'mine16':''}"><i>${pad(i+1)}</i>${crest16(i)}<span>${player16(i)} ${i===self16?'<small>ЭТО ТЫ</small>':''}</span><b>${rep16(rep)}</b></div>`).join('')}</div></div>
 ${btn16('me',crest16(self16)+`<span>${self16+1}-е место<small>До 6-го места ещё ${diff} REP</small></span><b>${pts} <small>REP</small></b>${ico.right}`,'mySpot16','Показать моё место в таблице')}</div>`
}
function shelf16(){
 return `<div class="glassCab16"><div class="headShelf16"><span>Витрина　奖杯</span>${btn16('toggle',onlyMine?'Показать все':'Только мои')}</div><div class="prizes16">
 ${cups16.map(([name,han],i)=>onlyMine&&!owns16(i)?'':btn16('cup'+i,`<span class="tray16">${medalImage(i)}<i>${owns16(i)?fileIcons.check:fileIcons.lock}</i></span><b>${name}</b><small>${collection16.pin===i?'На пропуске':han}</small>`,owns16(i)?'own16':'')).join('')}
 </div></div>`
}
function prizeView16(){
 let [name,han,desc,action]=cups16[cupId],ok=owns16(cupId),why=ok?'Получено':cupId===2?'Просмотрено '+collection16.read.length+' / 6':cupId===5?'Приз за 1-е место':'Ещё не получено'
 return `<div class="single16">${btn16('shelf',ico.left+' К витрине','back16')}<div class="stage16">
 <div class="dais16"></div><div id="cup16">${medalImage(cupId)}</div>
 ${onlyMine&&cupAwarded()===1?'':btn16('prev',ico.left,'turnLeft16','Предыдущая награда')+btn16('next',ico.right,'turnRight16','Следующая награда')}
 <small class="hint16">Проведи пальцем по награде</small></div>
 <div class="more16"><small>${ok?fileIcons.check:fileIcons.lock}${why}　·　${han}</small><h2>${name}</h2><div>${desc}</div>
 ${btn16(ok?'attach':'earn',ok?(collection16.pin===cupId?'Снять с пропуска':'На пропуск'):action,'gold')}</div></div>`
}
function show16(){
 return `<section class="ceremony16 ${reduced.matches?'fast16':''}"><div class="broadcast16"><i></i> НАГРАЖДЕНИЕ　·　颁奖典礼</div>
 <div class="callouts16" aria-hidden="true">${[2,1,0].map((i,j)=>`<div class="call16 step16-${i}" style="--start:${1.6*j}s"><div class="coin16"><b>${i+1}</b></div><strong>${player16(i)}</strong><small>${['ЗОЛОТО','СЕРЕБРО','БРОНЗА'][i]}　·　${rep16(players16[i][1])} REP</small></div>`).join('')}</div>
 <div class="ending16"><div>Кубок Хайнаня</div><div id="cup16">${medalImage(5)}</div></div>${platform16()}
 <div class="finish16">${btn16('table','‹ Рейтинг')}${btn16('shelf','Награды　›','gold')+btn16('again','↻','','Повторить церемонию')}</div>
 ${btn16('skip','Пропустить　›','skip16')}</section>`
}
function scoreView(){
 syncCups();grant16(0,false)
 return `<div id="championship" class="mode-${arenaMode}">${['table','shelf'].includes(arenaMode)?arenaTabs():''}${({table:standings16,shelf:shelf16,prize:prizeView16,show:show16})[arenaMode]()}</div>`
}
function stopCup(){
 cancelAnimationFrame(animateCup);podiumTrack.pause();prizeCanvas?.remove()
}
function leaveArena(keep=false){
 if(page==='rating'){
  if(keep)storeY=$('teams16')?.scrollTop||q('.prizes16')?.scrollTop||0
  stopCup()
 }
 if(!keep){arenaMode='table';storeY=0;onlyMine=false}
 if(arenaMode==='show')arenaMode='table'
}
function goto16(k){
 stopCup()
 arenaMode=k;$('content').innerHTML=scoreView();$('content').scrollTop=0;mountArena()
}
function mountArena(){
 stereo18.sync()
 const scroller=$('teams16')||q('.prizes16')
 if(scroller){scroller.scrollTop=storeY;storeY=0;return}
 if(arenaMode==='show'&&!reduced.matches&&cfg.sound&&!quiet){podiumTrack.currentTime=0;podiumTrack.play().catch(()=>{})}
 arenaTime=performance.now()
 const holder=$('cup16');if(!holder)return
 if(!prizeCanvas){
  prizeCanvas=document.createElement('canvas');prizeCanvas.width=prizeCanvas.height=512
  try{render16=prizeRenderer(prizeCanvas)}catch{render16=null}
  prizeCanvas.addEventListener('webglcontextlost',()=>{
   const el=prizeCanvas.parentElement
   cancelAnimationFrame(animateCup)
   if(el){el.innerHTML=medalImage(arenaMode==='show'?5:cupId);if(q('.hint16'))q('.hint16').textContent='Плоский просмотр'}
   prizeCanvas=null;render16=null
  })
 }
 if(!render16){const hint=q('.hint16');if(hint)hint.textContent='Плоский просмотр';return}
 holder.replaceChildren(prizeCanvas)
 const i=arenaMode==='show'?5:cupId
 rot16=-.16;pitch16=.13
 let pointer=null,moved=0,last=0
 const draw=()=>render16?.(i,rot16,pitch16)
 const frame=t=>{
  if(!holder.isConnected||!render16)return
  if(!document.hidden&&pointer==null&&t-moved>1600&&t-last>36){
   if(arenaMode==='show'&&!moved){
    if(t-arenaTime>=4650||q('.fast16')){rot16=.54*Math.sin((t-arenaTime-5020)*.00105);draw()}
   }else{rot16+=Math.min(55,t-last)*.00059;draw()}
   last=t
  }
  animateCup=requestAnimationFrame(frame)
 }
 draw()
 if(!reduced.matches)animateCup=requestAnimationFrame(frame)
 holder.onpointerdown=e=>{if(!e.isPrimary)return;pointer=[e.clientX,e.clientY,rot16,pitch16];holder.setPointerCapture(e.pointerId)}
 holder.onpointermove=e=>{
  if(!pointer)return
  rot16=pointer[2]+(e.clientX-pointer[0])*.022;pitch16=Math.max(-.68,Math.min(.72,pointer[3]-(e.clientY-pointer[1])*.013));draw()
 }
 holder.onpointerup=holder.onpointercancel=()=>{pointer=null;moved=performance.now()}
}
function arenaBack(){goto16(arenaMode==='prize'?'shelf':'table')}
function arenaClick(e){
 const el=e.target.closest('[data-arena]');if(!el)return false
 if(animating)return true
 const k=el.dataset.arena
 if(k!=='show'&&k!=='again'&&!quiet)tone()
 if(k==='profilecup'){cupId=collection16.pin??0;arenaMode=collection16.pin==null?'shelf':'prize';openPanel('rating');return true}
 if(page!=='rating')return true
 if(k==='skip'){q('.ceremony16').classList.add('fast16');podiumTrack.pause();return true}
 if(k==='me'){
  const a=$('teams16'),r=$('rank16-'+self16)
  a.scrollTo({top:r.getBoundingClientRect().top-a.getBoundingClientRect().top+a.scrollTop-(a.clientHeight-r.offsetHeight)/2,behavior:reduced.matches?'instant':'smooth'})
 }else if(k==='toggle'){onlyMine=!onlyMine;goto16('shelf')}
 else if(k.startsWith('cup')){cupId=+k.slice(3);goto16('prize')}
 else if(k==='next'||k==='prev'){
  do{cupId=(cupId+(k==='next'?1:5))%6}while(onlyMine&&!owns16(cupId))
  goto16('prize')
 }else if(k==='attach'&&owns16(cupId)){
  collection16.pin=collection16.pin===cupId?null:cupId;save('collection16',collection16)
  flipped=false;openPanel('profile')
 }else if(k==='earn'){
  if(cupId===5)goto16('show')
  else if(cupId===1||cupId===2){
   flipped=false;word=0;openPanel('profile')
   if(cupId===2)flip()
  }else if(cupId===3||cupId===4){
   awardReturn=true;launch(cupId===3?'cases':'royale')
  }
 }else if(k==='again')goto16('show')
 else if(['shelf','table','show'].includes(k))goto16(k)
 return true
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)podiumTrack.pause();else if(arenaMode==='show'&&page==='rating'&&performance.now()-arenaTime<7800&&cfg.sound&&!quiet&&!reduced.matches&&!q('.fast16')){podiumTrack.currentTime=(performance.now()-arenaTime)/1000;podiumTrack.play().catch(()=>{})}})
