// Local episode. Hainan wall time is real, trip entries are demonstration data.
icons.lounge=['Лобби',icons.royale[1]]
const dayMs=86400000, pad=n=>String(n).padStart(2,'0'), local=t=>new Date(t+28800000), hh=t=>local(t).toISOString().slice(11,16)
const anchor=Date.now(), startAt=Math.floor(anchor/60000)*60000+180000, episode=local(anchor).toISOString().slice(0,10)
let sheetDay=0,detail=-1,weather=load('sky17',0),chat='',joining=false,fromRoom=false,ringTimer,inviteAt=0,asked=load('asked'+episode,[]),seen=new Set(load('mail'+episode,[]))
const mailArt={boss:'@architect.webp',desk:icons.inbox[1],agent:icons.agent[1],market:icons.mart[1]}
const msgNames={boss:'Архитектор',desk:'Штаб поездки',agent:'Личный канал',market:'Магазин'}
const quick=[['Как играть?','Увидишь слово и четыре перевода. Выбери верный. Для победы нужно шесть правильных ответов подряд.'],['Где встречаемся?','На этот раз играем с телефона. Оставайся на месте. Приглашение появится здесь.']]
function notes(){
 return {boss:[inviteAt?'Лобби «Протокола 60» открыто':'Скоро начнётся «Протокол 60»',inviteAt||anchor-120000],desk:['Расписание на сегодня готово',anchor-900000],agent:['Есть личное сообщение',anchor-1800000],market:['На витрине новые обои',anchor-2700000]}
}
function syncNotes(){
 let n=Object.keys(notes()).filter(k=>!seen.has(k)).length
 read=!n;$('ring').dataset.count=n;$('ring').classList.toggle('unread',!read);$('ring').setAttribute('aria-label','Входящие, непрочитанных '+n)
 let on=!!inviteAt
 q('.event h1').textContent='Протокол 60'
 q('.event .caption').textContent=on?'Лобби открыто · 8 игроков':'Начало в '+hh(startAt)+' · День 5'
 let b=q('.event .gold');b.removeAttribute('data-open');b.dataset.plan=on?'join':'today'
 b.innerHTML=(on?'Войти в лобби':'Открыть мой день')+' <span>❯</span>'
}
const monthRU=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря']
const daysRU=['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота']
const plans=[
 ['Встреча группы','Главный вход','Уточни место встречи у вожатого. Повтори фразу «我们在哪儿集合？»','profile'],
 ['Знакомство с кампусом','Университет','Найди в разговорнике, как спросить дорогу в библиотеку.','profile'],
 ['Проверка багажа','Порт Хайнаня','Узнай, что везёт купец. Сверь его слова с декларацией.','customs'],
 ['Секретная миссия','Личный канал','Открой личное сообщение, когда рядом никого нет.','private'],
 ['Протокол 60','Игра в приложении','Выбирай перевод китайских слов. Одна ошибка завершает раунд.','invite'],
 ['Сбой системы','Тренировка','Помоги команде восстановить все четыре модуля.','fault'],
 ['Финал сезона','Актовый зал','Загляни в рейтинг и посмотри на результаты команды.','rating']
]
function agenda(){
 const end=['Итоги дня','Командный сбор','Сверь своё место в рейтинге и прогресс сезона.','rating']
 if(!sheetDay){
  let live=hh(inviteAt||startAt)
  const list=[[1,'09:00'],[3,'14:30'],[4,live],[7,'20:30']]
  return list.map(([n,t])=>{
   if(n!==4&&t===live)t=t.slice(0,3)+(t.endsWith('00')?'15':'45')
   let a=n===7?end:[...plans[n]]
   if(n===4&&inviteAt)a[1]='Лобби открыто'
   return [...a,t]
  }).sort((a,b)=>a[4].localeCompare(b[4]))
 }
 const order=[[0,1,2,7],[0,2,3,7],[1,2,5,7],[0,1,3,7],[],[0,2,5,7],[1,3,5,6]][sheetDay+4]
 return order.map((n,i)=>[...(n===7?end:plans[n]),['09:00','11:30','15:00','19:00'][i]])
}
const clockFace=`<div class="wrist" aria-label="Время Хайнаня"><div class="dial">${Array.from({length:60},(_,i)=>`<i style="transform:rotate(${i*6}deg)"></i>`).join('')}<b>12</b><b>3</b><b>6</b><b>9</b><small>海南</small><u id="hrs"></u><u id="mins"></u><u id="secs"></u></div></div>`
const envelope=glyph('<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>')
const skyNames=['Ясно','Облачно','Дождь']
function sky(){
 return `<div class="sky sky${weather} ${isNight17()?'moon17':''}">${clockFace}<div class="localHour"><strong id="hnTime">${hh(Date.now())}</strong><span>Линшуй · 陵水</span></div><button data-plan="weather" aria-label="Сменить демопогоду"><span class="meteo"><i></i><b></b><u></u></span><strong>${temp17(weather)}°</strong><small>${skyNames[weather]}</small></button><em>ДЕМО</em></div>`
}
function slip(g=shelf[3]){return `<span class="dvd" style="${pair(g)}">${jacket(g)}</span>`}
function flipPage(){
 let d=local(anchor+dayMs*sheetDay),rows=agenda()
 return `<div class="paperDay"><div class="binders"><i></i><i></i><i></i><i></i></div>
 <div class="calendarHead"><button data-plan="prev" aria-label="Предыдущий день" ${sheetDay===-4?'disabled':''}>${ico.left}</button>
 <button data-plan="today" class="leaf"><span class="squareDate">${pad(d.getUTCDate())}</span><span><b>${daysRU[d.getUTCDay()]}</b><small>${d.getUTCDate()} ${monthRU[d.getUTCMonth()]}</small></span><em>День ${5+sheetDay} / 7</em></button><button data-plan="next" aria-label="Следующий день" ${sheetDay===2?'disabled':''}>${ico.right}</button></div>
 ${detail<0?rows.map(([name,place,desc,k,t],i)=>`<button class="slot ${k==='invite'?'focusRow':''}" data-plan="item${i}"><time>${t}</time><i></i><span>${name}<small>${place}</small></span>${ico.right}</button>`).join(''):itemDesc(rows[detail])}</div>`
}
function itemDesc([name,place,desc,k,t]){
 return `<div class="explain"><button data-plan="list">‹ Расписание</button><b>${t}　${name}</b><small>${place}</small><div>${desc}</div><button data-plan="${k}">${({private:'К сообщению',profile:'Мой пропуск',rating:'Рейтинг',invite:inviteAt?'Войти в лобби':'Приглашение в демо'})[k]||'Открыть демо'}　›</button></div>`
}
function invitation(){
 return `<section class="nextBox"><button data-plan="case" aria-label="Коробка Протокол 60">${slip()}</button><div><small><i></i> ${inviteAt?'ЛОББИ ОТКРЫТО':'ДО ИГРЫ'} <strong id="remain">${inviteAt?'8 игроков':remaining()}</strong></small><h2>Протокол 60</h2><button class="gold" data-plan="invite">${inviteAt?'Войти в лобби':'Получить приглашение'} ›</button></div></section>`
}
function navTabs(inbox){
 return `<div class="tabs14"><button data-plan="today" aria-pressed="${!inbox}"><img src="${icons.day[1]}" alt="">Мой день</button><button data-plan="mail" aria-pressed="${inbox}">${envelope} Входящие ${read?'':'<i>'+Object.keys(notes()).filter(k=>!seen.has(k)).length+'</i>'}</button></div>`
}
function organizer(){return `<div class="agenda14"><div class="left14">${sky()}<div class="flipSlot">${flipPage()}</div></div><div class="right14">${invitation()}${navTabs(false)}</div></div>`}
function remaining(){let n=Math.max(0,Math.ceil((startAt-Date.now())/1000));return pad(Math.floor(n/60))+':'+pad(n%60)}
function tickDay(){
 if(!inviteAt&&Date.now()>=startAt)announce()
 if(page!=='day'||!$('hrs'))return
 let d=local(Date.now()),s=d.getUTCSeconds(),m=d.getUTCMinutes(),h=d.getUTCHours()
 $('hnTime').textContent=hh(Date.now())
 ;[h*30+m/2,m*6+s/10,s*6].forEach((a,i)=>$( ['hrs','mins','secs'][i]).style.transform='rotate('+a+'deg)')
 if(!inviteAt)$('remain').textContent=remaining()
}
setInterval(tickDay,1000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tickDay()})
function portrait(k){return `<span class="photo14 ${k}"><img src="${mailArt[k]}" alt=""></span>`}
function messenger(){
 let msgs=notes(),n=Object.keys(msgs).filter(k=>!seen.has(k)).length
 if(chat)return conversation()
 return `<div class="mail14"><div class="id14">${badge()}<span>Игрок 07<small><i></i> На связи　·　海南</small></span><b>ДЕМО</b></div><div class="mailFolder"><div class="mailHead">${envelope} Сообщения <button data-plan="readAll" ${n?'':'disabled'}>${n?'Прочитать все':'Все прочитаны'}</button></div>
 ${Object.entries(msgs).map(([k,[line,t]])=>`<button class="mailRow ${seen.has(k)?'opened':''}" data-plan="chat${k}">${portrait(k)}<span><b>${msgNames[k]}</b><small>${line}</small></span><time>${hh(t)}<i></i></time></button>`).join('')}</div>
 <button class="sendDemo" data-plan="notify">${envelope} ${inviteAt?'Повторить уведомление':'Получить приглашение'}　›</button>${navTabs(true)}</div>`
}
function conversation(){
 let k=chat,t=hh(notes()[k][1])
 let entries={boss:['Готов к следующему раунду? Сегодня играем в «Протокол 60».','Протокол 60','invite',inviteAt?'Войти в лобби':'Получить приглашение'],desk:['Расписание готово. Время в органайзере местное. Перед выходом уточни место сбора у вожатого.','Мой день','today','К расписанию'],agent:['Тебе пришло личное задание. Открой досье, когда рядом никого нет.','Личный канал','agent','Открыть досье'],market:['В магазине появились обои. Выбери фон, забери покупку и нажми «Применить».','Магазин','mart','На витрину']}
 let [line,title,target,cta]=entries[k]
 return `<div class="chat14"><div class="chatBar"><button data-plan="mail" aria-label="К сообщениям">${ico.left}</button>${portrait(k)}<b>${msgNames[k]}<small>${k==='boss'?'На связи':'Системный канал'}</small></b><em>ДЕМО</em></div>
 <div class="log14"><div class="datePill">Хайнань　·　${t}</div><div class="bubble14">${line}</div>
 ${k==='boss'?asked.map(i=>`<div class="bubble14 me14">${quick[i][0]}</div><div class="bubble14 answer14">${quick[i][1]}</div>`).join(''):''}
 ${k==='boss'&&inviteAt?'<div class="bubble14">Я открыл лобби. Заходи, нас уже восемь!</div>':''}
 <div class="attach14">${k==='boss'?slip():portrait(k)}<div><small>${k==='boss'?'ИВЕНТ　/　04':'ПЕРЕЙТИ'}</small><b>${title}</b><button class="gold" data-plan="${target}">${cta} ›</button></div></div></div>
 <div class="replies14">${k==='boss'?quick.map(([label],i)=>asked.includes(i)?'':`<button data-plan="reply${i}">${label}</button>`).join(''):''}${k!=='boss'||asked.length===2?'<button data-plan="mail">‹ Все сообщения</button>':''}</div></div>`
}
function roomView(){
 return `<div class="lobby14"><div class="poster14"><b>ЛОББИ　/　ДЕМО</b><strong>Протокол 60</strong><small>大逃杀</small></div><div class="roster"><b>Участники　8 / 8</b><div>${['Ты','Линь','Дима','Аня','Ян','Миша','Лиза','Ван'].map((name,i)=>`<span>${badge(i?(i%5):symbol)}${name}</span>`).join('')}</div></div><div class="run14"><small>Демо-игроки · Раунд проходишь один</small><button data-plan="play" class="gold">Начать тренировку　›</button><button data-plan="today">‹　Мой день</button></div></div>`
}
function redrawPlan(){
 let c=$('content'),pos=c.scrollTop;c.innerHTML=render(page);c.scrollTop=pos
 if(page==='day')tickDay()
 if(page==='inbox'&&chat){let thread=q('.log14');thread.scrollTop=thread.scrollHeight}
}
function goPlanner(k){if(page===k)redrawPlan();else openPanel(k)}
function markSeen(k){seen.add(k);save('mail'+episode,[...seen]);syncNotes()}
function dismissPop(){clearTimeout(ringTimer);$('alertBox').hidden=true}
function announce(manual=false){
 let activeItem=page==='day'&&sheetDay===0&&detail>=0?agenda()[detail][3]:''
 if(!inviteAt)inviteAt=Date.now()
 if(activeItem)detail=agenda().findIndex(a=>a[3]===activeItem)
 if(page==='inbox'&&chat==='boss')markSeen('boss')
 else {seen.delete('boss');save('mail'+episode,[...seen])}
 syncNotes()
 if(page==='day'||page==='inbox')redrawPlan()
 if(game||draft17||document.hidden||(!manual&&page&&!['day','inbox'].includes(page)))return
 const box=$('alertBox')
 box.innerHTML=`<button data-plan="join">${portrait('boss')}<span><small>Архитектор　·　Демо</small><b>Протокол 60</b><strong>Войти в лобби　›</strong></span></button><button data-plan="dismiss" aria-label="Закрыть уведомление">×</button>`
 box.hidden=false;clearTimeout(ringTimer);ringTimer=setTimeout(dismissPop,9500);if(!quiet)tone(true)
}
function plannerClick(e){
 let b=e.target.closest('[data-plan]')
 if(!b){if(e.target.closest('button'))dismissPop();return false}
 if(animating)return true
 let k=b.dataset.plan
 if(k!=='dismiss'&&k!=='join')tone()
 dismissPop()
 if(k==='dismiss')return true
 if(k==='weather'){weather=(weather+1)%3;save('sky17',weather);syncClimate17();q('.sky').outerHTML=sky();tickDay()}
 else if(k==='today'){sheetDay=0;detail=-1;goPlanner('day')}
 else if(k==='prev'||k==='next'||k==='list'||k.startsWith('item')){
 sheetDay=Math.max(-4,Math.min(2,sheetDay+(k==='next'?1:k==='prev'?-1:0)));detail=k.startsWith('item')?+k.slice(4):-1
 q('.flipSlot').innerHTML=flipPage()
 if(!reduced.matches)q('.paperDay').animate([{transform:'perspective(680px) rotateX(-54deg)',opacity:.44},{transform:'none',opacity:1}],{duration:325,easing:'ease-out'})
 }
 else if(k==='mail'){chat='';goPlanner('inbox')}
 else if(k==='readAll'){Object.keys(notes()).forEach(markSeen);redrawPlan()}
 else if(k==='private'||k.startsWith('chat')){chat=k==='private'?'agent':k.slice(4);markSeen(chat);goPlanner('inbox')}
 else if(k.startsWith('reply')){let i=+k.slice(-1);if(!asked.includes(i))asked.push(i);save('asked'+episode,asked);redrawPlan()}
 else if(k==='notify'||k==='invite'&&!inviteAt){announce(true)}
 else if(k==='join'||k==='invite'||k==='case'){
 if(k!=='case')markSeen('boss')
 picked=3;openPanel('events')
 if(k==='case')showcase()
 else{joining=true;startDisc()}
 }
 else if(k==='play'){fromRoom=true;prevScreen=false;launch('royale')}
 else openPanel(k)
 return true
}
