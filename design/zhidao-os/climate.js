const draw17=makeBay17($('bay17')),themes17=['Лазурь','Нефрит','Ирис','Коралл'],wx17=['晴','多云','雨']
let cycle17=null,cycleAt17=0,cycleTimer17
let draft17=null,focus17=null,stamp17='',input17=0
const minute17=()=>{
 if(cycle17!==null)return cycle17
 const pref=draft17||cfg,d=local(Date.now())
 return pref.auto===false?pref.minute:d.getUTCHours()*60+d.getUTCMinutes()
}
const isNight17=()=>minute17()<336||minute17()>=1160
const temp17=n=>[29,27,25][n]-(isNight17()?3:0)
const time17=m=>pad(Math.floor(m/60))+':'+pad(m%60)
const sym17=n=>'<span class="symbol17 type'+n+'"><i></i><b></b><u></u></span>'
function studioLink17(){
 return '<button class="open17" data-climate="open"><span>Живая бухта<small>'+(!equip().wallpaper&&cfg.base===3?'На рабочем столе':'Живые обои')+' · '+themes17[cfg.theme||0]+'</small></span><i>Настроить ›</i></button>'
}
function syncClimate17(){
 const d=draft17||cfg,show=!!draft17||(!scene&&cfg.base===3)
 $('device').dataset.hue=d.theme||0
 $('device').classList.toggle('dark17',isNight17())
 $('device').classList.toggle('bayOn17',show)
 $('bay17').hidden=!show
 $('water').hidden=show
 const w=$('weather17'),str=weather+'-'+temp17(weather)
 if(w.dataset.state!==str){
  w.dataset.state=str
  w.innerHTML=sym17(weather)+'<span><b>'+temp17(weather)+'°</b> '+wx17[weather]+'<small>ДЕМО</small></span>'
  w.setAttribute('aria-label','Погода в демо. '+skyNames[weather]+', '+temp17(weather)+'°. Настроить живую бухту')
 }
}
function open17(){
 if(animating||game)return
 dismissPop();focus17=document.activeElement
 draft17={minute:minute17(),auto:cfg.auto!==false,theme:cfg.theme||0,weather,move:cfg.move}
 let box=$('studio17')
 box.innerHTML=`
 <div id="look17">
 <div class="top17 glass"><b>Живая бухта</b><span>海南　/　陵水</span>
 <button data-climate="zoom" aria-label="На весь экран"><svg viewBox="0 0 24 24"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg></button></div>
 <button id="enlarge17" data-climate="zoom" aria-label="Посмотреть обои на весь экран"></button>
 <div class="foot17"><button id="return17" class="glass" data-climate="zoom">‹　Назад</button><button id="film17" class="glass" data-climate="film">▶　Сутки за 12 с</button></div></div>
 <div id="panel17">
 <div id="controls17">
 <div class="meter17"><span>Свет</span><strong id="hour17"></strong><button data-climate="auto" class="switch17"><i></i>По Хайнаню</button></div>
 <input id="scrub17" type="range" min="0" max="1439" step="1" aria-label="Время суток на обоях">
 <div class="times17">${['Рассвет','День','Закат','Ночь'].map((s,i)=>'<button data-climate="time'+i+'">'+s+'</button>').join('')}</div>
 <div class="label17">Погода <small>ДЕМО　/　天气</small></div>
 <div class="wx17">${skyNames.map((s,i)=>'<button data-climate="sky'+i+'">'+sym17(i)+s+'</button>').join('')}</div>
 <div class="label17">Цвет панелей <small id="name17"></small></div>
 <div class="palette17">${themes17.map((s,i)=>'<button data-climate="hue'+i+'" data-hue="'+i+'" aria-label="'+s+'"><i></i></button>').join('')}</div>
 <div class="motion17"><span>Анимация обоев</span><button class="switch17" data-climate="move"><i></i><span></span></button></div>
 </div>
 <div class="end17"><button data-climate="cancel" class="glass">Отмена</button><button data-climate="apply" class="gold">На рабочий стол　›</button></div>
 </div>`
 $('device').classList.add('editing17');box.hidden=false
 for(const el of document.querySelectorAll('header,main,footer,#sheet'))el.inert=true
 $('scrub17').oninput=e=>{
  draft17.auto=false;draft17.minute=+e.target.value
  cancelAnimationFrame(input17);input17=requestAnimationFrame(()=>{if(draft17)refresh17()})
 }
 size17.observe($('look17'));refresh17();q('[data-climate=auto]').focus({preventScroll:true})
}
function fit17(){
 if(!draft17)return
 const el=$('look17'),can=$('bay17'),bar=q('.top17')
 const y=bar.offsetHeight?bar.offsetTop+bar.offsetHeight:0
 can.style.cssText="width:"+el.clientWidth+"px;height:"+Math.max(1,el.clientHeight-y+12)+"px;top:"+y+"px"
}
const size17=new ResizeObserver(()=>{if(draft17){fit17();paint()}})
function refresh17(){
 let d=draft17,m=minute17()
 $('hour17').textContent=time17(m)
 $('scrub17').value=m;$('scrub17').setAttribute('aria-valuetext',time17(m))
 $('name17').textContent=themes17[d.theme]
 const press=(k,v)=>q('[data-climate='+k+']').setAttribute('aria-pressed',v)
 press('auto',d.auto);press('move',d.move&&!reduced.matches)
 let btn=q('[data-climate=move]');btn.disabled=reduced.matches
 btn.lastElementChild.textContent=reduced.matches?'Система':d.move?'Вкл':'Выкл'
 for(let i=0;i<4;i++){
  press('hue'+i,i===d.theme)
  press('time'+i,!d.auto&&i===(m<330||m>=1160?3:m<480?0:m<990?1:2))
  if(i<3)press('sky'+i,i===d.weather)
 }
 syncClimate17();fit17();paint()
}
function back17(){
 if($('device').classList.contains('full17'))zoom17()
 else exit17(false)
}
function stop17(){
 cycle17=null;clearInterval(cycleTimer17)
 const b=$('film17')
 if(b)b.textContent='▶　Сутки за 12 с'
}
function cycleTick17(elapsed){
 if(!draft17||elapsed>=12000||reduced.matches){
  stop17()
  if(draft17)refresh17()
  return
 }
 cycle17=(360+Math.floor(elapsed*.12))%1440
 $('film17').textContent='Ⅱ　'+time17(cycle17)+'　Стоп'
 paint()
}
function run17(){
 if(cycle17!==null){stop17();refresh17();return}
 cycleAt17=performance.now()
 cycleTick17(0)
 cycleTimer17=setInterval(()=>cycleTick17(performance.now()-cycleAt17),90)
}
function zoom17(){
 stop17()
 let full=$('device').classList.toggle('full17')
 $(full?'return17':'enlarge17').focus({preventScroll:true});refresh17()
}
function exit17(apply){
 if(apply){
  const {weather:chosen,...settings}=draft17
  weather=chosen;save('sky17',chosen);Object.assign(cfg,settings,{base:3});save('prefs',cfg)
  if(shop?.equipped){delete shop.equipped.wallpaper;save('shop',shop)}
  if(page)hide()
 }
 stop17();size17.disconnect();$('bay17').removeAttribute('style');draft17=null;$('device').classList.remove('editing17','full17')
 $('studio17').hidden=true;$('studio17').replaceChildren()
 for(const el of document.querySelectorAll('header,main,footer,#sheet'))el.inert=false
 update()
 if(!apply&&focus17?.isConnected)focus17.focus({preventScroll:true})
 else $('weather17').focus({preventScroll:true})
 focus17=null
}
function climateClick17(e){
 let k=e.target.closest('[data-climate]')?.dataset.climate
 if(!k)return !!draft17
 tone()
 if(k==='open')open17()
 else if(k==='zoom')zoom17()
 else if(k==='film')run17()
 else if(k==='apply'||k==='cancel')exit17(k==='apply')
 else if(draft17){
  let i=+k.at(-1),d=draft17
  if(k==='auto'){d.minute=minute17();d.auto=!d.auto}
  if(k==='move')d.move=!d.move
  if(k.startsWith('hue'))d.theme=i
  if(k.startsWith('sky'))d.weather=i
  if(k.startsWith('time')){d.auto=false;d.minute=[385,730,1080,1320][i]}
  refresh17()
 }
 return true
}
setInterval(()=>{
 let m=minute17()
 if(cycle17!==null||m===stamp17||document.hidden)return
 stamp17=m
 if(draft17)refresh17()
 else{
  syncClimate17()
  if(page==='day'&&q('.sky')){q('.sky').outerHTML=sky();tickDay()}
  if(!cfg.move||reduced.matches)paint()
 }
},5000)
reduced.addEventListener('change',()=>{if(draft17){stop17();refresh17()}})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&cycle17!==null)stop17()})
