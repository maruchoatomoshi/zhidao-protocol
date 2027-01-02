'use strict'
window.account19 = (() => {
  const el = id => document.getElementById(id)
  const gate = el('login19'), desk = el('device'), pass = el('passport19')
  const local = el('local19'), pair = el('pair19'), picker = el('season19')
  // Keep the OS, MAX session and music mounted while staff switch tools.
  const panel=document.createElement('dialog'), toolbar=document.createElement('div')
  const home=document.createElement('button'), close=document.createElement('button')
  const launcher=document.createElement('button'), caption=document.createElement('strong')
  const style=document.createElement('link')
  style.rel='stylesheet'
  style.href='../counselor-shell.css'
  document.head.append(style)
  panel.id='staff19'
  panel.setAttribute('aria-label','Панель вожатого')
  home.textContent='‹ Панель'
  close.textContent='×'
  close.setAttribute('aria-label','Закрыть панель')
  toolbar.append(home,caption,close)
  panel.append(toolbar)
  document.body.append(panel)
  launcher.id='staffLaunch19'
  launcher.type='button'
  launcher.className='gold'
  launcher.hidden=true
  launcher.textContent='Панель вожатого'
  const shopLink=document.createElement('a')
  shopLink.textContent='Магазин'
  shopLink.hidden=true
  shopLink.onclick=e=>{
    if(window.Street19&&shopApi.sid()&&typeof launch==='function'){
      e.preventDefault()
      if(pass.open)pass.close()
      launch('mart')
    }
  }
  el('admin19').before(shopLink,launcher)
  const medalLink=document.createElement('button'), album=document.createElement('dialog')
  const medalStyle=document.createElement('link')
  medalStyle.rel='stylesheet'
  medalStyle.href='../medals.css?v=1'
  document.head.append(medalStyle)
  medalLink.textContent='Медали'
  medalLink.type='button'
  medalLink.hidden=true
  shopLink.before(medalLink)
  const avatarLink=document.createElement('button')
  avatarLink.textContent='Моя аватарка'
  avatarLink.type='button'
  avatarLink.hidden=true
  medalLink.before(avatarLink)
  const avatarApi={save:image=>api('me/avatar',{image},csrfHeaders(),'POST'),
    remove:()=>api('me/avatar/remove',{},csrfHeaders(),'POST')}
  avatarLink.onclick=()=>{if(user)window.Avatar19.open(avatarApi)}
  async function loadFace(){
    const uid=user?.account.id
    avatarLink.hidden=!uid
    if(!uid)return
    try{const got=await api('me/avatar');if(uid===user?.account.id)window.Avatar19.apply(got)}catch{}
  }
  album.id='medals19'
  album.setAttribute('aria-label','Медали сезона')
  document.body.append(album)
  let albumRequest=0
  function hideMedals(){
    albumRequest++
    if(album.open)album.close()
    album.replaceChildren()
  }
  album.addEventListener('cancel',hideMedals)
  function medalNode(parent,tag,text){
    const node=document.createElement(tag)
    node.textContent=text
    parent.append(node)
    return node
  }
  medalLink.onclick=async()=>{
    if(!current?.is_member||!user||medalLink.hidden)return
    const sid=current.id, owner=user.account.id, ticket=++albumRequest
    album.replaceChildren()
    const heading=medalNode(album,'header','')
    const label=medalNode(heading,'strong','Медали сезона')
    const back=medalNode(heading,'button','Закрыть')
    back.type='button'
    back.onclick=hideMedals
    const status=medalNode(album,'p','Собираем коллекцию…')
    status.setAttribute('role','status')
    album.showModal()
    album.scrollTop=0
    try{
      const data=await api('seasons/'+sid+'/medals')
      if(ticket!==albumRequest||!album.open||current?.id!==sid||user?.account.id!==owner)return
      if(data.account_id!==owner||data.season_id!==sid)return reset('Аккаунт изменился.')
      label.textContent='Медали · '+data.earned+' / '+data.total
      status.textContent=data.name+' · '+(data.earned===data.total?'Коллекция собрана!':'Медали открываются автоматически.')
      const grid=medalNode(album,'section','')
      for(const m of data.items){
        const hidden=m.secret&&!m.earned
        const tile=medalNode(grid,'article','')
        tile.className=m.earned?(m.secret?'earned rare':'earned'):'locked'
        medalNode(tile,'b',hidden?'?':m.symbol).setAttribute('aria-hidden','true')
        medalNode(tile,'h3',hidden?'Секретная медаль':m.title)
        medalNode(tile,'span',hidden?'Условие откроется вместе с медалью':m.hint)
        if(!hidden&&!m.earned){
          const bar=medalNode(tile,'progress','')
          bar.max=m.goal
          bar.value=m.progress
          bar.setAttribute('aria-label',m.title)
        }
        medalNode(tile,'small',hidden?'Скрыта':m.earned?(m.secret?'Секрет раскрыт':'Получена'):m.progress+' из '+m.goal)
      }
    }catch(e){
      if(ticket!==albumRequest)return
      if(e.status===401)return reset('Сессия завершилась.')
      status.textContent=e.status===403?'Коллекция недоступна.':'Не удалось загрузить медали. Закрой и открой коллекцию ещё раз.'
    }
  }
  const dailyLink=document.createElement('button'), daily=document.createElement('dialog')
  const dailyStyle=document.createElement('link')
  dailyStyle.rel='stylesheet'
  dailyStyle.href='../daily-chinese.css?v=1'
  document.head.append(dailyStyle)
  dailyLink.textContent='Китайский на сегодня'
  dailyLink.type='button'
  dailyLink.hidden=true
  medalLink.before(dailyLink)
  daily.id='daily19'
  daily.setAttribute('aria-label','Китайский на сегодня')
  document.body.append(daily)
  let dailySerial=0
  function closeDaily(){
    window.Sound19?.stopChannel('voice')
    dailySerial++
    if(daily.open)daily.close()
    daily.replaceChildren()
  }
  daily.addEventListener('cancel',closeDaily)
  function dailyButton(parent,text,action){
    const button=medalNode(parent,'button',text)
    button.type='button'
    button.onclick=action
    return button
  }
  dailyLink.onclick=()=>{
    if(!current?.is_member||!user||dailyLink.hidden)return
    const sid=current.id, owner=user.account.id
    daily.replaceChildren()
    const heading=medalNode(daily,'header','')
    medalNode(heading,'strong','每日中文 · Китайский на сегодня')
    dailyButton(heading,'Закрыть',closeDaily)
    const status=medalNode(daily,'p','Загружаем…')
    status.setAttribute('role','status')
    const body=medalNode(daily,'div','')
    daily.showModal()
    daily.scrollTop=0
    async function request(answer){
      const token=++dailySerial
      body.inert=true
      status.textContent=answer?'Проверяем…':'Загружаем…'
      try{
        const headers={}
        if(answer){
          const cookie=document.cookie.split('; ').find(x=>x.startsWith('zhidao_v4_csrf='))
          headers['X-CSRF-Token']=decodeURIComponent(cookie?.split('=')[1]||'')
          headers['X-Idempotency-Key']=crypto.randomUUID()
        }
        const data=await api('seasons/'+sid+'/daily-chinese',answer,headers)
        if(token!==dailySerial||!daily.open||current?.id!==sid||user?.account.id!==owner)return
        if(data.account_id!==owner||data.season_id!==sid)return reset('Аккаунт изменился.')
        body.replaceChildren()
        const count=data.tasks.filter(t=>t.done).length
        if(answer){
          window.Sound19?.stopChannel('voice')
          window.Sound19?.play(data.correct===false?'error':count===3?'achievement':'success')
        }
        status.textContent=!data.tasks.length?'Сейчас доступны только собранные печати.':
          count===3?'Все три задания выполнены. Печать в коллекции!':
          data.correct===false?'Попробуй ещё раз. Прогресс сохранён.':
          (data.correct?'Верно! ':'')+'Выполнено '+count+' из 3. Собери печать дня.'
        medalNode(body,'small',data.name+' · '+data.day.split('-').reverse().join('.'))
        medalNode(body,'h2',data.theme||'Моя коллекция')
        medalNode(body,'p','Дней подряд · '+data.streak+'     Рекорд · '+data.best)
        const task=data.tasks.findIndex(t=>!t.done)
        if(task>=0){
          const t=data.tasks[task]
          const box=medalNode(body,'article','')
          medalNode(box,'small',['01   Выбери перевод','02   Собери фразу по-китайски','03   Выбери ответ на реплику'][task])
          medalNode(box,'h3',t.prompt)
          const utterance=window.Sound19?.speak(t.prompt)
          if(utterance)dailyButton(box,'▶ Послушать',()=>window.Sound19.play(utterance))
          const send=choices=>request({day:data.day,lesson:data.lesson,task,choices})
          if(task===1){
            const line=medalNode(box,'output','Нажимай на слова по порядку')
            const tiles=medalNode(box,'div','')
            tiles.className='tiles'
            const ids=[]
            const buttons=t.options.map((word,i)=>dailyButton(tiles,word,()=>{
              ids.push(i)
              update()
            }))
            const undo=dailyButton(box,'Убрать последнее',()=>{ids.pop();update()})
            const check=dailyButton(box,'Проверить',()=>send(ids))
            check.className='check'
            function update(){
              line.textContent=ids.map(i=>t.options[i]).join('')||'Нажимай на слова по порядку'
              buttons.forEach((b,i)=>b.disabled=ids.includes(i))
              undo.disabled=!ids.length
              check.disabled=ids.length!==3
            }
            update()
          }else t.options.forEach((word,i)=>dailyButton(box,word,()=>send([i])))
        }
        for(const t of data.tasks)if(t.done){
          const row=medalNode(body,'article','')
          medalNode(row,'small','✓ '+t.prompt)
          medalNode(row,'strong',t.solution)
        }
        medalNode(body,'h3','Печати поездки · '+data.stamps.length)
        if(!data.stamps.length)medalNode(body,'p','Здесь появится первая печать за полный день.')
        const stamps=medalNode(body,'section','')
        for(const stamp of data.stamps){
          const tile=medalNode(stamps,'div','')
          medalNode(tile,'b',stamp.symbol)
          medalNode(tile,'span',stamp.theme)
          medalNode(tile,'small',stamp.day.slice(5).split('-').reverse().join('.'))
        }
        daily.scrollTop=0
      }catch(e){
        if(token!==dailySerial)return
        if(e.status===401)return reset('Сессия завершилась.')
        body.replaceChildren()
        status.textContent=e.status===409?'День сменился или задания закрыты.':
          e.status===403?'Проверь доступ к сезону.':'Не удалось получить ответ. Обнови прогресс.'
        dailyButton(body,'Обновить',()=>request())
      }finally{if(token===dailySerial)body.inert=false}
    }
    request()
  }
  const tools19={counselor:'Вожатый',diaries:'Дневники',rollcall:'Переклички',season:'Сезон','zero-staff':'ZERO',stamps:'Печати'}
  let frame, staffSeason
  function leaveStaff(){
    frame?.remove()
    frame=null
    if(panel.open)panel.close()
  }
  function openStaff(view='counselor',sid=current?.id,call=null){
    if(!Object.hasOwn(tools19,view)||!seasons.some(s=>s.id===sid&&s.can_manage))return
    if(pass.open)pass.close()
    staffSeason=sid
    frame?.remove()
    frame=document.createElement('iframe')
    frame.title=caption.textContent=tools19[view]
    home.hidden=view==='counselor'
    frame.src='../'+view+'.html?season='+sid+'&embedded=1'+(call?'&call='+Number(call):'')
    frame.addEventListener('load',e=>{
      if(e.target!==frame)return
      const doc=frame.contentDocument
      const back=doc?.querySelector('header nav a')
      if(back){
        back.textContent=view==='counselor'?'‹ В приложение':'‹ В панель'
        back.onclick=event=>{event.preventDefault();if(view==='counselor')leaveStaff();else openStaff('counselor',staffSeason)}
      }
      doc?.addEventListener('change',event=>{
        if(event.target.id!=='season')return
        const id=Number(event.target.value)
        if(!seasons.some(s=>s.id===id&&s.can_manage))return
        staffSeason=id
        picker.value=String(id)
        wallet()
      })
      doc?.addEventListener('click',event=>{
        const link=event.target.closest('a[data-tool]')
        if(link){event.preventDefault();openStaff(link.dataset.tool,staffSeason,new URLSearchParams(link.search).get('call'))}
      })
      doc?.addEventListener('keydown',event=>{
        if(event.key!=='Escape'||doc.querySelector('dialog[open]'))return
        event.preventDefault()
        if(view==='counselor')leaveStaff()
        else openStaff('counselor',staffSeason)
      })
    })
    panel.append(frame)
    if(!panel.open)panel.showModal()
  }
  panel.oncancel=e=>{e.preventDefault();if(home.hidden)leaveStaff();else openStaff('counselor',staffSeason)}
  close.onclick=leaveStaff
  home.onclick=()=>openStaff('counselor',staffSeason)
  launcher.onclick=()=>{sessionStorage.setItem('zhidao.asParticipant','0');deskSet(true);if(pass.open)pass.close();openStaff()}
  document.addEventListener('click',event=>{
    const tool=event.target.closest('[data-staff19]')
    if(tool){event.preventDefault();openStaff(tool.dataset.staff19||'counselor')}
  },true)
  const roles = {system_admin:'Системный администратор',architect:'Штаб поездки',operator:'Вожатый',participant:'Участник'}
  const messages = {401:'Неверный логин или пароль.',429:'Слишком много попыток. Подожди минуту.',503:'Вход через MAX пока недоступен.'}
  let user, seasons = [], current, stars = '—', busy = false, revision = 0, loaded = false
  function launchData(){
    try { return window.WebApp?.initData || '' } catch { return '' }
  }
  function message(id, text=''){
    el(id).textContent = text
    el(id).hidden = !text
  }
  // «Я здесь впервые»: кнопка есть, только пока персонал открыл выдачу.
  let firstOpen=false
  async function offerFirst(mode){
    const here=()=>el('new19').hidden=!(firstOpen&&(!local.hidden||!pair.hidden))
    here()
    if(mode!=='local'&&mode!=='pair')return
    try{firstOpen=(await api('first-login')).open}catch{return}
    here()
  }
  function screen(mode, error=''){
    local.hidden = mode !== 'local'
    el('first19').hidden = mode !== 'first'
    el('ticket19').hidden = mode !== 'ticket'
    offerFirst(mode)
    pair.hidden = mode !== 'pair'
    el('max19').hidden = !launchData() || local.hidden
    el('other19').hidden = pair.hidden && el('first19').hidden
    message('status19', mode==='pair'?'Подтверди привязку MAX один раз.':mode==='local'?'Используй учётную запись поездки.':mode==='first'?'Напиши своё имя и кодовое слово.':mode==='ticket'?'Это твой вход.':'Проверяем сессию…')
    message('error19',error)
  }
  async function api(path, data, headers={}, method){
    const controller = new AbortController()
    const timeout = setTimeout(()=>controller.abort(),12000)
    try {
      const response = await fetch('/api/v4/'+path,{
        method:method||(data?'POST':'GET'),credentials:'same-origin',cache:'no-store',redirect:'error',
        signal:controller.signal,headers:{Accept:'application/json',...(data?{'Content-Type':'application/json'}:{}),...headers},
        body:data?JSON.stringify(data):undefined
      })
      if(!response.ok){
        const detail=(await response.json().catch(()=>null))?.detail
        const reason=response.status===409?detail?.reason:null
        throw Object.assign(new Error('API'),{status:response.status,reason,detail})
      }
      return response.status===204?null:await response.json()
    } finally {clearTimeout(timeout)}
  }
  const agenda=document.createElement('dialog'), next=document.createElement('button')
  agenda.className='card19'
  agenda.id='agenda19'
  agenda.setAttribute('aria-label','Расписание поездки')
  document.body.append(agenda)
  next.id='next19'
  next.hidden=true
  el('station17').append(next)
  // До отъезда: отсчёт поверх стола при каждом входе и при нажатии на закрытый
  // раздел (как «запретный вход» первого сезона). Считаем до полуночи первого
  // дня поездки по часам самого телефона — дети ещё дома.
  let trip=null, greeted=false
  // Участнику до начала сезона открыто только это; новые разделы закрыты по умолчанию.
  // Плеер и всё оформление закрыты вместе с играми.
  const OPEN19=['menu','profile','prefs','windows','info','sound','motion','boot','fold']
  const departure=document.createElement('dialog')
  departure.id='departure19'
  departure.setAttribute('aria-label','До поездки')
  // Отсчёт: стеклянный иллюминатор с морем, дни внутри, кольцо секунд и часы под ним.
  const wave='<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22Q50 4 100 22T200 22T300 22T400 22V60H0Z"/></svg>'
  const countdown=title=>'<section data-counting><small>'+title+'</small><div class="orb19"><div class="glass19" aria-hidden="true"><i class="sun19"></i>'+
    '<svg class="isle19" viewBox="0 0 200 60"><path d="M0 60C30 34 52 30 78 44C96 26 122 22 146 40C164 34 184 42 200 60Z"/><path d="M122 33q2-14 9-21q-9 0-13 5q3-8 13-6q-1-7-9-9q9-2 12 7q4-7 13-5q-7 2-9 7q9-2 13 6q-8-4-14-1q-4 7-4 19Z"/></svg>'+
    '<div class="wave19">'+wave+'</div><div class="wave19 near">'+wave+'</div></div>'+
    '<svg class="ring19" viewBox="0 0 200 200" aria-hidden="true"><circle class="ticks" cx="100" cy="100" r="95" pathLength="60"/><circle class="track" cx="100" cy="100" r="88"/><circle class="arc" data-arc cx="100" cy="100" r="88" pathLength="100"/><g data-bubble><circle class="bubble" cx="100" cy="12" r="6.5"/><circle class="shine" cx="98" cy="10" r="2"/></g></svg>'+
    '<div class="days19"><b data-left="days">0</b><small data-left="dayWord">дней</small></div></div>'+
    '<div class="clock19">'+[['hours','часов'],['minutes','минут'],['seconds','секунд']].map(([k,w])=>'<span><b data-left="'+k+'">00</b><small>'+w+'</small></span>').join('<i aria-hidden="true">:</i>')+'</div></section>'
  departure.innerHTML='<button type="button" class="x19" aria-label="Закрыть">×</button><div class="departure19" data-countdown>'+countdown('出发　·　ДО ПОЕЗДКИ НА ХАЙНАНЬ')+
    '<section data-arrived hidden><strong>Летим на Хайнань!</strong></section><p><b></b><span></span></p><button type="button" class="more19" data-trip-notices hidden></button><button type="button" class="more19" data-welcome="quiz">Квиз о Хайнане</button><button type="button" class="more19" data-welcome="novel">Знакомство с вожатыми</button><button type="button" class="ok19">Понятно</button></div>'
  document.body.append(departure)
  departure.addEventListener('click',e=>{
    e.stopPropagation()
    const more=e.target.closest('[data-welcome]')
    if(more){departure.close();return openWelcome(more.dataset.welcome,showDeparture)}
    if(e.target===departure||e.target.closest('.x19,.ok19'))departure.close()
  })
  // «О системе»: те же знакомство и квиз, когда отсчёта уже нет.
  document.addEventListener('click',e=>{
    const more=e.target.closest?.('[data-welcome]')
    if(more&&!departure.contains(more))openWelcome(more.dataset.welcome)
  })
  function openLaundry(){
    const sid=current?.id||trip?.id
    if(!sid||!user||window.account19.locked('laundry','Стирка'))return
    const path='seasons/'+sid+'/laundry', post=(tail,body)=>api(path+tail,body,csrfHeaders(),'POST')
    window.Laundry19.open({asParticipant:asParticipant(),load:()=>api(path),add:slot=>post('/slots',slot),
      book:id=>post('/slots/'+id+'/book'),remove:id=>post('/slots/'+id+'/remove'),
      cancel:(id,who)=>post('/slots/'+id+'/cancel',who?{account_id:who}:{})})
  }
  document.addEventListener('click',e=>{
    if(e.target.closest?.('[data-laundry19]'))openLaundry()
    if(e.target.closest?.('[data-rooms19]'))openRooms()
  })
  function openRooms(){
    const sid=current?.id
    if(!sid||!user||!current.can_manage)return
    const path='seasons/'+sid+'/dorm'
    window.Rooms19.open({load:()=>api(path),place:(account_ids,room)=>api(path,{account_ids,room},csrfHeaders(),'POST')})
  }
  // Комната и соседи в пропуске: сервер отдаёт их только после запуска поездки.
  let myRoom=null
  function paintRoom(){
    const box=el('room19')
    if(!box)return
    box.hidden=!myRoom
    if(!myRoom)return
    box.querySelector('b').textContent='Комната '+myRoom.room
    box.querySelector('span').textContent=myRoom.mates.length?'Соседи: '+myRoom.mates.join(', '):'Соседей пока нет'
  }
  async function roomCard(key,sid){
    try{
      const got=await api('seasons/'+sid+'/dorm')
      if(key!==revision||current?.id!==sid)return
      myRoom=got.room?got:null
      paintRoom()
    }catch{}
  }
  // Подарочный код: участник вводит, вожатый (не в режиме «Игрок») запускает.
  const giftContext=sid=>{
    const path='seasons/'+sid+'/gift', post=(tail,body)=>api(path+tail,body,csrfHeaders(),'POST')
    return {load:()=>api(path),start:body=>post('',body),stop:()=>post('/stop'),
      claim:async code=>{const got=await post('/claim',{code});refresh();return got}}
  }
  function openGift(){
    const sid=current?.id
    if(!sid||!user||window.account19.locked('gift','Код'))return
    if(current.can_manage&&!asParticipant())window.Gift19.panel(giftContext(sid))
    else window.Gift19.enter(giftContext(sid))
  }
  el('dossierbtn19').onclick=()=>{
    const sid=current?.id
    if(sid&&user)window.Dossier19.open({name:user.account.display_name,load:()=>api('seasons/'+sid+'/dossier')})
  }
  // Участника Rewind называет по имени, как и главный экран: карточку могут показать другим.
  const openRecap=()=>{const sid=current?.id;if(sid&&user)window.Recap19.open({load:async()=>{
    const data=await api('seasons/'+sid+'/recap')
    if(user.roles.every(r=>r.code==='participant'))data.name=data.name.trim().split(/\s+/)[0]
    return data
  }})}
  document.addEventListener('click',e=>{
    if(e.target.closest?.('[data-gift19]'))openGift()
    if(e.target.closest?.('[data-recap19]'))openRecap()
    if(e.target.closest?.('[data-trailer19]'))window.Trailer19.open()
  })
  // Раз в полминуты: не объявлен ли код, не пора ли спать, не готовы ли итоги.
  let recapReady=false, beating=false
  const busyScreen=()=>document.hidden||document.querySelector('dialog[open],#appIntro,.xg')
  const once=(key,value)=>{try{if(localStorage.getItem(key)===String(value))return false;localStorage.setItem(key,value)}catch{}return true}
  async function beat(){
    const sid=current?.id, uid=user?.account.id, key=revision
    if(beating||!sid||!uid||!current.is_member||!['active','closed','archived'].includes(current.status)||document.hidden)return
    beating=true
    try{
      const now=await api('seasons/'+sid+'/pulse')
      if(key!==revision)return
      recapReady=now.recap
      if(busyScreen())return
      if(now.gift&&!now.gift.claimed&&once('zhidao.gift19.'+uid,now.gift.id))window.Gift19.ask(giftContext(sid),now.gift)
      else if(now.curfew&&once('zhidao.curfew19.'+uid,now.curfew))window.Gift19.curfew()
      else if(now.capsules_full&&!held()&&document.getElementById('sheet')?.hidden&&once('zhidao.full19.'+uid,now.capsules_full))window.Gift19.full()
      else if(now.recap&&once('zhidao.recap19.'+uid,sid))openRecap()
    }catch{}finally{beating=false}
  }
  setInterval(beat,30000)
  setTimeout(beat,9000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)beat()})
  function openWelcome(kind,back){
    const sid=trip?.id||current?.id
    if(!sid||!user)return
    const path='seasons/'+sid+'/quiz'
    window.Welcome19[kind]({user:user.account.id,quiz:()=>openWelcome('quiz',back),
      load:()=>api(path),
      send:async answers=>{const done=await api(path,{answers},csrfHeaders());refresh();return done}},back)
  }
  // Сезон завершён: магазин и игры закрыты, остаются рейтинг, пропуск и итоги.
  const over=()=>!trip&&['closed','archived'].includes(current?.status)
  function sayOver(name){
    window.Gift19.over(name,current.is_member?openRecap:null)
  }
  // Сезон запущен раньше своего первого дня: замки те же, что до запуска, и открываются сами.
  const held=()=>Boolean(trip?.hold)&&!(trip.manage&&!asParticipant())
  const closed=()=>held()||(trip?.status==='draft'&&!(trip.manage&&!asParticipant()))
  const markClosed=()=>document.body.classList.toggle('locked19',closed())
  const plural=(n,one,few,many)=>n%10===1&&n%100!==11?one:n%10>1&&n%10<5&&(n%100<10||n%100>20)?few:many
  function paintDeparture(){
    if(!trip)return
    const left=Math.max(0,Math.floor((trip.at-Date.now())/1000)), two=n=>String(n).padStart(2,'0')
    const days=Math.floor(left/86400)
    const text={days,dayWord:plural(days,'день','дня','дней'),hours:two(Math.floor(left/3600)%24),
      minutes:two(Math.floor(left/60)%60),seconds:two(left%60)}
    for(const node of document.querySelectorAll('[data-left]'))node.textContent=text[node.dataset.left]
    for(const node of document.querySelectorAll('[data-arc]'))node.setAttribute('stroke-dashoffset',100-(left%60)/.6)
    for(const node of document.querySelectorAll('[data-bubble]'))node.setAttribute('transform','rotate('+(left%60)*6+' 100 100)')
    for(const box of document.querySelectorAll('[data-countdown]')){
      box.querySelector('[data-counting]').hidden=!left
      box.querySelector('[data-arrived]').hidden=Boolean(left)
    }
    if(!left&&trip.status==='active')setTrip(null)
  }
  // Знакомство с вожатыми и квиз открывает Марк Альбертович («Сезон»); повтор — неделю.
  let intro=null
  const preview=()=>Boolean((trip?trip.manage:current?.can_manage)&&!asParticipant())
  const introOpen=()=>preview()||Boolean(intro?.open)
  const introReplay=()=>preview()||Boolean(intro?.replay)
  function paintIntro(){
    departure.querySelector('[data-welcome="novel"]').hidden=!introReplay()
    const quiz=departure.querySelector('[data-welcome="quiz"]'), key=revision
    quiz.hidden=!introOpen()
    if(quiz.hidden||!trip)return
    api('seasons/'+trip.id+'/quiz').then(q=>{
      if(key===revision)quiz.textContent=q.done?'Квиз пройден: '+q.done.score+' из '+q.done.total:'Квиз о Хайнане — получить ★'
    }).catch(()=>{})
  }
  async function loadIntro(){
    const sid=trip?.id||current?.id, uid=user?.account.id
    if(!sid||!uid)return
    let got
    try{got=await api('seasons/'+sid+'/welcome')}catch{return}
    // Сверяем только ребёнка и сезон: обновление экрана во время запроса ответ не отменяет.
    if(uid!==user?.account.id||sid!==(trip?.id||current?.id))return
    intro=got
    paintIntro()
  }
  // Первое знакомство открывается само: при входе или как только настало время и ребёнок ничем не занят.
  const unseen=()=>Boolean(trip&&trip.member&&!trip.manage&&intro?.open&&!window.Welcome19.seen(user.account.id))
  setInterval(async()=>{
    if(!trip||!user||!trip.member||trip.manage||document.hidden||window.Welcome19.seen(user.account.id))return
    await loadIntro()
    if(!unseen())return
    if(departure.open)departure.close()
    if(!busyScreen())openWelcome('novel',showDeparture)
  },45000)
  function showDeparture(section){
    if(!trip)return
    const [,month,day]=trip.from.split('-')
    departure.querySelector('p b').textContent=+day+' '+['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'][+month-1]
    departure.querySelector('[data-counting] small').textContent=trip.hold?'开始　·　ДО СТАРТА СЕЗОНА':'出发　·　ДО ПОЕЗДКИ НА ХАЙНАНЬ'
    departure.querySelector('p span').textContent=section?'Раздел «'+section+'» откроется'+(trip.hold?' в этот день.':', когда '+(trip.at>Date.now()?'начнётся поездка.':'Марк Альбертович запустит поездку.')):
      held()?'Пропуск, комната и объявления уже открыты. Остальное — с этого дня.':
      closed()?'Объявления и пропуск уже открыты. Остальное — когда начнётся поездка.':
      trip.status==='draft'?'Так отсчёт видят дети. Вам все разделы открыты.':''
    paintDeparture()
    if(!departure.open)departure.showModal()
    // Срок настал, а раздел закрыт: возможно, поездку только что запустили -- спрашиваем сразу.
    if(section&&trip.status==='draft'&&trip.at<=Date.now())refresh()
    paintIntro()
  }
  // Заставка идёт поверх всего: ждём, пока она уйдёт.
  async function greet(){
    if(!trip)return
    if(document.getElementById('appIntro'))return setTimeout(greet,300)
    // Первым участник видит трейлер, за ним — отсчёт и знакомство.
    if(trip.member&&!trip.manage){
      await window.Trailer19?.offer(user.account.id)
      if(!trip||!user)return
    }
    await loadIntro()
    if(unseen())openWelcome('novel',showDeparture)
    else showDeparture()
  }
  function setTrip(value){
    const unlocked=closed()&&value?.status==='active'&&trip.id!=null&&trip.id===value.id
    trip=value
    window.syncTripInbox?.()
    if(unlocked)window.Sound19?.play('unlock')
    markClosed()
    el('weather17').hidden=trip?.status==='draft'||(!next.hidden&&!window.liveWeather19)
    if(!trip)departure.close()
    else if(!greeted){greeted=true;greet()}
  }
  setInterval(paintDeparture,1000)
  async function loadTrip(key){
    let found=null
    try{
      const mine=new Map(seasons.map(s=>[s.id,s]))
      // черновик — ждём запуска хоть весь сезон; запущенный раньше срока — только до первого дня
      // запущенный заранее сезон ждём не до первого дня поездки, а до дня начала сезона
      const until=(await api('availability').catch(()=>null))?.until
      found=(await api('seasons')).items
        .filter(s=>mine.has(s.id)&&s.starts_on&&s.ends_on&&['draft','active'].includes(s.status))
        .map(s=>({id:s.id,status:s.status,member:Boolean(mine.get(s.id).is_member),manage:Boolean(mine.get(s.id).can_manage),from:s.starts_on,
          at:new Date(s.starts_on+'T00:00:00').getTime(),until:new Date(s.ends_on+'T23:59:59').getTime()}))
        .map(t=>t.status==='active'&&until?{...t,hold:true,from:until,at:new Date(until+'T00:00:00').getTime()}:t)
        .filter(t=>Date.now()<(t.status==='draft'?t.until:t.at))
        .sort((a,b)=>(b.member-a.member)||a.at-b.at)[0]||null
    }catch{}
    if(key!==revision)return
    setTrip(found)
    if(!found)loadIntro()
  }
  function hideAgenda(){
    agenda.close()
    agenda.replaceChildren()
    next.hidden=true
    next.textContent=''
    el('weather17').hidden=trip?.status==='draft'
  }
  async function itinerary(key){
    if(!current?.is_member || current.status!=='active'){hideAgenda();return}
    try{
      const [data,promo]=await Promise.all([
        api('itinerary/'+current.id),
        api('seasons/'+current.id+'/promotions').catch(()=>({events:[]}))
      ])
      if(key!==revision)return
      if(data.phase!=='active'||(!data.events.length&&!promo.events.length)){hideAgenda();return}
      const upcoming=data.events.find(e=>e.day>data.today||(e.day===data.today&&e.end>data.time))
      const dayText=d=>d===data.today?'Сегодня':new Date(d+'T12:00:00Z').toLocaleDateString('ru-RU',{day:'numeric',month:'short',timeZone:'UTC'})
      const ongoing=e=>e.day===data.today&&e.start<=data.time&&data.time<e.end
      function add(parent,tag,text){
        const node=document.createElement(tag)
        node.textContent=text
        parent.append(node)
        return node
      }
      next.replaceChildren()
      if(upcoming){
        add(next,'small',(ongoing(upcoming)?'Сейчас':dayText(upcoming.day))+' · '+upcoming.start)
        add(next,'strong',upcoming.title)
      }else if(promo.events.length){
        add(next,'small',promo.events[0].start<=promo.now?'Сейчас':'Скоро')
        add(next,'strong',promo.events[0].title)
      }else add(next,'strong','Расписание')
      next.hidden=false
      el('weather17').hidden=!window.liveWeather19   // настоящая погода остаётся над расписанием
      next.onclick=()=>{agenda.showModal();agenda.scrollTop=0}
      const scroll=agenda.scrollTop
      agenda.replaceChildren()
      const close=add(agenda,'button','Закрыть ×')
      close.onclick=()=>agenda.close()
      add(agenda,'h2',data.name)
      add(agenda,'small',data.timezone==='Asia/Shanghai'?'Время в расписании — китайское':'Время поездки · '+data.timezone)
      if(promo.events.length){
        add(agenda,'h3','Праздники и акции')
        const stamp=s=>s.slice(8,10)+'.'+s.slice(5,7)+' '+s.slice(11)
        for(const e of promo.events){
          const box=add(agenda,'article','')
          add(box,'b',(e.start<=promo.now?'Сейчас · ':'')+e.title)
          add(box,'p',stamp(e.start)+' – '+stamp(e.end))
          if(e.kind==='double')add(box,'p','Звёзды из капсул ×2')
          if(e.kind==='sale')add(box,'p','−'+e.percent+'% · '+(e.product||'вся витрина')+(e.product?' · при наличии на витрине':''))
          if(e.text)add(box,'small',e.text)
        }
      }
      let last=''
      const events=upcoming?data.events.filter(e=>e.day>=data.today):data.events
      for(const e of events){
        if(e.day!==last){last=e.day;add(agenda,'h3',dayText(last))}
        const box=add(agenda,'article','')
        add(box,'b',(ongoing(e)?'Сейчас · ':'')+e.start+' – '+e.end)
        add(box,'p',e.title)
        if(e.place)add(box,'small',e.place)
      }
      agenda.scrollTop=scroll
    }catch(e){
      if(key!==revision)return
      hideAgenda()
      if(e.status===401)reset('Сессия завершилась.')
    }
  }
  function reset(note){
    window.Radio19?.close()
    window.Sound19?.scene()
    closeDaily()
    dailyLink.hidden=true
    hideMedals()
    medalLink.hidden=true
    hideAgenda()
    revision++
    greeted=false
    window.Welcome19?.close()
    window.Laundry19?.close()
    window.Gift19?.close()
    window.Add19?.close()
    window.Recap19?.close()
    window.Trailer19?.close()
    window.Dossier19?.close()
    el('dossierbtn19').hidden=true
    recapReady=false
    intro=null
    avatarLink.hidden=true
    window.Avatar19?.reset()
    setTrip(null)
    user=null
    seasons=[]
    window.mountInbox?.(null)
    current=null
    window.Street19?.reset()
    desk.hidden=desk.inert=true
    if(pass.open)pass.close()
    gate.hidden=false
    local.reset()
    pair.reset()
    picker.replaceChildren()
    for(const key of ['name19','holder19','role19','serial19','points19','rep19','scans19','stars','state19'])el(key).textContent=''
    leaveStaff()
    shopLink.hidden=launcher.hidden=el('admin19').hidden=el('wallet19').hidden=true
    myRoom=null
    paintRoom()
    window.Rooms19?.close()
    screen('local',note)
    if(loaded)location.replace('./?signedout=1')
  }
  // Counsellor desktop: same OS, other set of icons. «Участник» flips back
  // to the participant set for the rest of the tab session.
  const staffDesk=[
    ['add','Добавить ребёнка','icons19/add.webp'],
    ['counselor','Участники','icons19/group.webp'],
    ['rollcall','Переклички','icons19/shield.webp'],
    ['diaries','Дневники','icons19/diary.webp'],
    ['stamps','Печати','icons19/stamp.webp'],
    ['rooms','Комнаты','icons19/room.webp'],
    ['laundry','Стирка','icons19/laundry.webp'],
    ['season','Сезон','icons19/hourglass.webp'],
    ['zero-staff','ZERO','icons19/info.webp'],
    ['gift','Код','icons19/gift.webp'],
    ['open:rating','Рейтинг','icons19/rating.webp'],
    ['mode','Игрок','icons19/spy.webp']
  ]
  let deskStaff=false
  // Заводить учётные записи может только Марк Альбертович (и системный администратор).
  const canEnroll=()=>Boolean(user?.roles.some(r=>r.season_id===null&&['architect','system_admin'].includes(r.code)))
  function openAdd(){
    const sid=current?.id
    if(!sid||!user||!canEnroll())return
    const post=(tail,body)=>api('seasons/'+sid+tail,body,csrfHeaders(),'POST')
    window.Add19.open({season:current.name+(current.status==='draft'?' · ещё не запущен':''),add:(name,again)=>post('/participants',{name,again}),
      list:()=>api('seasons/'+sid+'/passwords'),reset:id=>post('/passwords/'+id)})
  }
  document.addEventListener('click',e=>{
    if(e.target.closest?.('[data-add19]'))openAdd()
  })
  const asParticipant=()=>sessionStorage.getItem('zhidao.asParticipant')==='1'
  function deskSet(enabled){
    const box=el('icons')
    if(!box)return
    const want=enabled&&!asParticipant(), was=deskStaff, before=box.dataset.set19
    const state=want?'staff':current?.can_manage?'player':'student'
    if(state===before)return
    deskStaff=want
    markClosed()
    box.dataset.set19=state
    document.documentElement.dataset.desk19=want?'staff':'student'
    if(!want){
      // Значки участника рисуем заново: снимок стола снимался раньше основного скрипта и был пустым.
      if(was||state==='player'||before==='player')box.innerHTML=window.account19.shortcuts()
      return
    }
    box.innerHTML=staffDesk.filter(([k])=>k!=='add'||canEnroll()).map(([k,label,img])=>{
      const attr=k==='add'?'data-add19':k==='mode'?'data-mode19="student"':k==='laundry'?'data-laundry19':k==='rooms'?'data-rooms19':k==='gift'?'data-gift19':k.startsWith('open:')?'data-open="'+k.slice(5)+'"':'data-staff19="'+k+'"'
      return '<button class="short" '+attr+'><img alt="" src="'+img+'"><span>'+label+'</span></button>'
    }).join('')
  }
  document.addEventListener('click',event=>{
    const flip=event.target.closest('[data-mode19]')
    if(!flip)return
    event.preventDefault()
    sessionStorage.setItem('zhidao.asParticipant',flip.dataset.mode19==='student'?'1':'0')
    deskSet(Boolean(current?.can_manage))
    // Первый вход вожатого «Игроком»: сервер заводит ему участие, иначе магазин и день показали бы демо.
    if(asParticipant()&&current?.status==='active'&&!current.is_member)api('cups').then(()=>refresh(),()=>{})
  },true)
  function role(){
    const grants = user.roles.filter(r=>r.season_id===null || r.season_id===current?.id)
    el('role19').textContent=Object.keys(roles).filter(k=>grants.some(r=>r.code===k)).map(k=>roles[k]).join(' · ')||'Аккаунт ZHIDAO'
    const enabled=Boolean(current?.can_manage)
    launcher.hidden=!enabled
    if(panel.open&&!seasons.some(s=>s.id===staffSeason&&s.can_manage))leaveStaff()
    deskSet(enabled)
    el('admin19').hidden=!grants.some(r=>r.season_id===null && ['architect','system_admin'].includes(r.code))
  }
  let badgeRing=null
  async function zeroBadge(key,sid){        // значок допуска ZERO: виден после финала, ошибка его просто не показывает
    const box=el('badge19')
    box.hidden=true
    try{
      const {badge}=await api('zero/passport')
      if(key!==revision||current?.id!==sid||!badge)return
      const art=box.querySelector('.badge19-art')
      if(window.ZeroRing){
        if(badgeRing)badgeRing.destroy()
        badgeRing=window.ZeroRing.mount(art,{mode:'badge',code:badge.faction})
      }else{
        const img=document.createElement('img')
        img.src='../assets/zero/factions/'+badge.faction+'.svg'
        img.alt=''
        art.replaceChildren(img)
      }
      box.querySelector('b').textContent=badge.title_ru
      box.querySelector('small').textContent=badge.text_ru
      if(pass.open && box.dataset.soundSeason!==String(sid)){
        box.dataset.soundSeason=String(sid)
        window.Sound19?.play('access')
      }
      box.hidden=false
    }catch(e){}
  }
  // Сколько попыток капсулы ждёт: кружок на значке «Капсулы».
  function scansBadge(n){
    n=current?.is_member&&current.status==='active'?Number(n)||0:0
    document.body.classList.toggle('scans19',n>0)
    document.body.style.setProperty('--scans19','"'+n+'"')
  }
  // Непрочитанные награды во «Входящих»: кружок на значке «Сегодня».
  function mailBadge(n){
    document.body.classList.toggle('mail19',n>0)
    document.body.style.setProperty('--mail19','"'+n+'"')
  }
  async function wallet(){
    const key=++revision
    const previous=current
    if(previous&&String(previous.id)!==picker.value)window.Radio19?.close()
    current=seasons.find(s=>String(s.id)===picker.value)
    if(current?.id!==previous?.id)window.Street19?.restore(shopApi)
    if(current?.id!==previous?.id)window.dispatchEvent(new Event('zhidao:virus-check'))
    if(current?.id!==previous?.id)stereo18.seasonAlbum(null,{tracks:[]})
    if(current){
      const sid=current.id
      api('seasons/'+sid+'/music').then(album=>{
        if(key===revision)stereo18.seasonAlbum(sid,album)
      }).catch(e=>{if(key===revision&&[401,403].includes(e.status))stereo18.seasonAlbum(null,{tracks:[]})})
    }
    role()
    medalLink.hidden=!(current?.is_member&&['active','closed','archived'].includes(current.status))
    dailyLink.hidden=medalLink.hidden
    el('dossierbtn19').hidden=medalLink.hidden
    if(current?.id!==previous?.id||!current?.is_member){myRoom=null;paintRoom()}
    if(current?.id!==previous?.id)window.Rooms19?.close()
    if(medalLink.hidden||current?.id!==previous?.id)window.Dossier19?.close()
    if(dailyLink.hidden||current?.id!==previous?.id)closeDaily()
    if(medalLink.hidden||current?.id!==previous?.id)hideMedals()
    shopLink.hidden=!(current?.is_member && current.status==='active')
    if(!shopLink.hidden)shopLink.href='/app/?open=shop&season='+current.id
    if(current?.id!==previous?.id)hideAgenda()
    itinerary(key)
    window.bell19?.(user?.account.id)
    if(!current?.is_member||current.id!==previous?.id){
      stars='—'
      el('stars').textContent=stars
      el('wallet19').hidden=true
      scansBadge(0)
      mailBadge(0)
    }
    window.PassCard?.reset()
    if(!current){message('state19','Нет доступных сезонов');return}
    if(!current.is_member){message('state19',current.can_manage?'Управление сезоном · личный баланс не открыт':'Нет участия в этом сезоне');return}
    message('state19','Обновляем данные…')
    try{
      const prefix='seasons/'+current.id+'/'
      const money=await api(prefix+'balance')
      if(key!==revision)return
      stars=money.stars
      el('stars').textContent=el('points19').textContent=stars
      el('rep19').textContent=money.rep
      el('scans19').textContent=money.scans
      scansBadge(money.scans)
      el('wallet19').hidden=false
      zeroBadge(key,current.id)
      roomCard(key,current.id)
      window.PassCard?.sync()
      message('state19',({active:'Сезон открыт',draft:'Черновик сезона',closed:'Сезон завершён',archived:'Архив'})[current.status]||'Данные сезона')
    }catch(e){
      if(key!==revision)return
      if(e.status===401)return reset('Сессия завершилась.')
      message('state19','Баланс недоступен. Попробуй обновить профиль.')
    }
  }
  // На главной у ребёнка только имя; вожатым оставляем имя-отчество. В пропуске и списках — полностью.
  function showName(){
    const full=user.account.display_name
    el('holder19').textContent=full
    el('name19').textContent=user.roles.every(r=>r.code==='participant')?full.trim().split(/\s+/)[0]:full
  }
  async function refresh(verified){
    const key=++revision
    message('problem19')
    try{
      const session=verified||await api('auth/me')
      if(key!==revision)return
      if(session.account.id!==user.account.id)return reset('Аккаунт изменился.')
      user=session
      showName()
      el('serial19').textContent='HN-'+String(user.account.public_id).slice(-6).toUpperCase()
      role()
      const ctx=await api('cases/context')
      if(key!==revision)return
      seasons=ctx.seasons
      picker.replaceChildren(...seasons.map(s=>new Option(s.name,String(s.id))))
      picker.hidden=!seasons.length
      picker.value=String((seasons.find(s=>s.id===current?.id)||seasons.find(s=>s.status==='active')||seasons.find(s=>s.status==='draft')||seasons[0])?.id)
      await loadTrip(key)
      if(key!==revision)return
      await wallet()
      // Поездка уже идёт (отсчёта нет), а трейлер участник ещё не видел.
      if(current?.is_member&&!current.can_manage&&['draft','active'].includes(current.status))window.Trailer19?.offer(user.account.id)
      window.dressUp19?.()
    }catch(e){
      if(key!==revision)return
      if(e.status===401)return reset('Сессия завершилась.')
      message('problem19','Профиль не обновился. Проверь подключение.')
    }
  }
  async function enter(session){
    if(!session?.account?.id || !Array.isArray(session.roles))throw Error('session')
    user=session
    local.reset()
    pair.reset()
    showName()
    el('serial19').textContent='HN-'+String(user.account.public_id).slice(-6).toUpperCase()
    role()
    desk.hidden=false
    loadFace()
    await new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      script.src='signed.js?v=8bf95f4e45'
      script.onload=resolve
      script.onerror=reject
      document.body.append(script)
    })
    const notices=document.createElement('script')
    notices.src='../inbox.js?v=214bc7e2e1'
    notices.onload=()=>{window.mountInbox?.(user?.account.id);const skin=document.createElement('link');skin.rel='stylesheet';skin.href='windows-os.css?v=7e2f50e0';document.head.append(skin)}
    document.body.append(notices)
    loaded=true
    gate.hidden=true
    desk.inert=false
    window.dispatchEvent(new Event('resize'))
    await refresh(session)
  }
  async function login(kind='check',code){
    if(busy)return
    busy=true
    screen('wait')
    try{
      if(kind==='check'){
        try{return await enter(await api('auth/me'))}
        catch(e){if(e.status!==401)throw e}
        if(!launchData()||new URLSearchParams(location.search).has('signedout'))return screen('local')
        kind='max'
      }
      const data=kind==='max'?{launch_params:launchData(),link_code:code}:
        {username:local.elements.username.value.trim(),password:local.elements.password.value}
      const result=await api(kind==='max'?'auth/max':'auth/login',data)
      const me=await api('auth/me').catch(e=>{if(e.status!==401)throw e})
      if(!me||me.account.id!==result.account.id){
        el('external19').hidden=false
        return screen('local','Браузер не сохранил сессию. Открой приложение в отдельной вкладке.')
      }
      await enter(me)
      window.Sound19?.play(kind==='max'?'verify':'login')
    }catch(e){
      window.Sound19?.play(e.status===403?'denied':'error')
      if(kind==='max'&&e.reason==='account_already_linked')return screen('pair','Аккаунт уже связан с другим MAX. Попроси вожатого снять прежнюю привязку.')
      if(kind==='max'&&e.status===409)return screen('pair',code?'Не удалось связать аккаунт. Проверь код или обратись к вожатому.':'')
      screen('local',kind==='max'&&e.status===401?'MAX не подтвердил вход. Открой приложение заново.':messages[e.status]||'Не удалось подключиться. Повтори вход.')
    }finally{busy=false;local.elements.password.value='';pair.elements.code.value=''}
  }
  local.onsubmit=e=>{e.preventDefault();login('local')}
  pair.onsubmit=e=>{
    e.preventDefault()
    const code=pair.elements.code.value.replace(/\s/g,'')
    if(!/^\d{8}$/.test(code))return message('error19','Введи восемь цифр.')
    login('max',code)
  }
  el('max19').onclick=()=>login('max')
  el('new19').onclick=()=>screen('first')
  const ticket=el('ticket19'), first=el('first19')
  first.onsubmit=async e=>{
    e.preventDefault()
    if(busy)return
    busy=true
    const button=first.querySelector('button')
    button.disabled=true
    message('error19','')
    try{
      const got=await api('first-login',{name:first.elements.who.value,word:first.elements.word.value})
      for(const key of ['name','login','password'])ticket.querySelector('[data-'+key+']').textContent=got[key]
      first.reset()
      screen('ticket')
    }catch(err){
      message('error19',typeof err.detail==='string'?err.detail:'Не получилось. Проверь связь и подойди к вожатому.')
    }finally{busy=false;button.disabled=false}
  }
  ticket.querySelector('button').onclick=()=>{
    for(const node of ticket.querySelectorAll('[data-name],[data-login],[data-password]'))node.textContent=''
    screen('local')
  }
  el('other19').onclick=()=>screen('local')
  el('close19').onclick=()=>pass.close()
  el('refresh19').onclick=()=>{window.Sound19?.play('update');return refresh()}
  picker.onchange=wallet
  el('logout19').onclick=async()=>{
    el('logout19').disabled=true
    window.Sound19?.play('logout')
    try{
      const token=document.cookie.split('; ').find(x=>x.startsWith('zhidao_v4_csrf='))?.split('=')[1]
      if(!token)throw Error('csrf')
      await api('auth/logout',{}, {'X-CSRF-Token':decodeURIComponent(token),'X-Idempotency-Key':crypto.randomUUID()})
      reset()
    }catch(e){
      if(e.status===401)return reset()
      window.Sound19?.play('error')
      message('problem19','Не удалось выйти. Проверь связь и повтори.')
    }finally{el('logout19').disabled=false}
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&user&&loaded)refresh()})
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
  setInterval(()=>{if(!document.hidden&&user&&loaded)refresh()},120000)
  try{window.WebApp?.ready?.()}catch{}
  login()
  const csrfHeaders=extra=>{
    const token=document.cookie.split('; ').find(x=>x.startsWith('zhidao_v4_csrf='))?.split('=')[1]
    if(!token)throw Object.assign(new Error('csrf'),{status:403})
    return {'X-CSRF-Token':decodeURIComponent(token),...extra}
  }
  // Магазин OS работает с настоящим сезоном, только если ты в нём участвуешь.
  const shopApi={
    sid:()=>current?.is_member&&current.status==='active'?current.id:null,
    catalogue:()=>api('shop/catalogue'),
    cups:()=>api('cups'),
    pinnedCup(cups){
      if(typeof collection16==='undefined'||collection16.who!==cups.account_id||cups.season_id!==current?.id)return null
      const pin=collection16.pin
      return pin!=null&&cups.earned.includes(CUPS19[pin])?cupPictures[pin]:null
    },
    claimCup:code=>api('cups/claim',{code},csrfHeaders()),
    state:()=>api('seasons/'+shopApi.sid()+'/shop'),
    // Марк Альбертович и вожатые без строки в составе: первый вход в магазин записывает их в сезон.
    mayJoin:()=>Boolean(current?.status==='active'&&current.can_manage&&!current.is_member),
    join:async()=>{
      await api('seasons/'+current.id+'/shop')
      await refresh()
      if(!current?.is_member)throw Error('join')
    },
    street:()=>api('seasons/'+shopApi.sid()+'/shop/street'),
    streetUse:(body,key)=>api('seasons/'+shopApi.sid()+'/shop/street',body,csrfHeaders({'X-Idempotency-Key':key})),
    buy:(code,day,price,key)=>api('seasons/'+shopApi.sid()+'/shop/buy',{item_code:code,shop_day:day,expected_price:price},
      csrfHeaders({'X-Idempotency-Key':key||'shop-'+crypto.randomUUID()})),
    equip:(slot,code)=>api('seasons/'+shopApi.sid()+'/shop/equip',{slot,item_code:code},csrfHeaders()),
    setStars(n){stars=n;el('stars').textContent=el('points19').textContent=n}
  }
  const chipsApi={
    state:()=>api('seasons/'+shopApi.sid()+'/chips'),
    wear:code=>api('seasons/'+shopApi.sid()+'/chips',{item_code:code},csrfHeaders())
  }
  const casesApi={
    state:()=>api('seasons/'+shopApi.sid()+'/cases/state'),
    open:version=>api('seasons/'+shopApi.sid()+'/cases/open',{},
      csrfHeaders({'X-Idempotency-Key':'case-'+crypto.randomUUID(),'X-Case-Version':version}))
  }
  return {
    shop:shopApi,
    identity(){
      if(!user)return {}
      const grants=user.roles.filter(r=>r.season_id===null||r.season_id===current?.id).map(r=>r.code)
      const name=user.account.display_name
      const label=name.toLowerCase().trim().replace(/\s+/g,' ')
      const architect=grants.includes('architect')||grants.includes('system_admin')
      const operator=grants.includes('operator')
      // The name only selects art within an existing staff role. It never grants access.
      const personal=!operator&&!architect?null:
        ['мю','михаил юрьевич'].includes(label)?32:
        ['тяньхао','сунь тяньхао','сунь тянь хао','тянь хао'].includes(label)?33:
        ['ася','анастасия дмитриевна'].includes(label)?34:null
      const title=architect?'Штаб поездки':operator?'Вожатый':grants.includes('participant')?'Участник':'Аккаунт ZHIDAO'
      return {name,title,operator,architect,personal,season:current?.name,member:!!current?.is_member,
        id:el('serial19').textContent,key:'os19.cover.'+user.account.id+'.'+current?.id}
    },
    async snapshot(rules){
      const who=this.identity(), season=current
      const read=path=>api('seasons/'+season.id+'/'+path).catch(()=>null)
      const [daily,medals,balance,shop,stamped]=who.member?await Promise.all([
        read('daily-chinese'),read('medals'),read('balance'),season.status==='active'?read('shop'):null,read('event-stamps')
      ]):[]
      const events=stamped?.events||null
      if(!user||current?.id!==season.id||this.identity().key!==who.key)throw Error('Сезон изменился')
      const count=daily?.stamps.length??null
      const earned=medals?.items.filter(m=>m.earned)||[]
      const stats={level:Math.min(10,1+Math.floor((count||0)*2/3)),daily:count,medals:medals?.earned,
        secret:earned.filter(m=>m.secret).length,cases:earned.some(m=>m.symbol==='宝'),buys:earned.some(m=>m.symbol==='市'),
        arrival:!!events?.arrival,talk:!!events?.talk,visit:!!events?.visit,buy:!!events?.buy,events:Object.keys(events||{}).length,
        operator:who.operator,architect:who.architect,alpha:who.personal===32,tianhao:who.personal===33,asya:who.personal===34}
      const unlocked=[]
      rules.forEach(([key,goal],i)=>{if(stats[key]>=goal)unlocked.push(i)})
      const fallback=who.personal??(who.architect?31:who.operator?30:0)
      let saved
      try{saved=JSON.parse(localStorage.getItem(who.key))}catch{}
      const valid=saved&&unlocked.includes(saved.index)
      const active=valid?saved.index:fallback
      return {daily,medals,balance,events,name:who.name,season:who.season,
        note:who.member&&(!daily||!medals||!balance)?'Часть данных сезона недоступна. Открой пропуск позже.':'',
        cards:{active,count,unlocked,key:who.key,editable:season.status==='active'}}
    },
    wear(index,state){
      if(!state.editable||this.identity().key!==state.key||!state.unlocked.includes(index))throw Error('Недоступно')
      localStorage.setItem(state.key,JSON.stringify({index}))
      return {...state,active:index}
    },
    book(model){
      const dialog=document.createElement('dialog'),frame=document.createElement('iframe')
      dialog.id='travel19'
      frame.title='Паспорт путешественника'
      const face={url:()=>window.Avatar19.link(),save:file=>window.Avatar19.put(avatarApi,file),
        remove:()=>window.Avatar19.drop(avatarApi)}
      frame.onload=()=>{if(dialog.open)frame.contentWindow.render({...model,face})}
      frame.src='travel.html?v=686d7486'
      dialog.onclose=()=>dialog.remove()
      dialog.append(frame)
      document.body.append(dialog)
      dialog.showModal()
    },
    meet:{
      get season(){return current},
      async request(sid,path,data,key){
        if(!current?.is_member||current.id!==sid)throw Error('Сезон изменился. Откройте раздел заново.')
        const route=path==='diary/rules'||path==='story'||path.startsWith('story/')?path:'seasons/'+sid+'/'+path
        try{return await api(route,data,data?csrfHeaders(key?{'X-Idempotency-Key':key}:{}):{})}
        catch(e){
          if(e.status===401)reset('Сессия завершилась.')
          throw Object.assign(new Error(typeof e.detail==='string'?e.detail:
            e.status?'Запрос отклонён. Обновите профиль.':'Нет ответа от сервера. Проверьте связь.'),{status:e.status})
        }
      }
    },
    cases:casesApi,
    chips:chipsApi,
    hq:{
      view:()=>api('campaign'),
      finale:()=>api('campaign/finale'),
      bid:(lot,amount)=>api('campaign/auction/bid',{lot,amount},csrfHeaders(),'PUT'),
      close:()=>api('campaign/auction/close',{},csrfHeaders())
    },
    // Вожатый не участник, но видит настоящую таблицу детей.
    rep:{sid:()=>shopApi.sid()||((current?.can_manage&&current.status==='active')||(current&&over())?current.id:null),
      board(){return api('seasons/'+this.sid()+'/rep/board')}},
    weather:()=>api('weather'),
    today:{itinerary:()=>api('itinerary/'+shopApi.sid()),snapshot:()=>api('today'),seasons:()=>api('seasons')},
    get season(){return current},
    // Пока сезон не запущен, «Сегодня» и входящие не показывают демо.
    countdown,
    get departure(){return trip?.status==='draft'?trip:null},
    get over(){return over()},
    paintDeparture,
    intro:()=>({open:introOpen(),replay:introReplay()}),
    // Закрытый раздел: показываем отсчёт и заодно смотрим, не запустили ли сезон.
    locked(key,name){
      if(OPEN19.includes(key)||/^base[0-3]$/.test(key))return false
      if(over()&&key!=='rating'){sayOver(name);return true}
      if(!closed()||(held()&&key==='inbox'))return false
      showDeparture(name)
      refresh()
      return true
    },
    get stars(){return stars},
    scansBadge,mailBadge,paintRoom,
    // Частые кнопки профиля: пропуск показывает их сразу, не заставляя искать в «Аккаунте».
    actions(){
      return [['staff','Панель вожатого',launcher],['console','Панель Марка Альбертовича',el('admin19')],
        ['daily','Китайский на сегодня',dailyLink],['avatar','Моя аватарка',avatarLink],['medals','Медали',medalLink],
        ['dossier','Досье · что я успел',el('dossierbtn19')],['shelf','Моя полка · Хайнань',el('shelf19')],
        ['logout','Выйти из аккаунта',el('logout19')]].filter(x=>!x[2].hidden&&!(closed()&&['daily','avatar','medals','dossier','shelf'].includes(x[0]))).map(x=>[x[0],x[1]])
    },
    run(code){
      ({staff:launcher,console:el('admin19'),daily:dailyLink,medals:medalLink,avatar:avatarLink,
        dossier:el('dossierbtn19'),shelf:el('shelf19'),logout:el('logout19')})[code]?.click()
    },
    show(){if(user){pass.showModal();window.Sound19?.play('identity');refresh()}},
    radioKey:()=> 'zhidao.radio.'+user?.account.id+'.'+current?.id,
    radioGated:()=>!current?.can_manage,   // вожатые слушают все выпуски заранее
    shortcuts(all){
      return [
        ['data-open="profile"','icons19/person.webp','Пропуск'],
        ['data-open="mart"','icons19/shop.webp','Магазин'],
        ['data-open="stereo"','icons19/music.webp','Музыка'],
        ['data-open="cases"','nav-capsules.png?v=4f56986c69','Капсулы'],
        ['data-open="day"','icons19/schedule.webp','Сегодня'],
        ['data-climate="open"','icons19/weather.webp','Обои'],
        ['data-open="together"','icons19/group.webp','Вместе'],
        ['data-together="hq"','icons19/megaphone.webp','Штаб'],
        // Вожатый, перешедший в «Игрока», возвращается на свой стол одним нажатием.
        ...(!all&&current?.can_manage?[['data-mode19="staff"','icons19/shield.webp','Вожатый']]:[]),
        ...(all?[['data-open="rating"','icons19/rating.webp','Рейтинг'],['data-open="files"','icons19/collection.webp','Мои вещи'],['data-open="events"','nav-events.png?v=efba7ffa6e','Ивенты'],['data-laundry19','icons19/laundry.webp','Стирка'],['data-trailer19','icons19/trailer.svg','Трейлер'],['data-gift19','icons19/gift.webp','Код'],...(recapReady||current?.can_manage&&current?.is_member?[['data-recap19','icons19/collection.webp','Итоги']]:[])]:[])
      ].map(([attr,img,label])=>{
        const tag=attr.startsWith('href')?'a':'button'
        return '<'+tag+' class="short" '+attr+'><img alt="" src="'+img+'"><span>'+label+'</span></'+tag+'>'
      }).join('')
    }
  }
})()
