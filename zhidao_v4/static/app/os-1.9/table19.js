'use strict'
// OS-only bridge. Leave session, room polling and all game actions to games.js.
window.mountTable19 = function (doc,disc) {
  const win=doc.defaultView
  const $=s=>doc.querySelector(s)
  const intro=$('#gameIntro'), room=$('#gameRoom'), form=$('#gameJoinForm')
  if(!intro||!form||!room||intro.dataset.os19)return
  intro.dataset.os19='table'
  const cards=[...intro.querySelectorAll('.game-card')]
  const tabs=doc.createElement('div')
  tabs.className='tableTabs19'
  tabs.setAttribute('role','group')
  tabs.setAttribute('aria-label','Выберите игру')
  intro.querySelector('.spy-body').prepend(tabs)
  const startKey=({fault:'outage',customs:'smuggle'})[disc]||disc
  const titles={spy:'Шпион',cipher:'Шифр',outage:'Сбой',smuggle:'Груз'}
  const create=card=>card.querySelector('[data-create-game]')
  let current=cards.find(c=>create(c).dataset.createGame===startKey)||cards[0]
  function select(card){
    current=card
    cards.forEach((c,i)=>{
      c.hidden=c!==card
      tabs.children[i].setAttribute('aria-pressed',String(c===card))
    })
  }
  cards.forEach(card=>{
    const b=doc.createElement('button')
    b.type='button'
    b.textContent=titles[create(card).dataset.createGame]
    b.setAttribute('aria-label',card.querySelector('h3').textContent)
    b.onclick=()=>select(card)
    tabs.append(b)
  })
  select(current)
  const enter=doc.createElement('button')
  enter.className='tableEnter19'
  enter.textContent='Ввести код'
  enter.type='button'
  form.after(enter)
  form.hidden=true
  // Reuse the existing authenticated actions and observe their actual result.
  // No second API client or independent room state.
  const status=$('#gameIntroStatus')
  let forward=false, closePanel
  function request(code){
    if(!room.hidden)return Promise.resolve()
    if(!code && create(current).disabled)return Promise.reject(Error('Создание этой игры сейчас недоступно.'))
    return new Promise((resolve,reject)=>{
      const watch=new MutationObserver(()=>{
        if(!room.hidden)finish()
        else if(status.textContent)finish(status.textContent)
      })
      const timer=setTimeout(()=>finish('Нет ответа. Проверьте соединение.'),18000)
      function finish(message){
        clearTimeout(timer)
        watch.disconnect()
        if(message)reject(Error(message))
        else resolve()
      }
      watch.observe(room,{attributes:true,attributeFilter:['hidden']})
      watch.observe(status,{childList:true,characterData:true,subtree:true})
      if(code){
        $('#gameJoinCode').value=code
        form.requestSubmit()
        $('#gameJoinCode').value=''
      }else{
        forward=true
        try{create(current).click()}finally{forward=false}
      }
    })
  }
  function panel(tab){
    const name=current.querySelector('h3').firstChild.textContent.trim()
    closePanel=window.openCode19(document.getElementById('app'),{
      length:4,tabs:['Создать','Ввести код'],tab,title:'Игры за столом',
      offerHint:name+' · вы будете ведущим',
      create:()=>request(),accept:request,done:()=>{room.scrollTop=0}
    })
  }
  intro.addEventListener('click',e=>{
    if(forward||!e.target.closest('[data-create-game]'))return
    e.preventDefault()
    e.stopPropagation()
    panel('offer')
  },true)
  enter.onclick=()=>panel('enter')
  function sync(){
    const lobby=!room.hidden && $('#gameRoomPhase').textContent==='ЛОББИ' &&
      room.dataset.game==='spy'
    doc.documentElement.classList.toggle('table19',!intro.hidden||lobby)
    room.classList.toggle('spyLobby19',lobby)
    enter.disabled=$('#gameJoinSubmit').disabled
  }
  const observer=new MutationObserver(sync)
  for(const el of [room,intro,$('#gameJoinSubmit')])observer.observe(el,{attributes:true,attributeFilter:['hidden','disabled']})
  for(const el of [$('#gameRoomTitle'),$('#gameRoomPhase')])observer.observe(el,{childList:true})
  sync()
  win.addEventListener('pagehide',()=>{observer.disconnect();closePanel?.()},{once:true})
}
