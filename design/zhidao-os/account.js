'use strict'
window.account19 = (() => {
  const el = id => document.getElementById(id)
  const gate = el('login19'), desk = el('device'), pass = el('passport19')
  const local = el('local19'), pair = el('pair19'), picker = el('season19')
  const reviews=document.createElement('a')
  reviews.id='reviews19'
  reviews.textContent='Проверка дневников'
  reviews.hidden=true
  const calls=document.createElement('a')
  calls.id='calls19'
  calls.textContent='Переклички'
  calls.hidden=true
  el('admin19').before(calls,reviews)
  const roles = {system_admin:'Системный администратор',architect:'Архитектор',operator:'Вожатый',participant:'Участник'}
  const messages = {401:'Неверный логин или пароль.',429:'Слишком много попыток. Подожди минуту.',503:'Вход через MAX пока недоступен.'}
  let user, seasons = [], current, stars = '—', busy = false, revision = 0, loaded = false
  function launchData(){
    try { return window.WebApp?.initData || '' } catch { return '' }
  }
  function message(id, text=''){
    el(id).textContent = text
    el(id).hidden = !text
  }
  function screen(mode, error=''){
    local.hidden = mode !== 'local'
    pair.hidden = mode !== 'pair'
    el('max19').hidden = !launchData() || local.hidden
    el('other19').hidden = pair.hidden
    message('status19', mode==='pair'?'Подтверди привязку MAX один раз.':mode==='local'?'Используй учётную запись поездки.':'Проверяем сессию…')
    message('error19',error)
  }
  async function api(path, data, headers={}){
    const controller = new AbortController()
    const timeout = setTimeout(()=>controller.abort(),12000)
    try {
      const response = await fetch('/api/v4/'+path,{
        method:data?'POST':'GET',credentials:'same-origin',cache:'no-store',redirect:'error',
        signal:controller.signal,headers:{Accept:'application/json',...(data?{'Content-Type':'application/json'}:{}),...headers},
        body:data?JSON.stringify(data):undefined
      })
      if(!response.ok){
        const reason=response.status===409?(await response.json().catch(()=>null))?.detail?.reason:null
        throw Object.assign(new Error('API'),{status:response.status,reason})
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
  function hideAgenda(){
    agenda.close()
    agenda.replaceChildren()
    next.hidden=true
    next.textContent=''
    el('weather17').hidden=false
  }
  async function itinerary(key){
    if(!current?.is_member || current.status!=='active'){hideAgenda();return}
    try{
      const data=await api('itinerary/'+current.id)
      if(key!==revision)return
      if(data.phase!=='active'||!data.events.length){hideAgenda();return}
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
        add(next,'small',(ongoing(upcoming)?'Сейчас':dayText(upcoming))+' · '+upcoming.start)
        add(next,'strong',upcoming.title)
      }else add(next,'strong','Расписание')
      next.hidden=false
      el('weather17').hidden=true
      next.onclick=()=>{agenda.showModal();agenda.scrollTop=0}
      const scroll=agenda.scrollTop
      agenda.replaceChildren()
      const close=add(agenda,'button','Закрыть ×')
      close.onclick=()=>agenda.close()
      add(agenda,'h2',data.name)
      add(agenda,'small','Время поездки · '+data.timezone)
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
    hideAgenda()
    revision++
    user=null
    seasons=[]
    current=null
    desk.hidden=desk.inert=true
    if(pass.open)pass.close()
    gate.hidden=false
    local.reset()
    pair.reset()
    picker.replaceChildren()
    for(const key of ['name19','holder19','role19','serial19','points19','rep19','scans19','stars','state19'])el(key).textContent=''
    calls.hidden=reviews.hidden=el('admin19').hidden=el('wallet19').hidden=true
    screen('local',note)
    if(loaded)location.replace('./?signedout=1')
  }
  function role(){
    const grants = user.roles.filter(r=>r.season_id===null || r.season_id===current?.id)
    el('role19').textContent=Object.keys(roles).filter(k=>grants.some(r=>r.code===k)).map(k=>roles[k]).join(' · ')||'Аккаунт ZHIDAO'
    calls.hidden=reviews.hidden=!current?.can_manage
    if(current?.can_manage)calls.href='/app/rollcall.html?season='+current.id
    if(current?.can_manage)reviews.href='/app/diaries.html?season='+current.id
    el('admin19').hidden=!grants.some(r=>r.season_id===null && ['architect','system_admin'].includes(r.code))
  }
  async function wallet(){
    const key=++revision
    const previous=current
    current=seasons.find(s=>String(s.id)===picker.value)
    role()
    if(current?.id!==previous?.id)hideAgenda()
    itinerary(key)
    if(!current?.is_member||current.id!==previous?.id){
      stars='—'
      el('stars').textContent=stars
      el('wallet19').hidden=true
    }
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
      el('wallet19').hidden=false
      message('state19',({active:'Сезон открыт',draft:'Черновик сезона',closed:'Сезон завершён',archived:'Архив'})[current.status]||'Данные сезона')
    }catch(e){
      if(key!==revision)return
      if(e.status===401)return reset('Сессия завершилась.')
      message('state19','Баланс недоступен. Попробуй обновить профиль.')
    }
  }
  async function refresh(verified){
    const key=++revision
    message('problem19')
    try{
      const session=verified||await api('auth/me')
      if(key!==revision)return
      if(session.account.id!==user.account.id)return reset('Аккаунт изменился.')
      user=session
      el('name19').textContent=el('holder19').textContent=user.account.display_name
      el('serial19').textContent=user.account.public_id
      role()
      const ctx=await api('cases/context')
      if(key!==revision)return
      seasons=ctx.seasons
      picker.replaceChildren(...seasons.map(s=>new Option(s.name,String(s.id))))
      picker.hidden=!seasons.length
      picker.value=String((seasons.find(s=>s.id===current?.id)||seasons.find(s=>s.status==='active')||seasons[0])?.id)
      await wallet()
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
    el('name19').textContent=el('holder19').textContent=user.account.display_name
    el('serial19').textContent=user.account.public_id
    role()
    desk.hidden=false
    await new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      script.src='signed.js'
      script.onload=resolve
      script.onerror=reject
      document.body.append(script)
    })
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
    }catch(e){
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
  el('other19').onclick=()=>screen('local')
  el('close19').onclick=()=>pass.close()
  el('refresh19').onclick=()=>refresh()
  picker.onchange=wallet
  el('logout19').onclick=async()=>{
    el('logout19').disabled=true
    try{
      const token=document.cookie.split('; ').find(x=>x.startsWith('zhidao_v4_csrf='))?.split('=')[1]
      if(!token)throw Error('csrf')
      await api('auth/logout',{}, {'X-CSRF-Token':decodeURIComponent(token),'X-Idempotency-Key':crypto.randomUUID()})
      reset()
    }catch(e){
      if(e.status===401)return reset()
      message('problem19','Не удалось выйти. Проверь связь и повтори.')
    }finally{el('logout19').disabled=false}
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&user&&loaded)refresh()})
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
  setInterval(()=>{if(!document.hidden&&user&&loaded)refresh()},120000)
  try{window.WebApp?.ready?.()}catch{}
  login()
  return {
    get stars(){return stars},
    show(){if(user){pass.showModal();refresh()}},
    shortcuts(){
      return [
        ['data-open="profile"','desktop-person.svg','Пропуск'],
        ['href="/app/"','nav-schedule.png','Сезон'],
        ['data-open="stereo"','desktop-music.svg','Музыка'],
        ['href="demo.html"','desktop-spy.svg','Демо'],
        ['data-open="prefs"','desktop-archive.svg','Система'],
        ['data-climate="open"','desktop-weather.svg','Обои']
      ].map(([attr,img,label])=>{
        const tag=attr.startsWith('href')?'a':'button'
        return '<'+tag+' class="short" '+attr+'><img alt="" src="'+img+'"><span>'+label+'</span></'+tag+'>'
      }).join('')
    }
  }
})()
