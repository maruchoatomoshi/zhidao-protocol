'use strict'
window.Street19=(()=>{
 const by=id=>document.getElementById(id)
 const types={
  original:['ZHIDAO','Автомат дня','Рамки, обои, звуки и купоны','今日限定'],
  digital:['Digital Paradise','Цифровой рай','Темы, заставки и эффекты','数码天堂'],
  happy:['Happy Mart','Мини-маркет','Подарки и расходники','快乐便利店'],
  memory:['Hainan Memories','Сувениры Хайнаня','Выбери свою капсулу','海南记忆'],
  zero:['ZERO','Терминал №0','Архивные материалы','零号终端']
 }
 const marks={classic:'▦',aqua:'◉',sakura:'✿',spark:'ϟ',reef:'鱼',crt:'▥',boot:'▶',vaccine:'✚',wrap:'礼',firework:'✷',post:'✉',paint:'◒',melt:'♻',broken:'⚠',redboot:'▶',redbot:'●',retro:'▦',glitch:'≋',album:'▣',ring:'◯'}
 const shapes={
  coconut:'<path fill="#5a9637" d="M17 52Q18 24 52 24Q86 25 85 62L72 86H31L16 68Z"/><path fill="#bbd950" d="M30 38L56 42L70 78L38 83L22 65Z"/><ellipse cx="50" cy="34" rx="27" ry="10" fill="#fff8ce"/><ellipse cx="50" cy="34" rx="13" ry="5" fill="#b28243"/><path d="M53 35L66 9H86" stroke="#ed454b" fill="none" stroke-width="5"/>',
  ticket:'<g transform="rotate(-18 50 50)"><rect x="4" y="23" width="92" height="54" rx="7" fill="#fdf1ce"/><path fill="#18b7dc" d="M5 25H96V39H5Z"/><path d="M72 24V77" stroke="#333" stroke-dasharray="3"/><text x="10" y="63" font-size="20" fill="#123f66">SYX ✈</text><path stroke="#293f50" stroke-width="13" stroke-dasharray="1 2 3 1" d="M83 46V71"/></g>',
  guanyin:'<circle cx="50" cy="27" r="22" fill="none" stroke="#ffda76" stroke-width="4"/><path fill="#fef5db" d="M15 88L28 69L23 52L34 34L42 32Q31 22 50 7Q69 23 58 32L67 36L77 55L69 74L86 88Z"/><path fill="none" stroke="#d9ac58" stroke-width="3" d="M35 37L57 60L68 43M38 83L44 51M31 88H74"/><path fill="#e79a98" d="M9 82L34 87L50 78L66 87L91 82L76 95H24Z"/>',
  coin:'<circle cx="50" cy="50" r="42" fill="#d89222" stroke="#fff39f" stroke-width="6"/><circle cx="50" cy="50" r="34" fill="none" stroke="#ffce56" stroke-width="3"/><rect x="39" y="39" width="22" height="22" fill="#402814" stroke="#fff4a2" stroke-width="4"/><path fill="#ffeb85" d="M50 17L57 27L50 33L43 27ZM50 68L57 75L50 84L43 75ZM17 50L26 43L33 50L26 57ZM67 50L74 43L83 50L74 57Z"/>',
  sand:'<path fill="#ac6d37" d="M36 7H64V25H36Z"/><path fill="#8ce1ef" fill-opacity=".75" stroke="#c7ffff" stroke-width="4" d="M34 19H66V34Q83 41 82 55V88H18V55Q17 41 34 34Z"/><path fill="#ffda80" d="M21 65Q41 47 79 60V86H21Z"/><path stroke="white" stroke-width="5" d="M29 49V78"/><path fill="#ef765d" d="M51 54L56 63L66 63L58 70L61 81L51 75L42 81L45 70L36 63L47 63Z"/>',
  dragon:'<path d="M84 72Q11 107 22 54Q29 26 55 54T79 32L57 19" stroke="#2dd598" stroke-width="16" fill="none"/><path fill="#81f4b9" d="M84 5L72 38L42 37L34 25L50 18L43 5L63 17Z"/><circle cx="57" cy="24" r="4" fill="#ffe04c"/><path d="M25 77L31 91L36 81L50 96L55 79L67 88L88 68Z" fill="#009876"/>',
  pearl:'<path fill="#ffb9bc" stroke="#ffedf3" stroke-width="3" d="M30 79Q-9 32 14 26Q17 13 32 19Q47 2 57 17Q78 10 82 27Q109 36 69 79Z"/><path d="M19 28L48 74L35 21M62 20L51 76L80 29" fill="none" stroke="#f081a0" stroke-width="4"/><ellipse fill="#ea9aa9" cx="50" cy="78" rx="39" ry="12"/><circle fill="#d8e8ff" cx="50" cy="61" r="20"/><circle fill="#fff" cx="44" cy="54" r="10"/>'
 }
 const art=c=>shapes[c]?'<svg viewBox="0 0 100 100" aria-hidden="true">'+shapes[c]+'</svg>':'<i aria-hidden="true">'+(marks[c]||'★')+'</i>'
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const button=(id,label,cl='')=>'<button type="button" class="'+cl+'" data-vend="'+id+'">'+label+'</button>'
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 function machine(m){
  const [brand,,,zh]=types[m]
  const rows=m==='digital'?2:3
  const display=m==='zero'?'<div class="vtCRT"><b>Ø</b><small>SIGNAL 00</small></div><div class="vtKeys"></div>':
    m==='memory'?'<div class="vtGlobe">'+seq(20,()=>'<i></i>')+'</div><div class="vtDial"></div>':
    '<div class="vtGlass">'+seq(rows,r=>'<div>'+seq(m==='digital'?3:5,i=>'<i><b>'+(['✿','★','✚','◉','知','✷','乐'][(r*3+i)%7])+'</b></i>')+'</div>')+'</div>'
  return '<div class="vtBox '+m+'"><div class="vtSign"><strong>'+brand+'</strong><small>'+zh+'</small></div>'+display+'<div class="vtPay"><span>★</span><i></i><b></b></div><div class="vtSlot"></div><div class="vtGrill"></div></div>'
 }
 let root,api,state,clock,original,legacyData,release,index=0,list=[],page='street',selected,from='street',busy=false,pending=null,version=0,prices=[]
 const product=c=>state.items.find(i=>i.code===c)
 const mine=()=>state.items.filter(i=>state.owned[i.code])
 const current=()=>list[index]
 const effects=['theme','weather','trail','screen','boot','bot','name','frame']
 function clearView(){
  release?.();release=null
  window.StreetGoods19?.closeStudio()
 }
 function reset(){
  clearView();version++;state=null;pending=null;busy=false
  const dev=by('device')
  for(const k of effects)delete dev.dataset['vt'+k]
  by('shelf19').hidden=true
  by('vtParticles')?.remove()
 }
 function apply(first=false){
  const dev=by('device')
  for(const k of effects)dev.dataset['vt'+k]=Object.values(state.owned).find(i=>i.worn===k)?.code||''
  const weather=dev.dataset.vtweather
  by('vtParticles')?.remove()
  if(weather||dev.dataset.vtbot){
   const fx=document.createElement('div');fx.id='vtParticles';fx.setAttribute('aria-hidden','true')
   fx.innerHTML=(weather?seq(weather==='reef'?5:12,()=>'<i></i>'):'')+(dev.dataset.vtbot?'<img alt="" src="../assets/zero/xiaozhi/calm.webp">':'')
   by('desk').append(fx)
  }
  if(first&&dev.dataset.vtboot){
   const splash=document.createElement('div');splash.className='vtSplash'
   splash.textContent=dev.dataset.vtboot==='boot'?'▶ ZHIDAO OS 1.9':'Ø ZERO  /  SIGNAL 00'
   dev.append(splash);setTimeout(()=>splash.remove(),1900)
  }
  by('shelf19').hidden=false
 }
 document.addEventListener('pointerdown',e=>{
  const d=by('device')
  if(!d?.dataset.vttrail||!d.contains(e.target)||d.classList.contains('still19')||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const el=document.createElement('i');el.className='vtSpark';el.textContent='✧'
  document.body.append(el)
  const pos='translate('+Math.round(e.clientX-16)+'px,'+Math.round(e.clientY-16)+'px)'
  el.animate([{transform:pos+' scale(.6)'},{transform:pos+' scale(2)',opacity:0}],350).finished.then(()=>el.remove())
 })
 async function restore(a){
  reset()
  if(!a.sid())return
  // Открытая улица показывает товары прежнего сезона: собираем её заново.
  if(root?.isConnected&&root.offsetParent)return open(root.parentElement,api,clock,false,original)
  root?.remove()
  const v=version
  try{const s=await a.street();if(version===v){state=s;apply(true)}}catch{}
 }
 function light(){
  if(!root?.isConnected||!state)return
  const h=clock()/60,prev=root.dataset.light
  root.dataset.light=state.mode==='blackout'?'blackout':h<5.6||h>=19.34?'night':h<9?'morning':h<17?'day':'sunset'
  if(prev!==root.dataset.light)release?.light?.()
 }
 setInterval(light,30000)
 function cabinetView(mount,id,drop){
  const config={id,drop,light:root.dataset.light,items:id==='original'?prices:state.items.filter(i=>i.machine===id&&i.enabled)}
  if(page==='shop'&&!drop)config.pick=code=>{selected=code;from='shop';go('detail')}
  window.StreetModel19?.(mount,config,dispose=>{
   if(!mount.isConnected)return dispose()
   if(drop)mount.closest('dialog').addEventListener('close',dispose,{once:true})
   else release=dispose
  })
 }
 let fallback=false
 function counter(){
  const id=current(),frame=document.createElement('iframe')
  frame.className='vtCounter';frame.title=types[id][0]
  root.innerHTML='<div class="vtSky"></div><div class="vtError" role="status"></div>'
  root.prepend(frame)
  const items=state.items.filter(i=>i.machine===id&&i.enabled)
  release=window.StreetCounter19(frame,{
   id,items,state,selected,name:types[id][1],names:types,art,look,go,
   light:()=>root.dataset.light,busy:()=>busy,media:()=>classic(true),
   fallback(){fallback=true;draw()},
   use(i){
    selected=i.code;from='shop'
    if(effects.includes(i.slot))check(false)
    else go('detail')
   },
   async buy(i){
    selected=i.code
    const body={code:i.code,price:i.price,day:state.shop_day},id=JSON.stringify(body)
    if(pending?.id!==id)pending={id,key:'street-'+crypto.randomUUID(),body,buy:true}
    return commit(true)
   }
  })
 }
 function draw(){
  release?.();release=null
  root.dataset.view=page
  if(by('home'))by('home').textContent=page==='street'||page==='shop'?'‹ Домой':'‹ Назад'
  light()
  const m=current()
  if(page==='shop'&&!fallback&&window.StreetCounter19)return counter()
  const header='<div class="vtNav">'+button('street','Автомат')+button('shelf','Полка',page==='shelf'?'on':'')+button('mail','Почта'+(state.mail.length?' · '+state.mail.length:''),page==='mail'?'on':'')+'<b>'+state.stars+' ★</b></div>'
  let html=''
  if(page==='street'){
   const [,name,info]=types[m]
   html='<div class="vtSky" data-pos="'+index+'"></div><section class="vtStage">'+button('open',machine(m),'vtCab')+
    (list.length>1?button('prev','‹','vtArrow')+button('next','›','vtArrow right'):'')+'</section><section class="vtBase"><div class="vtDots">'+list.map((k,i)=>button('jump-'+i,'<span>'+types[k][1]+'</span>',i===index?'on':'')).join('')+'</div><h2>'+name+'</h2><p>'+info+'</p>'+button('open',m==='original'?'К автомату':'Открыть витрину','vtGold')+'</section>'
  }else{
   if(page==='legacy'){
    const media=legacyData.media
    const goods=legacyData.vitrine.filter(i=>!media||['sounds','wallpaper'].includes(i.slot))
    html='<h2>'+(media?'Обои и звуки':'Автомат дня')+'</h2>'
    if(!goods.length)html+='<p>Сегодня витрина пуста.</p>'
    html+=goods.map(i=>{
     const have=i.owned&&i.kind==='cosmetic',worn=legacyData.equipped[i.slot]===i.code
     const label=worn?'Применено':have?'Применить':i.remaining?'Купить за '+i.price+' ★':'Раскуплено'
     return '<article><strong>'+esc(i.name_ru)+'</strong><p>'+esc(i.note_ru)+'</p>'+
       (worn||(!have&&!i.remaining)?label:button('legacy:'+i.code,label,'vtGold'))+'</article>'
    }).join('')
   }else if(page==='shop'||page==='shelf'){
    const items=page==='shop'?state.items.filter(p=>p.machine===m&&p.enabled):mine()
    html='<h2>'+(page==='shop'?types[m][0]:'Моя полка')+'</h2>'
    if(page==='shop')html+='<div class="vtViewer"></div>'+button('zoom','Приблизить товары','vtZoom')+'<p class="vtHint">Поверни автомат или нажми на товар</p>'
    if(page==='shop'&&m==='digital')html+=button('media','Обои и звуки')
    if(!items.length)html+='<p>Здесь появятся покупки из новых автоматов.</p>'+button('street','К автоматам')
    for(const key of ['memory','digital','happy','zero']){
     const group=items.filter(i=>i.machine===key)
     if(!group.length)continue
     if(page==='shelf')html+='<h3>'+types[key][1]+'</h3>'
     html+='<div class="'+(page==='shelf'?'vtRack':'vtGrid')+'">'+group.map(i=>{
      const item=state.owned[i.code]
      return button('pick-'+i.code,'<div class="vtArt '+key+' '+(item?.tint||'')+'" data-art="'+i.code+'">'+art(i.code)+'</div><strong>'+esc(i.name_ru)+'</strong><small>'+(item?.worn?'Включено':item&&i.kind!=='supply'?'На полке':page==='shelf'?'В запасе · '+item.qty:i.remaining?i.price+' ★ · осталось '+i.remaining:'Раскуплено')+'</small>')
     }).join('')+'</div>'
    }
   }else if(page==='mail'){
    html='<h2>Почта улицы</h2>'+(state.mail.map(l=>'<article><h3>'+({wrap:'Подарок',post:'Открытка',firework:'Фейерверк'})[l.code]+'</h3><p>'+(l.gift?'На полке · '+esc(product(l.gift)?.name_ru||'Сувенир'):l.code==='post'?'Пусть сегодня тебе повезёт!':'Тебе прислали салют!')+'</p>'+button('read-'+l.id,l.code==='firework'?'Запустить':'Прочитано')+'</article>').join('')||'<article><h3>Писем пока нет</h3><p>В мини-маркете можно отправить открытку или сувенир.</p></article>')
   }else html=detail()
   html='<section class="vtScroll">'+html+'</section>'
  }
  root.innerHTML=header+html+'<div class="vtError" role="status"></div>'
  if(page==='street')cabinetView(root.querySelector('.vtCab'),m)
  if(page==='shop')cabinetView(root.querySelector('.vtViewer'),m)
  if(page==='detail'){
   const mount=root.querySelector('.vtArt')
   window.StreetModel19?.(mount,{item:selected,...look(selected)},dispose=>{if(mount.isConnected)release=dispose;else dispose()})
  }else pictures()
  root.querySelectorAll('.vtArrow').forEach(b=>b.setAttribute('aria-label',b.classList.contains('right')?'Следующий автомат':'Предыдущий автомат'))
 }
 // Подставка есть только у сувениров; её цвет меняет перекраска.
 const look=c=>({stand:product(c)?.machine==='memory',tint:state.owned[c]?.tint||''})
 function pictures(){
  root.querySelectorAll('[data-art]').forEach(mount=>{
   const code=mount.dataset.art
   window.StreetGoods19?.thumb(code,look(code)).then(shot=>{if(shot&&mount.isConnected){mount.replaceChildren(shot);mount.classList.add('shot')}}).catch(()=>{})
  })
 }
 function detail(){
  const i=product(selected),c=i.code,item=state.owned[c]
  let s=button('return','‹ Назад','vtReturn')+'<article class="vtDetail"><div class="vtArt '+i.machine+' '+(item?.tint||'')+'">'+art(c)+'</div><h2>'+esc(i.name_ru)+'</h2><p>'+esc(i.note_ru)+'</p>'
  if(i.slot==='shelf')s+=button('rotate','↻ Повернуть')
  if(i.enabled&&(!item||i.kind==='supply'))s+=i.remaining&&state.stars>=i.price?button('buy','Купить за '+i.price+' ★','vtGold'):'<p>'+(i.remaining?'Не хватает '+(i.price-state.stars)+' ★':'На сегодня распродано')+'</p>'
  if(item){
   if(i.kind==='supply')s+='<p>В запасе · '+item.qty+'</p>'
   if(i.slot==='album')s+='<div class="vtGrid">'+['architect-happy','asya-smile','mu-calm','tianhao-smile'].map(a=>'<img src="../assets/zero/portraits/'+a+'.webp" alt="'+a.split('-')[0]+'">').join('')+'</div>'
   else if(effects.includes(i.slot))s+=button('wear',item.worn?'Выключить':'Применить','vtGold')
   else if(i.kind==='supply'&&c!=='vaccine'){
    const social=['wrap','firework','post'].includes(c)
    const other=['wrap','paint','melt'].includes(c)
    const candidates=mine().filter(p=>p.machine===(c==='melt'?'digital':'memory'))
    if(social&&!state.people.length)return s+'<p>Пока нет других участников.</p></article>'
    if(other&&!candidates.length)return s+'<p>Сначала купи '+(c==='melt'?'цифровое оформление':'сувенир')+'.</p></article>'
    if(social)s+='<label>Кому<select name="recipient">'+state.people.map(p=>'<option value="'+p.id+'">'+esc(p.display_name)+'</option>').join('')+'</select></label>'
    if(other)s+='<label>Предмет<select name="item">'+candidates.map(p=>'<option value="'+p.code+'">'+esc(p.name_ru)+'</option>').join('')+'</select></label>'
    if(c==='paint')s+='<label>Цвет<select name="tint"><option value="pink">Розовый</option><option value="lime">Зелёный</option><option value="gold">Золотой</option></select></label>'
    s+=button('use',social?'Отправить':c==='melt'?'Разобрать':'Перекрасить')
   }
  }
  return s+'</article>'
 }
 function message(t){
  const bar=root.querySelector('.vtError');bar.textContent=t
  if(t==='Готово')setTimeout(()=>{if(bar.textContent===t)bar.textContent=''},1600)
 }
 async function classic(media=false){
  if(busy)return
  busy=true
  const v=version
  try{
   const data=await api.state()
   if(v===version){legacyData={...data,media};state.stars=data.stars;go('legacy')}
  }catch{if(v===version)message('Нет связи. Попробуй ещё раз.')}
  finally{if(v===version)busy=false}
 }
 function legacyCheck(code){
  const item=legacyData.vitrine.find(i=>i.code===code)
  if(!item)return
  const buy=!(item.owned&&item.kind==='cosmetic')
  const body={code,price:item.price,day:legacyData.shop_day,slot:item.slot}
  const id=JSON.stringify(body)
  if(pending?.id!==id)pending={id,key:'street-'+crypto.randomUUID(),body,buy,legacy:true}
  if(buy)popup('Купить «'+item.name_ru+'» за '+item.price+' ★?','commit','Подтвердить')
  else commit()
 }
 function popup(text,action,label,extra=''){
  const d=document.createElement('dialog')
  d.className='vtPopup'
  d.innerHTML=(action==='commit'?'<b class="vtSlip">ZHIDAO　·　Подтверждение</b>':'')+extra+'<p>'+esc(text)+'</p>'+button(action,label,'vtGold')+(action==='commit'?button('cancel','Отмена'):'')
  root.append(d);d.addEventListener('close',()=>d.remove());d.showModal();pictures()
 }
 function check(buy){
  const p=product(selected),item=state.owned[selected]
  const fields=Object.fromEntries([...root.querySelectorAll('select')].map(s=>[s.name,s.name==='recipient'?Number(s.value):s.value]))
  const body=buy?{code:selected,price:p.price,day:state.shop_day}:{code:selected,wear:!item?.worn,...fields}
  const names=[...root.querySelectorAll('select')].map(s=>s.selectedOptions[0].textContent)
  const descr=buy?'Купить «'+p.name_ru+'» за '+p.price+' ★?':p.name_ru+' · '+names.join(' · ')+(selected==='melt'?' — удалить оформление и получить две перекраски?':selected==='wrap'?' — передать сувенир с полки?':' — использовать?')
  const id=JSON.stringify(body)
  if(pending?.id!==id)pending={id,key:'street-'+crypto.randomUUID(),body,buy}
  if(!buy&&effects.includes(p.slot))commit()
  else popup(descr,'commit',buy?({memory:'Повернуть ручку',happy:'Нажать кнопку',digital:'Получить диск',zero:'Сканировать пропуск'})[p.machine]:'Подтвердить',buy?'<div class="vtConfirm '+p.machine+'" data-art="'+p.code+'">'+art(p.code)+'</div>':'')
 }
 async function commit(inPlace=false){
  if(busy)return
  const v=version,req=pending
  busy=true
  root.querySelector('dialog')?.close()
  root.setAttribute('aria-busy','true')
  const {code,price,day}=req.body
  let done=false
  try{
   if(req.buy)await api.buy(code,day,price,req.key)
   else if(req.legacy)await api.equip(req.body.slot,code)
   else await api.streetUse(req.body,req.key)
   done=true
   if(req.legacy){
    await window.shopLive.sync()
    const result=await api.state()
    if(v!==version)return
    legacyData={...result,media:legacyData.media}
   }
   const s=await api.street()
   if(v!==version)return
   state=s;pending=null;api.setStars(s.stars);apply()
   if(inPlace){
    message('')
    if(!s.items.some(i=>i.code===code&&i.enabled)){go('street');return}
    return s
   }
   draw()
   if(req.legacy)message('Готово')
   else if(req.buy){
    window.Sound19?.play('buy')
    const p=product(code)
    popup(p.name_ru+' · на полке','cancel','Забрать','<div class="vtViewer vtGive"></div><div class="vtDrop '+p.machine+'"><div>'+art(code)+'</div></div>')
    cabinetView(root.querySelector('dialog[open] .vtViewer'),p.machine,code)
   }else if(req.salute)popup('Салют для тебя!','cancel','Спасибо','<div class="vtFire">✷</div>')
   else message('Готово')
  }catch(e){
   if(v!==version)return
   window.Sound19?.play(done?'warning':'error')
   if(e.status&&e.status<500&&!done)pending=null
   if(done&&inPlace){pending=null;go('street')}
   message(done?'Изменения сохранены. Обнови витрину.':typeof e.detail==='string'?e.detail:'Нет связи. Повтори запрос.')
   root.querySelector('.vtError').append(button('reload','Обновить'))
  }finally{if(v===version){busy=false;root.removeAttribute('aria-busy')}}
 }
 // Магазин показывает один автомат; соседние листаются стрелками в заголовке. Отдельной «улицы» нет:
 // всё, что раньше вело на неё, открывает текущий автомат.
 function go(where){if(where==='street')return show();page=where;draw()}
 function step(i){index=(i+list.length)%list.length;show()}
 function show(){
  clearView();selected=null
  if(current()==='original'){
   page='street'
   const gl=document.createElement('canvas').getContext('webgl2')
   if(!gl)return classic()
   gl.getExtension('WEBGL_lose_context')?.loseContext()
   return original()
  }
  if(!root.isConnected){host.replaceChildren(root);entered?.()}
  page='shop';draw();bar()
 }
 // ‹ автомат › вместо слова «Магазин» в заголовке окна.
 function bar(){
  const title=by('title')
  if(!title||list.length<2)return
  const arrow=(d,sign,label)=>{
   const b=document.createElement('button');b.type='button';b.textContent=sign;b.setAttribute('aria-label',label)
   b.onclick=e=>{e.stopPropagation();if(!busy)step(index+d)}
   return b
  }
  const name=document.createElement('b');name.textContent=types[current()][0]
  const box=document.createElement('div');box.className='mach19'
  box.append(arrow(-1,'‹','Предыдущий автомат'),name,arrow(1,'›','Следующий автомат'))
  title.replaceChildren(box)
 }
 function back(){
  if(busy)return true
  if(root?.querySelector('dialog[open]')){root.querySelector('dialog').close();return true}
  if(release?.back?.())return true
  if(page==='street'||page==='shop'){clearView();return false}
  go(page==='detail'?from:'shop');return true
 }
 function click(e){
  const b=e.target.closest('[data-vend]')
  if(!b||busy)return
  const [action,id]=b.dataset.vend.split('-')
  if(action.startsWith('legacy:'))return legacyCheck(b.dataset.vend.slice(7))
  if(action==='media')return classic(true)
  if(action==='original'){clearView();return original()}
  if(action==='open'){
   if(current()!=='original'&&list.length){selected=null;return go('shop')}
   const gl=document.createElement('canvas').getContext('webgl2')
   if(!gl)return classic()
   gl.getExtension('WEBGL_lose_context')?.loseContext()
   clearView();return original()
  }
  if(action==='prev'||action==='next'||action==='jump')return step(action==='jump'?Number(id):index+(action==='next'?1:-1))
  if(action==='zoom'){
   if(!release?.zoom)return
   const near=b.getAttribute('aria-pressed')!=='true'
   release.zoom(near)
   b.setAttribute('aria-pressed',String(near))
   b.textContent=near?'Автомат целиком':'Приблизить товары'
   return
  }
  if(action==='pick'){selected=id;from=page;return go('detail')}
  if(action==='return')return go(from)
  if(action==='reload')return open(root.parentElement,api,clock,false,original)
  if(action==='cancel')return b.closest('dialog').close()
  if(action==='rotate'&&release)return release.turn()
  if(action==='rotate')return root.querySelector('.vtArt').animate([{transform:'perspective(450px) rotateY(0deg)'},{transform:'perspective(450px) rotateY(360deg)'}],(by('device').classList.contains('still19')||matchMedia('(prefers-reduced-motion: reduce)').matches)?0:1400)
  if(action==='commit')return commit()
  if(action==='read'){
   pending={key:'street-'+crypto.randomUUID(),body:{code:'read',letter:Number(id)},salute:state.mail.find(l=>l.id===Number(id)).code==='firework'}
   return commit()
  }
  if(['buy','wear','use'].includes(action))return check(action==='buy')
  go(action)
 }
 let host,entered
 async function open(into,a,time,shelf,legacy,onEnter){
  host=into;entered=onEnter
  fallback=false;clearView();list=[];const v=++version
  api=a;clock=time;original=legacy;busy=false;page='street'
  root=document.createElement('div');root.id='vtStreet';root.textContent='Загружаем улицу…'
  host.replaceChildren(root);root.onclick=click
  try{
   // Цены «Автомата дня» нужны только для ценников на его корпусе: без них улица тоже открывается.
   const [s,today]=await Promise.all([a.street(),Promise.resolve(a.state?.()).catch(()=>null)])
   if(v!==version||!root.isConnected)return
   prices=(today?.vitrine||[]).slice(0,6).map(i=>({price:i.price}))
   state=s;apply();a.setStars(s.stars)
   list=Object.keys(types).filter(k=>s.mode==='blackout'?k==='zero':k!=='zero'||s.mode==='unlocked')
   index=0;shelf?go('shelf'):show()
  }catch(e){
   if(v===version)root.innerHTML='<article>Улица недоступна.'+button('reload','Повторить')+button('original','Автомат дня')+'</article>'
  }
 }
 return {open,back,restore,reset,bar,at:()=>current()}
})()
