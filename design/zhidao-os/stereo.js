// One transport survives re-rendering and minimization. A user pause clears intent,
// a game, the event shelf, ceremony or hidden document only suspends playback.
icons.stereo=['Музыка','@desktop-music.svg']
const stereo18=(()=>{
 const discs=[
  ['Остров грёз','梦之岛','Mèng zhī dǎo','@island.mp3',editionArt[5],'#62efff',49.50,120],
  ['Скорость','极速','Jísù','@speed.mp3',editionArt[0],'#9eff65',46.786,168],
  ['Ночной рынок','夜市','Yèshì','@market.mp3',editionArt[8],'#ffb45c',51.875,96],
  ['Лунный свет','月光','Yuèguāng','@moon.mp3',editionArt[4],'#b3a5ff',52.895,76],
  ['Голубая бухта','蓝色海湾','Lánsè hǎiwān',song.src,landscapes[2],'#43ffe6',17.143,112],
  ['Чемпион','冠军','Guànjūn',podiumTrack.src,editionArt[3],'#ffe85e',8.60,150]
 ]
 const presets=[['Ровно',0,0,0,0,0],['Бас',6,3,-1,0,1],['Поп',-1,2,4,2,1],['Электро',4,1,-2,2,5]]
 const freq=[80,250,1000,4000,12000]
 const paths={
  play:'M7 4v16l13-8Z',pause:'M5 4h5v16H5zM14 4h5v16h-5z',next:'M4 5v14l11-7zM16 5h3v14h-3z',prev:'M20 5v14L9 12zM5 5h3v14H5z',
  vol:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 6q6 6 0 12',mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
  eq:'M5 3v7m0 4v7M12 3v12m0 4v2M19 3v2m0 4v12M2 12h6m1 5h6m1-10h6',
  heart:'M12 20 3.8 12C-2 5 7 0 12 7c5-7 14-2 8.2 5Z',
  repeat:'M20 11V8a2 2 0 0 0-2-2H4m3-3L4 6l3 3m-3 4v3a2 2 0 0 0 2 2h14m-3 3 3-3-3-3',
  random:'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
  disk:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM6 10l4-4m4 12 4-4'
 }
 const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="i18 '+k+'"><path d="'+paths[k]+'"/></svg>'
 const key=(k,txt,name,attr='')=>'<button type="button" data-mu="'+k+'" '+(name?'aria-label="'+name+'"':'')+' '+attr+'>'+txt+'</button>'
 const settings=load('player18',{}),a=new Audio()
 let id=discs[settings.id]?settings.id:0,take=Number(settings.at)||0,vol=settings.vol??64,restore=vol||64,mode=settings.mode||0,
     likes=new Set(settings.likes||[]),gains=settings.gains||[0,0,0,0,0],style=settings.style||0,
     tab='deck',only=false,intent=false,pending=false,graph=false,eq=[],meter,bands,gain,frame=0,lastPaint=0,
     peaks=Array(32).fill(0),lastSave=0,history=[],bag=[],version=0
 const title=()=>discs[id][0],dur=()=>Number.isFinite(a.duration)?a.duration:discs[id][6]
 const at=()=>take||a.currentTime||0
 const clock=n=>pad(Math.floor(n/60))+':'+pad(Math.floor(n)%60)
 const pausedByOS=()=>document.hidden||game||!cfg.sound||page==='events'||page==='rating'&&arenaMode==='show'
 const store=()=>save('player18',{id,at:at(),vol,mode,likes:[...likes],gains,style})
 const cover=i=>'background-image:url('+discs[i][4]+')'
 const all=(s,f)=>document.querySelectorAll(s).forEach(f)
 function plug(){
  if(!graph){
   try{
    context??=new AudioContext()
    const source=context.createMediaElementSource(a)
    meter=context.createAnalyser();meter.fftSize=2048;meter.minDecibels=-87;meter.maxDecibels=-27;meter.smoothingTimeConstant=.68
    bands=new Uint8Array(meter.frequencyBinCount)
    eq=freq.map((f,i)=>{
     let filter=context.createBiquadFilter();filter.type=i===0?'lowshelf':i===4?'highshelf':'peaking'
     filter.frequency.value=f;filter.Q.value=1;filter.gain.value=gains[i];return filter
    })
    gain=context.createGain()
    const limiter=context.createDynamicsCompressor()
    limiter.threshold.value=-5;limiter.ratio.value=8;limiter.attack.value=.004
    let node=source
    for(const n of [...eq,meter,gain,limiter,context.destination]){node.connect(n);node=n}
    graph=true;volume()
   }catch{graph='plain';volume()}
  }
  if(context?.state==='suspended')context.resume().catch(()=>{})
 }
 function volume(){
  if(gain)gain.gain.setTargetAtTime(vol/100*(id===4?1.7:id===5?.87:1),context.currentTime,.017)
  else if(graph==='plain')a.volume=vol/100
  if($('vol18')){
   $('vol18').value=vol;$('vol18').style.setProperty('--pos',vol+'%')
   $('v18').textContent=vol
   q('[data-mu=mute]').innerHTML=icon(vol?'vol':'mute')
   q('[data-mu=mute]').setAttribute('aria-label',vol?'Выключить звук плеера':'Вернуть звук')
  }
 }
 function tune(){
  eq.forEach((f,i)=>f.gain.setTargetAtTime(gains[i],context.currentTime,.018))
  if(!$('board18'))return
  presets.forEach((p,i)=>q('[data-mu=preset'+i+']').setAttribute('aria-pressed',p.slice(1).every((g,j)=>gains[j]===g)))
  gains.forEach((g,i)=>{
   $('hz18'+i).value=g;$('db18'+i).textContent=(g>0?'+':'')+g
   $('hz18'+i).setAttribute('aria-valuetext',g+' дБ')
  })
 }
 function setSrc(){
  version++;pending=false;a.pause();a.src=discs[id][3];a.preload='metadata';a.load();volume()
 }
 a.addEventListener('loadedmetadata',()=>{
  if(take){a.currentTime=take<dur()-.1?take:0;take=0}progress()
 })
 function start(){
  if(!cfg.sound){cfg.sound=true;save('prefs',cfg);toast('Звук оболочки включён')}

  intent=true;plug();sync()
 }
 function toggle(){
  if(intent&&!pausedByOS()){intent=false;sync();store()}else start()
 }
 function sync(){
  const wanted=intent&&!pausedByOS()
  if(!wanted){
   if(!a.paused||pending){version++;pending=false;a.pause();store()}
  }else if(a.paused&&!pending){
   pending=true;const v=++version
   if(context?.state==='suspended')context.resume().catch(()=>{})
   a.play().catch(()=>{
    if(v!==version)return
    intent=false;reflect();toast('Нажми ▶ для запуска музыки')
   }).finally(()=>{if(v===version){pending=false;reflect()}})
  }
  reflect()
 }
 function choose(i,play=true){
  if(id!==i||a.ended){id=i;take=0;setSrc();peaks.fill(0)}
  else if(play){take=0;a.currentTime=0}
  if(play&&!cfg.sound){intent=false;sync();toast('Звук выключен. Нажми ▶, чтобы включить.')}
  else if(play)start();else sync()
  store()
 }
 function step(delta,automatic=false){
  let i=(id+delta+discs.length)%discs.length
  if(mode===1&&automatic)i=id
  else if(mode===2){
   if(delta<0&&history.length){bag.unshift(id);i=history.pop()}
   else{
    if(!bag.length)bag=discs.map((_,j)=>j).filter(j=>j!==id).sort(()=>Math.random()-.5)
    history.push(id);history=history.slice(-32);i=bag.shift()
   }
  }
  choose(i,false)
 }
 a.onended=()=>{if(intent){if(mode===1){a.currentTime=0;sync()}else step(1,true)}}
 a.ontimeupdate=()=>{progress();if(performance.now()-lastSave>3500){lastSave=performance.now();store()}}
 a.onplaying=()=>{if(!intent||pausedByOS())a.pause();reflect()}
 a.onpause=()=>{if(!a.ended)reflect()}
 window.addEventListener('pagehide',store)
 document.addEventListener('visibilitychange',sync)
 reduced.addEventListener('change',()=>reflect())
 function progress(){
  let v=at(),max=dur(),pc=Math.min(100,v/max*100)
  if(page==='stereo'&&$('seek18')){
   $('seek18').value=pc*10;$('seek18').style.setProperty('--pos',pc+'%')
   $('seek18').setAttribute('aria-valuetext',clock(v)+' / '+clock(max))
   $('elapsed18').textContent=clock(v);$('total18').textContent=clock(max)
  }
  $('mini18').style.setProperty('--pos',pc+'%')
 }
 function spectrum(){
  if(!meter)return Array(32).fill(0)
  meter.getByteFrequencyData(bands)
  return Array.from({length:32},(_,i)=>{
   const lo=Math.max(i,Math.floor(1.7*1.22**i)),hi=Math.max(lo+1,Math.floor(1.7*1.22**(i+1)))
   let value=0
   for(let j=lo;j<Math.min(hi,bands.length);j++)value=Math.max(value,bands[j])
   return Math.min(1,(value/255)**1.35)
  })
 }
 function draw(values){
  let el=$('viz18');if(!el)return
  let c=el.getContext('2d')
  c.clearRect(0,0,640,100)
  let g=c.createLinearGradient(0,100,0,0)
  ;['#0ac3f9','#56ffef','#a1ff60','#ffee36','#ff733c'].forEach((col,i)=>g.addColorStop(i/4,col))
  if(style){
   c.beginPath();c.moveTo(0,99)
   values.forEach((v,i)=>c.lineTo(10+20*i,94-v*90))
   c.lineTo(640,99);c.strokeStyle='#89fff8';c.lineWidth=4;c.stroke()
   c.globalAlpha=.5;c.fillStyle=g;c.fill();c.globalAlpha=1
  }else values.forEach((v,i)=>{
   let n=Math.max(1,Math.round(v*12))
   peaks[i]=Math.max(n,peaks[i]-.24)
   c.fillStyle=g
   for(let j=0;j<n;j++)c.fillRect(2+i*20,94-j*8,15,5)
   c.fillStyle='#edffff';c.fillRect(2+i*20,94-Math.round(peaks[i])*8,15,3)
  })
 }
 function tick(t){
  if(page!=='stereo'||!$('viz18')||a.paused||document.hidden||reduced.matches)return
  if(t-lastPaint>33){lastPaint=t;draw(spectrum());progress()}
  frame=requestAnimationFrame(tick)
 }
 function reflect(){
  let playing=intent&&!pausedByOS()&&!a.paused
  let mini=$('mini18')
  mini.hidden=!minimized.includes('stereo')
  if(!mini.hidden){
   if(mini.dataset.album!==String(id)){
    mini.dataset.album=id
    mini.innerHTML='<button data-open="stereo"><i style="'+cover(id)+'"></i><span>'+title()+'<small>'+discs[id][1]+'　·　'+pad(id+1)+'/06</small></span></button>'+key('play','','Играть')+key('next',icon('next'),'Следующий трек')
   }
   mini.classList.toggle('running',playing)
  }
  $('discKey').classList.toggle('running',playing)
  if(page==='stereo'&&$('unit18')){
   const unit=$('unit18')
   if(unit.dataset.track!==String(id)){
    unit.dataset.track=id;unit.style.setProperty('--laser',discs[id][5])
    $('disc18').innerHTML=discArt(id)
    $('t18').textContent=title();$('cn18').textContent=discs[id][1]+'　'+discs[id][2]
    $('count18').textContent='CD '+pad(id+1)+' / 06'
    $('bpm18').textContent=discs[id][7]+' BPM'
    $('disc18').setAttribute('aria-label','Открыть коллекцию дисков. '+title())
    if(tab==='library')library()
   }
   unit.classList.toggle('spinning',playing&&!reduced.matches)
   $('led18').textContent=!cfg.sound?'ЗВУК ВЫКЛ':playing?'ИГРАЕТ':intent?'ЗАГРУЗКА':'ПАУЗА'
   const m=q('[data-mu=mode]')
   m.innerHTML=icon(mode===2?'random':'repeat')+(mode===1?'<b>1</b>':'')
   m.setAttribute('aria-label',['Повтор коллекции','Повтор трека','Вперемешку'][mode])
   m.setAttribute('aria-pressed',mode!==0)
   q('[data-mu=like]').setAttribute('aria-pressed',likes.has(id))
   q('[data-mu=like]').setAttribute('aria-label',likes.has(id)?'Убрать из избранного':'В избранное')
   if(!playing||reduced.matches){peaks.fill(0);draw(Array(32).fill(0))}
   volume();tune()
  }
  all('[data-mu=play]',el=>{
   el.innerHTML=icon(playing?'pause':'play');el.setAttribute('aria-label',playing?'Пауза':!cfg.sound?'Включить звук и играть':'Воспроизвести')
  })
  cancelAnimationFrame(frame);if(playing&&page==='stereo'&&!reduced.matches)frame=requestAnimationFrame(tick)
  progress()
 }
 const discArt=i=>`<span class="cd18"><span class="print18" style="${cover(i)}"><strong>${discs[i][1]}</strong><small>ZHIDAO　 /　${pad(i+1)}</small></span></span><i class="cap18"></i>`
 function library(){
  $('stack18').innerHTML=discs.map(([title,hz,py,src,img,col,seconds],i)=>only&&!likes.has(i)?'':key('track'+i,
   `<span class="case18" style="${cover(i)}"><i>${pad(i+1)}</i><b>${hz}</b>${likes.has(i)?icon('heart'):''}</span><span class="track18">${title}<small>${clock(seconds)}</small></span>`,title,'aria-pressed="'+(i===id)+'"')).join('')||'<p>Нажми на сердечко в плеере, чтобы добавить сюда первый диск.</p>'
  q('[data-mu=all]').setAttribute('aria-pressed',!only)
  q('[data-mu=favs]').setAttribute('aria-pressed',only)
  q('[data-mu=favs]').innerHTML=icon('heart')+' Избранное · '+likes.size
 }
 function view(){
  return `<div id="unit18">
   <div id="upper18">
    <div id="deck18">
     <div class="brand18"><b>ZHIDAO <i>音</i></b><small>H A I N A N　/　04</small></div>
     <div class="port18"><div class="tray18"><button id="disc18" data-mu="library"></button></div><i class="pin18"></i><i class="pin18"></i></div>
    </div>
    <div id="library18" hidden><div class="filters18">${key('all','Все диски · 6')}${key('favs','Избранное')}</div><div id="stack18"></div></div>
    <div id="board18" hidden><div class="eqhead18"><b>Эквалайзер</b><span>± 8 дБ</span></div>
    <div class="bands18">${freq.map((f,i)=>`<label><output id="db18${i}">0</output><input id="hz18${i}" aria-label="${f} Гц" type="range" min="-8" max="8" step="1" value="${gains[i]}"><span>${f>=1000?f/1000+'к':f}</span></label>`).join('')}</div>
    <div class="presets18">${presets.map(([n],i)=>key('preset'+i,n)).join('')}</div></div>
   </div>
   <div id="lower18">
    <div class="lcd18">
     <div class="lcdtop18"><span id="count18"></span><b id="led18"></b><span id="bpm18"></span></div>
     <div class="name18">${key('mode','','Повтор')}<div><b id="t18"></b><small id="cn18" lang="zh-Hans"></small></div>${key('like',icon('heart'),'В избранное')}</div>
     ${key('viz','<canvas id="viz18" width="640" height="100"></canvas>','Переключить вид спектра')}
     <div class="seekline18"><time id="elapsed18"></time><input type="range" min="0" max="1000" step="1" id="seek18" aria-label="Позиция в треке"><time id="total18"></time></div>
    </div>
    <div class="keys18">${key('prev',icon('prev'),'Предыдущий трек')}${key('play','','Воспроизвести')}${key('next',icon('next'),'Следующий трек')}</div>
    <div class="loud18">${key('mute',icon('vol'),'Звук')}<input type="range" min="0" max="100" step="1" id="vol18" aria-label="Громкость"><output id="v18"></output></div>
    <div class="tabs18">${key('library',ico.list+' Диски')}${key('deck',icon('disk')+' Плеер')}${key('board',icon('eq')+' Звук')}</div>
   </div>
  </div>`
 }
 function switchTab(k){
  tab=k
  for(let n of ['deck','board','library']){
   $(n+'18').hidden=n!==k
   q('.tabs18 [data-mu='+n+']').setAttribute('aria-pressed',k===n)
  }
  if(k==='library')library()
  if(k==='board')tune()
  if(k==='deck'&&graph==='plain')toast('В этом браузере эквалайзер недоступен')
 }
 function mount(){
  switchTab(tab)
  $('seek18').oninput=e=>{let t=dur()*e.target.value/1000;if(a.readyState){take=0;a.currentTime=t}else take=t;progress()}
  $('seek18').onchange=store
  $('vol18').oninput=e=>{vol=+e.target.value;if(vol)restore=vol;volume();store()}
  freq.forEach((f,j)=>$('hz18'+j).oninput=e=>{gains[j]=+e.target.value;tune();store()})
  reflect()
 }
 function click(e){
  const k=e.target.closest('[data-mu]')?.dataset.mu
  if(!k)return false
  if(animating)return true
  if(['library','deck','board'].includes(k))switchTab(k)
  else if(k==='play')toggle()
  else if(k==='prev'||k==='next')step(k==='prev'?-1:1)
  else if(k==='like'){likes.has(id)?likes.delete(id):likes.add(id);if(tab==='library')library()}
  else if(k==='all'||k==='favs'){only=k==='favs';library()}
  else if(k.startsWith('track')){history=[];bag=[];choose(+k.slice(5));switchTab('deck')}
  else if(k==='mode'){mode=(mode+1)%3;bag=[];history=[];toast(['Повтор всех дисков','Повтор одного трека','Вперемешку'][mode])}
  else if(k==='viz')style=1-style
  else if(k==='mute'){vol=vol?0:restore;volume()}
  else if(k.startsWith('preset')){gains=presets[+k.slice(-1)].slice(1);tune()}
  reflect();store();return true
 }
 function close(){intent=false;tab='deck';only=false;sync();store()}
 function back(){if(tab==='deck')return false;switchTab('deck');return true}
 setSrc()
 return {view,mount,sync,click,close,title,back}
})()
