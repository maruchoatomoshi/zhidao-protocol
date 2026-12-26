'use strict'
// Participant windows share the OS lifecycle, never the staff controls.
window.mountTogether19 = (() => {
  const pending = new Map()
  const lessons = {
  "workshop": {
    "title": "Мастерская",
    "rules": [
      "Откройте «Вместе → Мастерская». Каждый рецепт заранее показывает, во что превратится предмет — исход не случаен.",
      "Нужно ровно четыре одинаковых — все четыре уходят в переплавку, звёзды не списываются.",
      "Новый предмет появится после подтверждения сервера. Обучение не переплавляет реальные предметы."
    ],
    "steps": [
      {
        "text": "Перед переплавкой нужно…",
        "options": [
          "Проверить, каких предметов и сколько хватает",
          "Нажать не читая"
        ],
        "correct": 0,
        "why": "Рецепт показывает итог до подтверждения."
      },
      {
        "text": "Сколько одинаковых предметов остаётся у вас после переплавки?",
        "options": [
          "Один",
          "Ни одного"
        ],
        "correct": 1,
        "why": "Все четыре уходят в переплавку; новый предмет — один."
      },
      {
        "text": "Запрос ещё выполняется.",
        "options": [
          "Дождаться результата",
          "Решить, что приз уже выдан"
        ],
        "correct": 0,
        "why": "Декорация не определяет награду."
      }
    ]
  },
  "story": {
    "title": "Скрытые файлы",
    "rules": [
      "Открывайте доступные фрагменты истории, читайте документы и подсказки.",
      "Часть фрагментов зависит от дня или исследования мест. Закрытый фрагмент не означает ошибку приложения.",
      "Ответы проверяются сервером. Обучение не содержит ответов настоящего сценария и ничего не открывает в нём."
    ],
    "steps": [
      {
        "text": "Фрагмент откроется позже.",
        "options": [
          "Вернуться в указанный день",
          "Искать секретный ответ в обучении"
        ],
        "correct": 0,
        "why": "Доступ зависит от условий истории."
      },
      {
        "text": "Найдена подсказка.",
        "options": [
          "Считать историю завершённой",
          "Прочитать и сопоставить с документами"
        ],
        "correct": 1,
        "why": "Находка — часть расследования."
      },
      {
        "text": "Можно взять ответ сценария из этой тренировки?",
        "options": [
          "Нет",
          "Да"
        ],
        "correct": 0,
        "why": "Учебные примеры отделены от настоящей истории."
      }
    ]
  },
    trade: {
      title: "Обмен дубликатами",
      rules: ["Обмениваются только дубликаты из капсул: один экземпляр остаётся у владельца. Косметика и купоны не участвуют.", "Первый выбирает предмет и показывает код на 3 минуты; второй выбирает свой предмет и вводит код. Оба проверяют предложение и подтверждают.", "Сбор — 5★ с каждого, максимум 3 обмена за сезон-день. Более редкий предмет можно отдать после отдельного предупреждения.", "До двух подтверждений предметы не перемещаются. Если перед завершением не хватает денег или дубликата, обмен целиком отменяется. Возможна передача игрового вируса."],
      steps: [
        { text: "У вас один экземпляр предмета. Можно обменять его?", options: ["Нет, нужен дубликат", "Да"], correct: 0, why: "Последний экземпляр остаётся у владельца." },
        { text: "Кто платит сбор 5★?", options: ["Только создатель", "Каждый участник"], correct: 1, why: "Перед подтверждением убедитесь, что оба согласны со сбором." },
        { text: "Вы отдаёте более редкий предмет. Что требуется?", options: ["Отдельно подтвердить неравный обмен", "Ничего"], correct: 0, why: "Сервер требует явного подтверждения от владельца более редкого предмета." }
      ]
    },
    virus: {
      title: "Вирус Протокола",
      rules: ["Это игровой эффект, не настоящий вирус устройства. При встрече или обмене с заражённым шанс передачи 50%, если нет фаервола.", "Без лечения эффект проходит через 6 часов. Бесплатное лечение: правильно ответить минимум на 4 из 5 вопросов по словам.", "Антивирус без теста стоит 15★, фаервол — 20★ до конца сезон-дня в 07:00. Перед покупкой прочитайте подтверждение. Эта тренировка ничего не списывает."],
      steps: [
        { text: "Игровой вирус повредил телефон?", options: ["Нет, это эффект внутри приложения", "Да"], correct: 0, why: "Он меняет оформление, а не файлы устройства." },
        { text: "Можно вылечиться бесплатно?", options: ["Нет", "Да, пройти тест"], correct: 1, why: "Нужно 4 верных ответа из 5. Также эффект проходит сам через 6 часов." },
        { text: "Фаервол действует навсегда?", options: ["Нет, до 07:00 нового сезон-дня", "Да"], correct: 0, why: "Это временная защита, а не постоянная покупка." }
      ]
    },
  }
  const node = (tag, cls, ...parts) => {
    const el=document.createElement(tag)
    if(cls) el.className=cls.split(' ').map(k=>tag==='button'&&k==='gold'?k:'st-'+k).join(' ')
    el.append(...parts.filter(p=>p!=null))
    return el
  }
  const image = src => Object.assign(new Image(),{src,alt:''})
  const small = text=>node('small','',text)
  const title = text=>node('h2','',text)
  const card = (...parts)=>node('article','pane',...parts)
  const line = (...parts)=>node('div','line',...parts)
  const label = text=>node('b','chip',text)
  function button(text,action,primary=false,disabled=false) {
    const b=node('button',primary?'gold':'blue',text)
    b.type='button'
    b.onclick=action
    b.disabled=disabled
    return b
  }
  function art(code) {
    const id=code==='implant_red_dragon'?'honglong':code.slice(8)
    return code.startsWith('implant_')?image('../assets/implants/'+id+'.webp'):
      node('span','glyph',code==='fate_guard'?'↻':'◷')
  }
  function guide(dialog,lesson) {
    const {rules,steps}=lesson
    const body=node('div')
    dialog.replaceChildren(button('Закрыть',()=>dialog.close()),body)
    function draw(i,errors=0) {
      const j=i-rules.length, task=steps[j]
      const face=image('../assets/guide/julia-'+(task?'based':j<0?'explaining':'goodbyeing')+'.png')
      face.className='st-tutor'
      body.replaceChildren(face)
      if(j<0){
        const all=node('details','',node('summary','','Все правила'),...rules.map(r=>node('p','',r)))
        body.append(title('Правило '+(i+1)+' из '+rules.length),node('p','',rules[i]),
          button(j===-1?'Проверить себя':'Дальше',()=>draw(i+1),true),
          button('Назад',()=>draw(i-1),false,!i),all)
      }else if(task){
        const note=node('p')
        note.setAttribute('role','status')
        const next=button(j===steps.length-1?'Готово':'Дальше',()=>draw(i+1,errors),true,true)
        const choices=task.options.map((text,k)=>button(text,()=>{
          if(k!==task.correct){
            errors++
            choices[k].disabled=true
            note.textContent='Попробуйте ещё раз. Штрафов нет.'
          }else{
            choices.forEach(b=>{b.disabled=true})
            note.textContent='Верно! '+task.why
            next.disabled=false
            next.focus()
          }
        }))
        body.append(title('Вопрос '+(j+1)+' из '+steps.length),node('p','',task.text),...choices,note,next)
      }else body.append(title(errors?'Ошибок — '+errors:'Без ошибок!'),
        button('Повторить проверку',()=>draw(rules.length)),button('Перечитать правила',()=>draw(0)))
      dialog.scrollTop=0
      body.querySelector('button').focus()
    }
    draw(0)
    dialog.showModal()
  }

  // Keep the OS informed even when a meeting infects a participant outside this window.
  let alertTimer, expiry, revision=0
  function infection(s){
    const desk=document.getElementById('device')
    desk.classList.toggle('infected19',!!s?.infected)
    clearTimeout(alertTimer)
    clearTimeout(expiry)
    document.getElementById('virusAlert19')?.remove()
    if(!s?.infected)return
    expiry=setTimeout(checkVirus,(s.seconds_left+2)*1000)
    function warn(){
      alertTimer=setTimeout(warn,75000)
      if(document.hidden||!document.getElementById('app').hidden||!document.getElementById('sheet').hidden||
        document.querySelector('dialog[open],.xg,#virusAlert19')||desk.inert||desk.hidden)return
      const pop=node('section','',title('Вирус Протокола'),node('p','','Вирус передаёт привет Марку Альбертовичу и просит не лечиться.'))
      pop.id='virusAlert19'
      pop.setAttribute('role','alert')
      pop.append(button('Лечиться',()=>{
        pop.remove()
        window.dispatchEvent(new Event('social19:cure'))
      },true),button('Закрыть',()=>pop.remove()))
      desk.append(pop)
      window.Sound19?.play('virus')
    }
    alertTimer=setTimeout(warn,20000)
  }
  async function checkVirus(){
    const account=window.account19, id=account?.shop.sid(), mine=++revision
    if(!id)return infection(null)
    try{
      const s=await account.meet.request(id,'virus')
      if(mine===revision&&account.shop.sid()===id)infection(s)
    }catch{if(mine===revision)infection(null)}
  }
  window.addEventListener('zhidao:virus-check',checkVirus)
  function surface(f){
    return ({icq:'Сообщение от '+f.sender,recycle_bin:'Корзина',broken_shortcut:'Повреждённый ярлык',
      properties:'Свойства системы',error_window:'Ошибка системы',place:f.place?.name_ru})[f.surface]||'Файл ждёт ответа'
  }
  window.togetherHints19=async grid=>{
    const sid=window.account19.shop.sid()
    if(!sid||!grid)return
    if(document.getElementById('device').classList.contains('infected19')){
      grid.querySelector('[data-together=antivirus] small').textContent='Обнаружен вирус'
    }
    try{
      const data=await window.account19.meet.request(sid,'story')
      if(!grid.isConnected||data.season_id!==sid)return
      const f=data.fragments.find(x=>x.state==='open'||x.state==='locked_place')
      if(!f)return
      const tile=grid.querySelector('[data-together=story]')
      tile.classList.add('unreadFile19')
      tile.querySelector('small').textContent=f.state==='open'?surface(f):'Сигнал на карте'
    }catch{} // A failed hint must not block opening the actual screen.
  }

  return function mount(host,[kind,name,,icon,subtitle],account,tone,openMap) {
    const season=account.season
    const root=node('section')
    root.id='social19'
    root.dataset.screen=kind
    const dialog=node('dialog','pane')
    const lesson=lessons[kind==='antivirus'?'virus':kind]
    const header=node('header','line',image('../assets/icons/'+icon),title(({trade:'Дубликаты',antivirus:'Диагностика',workshop:'Рецепты',story:'Файлы'})[kind]||subtitle),
      lesson?button('Как играть?',()=>guide(dialog,lesson)):null)
    const content=node('div'), note=node('div','message')
    note.setAttribute('role','status')
    root.append(header,note,content,dialog)
    host.replaceChildren(root)
    let busy=false, timer, closePanel, disposed=false
    const alive=()=>!disposed && root.isConnected && account.season?.id===season?.id
    const api=(path,data,key)=>account.meet.request(season.id,path,data,key)
    const active=s=>s.season_status==='active'
    const wallet=s=>{if(alive() && Number.isFinite(s.stars))account.shop.setStars(s.stars)}
    const say=text=>{note.textContent=text;if(text)root.scrollTop=0}
    const render=(...parts)=>content.replaceChildren(...parts.filter(Boolean))
    const retry=()=>button('Обновить',()=>run(load))
    function stop(){clearInterval(timer)}
    async function run(fn,quiet=false){
      if(busy || !alive())return
      busy=true
      if(!quiet)say('')
      content.setAttribute('aria-busy','true')
      try { await fn() }
      catch(e){
        if(alive()){
          say(e.message)
          note.append(retry())
        }
      }finally{busy=false;content.removeAttribute('aria-busy')}
    }
    async function spend(path,data,item){
      const id=season.id+'/'+path+'/'+item
      const key=pending.get(id)||crypto.randomUUID()
      pending.set(id,key)
      try{
        const result=await api(path,data,key)
        pending.delete(id)
        return result
      }catch(e){
        if(e.status && e.status<500)pending.delete(id)
        throw e
      }
    }

    // Trade. Closing the keypad leaves a live offer accessible for cancellation.
    let selected,room,polling=false,version=0
    function itemCard(item,extra){
      const rarity={gold:'Обычный',purple:'Редкий',black:'Легендарный'}
      return node('div','item '+item.tier,art(item.code),node('b','',item.name_ru),
        small(rarity[item.tier]||item.tier),label(extra))
    }
    async function trade(){
      version++
      stop()
      room=null
      const s=await api('trade')
      if(!alive())return
      wallet(s)
      if(s.current){
        try{return showRoom(await api('trade/'+s.current))}
        catch(e){if(e.status!==404)throw e}
      }
      const limit=s.trades_today>=s.limit
      const items=node('div','items')
      const offer=button('Показать мой код',()=>panel('offer'),true)
      const join=button('Ввести код',()=>panel('enter'))
      const hint=!active(s)?'Сезон закрыт.':limit?'Лимит на сегодня исчерпан.':
        s.stars<s.fee?'Не хватает звёзд на сбор.':!s.items.length?'Дубликатов пока нет. Они появляются в капсулах.':''
      function select(code){
        selected=code
        for(const el of items.children)el.setAttribute('aria-pressed',String(el.dataset.item===code))
        offer.disabled=join.disabled=!selected||!!hint
      }
      for(const item of s.items){
        const b=button(itemCard(item,'×'+item.quantity),()=>select(item.code===selected?null:item.code))
        b.dataset.item=item.code
        items.append(b)
      }
      select(null)
      render(card(line(title('Обменов сегодня'),label(s.trades_today+' / '+s.limit)),
        line(small('Сбор с каждого '+s.fee+' ★'),label(s.stars+' ★'))),
        card(title('Выберите дубликат'),items,hint?node('p','',hint):small('Один экземпляр останется у вас.'),offer,join))
    }
    function panel(tab){
      version++
      stop()
      const item_code=selected
      let creating
      closePanel=window.openCode19(root,{
        title:'Обмен',tab,offerHint:'Покажите код собеседнику',waitText:'Ждём второго участника',
        offer:async()=>{
          if(room?.state==='open'){
            const current=await api('trade/'+room.code)
            if(current.state==='open')return current
            throw Error('Обмен изменился. Закройте панель.')
          }
          creating=api('trade/offer',{item_code})
          return creating
        },
        poll:async code=>{
          const v=await api('trade/'+code)
          return v.state==='open'?null:{done:v}
        },
        accept:code=>api('trade/join',{code,item_code}),
        done:showRoom,
        dismiss:async()=>{
          try{await creating}catch{}
          if(alive())run(trade)
        }
      })
    }
    const heardTrades=new Set()
    function showRoom(v){
      if(!alive())return
      stop()
      room=v
      version++
      const ongoing=['ready','open'].includes(v.state)
      const states={open:'Ждём участника',ready:'Проверьте обмен',done:'Обмен состоялся',failed:'Обмен не состоялся',cancelled:'Обмен отменён'}
      const clock=label(v.expires_in+' с')
      const box=card(line(title(states[v.state]),ongoing?clock:null))
      function side(who,entry){
        return node('div','side',small(who),entry?itemCard(entry.item,entry.name):small('Ждём подключения'),
          entry?small(entry.confirmed?'Подтверждено':'Нет подтверждения'):null)
      }
      box.append(node('div','items',side('Вы отдаёте',v.you),side('Вы получаете',v.partner)))
      const path='trade/'+v.code
      const act=(action,data={})=>run(async()=>{
        version++
        showRoom(await api(path+'/'+action,data))
      })
      if(v.state==='open'){
        selected=v.you.item.code
        box.append(button('Показать код',()=>panel('offer'),true))
      }
      if(v.state==='ready'){
        if(v.gives_rarer)box.append(node('p','warning','Вы отдаёте более редкий предмет. После подтверждения обоими участниками обмен нельзя отменить.'))
        if(v.you.confirmed)box.append(small('Вы подтвердили. Ждём собеседника.'))
        else box.append(button((v.gives_rarer?'Отдаю более редкое':'Подтвердить')+' · −'+v.fee+' ★',
          ()=>act('confirm',{acknowledge_unequal:!!v.gives_rarer}),true))
      }
      if(v.message)box.append(node('p','',v.message))
      if(ongoing){
        box.append(button('Отменить обмен',()=>act('cancel')))
        const until=performance.now()+v.expires_in*1000
        let next=0
        timer=setInterval(async()=>{
          clock.textContent=Math.max(0,Math.ceil((until-performance.now())/1000))+' с'
          if(document.hidden||busy||polling||performance.now()<next)return
          const turn=version
          next=performance.now()+1500
          polling=true
          try{
            const status=await api(path)
            if(turn!==version||!alive()||root.querySelector('#codePanel19'))return
            if(status.state!==v.state||JSON.stringify(status.partner)!==JSON.stringify(v.partner)||
              status.you.confirmed!==v.you.confirmed)showRoom(status)
          }catch(e){
            if(turn!==version||!alive())return
            if(e.status===404){stop();await run(trade);say('Обмен закрыт.')}
            else say(e.message)
          }finally{polling=false}
        },500)
      }else{
        const r=v.result
        if(r){
          wallet(r)
          if(!heardTrades.has(v.code)){heardTrades.add(v.code);window.Sound19?.play('exchange')}
          box.append(node('p','success','Получено «'+r.got+'». Отдано «'+r.gave+'». Сбор −'+r.fee+' ★. Осталось '+r.stars+' ★.'))
          if(r.virus){
            window.Sound19?.play(r.virus==='caught'?'infection':'threat')
            box.append(small(r.virus==='caught'?'Вы подхватили игровой вирус.':'Фаервол отбил вирус.'))
            window.dispatchEvent(new Event('zhidao:virus-check'))
          }
        }
        box.append(button('К моим дубликатам',()=>run(trade)))
      }
      render(box)
    }

    async function workshop(result){
      const s=await api('workshop')
      if(!alive())return
      wallet(s)
      const top=card(line(title('Переплавка'),label(s.stars+' ★')),
        small(s.input+' одинаковых предмета → один новый. Без сбора.'))
      render(top)
      if(result){
        const award=card(art(result.got.code),title(result.got.name_ru),
          small(result.got.name_zh||''),small('Использовано '+result.gave.count+' × '+result.gave.name_ru))
        award.classList.add('award19')
        content.prepend(award)
        root.scrollTop=0
      }
      if(!s.recipes.length)top.append(node('p','','Здесь появятся рецепты, когда вы получите предметы из капсул или обмена.'))
      if(!active(s))top.append(small('Сезон закрыт.'))
      let armed
      for(const r of s.recipes){
        const b=button(r.ready?'Переплавить':'Нужно ещё '+r.missing+' шт.',()=>{
          if(armed!==b){
            if(armed)armed.textContent='Переплавить'
            armed=b
            b.textContent='Подтвердить · −'+s.input+' шт.'
            return
          }
          run(async()=>{
            const reward=await spend('workshop/craft',{item_code:r.code},r.code)
            if(!alive())return
            b.disabled=true
            wallet(reward)
            if(!reward.replayed)window.Sound19?.play('craft')
            say('Получено: '+reward.got.name_ru)
            await workshop(reward)
          })
        },r.ready,!active(s)||!r.ready)
        const recipe=card(line(node('div','item',art(r.code),r.name_ru,label('×'+r.quantity)),
          node('strong','arrow','→'),node('div','item',art(r.to_code),r.to_name_ru,label('×1'))),b)
        content.append(recipe)
      }
    }

    let test, warned=false
    async function antivirus(){
      stop()
      const s=await api('virus')
      if(!alive())return
      wallet(s)
      infection(s)
      if(!s.infected){test=null;warned=false}
      const badge=s.infected?node('span','','!'):image('../assets/icons/desktop-shield.svg')
      badge.className=s.infected?'infection19':'shield19'
      badge.setAttribute('aria-hidden','true')
      const status=card(badge,title(s.infected?'Система заражена':'Система чиста'))
      header.querySelector('img, .infection19').replaceWith(badge.cloneNode(true))
      status.classList.add('scan19')
      status.classList.toggle('sick',s.infected)
      const details=card(line(title('Защита'),label(s.stars+' ★')))
      const until=performance.now()+s.seconds_left*1000
      const remaining=small('')
      const firewall=s.firewall?Date.parse(s.firewall_until):Infinity
      function tick(){
        const seconds=Math.ceil((until-performance.now())/1000)
        const minutes=Math.ceil(seconds/60)
        remaining.textContent='До выздоровления '+(minutes>=60?Math.floor(minutes/60)+' ч ':'')+Math.max(0,minutes%60)+' мин'
        if((s.infected&&seconds<=0||Date.now()>=firewall)&&!busy&&!document.hidden){
          stop()
          run(antivirus,true)
        }
      }
      if(s.infected){
        if(!warned){warned=true;window.Sound19?.play('critical')}
        status.append(remaining,small('Это игровой эффект внутри ZHIDAO.'))
        if(!test)details.append(button('Бесплатный тест',()=>run(async()=>{
          window.Sound19?.play('scanning')
          const {questions}=await api('virus/test',{})
          test={questions,picks:questions.map(()=>null)}
          drawTest()
        }),true,!active(s)))
      }
      if(!active(s))details.append(small('Сезон закрыт.'))
      let armed
      function purchase(kind,text){
        const price=s.prices[kind]
        const b=button(text+' · '+price+' ★',()=>{
          if(armed!==b){
            if(armed)armed.textContent=armed.dataset.text
            armed=b
            b.textContent='Подтвердить · −'+price+' ★'
            return
          }
          run(async()=>{
            const result=await spend('virus/'+kind,{},kind)
            if(!alive())return
            wallet(result)
            b.disabled=true
            if(!result.replayed)window.Sound19?.play('spend')
            say(kind==='firewall'?'Фаервол включён.':'Вирус удалён.')
            await antivirus()
          })
        },false,!active(s)||s.stars<price)
        b.dataset.text=b.textContent
        details.append(b)
        if(s.stars<price)details.append(small('Не хватает '+(price-s.stars)+' ★'))
      }
      if(s.infected)purchase('antivirus','Лечение без теста')
      if(!s.firewall){
        status.append(small('Фаервол выключен'))
        purchase('firewall','Фаервол до 07:00')
        details.append(small('Защищает от заражения при встречах и обмене.'))
      }else status.append(label('Фаервол до '+new Date(firewall).toLocaleTimeString('ru-RU',
        {hour:'2-digit',minute:'2-digit',timeZone:season.timezone||'Asia/Shanghai'})))
      render(status,details)
      const paper=node('div')
      content.append(paper)
      function drawTest(){
        if(!alive()||!test)return
        details.hidden=true
        const {questions,picks}=test
        const submit=button('Проверить',()=>run(async()=>{
          let answer
          try{answer=await api('virus/test/answer',{answers:picks})}
          finally{test=null;submit.disabled=true;await antivirus()}
          if(!alive())return
          if(answer.cured)window.Sound19?.play('clean')
          say('Верно '+answer.correct+' из '+answer.size+'. '+(answer.cured?'Вирус удалён!':'Нужно '+answer.pass+'. Попробуйте снова.'))
        }),true,picks.includes(null))
        paper.replaceChildren(card(title('Переведите слова'),small('Нужно '+s.test.pass+' из '+s.test.size)))
        questions.forEach((q,i)=>{
          const box=card(line(title(q.zh),small(q.pinyin)))
          const choices=q.options.map((text,j)=>{
            const b=button(text,()=>{
              picks[i]=j
              choices.forEach((el,k)=>el.setAttribute('aria-pressed',String(k===j)))
              submit.disabled=picks.includes(null)
            })
            b.setAttribute('aria-pressed',String(picks[i]===j))
            return b
          })
          box.append(node('div','items',...choices))
          paper.append(box)
        })
        paper.append(submit,button('К защите',()=>{test=null;paper.replaceChildren();details.hidden=false;root.scrollTop=0}))
      }
      if(test)drawTest()
      if(s.infected||s.firewall){timer=setInterval(tick,1000);tick()}
    }

    async function diary(){
      const [r,mine]=await Promise.all([api('diary/rules'),api('diary/mine')])
      if(!alive())return
      const days=node('div','items')
      if(mine.items.length)window.Sound19?.play('grade')
      const mineBox=card(line(title('Мои оценки'),label(mine.days_rated+' дн.')),days)
      if(!mine.items.length)mineBox.append(small('Оценок пока нет. Вожатый поставит их за бумажный дневник.'))
      for(const d of mine.items){
        const cell=node('div','day19',d.entry_date.slice(5).split('-').reverse().join('.'),
          node('strong','','★'.repeat(d.stars)+'☆'.repeat(3-d.stars)),d.bonus?label('Бонус'):null,
          small('+'+d.rep_reward+' REP · +'+d.stars_reward+' ★'))
        days.append(cell)
      }
      const rules=node('details','',node('summary','','За что дают награды?'))
      for(let i=1;i<=3;i++)rules.append(line(label('★'.repeat(i)),small('+'+r.rep[i]+' REP · +'+r.stars[i]+' ★')))
      rules.append(small('Бонус +'+r.rep_bonus+' REP · +'+r.stars_bonus+' ★'))
      if(r.scan_for_three_stars)rules.append(small('За три звезды также дают попытку открыть капсулу.'))
      mineBox.append(rules)
      const board=card(title('Рейтинг дневников'))
      render(mineBox,board)
      const {items}=await api('diary/leaderboard')
      if(!items.length)board.append(small('В сезоне пока нет участников.'))
      items.forEach((p,i)=>{
        const avatar=node('span','avatar19',p.display_name.slice(0,1))
        if(p.frame){
          const c=document.createElement('canvas')
          c.width=c.height=80
          const ctx=c.getContext('2d');ctx.translate(40,40);window.shopLive?.frame(ctx,p.frame,37)
          avatar.append(c)
        }
        const row=line(String(i+1),avatar,node('div','who',node('b','',p.display_name),
          small(p.days_rated+' дн. · бонусов '+p.bonus_count+' · +'+p.diary_rep+' REP')),label(p.total_stars+' ★'))
        row.classList.add('rank19')
        if(p.is_you)row.classList.add('you19')
        board.append(row)
      })
    }

    function readFile(f){
      window.Sound19?.play('document')
      const close=button('Закрыть',()=>dialog.close())
      dialog.replaceChildren(close,title(f.title))
      if(f.sender)dialog.append(small('От: '+f.sender))
      for(const text of f.body)dialog.append(node('p','',text))
      dialog.append(node('strong','',f.question))
      if(f.state==='solved')dialog.append(node('p','success','Найдено слово «'+f.word+'»'))
      else{
        const input=node('input')
        input.maxLength=80
        input.autocomplete='off'
        input.placeholder='Ваш ответ'
        input.setAttribute('aria-label','Ответ на загадку')
        const feedback=node('p','warning')
        feedback.setAttribute('role','alert')
        const submit=button('Ответить',null,true)
        submit.type='submit'
        const form=node('form','',input,submit,feedback)
        form.onsubmit=async event=>{
          event.preventDefault()
          if(busy||!input.value.trim())return
          busy=true
          submit.disabled=true
          try{
            const answer=await api('story/'+encodeURIComponent(f.code)+'/answer',{answer:input.value.trim()})
            if(!alive())return
            if(!answer.correct){
              feedback.textContent='Пока неверно. Попробуйте ещё раз.'
              input.select()
              return
            }
            window.Sound19?.play('archive')
            if(dialog.contains(form))dialog.close()
            say('Найдено слово «'+answer.word+'»')
            await archive()
          }catch(e){
            if(dialog.open&&dialog.contains(form))feedback.textContent=e.message
            else{say(e.message);note.append(retry())}
          }finally{busy=false;submit.disabled=false}
        }
        dialog.append(form,node('details','',node('summary','','Подсказка'),f.hint||'Подсказки нет.'))
      }
      dialog.showModal()
      dialog.scrollTop=0
    }
    async function archive(){
      const s=await api('story')
      if(!alive())return
      stop()
      if(!s.season_id||s.season_id!==season.id){
        render(card('Выберите активный сезон в профиле.',retry()))
        return
      }
      const found=s.message.filter(Boolean).length
      const words=node('div','words19',...s.message.map(w=>node('span',w?'found19':'',w||'•••')))
      const top=card(line(title(s.title),label(found+' / '+s.total)),words)
      const open=s.fragments.find(f=>f.state==='open')
      const place=s.fragments.find(f=>f.state==='locked_place')
      const location=f=>[f.place?.name_ru,f.place?.name_zh].filter(Boolean).join(' ')||'Место на карте'
      const list=card(title('Файлы'))
      render(top)
      if(s.complete){
        const portrait=image('../assets/story/architect.webp')
        portrait.alt='Марк Альбертович'
        portrait.className='portrait19'
        const finale=card(portrait,...s.epilogue.map(text=>node('p','',text)),small(s.signature))
        if(s.reward?.received)finale.append(node('p','success','Награда всем участникам — рамка «'+s.reward.name_ru+'» и '+s.reward.stars+' ★'))
        content.append(finale)
      }else{
        const next=card()
        if(open)next.append(title(open.title),small(surface(open)),button('Открыть файл',()=>readFile(open),true))
        else if(place)next.append(title(place.title),small('Группе нужно открыть место на карте — '+location(place)),button('Открыть карту',openMap))
        else next.append(title(s.released?'Доступные файлы разгаданы':'Файлы пока не открылись'))
        content.append(next)
        if(s.released<s.total){
          const time=small('')
          next.append(time)
          const day=new Date(Date.now()+8*3600000).toISOString().slice(0,10)
          let at=Date.parse(day+'T07:00:00+08:00')
          if(at<=Date.now())at+=86400000
          function tick(){
            const left=Math.max(0,Math.ceil((at-Date.now())/1000))
            time.textContent='До 07:00 на Хайнане · '+[Math.floor(left/3600),Math.floor(left/60)%60,left%60].map(n=>String(n).padStart(2,'0')).join(':')
            if(!left&&!busy&&!document.hidden){stop();run(archive)}
          }
          timer=setInterval(tick,1000)
          tick()
        }
      }
      for(const f of s.fragments){
        const solved=f.state==='solved'
        const row=line(label(solved?'✓':f.number),node('div','who',node('b','',f.title),
          small(solved?'Слово «'+f.word+'»':f.state==='open'?'Ждёт ответа':f.state==='locked_place'?location(f):'Сначала решите предыдущую загадку')))
        if(solved||f.state==='open')row.append(button(solved?'Читать':'Открыть',()=>readFile(f)))
        list.append(row)
      }
      for(let n=s.released+1;n<=s.total;n++)list.append(line(label(n),small('Скрытый файл · день '+n)))
      content.append(list,retry())
    }

    const load={trade,antivirus,workshop,story:archive,diary}[kind]
    if(!season?.is_member)say('Раздел откроется, когда вас добавят в сезон.')
    else{
      say('Загрузка…')
      run(async()=>{await load();if(note.textContent==='Загрузка…')say('')},true)
    }
    return ()=>{
      disposed=true
      stop()
      closePanel?.()
      dialog.close()
    }
  }
})()
