// One context per OS. Child frames call parent.Sound19, never create their own mixer.
(() => {
 'use strict'
 const bank=window.SoundBank19
 if(!bank)return
 const defaults={master:48,system:65,game:64,music:0,air:0,voice:70,muted:false}
 const prefs={...defaults},storage=document.documentElement.hasAttribute('data-sound-lab')?'zhidao.sound19.lab':'zhidao.sound19.v1'
 try{
  const saved=JSON.parse(localStorage.getItem(storage))
  if(!document.documentElement.hasAttribute('data-sound-lab')&&!saved && JSON.parse(localStorage.getItem('os-account19-prefs'))?.sound===false)prefs.muted=true
  for(const k in defaults)if(typeof saved?.[k]===typeof defaults[k])prefs[k]=k==='muted'?saved[k]:Math.max(0,Math.min(100,saved[k]))
 }catch{}
 const voices=new Set(),pending=new Map(),decoding=new Map(),buffers=new Map(),last=new Map(),mediaNodes=new Map()
 let ctx,output,ambient='',focusUntil=0
 const volume=k=>prefs.muted?0:prefs.master/100*(prefs[k]??100)/100
 function refresh(){
  for(const [el,{channel,base}] of mediaNodes){
   el.muted=!volume(channel)||document.hidden
   el.volume=base*volume(channel)
  }
  if(output){
   output.gain.setTargetAtTime(volume('manual'),ctx.currentTime,.014)
   for(const v of voices){
    v.gain.gain.cancelScheduledValues(ctx.currentTime)
    v.gain.gain.setTargetAtTime((prefs[v.channel]??100)/100,ctx.currentTime,.045)
   }
  }
  if(!volume('manual'))stop()
  else for(const ch of ['system','game','music','voice'])if(!volume(ch))stopChannel(ch)
  if(!volume('air'))stopChannel('air')
  else background(ambient)
 }
 function change(patch){
  Object.assign(prefs,patch)
  try{localStorage.setItem(storage,JSON.stringify(prefs))}catch{}
  refresh()
  window.dispatchEvent(new Event('sound19change'))
 }
 function media(el,channel){
  mediaNodes.set(el,{channel,base:el.volume})
  refresh()
  return ()=>mediaNodes.delete(el)
 }
 function unlock(){
  if(!volume('manual')||document.hidden)return
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)()
    output=ctx.createGain()
    const shelf=ctx.createBiquadFilter()
    shelf.type='highshelf'
    shelf.frequency.value=6500
    shelf.gain.value=-6
    output.connect(shelf).connect(ctx.createDynamicsCompressor()).connect(ctx.destination)
    refresh()
   }
   if(ctx.state!=='running')ctx.resume().then(()=>background(ambient)).catch(()=>{})
   else background(ambient)
  }catch{}
 }
 async function load(url){
  if(buffers.has(url))return buffers.get(url)
  if(!decoding.has(url)){
   const task=(async()=>{
    const controller=new AbortController()
    const timer=setTimeout(()=>controller.abort(),8000)
    try{
     const response=await fetch(url,{signal:controller.signal,cache:'force-cache'})
     if(!response.ok)throw Error('audio offline')
     return await ctx.decodeAudioData(await response.arrayBuffer())
    }finally{clearTimeout(timer)}
   })().then(buffer=>{
    // Blend the last 80 ms into the first 80 ms of each ambience.
    for(const [file,start,duration,ch] of Object.values(bank)){
     if(file!==url||ch!=='air')continue
     const rate=buffer.sampleRate,a=Math.round(start*rate),end=Math.round((start+duration)*rate),n=Math.round(.08*rate)
     for(let c=0;c<buffer.numberOfChannels;c++){
      const pcm=buffer.getChannelData(c)
      for(let j=0;j<n;j++){
       const w=.5-.5*Math.cos(Math.PI*j/n)
       pcm[end-n+j]=pcm[end-n+j]*(1-w)+pcm[a+j]*w
      }
     }
    }
    const bytes=b=>b.length*b.numberOfChannels*4
    while(buffers.size&&(buffers.size>=4||[...buffers.values(),buffer].reduce((n,b)=>n+bytes(b),0)>32*1024*1024))
     buffers.delete(buffers.keys().next().value)
    buffers.set(url,buffer)
    return buffer
   }).finally(()=>decoding.delete(url))
   decoding.set(url,task)
  }
  return decoding.get(url)
 }
 function release(v){
  if(!voices.delete(v))return
  v.finish?.()
  const now=ctx.currentTime
  if(v.start>now){v.source.stop();return}
  v.gain.gain.cancelScheduledValues(now)
  v.gain.gain.setTargetAtTime(0,now,(v.loop||v.tune) ? .055 : .009)
  v.source.stop(now+((v.loop||v.tune) ? .28 : .045))
 }
 function cancel(test){
  for(const [key,v] of pending)if(test(v)){
   pending.delete(key)
   v.controller?.abort()
   v.notify?.()
  }
  for(const v of voices)if(test(v))release(v)
 }
 function stop(key){cancel(v=>!key||v.key===key)}
 function stopChannel(channel){cancel(v=>v.channel===channel)}
 function scene(){ambient='';stop();focusUntil=0}
 function speak(text){
  const id=Object.keys(bank).find(k=>bank[k][3]==='voice'&&bank[k][5]===text)
  return id
 }
 // No delayed startup on an unrelated gesture after the splash has closed.
 const themeKey=storage+'.boot'
 function theme(){
  try{const k=localStorage.getItem(themeKey);if(['dawn','prism'].includes(k))return k}catch{}
  return 'boot'
 }
 // Заставка (intro.js): ready() заранее грузит мелодию, play() отдаёт её часы —
 // сколько секунд уже слышно. Часов нет — звука не будет, картинка идёт сама.
 window.ZhidaoIntroSound={session(){
  try{
   if(new URLSearchParams(location.search).get('introSound')==='off'||localStorage.getItem('zhidao.v4.sounds.muted')==='1')return null
  }catch{}
  const key=theme(),stopTheme=()=>stop(key)
  return {theme:key,stop:stopTheme,
   async ready(){
    if(!volume('system'))return
    unlock()
    // Без касания браузер может держать звук закрытым — тогда не ждём и не качаем.
    for(let i=0;i<6&&ctx&&ctx.state!=='running';i++)await new Promise(r=>setTimeout(r,50))
    if(ctx?.state==='running')await load(bank[key][0])
   },
   async play(){
    if(ctx?.state!=='running'||!buffers.has(bank[key][0])||!await play(key))return null
    const v=[...voices].find(x=>x.key===key)
    return ()=>v&&voices.has(v)&&ctx.state==='running'?ctx.currentTime-v.start-Math.min(ctx.outputLatency||0,.4):null
   }}
 }}
 function background(key){
  if(key!==ambient){stopChannel('air');ambient=key}
  if(key&&ctx?.state==='running'&&volume('air')&&!pending.has(key)&&![...voices].some(v=>v.loop))play(key)
 }
 // Resolve a clip only from the exact line already provided by the story API.
 // This keeps unrevealed lines out of the public catalog. It isn't server authorization.
 async function spokenBuffer(text,signal,actor){
  const hash=bytes=>crypto.subtle.digest('SHA-256',bytes)
  const bytes=await hash(new TextEncoder().encode('zhidao:'+actor+':v1:'+text))
  const id=Array.from(new Uint8Array(await hash(bytes)).slice(0,12),x=>x.toString(16).padStart(2,'0')).join('')
  const response=await fetch((actor==='zero'?'zero19/':'voice19/')+id+'.json',{signal,cache:'force-cache'})
  if(!response.ok)throw Error('No recording')
  const data=Uint8Array.from(atob(await response.json()),c=>c.charCodeAt(0))
  const key=await crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['decrypt'])
  const mp3=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12))
  return ctx.decodeAudioData(mp3)
 }
 function animateSpeech(v,clip,buffer){
  const samples=buffer.getChannelData(0)
  const draw=()=>{
   if(!voices.has(v))return
   const i=Math.floor((ctx.currentTime-v.start)*buffer.sampleRate)
   let peak=0
   for(let j=Math.max(i,0);j<Math.min(samples.length,i+buffer.sampleRate*.035);j+=4)
    peak=Math.max(peak,Math.abs(samples[j]))
   clip.motion?.(peak>.024)
   v.raf=requestAnimationFrame(draw)
  }
  v.finish=()=>{
   cancelAnimationFrame(v.raf)
   clip.motion?.(false)
   clip.done()
   v.finish=null
  }
  draw()
 }
 function lineButton(node,text,motion,prepare,actor='xz'){
  if(actor!=='xz'&&actor!=='zero')return
  if(!text||!window.crypto?.subtle)return
  const b=node.ownerDocument.createElement('button')
  b.type='button'
  const label='▶ Послушать'
  b.textContent=label
  b.className='xz-listen'
  if(actor==='zero'){
   b.classList.add('zero-listen')
   motion=active=>b.classList.toggle('voiced',active)
  }
  let task
  const clear=()=>{task=null;b.textContent=label;b.setAttribute('aria-pressed','false')}
  b.addEventListener('keydown',e=>e.stopPropagation())
  b.addEventListener('click',async e=>{
   e.stopPropagation()
   if(task){task.abort();clear();return}
   if(!volume('voice')){b.textContent='Звук выключен';return}
   unlock()
   prepare?.()
   const job=new AbortController()
   task=job
   b.textContent='Загрузка…'
   const timeout=setTimeout(()=>{job.abort();if(!task)b.textContent='↻ Повторить'},8000)
   const done=()=>{if(task===job)clear()}
   const ok=await play(actor+'-line',false,0,job.signal,{text,motion,done,actor})
   clearTimeout(timeout)
   if(task!==job)return
   if(!ok){clear();b.textContent='↻ Повторить';return}
   b.textContent='■ Стоп'
   b.setAttribute('aria-pressed','true')
  })
  node.append(b)
 }
 async function play(key,preview=false,delay=0,signal,clip){

  if(signal?.aborted)return false
  const row=clip?[null,0,0,"voice","speech"]:Object.prototype.hasOwnProperty.call(bank,key)?bank[key]:null,now=performance.now()
  if(!row||!ctx||document.hidden)return false
  let [url,at,duration,ch,group]=row,channel=preview?'manual':ch,loop=ch==='air'&&!preview
  // Мелодия заставки идёт в канале «Система» (он включён сразу), но ведёт себя как музыка.
  const tune=ch==='music'||group==='boot'
  const priority=clip||preview||key.startsWith('blackout') ? 5
   : group==='dark'||ch==='voice' ? 4
   : tune||group==='rewards' ? 3 : loop ? 0 : 2
  if(!preview&&priority<5&&[...pending.values(),...voices].some(v=>v.priority===5&&!v.loop))return false
  if(!volume(channel)||(!preview&&(now-(last.get(key)??-Infinity)<(loop?0:140)||priority<3&&!loop&&now<focusUntil)))return false
  last.set(key,now)
  if(preview)scene()
  if(tune&&!preview&&[...voices,...pending.values()].some(v=>v.priority>=4))return false
  if(priority>=4){
   cancel(v=>!v.loop&&(priority>=5||v.priority<=priority))
   focusUntil=now+600
  }
  if(ch==='music'||ch==='voice')stopChannel(ch)
  if(!preview&&!loop&&!tune)cancel(x=>x.channel===channel&&!x.loop&&x.priority<=priority)
  stop(key)
  const due=ctx.currentTime+delay
  const v={key,channel,loop,priority,tune}
  if(clip){v.controller=new AbortController();v.notify=clip.done}
  const abort=()=>cancel(x=>x===v)
  signal?.addEventListener('abort',abort,{once:true})
  pending.set(key,v)
  try{
   const buffer=clip?await spokenBuffer(clip.text,v.controller.signal,clip.actor):await load(url)
   if(clip)duration=buffer.duration
   if(pending.get(key)!==v||ctx.state!=='running'||document.hidden||!volume(channel)||(!loop&&!preview&&performance.now()-now>(clip?8000:priority>=3?3500:700)))return false
   const t=Math.max(ctx.currentTime,due)
   if(delay&&t-due>.12)return false
   const overlap=[...voices].filter(x=>x.start<t+duration&&x.end>t)
   if(overlap.length>=5){
    const first=overlap.filter(x=>!x.loop).sort((a,b)=>a.priority-b.priority)[0]
    if(!first||first.priority>priority)return false
    release(first)
   }
   const source=ctx.createBufferSource(),gain=ctx.createGain()
   Object.assign(v,{source,gain,start:t,end:loop?Infinity:t+duration})
   source.buffer=buffer
   source.connect(gain).connect(output)
   gain.gain.setValueAtTime(0,t)
   gain.gain.linearRampToValueAtTime((prefs[channel]??100)/100,t+(loop ? .5 : tune ? .12 : .003))
   source.onended=()=>{v.finish?.();signal?.removeEventListener('abort',abort);voices.delete(v);source.disconnect();gain.disconnect()}
   if(loop){source.loop=true;source.loopStart=at+.08;source.loopEnd=at+duration;source.start(0,at)}
   else {
    if(tune){
     gain.gain.setValueAtTime((prefs[channel]??100)/100,t+duration-.3)
     gain.gain.linearRampToValueAtTime(0,t+duration)
    }
    source.start(t,at,duration)
   }
   voices.add(v)
   if(clip)animateSpeech(v,clip,buffer)
   return true
  }catch{return false}finally{if(!voices.has(v))signal?.removeEventListener('abort',abort);if(pending.get(key)===v)pending.delete(key)}
 }
 const labels={master:'Общая громкость',system:'Система',game:'Игровые эффекты',music:'Музыка',air:'Атмосфера',voice:'Голосовые сообщения'}
 const samples={master:'confirm',system:'login',game:'win',music:'asya',air:'shore',voice:'say2'}
 const accentKey=storage+'.accent'
 function accent(){
  try{
   const id=localStorage.getItem(accentKey)
   if(id==='jade'||id==='halo')return id
  }catch{}
  return 'confirm'
 }
 const landscapeKey=storage+'.landscape'
 function landscape(){
  try{
   const id=localStorage.getItem(landscapeKey)
   if(bank[id]?.[3]==='air')return id
  }catch{}
  return ''
 }
 function controls(){
  return '<details class="mix19"><summary>Звук</summary><button data-mix="mute">'+(prefs.muted?'Включить звук':'Выключить звук')+'</button>'+
  Object.keys(labels).map(k=>'<label>'+labels[k]+' <output>'+prefs[k]+'%</output><input type="range" min="0" max="100" data-volume="'+k+'" value="'+prefs[k]+'"></label><button data-mix="'+k+'" aria-label="Прослушать · '+labels[k]+'">▶</button>').join('')+
  '<label>Сигнал подтверждения<select data-accent>'+['confirm','jade','halo'].map(id=>'<option value="'+id+'" '+(id===accent()?'selected':'')+'>'+bank[id][5]+'</option>').join('')+'</select></label>'+
  '<label>Атмосфера в окнах системы<select data-landscape><option value="">Без фона</option>'+
  Object.keys(bank).filter(k=>bank[k][3]==='air').map(k=>'<option value="'+k+'" '+(landscape()===k?'selected':'')+'>'+bank[k][5]+'</option>').join('')+
  '</select></label><button data-mix="reset">Сбросить настройки</button><label>Мелодия заставки<select data-boot-theme>'+['boot','dawn','prism'].map(id=>'<option value="'+id+'" '+(theme()===id?'selected':'')+'>'+bank[id][5]+'</option>').join('')+'</select></label><small role="status"></small></details>'
 }
 document.addEventListener('change',e=>{
  if(e.target.matches('[data-accent]')){
   const id=e.target.value
   if(!['confirm','jade','halo'].includes(id))return
   try{localStorage.setItem(accentKey,id)}catch{}
   unlock()
   play(id)
  }
  if(e.target.matches('[data-landscape]')){
   try{localStorage.setItem(landscapeKey,e.target.value)}catch{}
   unlock()
   background(e.target.value)
  }
  if(e.target.matches('[data-boot-theme]')){
   try{localStorage.setItem(themeKey,e.target.value)}catch{}
   unlock()
   play(theme())
  }
 })
 document.addEventListener('input',e=>{
  const k=e.target.dataset?.volume
  if(!Object.prototype.hasOwnProperty.call(labels,k))return
  change({[k]:+e.target.value})
  e.target.previousElementSibling.textContent=prefs[k]+'%'
  unlock()
 })
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-mix]'),box=b?.closest('.mix19')
  if(!box)return
  const k=b.dataset.mix
  if(k==='mute'||k==='reset'){
   if(k==='reset'){
    try{localStorage.removeItem(accentKey);localStorage.removeItem(landscapeKey);localStorage.removeItem(themeKey)}catch{}
    scene()
   }
   change(k==='reset'?defaults:{muted:!prefs.muted})
   box.outerHTML=controls().replace('<details ','<details open ')
   document.querySelector('#settings .mix19 a')?.remove()
   unlock()
  }else{
   unlock()
   const status=box.querySelector('small')
   status.textContent=!volume(k)?'Включи звук и прибавь громкость.':''
   if(volume(k))play(samples[k],true).then(ok=>{if(!ok)status.textContent='Запись пока недоступна.'})
  }
 })
 for(const event of ['pointerdown','keydown','touchend','click'])document.addEventListener(event,unlock,{capture:true,passive:true})
 document.addEventListener('visibilitychange',()=>{
  for(const [el,{channel}] of mediaNodes)el.muted=document.hidden||!volume(channel)
  if(document.hidden){stop();ctx?.suspend().catch(()=>{})}
  else if(ctx)unlock()
 })
 window.addEventListener('pagehide',()=>{stop();buffers.clear()})
 window.addEventListener('storage',e=>{
  if(e.key!==storage||!e.newValue)return
  try{
   const next=JSON.parse(e.newValue)
   for(const k in defaults)if(typeof next[k]===typeof defaults[k])prefs[k]=k==='muted'?next[k]:Math.max(0,Math.min(100,next[k]))
   refresh()
   window.dispatchEvent(new Event('sound19change'))
   const panel=document.querySelector('.mix19')
   if(panel){panel.outerHTML=panel.open?controls().replace('<details ','<details open '):controls();document.querySelector('#settings .mix19 a')?.remove()}
  }catch{}
 })
 function frame(child){
  for(const name of ['pointerdown','keydown','touchend','click'])child.document.addEventListener(name,unlock,{capture:true,passive:true})
 }
 function warm(key){
  const row=bank[key]
  if(row&&ctx&&volume(row[3])&&!document.hidden)load(row[0]).catch(()=>{})
 }
 window.Sound19={lineButton,accent,landscape,frame,warm,stopChannel,muted:()=>prefs.muted,mute:muted=>change({muted}),play,stop,scene,unlock,media,volume,background,controls,speak,enabled:()=>!!volume('manual')}
})();
