'use strict'
window.Radio19=(()=>{
  const episodes=[
    ['01','5 января','Кокос в эфире','Китайская улица',202],
    ['02','6 января','Заказ № 28','В кафе',192],
    ['03','7 января','Рождество под пальмой','Как найти дорогу',196],
    ['05','9 января','Кто тридцать девятый?','Общее фото',201],
    ['06','10 января','Эфир, который стирают','Я помню',205]
  ]
  const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
  const svg=d=>'<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="'+d+'"/></svg>'
  const play=svg('M6 3L21 12 6 21Z'), pause=svg('M5 4H10V20H5ZM14 4H19V20H14Z')
  const view=()=>`<section class="fm19" aria-label="Радиоприёмник">
    <div class="receiver">
      <div class="fmDial"><div><b>ZHIDAO <i>FM</i></b><span lang="zh">知道电台</span></div>
        <div class="scale"><span>88</span><span>94</span><strong>98.6</strong><span>104</span><span>108</span></div>
      </div>
      <div class="lcd">
        <small role="status"></small><strong class="fmTitle"></strong>
        <label><time>0:00</time><input type="range" aria-label="Позиция в выпуске" min="0" step="1" value="0"><time></time></label>
      </div>
      <div class="transport">
        <button data-fm="back" aria-label="Назад на 15 секунд">↶ 15</button>
        <button data-fm="play" aria-label="Слушать">${play}</button>
        <button data-fm="forward" aria-label="Вперёд на 15 секунд">15 ↷</button>
      </div>
    </div>
    <div class="fmCaption">Выпуски <small>Хайнань • 2027</small></div>
    ${episodes.map(([id,date,title,topic,seconds],i)=>`<button class="fmRow" data-ep="${i}">
      <b>${id}</b><span>${title}<small>${date} · ${topic}</small></span>
      <time>${clock(seconds)}</time><i>${play}</i></button>`).join('')}
  </section>`
  let dispose
  // Дети слышат выпуск не раньше его даты (по Шанхаю). Дата берётся у сервера: часы телефона можно перевести.
  const days=['2027-01-05','2027-01-06','2027-01-07','2027-01-09','2027-01-10']
  const shanghai=at=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(at)
  function mount(root,key,gated){
    dispose?.()
    let today=gated?shanghai(new Date()):null, live=true
    const opened=i=>!today||days[i]<=today
    const get=s=>root.querySelector(s)
    const audio=new Audio(), seek=get('input'), main=get('[data-fm="play"]')
    audio.preload='none'
    const system=window.Sound19, release=system?.media(audio,'voice')
    let state={}
    try{state=JSON.parse(localStorage.getItem(key))||{}}catch{}
    let index=Math.max(0,episodes.findIndex(e=>e[0]===state.last))
    let loaded=false, error='', startAt=0, token=0, lastWrite=-1
    const current=()=>episodes[index]
    const duration=()=>Number.isFinite(audio.duration)&&loaded?audio.duration:current()[4]
    const position=()=>loaded&&audio.readyState?audio.currentTime:startAt
    function remember(){
      state.last=current()[0]
      state[state.last]=audio.ended?0:Math.floor(position())
      try{localStorage.setItem(key,JSON.stringify(state))}catch{}
    }
    function progress(){
      seek.max=Math.ceil(duration())
      seek.value=position()
      get('label time').textContent=clock(position())
      get('time:last-child').textContent=clock(duration())
      seek.setAttribute('aria-valuetext',clock(position())+' из '+clock(duration()))
    }
    function paint(){
      const playing=!audio.paused, ep=current()
      root.classList.toggle('on',playing)
      get('.fmTitle').textContent=ep[2]
      get('[role=status]').textContent=error||('№ '+ep[0]+'  •  '+(playing?(audio.readyState<3?'Загрузка…':'В эфире'):audio.ended?'Завершён':position()>0?'Пауза':ep[1]))
      main.innerHTML=playing?pause:play
      main.setAttribute('aria-label',playing?'Пауза':'Слушать')
      root.querySelectorAll('[data-ep]').forEach((row,i)=>{
        row.setAttribute('aria-current',String(i===index))
        row.querySelector('i').innerHTML=i===index&&playing?pause:play
      })
      progress()
    }
    function lock(){
      root.querySelectorAll('[data-ep]').forEach((row,i)=>{
        const shut=!opened(i), ep=episodes[i]
        row.disabled=shut
        row.querySelector('span').innerHTML=shut?'Новый выпуск<small>Откроется '+ep[1]+'</small>':ep[2]+'<small>'+ep[1]+' · '+ep[3]+'</small>'
      })
      const main=root.querySelector('[data-fm="play"]')
      main.disabled=!opened(index)
    }
    function select(i){
      if(loaded){remember();audio.pause();audio.removeAttribute('src');audio.load()}
      token++;loaded=false;index=i;error=''
      startAt=Math.max(0,Number(state[current()[0]])||0)
      if(startAt>=current()[4]-1)startAt=0
      paint()
    }
    function toggle(){
      if(!opened(index))return
      if(!audio.paused){audio.pause();return}
      if(system&&!system.volume('voice')){error='Включите голосовые в «Система → Звук»';paint();return}
      if(!loaded||audio.error){
        audio.src='radio/EP'+current()[0]+'.mp3'
        loaded=true
      }
      const id=++token
      error=''
      audio.play().catch(e=>{
        if(id!==token||e.name==='AbortError')return
        error='Не удалось запустить. Нажмите ▶ ещё раз'
        paint()
      })
      paint()
    }
    function jump(t){
      startAt=Math.max(0,Math.min(duration(),t))
      if(loaded&&audio.readyState)audio.currentTime=startAt
      progress();remember()
    }
    root.onclick=e=>{
      const b=e.target.closest('button')
      if(!b)return
      if(b.dataset.ep!==undefined&&+b.dataset.ep!==index)select(+b.dataset.ep)
      if(b.dataset.fm==='back')jump(position()-15)
      else if(b.dataset.fm==='forward')jump(position()+15)
      else toggle()
    }
    seek.oninput=()=>jump(+seek.value)
    audio.onloadedmetadata=()=>{if(startAt)audio.currentTime=Math.min(startAt,duration());progress()}
    audio.onplaying=paint
    audio.onpause=audio.onended=()=>{remember();paint()}
    audio.ontimeupdate=()=>{
      progress()
      const bucket=Math.floor(position()/5)
      if(bucket!==lastWrite&&audio.readyState){lastWrite=bucket;remember()}
    }
    audio.onerror=()=>{if(loaded){error='Проверьте связь и нажмите ▶';paint()}}
    const stop=()=>{audio.pause();remember()}
    const check=e=>{if(document.hidden||e.detail===true||system&&!system.volume('voice'))stop()}
    const listeners=[[document,'visibilitychange',check],[window,'hush19',check],[window,'sound19change',check],[window,'pagehide',stop]]
    listeners.forEach(([node,name,fn])=>node.addEventListener(name,fn))
    dispose=()=>{
      live=false;stop();token++;loaded=false
      listeners.forEach(([node,name,fn])=>node.removeEventListener(name,fn))
      release?.()
      audio.onpause=audio.onended=audio.ontimeupdate=audio.onerror=audio.onloadedmetadata=audio.onplaying=null
      audio.removeAttribute('src');audio.load()
      dispose=null
    }
    // Без сохранённого выпуска — самый свежий из открытых.
    const pick=()=>{
      const last=episodes.findIndex(e=>e[0]===state.last)
      return last>=0&&opened(last)?last:Math.max(0,episodes.map((e,i)=>i).filter(opened).pop()??0)
    }
    if(gated){
      select(pick());lock()
      fetch(location.pathname,{method:'HEAD',cache:'no-store'}).then(r=>{
        const at=Date.parse(r.headers.get('date'))
        if(!live||!at||shanghai(at)===today)return
        today=shanghai(at);if(!opened(index))stop();select(pick());lock()
      }).catch(()=>{})
    }else select(index)
  }
  return {view,mount,close:()=>dispose?.()}
})()
