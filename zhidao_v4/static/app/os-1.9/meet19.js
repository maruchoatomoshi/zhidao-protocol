'use strict'
window.mountMeet19 = function (host, api, tone) {
  const season = api.season
  host.innerHTML = `
    <section id="meet19" aria-label="Встречи">
      <header><img src="../assets/icons/desktop-group.svg" alt="">
        <strong>Сегодня встреч <b id="mToday">—</b></strong>
        <button id="mHelp">Как играть?</button>
      </header>
      <article hidden>
        <div class="mHeading"><h2></h2><b id="mCount"></b></div>
        <div id="mBoard"></div>
      </article>
      <div id="mNotice" role="status">Загружаем пазл…</div>
      <button id="mRetry" hidden>Обновить</button>
      <div id="mActions" hidden>
        <button class="gold" id="mShow">Показать мой код</button>
        <div id="mOffer" hidden>
          Покажите код другому участнику
          <b></b><span role="timer"></span>
          <button>Скрыть код</button>
        </div>
        <form>
          <label for="mCode">Код собеседника</label>
          <input id="mCode" type="text" inputmode="numeric" autocomplete="off" placeholder="••• •••" required>
          <button>Ввести</button>
        </form>
      </div>
      <aside hidden><h3>Моя коллекция</h3><div></div></aside>
      <dialog id="meetHelp19" aria-label="Как играть?">
        <button aria-label="Закрыть" id="mClose">×</button><div></div>
      </dialog>
    </section>`
  const root = host.firstElementChild
  const $ = selector => root.querySelector(selector)
  const live = () => root.isConnected && api.season?.id === season?.id
  const request = (path, data) => api.request(season.id, path, data)
  const notice = text => { $('#mNotice').textContent = text }
  const input = $('#mCode'), show = $('#mShow'), retry = $('#mRetry')
  let offer, timer, busy = false, highlight
  function lock(value) {
    busy = value
    input.disabled = $('form button').disabled = retry.disabled = show.disabled = value
  }

  // Draw one continuous picture with interlocking covers over missing pieces.
  function board(p) {
    const n = p.grid, owned = new Set(p.pieces)
    const [w,h] = (p.aspect || '1 / 1').split('/').map(Number)
    const width = 900, height = width*h/w, dx = width/n, dy = height/n
    const size = Math.min(dx,dy)*.16
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
    function add(tag, attrs) {
      const el = document.createElementNS(svg.namespaceURI,tag)
      for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value)
      svg.append(el)
      return el
    }
    svg.setAttribute('viewBox', '0 0 '+width+' '+height)
    svg.setAttribute('role','img')
    svg.setAttribute('aria-label',p.title_ru+' — собрано '+owned.size+' из '+n*n)
    const glass = add("linearGradient",{id:"mGlass",x2:"0",y2:"1"})
    glass.innerHTML = '<stop stop-color="#3288bc"/><stop offset=".5" stop-color="#125286"/><stop offset="1" stop-color="#073264"/>'
    if (owned.size) add('image',{href:p.image,width,height,preserveAspectRatio:'none'})
    function edge(x,y,sign) {
      if (!sign) return 'l'+x+' '+y
      const len = Math.abs(x+y)
      const at = (u,v) => [(x/len*u-y/len*v*sign)*size,(y/len*u+x/len*v*sign)*size].join(' ')
      return 'l'+at(len/size/2-.55,0)+' c'+at(.55,0)+' '+at(-.5,1.2)+' '+at(.55,1.2)+
        ' c'+at(1.05,0)+' '+at(0,-1.2)+' '+at(.55,-1.2)+' l'+at(len/size/2-.55,0)
    }
    for (let i=0; i<n*n; i++) {
      const col=i%n, row=Math.floor(i/n), x=col*dx, y=row*dy
      const s=(col+row)%2?1:-1
      const fresh=highlight?.puzzle===p.code && highlight.piece===i
      if (owned.has(i) && !fresh) continue
      const d='M'+x+' '+y+edge(dx,0,row&&s)+edge(0,dy,col<n-1&&s)+
        edge(-dx,0,row<n-1&&s)+edge(0,-dy,col&&s)+'Z'
      add('path',{d,class:fresh?'mFresh':'mTile'})
      if (!owned.has(i)) add('text',{x:x+dx/2,y:y+dy/2+size*.55,'font-size':size*1.65,'text-anchor':'middle'}).textContent='?'
    }
    $('#mBoard').replaceChildren(svg)
    $('h2').textContent = p.title_ru
    $('#mCount').textContent = owned.size+' / '+n*n
  }

  async function load(result) {
    lock(true)
    retry.hidden = true
    try {
      const data = await request('puzzles')
      if (!live()) return
      const puzzle = data.puzzles.find(p=>p.code===data.current) || data.puzzles.at(-1)
      $('article').hidden = !puzzle
      if (puzzle) board(puzzle)
      $('#mToday').textContent = data.met_today
      const gallery = $('aside div')
      gallery.replaceChildren()
      for (const p of data.puzzles.filter(p=>p.complete)) {
        const img = new Image()
        img.src = p.image
        img.alt = p.title_ru
        const item = document.createElement('figure')
        item.append(img,p.title_ru)
        gallery.append(item)
      }
      if (!gallery.childElementCount) gallery.textContent = 'Здесь появятся собранные картинки.'
      $('aside').hidden = false
      const active = data.season_status==='active'
      $('#mActions').hidden = !active
      notice(result || (!active?'Сезон закрыт для встреч.':!puzzle?'В сезоне пока нет картинок.':
        !data.current?'Все пазлы собраны! Встречи по-прежнему засчитываются.':''))
    } catch (e) {
      notice([result,e.message].filter(Boolean).join(' '))
      retry.hidden = false
    } finally { lock(false) }
  }

  function stop() {
    clearInterval(timer)
    offer = null
    $('#mOffer').hidden = true
    show.hidden = false
    $("form").hidden = false
  }
  async function met(result) {
    stop()
    input.value = ''
    input.blur()
    highlight = result.piece
    tone(!!highlight?.complete)
    let text = 'Встреча: '+result.partner+'. '
    text += !highlight?'Встреча засчитана. Все пазлы собраны!':highlight.complete?
      'Пазл «'+highlight.title_ru+'» собран!':'Новый фрагмент! '+highlight.have+' из '+highlight.total+'.'
    if (result.virus==='caught') text+=' Вы подхватили вирус Протокола.'
    if (result.virus==='blocked') text+=' Фаервол отбил вирус собеседника.'
    if (result.virus) window.dispatchEvent(new Event('zhidao:virus-check'))
    notice(text)
    await load(text)
  }
  async function tick() {
    const current = offer
    if (!current || !live()) return stop()
    const now = performance.now()
    const left = Math.max(0,Math.ceil((current.ends-now)/1000))
    $('#mOffer span').textContent = 'Осталось '+left+' с'
    if (document.hidden || busy || current.polling || (left && now<current.next)) return
    current.polling = true
    current.next = now+1500
    try {
      const status = await request('meet/offer/'+current.code)
      if (!live() || current!==offer) return
      if (status.state==='met') return met(status)
      if (status.state==='expired' || !left) {
        stop()
        notice('Код истёк. Покажите новый код.')
      } else notice('')
    } catch (e) {
      if (current!==offer) return
      if (!left || e.status) stop()
      notice(e.message)
    } finally { current.polling = false }
  }
  async function submit(path,data) {
    if (busy || !live()) return
    lock(true)
    notice('')
    try {
      const result = await request('meet/'+path,data)
      if (!live()) return
      if (path==='accept') return await met(result)
      const {code,expires_in} = result
      offer = {code,ends:performance.now()+expires_in*1000,next:performance.now()+1500}
      $('#mOffer b').textContent = code.slice(0,3)+' '+code.slice(3)
      show.hidden = true
      $("form").hidden = true
      $('#mOffer').hidden = false
      timer = setInterval(tick,250)
      tick()
    } catch (e) { notice(e.message) }
    finally { lock(false) }
  }
  show.onclick = () => submit('offer',{})
  $('#mOffer button').onclick = stop
  input.oninput = () => { input.value = input.value.replace(/\D/g,'').slice(0,6) }
  $('form').onsubmit = e => {
    e.preventDefault()
    if (input.value.length!==6) return notice('В коде встречи должно быть шесть цифр.')
    submit('accept',{code:input.value})
  }
  retry.onclick = () => load()
  document.addEventListener('visibilitychange',tick)
  if (season?.is_member) load()
  else notice('Встречи откроются, когда вас добавят в сезон.')

  const dialog = $('#meetHelp19'), body = $('dialog div')
  const rules = [
    'Подойдите друг к другу. Один показывает свой код, второй вводит эти шесть цифр. Код действует 60 секунд.',
    'Оба получают по недостающему фрагменту бесплатно. С одним человеком встреча засчитывается раз в день. Новый день начинается в 07:00 по времени сезона.',
    'Готовая картинка попадёт в коллекцию. При встрече можно подхватить игровой вирус, если у собеседника он есть, а у вас нет защиты.'
  ]
  const quiz = [
    ['Друг получил фрагмент. Вы потеряли свой?', ['Нет, фрагмент получают оба','Да'],0,'Ваши фрагменты остаются у вас.'],
    ['Что делать, если код истёк?', ['Ввести старый код','Показать новый код'],1,'После минуты нужен новый код.'],
    ['Вы уже встречались сегодня. Как получить ещё один фрагмент?', ['Повторить встречу','Встретиться с другим участником'],1,'Каждая пара получает фрагменты раз в день.']
  ]
  function button(label,action) {
    const el = document.createElement('button')
    el.textContent = label
    el.onclick = action
    body.append(el)
    return el
  }
  function lesson(i, mistakes=0) {
    const task = quiz[i-rules.length]
    const done = i>=rules.length+quiz.length
    const img = new Image()
    img.src = '../assets/guide/julia-'+(done?'goodbyeing':task?'based':i===1?'thinking':'explaining')+'.png'
    img.alt = ''
    const title = document.createElement('h3'), text = document.createElement('p')
    title.textContent = done?'Готово!':task?'Вопрос '+(i-2)+' из 3':'Правило '+(i+1)+' из 3'
    text.textContent = done?(mistakes?'Ошибок за тренировку — '+mistakes:'Без единой ошибки!'):task?task[0]:rules[i]
    body.replaceChildren(img,title,text)
    if (done) {
      button('Повторить проверку',()=>lesson(3))
      button('Перечитать правила',()=>lesson(0))
    } else if (!task) {
      button(i===2?'Проверить себя':'Дальше',()=>lesson(i+1)).className='gold'
      if (i) button('Назад',()=>lesson(i-1))
      const all = document.createElement('details')
      all.innerHTML='<summary>Все правила списком</summary>'
      for (const rule of rules) {
        const p=document.createElement('p')
        p.textContent=rule
        all.append(p)
      }
      body.append(all)
    } else {
      const feedback = document.createElement('p')
      feedback.setAttribute('role','status')
      const options = task[1].map((label,j)=>button(label,()=>{
        if (j!==task[2]) {
          mistakes++
          options[j].disabled=true
          feedback.textContent='Попробуйте ещё раз. Штрафов нет.'
          return
        }
        options.forEach(el=>{el.disabled=true})
        feedback.textContent='Верно! '+task[3]
        next.disabled=false
        next.focus()
      }))
      body.append(feedback)
      const next = button(i===5?'Готово':'Дальше',()=>lesson(i+1,mistakes))
      next.className='gold'
      next.disabled=true
    }
    body.querySelector('button').focus()
  }
  $('#mHelp').onclick = () => { lesson(0); dialog.showModal() }
  $('#mClose').onclick = () => dialog.close()
  return () => {
    stop()
    dialog.close()
    document.removeEventListener('visibilitychange',tick)
  }
}
