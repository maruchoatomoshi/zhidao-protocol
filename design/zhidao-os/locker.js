// Hainan personal drive. Keep the two local game ledgers independent.
const firstStock=['wp_pixel_sea','fr_jade','snd_arcade','wp_bubbles','fr_gold','walk']
const capKey='zhidao.capsule.local.01'
let capsule
try{capsule=JSON.parse(localStorage.getItem(capKey))}catch{}
capsule??={scans:7,stars:0,guard:0,items:{},log:[]}
window.capsuleStore={
 getItem(){return JSON.stringify(capsule)},
 setItem(key,value){capsule=JSON.parse(value);syncCups();try{localStorage.setItem(capKey,value)}catch{}}
}
let implantArt
function chipArt(code){
 if(!implantArt){
  const src=atob(apps.cases)
  implantArt=Object.fromEntries([...src.matchAll(/(\w+):"(data:image\/webp;base64,[^"]+)"/g)].map(m=>[m[1],m[2]]))
 }
 return implantArt[code.slice(8).replace('red_dragon','honglong')]
}
const implants={qilin:'Цилинь 麒麟',caishen:'Цайшэнь 财神',guanxi:'Гуаньси 关系',panda:'Панда 熊猫',shaolin:'Шаолинь 少林',linguasoft:'Linguasoft 口才',red_dragon:'Красный Дракон 红龙',terracota:'Терракота 兵马俑'}
const entryNames={empty:'Пустая миска риса',small:'+30 ★',medium:'+60 ★',jackpot:'+100 ★',scan:'+1 сканирование',fate_guard:'Гарант судьбы',walk:'+30 минут свободы'}
const gems={chrome:'#d8f2ff',gold:'#ffb52d',jade:'#20ffc1',neon:'#ff34c9',pixel:'#a0ff32',aqua:'#18dfff'}
const folders={
 wallpaper:['Обои','壁纸','#11aaff'],frame:['Рамки','相框','#00b592'],sounds:['Звуки','声音','#a267ed'],
 coupons:['Купоны','优惠券','#ff8531'],chips:['Импланты','芯片','#397bf0'],discs:['Диски','光盘','#ff4e73']
}
let fileScroll15=0,dir='',selected='',via='',ownedOnly=false,fromFiles=false,purchaseCode='',pins=load('pinned15',[]),fileScroll=0,baseScroll=0,compactFiles=load('layout15',false)
const extras={bag:['Мои покупки','购买'],pins:['Избранное','收藏'],log:['Кейсы','记录']}
const fileIcons={
 back:ico.left,star:ico.star,
 home:glyph('<path d="M3 11 12 3l9 8v10h-7v-7h-4v7H3Z"/>'),
 cells:glyph('<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>'),
 lines:glyph('<path d="M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11"/>'),
 lock:glyph('<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
 check:glyph('<path d="m4 12 5 5 11-11"/>'),
 play:glyph('<path d="M6 4v16l14-8Z" fill="currentColor"/>')
}
function fileItems(k){
 if(k==='bag')return Object.entries(shop?.bag||{}).map(([id,qty])=>{let x=findFile(id);return x&&qty?{...x,qty}:null}).filter(Boolean)
 if(k==='pins')return pins.map(findFile).filter(Boolean)
 if(k==='discs')return shelf.map(g=>({id:'cd'+g.i,title:g.name,k,qty:1,g}))
 if(k==='chips')return Object.entries(implants).map(([id,title],i)=>({id:'implant_'+id,title,k,qty:capsule.items['implant_'+id]||0,legend:i>5}))
 if(k==='coupons')return [{id:'walk',title:'+30 минут свободы',k,qty:(shop?.bag?.walk||0)+(capsule.items.walk||0)}]
 let items=Object.values(catalog).filter(a=>a.slot===k&&a.price>0).map(a=>({k,id:a.code,title:a.name_ru.replace('Звуки ','').replace(/[«»]/g,''),qty:shop?.bag?.[a.code]||0,price:a.price,cn:a.note_ru}))
 if(k==='wallpaper')items.unshift(...baseNames.map((title,n)=>({id:'base'+n,k,title,qty:1,base:n})))
 return items
}
function findFile(id){for(let k of Object.keys(folders)){let a=fileItems(k).find(x=>x.id===id);if(a)return a}}
function equipped15(a){return a.base!=null?!equip().wallpaper&&a.base===cfg.base:equip()[a.k]===a.id}
function state15(a){return equipped15(a)?'Применено':a.k==='discs'?(a.g.play?'Демо':'Обзор'):a.k==='chips'?(a.qty?'В коллекции × '+a.qty:a.legend?'Легендарный':'Редкий'):a.k==='coupons'?'Получено × '+a.qty:a.base!=null?'Системные':a.qty?'Куплено':a.price+' ★'}
function art15(a){
 let k=a.k,id=a.id
 if(k==='wallpaper'){
  const base=a.base??(id==='wp_night_market'?1:2)
  return `<span class="wall15" style="background-image:url(${landscapes[base]})"><canvas data-wall="${id}" data-base="${base}" width="140" height="240"></canvas></span>`
 }
 if(k==='discs')return slip(a.g)
 if(k==='frame')return `<span class="frame15 ${id}" style="--gem:${gems[id.slice(3)]}">${badge()}</span>`
 if(k==='chips')return `<span class="chip15"><img src="${chipArt(id)}" alt=""></span>`
 if(k==='coupons')return '<span class="ticket15"><i>海南　体验券</i><b>+30</b><strong>МИНУТ</strong><u></u></span>'
 return `<span class="sound15 ${id}"><i>♫</i><span>${Array.from({length:16},(_,i)=>`<u style="--n:${i};height:${Math.floor(31+57*Math.abs(Math.sin((i+id.length)*1.343)))}%"></u>`).join('')}</span></span>`
}
function drawTiles(){
 if(page!=='files')return
 for(const el of document.querySelectorAll('canvas[data-wall]')){
  const key=el.dataset.wall
  el.height=Math.max(86,Math.round(140*el.clientHeight/Math.max(1,el.clientWidth)))
  paint(0,{el,key,base:+el.dataset.base})
 }
}
window.addEventListener('resize',drawTiles)
function folderIcon(k){
 const pics={wallpaper:'<i></i><i></i>',frame:art15({k:'frame',id:'fr_gold'}),chips:art15({k:'chips',id:'implant_qilin'}),sounds:'<i>♫</i><i>♪</i>',coupons:art15({k:'coupons'}),discs:'<i></i>'+slip(shelf[0])}
 return `<span class="pocket15 ${k}" style="--h:${folders[k][2]}"><span class="shadow15"></span><span class="rear15"></span><span class="insert15">${pics[k]}</span><span class="flap15"><span>${folders[k][1]}</span><b></b></span></span>`
}
function btn15(k,label,cl='',title=''){return `<button data-file="${k}" class="${cl}" ${title?'aria-label="'+title+'"':''}>${label}</button>`}
function nav15(){
 let label=dir?(folders[dir]||extras[dir])[0]:'Личный диск'
 return `<div class="nav15">${btn15(dir?'back':'exit',fileIcons.back,'','Назад')}${btn15('root',fileIcons.home,'','Мои вещи')}<b>${label}</b>${dir==='log'?'':btn15('layout',compactFiles?fileIcons.cells:fileIcons.lines,'','Сменить вид')}${btn15('pins',fileIcons.star,pins.length?'starred':'','Избранное')}</div>`
}
function overview15(){
 const all=Object.entries(folders),styles=['wallpaper','frame','sounds'].flatMap(fileItems),cnt=styles.filter(i=>i.qty).length
 const quick=pins.length?fileItems('pins').slice(0,4):[fileItems('wallpaper').find(equipped15),findFile('fr_jade'),findFile('snd_arcade'),findFile('cd3')].filter(Boolean)
 return `<button class="drive15" data-file="dir-bag" aria-label="Мои покупки"><div>${badge()}</div><section><b>Хайнань <span>海南</span></b><small>Оформление　${cnt} из ${styles.length}</small><i><u style="width:${100*cnt/styles.length}%"></u></i></section><span class="bag15"><img src="${icons.mart[1]}" alt="">Покупки ›</span></button>
 <div class="dirGrid15">${all.map(([k,[name,,color]])=>{
 const n=fileItems(k).filter(a=>a.qty).length
 const desc=k==='coupons'?fileItems(k)[0].qty+' шт.':k==='discs'?'10 изданий':n+' из '+fileItems(k).length
 return btn15('dir-'+k,folderIcon(k)+`<span class="lbl15"><b>${name}</b><small>${desc}</small></span>`)
 }).join('')}</div>
 <section class="quick15"><div><b>${pins.length?'Избранное':'Быстрый доступ'}</b>${btn15('log','История кейсов ›')}</div><div>${quick.map(a=>btn15('open-'+a.id,art15(a),'',a.title)).join('')}</div></section>`
}
function fileList(){
 if(dir==='log')return journal15()
 let all=fileItems(dir),filter=!['pins','discs','coupons','bag'].includes(dir),items=all.filter(a=>!filter||!ownedOnly||a.qty)
 return `<div class="body15">${filter?`<div class="switch15">${btn15('all','Все · '+all.length,!ownedOnly?'on':'')}${btn15('owned','Мои · '+all.filter(i=>i.qty).length,ownedOnly?'on':'')}</div>`:''}
 ${items.length?`<div class="items15">${items.map(a=>btn15('open-'+a.id,`<span class="thumb15">${art15(a)}${!a.qty?fileIcons.lock:equipped15(a)?fileIcons.check:''}</span><span class="lbl15"><b>${a.title}</b><small>${state15(a)}</small></span>`)).join('')}</div>`:`<div class="vacant15">${dir==='pins'?fileIcons.star:dir==='bag'?'<img src="'+icons.mart[1]+'" alt="">':folderIcon(dir)}<b>${dir==='pins'?'Здесь будет избранное':'Пока пусто'}</b>${dir==='pins'?'Открой предмет и нажми звезду, чтобы сохранить его здесь.':dir==='bag'?'Здесь будут покупки из автомата. Открыть витрину можно кнопкой «Магазин» внизу.':'Переключись на «Все», чтобы посмотреть доступные предметы.'}</div>`}</div>`
}
function journal15(){
 return `<div class="body15"><div class="fig15"><span>Сканы<b>${capsule.scans} / 7</b></span><span>Звёзды кейсов<b>${capsule.stars} ★</b></span><span>Гаранты<b>${capsule.guard}</b></span></div>
 <div class="log15">${capsule.log.length?capsule.log.map(({code,guarded},i)=>{
 let a=findFile(code),name=a?.title||entryNames[code]||'Сканирование'
 let label=`<small>${pad(i+1)}</small><span>${name}${guarded?' · Гарант':''}</span>`
 return a?btn15('open-'+a.id,label+ico.right):'<div>'+label+'</div>'
 }).join(''):'<div class="vacant15"><img src="'+icons.cases[1]+'" alt=""><b>Первый скан впереди</b>Здесь будут последние 40 открытий.</div>'}</div></div>`
}
function display15(a){
 let art=art15(a)
 if(a.k==='wallpaper')art=`<span class="mock15">${art}<i>${hh(Date.now())}</i>${['day','events','mart','files'].map((n,i)=>'<img src="'+icons[n][1]+'" class="p'+i+'" alt="">').join('')}<b>海南</b></span>`
 if(a.k==='frame')art=`<div class="badge15">${art}<b>Игрок 07</b><small>海南　/　04</small></div>`
 if(a.k==='discs')art='<span class="box15">'+art+'</span>'
 return art
}
function detail15(a){
 const k=a.k,on=equipped15(a),fav=pins.includes(a.id)
 let msg='',act='',text='',tag=state15(a)
 if(k==='discs'){
  msg=a.g.about;text='Рассмотреть коробку';act='inspect'
 }else if(k==='chips'){
  msg=(a.legend?'Легендарный':'Редкий')+' имплант. '+(a.qty?'Хранится в коллекции. Эффекты в демо отключены.':'Может выпасть при сканировании капсулы.')
  act='cases';text='Открыть кейсы'
 }else if(k==='coupons'){
  msg='Из магазина — '+(shop?.bag?.walk||0)+', из кейсов — '+(capsule.items.walk||0)+'. В поездке купон погашает вожатый. В демо списания нет.'
  act='mart';text='В магазин · 120 ★'
 }else{
  msg=a.base===3?'Освещение, погоду и цвет панелей можно менять в «Системе».':a.base!=null?'Стандартный фон рабочего стола.':a.cn.replace(/^.*?: /,'').replace(/^./,s=>s.toUpperCase())
  if(a.qty){act=on&&a.base!=null?'exit':'equip';text=on?(a.base!=null?'На рабочий стол':'Снять'):'Применить'}
  else{act='mart';text=(shop?.day||firstStock).includes(a.id)?'На витрину · '+a.price+' ★':'Открыть магазин';if(!(shop?.day||firstStock).includes(a.id))msg+=' Сегодня вне витрины.'}
 }
 return `<div class="detail15"><section class="show15 ${k}"><div class="turn15">${display15(a)}</div>${btn15('pin',fileIcons.star,fav?'pin15 starred':'pin15',fav?'Убрать из избранного':'Добавить в избранное')}
 ${peer15().length>1?btn15('prev',ico.left,'l15','Предыдущий предмет')+btn15('next',ico.right,'r15','Следующий предмет'):''}</section>
 <section class="info15"><small>${folders[k][0]}　/　${tag}</small><h2>${a.title}</h2><div>${msg}</div>
 <div class="act15">${k==='sounds'?btn15('listen',fileIcons.play,'','Прослушать'):on&&act!=='exit'?btn15('exit',fileIcons.home,'','На рабочий стол'):''}${btn15(act,text,'gold')}</div></section></div>`
}
function peer15(){
 if(dir==='log'||dir==='pins'&&!pins.includes(selected))return []
 return fileItems(dir).filter(a=>!ownedOnly||a.qty)
}
function foldersView(){
 let body=selected?detail15(findFile(selected)):dir?fileList():overview15()
 let foot=selected?'':`<div class="dock15">${btn15('mart','<img src="'+icons.mart[1]+'" alt=""> Магазин')}${btn15('cases','<img src="'+icons.cases[1]+'" alt=""> Кейсы')}</div>`
 return `<div id="vault" class="${compactFiles?'rows15':''}">${nav15()}<div id="workspace15">${body}</div>${foot}</div>`
}
function clearFolders(){fileScroll15=0;selected=dir=via='';fileScroll=baseScroll=0;ownedOnly=false}
function refresh15(y=0){
 $('content').innerHTML=foldersView();drawTiles()
 $('workspace15').scrollTop=y;bindSlides()
}
function folderBack(){
 if(selected){
  selected=''
  if(via==='quick'){let old=fileScroll;clearFolders();refresh15(old);return}
  refresh15(fileScroll)
 }else{let y=baseScroll;clearFolders();refresh15(y)}
}
function switch15(delta){
 let peers=peer15()
 if(peers.length<2)return
 selected=peers[(peers.findIndex(a=>a.id===selected)+delta+peers.length)%peers.length].id
 refresh15()
 if(!reduced.matches)q('.turn15').animate([{opacity:0,transform:'translateX('+delta*90+'px) rotateY('+delta*20+'deg)'},{opacity:1,transform:'none'}],{duration:260})
}
function bindSlides(){
 const stage=q('.show15')
 if(!stage)return
 let x
 stage.onpointerdown=e=>{if(e.isPrimary&&!e.target.closest('button')){x=e.clientX;stage.setPointerCapture(e.pointerId)}}
 stage.onpointerup=e=>{if(x==null)return;const dx=e.clientX-x;x=null;if(Math.abs(dx)>46)switch15(dx<0?1:-1)}
 stage.onpointercancel=()=>x=null
}
function filesClick(e){
 const b=e.target.closest('button[data-file]')
 if(!b||page!=='files')return false
 let k=b.dataset.file,a=selected&&findFile(selected),y=$('workspace15').scrollTop
 if(k!=='listen')tone()
 if(k==='exit'){hide();return true}
 if(k==='root'){clearFolders();refresh15()}
 else if(k==='back')folderBack()
 else if(k==='layout'){compactFiles=!compactFiles;save('layout15',compactFiles);refresh15()}
 else if(k==='pins'||k==='log'||k.startsWith('dir-')){
  if(!dir)baseScroll=y
  dir=k.replace('dir-','');ownedOnly=false;selected=via='';fileScroll=0;refresh15()
 }
 else if(k==='owned'||k==='all'){ownedOnly=k==='owned';refresh15()}
 else if(k.startsWith('open-')){
  selected=k.slice(5);fileScroll=y;via=dir?'list':'quick'
  if(!dir)dir=findFile(selected).k
  refresh15()
 }
 else if(k==='next'||k==='prev')switch15(k==='next'?1:-1)
 else if(k==='pin'){
  const on=pins.includes(a.id);pins=on?pins.filter(id=>id!==a.id):[a.id,...pins]
  save('pinned15',pins);refresh15();toast(on?'Убрано из избранного':'В избранном')
 }
 else if(k==='inspect'){picked=a.g.i;openPanel('events');showcase()}
 else if(k==='mart'||k==='cases'){
  fileScroll15=y;fromFiles=true;purchaseCode=k==='mart'&&a?a.id:'';launch(k)
 }
 else if(k==='listen'){
  if(!cfg.sound)toast('Звук выключен в «Системе»')
  else{tone(false,a.id);if(!reduced.matches)q('.sound15').animate([{scale:1},{scale:1.12},{scale:1}],{duration:480})}
 }
 else if(k==='equip'&&a.qty){
  if(a.base!=null){cfg.base=a.base;save('prefs',cfg);if(shop)delete shop.equipped.wallpaper}
  else if(shop&&shop.bag[a.id]){
   if(equipped15(a))delete shop.equipped[a.k]
   else shop.equipped[a.k]=a.id
  }
  if(shop)save('shop',shop)
  syncCups();update();refresh15();toast(equipped15(a)?'Применено · '+a.title:'Снято · '+a.title)
 }
 return true
}
document.addEventListener('keydown',e=>{
 if(page==='files'&&selected&&['ArrowLeft','ArrowRight'].includes(e.key))switch15(e.key==='ArrowLeft'?-1:1)
})
