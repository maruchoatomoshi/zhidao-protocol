'use strict'
const $=id=>document.getElementById(id)
function add(parent,tag,text,cls){
 const n=document.createElement(tag)
 if(cls)n.className=cls
 if(text!=null)n.textContent=text
 parent.append(n);return n
}
const pages=[],names=['Обложка','Профиль','Уроки','События','Медали'],tabs=[],sections=[]
let active=0,lastFocus,face,portrait,started=false
function closeSheet(){
 $('scrim').hidden=true;$('app').removeAttribute('inert');$('sheet').textContent=''
 if(lastFocus)lastFocus.focus()
}
function sheet(title,info,extra){
 lastFocus=document.activeElement
 const box=$('sheet');box.textContent=''
 add(box,'h2',title).id='title';add(box,'p',info)
 if(extra)extra(box)
 const done=add(box,'button','Готово');done.onclick=closeSheet
 $('app').setAttribute('inert','');$('scrim').hidden=false;done.focus()
}
$('scrim').onclick=e=>{if(e.target===$('scrim'))closeSheet()}
// Фото в паспорте -- та же аватарка, что на главной и в пропуске: она хранится на сервере.
function showPhoto(){
 portrait.querySelector('img')?.remove()
 const url=face?.url()
 if(!url)return
 const img=new Image();img.alt='Моё фото';img.src=url;portrait.insertBefore(img,portrait.lastChild)
}
function selectPhoto(){
 sheet('Моё фото','Фото сохранится и станет твоей аватаркой: на главной и в пропуске. Вожатый может убрать неподходящее.',box=>{
  const input=add(box,'input');input.type='file';input.accept='image/jpeg,image/png,image/webp';input.setAttribute('aria-label','Выбрать фото')
  const note=add(box,'p','JPG, PNG или WebP до 8 МБ.')
  const run=async work=>{
   input.disabled=true;note.textContent='Сохраняю…'
   try{await work();showPhoto();if(input.isConnected)closeSheet()}
   catch(e){input.disabled=false;note.textContent=typeof e?.detail==='string'?e.detail:'Не получилось сохранить. Проверь связь и выбери фото ещё раз.'}
  }
  input.onchange=()=>{
   const f=input.files[0];if(!f)return
   if(f.size>8388608||!['image/png','image/jpeg','image/webp'].includes(f.type)){note.textContent='Выбери JPG, PNG или WebP до 8 МБ.';return}
   run(()=>face.save(f))
  }
  if(face?.url())add(box,'button','Убрать фото').onclick=()=>run(face.remove)
 })
}
function page(section,title,cn){
 const n=add($('pages'),section?'section':'button',null,'page'+(section?'':' cover'))
 if(sections[section]===undefined)sections[section]=pages.length
 pages.push({n,section})
 if(section){
  const top=add(n,'div',null,'row folio')
  add(top,'span','ZHIDAO   /   旅行护照');add(top,'span',String(pages.length-1).padStart(2,'0'))
  const h=add(n,'h2',title+' ');add(h,'em',cn)
 }
 return n
}
function foot(n,txt){const b=add(n,'div',null,'base');add(b,'div','ZHIDAO');add(b,'div',txt,'sign')}
function go(i){
 if(!pages[i])return
 pages.forEach(({n},j)=>{n.hidden=i!==j;n.classList.toggle('flip',i===j)})
 active=i;const s=pages[i].section
 tabs.forEach((t,j)=>t.setAttribute('aria-current',String(j===s)))
 $('prev').disabled=i===0;$('next').disabled=i===pages.length-1
 $('position').textContent=i?names[s]:'Открыть паспорт'
 add($('position'),'small',i?(i+' / '+(pages.length-1)):'Нажми на обложку')
 if(window.scrollY)window.scrollTo(0,0)
}
function seal(){
 const g=$('graphic').content.cloneNode(true)
 function draw(id,d){const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',d);g.querySelector('#'+id).append(path)}
 for(let i=0;i<47;i++){const a=i*Math.PI*2/47,x=Math.sin(a),y=Math.cos(a);draw('rays','M'+(153+x*34)+' '+(87+y*34)+'l'+(x*26)+' '+(y*26))}
 for(let j=0;j<12;j++){let d='M'+(12+j%3*7)+' '+(174+5*j);for(let i=0;i<14;i++)d+='q4 -2 8 0t8 0';draw('waves',d)}
 return g
}
const trips=[
 ['arrival','抵达中国','Прилёт в Китай','Ты добрался до Китая. Добро пожаловать на Хайнань！','M4 25L27 17 31 4Q34 0 37 4L41 17 64 25V30L40 26 38 36 46 40V43L34 41 22 43V40L30 36 28 26 4 30Z'],
 ['talk','初次交流','Первый разговор','Ты самостоятельно поговорил по-китайски с местным жителем.','M5 6H46V30H23L13 39V30H5Z M46 15H63V36H56V43L47 36H32V30 M14 15H37 M14 21H28'],
 ['visit','名胜打卡','На экскурсии','Ты посетил достопримечательность вместе с группой.','M4 43H64M15 43V25H53V43M24 43V30H44V43M3 21Q20 24 34 10Q48 24 65 21L58 25H10Z M13 12Q22 13 34 3Q46 13 55 12L50 15H18Z M20 31V38M48 31V38'],
 ['buy','独立购物','Первая покупка','Ты самостоятельно сделал покупку на китайском языке.','M15 14H53L58 43H10Z M24 18V11A10 10 0 0 1 44 11V18 M28 22L34 29 40 22M34 29V39M28 30H40M28 34H40']
]
function render(model){
 if(started)return
 started=true
 const {name,daily,medals}=model   // название сезона в паспорте не показываем (решение 2027-01-01)
 face=model.face
 const stamps=daily?daily.stamps.slice().sort((a,b)=>a.day.localeCompare(b.day)):[]
 const book=page(0)
 add(book,'div','ZHIDAO  PROTOCOL','top')
 book.append(seal())
 const title=add(book,'div');add(title,'div','旅行护照','zh');add(title,'h1','ПАСПОРТ');add(title,'div','ПУТЕШЕСТВЕННИКА','sub')
 const bottom=add(book,'div');add(bottom,'div','◆   知道   ◆','edition')
 book.onclick=()=>go(1)
 const profile=page(1,'Путешественник','旅行者')
 const id=add(profile,'div',null,'identity')
 portrait=add(id,'button',null,'photo');portrait.append($('avatar').content.cloneNode(true));add(portrait,'span','Сменить фото');portrait.onclick=selectPhoto;showPhoto()
 const fields=add(id,'div')
 add(fields,'span','Имя · 姓名','key');add(fields,'strong',name)
 const stats=add(profile,'div',null,'stats')
 for(const [key,val] of [['Дней с печатью',daily?stamps.length:'—'],['Медалей',medals?medals.earned:'—'],['Рекорд, дней',daily?daily.best:'—']]){
  const col=add(stats,'div');add(col,'b',val);add(col,'small',key)
 }
 add(profile,'p','Рекорд — сколько дней подряд ты получал печати.')
 add(profile,'p','Выполни три задания за день, чтобы получить новую печать.','no-print')
 add(profile,'button','Печати за уроки  →','ink no-print').onclick=()=>go(sections[2])
 foot(profile,'一路顺风')
 for(let i=0;i<Math.max(1,stamps.length);i+=6){
  const list=page(2,'Печати','每日中文')
  add(list,'p',!daily?'Печати сейчас недоступны. Открой паспорт позже.':stamps.length?'За каждый день с тремя выполненными заданиями по китайскому.':'Заверши три задания в разделе «Китайский на сегодня». Здесь появится твоя первая печать.')
  const grid=add(list,'div',null,'stamps')
  for(const stamp of stamps.slice(i,i+6)){
   const t=add(grid,'button',null,'stamp'),date=stamp.day.split('-').reverse().join('.')
   add(t,'strong',stamp.symbol);add(t,'span',stamp.theme);add(t,'time',date)
   t.onclick=()=>sheet(stamp.symbol+' · '+stamp.theme,date+' · Выполнены все три задания дня по китайскому языку.')
  }
  foot(list,'学有所成')
 }
 const trip=page(3,'События','旅途印记')
 const note=add(trip,'p'),tiles=add(trip,'div',null,'stamps trip')
 function drawTrips(){
  tiles.textContent=''
  const dates=model.events
  note.textContent=dates?'Печати вожатого · '+trips.filter(([k])=>dates[k]).length+' из 4. Нажми на печать, чтобы узнать подробности.':'События временно недоступны.'
  if(!dates)return
  for(const [key,zh,ru,desc,lines] of trips){
   const date=dates[key]?.split('-').reverse().join('.')
   const t=add(tiles,'button',null,'stamp'+(date?'':' empty'))
   t.innerHTML='<svg viewBox="0 0 68 46" width="54" height="38" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="'+lines+'"/></svg>'
   add(t,'strong',zh);add(t,'span',ru);add(t,'time',date||'Не получена')
   t.onclick=()=>sheet(ru+' · '+zh,(date?date+' · ':'')+desc+(date?'':' После события попроси вожатого поставить печать.'))
  }
 }
 drawTrips()
 foot(trip,'一路精彩')
 const items=medals?medals.items:[]
 for(let i=0;i<Math.max(1,items.length);i+=12){
  const n=page(4,'Медали','勋章')
  add(n,'p',medals?'Получено '+medals.earned+' из '+medals.total:'Медали сейчас недоступны. Открой паспорт позже.')
  const grid=add(n,'div',null,'medals')
  for(const m of items.slice(i,i+12)){
   const hidden=m.secret&&!m.earned,title=hidden?'Секретная медаль':m.title
   const tile=add(grid,'button',null,!m.earned?'locked':m.secret?'secret':'earned')
   add(tile,'b',hidden?'?':m.symbol);add(tile,'span',title)
   tile.setAttribute('aria-label',title+(m.earned?', получена':', пока закрыта'))
   tile.onclick=()=>sheet(title,hidden?'Условие откроется вместе с медалью.':m.hint+' · '+(m.earned?'Получена':m.progress+' из '+m.goal))
  }
  foot(n,'再接再厉')
 }
 names.forEach((x,i)=>{const tab=add(document.querySelector('nav'),'button',x);tab.onclick=()=>go(sections[i]);tabs.push(tab)})
 go(0)

}
$('prev').onclick=()=>go(active-1);$('next').onclick=()=>go(active+1)
$('print').onclick=()=>sheet('Паспорт в PDF','В окне печати выбери «Сохранить в PDF». В копию войдут все страницы и выбранное фото. Убедись, что их можно показывать другим.',box=>{
 add(box,'button','Открыть печать').onclick=()=>{closeSheet();window.print()}
})
let touch=null
$('pages').addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
$('pages').addEventListener('touchend',e=>{
 if(!touch)return
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
 touch=null
 if(Math.abs(dx)>54&&Math.abs(dx)>1.6*Math.abs(dy)){if(e.cancelable)e.preventDefault();go(active+(dx<0?1:-1))}
},{passive:false})
document.addEventListener('keydown',e=>{if(document.body.classList.contains('dressing'))return;
 if(!$('scrim').hidden){if(e.key==='Escape')closeSheet();return}
 if(e.key==='ArrowLeft')go(active-1)
 if(e.key==='ArrowRight')go(active+1)
 if(e.key==='Escape'&&!$('exit').hidden)$('exit').click()
})

$('exit').hidden=false
$('exit').onclick=()=>window.frameElement?.closest('dialog')?.close()
