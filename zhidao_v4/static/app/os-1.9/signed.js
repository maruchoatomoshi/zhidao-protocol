'use strict'
const $=id=>document.getElementById(id), q=s=>document.querySelector(s)
const apps={}, catalog={"walk": {"code": "walk", "kind": "coupon", "slot": null, "price": 120, "name_ru": "+30 минут свободы", "note_ru": "Гасит вожатый, когда вы отпрашиваетесь. Не больше одного в день."}, "fr_chrome": {"code": "fr_chrome", "kind": "cosmetic", "slot": "frame", "price": 20, "name_ru": "Хромированная рамка", "note_ru": "Рамка профиля: холодный металл."}, "fr_aqua": {"code": "fr_aqua", "kind": "cosmetic", "slot": "frame", "price": 30, "name_ru": "Аква-стекло", "note_ru": "Рамка профиля: голубое стекло с бликом."}, "fr_pixel": {"code": "fr_pixel", "kind": "cosmetic", "slot": "frame", "price": 30, "name_ru": "Пиксельная рамка", "note_ru": "Рамка профиля: ступенчатый край."}, "fr_neon": {"code": "fr_neon", "kind": "cosmetic", "slot": "frame", "price": 40, "name_ru": "Неон NetWatch", "note_ru": "Рамка профиля: пурпурное свечение."}, "fr_jade": {"code": "fr_jade", "kind": "cosmetic", "slot": "frame", "price": 50, "name_ru": "Нефрит", "note_ru": "Рамка профиля: зелёный камень 玉."}, "fr_gold": {"code": "fr_gold", "kind": "cosmetic", "slot": "frame", "price": 60, "name_ru": "Золото Цайшэня", "note_ru": "Рамка профиля: золото с красным шнуром."}, "fr_cup": {"code": "fr_cup", "kind": "award", "slot": "frame", "name_ru": "Кубок Дома", "note_ru": "Рамка Дома-победителя в Захвате кампуса. Не продаётся."}, "fr_agent": {"code": "fr_agent", "kind": "award", "slot": "frame", "name_ru": "Тайный агент", "note_ru": "Рамка лучшего агента смены в «Тайном агенте». Не продаётся."}, "fr_architect": {"code": "fr_architect", "kind": "award", "slot": "frame", "name_ru": "Послание Марка Альбертовича", "note_ru": "Рамка всех участников сезона, когда собрано сообщение Марка Альбертовича в скрытых файлах. Не продаётся."}, "snd_modem": {"code": "snd_modem", "kind": "cosmetic", "slot": "sounds", "price": 40, "name_ru": "Звуки «Модем»", "note_ru": "Писк и трель соединения на события приложения."}, "snd_arcade": {"code": "snd_arcade", "kind": "cosmetic", "slot": "sounds", "price": 40, "name_ru": "Звуки «Аркада»", "note_ru": "Восьмибитные сигналы на события приложения."}, "snd_crystal": {"code": "snd_crystal", "kind": "cosmetic", "slot": "sounds", "price": 50, "name_ru": "Звуки «Кристалл»", "note_ru": "Стеклянные колокольчики на события приложения."}, "wp_live_market": {"code": "wp_live_market", "kind": "cosmetic", "slot": "wallpaper", "price": 50, "name_ru": "Ночной квартал", "note_ru": "Обои: чайные, фонари и прохожие. Меняются вместе со временем суток."}, "wp_live_karst": {"code": "wp_live_karst", "kind": "cosmetic", "slot": "wallpaper", "price": 50, "name_ru": "Река Лицзян", "note_ru": "Обои: горы, мост и лодочник с бакланами. Ночью летят светлячки."}, "wp_live_city": {"code": "wp_live_city", "kind": "cosmetic", "slot": "wallpaper", "price": 50, "name_ru": "Огни залива", "note_ru": "Обои: небоскрёбы, поезд и колесо обозрения. Ночью салют."}, "wp_live_reef": {"code": "wp_live_reef", "kind": "cosmetic", "slot": "wallpaper", "price": 50, "name_ru": "Дворец дракона", "note_ru": "Обои: риф с черепахой и затонувшими воротами. Ночью всплывают медузы."}, "wp_live_beach": {"code": "wp_live_beach", "kind": "cosmetic", "slot": "wallpaper", "price": 50, "name_ru": "Пляж Саньи", "note_ru": "Обои: волны, пальмы и воздушный змей. Ночью костёр и маяк."}, "wp_live_terraces": {"code": "wp_live_terraces", "kind": "cosmetic", "slot": "wallpaper", "price": 50, "name_ru": "Рисовые террасы", "note_ru": "Обои: буйволы, утки и водяное колесо. Ночью плывут фонарики."}, "wp_live_rocket": {"code": "wp_live_rocket", "kind": "cosmetic", "slot": "wallpaper", "price": 50, "name_ru": "Космодром Вэньчан", "note_ru": "Обои: на Хайнане стартует ракета, а люди машут флажками."}, "wp_live_forest": {"code": "wp_live_forest", "kind": "cosmetic", "slot": "wallpaper", "price": 50, "name_ru": "Тропический лес", "note_ru": "Обои: водопад, подвесной мост и гиббоны. Ночью светятся грибы."}}
const icons={
 day:['Сегодня','icons19/schedule.webp'],events:['Ивенты','nav-events.png?v=efba7ffa6e'],cases:['Капсулы','nav-capsules.png?v=4f56986c69'],mart:['Магазин','icons19/shop.webp'],rating:['Рейтинг','icons19/rating.webp'],files:['Мои вещи','icons19/collection.webp'],
 profile:['Пропуск','icons19/person.webp'],inbox:['Входящие','icons19/bell.webp'],prefs:['Система','icons19/weather.webp'],windows:['Окна','icons19/windows.webp'],menu:['Программы','zhidao-dragon-logo-256.png'],info:['О системе','icons19/info.webp'],together:['Вместе','icons19/group.webp'],
 agent:['Тайный агент','icons19/spy.webp'],fault:['Сбой системы','icons19/shield.webp'],customs:['Таможня','icons19/archive.webp'],album:['Коллекция','icons19/collection.webp'],stock:['Инвентарь','icons19/shop.webp']
}
icons.royale=['Протокол 60','icons19/hourglass.webp']
const landscapes=['coast0.jpg','coast1.jpg','bg.jpg','coast0.jpg'], baseNames=['Закат','Ночь','День','Живая бухта']
let page='',minimized=[],game='',scene='',delay,timeout,context,fold=false,read=false,stamp='',quiet=false
const memory={},reduced=matchMedia('(prefers-reduced-motion:reduce)')
function load(k,f){try{return JSON.parse(localStorage.getItem('os-account19-'+k))??memory[k]??f}catch{return memory[k]??f}}
function save(k,v){memory[k]=v;try{localStorage.setItem('os-account19-'+k,JSON.stringify(v))}catch{}}
let cfg=load('prefs',{base:3,sound:true,move:true}), shop=load('shop',null)
const mix19=window.Sound19
if(mix19)cfg.sound=!mix19.muted()
window.addEventListener('sound19change',()=>{
 if(!mix19)return
 const enabled=!mix19.muted()
 if(cfg.sound!==enabled){cfg.sound=enabled;save('prefs',cfg)}
 stereo18.sync()
})
function play19(id){mix19?.play(id)}
const openingSounds19=new Set()
function reward19(r){
 const frame=$('inner').querySelector('iframe'),el=frame?.contentDocument?.getElementById('reveal')
 if(!el||!r.opening_id||openingSounds19.has(r.opening_id)||r.prize?.code==='empty')return
 openingSounds19.add(r.opening_id)
 if(game==='cases'&&frame.isConnected)play19('capsule')
 if(openingSounds19.size>100)openingSounds19.delete(openingSounds19.values().next().value)
 const observer=new MutationObserver(()=>{
  if(!el.hidden){stop();if(frame.isConnected&&game==='cases')play19(({gold:'common',purple:'rare',black:'legend'})[r.tier]||'reveal')}
 })
 function stop(){observer.disconnect();clearTimeout(timer)}
 const timer=setTimeout(stop,30000)
 observer.observe(el,{attributes:true,attributeFilter:['hidden']})
}
// Магазин. Без сезона — локальное демо. В сезоне автомат читает и пишет через API:
// витрина, цены, остатки и звёзды приходят с сервера, покупка идёт на сервер.
fetch('mart-src.txt').then(r=>r.ok?r.text():'').then(x=>{if(x)apps.mart=x.trim()}).catch(()=>{})
fetch('cases-src.txt').then(r=>r.ok?r.text():'').then(x=>{if(x)apps.cases=x.trim()}).catch(()=>{})
const SLOTS19=['wallpaper','frame','sounds']
const ART19={ // цвет банки, иероглиф, подпись — для вещей, которых нет в демо-автомате
 wp_live_market:['#ff6a3a','#5a0f2a','街','夜街','yè jiē · вечерняя улица'],wp_live_karst:['#8fe0a0','#0e4a52','江','漓江','Lí jiāng · река Ли'],wp_live_city:['#8ab8ff','#2a1a6a','湾','海湾','hǎiwān · залив'],wp_live_reef:['#22e2db','#123a7a','龙','龙宫','lóng gōng · дворец дракона'],wp_live_beach:['#ffd36a','#0e7a8a','海','海滩','hǎitān · пляж'],wp_live_terraces:['#c8e86a','#24561e','田','梯田','tītián · террасы'],wp_live_rocket:['#ff9a5a','#14326a','箭','火箭','huǒjiàn · ракета'],wp_live_forest:['#7af0a0','#0a4a2a','林','雨林','yǔlín · тропический лес'],
 fr_shell:['#ffd6e8','#d067a6','贝','贝壳','bèi · ракушка'],
 fr_fern:['#b0f779','#0c845c','蕨','蕨叶','jué · папоротник'],fr_sunset:['#ffac44','#eb41ef','霞','晚霞','xiá · закат'],
 fr_saturn:['#ccfaff','#416bff','环','土星环','huán · кольцо'],
 fr_lantern:['#ffcf52','#e01439','红','红灯','hóng · красный'],fr_sun:['#ffed88','#ff9116','阳','太阳','yáng · солнце'],
 snd_flute:['#bdf5c0','#1d7a5b','笛','竹笛','dí · флейта'],snd_xiaozhi:['#8ff5e6','#2b4f9a','智','小智','zhì · Сяочжи'],snd_chime:['#ffe27a','#d4531c','铃','风铃','líng · колокольчик'],snd_finale:['#ffe27a','#9b2d8e','终','终章','zhōng · финал']}
// Рисунки новых вещей: обои — на любом холсте (рабочий стол, примерка в автомате), рамки — поверх кольца, звуки — ноты.
const SND19={
 snd_xiaozhi:{open:[[660,.06,'triangle'],[990,.06,'triangle'],[1320,.12,'triangle']],rare:[[520,.06,'triangle'],[780,.06,'triangle'],[1040,.06,'triangle'],[1560,.06,'triangle'],[2080,.22,'sine']],buy:[[990,.05,'triangle'],[1480,.12,'sine']],win:[[880,.08,'triangle'],[1175,.08,'triangle'],[880,.06,'triangle'],[1760,.26,'sine']],join:[[780,.06,'triangle'],[1175,.1,'sine']],tick:[[1320,.03,'triangle']]},
 snd_flute:{open:[[587,.1,'sine'],[784,.18,'sine']],rare:[[659,.08,'sine'],[784,.08,'sine'],[988,.08,'sine'],[1319,.24,'triangle']],buy:[[880,.07,'sine'],[1175,.12,'sine']],win:[[784,.1,'triangle'],[988,.1,'triangle'],[1319,.24,'sine']],join:[[659,.06,'sine'],[880,.1,'sine']],tick:[[1175,.03,'sine']]},
 snd_chime:{open:[[1568,.1,'sine'],[2093,.1,'sine'],[2637,.2,'sine']],rare:[[1568,.06,'sine'],[2093,.06,'sine'],[2637,.06,'sine'],[3136,.06,'sine'],[3951,.3,'sine']],buy:[[3136,.05,'sine'],[2349,.14,'sine']],win:[[1568,.1,'sine'],[2349,.1,'sine'],[3136,.3,'sine']],join:[[2093,.06,'sine'],[2637,.1,'sine']],tick:[[3136,.03,'sine']]},
 snd_finale:{open:[[523,.08,'triangle'],[659,.08,'triangle'],[784,.08,'triangle'],[1047,.2,'triangle']],rare:[[523,.06,'square'],[659,.06,'square'],[784,.06,'square'],[1047,.06,'square'],[1319,.06,'square'],[1568,.3,'triangle']],buy:[[784,.06,'triangle'],[1047,.06,'triangle'],[1568,.14,'triangle']],win:[[523,.1,'triangle'],[784,.1,'triangle'],[1047,.1,'triangle'],[1568,.4,'triangle']],join:[[659,.06,'triangle'],[988,.1,'triangle']],tick:[[1319,.03,'triangle']]}}
// Живые обои (../live-walls.js): час и погода те же, что у «Живой бухты».
const wallDraws=new WeakMap()
const isLive=code=>Boolean(window.LiveWalls?.has(code))
function liveWall(canvas,code,t,refresh){
  let draw=wallDraws.get(canvas)
  if(!draw)wallDraws.set(canvas,draw=LiveWalls.make(canvas))
  draw(code.slice(8),minute17()/60,draft17?.weather??weather,t,refresh)
}
// Обои с часами и значками поверх: видно, что это фон экрана.
const shot19=document.createElement('canvas')
function phoneWall19(canvas,code,t){
  if(isLive(code))liveWall(canvas,code,t)
  const c=canvas.getContext('2d')
  c.fillStyle='#0007';c.fillRect(0,0,360,28)
  c.fillStyle='#fff';c.font='bold 16px Arial';c.textBaseline='middle';c.textAlign='left';c.fillText('12:00',14,15)
  ;[['玩','Игры','#ff7a45'],['盒','Капсулы','#7a6cff'],['榜','REP','#e0a100'],['店','Магазин','#1f9d63']].forEach(([mark,name,color],i)=>{
    const x=22+i*84
    c.fillStyle=color;c.beginPath();c.roundRect(x,540,64,64,16);c.fill()
    c.fillStyle='#fff';c.textAlign='center';c.font='30px SC, sans-serif';c.fillText(mark,x+32,573)
    c.font='bold 14px Arial';c.shadowColor='#000c';c.shadowBlur=4;c.fillText(name,x+32,621);c.shadowBlur=0
  })
}
// Украшения рамок: контекст уже в центре кольца, s — радиус.
function paintFrame19(c,code,s){
  const dot=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
  const ring=(n,fn)=>{for(let i=0;i<n;i++){const a=i/n*6.283;c.save();c.rotate(a);c.translate(0,-s*.925);fn(i);c.restore()}}
  if(code==='fr_shell')ring(14,()=>{c.fillStyle='#fff3f9';c.beginPath();c.arc(0,0,s*.07,Math.PI,0);c.fill();c.fillStyle='#e48bb8';c.fillRect(-s*.005,-s*.07,s*.01,s*.07)})
  else if(code==='fr_fern')ring(16,i=>{c.fillStyle=i%2?'#b0f779':'#2fb069';c.beginPath();c.ellipse(0,0,s*.026,s*.085,i%2?.5:-.5,0,7);c.fill()})
  else if(code==='fr_sunset')ring(20,i=>{c.fillStyle=i%2?'#ffd166':'#ff6fb5';c.fillRect(-s*.016,-s*.05,s*.032,s*.1)})
  else if(code==='fr_saturn'){c.strokeStyle='#e8fbff';c.lineWidth=s*.04;c.beginPath();c.ellipse(0,0,s*1.02,s*.28,-.4,0,7);c.stroke();dot(s*.9,-s*.28,s*.05,'#fff')}
  else if(code==='fr_lantern')ring(8,()=>{dot(0,s*.02,s*.075,'#e31c2c');c.fillStyle='#ffd24d';c.fillRect(-s*.035,-s*.07,s*.07,s*.025);c.fillRect(-s*.035,s*.09,s*.07,s*.025)})
  else if(code==='fr_legend_dragon')ring(18,i=>{c.fillStyle=i%2?'#ffd23f':'#ff3b24';c.beginPath();c.moveTo(-s*.06,s*.05);c.quadraticCurveTo(s*.02,-s*.07,i%2?0:s*.05,-s*.17);c.quadraticCurveTo(s*.05,-s*.03,s*.06,s*.05);c.fill()})
  else if(code==='fr_legend_terra')ring(20,i=>{c.fillStyle=i%2?'#e8924a':'#9c4a22';c.fillRect(-s*.075,-s*.055,s*.15,s*.11);c.fillStyle='#ffd9a0';c.fillRect(-s*.05,-s*.035,s*.1,s*.012)})
  else if(code==='fr_sun')ring(16,i=>{c.fillStyle=i%2?'#ffed88':'#ff9116';c.beginPath();c.moveTo(-s*.045,s*.05);c.lineTo(0,-s*.1);c.lineTo(s*.045,s*.05);c.fill()})
}

const hh19=iso=>iso.slice(8,10)+'.'+iso.slice(5,7)
const mk19=(doc,tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
const casesLive=(()=>{
  // Кейсы OS работают с сервером, только если ты участник активного сезона; иначе остаётся демо.
  let st=null
  const sid=()=>window.account19?.shop?.sid?.()||null
  const stars=n=>{window.account19?.shop?.setStars?.(n)}
  return {
    active:()=>Boolean(st&&sid()),
    async sync(){
      if(!sid()){st=null;document.body.classList.remove('live19');return}
      st=await window.account19.cases.state()
      document.body.classList.add('live19')
      stars(st.stars)
      window.account19.scansBadge(st.scans)
    },
    rules:()=>st.rules,
    initial(cap){
      const items={};let guard=0
      for(const it of st.inventory){
        if(it.item_code==='fate_guard')guard=it.quantity
        else items[it.item_code]=it.quantity
      }
      const log=st.history.items.slice(0,40).map(o=>({code:o.details.prize.code,guarded:Boolean(o.details.guard_used)}))
      return {scans:st.scans,stars:st.stars,guard,items,log}
    },
    async open(){
      const r=await window.account19.cases.open(st.rules_version)
      reward19(r);st.scans=r.scans;st.stars=r.stars
      stars(r.stars)
      window.account19.scansBadge(r.scans)
      // Подсказки после того, как капсула раскроется на экране.
      const chip=r.prize?.code?.startsWith('implant_')
      if(r.chip_bonus)setTimeout(()=>toast('Имплант не отпустил с пустыми руками: +'+r.chip_bonus+'★'),3500)
      if(r.legend)setTimeout(()=>toast('Легенда! Купон «+30 минут» уже в «Моих вещах»'),5000)
      else if(chip)setTimeout(()=>toast('Новый имплант. Вставить его можно в «Моих вещах»'),5000)
      chipsLive.sync().catch(()=>{})
      return r
    }
  }
})()
const OFF19='Автомат дня отключён: идёт BLACKOUT'
// Чипы: что вставлено, что даёт и сколько уже принесло. Всё решает сервер.
const chipsLive=(()=>{
  let st=null
  const sid=()=>window.account19?.shop?.sid?.()||null
  const live=()=>st&&st.season_id===sid()?st:null
  function keep(next){
    st=next
    const key='chipEarned19_'+st.season_id,seen=load(key,null)
    save(key,st.earned)
    if(seen!==null&&st.earned>seen)toast('Имплант принёс тебе +'+(st.earned-seen)+'★')
  }
  return {
    active:()=>Boolean(live()),
    async sync(){if(!sid()){st=null;return};keep(await window.account19.chips.state())},
    async wear(code){keep(await window.account19.chips.wear(code))},
    text:code=>live()?.texts[code]||'',
    perks:()=>live()?.legend_perks||'',
    worn:code=>Boolean(live()&&Object.values(live().worn).includes(code)),
    locked:legend=>{const s=live(),slot=legend?'legend':'chip';return Boolean(s&&s.locked[slot]&&s.worn[slot])},
    frame:()=>live()?.frame||''
  }
})()
const shopLive=(()=>{
  let cat=null, state=null, order=[], chain=Promise.resolve(), live=false, ui19=null, chip19=null, dlg19=null
  const known=c=>catalog[c]&&catalog[c].kind!=='award'&&catalog[c].slot!=='card'
  const sid=()=>window.account19?.shop?.sid?.()||null
  const rank=(a,b)=>(catalog[a].price-catalog[b].price)||a.localeCompare(b)
  function view(x){ // то, что видит автомат: без наград
    const pick=o=>Object.fromEntries(Object.entries(o||{}).filter(([c])=>known(c)))
    return {...x,bag:pick(x.bag),equipped:pick(x.equipped)}
  }
  function merge(prev,next){ // награды и чужие вещи автомату не показываются, но не теряются
    const keep=o=>Object.fromEntries(Object.entries(o||{}).filter(([c])=>!known(c)))
    return {...next,bag:{...keep(prev.bag),...next.bag},equipped:{...keep(prev.equipped),...next.equipped}}
  }
  function build(){
    for(const it of cat.items)catalog[it.code]??={...it}
    for(const v of state.vitrine)if(catalog[v.code])catalog[v.code].price=v.price
    const walls=(cat.standing||[]).filter(c=>known(c)&&catalog[c].slot==='wallpaper')
    order=cat.sets.map((g,i)=>[...g.codes].filter(known).sort(rank).concat(walls.length?[walls[2*i%walls.length],walls[(2*i+1)%walls.length]]:[],'walk'))
    const n=state.collection?state.collection.number-1:0
    const bag={}
    for(const it of state.cosmetics)if((it.kind==='cosmetic'&&it.slot!=='card')||(it.kind==='award'&&it.slot==='frame'))bag[it.code]=1
    if(state.walk_coupons)bag.walk=state.walk_coupons
    const equipped={}
    for(const sl of SLOTS19)if(state.equipped[sl])equipped[sl]=state.equipped[sl]
    shop={date:state.shop_day,index:n,stars:state.stars,day:order[n],sold:{},bag,equipped,mute:shop?.mute||false,night:shop?.night}
    save('shop',shop)
  }
  return {
    active:()=>live&&Boolean(sid()),
    reveal(x){
      const doc=ui19,it=x.item
      let box=doc.getElementById('reveal19')
      if(box)box.remove()
      box=mk19(doc,'div','rv19');box.id='reveal19';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true')
      box.append(mk19(doc,'div','rays19'))
      for(let i=0;i<14;i++)box.append(mk19(doc,'i','sp19'))
      const card=mk19(doc,'div','card19')
      const g=state.collection,n=g?g.codes.filter(c=>x.Me.bag[c]).length:0,total=g?g.codes.length:0
      const full=Boolean(it.slot&&g&&g.codes.includes(it.code)&&n===total)
      card.append(mk19(doc,'b','tag19',it.slot?'НОВОЕ!':'КУПОН ПОЛУЧЕН'))
      const cv=doc.createElement('canvas');cv.className='art19'
      card.append(cv)
      if(it.slot==='sounds')x.Ml(it,0,cv);else x.yl(cv,it,x.Me.equipped)
      card.append(mk19(doc,'h2',null,it.name_ru))
      const han=mk19(doc,'p','han19');han.append(mk19(doc,'b',null,it.art[2]),doc.createTextNode(' '+(x.od[it.art[2]]||it.art[4]||'')))
      card.append(han)
      if(it.slot&&g&&g.codes.includes(it.code)){
        const pr=mk19(doc,'p','prog19');pr.append(mk19(doc,'span',null,'Коллекция '+String(g.number).padStart(2,'0')+' · '+g.name+'  '))
        const pips=mk19(doc,'span','pips19');for(let i=0;i<total;i++)pips.append(mk19(doc,'i',i<n?'on':''))
        pr.append(pips,mk19(doc,'span',null,'  '+n+'/'+total));card.append(pr)
        if(full)card.append(mk19(doc,'p','full19','Коллекция собрана ✓'))
      }
      const row=mk19(doc,'div','act19')
      const close=()=>{box.remove();x.done()}
      if(it.slot){const wear=mk19(doc,'button','gold19','Надеть');wear.type='button';wear.onclick=()=>{x.dd(it);close()};row.append(wear)}
      const next=mk19(doc,'button',null,'Дальше');next.type='button';next.onclick=close;row.append(next)
      card.append(row)
      box.append(card);doc.body.append(box)
      if(it.slot==='sounds')x.xt('open',it.code);else x.xt('open')
      next.focus()
      box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}})
    },
    paint(c,code){if(!isLive(code))return false;liveWall(c.canvas,code,6);return true},
    // Обои в витрине и примерке — целиком, экраном телефона: на широком холсте
    // живой рисунок показывал только узкую полосу.
    screen(canvas,code){
      const c=canvas.getContext('2d'),tall=canvas.height-12,wide=Math.round(tall*9/16),x=Math.round((canvas.width-wide)/2)
      c.fillStyle='#061a3c';c.fillRect(0,0,canvas.width,canvas.height)
      shot19.width=360;shot19.height=640
      phoneWall19(shot19,code,6)
      c.save();c.beginPath();c.roundRect(x,6,wide,tall,14);c.clip();c.drawImage(shot19,x,6,wide,tall);c.restore()
      c.strokeStyle='#bfeaff';c.lineWidth=4;c.beginPath();c.roundRect(x,6,wide,tall,14);c.stroke()
    },
    // Большая примерка: тот же экран в движении, пока открыто окно.
    phone(canvas,code){
      const token=canvas.try19=(canvas.try19||0)+1,began=performance.now()
      canvas.width=360;canvas.height=640
      const still=matchMedia('(prefers-reduced-motion: reduce)').matches
      const step=()=>{
        if(canvas.try19!==token||canvas.width!==360||!canvas.closest('dialog')?.open)return
        phoneWall19(canvas,code,6+(performance.now()-began)/1000)
        if(!still)setTimeout(step,120)
      }
      step()
    },
    frame(c,code,s){paintFrame19(c,code,s)},
    // Примерка показывает самого ребёнка: имя с главной и его аватарку.
    who:()=>document.getElementById('name19')?.textContent||'Игрок',
    face:()=>window.Avatar19?.face()||null,
    ui(doc){
      ui19=doc
      chip19=mk19(doc,'button',null);chip19.id='coll19';chip19.type='button'
      dlg19=doc.createElement('dialog');dlg19.id='season19'
      doc.body.append(chip19,dlg19)
      chip19.onclick=()=>{this.dialog();dlg19.showModal()}
      this.paintUi()
    },
    owned19(group){const bag=shop?.bag||{};return group.codes.filter(c=>bag[c]).length},
    paintUi(){
      if(!ui19||!chip19||!state?.collection)return
      const g=state.collection,doc=ui19,n=this.owned19(g),total=g.codes.length
      const lead=mk19(doc,'span',null,String(g.number).padStart(2,'0')+' · '+g.name);lead.prepend(mk19(doc,'span','lb19','Коллекция '))
      chip19.replaceChildren(lead)
      const pips=mk19(doc,'span','pips19')
      for(let i=0;i<total;i++)pips.append(mk19(doc,'i',i<n?'on':''))
      chip19.append(pips,mk19(doc,'span',null,n===total?'Собрана ✓':n+'/'+total))
      if(state.announce)chip19.append(mk19(doc,'b','new19'))
      chip19.classList.toggle('done',n===total)
      if(dlg19?.open)this.dialog()
    },
    dialog(){
      const doc=ui19,d=dlg19,rows=state.schedule||[]
      d.replaceChildren()
      const head=mk19(doc,'div','ribbon');head.append(mk19(doc,'b',null,'Коллекции сезона · 系列'))
      const x=mk19(doc,'button',null,'✕');x.type='button';x.onclick=()=>d.close();head.append(x)
      d.append(head)
      const note=state.announce
      if(note){
        d.append(mk19(doc,'div','tease19','Новая коллекция через '+note.hours+' ч: «'+note.name+'» '+note.cn))
      }
      for(const r of rows){
        const cur=r.status==='now',n=cur?this.owned19(state.collection):r.owned,done=n!=null&&n===r.total
        const row=mk19(doc,'div','row19 '+r.status+(done?' done19':''))
        row.append(mk19(doc,'span','n19',String(r.number).padStart(2,'0')))
        const nm=mk19(doc,'span','nm19',r.name||'Тайная коллекция');if(r.cn)nm.append(mk19(doc,'small',null,r.cn))
        row.append(nm)
        const st=mk19(doc,'span','st19')
        if(n!=null){const pips=mk19(doc,'span','pips19');for(let i=0;i<r.total;i++)pips.append(mk19(doc,'i',i<n?'on':''));st.append(pips)}
        st.append(mk19(doc,'span','tag19',done?'Собрана ✓':cur?'Сейчас':r.status==='past'?'Закончилась':'Скоро'))
        row.append(mk19(doc,'span','dt19',hh19(r.starts_on)+' – '+hh19(r.ends_on)+(r.name||r.status==='past'?'':' · название позже')),st)
        d.append(row)
      }
      for(const code of (cat?.standing||[]).filter(known)){              // вне коллекций: в автомате шесть банок, это продаётся здесь
        const it=catalog[code],v=state.vitrine.find(x=>x.code===code)
        if(!it||!v)continue
        const row=mk19(doc,'div','row19 solo19')
        row.append(mk19(doc,'span','n19',it.slot==='sounds'?'♪':'▣'),mk19(doc,'span','nm19',it.name_ru),mk19(doc,'span','dt19','Всегда в продаже'))
        const worn=state.equipped[it.slot]===code,have=Boolean(v.owned)
        const b=mk19(doc,'button',null,worn?'Надето ✓':have?'Надеть':v.remaining>0?'Купить · '+v.price+'★':'Завтра')
        b.type='button';b.disabled=worn||!have&&v.remaining<=0
        b.onclick=()=>{b.disabled=true;this.solo(code,have,v.price)}
        const st=mk19(doc,'span','st19');st.append(b);row.append(st)
        d.append(row)
      }
      // Фоны карточки пропуска: витрина меняется по дням, купленные остаются здесь же.
      const cards=new Set([...state.vitrine.filter(v=>catalog[v.code]?.slot==='card').map(v=>v.code),...state.cosmetics.filter(c=>c.slot==='card').map(c=>c.code)])
      for(const code of cards){
        const it=catalog[code],v=state.vitrine.find(x=>x.code===code),have=state.cosmetics.some(c=>c.code===code),worn=state.equipped.card===code
        if(!it)continue
        const row=mk19(doc,'div','row19 solo19'),art=mk19(doc,'canvas','n19 cardArt19'),st=mk19(doc,'span','st19')
        art.width=320;art.height=500;window.PassCards.art(art,code.slice(5))
        const b=mk19(doc,'button',null,worn?'Надето ✓':have?'Надеть':v.remaining>0?'Купить · '+v.price+'★':'Завтра')
        b.type='button';b.disabled=worn||!have&&v.remaining<=0;b.dataset.card=code
        b.onclick=()=>{b.disabled=true;this.solo(code,have,v?.price)}
        st.append(b)
        row.append(art,mk19(doc,'span','nm19',it.name_ru),mk19(doc,'span','dt19','Фон твоего пропуска'),st)
        d.append(row)
      }
    },
    async solo(code,have,price){
      try{
        await chain
        if(!have){account19.shop.setStars((await account19.shop.buy(code,state.shop_day,price)).stars);play19('buy')}
        await account19.shop.equip(catalog[code].slot,code)
        await this.sync();this.paintUi();if(catalog[code].slot==='sounds')tone(false,code);else update()
        if(game==='mart')launchNow('mart')
      }catch(e){
        play19('error');toast(e.status===409?(e.message||'Не получилось купить'):'Не получилось: нет связи с сервером')
        try{await this.sync();this.paintUi()}catch{}
      }
    },
    announce:()=>state?.announce||null,
    offline:()=>live&&Boolean(state?.offline),
    collection:()=>state?.collection||null,
    sets:()=>cat?.sets||[],
    left(code){const v=state?.vitrine.find(x=>x.code===code);return v?v.remaining:0},
    async sync(){
      if(!sid()){live=false;document.body.classList.remove('live19');return false}
      const [c,st]=await Promise.all([cat||account19.shop.catalogue(),account19.shop.state()])
      cat=c;state=st;live=true
      document.body.classList.add('live19')
      build()
      account19.shop.setStars(st.stars)
      syncCups()
      return true
    },
    // Автомат зовёт один раз при загрузке: новые вещи, шесть наборов, цены с сервера.
    extend({Wr,ni,Qc,Jx,ih,cv}){
      for(const it of cat.items){
        if(it.kind==='award'||it.slot==='card')continue
        if(!ni[it.code]){
          Wr.items.push(it)
          Qc[it.code]??=ART19[it.code]||['#9cd8ff','#2b5fa8','新','新品']
          ni[it.code]={...it,type:Jx[it.slot],art:Qc[it.code]}
        }
        if(it.code.startsWith('snd_')&&!cv[it.code])cv[it.code]=SND19[it.code]||cv.snd_crystal
      }
      for(const v of state.vitrine)if(ni[v.code])ni[v.code].price=v.price
      ih.splice(0,ih.length,...order)
      return true
    },
    // «Мои вещи»: надеть или снять, в том числе награду, — автомат о наградах не знает.
    wear(slot,code){
      const equipped={...shop.equipped};if(code)equipped[slot]=code;else delete equipped[slot]
      shop={...shop,equipped};save('shop',shop);syncCups();this.paintUi()
      chain=chain.then(async()=>{
        try{await account19.shop.equip(slot,code||null)}
        catch{try{await this.sync()}catch{};update();toast('Не получилось: нет связи с сервером')}
      })
    },
    // Вызов из автомата при каждом сохранении: что поменялось, то уходит на сервер.
    store(next){
      const prev=shop
      const was=view(prev), now=next
      const bought=Object.keys(now.bag||{}).filter(c=>(now.bag[c]||0)>(was.bag?.[c]||0))
      const worn=SLOTS19.filter(sl=>(now.equipped?.[sl]||null)!==(was.equipped?.[sl]||null))
      shop=merge(prev,{...next,date:prev.date,index:prev.index,day:prev.day,sold:{}})
      save('shop',shop);syncCups();this.paintUi()
      if(!bought.length&&!worn.length)return
      const day=state.shop_day
      chain=chain.then(async()=>{
        try{
          for(const code of bought){
            const r=await account19.shop.buy(code,day,catalog[code].price)
            account19.shop.setStars(r.stars)
            if(!r.replayed)play19('buy')
            const v=state.vitrine.find(x=>x.code===code);if(v)v.remaining=r.remaining
          }
          for(const sl of worn)await account19.shop.equip(sl,now.equipped?.[sl]||null)
        }catch(e){
          const msg=e.status===409?(e.detail||'Витрина изменилась — обновляю автомат'):'Не получилось: нет связи с сервером'
          try{await this.sync()}catch{}
          toast(this.offline()?OFF19:msg)
          if(game==='mart')this.offline()?openStreet19():launchNow('mart')
        }
      })
    }
  }
})()
window.shopLive=shopLive
// Надетые обои, рамка и звук приходят с сервера сразу после входа, а не с первого захода в магазин.
window.dressUp19=()=>{
  if(shopLive.active())return
  Promise.all([shopLive.sync(),chipsLive.sync()]).then(()=>{if(!game&&!draft17)update()},()=>{})
}
window.casesLive=casesLive
window.shopStore={
 getItem(){return JSON.stringify(shopLive.active()?view19(shop):shop)},
 setItem(k,s){
  const next=JSON.parse(s)
  if(shopLive.active())return shopLive.store(next)
  shop=next;save('shop',shop);syncCups()
 }}
function view19(x){const keep=o=>Object.fromEntries(Object.entries(o||{}).filter(([c])=>catalog[c]&&catalog[c].kind!=='award'));return {...x,bag:keep(x.bag),equipped:keep(x.equipped)}}
function equip(){return shop?.equipped||{}}
function tone(boot=false,sample=''){
 if(!cfg.sound||mix19&&!mix19.volume('system'))return
 if(mix19&&!sample&&!equip().sounds)return play19(boot?'notify':mix19.accent())
 try{context??=new AudioContext();context.resume()
 let type=sample||equip().sounds||'snd_crystal',now=context.currentTime
 let seq=boot?[392,587.33,659.25,880,1174.66]:type==='snd_modem'?[1100,760]:type==='snd_arcade'?[523,784]:type==='snd_flute'?[587,880]:type==='snd_chime'?[1568,2093]:type==='snd_finale'?[523,1047]:type==='snd_xiaozhi'?[880,1320,1760]:[740,1108]
 seq.forEach((n,i)=>{let a=context.createOscillator(),v=context.createGain(),t=now+i*(boot?.113:.053)
 a.frequency.value=n;a.type=type==='snd_modem'?'square':type==='snd_arcade'||type==='snd_finale'||type==='snd_xiaozhi'?'triangle':'sine'
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime((type==='snd_modem'?.012:.045)*(mix19?.volume('system')??1),t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+(boot?.78:.19));a.connect(v);v.connect(context.destination);a.start(t);a.stop(t+1)})
 }catch{}
}
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(delay);delay=setTimeout(()=>$('toast').hidden=true,Math.max(2100,s.length*65))}
function time(){let t=new Date(Date.now()+8*3600000).toISOString();$('time').textContent=t.slice(11,16);stamp=t.slice(8,10)+'.'+t.slice(5,7)}
time();setInterval(time,5000)
function shortcut(k){let [label,img]=icons[k];return '<button class="short" data-open="'+k+'"><img src="'+img+'" alt=""><span>'+label+'</span></button>'}
$('icons').innerHTML=account19.shortcuts()
const cn=s=>'<div class="kicker">'+s+'</div>',action=(k,label,tip='›')=>'<button class="line" data-open="'+k+'">'+label+'<span>'+tip+'</span></button>',line=k=>action(k,'<img alt="" src="'+icons[k][1]+'">'+icons[k][0]),rows=names=>names.map(line).join(''),gold=(k,s)=>'<button class="gold" data-open="'+k+'">'+s+' ❯</button>'
const insignia=[
 ['龙','lóng','Дракон','dragon.webp'],
 ['熊猫','xióngmāo','Панда','bao.svg'],
 ['老虎','lǎohǔ','Тигр','hu.svg'],
 ['锦鲤','jǐnlǐ','Карп кои','jin.svg'],
 ['朱雀','Zhūquè','Алая птица','huo.svg']
]
const expressions=[
 ['Кампус','请问，图书馆在哪儿？','Qǐngwèn, túshūguǎn zài nǎr?','Подскажите, где библиотека?'],
 ['В столовой','请给我一杯水。','Qǐng gěi wǒ yì bēi shuǐ.','Дайте мне стакан воды, пожалуйста.'],
 ['В магазине','这个多少钱？','Zhège duōshao qián?','Сколько это стоит?'],
 ['В дороге','我们在哪儿集合？','Wǒmen zài nǎr jíhé?','Где мы собираемся?'],
 ['В разговоре','请再说一遍。','Qǐng zài shuō yí biàn.','Повторите, пожалуйста.'],
 ['Знакомство','很高兴认识你！','Hěn gāoxìng rènshi nǐ!','Рад знакомству!'],
 ['Приветствие','老师，早上好！','Lǎoshī, zǎoshang hǎo!','Доброе утро, учитель!'],
 ['Вежливость','谢谢！不客气。','Xièxie! Bú kèqi.','Спасибо! — Не за что.'],
 ['Вежливость','对不起。没关系。','Duìbuqǐ. Méi guānxi.','Извините. — Ничего страшного.'],
 ['Знакомство','我叫安娜。','Wǒ jiào Ānnà.','Меня зовут Анна.'],
 ['Знакомство','我是俄罗斯人。','Wǒ shì Éluósī rén.','Я из России.'],
 ['В разговоре','我听不懂。','Wǒ tīng bu dǒng.','Я не понимаю.'],
 ['В разговоре','请说慢一点。','Qǐng shuō màn yìdiǎn.','Говорите помедленнее, пожалуйста.'],
 ['Помощь','请帮帮我！','Qǐng bāngbang wǒ!','Помогите мне, пожалуйста!'],
 ['Помощь','我迷路了。','Wǒ mílù le.','Я заблудился (заблудилась).'],
 ['Помощь','请给我的老师打电话。','Qǐng gěi wǒ de lǎoshī dǎ diànhuà.','Позвоните моему учителю.'],
 ['Помощь','我不舒服。','Wǒ bù shūfu.','Мне нехорошо.'],
 ['В дороге','厕所在哪儿？','Cèsuǒ zài nǎr?','Где туалет?'],
 ['В столовой','不要辣的。','Bú yào là de.','Не острое, пожалуйста.'],
 ['В столовой','很好吃！','Hěn hǎochī!','Очень вкусно!'],
 ['В столовой','我对花生过敏。','Wǒ duì huāshēng guòmǐn.','У меня аллергия на арахис.'],
 ['В магазине','我要这个。','Wǒ yào zhège.','Мне вот это.'],
 ['В магазине','太贵了。','Tài guì le.','Слишком дорого.'],
 ['В магазине','可以用现金吗？','Kěyǐ yòng xiànjīn ma?','Можно наличными?']
]
let flipped=false,word=0,symbol=Number(load('symbol',0)),offsets={},animating=false,moveFocus
if(!insignia[symbol])symbol=0
const arc='<svg class="weave" viewBox="0 0 360 225" preserveAspectRatio="none" aria-hidden="true">'+Array.from({length:34},(_,i)=>'<path d="M-15 '+(124+i*3)+' Q105 '+(243-i*4)+',207 '+(171+i*1.7)+' T390 '+(52+i*4)+'"/>').join('')+'</svg>'
const badge=(num=symbol)=>'<span class="crest crest'+num+'"><img alt="" src="'+insignia[num][3]+'"></span>'
function phrase(){let [place,han,pinyin,ru]=expressions[word];return '<div class="phrase"><div class="place"><span>随身汉语</span>'+place+'　'+String(word+1).padStart(2,'0')+'/'+expressions.length+'</div><strong lang="zh-Hans">'+han+'</strong><b>'+pinyin+'</b><div>'+ru+'</div></div>'}
const turnIcon='<svg viewBox="0 0 24 24"><path d="M7 8H4l3-4M4 8c4-4 16-3 16 4s-12 8-16 3M16 16h4l-2 4"/></svg>'
const passportUI=(()=>{
const rules=[["level", 1], ["arrival", 1], ["level", 5], ["level", 3], ["talk", 1], ["level", 10], ["visit", 1], ["daily", 4], ["medals", 8], ["level", 2], ["cases", 1], ["secret", 1], ["daily", 1], ["level", 4], ["daily", 12], ["medals", 1], ["level", 7], ["daily", 14], ["level", 1], ["buy", 1], ["medals", 6], ["buys", 1], ["level", 6], ["medals", 10], ["daily", 3], ["level", 8], ["events", 4], ["daily", 6], ["level", 9], ["secret", 3], ["operator", 1], ["architect", 1], ["alpha", 1], ["tianhao", 1], ["asya", 1]]
const sets=['Хайнань','Мифы Китая','Древний Китай','Кибергород','Природа','Космос','Панда','Кристалл','Глубина','Феникс','Команда']
const titles='Нефритовый берег|Закат в Санье|Лунный прилив|Страж облаков|Красная печать|Императорский тигр|Тихий храм|Алые фонари|Запретный город|Синий час|Неоновый дождь|Полночь|Бамбуковая роща|Горы в дымке|Осенний лес|Орбита|Туманность|Затмение|Баобао|Сладкая дыня|Снежная панда|Кварц|Ледник|Солнечная призма|Синий кит|Полярное море|Море звёзд|Первое пламя|Багряные крылья|Возрождение|Вожатый|Марк Альбертович|Альфабосс|Архив Сунь Тяньхао|Сад Анастасии Дмитриевны'.split('|')
const rare=['Обычная','Необычная','Редкая','Эпическая','Легендарная','Мифическая','Эксклюзивная']
const rarity=[0,1,3,2,2,4,2,2,4,1,2,5,1,2,4,1,3,4,0,2,3,1,3,4,1,3,4,2,4,5,6,6,6,6,6]
// One scene per cover. The gallery uses the same atlas without motion layers.
const scenes=[
 'surf','sunset','tide', 'cloud','seal','tiger',
 'incense','lantern','court', 'tram','rain','neon',
 'bamboo','mist','maple', 'orbit','stardust','eclipse',
 'grove','melon','snow', 'quartz','ice','prism',
 'bubbles','aurora','plankton', 'cinder','wings','rebirth'
]
function illustration(i){
 const sheet=i<30?'collection sheet'+Math.floor(i/6)+' pos'+i%6:
  i<33?'squad pos'+[0,1,3][i-30]:'passDuo'
 return '<span aria-hidden="true" class="illustration '+sheet+' s'+i+'"></span>'
}
function sparkle(card,i){
 const layer=card.firstChild
 if(i>=30){
  card.classList.add('staff')
  if(i!==32)add(layer,'span','','mist')
 }
 const scene=scenes[i]||'staff'
 layer.classList.add('fx-'+scene,'tier'+rarity[i])
 if(i<30){
  add(layer,'span','','foilBand')
  add(layer,'span','','sceneLight')
 }
 const water=i<3, falling=[10,14,20,22].includes(i)
 const count=i>=30?16:i===10?18:7+rarity[i]
 for(let j=0;j<count;j++){
  const spark=add(layer,'i')
  const x=12+(j*37+i*23)%84
  const y=water?65+(j*13)%30:falling?(j*17)%82:12+(j*23+i*7)%84
  spark.style.setProperty('--x',x+'%')
  spark.style.setProperty('--y',y+'%')
  spark.style.setProperty('--delay',-(j*.87+i*.31)+'s')
  spark.style.setProperty('--speed',3+(j*7+i)%12/4+'s')
 }
}
 function reason(i){
  const [key,n]=rules[i]
  return {level:'Уровень '+n,daily:'Печати за китайский · нужно '+n,events:'Собери все четыре печати вожатого',medals:'Собери медали · нужно '+n,secret:'Секретные медали · нужно '+n,buy:'Вожатый ставит печать «Покупка»',buys:'Сделай покупку в магазине',cases:'Открой первую капсулу',arrival:'Вожатый ставит печать «Прилёт»',talk:'Вожатый ставит печать «Разговор»',visit:'Вожатый ставит печать «Экскурсия»',operator:'Только для вожатого',alpha:'Личная карта Михаила Юрьевича',tianhao:'Личная карта Сунь Тяньхао',asya:'Личная карта Анастасии Дмитриевны',architect:'Только для Марка Альбертовича или системного администратора'}[key]
 }

let n=0,info={},trial=null,side=0,group=0,busy=false
const add=(el,tag,t,c)=>{const a=document.createElement(tag);a.textContent=t||'';a.className=c||'';el.append(a);return a}
const level=()=>info.cards?.count!=null?Math.min(10,1+Math.floor(info.cards.count*2/3)):0
function reverse(delta=0){
 side=(side+delta+expressions.length+1)%(expressions.length+1)
 const root=$('phraseArea')
 q('.reverseFoot').hidden=!side
 if(side){word=side-1;if(flipped)readPhrase16(word);root.innerHTML=phrase();return}
 root.innerHTML='<span class="seasonStats"><strong>Мой сезон</strong><span></span><small></small><em>‹　Разговорник　›</em></span>'
 const list=q('.seasonStats>span')
 ;['Звёзды','REP','Печати','Медали'].forEach((t,i)=>{
 const col=add(list,'span')
 add(col,'b',String([info.balance?.stars,info.balance?.rep,info.cards?.count,info.medals?.earned][i]??'—'))
 add(col,'span',t)})
 q('.seasonStats small').textContent=!level()?'Прогресс недоступен':level()===10?'Максимальный уровень':'До уровня '+(level()+1)+' ещё '+(Math.ceil(level()*3/2)-info.cards.count)+' печ.'
}
function quick(){
 const box=$('quick19')
 box.textContent=''
 const seasons=$('season19')   // выбор сезона нужен, только когда их несколько
 if(!seasons.hidden){
  const pick=seasons.cloneNode(true);pick.removeAttribute('id');pick.value=seasons.value;pick.className='wide19'
  pick.onchange=()=>{seasons.value=pick.value;seasons.dispatchEvent(new Event('change'))}
  box.append(pick)
 }
 for(const [code,label] of account19.actions()){
  const b=add(box,'button',label);b.dataset.quick=code;b.onclick=()=>account19.run(code)
 }
 const pairs=box.querySelectorAll('button:not([data-quick=staff],[data-quick=console])')
 if(pairs.length%2)pairs[pairs.length-1].classList.add('wide19')   // последняя без пары — на всю ширину
}
function front(){
 const user=account19.identity(),i=trial??info.cards?.active
 q('#pass .holder b').textContent=user.name||'Участник'
 q('#pass .holder span').textContent=i===32&&user.personal===32?'Альфабосс':user.title
 q('#pass .idNum').textContent=user.id
 q('#pass .serial span').textContent=user.season
 q('#pass .brand small').textContent=trial!=null&&(i!==info.cards?.active||info.cards?.shopCover)?'Примерка':level()?'LV '+String(level()).padStart(2,'0'):'ZH'
 const el=q('#pass .passArt')
 el.className='passArt'
 if(trial==null&&info.cards?.shopCover){
  el.replaceChildren()
  const canvas=add(el,'canvas')
  canvas.width=320;canvas.height=500
  window.PassCards.art(canvas,info.cards.shopCover)
 }else el.innerHTML=i==null?'':illustration(i)
 if(i!=null&&!el.querySelector("canvas"))sparkle(el,i)
 quick()
 $('openDiary').disabled=!user.member||!info.cards
 $('looks').disabled=!info.cards
}
function showGallery(){
 const box=$('covers'),state=info.cards
 if(!state||box.hidden)return
 const i=trial??state.active
 box.textContent=''
 if(state.shopId&&!state.shopCover){
   const restore=add(box,'button','Вернуть оформление магазина','applyLook')
   restore.disabled=busy||!state.editable
   restore.onclick=()=>{
     try{account19.restoreCover(state);loadPass()}
     catch{$('passNote').textContent='Не удалось вернуть оформление'}
   }
 }
 add(box,'strong',titles[i]+' · '+rare[rarity[i]])
 add(box,'p',sets[Math.min(10,Math.floor(i/3))]+' · '+reason(i))
 const use=add(box,'button',busy?'Сохраняем…':i===state.active&&!state.shopCover?'Выбрано':!state.unlocked.includes(i)?'Закрыто':!state.editable?'Сезон завершён':'Применить обложку','applyLook')
 use.disabled=busy||(i===state.active&&!state.shopCover)||!state.editable||!state.unlocked.includes(i)
 use.onclick=async()=>{
 const token=n;busy=true;showGallery()
 try{const result=await account19.wear(i,state)
 if(token!==n)return
 info.cards=result;trial=null;
 if(page==='profile')play19(({3:'epic',6:'exclusive'})[rarity[i]]||'confirm')
 front();$('passNote').textContent='Обложка сохранена на этом устройстве'}
 catch{if(token===n)$('passNote').textContent='Не удалось сохранить обложку'}
 finally{if(token===n){busy=false;showGallery()}}
 }
 const tabs=add(box,'div','','passButtons')
 ;['Все','Мои','Команда'].forEach((t,j)=>{
 const b=add(tabs,'button',t);b.setAttribute('aria-pressed',group===j);b.onclick=()=>{group=j;showGallery()}
 })
 const grid=add(box,'div','','coversGrid')
 titles.forEach((title,k)=>{
 const mine=state.unlocked.includes(k)
 if(group===1&&!mine||group===2&&k<30)return
 const tile=add(grid,'button')
 tile.innerHTML=illustration(k)
 add(tile,'span',title);add(tile,'small',state.active===k&&!state.shopCover?'✓ Активна':mine?'Доступна':'Закрыта')
 tile.setAttribute('aria-pressed',k===i)
 tile.onclick=()=>{if(busy)return;trial=k;if(flipped)flip();front();showGallery();$('content').scrollTop=0}
 })
}
let lastProgress
async function loadPass(){
 const token=++n
 if(!$('looks'))return
 if(flipped)flip()
 side=0;info={};trial=null;busy=false;group=0
 $('covers').hidden=true;$('looks').textContent='Мои обложки'
 front();reverse()
 $('openDiary').onclick=()=>account19.book(info)
  account19.paintRoom()
 $('looks').onclick=()=>{
 if(busy)return
 trial=null;if(flipped)flip()
 $('covers').hidden=!$('covers').hidden
 $('looks').textContent=$('covers').hidden?'Мои обложки':'Закрыть выбор'
 $('passNote').textContent='';front();showGallery()
 }
 const note=$('passNote')
 if(!account19.identity().season){note.textContent='Выбери активный сезон.';return}
 note.textContent='Обновляем пропуск…'
 try{
 const model=await account19.snapshot(rules)
 if(token!==n||!note.isConnected||page!=='profile')return
 info=model;front();reverse();note.textContent=model.note||''
 if(model.cards?.key && model.cards.count!=null){
  const current={key:model.cards.key,level:level()}
  if(lastProgress?.key===current.key && current.level>lastProgress.level)play19('level')
  lastProgress=current
 }
 }catch{if(token===n)note.textContent='Данные сезона недоступны'}
}
window.addEventListener('passport-refresh',()=>{if(page==='profile'&&account19.identity().season)loadPass()})
return {loadPass,reverse}
})()

function passView(){
 const item=insignia[symbol]
 return '<div class="passbox"><button id="pass" class="'+(flipped?'turned':'')+'" aria-label="Перевернуть пропуск" aria-pressed="'+flipped+'"><span class="faces">'+
 '<span class="face face-a" aria-hidden="'+flipped+'">'+arc+'<span class="passArt"></span><span class="brand">ZHIDAO <i>PROTOCOL</i><small>海南　/　04</small></span>'+
 '<span class="art">'+badge()+'</span><span class="holder"><span>学员证　·　УЧАСТНИК</span><b>Участник</b><span class="idNum">—</span></span>'+
 '<span class="serial"><i></i><span></span><span class="foil">海</span></span></span>'+
 '<span class="face face-b" aria-hidden="'+!flipped+'">'+arc+'<span id="phraseArea">'+phrase()+'</span><span class="reverseFoot">ZHIDAO　 /　 旅行汉语 <i></i></span></span>'+
 '</span></button></div>'+
 '<div class="passnav"><button id="previous" aria-label="Назад" '+(!flipped?'hidden':'')+'>‹</button><button id="turn">'+turnIcon+'<span>'+(flipped?'К пропуску':'Перевернуть')+'</span></button><button id="next" aria-label="Дальше" '+(!flipped?'hidden':'')+'>›</button></div>'+
 '<div id="room19" hidden><img alt="" src="icons19/room.webp"><b></b><span></span></div>'+
 '<div class="passButtons"><button id="openDiary">旅行 Мой паспорт</button><button id="looks">Мои обложки</button></div><div id="quick19"></div><div id="passNote" role="status"></div><section id="covers" hidden></section>'+pinned16()+'<section class="personal">'+cn('徽章　 /　 МОЯ ЭМБЛЕМА')+
 '<div class="selection">'+insignia.map((it,n)=>'<button class="choose" aria-label="'+it[2]+'" data-symbol="'+n+'" aria-pressed="'+(n===symbol)+'">'+badge(n)+'</button>').join('')+'</div>'+
 '<div id="description"><span lang="zh-Hans">'+item[0]+'</span> '+item[1]+'　·　'+item[2]+'</div></section>'+
 '<button class="line bezel" data-open="stock"><img alt="" src="icons19/shop.webp">Мои рамки<span>'+(catalog[equip().frame]?.name_ru||'Инвентарь')+' ›</span></button>'+action('prefs','Оформление и звук')+''

}
function flip(){
 flipped=!flipped;play19('spin');if(flipped)passportUI.reverse()
 const pass=$('pass')
 pass.classList.toggle('turned',flipped);pass.setAttribute('aria-pressed',flipped)
 q('.face-a').setAttribute('aria-hidden',flipped);q('.face-b').setAttribute('aria-hidden',!flipped)
 q('#turn span').textContent=flipped?'К пропуску':'Перевернуть'
 $('next').hidden=$('previous').hidden=!flipped
}
function choose(n){
 if(n!==symbol)grant16(1);symbol=n;save('symbol',symbol)
 document.querySelectorAll('[data-symbol]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.symbol===n))
 q('.art').innerHTML=badge()
 const it=insignia[n]
 $('description').innerHTML='<span lang="zh-Hans">'+it[0]+'</span> '+it[1]+'　·　'+it[2]
 if(flipped)flip()
 update()
}

$('content').addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return
 if(['pass','turn'].includes(el.id))flip()
 if(el.id==='previous'||el.id==='next')passportUI.reverse(el.id==='next'?1:-1)
 if(el.dataset.symbol)choose(+el.dataset.symbol)
 if(el.dataset.dismiss){
   const k=el.dataset.dismiss
   minimized=minimized.filter(a=>a!==k);delete offsets[k];if(k==='files')clearFolders();if(k==='rating')leaveArena(false)
   if(k==='stereo')stereo18.close()
   if(k==='profile'){flipped=false;word=0}
   $('content').innerHTML=render('windows');update()
 }
})
$('content').addEventListener('pointermove',e=>{
 const p=e.target.closest('#pass')
 if(!p||!cfg.move||reduced.matches)return
 const r=p.getBoundingClientRect();let dx=Math.min(1,Math.max(0,(e.clientX-r.x)/r.width))-.5,dy=Math.min(1,Math.max(0,(e.clientY-r.y)/r.height))-.5
 p.style.setProperty('--ry',dx*13+'deg');p.style.setProperty('--rx',-dy*11+'deg');p.style.setProperty('--glow',50+dx*100+'%')
})
$('content').addEventListener('pointerout',e=>{let p=e.target.closest('#pass');if(p&&!p.contains(e.relatedTarget))p.removeAttribute('style')})
function playerArt(){
 let a=q('#pilot img')
 if(a.getAttribute('src')!==insignia[symbol][3])a.src=insignia[symbol][3]
 $('device').style.setProperty('--color', $('pilot').style.getPropertyValue('--rim'))
}
function windowList(){
 const labels={stereo:stereo18.title(),lounge:'Протокол 60',day:'Сегодня',prefs:'Оформление и звук',rating:'7-е место　·　845 REP',profile:'Личный пропуск',events:'Каталог игр',files:'Обои, рамки и коллекция',inbox:'Сообщения системы',menu:'Программы',info:'ZHIDAO OS　1.9'}
 const all=fold?['fold',...minimized]:minimized
 return cn('窗口　 /　 СВЁРНУТО　'+all.length)+(all.length?all.map(k=>{
  let [title,img]=k==='fold'?['Сегодня',icons.day[1]]:icons[k]
  let text=k==='fold'?'Карточка события':labels[k]||''
  let art=k==='profile'?'<span class="little">'+(flipped?'<b lang="zh">'+expressions[word][1]+'</b>':badge())+'</span>':'<img src="'+img+'" alt="">'
  return '<div class="winrow"><button data-open="'+k+'">'+art+'<span>'+title+'<small>'+text+'</small></span></button>'+(k==='fold'?'':'<button aria-label="Закрыть '+title+'" data-dismiss="'+k+'">×</button>')+'</div>'
 }).join(''):'<p>Здесь появятся окна, которые ты свернёшь стрелкой в заголовке.</p>')+action('menu','Все программы')
}
function minimize(){
 if(!page||animating)return
 if(page==='windows'){hide();return}
 offsets[page]=$('content').scrollTop
 minimized=[page,...minimized.filter(x=>x!==page)]
 update()
 const frame=$('sheet'),box=frame.getBoundingClientRect(),dst=$('windows').getBoundingClientRect()
 if(reduced.matches){hide();return}
 animating=true;frame.style.pointerEvents='none'
 let animation=frame.animate([{transform:'none',opacity:1},{transform:'translate('+(dst.x+dst.width/2-box.x-box.width/2)+'px,'+(dst.y+dst.height/2-box.bottom)+'px) scale(.09)',opacity:.18}],{duration:230,easing:'cubic-bezier(.5,.05,.62,.89)'})
 animation.onfinish=()=>{hide();frame.style.pointerEvents='';animating=false}
}

const shelf=[
 ['agent','Тайный агент','秘密特工','ТАЙНЫЙ|АГЕНТ','cover-agent.webp','36%','#4de2ff','Личная миссия','Выполни миссию, не выдав себя.','Найди указанного участника. Выполни миссию из досье так, чтобы он не догадался о твоей роли. В демо можно изучить три миссии.','Открыть досье'],
 ['fault','Сбой системы','系统故障','СБОЙ|СИСТЕМЫ','cover-outage.webp','62%','#bb9bff','Тренировка','Восстанови четыре модуля до конца отсчёта.','Техник видит панель, а эксперты читают инструкцию. Договоритесь, что нажать. Для знакомства есть одиночная тренировка без таймера.','Запустить'],
 ['customs','Контрабанда','海关检查','КОНТРАБАНДА','cover-smuggle.webp','44%','#ffad5c','Сцена таможни','Проверь декларацию купца в порту Хайнаня.','Купец объявляет содержимое сумки. Таможенник решает, довериться ему или проверить груз. Демо показывает сцену досмотра с двух точек зрения.','На таможню'],
 ['royale','Протокол 60','大逃杀','ПРОТОКОЛ|60','cover-royale.webp','50%','#ffd665','Тренировка','Выбери перевод. Первая ошибка завершает забег.','В поездке ведущий собирает общее лобби. Здесь можно потренироваться одному. Ответь на шесть вопросов без ошибки. Звёзды в тренировке не списываются.','Тренироваться'],
 ['spy','Шпион Протокола','间谍','ШПИОН|ПРОТОКОЛА','cover-spy.webp','48%','#57efff','За столом','Задавай вопросы и найди того, кто не знает место.','Один игрок создаёт комнату и передаёт код остальным. Всем, кроме шпиона, открывается одно место. Слушайте ответы и решайте, кого подозревать.','4–8 игроков · 5–12 минут'],
 ['cipher','Шифровальщики','密码','ШИФРОВАЛЬЩИКИ','cover-cipher.webp','49%','#ff92ee','За столом','Найди слова своей команды по подсказке капитана.','Две команды видят 25 китайских слов. Капитан называет одно слово и число. Его команда открывает подходящие клетки, стараясь обойти вирус.','4–8 игроков · две команды'],
 ['capture','Захват кампуса','占领校园','ЗАХВАТ|КАМПУСА','cover-capture.webp','47%','#6effc3','Дома','Возьми под контроль точки кампуса вместе с командой.','В игровое окно подойди к точке на карте и ответь на вопрос по китайскому. Участник другого Дома может вызвать тебя на дуэль. Демоверсия не запрашивает геолокацию.','Три Дома · нужен GPS'],
 ['sabotage','Саботаж','破坏行动','САБОТАЖ','cover-sabotage.webp','15%','#ff9077','Общий раунд','Выполни задания и вычисли саботажника.','Команда выполняет задания кампуса. На собрании сравните версии и решите, кого подозревать. Свою роль держи в секрете.','Ведёт вожатый · 30 минут']
].map(([key,name,hz,title,img,x,color,tag,about,info,button],i)=>({key,name,hz,title,img,x,color,tag,about,info,button,i,play:false,num:String(i+1).padStart(2,'0')}))
let picked=Math.max(0,shelf.findIndex(g=>g.key===load('shelf','agent'))),stars=new Set(load('favs',[])),musicOn=load('tune',true),prevScreen=false,spinTimer=0,gridMode='all',drag=null,noClick=0,onStage=false
const song=new Audio('lagoon.mp3'),sfx=new Audio('load.mp3')
song.loop=true;song.volume=.46;sfx.volume=.62
mix19?.media(song,'music');mix19?.media(sfx,'system')
const glyph=(path)=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+path+'</svg>'
const ico={list:glyph('<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>'),star:glyph('<path d="m12 2 3.1 6.3 7 1-5.1 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5.1-5 7-1Z"/>'),music:glyph('<path d="M9 18V6l12-3v12M9 10l12-3"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="15" rx="3" ry="2.5"/>'),left:glyph('<path d="m15 5-7 7 7 7"/>'),right:glyph('<path d="m9 5 7 7-7 7"/>')}
function syncTune(){
 let ok=page==='events'&&musicOn&&cfg.sound&&!document.hidden&&!spinTimer
 if(ok){song.volume=.46*(mix19?.volume('music')??1);song.play().catch(()=>{})}else song.pause()
 if($('tune')){$('tune').setAttribute('aria-pressed',musicOn&&cfg.sound);$('tune').setAttribute('aria-label',!cfg.sound?'Звук выключен в системе':musicOn?'Выключить музыку':'Включить музыку')}
}
function leaveShelf(){joining=false;clearTimeout(spinTimer);spinTimer=0;drag=null;song.pause();sfx.pause();if($('content'))$('content').replaceChildren()}
function eventView(){
 return '<div id="hall"><div id="tools"><button id="catalog">'+ico.list+' Каталог</button><button id="flagGame" aria-label="Избранное">'+ico.star+'</button><button id="tune">'+ico.music+'<i></i></button></div><div id="deck"><div class="rails"></div><div class="spot"></div><div id="ringBase"></div><div id="rack">'+shelf.map(pack).join('')+'</div><div id="track"><button id="prevGame" aria-label="Предыдущая игра">'+ico.left+'</button><div id="points"></div><button id="nextGame" aria-label="Следующая игра">'+ico.right+'</button></div></div><div id="sleeve" class="trim"><div id="liner"></div></div><div id="extra" hidden></div><button id="skipIntro" hidden>Пропустить　›</button></div>'
}
const editionArt=['label-agent.webp','label-fault.webp','label-customs.webp','label-royale.webp','label-spy.webp','label-cipher.webp','label-capture.webp','label-sabotage.webp']
const titles=[
 ['Миссия под прикрытием','ТАЙНЫЙ|АГЕНТ','Досье','Личная цель'],
 ['Четыре модуля. Одна команда.','СБОЙ|СИСТЕМЫ','2–8 игроков','4–5 минут'],
 ['Блеф в порту Хайнаня','КОНТРАБАНДА','За столом','Досмотр'],
 ['Ответ решает всё','ПРОТОКОЛ|60','Викторина','Выбывание'],
 ['Чужой за вашим столом','ШПИОН|ПРОТОКОЛА','4–8 игроков','5–12 минут'],
 ['Одно слово. Две команды.','ШИФРОВАЛЬЩИКИ','4–8 игроков','25 слов'],
 ['Битва за точки кампуса','ЗАХВАТ|КАМПУСА','Дома','Геолокация'],
 ['Кому можно доверять?','САБОТАЖ','Командная игра','30 минут']
]
shelf.forEach(g=>{g.paint=editionArt[g.i];g.ed=titles[g.i]})
const pair=(g)=>'--art:url('+g.paint+');--still:url('+g.img+');--ink:'+g.color+';--pos:50%'
function lettering(g){return '<span class="coverTitle">'+g.ed[1].split('|').map(txt=>'<b data-os-paint="font-size:'+Math.min(24,154/txt.length)+'cqw">'+txt+'</b>').join('')+'<strong>'+g.hz+'</strong></span>'}
const logo='<b class="zmark">Z</b>'
function jacket(g){
 return '<span class="printFront vol-'+g.key+'"><span class="artwork"></span><span class="etch"></span><span class="stripe">'+logo+'<b>ZHIDAO</b><small>PROTOCOL</small><i>海南</i></span>'+lettering(g)+'<span class="folio"><i>'+g.num+'</i><span>HN · 04　/　典藏版</span><b>光盘</b></span></span>'
}
function bind(g){return '<span class="binding"><i>'+logo+'</i><b>'+g.name+'</b><span>'+g.hz+'</span><strong>'+g.num+'</strong></span>'}
function rear(g){
 let desc=g.info.split(/ В демо| Демо| Здесь можно| Для знакомства/)[0]
 if(g.key==='royale')desc='Поднимись на сцену и выбери верный перевод. Ошибка прервёт серию ответов. Кто из участников продержится до финала?'
 if(g.key==='agent')desc='Изучи секретное досье. Найди своего человека и выполни миссию так, чтобы он не догадался о твоей роли.'
 return '<span class="printBack"><span class="backStrip">ZHIDAO　/　海南 <b>HN – 04 – '+g.num+'</b></span><span class="backScene"></span><strong class="headline">'+g.ed[0]+'</strong><span class="abstract">'+desc+'</span><span class="stamps"><b>'+g.ed[2]+'</b><b>'+g.ed[3]+'</b></span><span class="imprintBack">'+logo+'<span>ZHIDAO PROTOCOL<br>海南　·　典藏版</span><i></i></span></span>'
}
function discPrint(g){
 return '<span class="disc"><span class="dye"></span><span class="discBrand">ZHIDAO <small>04</small></span><span class="hubRing"></span><span class="dText">'+g.hz+'</span><span class="dNum">HN 04 — '+g.num+'</span></span>'
}
function booklet(g){return '<span class="guideCase"><span class="bookTitle">游戏手册　/　'+g.num+'</span><b>'+g.name+'</b><small>ZHIDAO　·　海南</small></span>'}
function caseBody(g,complete){
 return '<span class="jewel"><span class="spine">'+bind(g)+'</span><span class="edge"></span><span class="lip topLip"></span><span class="lip lowerLip"></span>'+(complete?'<span class="backCover">'+rear(g)+'</span>':'')+'<span class="tray"><span class="well"></span></span>'+discPrint(g)+'<span class="lid"><span class="poster">'+jacket(g)+'</span><span class="inside">'+booklet(g)+'</span></span></span>'
}
function pack(g){
 return '<button aria-label="Рассмотреть · '+g.name+'" class="box vol-'+g.key+'" data-num="'+g.i+'" data-os-paint="'+pair(g)+'">'+caseBody(g,false)+'</button>'
}
function updateInspect(k){
 const host=$('exhibit');if(!host)return
 host.dataset.face=k
 document.querySelectorAll('.views button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.face===k))
 $('clue').textContent=({front:'Проведи пальцем по коробке, чтобы повернуть её',back:'Оборот　·　Описание игры',inside:'Буклет и диск　·　Нажми на диск',disc:'Нажми на диск, чтобы вернуть его в футляр'})[k]
}
function showcase(){
 const g=shelf[picked]
 showExtra('Издание '+g.num+' / '+shelf.length,'<section id="exhibit" data-face="front" data-os-paint="'+pair(g)+'"><div class="showStage"><div class="turntable"><div class="model vol-'+g.key+'">'+caseBody(g,true)+'</div></div></div><div class="exControls"><h2>'+g.name+'</h2><div id="clue"></div><div class="views">'+[['front','Обложка'],['back','Оборот'],['inside','Внутри'],['disc','Диск']].map(([face,label])=>'<button data-face="'+face+'">'+label+'</button>').join('')+'</div><div class="gameBtns"><button class="how" id="book">Инструкция</button>'+(g.play?'<button class="gold" id="startDisc">'+g.button+' ›</button>':'<button class="gold" id="backRack">На полку ›</button>')+'</div></div></section>')
 $('extra').classList.add('viewing');updateInspect('front')
 const stage=q('.showStage'),obj=q('.turntable');let origin
 stage.onpointerdown=e=>{
  if(!e.isPrimary)return
  origin=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId);obj.classList.add('grab')
 }
 stage.onpointermove=e=>{
  if(!origin)return
  const dx=e.clientX-origin[0],dy=e.clientY-origin[1]
  obj.style.setProperty('--swing',Math.max(-95,Math.min(95,dx*.65))+'deg')
  obj.style.setProperty('--tip',Math.max(-15,Math.min(15,-dy*.21))+'deg')
 }
 stage.onpointercancel=()=>{origin=null;obj.classList.remove('grab');obj.removeAttribute('style')}
 stage.onpointerup=e=>{
  if(!origin)return
  let x=e.clientX-origin[0],y=e.clientY-origin[1],k=$('exhibit').dataset.face
  stage.onpointercancel()
  if(Math.abs(x)>44){updateInspect(k==='front'?'back':k==='back'?'front':k==='inside'?'disc':'inside');tone()}
  else if(Math.hypot(x,y)<10){
   if(k==='inside'&&e.clientX<stage.getBoundingClientRect().left+stage.offsetWidth*.48){infoCard();return}
   updateInspect(({front:'back',back:'inside',inside:'disc',disc:'inside'})[k]);tone()
  }
 }
}

function arrange(instant=false){
 const g=shelf[picked];$('hall').style.setProperty('--tint',g.color)
 q('#hall .spot').style.backgroundImage='url('+g.img+')'
 let boxes=document.querySelectorAll('.box')
 for(const el of boxes){
  const dist=(+el.dataset.num-picked+15)%10-5
  el.dataset.d=dist;el.disabled=Math.abs(dist)>1;el.tabIndex=dist===0?0:-1;el.setAttribute('aria-current',dist===0)
 }
 $('points').innerHTML='<b>'+g.num+'</b><span>'+shelf.map(a=>'<i class="'+(a.i===picked?'sel':'')+'"></i>').join('')+'</span>'+shelf.length
 $('liner').innerHTML='<div class="genre"><span class="'+(g.play?'ready':'look')+'">'+(g.play?'ДОСТУПНО':'СКОРО')+'</span>'+g.tag+'</div><h2 aria-live="polite">'+g.name+'</h2><div class="blurb">'+g.about+(g.play?'':' <b>Играть можно во время поездки.</b>')+'</div><div class="gameBtns">'+(g.play?'<button class="gold" id="startDisc">'+g.button+'　›</button>':'<button id="rules" class="gold">Рассмотреть коробку　›</button>')+'</div>'
 $('flagGame').setAttribute('aria-pressed',stars.has(g.key));save('shelf',g.key)
}
function moveBox(n){if(spinTimer||!$('extra').hidden)return;picked=(picked+n+10)%10;arrange()}
function closeExtra(){$('extra').classList.remove('viewing');$('extra').hidden=true;$('extra').innerHTML='';$('hall').classList.remove('dialogUp')}
function showExtra(label,body){
 $('extra').classList.remove('viewing')
 $('hall').classList.add('dialogUp')
 $('extra').innerHTML='<div class="extraTop"><button id="goShelf">'+ico.left+' Полка</button><b>'+label+'</b></div>'+body
 $('extra').hidden=false;$('extra').scrollTop=0
}
function infoCard(){
 const g=shelf[picked]
 showExtra('Об игре','<div class="manual"><img src="'+g.img+'" alt=""><small>'+g.hz+'　 /　 '+g.num+'</small><h2>'+g.name+'</h2><p>'+g.info+'</p>'+(g.play?'<button class="gold" id="startDisc">'+g.button+'　›</button>':'<p><b>Играть можно во время поездки.</b></p>')+'<button id="inspect" class="line">К коробке　›</button></div>')
}
function listGames(mode){
 gridMode=mode
 const games=shelf.filter(g=>mode==='all'||(mode==='live'?g.play:stars.has(g.key)))
 showExtra('Каталог　 /　 '+games.length,'<div id="filters">'+[['all','Все'],['live','Доступны'],['favorites','Избранное']].map(([key,t])=>'<button aria-pressed="'+(key===mode)+'" data-filter="'+key+'">'+t+'</button>').join('')+'</div><div class="catalogGrid">'+games.map(g=>'<button data-pick="'+g.i+'"><span class="miniature" data-os-paint="'+pair(g)+'">'+jacket(g)+'</span><small>'+(g.play?'▶　'+g.tag:'Обзор　·　'+g.hz)+'</small></button>').join('')+'</div>'+(!games.length?'<p>'+(mode==='live'?'Играть можно во время поездки.':'Нажми на звезду над коробкой, чтобы добавить игру сюда.')+'</p>':'')+(mode!=='favorites'?'<button id="bonus" class="line"><img alt="" src="nav-capsules.png?v=4f56986c69">Бонус　·　Капсулы<span>›</span></button>':''))
}
function eject(){
 if(!spinTimer||page!=='events')return
 clearTimeout(spinTimer);spinTimer=0
 if(joining){joining=false;openPanel('lounge');return}
 const g=shelf[picked];prevScreen=true
 if(eventsLive.live(g.key)){openLiveGame(eventsLive.open(g.key),g.key);return}
 launch(g.key)
}
function startDisc(){
 if(spinTimer||!shelf[picked].play)return
 closeExtra();if(!song.paused){let fading=setInterval(()=>{if(!spinTimer||song.paused||song.volume<.06){clearInterval(fading);if(spinTimer)song.pause()}else song.volume=Math.max(0,song.volume-.055)},37)}
 if(reduced.matches){spinTimer=-1;eject();return}
 $('hall').classList.add('unpack');$('skipIntro').hidden=false
 if(cfg.sound){sfx.currentTime=0;sfx.play().catch(()=>{})}
 spinTimer=setTimeout(eject,1680)
}
function initShelf(){
 arrange(true);syncTune()
 const deck=$('deck')
 deck.onpointerdown=e=>{if(e.target.closest('#track')||spinTimer||!e.isPrimary)return;drag={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId}}
 deck.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||spinTimer)return
  const dx=e.clientX-drag.x
  if(Math.abs(dx)>9){deck.setPointerCapture(e.pointerId);$('rack').style.transform='translateX('+Math.max(-58,Math.min(58,dx*.4))+'px)'}
 }
 deck.onpointercancel=()=>{drag=null;$('rack').style.transform=''}
 deck.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;$('rack').style.transform='';if(Math.abs(dx)>26&&Math.abs(dx)>Math.abs(dy)){noClick=performance.now()+260;tone();moveBox(dx<0?1:-1)}}
 $('hall').onclick=e=>{
  const b=e.target.closest('button');if(!b||!$('hall'))return
  if(spinTimer){if(b.id==='skipIntro')eject();return}
  if(b.dataset.face){updateInspect(b.dataset.face);return}
  if(b.dataset.num!==undefined){
   if(performance.now()<noClick)return
   if(+b.dataset.d)moveBox(+b.dataset.d);else showcase()
  }else if(b.dataset.filter)listGames(b.dataset.filter)
  else if(b.dataset.pick!==undefined){picked=+b.dataset.pick;closeExtra();arrange()}
  else switch(b.id){
   case 'catalog':listGames('all');break
   case 'prevGame':moveBox(-1);break
   case 'nextGame':moveBox(1);break
   case 'goShelf':closeExtra();break
   case 'tune':if(!cfg.sound){toast('Включи звук в разделе «Система»');break}musicOn=!musicOn;save('tune',musicOn);syncTune();break
   case 'flagGame':{const k=shelf[picked].key;if(stars.has(k))stars.delete(k);else stars.add(k);save('favs',[...stars]);b.setAttribute('aria-pressed',stars.has(k));break}
   case 'rules':showcase();break
   case 'book':infoCard();break
   case 'backRack':closeExtra();break
   case 'inspect':showcase();break
   case 'startDisc':startDisc();break
   case 'bonus':prevScreen=true;launch('cases');break
  }
 }
}
document.addEventListener('visibilitychange',syncTune)
document.addEventListener('keydown',e=>{
 if(page!=='events')return
 if(e.key==='Escape'&&!$('extra').hidden){closeExtra();e.stopImmediatePropagation()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveBox(e.key==='ArrowRight'?1:-1)}
})

// Local episode. Hainan wall time is real, trip entries are demonstration data.
icons.lounge=['Лобби',icons.royale[1]]
const dayMs=86400000, pad=n=>String(n).padStart(2,'0'), local=t=>new Date(t+28800000), hh=t=>local(t).toISOString().slice(11,16)
const anchor=Date.now(), startAt=Math.floor(anchor/60000)*60000+180000, episode=local(anchor).toISOString().slice(0,10)
let sheetDay=0,detail=-1,sky18=load('sky18',-1),weather=Math.max(0,sky18),real=null,chat='',joining=false,fromRoom=false,ringTimer,inviteAt=0,asked=load('asked'+episode,[]),seen=new Set(load('mail'+episode,[]))
const mailArt={boss:'architect.webp',desk:icons.inbox[1],agent:icons.agent[1],market:icons.mart[1],xiaozhi:'../assets/zero/contacts/xiaozhi.svg'}
const msgNames={boss:'Марк Альбертович',desk:'Штаб поездки',agent:'Личный канал',market:'Магазин'}
const quick=[['Как играть?','Увидишь слово и четыре перевода. Выбери верный. Для победы нужно шесть правильных ответов подряд.'],['Где встречаемся?','На этот раз играем с телефона. Оставайся на месте. Приглашение появится здесь.']]
function notes(){
 if(todayLive.active())return todayLive.notes()
 if(window.account19?.departure||window.account19?.over)return {}
 return {boss:[inviteAt?'Лобби «Протокола 60» открыто':'Скоро начнётся «Протокол 60»',inviteAt||anchor-120000],desk:['Расписание на сегодня готово',anchor-900000],agent:['Есть личное сообщение',anchor-1800000],market:['На витрине новые обои',anchor-2700000]}
}
function syncNotes(){
 let n=Object.keys(notes()).filter(k=>!seen.has(k)).length
 read=!n;$('ring').dataset.count=n;$('ring').classList.toggle('unread',!read);$('ring').setAttribute('aria-label','Входящие, непрочитанных '+n)
 window.account19?.mailBadge(todayLive.active()?n:0)
 let on=!!inviteAt
 q('.event h1').textContent='Протокол 60'
 q('.event .caption').textContent=on?'Лобби открыто · 8 игроков':'Начало в '+hh(startAt)+' · День 5'
 let b=q('.event .gold');b.removeAttribute('data-open');b.dataset.plan=on?'join':'today'
 b.innerHTML=(on?'Войти в лобби':'Открыть мой день')+' <span>❯</span>'
}
const monthRU=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря']
const daysRU=['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота']

// «Сегодня» с сервера: расписание поездки (itinerary) и срез игр сезона (today). Без сезона остаётся демо.
const todayLive=(()=>{
  let it=null, td=null, on=false, at=0, span=null
  const sid=()=>window.account19?.shop?.sid?.()||null
  const S=()=>span||{}
  const dn=d=>Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10))/864e5
  const iso=n=>new Date(n*864e5).toISOString().slice(0,10)
  const KIND={tour:'Экскурсия',lesson:'Урок',meal:'Питание',free:'Свободное время',other:'Событие'}
  const GAME={royale:'Протокол 60',sabotage:'Саботаж',smuggle:'Контрабанда',market:'Рынок Контрабанды'}
  const sgn=n=>n>0?'+'+n:String(n)
  const tries=n=>'+'+n+' '+(n===1?'попытка капсулы':n<5?'попытки капсул':'попыток капсул')
  const reward=f=>[f.rep?sgn(f.rep)+' REP':'',f.stars?sgn(f.stars)+'★':'',f.scans>0?tries(f.scans):''].filter(Boolean).join(' · ')
  const FEED={
    diary:f=>['Вожатый оценил дневник',reward(f)||'Оценка обновлена','desk'],
    prize:f=>['Приз: '+(GAME[f.game]||'игра'),reward(f),'agent'],
    trade:()=>['Обмен состоялся','Предмет уже в коллекции','market'],
    story:f=>['Награда за скрытые файлы',reward(f),'boss'],
    scans:f=>['Сяочжи: лови попытки капсул!','Их выдал вожатый · '+tries(f.scans),'xiaozhi'],
    rollcall:f=>['Ты отмечен на перекличке',reward(f)||'Запас капсул уже полон','desk'],
    staff:f=>f.stars<0||f.rep<0?['Сяочжи: баланс изменился','Поправка вожатого · '+reward(f),'xiaozhi']:['Сяочжи: лови награду!','Тебя отметил вожатый'+(reward(f)?' · '+reward(f):''),'xiaozhi']
  }
  const NOW=[
    [i=>i.key==='royale'&&i.state==='lobby',()=>['Протокол 60 · лобби открыто','Успей войти','royale']],
    [i=>i.key==='sabotage'&&i.state==='lobby',()=>['Саботаж · лобби открыто','Игра скоро начнётся','sabotage']],
    [i=>(i.key==='royale'||i.key==='sabotage')&&i.state==='running',i=>[(i.key==='royale'?'Протокол 60':'Саботаж')+' идёт','Игра уже началась',i.key]],
    [i=>i.key==='capture'&&i.state==='open',()=>['Захват кампуса · окно открыто','Выбери точку на карте','capture']],
    [i=>i.key==='agent'&&i.has_mission,()=>['Тайный агент','У тебя есть миссия на сегодня','agent']],
    [i=>i.key==='market'&&i.state==='open'&&!i.joined,i=>['Рынок Контрабанды открыт','Торгуют до '+i.close,'market']]
  ]
  const t={
    active:()=>on&&Boolean(sid()),
    fresh:()=>on&&Date.now()-at<30000,
    async sync(){
      if(!sid()){on=false;return}
      const api=window.account19.today
      const [a,b,c]=await Promise.all([api.itinerary(),api.snapshot(),api.seasons()])
      const mine=(c.items||[]).find(x=>x.id===sid())
      if(!mine)throw Error('season')
      span={id:mine.id,starts_on:mine.starts_on,ends_on:mine.ends_on}
      it=a;td=b;on=true;at=Date.now()
      document.body.classList.add('live19')
      let ids=[];try{ids=JSON.parse(localStorage.getItem('zhidao.today.seen.'+S().id)||'[]')}catch{}
      ids.forEach(k=>seen.add(k))
    },
    base(){const lo=dn(S().starts_on),hi=dn(S().ends_on);return Math.max(lo,Math.min(hi,dn(it.today)))},
    dateOf:o=>iso(t.base()+o),
    min:()=>dn(S().starts_on)-t.base(),
    max:()=>dn(S().ends_on)-t.base(),
    label:o=>'День '+(t.base()+o-dn(S().starts_on)+1)+' / '+(dn(S().ends_on)-dn(S().starts_on)+1),
    rows(o){
      const day=t.dateOf(o)
      return it.events.filter(e=>e.day===day).sort((a,b)=>a.start.localeCompare(b.start))
        .map(e=>[e.title,e.place||KIND[e.kind]||'',e.start+' – '+e.end+' · '+(KIND[e.kind]||'Событие')+(e.place?' · '+e.place:''),'ev',e.start])
    },
    upcoming(){return it.events.filter(e=>e.day>it.today||(e.day===it.today&&e.end>it.time)).sort((a,b)=>(a.day+a.start).localeCompare(b.day+b.start))[0]},
    urgent(){
      for(const [test,line] of NOW){const i=td.items.find(test);if(i)return line(i)}
      return null
    },
    hero(){
      const u=t.urgent(),e=t.upcoming()
      if(u){
        const g=shelf.find(x=>x.key===u[2])
        return `<section class="nextBox">${g?`<span>${slip(g)}</span>`:''}<div><small><i></i> СЕЙЧАС</small><h2>${u[0]}</h2><small>${u[1]}</small><button type="button" class="gold" data-live-game="${u[2]}">Открыть ›</button></div></section>`
      }
      if(e){
        const when=e.day===it.today?(e.start<=it.time?'Сейчас · '+e.start:'Сегодня · '+e.start):e.day.slice(8,10)+'.'+e.day.slice(5,7)+' · '+e.start
        return `<section class="nextBox"><div><small><i></i> ДАЛЬШЕ</small><h2>${e.title}</h2><small>${when}${e.place?' · '+e.place:''}</small></div></section>`
      }
      return `<section class="nextBox"><div><small><i></i> СЕГОДНЯ</small><h2>Свободный день</h2><small>Новое событие появится здесь</small></div></section>`
    },
    feed(){
      return td.feed.filter(f=>FEED[f.kind]).map(f=>{const [title,note,art]=FEED[f.kind](f);return {key:'f'+f.id,title,note,art,at:f.at}})
    },
    notes(){
      return Object.fromEntries(t.feed().map(f=>[f.key,[f.title+(f.note?' · '+f.note:''),Date.parse(f.at)||Date.now()]]))
    },
    mail(){
      const rows=t.feed(),n=rows.filter(f=>!seen.has(f.key)).length
      const name=document.getElementById('name19')?.textContent||'Игрок'
      const time=iso8=>{const d=new Date(Date.parse(iso8)+288e5);return d.toISOString().slice(11,16)}
      return `<div class="mail14"><div class="id14">${badge()}<span>${name}<small><i></i> На связи　·　海南</small></span></div><div class="mailFolder"><div class="mailHead">${envelope} Что нового <button data-plan="readAll" ${n?'':'disabled'}>${n?'Прочитать все':'Все прочитано'}</button></div>
 ${rows.length?rows.map(f=>`<button class="mailRow ${seen.has(f.key)?'opened':''}" data-plan="seen_${f.key}">${portrait(f.art)}<span><b>${f.title}</b><small>${f.note||'Подробности в приложении'}</small></span><time>${time(f.at)}<i></i></time></button>`).join(''):'<p class="free19">Пока ничего нового. Здесь появятся оценки дневника, призы и попытки капсул.</p>'}</div>${navTabs(true)}</div>`
    },
    persist(){try{localStorage.setItem('zhidao.today.seen.'+S().id,JSON.stringify([...seen].filter(k=>/^f\d+$/.test(k))))}catch{}}
  }
  return t
})()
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
 if(todayLive.active())return todayLive.rows(sheetDay)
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
const clockFace=`<div class="wrist" aria-label="Время Хайнаня"><div class="dial">${Array.from({length:60},(_,i)=>`<i data-os-paint="transform:rotate(${i*6}deg)"></i>`).join('')}<b>12</b><b>3</b><b>6</b><b>9</b><small>海南</small><u id="hrs"></u><u id="mins"></u><u id="secs"></u></div></div>`
const envelope=glyph('<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>')
const skyNames=['Ясно','Облачно','Дождь']
function sky(){
 const show=real?real.sky:weather
 return `<div class="sky sky${show} ${isNight17()?'moon17':''}">${clockFace}<div class="localHour"><strong id="hnTime">${hh(Date.now())}</strong><span>Линшуй · 陵水</span></div><button data-plan="weather" aria-label="${real?'Погода в Линшуе':'Сменить небо на обоях'}"><span class="meteo"><i></i><b></b><u></u></span><strong>${real?real.temp+'°':wx17[show]}</strong><small>${skyNames[show]}</small></button></div>`
}
function slip(g=shelf[3]){return `<span class="dvd" data-os-paint="${pair(g)}">${jacket(g)}</span>`}
function flipPage(){
 let live=todayLive.active(),d=live?new Date(todayLive.dateOf(sheetDay)+'T00:00:00Z'):local(anchor+dayMs*sheetDay),rows=agenda()
 return `<div class="paperDay"><div class="binders"><i></i><i></i><i></i><i></i></div>
 <div class="calendarHead"><button data-plan="prev" aria-label="Предыдущий день" ${(live?sheetDay<=todayLive.min():sheetDay===-4)?'disabled':''}>${ico.left}</button>
 <button data-plan="today" class="leaf"><span class="squareDate">${pad(d.getUTCDate())}</span><span><b>${daysRU[d.getUTCDay()]}</b><small>${d.getUTCDate()} ${monthRU[d.getUTCMonth()]}</small></span><em>${live?todayLive.label(sheetDay):'День '+(5+sheetDay)+' / 7'}</em></button><button data-plan="next" aria-label="Следующий день" ${(live?sheetDay>=todayLive.max():sheetDay===2)?'disabled':''}>${ico.right}</button></div>
 ${detail<0?(live&&!rows.length?'<div class="explain"><div>На этот день ничего не запланировано.</div></div>':'')+rows.map(([name,place,desc,k,t],i)=>`<button class="slot ${k==='invite'?'focusRow':''}" data-plan="item${i}"><time>${t}</time><i></i><span>${name}<small>${place}</small></span>${ico.right}</button>`).join(''):itemDesc(rows[detail])}</div>`
}
function itemDesc([name,place,desc,k,t]){
 return `<div class="explain"><button data-plan="list">‹ Расписание</button><b>${t}　${name}</b><small>${place}</small><div>${desc}</div>${k==='ev'?'':`<button data-plan="${k}">${({private:'К сообщению',profile:'Мой пропуск',rating:'Рейтинг',invite:inviteAt?'Войти в лобби':'Приглашение в демо'})[k]||'Открыть демо'}　›</button>`}</div>`
}
function invitation(){
 if(todayLive.active())return todayLive.hero()
 return `<section class="nextBox"><button data-plan="case" aria-label="Коробка Протокол 60">${slip()}</button><div><small><i></i> ${inviteAt?'ЛОББИ ОТКРЫТО':'ДО ИГРЫ'} <strong id="remain">${inviteAt?'8 игроков':remaining()}</strong></small><h2>Протокол 60</h2><button class="gold" data-plan="invite">${inviteAt?'Войти в лобби':'Получить приглашение'} ›</button></div></section>`
}
function navTabs(inbox){
 return `<div class="tabs14"><button data-plan="today" aria-pressed="${!inbox}"><img src="${icons.day[1]}" alt="">Мой день</button><button data-plan="mail" aria-pressed="${inbox}">${envelope} Входящие ${read?'':'<i>'+Object.keys(notes()).filter(k=>!seen.has(k)).length+'</i>'}</button></div>`
}
function departureView(){
 const from=window.account19.departure.from
 return `<div class="departure19" data-countdown>${window.account19.countdown('出发　·　ДО ПОЕЗДКИ НА ХАЙНАНЬ')}
 <section data-arrived hidden><strong>Летим на Хайнань!</strong></section>
 <p><b>${+from.slice(8,10)} ${monthRU[+from.slice(5,7)-1]}</b><br>Когда поездка начнётся, здесь появится расписание на каждый день.</p></div>`
}
function organizer(){if(!todayLive.active()&&window.account19?.departure)return departureView()
 return `<div class="agenda14"><div class="left14">${sky()}<div class="flipSlot">${flipPage()}</div></div><div class="right14">${invitation()}${navTabs(false)}</div></div>`}
function remaining(){let n=Math.max(0,Math.ceil((startAt-Date.now())/1000));return pad(Math.floor(n/60))+':'+pad(n%60)}
function tickDay(){return;
 if(!inviteAt&&Date.now()>=startAt)announce()
 if(page!=='day'||!$('hrs'))return
 let d=local(Date.now()),s=d.getUTCSeconds(),m=d.getUTCMinutes(),h=d.getUTCHours()
 $('hnTime').textContent=hh(Date.now())
 ;[h*30+m/2,m*6+s/10,s*6].forEach((a,i)=>$( ['hrs','mins','secs'][i]).style.transform='rotate('+a+'deg)')
 if(!inviteAt)$('remain').textContent=remaining()
}
setInterval(tickDay,1000)
setInterval(()=>{
 if(!todayLive.active()||page!=='day'||!$('hrs'))return
 const d=local(Date.now()),sec=d.getUTCSeconds(),m=d.getUTCMinutes(),h=d.getUTCHours()
 $('hnTime').textContent=hh(Date.now())
 ;[h*30+m/2,m*6+sec/10,sec*6].forEach((a,i)=>$(['hrs','mins','secs'][i]).style.transform='rotate('+a+'deg)')
},1000)
setInterval(()=>{
 if(!todayLive.active()||document.hidden||!['day','inbox'].includes(page)||detail>=0)return
 todayLive.sync().then(()=>{if(['day','inbox'].includes(page))redrawPlan()},()=>{})
},60000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tickDay()})
// Счётчик наград на рабочем столе: account.js зовёт после входа и каждого обновления кошелька.
let mailOf=0
window.bell19=who=>{
 if(['day','inbox'].includes(page)||(todayLive.fresh()&&mailOf===who))return
 mailOf=who
 todayLive.sync().then(syncNotes,()=>{})
}
function portrait(k){return `<span class="photo14 ${k}"><img src="${mailArt[k]}" alt=""></span>`}
function messenger(){
 if(todayLive.active())return todayLive.mail()
 if(window.account19?.departure)return `<div class="departure19"><p><b>Писем пока нет</b><br>Они появятся, когда начнётся поездка.</p></div>`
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
function markSeen(k){seen.add(k);if(todayLive.active())todayLive.persist();else save('mail'+episode,[...seen]);syncNotes()}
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
 box.innerHTML=`<button data-plan="join">${portrait('boss')}<span><small>Марк Альбертович　·　Демо</small><b>Протокол 60</b><strong>Войти в лобби　›</strong></span></button><button data-plan="dismiss" aria-label="Закрыть уведомление">×</button>`
 box.hidden=false;clearTimeout(ringTimer);ringTimer=setTimeout(dismissPop,9500);if(!quiet)play19(inviteAt?'invite':'announce')
}
function plannerClick(e){
 let b=e.target.closest('[data-plan]')
 if(!b){if(e.target.closest('button'))dismissPop();return false}
 if(animating)return true
 let k=b.dataset.plan
 if(k!=='dismiss'&&k!=='join')tone()
 dismissPop()
 if(k==='dismiss')return true
 if(k==='weather'){if(real){toast(weatherLine());return true}sky18=weather=(weather+1)%3;save('sky18',sky18);syncClimate17();q('.sky').outerHTML=sky();tickDay()}
 else if(k==='today'){sheetDay=0;detail=-1;goPlanner('day')}
 else if(k==='prev'||k==='next'||k==='list'||k.startsWith('item')){
 sheetDay=Math.max(todayLive.active()?todayLive.min():-4,Math.min(todayLive.active()?todayLive.max():2,sheetDay+(k==='next'?1:k==='prev'?-1:0)));detail=k.startsWith('item')?+k.slice(4):-1
 q('.flipSlot').innerHTML=flipPage()
 if(!reduced.matches)q('.paperDay').animate([{transform:'perspective(680px) rotateX(-54deg)',opacity:.44},{transform:'none',opacity:1}],{duration:325,easing:'ease-out'})
 }
 else if(k==='mail'){chat='';goPlanner('inbox')}
 else if(k==='readAll'){Object.keys(notes()).forEach(markSeen);redrawPlan()}
 else if(k.startsWith('seen_')){markSeen(k.slice(5));redrawPlan()}
 else if(k==='private'||k.startsWith('chat')){play19('message');chat=k==='private'?'agent':k.slice(4);markSeen(chat);goPlanner('inbox')}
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

// Hainan personal drive. Keep the two local game ledgers independent.
const firstStock=['wp_live_market','fr_jade','snd_arcade','wp_live_karst','fr_gold','walk']
const capKey='os-account19-capsule'
let capsule
try{capsule=JSON.parse(localStorage.getItem(capKey))}catch{}
capsule??={scans:7,stars:0,guard:0,items:{},log:[]}
window.capsuleStore={
 getItem(){return JSON.stringify(capsule)},
 setItem(key,value){capsule=JSON.parse(value);syncCups();try{localStorage.setItem(capKey,value)}catch{}}
}
function chipArt(code){
 const name={red_dragon:'honglong',netwatch:'wangluoshouwei'}[code.slice(8)]||code.slice(8)
 return '../assets/implants/'+name+'.webp'
}
const implants={qilin:'Цилинь 麒麟',caishen:'Цайшэнь 财神',guanxi:'Гуаньси 关系',panda:'Панда 熊猫',shaolin:'Шаолинь 少林',linguasoft:'Linguasoft 口才',red_dragon:'Красный Дракон 红龙',terracota:'Терракота 兵马俑'}
const upgradedChips={zhuque:'Чжуцюэ 朱雀',jinchan:'Цзинь Чань 金蟾',mianzi:'Мяньцзы 面子',koi:'Кои 锦鲤',taiji:'Тайцзи 太极',biancai:'Бяньцай 辩才'}
const entryNames={empty:'Пустая миска риса',small:'+30 ★',medium:'+60 ★',jackpot:'+100 ★',scan:'+1 сканирование',fate_guard:'Гарант судьбы',walk:'+30 минут свободы'}
const gems={legend_dragon:'#ff3b24',legend_terra:'#ff9a2e',chrome:'#d8f2ff',gold:'#ffb52d',jade:'#20ffc1',neon:'#ff34c9',pixel:'#a0ff32',aqua:'#18dfff',shell:'#ffb6d9',fern:'#7be08a',sunset:'#ff8f5a',saturn:'#8fb4ff',lantern:'#ff5964',sun:'#ffd23f',cup:'#ffd54a',agent:'#c9a227',architect:'#b86a00',veteran:'#c9a54b',trip_cup:'#ffe066',aurora:'#b48cff'}
const folders={
 wallpaper:['Обои','壁纸','#11aaff'],frame:['Рамки','相框','#00b592'],sounds:['Звуки','声音','#a267ed'],
 coupons:['Купоны','优惠券','#ff8531'],chips:['Импланты','芯片','#397bf0'],discs:['Диски','光盘','#ff4e73']
}
let fileScroll15=0,dir='',selected='',via='',ownedOnly=false,fromFiles=false,purchaseCode='',pins=load('pinned15',[]),fileScroll=0,baseScroll=0,compactFiles=load('layout15',false)
const extras={bag:['Мои покупки','购买'],pins:['Избранное','收藏'],log:['Капсулы','记录']}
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
 if(k==='chips'){
  const have=id=>capsule.items['implant_'+id]||0
  return Object.entries(implants).map(([id,title],i)=>({id:'implant_'+id,title,k,qty:have(id),legend:i>5}))
   .concat(Object.entries(upgradedChips).filter(([id])=>have(id)).map(([id,title])=>({id:'implant_'+id,title,k,qty:have(id),upgraded:true})))
 }
 if(k==='coupons')return [{id:'walk',title:'+30 минут свободы',k,qty:coupons19()}]
 let items=Object.values(catalog).filter(a=>a.slot===k&&(a.price>0||a.kind==='award')).map(a=>({k,award:a.kind==='award',id:a.code,title:a.name_ru.replace('Звуки ','').replace(/[«»]/g,''),qty:shop?.bag?.[a.code]||0,price:a.price,cn:a.note_ru}))
 if(k==='wallpaper')items.unshift(...baseNames.map((title,n)=>({id:'base'+n,k,title,qty:1,base:n})))
 return items
}
function findFile(id){for(let k of Object.keys(folders)){let a=fileItems(k).find(x=>x.id===id);if(a)return a}}
// В поездке сервер отдаёт все купоны сразу: и купленные, и из капсул. Складывать второй раз нельзя.
function coupons19(){return (shop?.bag?.walk||0)+(shopLive.active()?0:capsule.items.walk||0)}
function equipped15(a){if(a.k==='chips')return chipsLive.worn(a.id)
 return a.base!=null?!equip().wallpaper&&a.base===cfg.base:equip()[a.k]===a.id}
function state15(a){return equipped15(a)?(a.k==='chips'?'Вставлен':'Применено'):a.k==='discs'?(a.g.play?'Демо':'Обзор'):a.k==='chips'?(chipsLive.worn(a.id)?'Вставлен':a.qty?'В коллекции × '+a.qty:a.legend?'Легендарный':'Редкий'):a.k==='coupons'?'Получено × '+a.qty:a.base!=null?'Системные':a.award?'Награда':a.qty?'Куплено':a.price+' ★'}
function art15(a){
 let k=a.k,id=a.id
 if(k==='wallpaper'){
  const base=a.base??2
  return `<span class="wall15" data-os-paint="background-image:url(${landscapes[base]})"><canvas data-wall="${id}" data-base="${base}" width="140" height="240"></canvas></span>`
 }
 if(k==='discs')return slip(a.g)
 if(k==='frame')return `<span class="frame15 ${id}" data-os-paint="--gem:${gems[id.slice(3)]}">${badge()}</span>`
 if(k==='chips')return `<span class="chip15"><img src="${chipArt(id)}" alt=""></span>`
 if(k==='coupons')return '<span class="ticket15"><i>海南　体验券</i><b>+30</b><strong>МИНУТ</strong><u></u></span>'
 return `<span class="sound15 ${id}"><i>♫</i><span>${Array.from({length:16},(_,i)=>`<u data-os-paint="--n:${i};height:${Math.floor(31+57*Math.abs(Math.sin((i+id.length)*1.343)))}%"></u>`).join('')}</span></span>`
}
let tileFrame15=0
function drawTiles(){
 cancelAnimationFrame(tileFrame15)
 if(page!=='files')return
 const tiles=Array.from(document.querySelectorAll('canvas[data-wall]'))
 function drawNext(){
  if(page!=='files')return
  while(tiles.length){
   const el=tiles.shift()
   if(!el.isConnected)continue
   const key=el.dataset.wall
   el.height=Math.max(86,Math.round(140*el.clientHeight/Math.max(1,el.clientWidth)))
   paint(0,{el,key,base:+el.dataset.base})
   if(tiles.length)tileFrame15=requestAnimationFrame(drawNext)
   break
  }
 }
 tileFrame15=requestAnimationFrame(drawNext)
}
window.addEventListener('resize',drawTiles)
function folderIcon(k){
 const pics={wallpaper:'<i></i><i></i>',frame:art15({k:'frame',id:'fr_gold'}),chips:art15({k:'chips',id:'implant_qilin'}),sounds:'<i>♫</i><i>♪</i>',coupons:art15({k:'coupons'}),discs:'<i></i>'+slip(shelf[0])}
 return `<span class="pocket15 ${k}" data-os-paint="--h:${folders[k][2]}"><span class="shadow15"></span><span class="rear15"></span><span class="insert15">${pics[k]}</span><span class="flap15"><span>${folders[k][1]}</span><b></b></span></span>`
}
function btn15(k,label,cl='',title=''){return `<button data-file="${k}" class="${cl}" ${title?'aria-label="'+title+'"':''}>${label}</button>`}
function nav15(){
 let label=dir?(folders[dir]||extras[dir])[0]:'Личный диск'
 return `<div class="nav15">${btn15(dir?'back':'exit',fileIcons.back,'','Назад')}${btn15('root',fileIcons.home,'','Мои вещи')}<b>${label}</b>${dir==='log'?'':btn15('layout',compactFiles?fileIcons.cells:fileIcons.lines,'','Сменить вид')}${btn15('pins',fileIcons.star,pins.length?'starred':'','Избранное')}</div>`
}
function overview15(){
 const all=Object.entries(folders),styles=['wallpaper','frame','sounds'].flatMap(fileItems),cnt=styles.filter(i=>i.qty).length
 const quick=pins.length?fileItems('pins').slice(0,4):[fileItems('wallpaper').find(equipped15),findFile('fr_jade'),findFile('snd_arcade'),findFile('cd3')].filter(Boolean)
 return `<button class="drive15" data-file="dir-bag" aria-label="Мои покупки"><div>${badge()}</div><section><b>Хайнань <span>海南</span></b><small>Оформление　${cnt} из ${styles.length}</small><i><u data-os-paint="width:${100*cnt/styles.length}%"></u></i></section><span class="bag15"><img src="${icons.mart[1]}" alt="">Покупки ›</span></button>
 <div class="dirGrid15">${all.map(([k,[name,,color]])=>{
 const n=fileItems(k).filter(a=>a.qty).length
 const desc=k==='coupons'?fileItems(k)[0].qty+' шт.':k==='discs'?'10 изданий':n+' из '+fileItems(k).length
 return btn15('dir-'+k,folderIcon(k)+`<span class="lbl15"><b>${name}</b><small>${desc}</small></span>`)
 }).join('')}</div>
 <section class="quick15"><div><b>${pins.length?'Избранное':'Быстрый доступ'}</b>${btn15('log','История капсул ›')}</div><div>${quick.map(a=>btn15('open-'+a.id,art15(a),'',a.title)).join('')}</div></section>`
}
function fileList(){
 if(dir==='log')return journal15()
 let all=fileItems(dir),filter=!['pins','discs','coupons','bag'].includes(dir),items=all.filter(a=>!filter||!ownedOnly||a.qty)
 return `<div class="body15">${filter?`<div class="switch15">${btn15('all','Все · '+all.length,!ownedOnly?'on':'')}${btn15('owned','Мои · '+all.filter(i=>i.qty).length,ownedOnly?'on':'')}</div>`:''}
 ${items.length?`<div class="items15">${items.map(a=>btn15('open-'+a.id,`<span class="thumb15">${art15(a)}${!a.qty?fileIcons.lock:equipped15(a)?fileIcons.check:''}</span><span class="lbl15"><b>${a.title}</b><small>${state15(a)}</small></span>`)).join('')}</div>`:`<div class="vacant15">${dir==='pins'?fileIcons.star:dir==='bag'?'<img src="'+icons.mart[1]+'" alt="">':folderIcon(dir)}<b>${dir==='pins'?'Здесь будет избранное':'Пока пусто'}</b>${dir==='pins'?'Открой предмет и нажми звезду, чтобы сохранить его здесь.':dir==='bag'?'Здесь будут покупки из автомата. Открыть витрину можно кнопкой «Магазин» внизу.':'Переключись на «Все», чтобы посмотреть доступные предметы.'}</div>`}</div>`
}
function journal15(){
 return `<div class="body15"><div class="fig15"><span>Сканы<b>${capsule.scans} / 7</b></span><span>Звёзды капсул<b>${capsule.stars} ★</b></span><span>Гаранты<b>${capsule.guard}</b></span></div>
 <div class="log15">${capsule.log.length?capsule.log.map(({code,guarded},i)=>{
 let a=findFile(code),name=a?.title||entryNames[code]||'Сканирование'
 let label=`<small>${pad(i+1)}</small><span>${name}${guarded?' · Гарант':''}</span>`
 return a?btn15('open-'+a.id,label+ico.right):'<div>'+label+'</div>'
 }).join(''):'<div class="vacant15"><img src="'+icons.cases[1]+'" alt=""><b>Первый скан впереди</b>Здесь будут последние 40 открытий.</div>'}</div></div>`
}
function display15(a){
 let art=art15(a)
 if(a.k==='wallpaper')art=`<span class="mock15">${art}<i>${hh(Date.now())}</i>${['day','events','mart','files'].map((n,i)=>'<img src="'+icons[n][1]+'" class="p'+i+'" alt="">').join('')}<b>海南</b></span>`
 if(a.k==='frame')art=`<div class="badge15">${art}<b>${esc16(document.getElementById('name19')?.textContent||'Игрок 07')}</b><small>海南　/　04</small></div>`
 if(a.k==='discs')art='<span class="box15">'+art+'</span>'
 return art
}
let askChip=''
function detail15(a){
 const k=a.k,on=equipped15(a),fav=pins.includes(a.id)
 let msg='',act='',text='',tag=state15(a)
 if(k==='discs'){
  msg=a.g.about;text='Рассмотреть коробку';act='inspect'
 }else if(k==='chips'){
  msg='<b>'+(a.legend?'Легендарный':a.upgraded?'Улучшенный':'Редкий')+' имплант.</b> '+chipsLive.text(a.id)+(a.legend&&chipsLive.perks()?'<br><br>'+chipsLive.perks():'')+(!a.legend&&a.qty?'<br>Одновременно работает один такой имплант и один легендарный.':'')
  act='cases';text='Открыть капсулы'
  if(!a.qty)msg+='<br>Может выпасть из капсулы.'
  else if(!chipsLive.active())msg+='<br>Импланты заработают в поездке.'
  else if(chipsLive.worn(a.id))msg+='<br>Вставлен и работает.'
  else if(chipsLive.locked(a.legend))msg+='<br>Сегодня имплант уже меняли. Другой — завтра.'
  else if(chipsLive.text(a.id)){act='wear';text=askChip===a.id?'Точно вставить':'Вставить';if(askChip===a.id)msg+='<br>Поменять можно будет только завтра.'}
 }else if(k==='coupons'){
  msg='У тебя '+coupons19()+'. Покажи вожатому, когда хочешь погулять: он погасит один купон. В магазине — не больше одного в день.'
  act='mart';text='В магазин · 120 ★'
 }else{
  msg=a.base===3?'Освещение, погоду и цвет панелей можно менять в «Системе».':a.base!=null?'Стандартный фон рабочего стола.':a.cn.replace(/^.*?: /,'').replace(/^./,s=>s.toUpperCase())
  if(a.award&&!a.qty){act='back';text='К списку'}
  else if(a.qty){act=on&&a.base!=null?'exit':'equip';text=on?(a.base!=null?'На рабочий стол':'Снять'):'Применить'}
  else{act='mart';text=(shop?.day||firstStock).includes(a.id)?'На витрину · '+a.price+' ★':'Открыть магазин';if(!(shop?.day||firstStock).includes(a.id))msg+=' Сегодня вне витрины.'}
 }
 return `<div class="detail15"><section class="show15 ${k}"><div class="turn15">${display15(a)}</div>${btn15('pin',fileIcons.star,fav?'pin15 starred':'pin15',fav?'Убрать из избранного':'Добавить в избранное')}
 ${peer15().length>1?btn15('prev',ico.left,'l15','Предыдущий предмет')+btn15('next',ico.right,'r15','Следующий предмет'):''}</section>
 <section class="info15"><small>${folders[k][0]}　/　${tag}</small><h2>${a.title}</h2><div>${msg}</div>
 <div class="act15">${k==='sounds'?btn15('listen',fileIcons.play,'','Прослушать'):on&&act!=='exit'&&k!=='chips'?btn15('exit',fileIcons.home,'','На рабочий стол'):''}${btn15(act,text,'gold')}</div></section></div>`
}
function peer15(){
 if(dir==='log'||dir==='pins'&&!pins.includes(selected))return []
 return fileItems(dir).filter(a=>!ownedOnly||a.qty)
}
function foldersView(){
 let body=selected?detail15(findFile(selected)):dir?fileList():overview15()
 let foot=selected?'':`<div class="dock15">${btn15('mart','<img src="'+icons.mart[1]+'" alt=""> Магазин')}${btn15('cases','<img src="'+icons.cases[1]+'" alt=""> Капсулы')}</div>`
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
 if(k==='wear'&&a){
  if(askChip!==a.id){askChip=a.id;refresh15(y);return true}
  askChip=''
  chipsLive.wear(a.id).then(()=>{update();if(page==='files'){refresh15(y);play19(a.upgraded?'upgrade':'module')}toast('Вставлен · '+a.title)},e=>toast(e.message))
  return true
 }
 askChip=''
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
  const live=shopLive.active()&&shop
  const next=live?{...shop,equipped:{...shop.equipped}}:shop, wornBefore=live&&shop.equipped[a.k]
  if(a.base!=null){cfg.base=a.base;save('prefs',cfg);if(next)delete next.equipped.wallpaper}
  else if(next&&next.bag[a.id]){
   if(equipped15(a))delete next.equipped[a.k]
   else next.equipped[a.k]=a.id
  }
  if(live){if((next.equipped[a.k]||'')!==(wornBefore||''))shopLive.wear(a.k,next.equipped[a.k])}
  else if(shop)save('shop',shop)
  syncCups();update();refresh15();toast(equipped15(a)?'Применено · '+a.title:'Снято · '+a.title)
 }
 return true
}
document.addEventListener('keydown',e=>{
 if(page==='files'&&selected&&['ArrowLeft','ArrowRight'].includes(e.key))switch15(e.key==='ArrowLeft'?-1:1)
})

// Parametric trophy meshes, local coordinates in the display case.
function trophyMesh(id){
 const sin=Math.sin,cos=Math.cos,PI=Math.PI,tau=PI*2
 const G=[1,.68,.15],S=[.82,.92,1],N=[.04,.11,.22],J=[.025,.86,.64],R=[1,.105,.05],B=[.04,.65,1],V=[.65,.26,1],D=[.45,.19,.035]
 let data=[]
 const sub=(a,b)=>a.map((v,i)=>v-b[i])
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
 const unit=a=>a.map(x=>x/(Math.hypot(...a)||1))
 const tri=(c,p,q,r,n,m,s)=>{
  let h=n||unit(cross(sub(q,p),sub(r,p)))
  data.push(...p,...h,...c,...q,...(m||h),...c,...r,...(s||h),...c)
 }
 function quad(c,p,q,r,s,n,m,o,l){tri(c,p,q,r,n,m,o);tri(c,p,r,s,n,o,l)}
 function revolve(c,profile,sides=64,off=0,z=0){
  for(let j=1;j<profile.length;j++){
   let [y0,r0]=profile[j-1],[y1,r1]=profile[j]
   const f=(x,y,r)=>[sin(x)*r,y,z+cos(x)*r]
   const n=x=>unit([(y1-y0)*sin(x),r0-r1,(y1-y0)*cos(x)])
   for(let i=0;i<sides;i++){
    let a=i*tau/sides+off,b=a+tau/sides,h=sides>18?n(a):n((a+b)/2),k=sides>18?n(b):h
    quad(c,f(a,y0,r0),f(b,y0,r0),f(b,y1,r1),f(a,y1,r1),h,k,k,h)
   }
  }
 }
 function tube(c,path,r0=.04,steps=48){
  let prev
  for(let i=0;i<=steps;i++){
   let t=i/steps,p=path(t),dir=unit(sub(path(t+.0002),path(t-.0002))),u=unit(cross(dir,[0,0,1])),v=cross(dir,u)
   let ring=Array.from({length:13},(_,j)=>{
    let n=u.map((a,k)=>a*cos(tau*j/12)+v[k]*sin(tau*j/12))
    return [p.map((a,k)=>a+r0*n[k]),n]
   })
   if(prev)for(let j=0;j<12;j++){
    const [[a,h],[b,k],[d,l],[e,m]]=[prev[j],prev[j+1],ring[j+1],ring[j]]
    quad(c,a,b,d,e,h,k,l,m)
   }
   prev=ring
  }
 }
 function loop(c,y,r,z=0,w=.04,angle=0,tilt=0){
  tube(c,t=>{let x=r*cos(t*tau),b=r*sin(t*tau)
   return [x*cos(angle)-b*cos(tilt)*sin(angle),y+x*sin(angle)+b*cos(tilt)*cos(angle),z+b*sin(tilt)]},w,80)
 }
 function orb(c,x,y,z,r){
  let p=data.length
  revolve(c,Array.from({length:19},(_,i)=>[y-r*cos(PI*i/18),r*sin(PI*i/18)]),36,0,z)
  for(let j=p;j<data.length;j+=9)data[j]+=x
 }
 function star(c,x,y,z,r,l=5){
  const pt=(i,d)=>[x+r*(i%2?.49:1)*sin(i*PI/l),y+r*(i%2?.49:1)*cos(i*PI/l),z+d]
  for(let i=0;i<l*2;i++){
   tri(c,[x,y,z+r*.38],pt(i+1,.035),pt(i,.035))
   tri(c,[x,y,z-r*.38],pt(i,-.035),pt(i+1,-.035))
   quad(D,pt(i,.035),pt(i+1,.035),pt(i+1,-.035),pt(i,-.035))
  }
 }
 const metal=[G,S,G,S,G,G,S,G,G,S,G,S,S,G,G,S,G,G,G,S,G,S,G,G,S,G,G,S,G,G,S,G,G,S,G,G,G,S,S,G][id],accent=[J,B,R,V,B,R,J,J,R,V,R,B,J,V,R,J,B,R,B,V,J,R,J,V,B,R,R,B,J,V,R,J,J,B,R,J,R,B,V,R][id]
 revolve(N,[[-1.14,0],[-1.14,.63],[-1.09,.68],[-1.04,.68],[-1,.61],[-.84,.55],[-.79,.53],[-.79,0]],12,PI/12)
 revolve(metal,[[-1.1,.686],[-1.07,.7],[-1.03,.7],[-1.01,.64]],12,PI/12)
 revolve(accent,[[-1,.617],[-.963,.607]],12,PI/12)
 revolve(metal,[[-.84,.59],[-.79,.59],[-.74,.52],[-.74,0]],48)
 revolve(N,[[-.74,.48],[-.69,.41],[-.69,0]])
 revolve(metal,[[-.7,.426],[-.65,.41],[-.63,.3],[-.63,0]])
 for(let i=0;i<3;i++)star(i===1?G:S,(i-1)*.17,-.906,.575,.063)
 if(id===0){
  // Jade compass
  for(let d of [-1,1])tube(G,t=>[d*(.21+.54*t),-.65+.64*t+.06*sin(PI*t),0],.065)
  loop(G,.29,.79,0,.053);loop(J,.29,.681,0,.1);loop(G,.29,.575,0,.028)
  for(let j=0;j<24;j++){let a=tau*j/24;orb(G,.69*sin(a),.29+.69*cos(a),.091,j%6?.026:.056)}
  star(G,0,.29,0,.62,4);orb(J,0,.29,.198,.125)
 }else if(id===1){
  // Six-sided ice crystal
  revolve(S,[[-.65,.31],[-.52,.32],[-.46,.23],[-.46,0]])
  revolve(B,[[-.54,.18],[.05,.52],[.71,.46],[1.13,0]],6)
  for(let d of [-1,1])for(let i=0;i<3;i++){
   let x=.7-.1*i
   tube(i===1?G:S,t=>[d*(.13+x*t),-.58+t*(1.14-i*.18),.18+.25*sin(t*PI)],.042)
  }
  loop(S,.27,.27,.474,.027);star(G,0,.27,.49,.23,6)
 }else if(id===2){
  // Three levels of the red pavilion
  let y=-.62
  for(let j=0;j<3;j++){
   let w=.73-j*.14
   revolve(R,[[y,w*.67],[y+.33,w*.63]],8,PI/8)
   for(let m=0;m<8;m++){let a=m*PI/4+PI/8;tube(G,t=>[w*.66*sin(a),y+t*.34,w*.66*cos(a)],.025,3)}
   revolve(G,[[y+.24,0],[y+.287,w],[y+.36,w*1.04],[y+.347,w*.92]],8,PI/8)
   revolve(N,[[y+.34,w*.94],[y+.39,w*.63],[y+.53,w*.29],[y+.54,0]],8,PI/8)
   for(let m=0;m<8;m++){let a=m*PI/4+PI/8,r=w*1.04;orb(G,r*sin(a),y+.36,r*cos(a),.049)}
   y+=.424
  }
  revolve(G,[[.68,.18],[.85,.08],[1.12,0]]);orb(R,0,.96,0,.091)
 }else if(id===3){
  // Violet satellite
  revolve(S,[[-.66,.34],[-.53,.19],[-.35,.1],[-.26,.25]])
  orb(V,0,.29,0,.552)
  for(let i=0;i<2;i++)loop(i?G:S,.29,.886,0,.032,i?-.56:.56,1.13)
  loop(S,.29,.56,0,.018,.43,1.56)
  orb(G,.746,.743,0,.134);orb(S,-.752,-.164,0,.102)
  star(G,0,.29,.565,.248)
 }else if(id===4){
  // Winged five-point star
  revolve(B,[[-.67,.3],[-.46,.15],[.17,.08]])
  star(G,0,.45,0,.675);star(B,0,.45,.21,.34)
  for(let d of [-1,1])for(let i=0;i<4;i++){
   let x=d*(1.03-.11*i),y=.61-i*.24
   let a=[0,-.58,.04],b=[x,y,0],c=[x*.87,y-.29,0],mid=[x*.5,(y-.8)*.5,.145]
   tri(i===0?G:S,a,b,mid);tri(S,b,c,mid);tri(i===0?G:S,c,a,mid);tri(G,a,c,b)
  }
 }else if(id===6){
  // Разорванное кольцо ZERO
  revolve(S,[[-.65,.34],[-.5,.14],[-.36,.1],[-.3,.2]])
  for(const [from,to,r,w,c,z] of [[.3,2.5,.82,.085,J,0],[2.8,4.6,.82,.085,J,0],[4.95,6.3,.82,.085,J,0],[0,1.9,.6,.04,S,.03],[2.4,5.7,.6,.04,S,.03]]){
   tube(c,t=>[r*sin(from+(to-from)*t),.45+r*cos(from+(to-from)*t),z],w)
   orb(c,r*sin(from),.45+r*cos(from),z,w*1.15);orb(c,r*sin(to),.45+r*cos(to),z,w*1.15)
  }
  orb(N,0,.45,0,.3);orb(J,0,.45,.24,.14)
 }else if(id===7){
  // Сяочжи на подставке: память друзей
  revolve(S,[[-.65,.34],[-.5,.14],[-.34,.1],[-.28,.3]])
  const squash=(c,x,y,z,r,sx,sy,sz)=>{let p=data.length;orb(c,0,0,0,r);for(let j=p;j<data.length;j+=9){data[j]=data[j]*sx+x;data[j+1]=data[j+1]*sy+y;data[j+2]=data[j+2]*sz+z}}
  squash(S,0,.24,0,.6,1.22,.9,.9);squash(N,0,.23,.3,.46,1.2,.82,.62)
  for(let d of [-1,1]){squash(J,d*.76,.22,0,.19,.55,1.2,1.1);tube(J,t=>[d*.22+.1*cos(PI*(1-t)),.27+.085*sin(PI*t),.6],.033,16)}
  tube(J,t=>[.13*cos(PI*(1+t)),.1+.08*sin(PI*(1+t)),.6],.028,16)
  tube(S,t=>[0,.74+t*.27,0],.035,4);orb(G,0,1.05,0,.115)
  loop(G,-.33,.55,0,.028,0,1.57)
 }else if(id===8){
  // Флаг на острове
  revolve(J,[[-.66,.5],[-.55,.46],[-.45,.3],[-.4,0]])
  tube(S,t=>[-.46,-.55+t*1.6,0],.045,8);orb(G,-.46,1.08,0,.09)
  const at=(u,v)=>[-.43+u*1.22,.96-v*.72+.07*sin(u*PI*2),.14*sin(u*PI*1.7)]
  for(let i=0;i<14;i++)for(let j=0;j<4;j++){
   let a=at(i/14,j/4),b=at((i+1)/14,j/4),c=at((i+1)/14,(j+1)/4),d=at(i/14,(j+1)/4)
   quad(B,a,b,c,d);quad(B,a,d,c,b)
  }
  star(G,.14,.62,.2,.21)
  for(let d of [-1,1])orb(G,d*.34,-.45,.24,.07)
 }else if(id===9){
  // Два сцепленных кольца: своя компания
  revolve(S,[[-.65,.34],[-.5,.14],[-.3,.1],[-.22,.22]])
  loop(G,.36,.5,0,.085,0,.42);let p=data.length;loop(S,.36,.5,0,.085,0,-.42);for(let j=p;j<data.length;j+=9)data[j]+=.34
  for(let j=0;j<p;j+=9)if(data[j+6]===G[0]&&data[j+7]===G[1]&&data[j+1]>-.2)data[j]-=.34
  star(G,0,.98,0,.22);orb(V,-.34,.36,0,.13);orb(J,.34,.36,0,.13)
 }else if(id>=10){
  // Общая ножка и свой знак сверху
  revolve(S,[[-.65,.34],[-.5,.14],[-.36,.1],[-.3,.22]])
  const box=(c,x,y,z,w,h,d,turn=0)=>{
   const p=(i,j,k)=>{let px=i*w/2,py=j*h/2;return [x+px*cos(turn)-py*sin(turn),y+px*sin(turn)+py*cos(turn),z+k*d/2]}
   const f=(a,b,cc,dd)=>quad(c,p(...a),p(...b),p(...cc),p(...dd))
   f([-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]);f([1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1])
   f([1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]);f([-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1])
   f([-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]);f([-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1])
  }
  const gem=(c,x,y,r)=>revolve(c,[[y-r*1.25,0],[y,r],[y+r*.55,r*.55],[y+r*.62,0]],8,0,0),at=(fn,x)=>{let p=data.length;fn();for(let j=p;j<data.length;j+=9)data[j]+=x}
  if(id===10){        // корона знатока слов
   revolve(G,[[-.3,.5],[-.12,.55],[-.08,.5]],48)
   for(let i=0;i<5;i++){let x=(i-2)*.3,h=i===2?.98:i%2?.6:.76;tube(G,t=>[x*(1+.25*t),-.1+h*t,.2-.04*i*(i-2)*0],.085,6);orb(i%2?R:J,x*1.25,-.1+h+.07,.2,.105)}
   orb(R,0,-.2,.53,.085)
  }else if(id===11){  // шестерня и ключ
   loop(S,.38,.5,0,.14)
   for(let i=0;i<8;i++){let a=i*tau/8;box(S,.66*sin(a),.38+.66*cos(a),0,.2,.26,.22,-a)}
   orb(B,0,.38,0,.17);tube(G,t=>[-.62+1.24*t,-.18+1.12*t,.2],.075,8);loop(G,1.0,.17,.2,.065);
  }else if(id===12){  // лупа агента
   loop(G,.52,.56,0,.1);loop(N,.52,.44,0,.05);orb(B,0,.52,-.05,.2)
   tube(S,t=>[.4+.45*t,.12-.62*t,0],.1,6);tube(J,t=>[-.24+.2*t,.72+.14*sin(PI*t),.1],.035,8)
  }else if(id===13){  // игральный кубик
   box(S,0,.36,0,.92,.92,.92,.42)
   for(const [u,v,c] of [[0,0,R],[-.25,.25,N],[.25,-.25,N],[.25,.25,N],[-.25,-.25,N]])orb(c,u*cos(.42)-v*sin(.42),.36+u*sin(.42)+v*cos(.42),.47,.075)
   orb(G,-.7,-.18,0,.11);orb(J,.7,.92,0,.11)
  }else if(id===14){  // медаль призёра с венком
   loop(G,.42,.5,0,.085);orb(G,0,.42,-.1,.36);star(S,0,.42,.3,.36)
   for(const d of [-1,1]){for(let i=0;i<6;i++){let a=.45+i*.38;orb(J,d*.76*sin(a),.42-.76*cos(a),0,.1-i*.007)}
    box(R,d*.22,-.2,.05,.2,.5,.08,d*.35)}
  }else if(id===15){  // раскрытая книга
   for(const d of [-1,1]){box(B,d*.42,.2,-.06,.86,1.0,.08,d*.12);box(S,d*.4,.23,.04,.76,.9,.1,d*.12)
    for(let i=0;i<4;i++)box(N,d*.4,.46-i*.17,.1,.54,.035,.02,d*.12)}
   tube(G,t=>[0,-.28+1.02*t,.08],.035,6);star(G,0,.98,0,.22)
  }else if(id===16){  // три звезды
   star(G,0,.72,0,.45);star(G,-.62,.14,0,.34);star(G,.62,.14,0,.34)
   tube(S,t=>[0,-.34+.72*t,0],.045,4);for(const d of [-1,1])tube(S,t=>[d*.58*t,-.3+.34*t,0],.035,8)
  }else if(id===17){  // перо летописца
   box(S,0,.18,-.08,1.0,1.1,.1);for(let i=0;i<4;i++)box(N,-.08,.48-i*.2,0,.6,.035,.04)
   tube(G,t=>[-.38+.98*t,-.3+1.32*t,.16],.04,10)
   for(let i=0;i<7;i++){let t=.42+i*.085,x=-.38+.98*t,y=-.3+1.32*t,l=.3*sin(PI*(i+1)/8)
    tri(J,[x,y,.16],[x-l,y+.05,.16],[x+.06,y+.11,.16]);tri(J,[x,y,.16],[x+l*.8,y-.12,.16],[x+.06,y+.11,.16])
    tri(J,[x,y,.15],[x+.06,y+.11,.15],[x-l,y+.05,.15]);tri(J,[x,y,.15],[x+.06,y+.11,.15],[x+l*.8,y-.12,.15])}
  }else if(id===18){  // свиток приказа с галочкой
   box(S,0,.3,0,.92,1.02,.08);for(const y of [.86,-.26]){tube(G,t=>[-.6+1.2*t,y,0],.11,6);orb(G,-.62,y,0,.13);orb(G,.62,y,0,.13)}
   tube(J,t=>[-.3+.22*t,.34-.24*t,.12],.075,4);tube(J,t=>[-.08+.42*t,.1+.5*t,.12],.075,6);orb(J,-.08,.1,.12,.078);orb(R,.26,-.04,.1,.09)
  }else if(id===19){  // три камня коллекции
   gem(V,0,.66,.42);at(()=>gem(R,0,.12,.33),-.52);at(()=>gem(J,0,.12,.33),.52)
   loop(G,-.18,.62,0,.04,0,1.45);star(G,0,1.16,0,.14)
  }else{
   const disc=(c,x,y,z,r,n=40)=>{for(let i=0;i<n;i++){let a=i*tau/n,b=(i+1)*tau/n;tri(c,[x,y,z],[x+r*sin(a),y+r*cos(a),z],[x+r*sin(b),y+r*cos(b),z])}}
   const arrow=(c,x,y,z,dx,dy,l)=>{const tip=[x+dx*l,y+dy*l,z],a=[x-dy*l*.75,y+dx*l*.75,z],b=[x+dy*l*.75,y-dx*l*.75,z],f=[x,y,z+l*.45],k=[x,y,z-l*.45]
    tri(c,tip,a,f);tri(c,tip,f,b);tri(c,tip,k,a);tri(c,tip,b,k);tri(c,a,k,b);tri(c,a,b,f)}
   if(id===20){        // весы торговца
    tube(S,t=>[0,-.34+1.12*t,0],.06,6);orb(G,0,.92,0,.13)
    tube(G,t=>[-.74+1.48*t,.78-.07*t,0],.045,8)
    for(const [x,y] of [[-.74,.78],[.74,.71]]){
     at(()=>revolve(G,[[.02,0],[.02,.18],[.12,.3],[.16,.29]],32),x);orb(G,x,y,0,.06)
     for(const d of [-1,1])tube(S,t=>[x+d*.27*t,y-(y-.16)*t,0],.014,3)
    }
    orb(R,-.74,.26,0,.15);at(()=>gem(J,0,.3,.17),.74)
   }else if(id===21){  // две скрещённые шпаги дуэли
    for(const d of [-1,1]){
     const a=d*.66,ux=-sin(a),uy=cos(a),P=(v,w=0,z=0)=>[ux*v-uy*w,.4+uy*v+ux*w,z+d*.06]
     box(S,...P(.2),.15,1.06,.07,a);tri(S,P(.73,.075,.035),P(.73,-.075,.035),P(.98));tri(S,P(.73,-.075,-.035),P(.73,.075,-.035),P(.98))
     tube(N,t=>P(-.3+1.02*t,0,.05),.018,3);box(G,...P(-.37),.46,.11,.13,a)
     tube(d<0?R:B,t=>P(-.42-.27*t),.065,4);orb(G,...P(-.75),.095)
    }
    disc(N,0,.4,.17,.19);loop(G,.4,.2,.17,.035);star(G,0,.4,.22,.14)
   }else if(id===22){  // веер карт за столом
    for(let i=0;i<4;i++){
     const a=.62-i*.41,cx=-sin(a)*.62,cy=-.28+cos(a)*.62,z=i*.085-.12
     box(G,cx,cy,z-.012,.56,.86,.03,a);box(S,cx,cy,z+.012,.5,.8,.04,a)
     const c=[R,J,B,V][i],px=-sin(a)*.82,py=-.28+cos(a)*.82
     orb(c,px,py,z+.05,.085);star(c,cx,cy,z+.06,.13,4)
    }
    orb(G,0,-.25,.24,.11)
   }else if(id===23){  // трое друзей под общим кольцом
    for(const [x,z,c,k] of [[-.56,-.08,J,.82],[.56,-.08,V,.82],[0,.18,R,1]]){
     at(()=>revolve(c,[[-.32,.29*k],[-.14,.29*k],[-.32+.56*k,.17*k],[-.32+.66*k,0]],24,0,z),x)
     orb(S,x,-.32+.86*k,z,.2*k)
     for(const d of [-1,1])orb(N,x+d*.065*k,-.32+.89*k,z+.19*k,.028)
    }
    loop(G,.9,.56,0,.035,0,1.38);star(G,0,1.03,.1,.19)
   }else if(id===24){  // круговые стрелки обмена
    for(const [from,to,c] of [[-1.25,1.38,J],[1.89,4.52,G]]){
     tube(c,t=>{const a=from+(to-from)*t;return [.66*sin(a),.44+.66*cos(a),0]},.095,40)
     orb(c,.66*sin(from),.44+.66*cos(from),0,.095);arrow(c,.66*sin(to),.44+.66*cos(to),0,cos(to),-sin(to),.27)
    }
    at(()=>gem(V,0,.54,.17),-.19);at(()=>gem(R,0,.36,.17),.19)
   }else if(id===25){  // подарок с бантом
    box(R,0,.08,0,.94,.74,.55);box(R,0,.52,0,1.08,.19,.64)
    box(G,0,.08,.29,.19,.74,.04);box(G,0,.52,.335,.19,.2,.04);box(G,0,.08,.285,.95,.13,.03)
    for(const d of [-1,1]){
     tube(G,t=>{const a=t*tau;return [d*.27*(1-cos(a)),.66+.19*sin(a)+.1*(1-cos(a)),.3+.05*sin(a)]},.06,30)
     tube(G,t=>[d*(.05+.3*t),.62-.34*t,.36+.02*sin(PI*t)],.04,6)
    }
    orb(G,0,.66,.34,.12);star(S,.72,.96,0,.13);star(S,-.74,.84,0,.09)
   }else if(id===26){  // фонарь учёбы
    const prof=[[-.1,.25],[.04,.5],[.3,.63],[.56,.5],[.7,.25]]
    revolve(R,prof,20)
    for(let m=-2;m<=2;m++){const a=m*.55;tube(G,t=>{const k=t*(prof.length-1),i=Math.max(0,Math.min(3,Math.floor(k))),f=k-i,y=prof[i][0]*(1-f)+prof[i+1][0]*f,r=(prof[i][1]*(1-f)+prof[i+1][1]*f)*1.015;return [r*sin(a),y,r*cos(a)]},.02,16)}
    revolve(G,[[-.3,.16],[-.24,.3],[-.1,.27],[-.08,0]]);revolve(G,[[.68,0],[.7,.27],[.82,.3],[.9,.14],[.92,0]])
    loop(G,1.02,.15,0,.028);disc(N,0,.31,.645,.2);star(G,0,.31,.68,.17)
    for(const d of [-1,1]){tube(G,t=>[d*(.3+.34*t),.76-.3*t,0],.022,6);orb(J,d*.64,.42,0,.08);tube(R,t=>[d*.64,.36-.3*t,0],.045,4)}
   }else if(id===27){  // академическая шапка отличника
    tube(S,t=>[0,-.34+.3*t,0],.075,3)
    revolve(N,[[-.06,0],[-.04,.44],[.3,.48],[.38,.34],[.4,0]])
    revolve(G,[[-.02,.46],[.06,.47]])
    const L=[-1,.52,0],F=[0,.24,.52],Rt=[1,.52,0],Bk=[0,.82,-.45]
    quad(N,L,F,Rt,Bk);quad(N,L,Bk,Rt,F)
    for(const [a,b] of [[L,F],[F,Rt],[Rt,Bk],[Bk,L]])tube(G,t=>a.map((v,i)=>v+(b[i]-v)*t),.035,8)
    orb(G,0,.56,.04,.1);tube(G,t=>[.74*t,.56-.11*t*t,.04+.2*t],.028,12);tube(G,t=>[.74,.45-.34*t,.24],.028,4)
    revolve(G,[[.04,0],[.05,.05]]);at(()=>revolve(R,[[-.2,.13],[.04,.08],[.14,.04]],16,0,.24),.74);orb(G,.74,.14,.24,.075)
    for(const [x,y,r] of [[0,1.06,.18],[-.46,.92,.13],[.46,.92,.13]])star(G,x,y,0,r)
   }else if(id===28){  // будильник переклички
    for(const d of [-1,1]){
     tube(S,t=>[d*(.3+.22*t),-.04-.3*t,0],.07,3)
     let p=data.length;orb(G,0,0,0,.25);for(let j=p;j<data.length;j+=9){data[j]+=d*.5;data[j+1]=data[j+1]*.82+.92}
     orb(G,d*.56,1.14,0,.055);tube(S,t=>[d*(.34+.1*t),.66+.2*t,0],.04,3)
    }
    disc(R,0,.38,.09,.66);disc(S,0,.38,.12,.54);loop(G,.38,.64,.09,.095);disc(N,0,.38,-.09,.64)
    for(let i=0;i<12;i++){const a=i*tau/12;orb(i%3?B:N,.43*sin(a),.38+.43*cos(a),.14,i%3?.028:.05)}
    tube(N,t=>[-.23*t,.38+.14*t,.18],.04,3);tube(N,t=>[0,.38+.36*t,.21],.03,3);orb(R,0,.38,.22,.065)
    tube(S,t=>[0,1.02+.14*t,0],.03,3);orb(G,0,1.18,0,.08)
   }else if(id===29){  // ключ от архива на папке
    box(B,-.08,.3,-.12,1.14,.92,.1);box(B,-.4,.8,-.12,.46,.16,.1);box(S,-.02,.34,-.04,.98,.82,.04)
    for(let i=0;i<4;i++)box(N,-.16,.58-i*.16,0,.56,.035,.02)
    let p=data.length;loop(G,0,.27,.2,.085);for(let j=p;j<data.length;j+=9){data[j]+=.36;data[j+1]+=.66}
    orb(V,.36,.66,.2,.13);tube(G,t=>[.18-.74*t,.45-.76*t,.2],.085,8)
    box(G,-.3,-.2,.2,.3,.13,.11,-.77);box(G,-.45,-.36,.2,.24,.13,.11,-.77);orb(G,-.57,-.33,.2,.1)
   }else if(id===30){  // молот и наковальня
    box(S,.05,.2,0,1.02,.25,.6);box(N,.05,-.02,0,.46,.22,.42);box(S,.05,-.21,0,.82,.18,.56);box(G,.05,.34,0,1.04,.05,.62)
    const tip=[-.98,.3,0];for(const [a,b] of [[[-.46,.33,.26],[-.46,.33,-.26]],[[-.46,.33,-.26],[-.46,.07,0]],[[-.46,.07,0],[-.46,.33,.26]]])tri(S,tip,a,b)
    tube(D,t=>[-.14+.86*t,.76+.36*t,.12],.072,6);orb(G,.72,1.12,.12,.09);box(G,-.2,.73,.12,.32,.56,.36,.4);box(S,-.2,.73,.12,.36,.16,.39,.4)
    for(const [x,y,r] of [[-.6,.5,.14],[-.78,.78,.08],[.34,.52,.1]])star(G,x,y,.2,r,4)
   }else if(id===31){  // пальма Хайнаня
    revolve(G,[[-.32,.3],[-.3,.66],[-.18,.54],[-.08,.3],[-.04,0]])
    orb(R,.52,.46,-.26,.24)
    const trunk=t=>[-.2+.3*t*t,-.1+.68*t,0]
    tube(D,trunk,.085,14);for(let i=1;i<6;i++){const q=trunk(i/6);loop(D,q[1],.09,0,.022,0,1.57);const n=data.length;for(let j=n-80*12*6*9;j<n;j+=9)data[j]+=q[0]}
    const top=trunk(1)
    for(const [dx,dy,dz] of [[-.82,.04,.14],[-.56,.3,-.46],[0,.44,-.3],[.52,.3,-.44],[.76,.02,.2],[-.4,-.16,.6],[.34,-.2,.64],[.02,.16,.7]]){
     const q=t=>[top[0]+dx*t,top[1]+dy*t+.24*sin(PI*t),top[2]+dz*t]
     for(let i=0;i<9;i++){const a=q(i/9),b=q((i+1)/9),w=.15*sin(PI*(i+.5)/9.4)+.015
      for(const d of [-1,1]){const e=[a[0],a[1]+d*w,a[2]-.02],f=[b[0],b[1]+d*w*.55,b[2]-.02];quad(J,a,b,f,e);quad(J,a,e,f,b)}}
     tube(S,q,.014,10)
    }
    for(const [x,y] of [[-.11,0],[.11,-.01],[0,-.13]])orb(D,top[0]+x,top[1]-.05+y,.15,.1)
    for(const d of [-1,1])orb(S,d*.42,-.2,.36,.075)
   }else if(id<=34){   // три дракона: медный, серебряный, золотой — одна фигура, разный металл и число звёзд
    const body=[[.8,.44,.2],S,G][id-32], spine=[J,B,R][id-32]
    const path=t=>{const a=t*PI*2.5+.5,k=.6*(1-.32*t);return [k*sin(a),-.42+1.03*t,.34*cos(a)*(1-.3*t)]}
    const rad=t=>.035+.135*sin(PI*Math.min(1,.06+t*.8))
    let prev
    for(let i=0;i<=72;i++){
     const t=i/72,c0=path(t),dir=unit(sub(path(t+.002),path(t-.002))),u=unit(cross(dir,[0,0,1])),v=cross(dir,u),r=rad(t)
     const ring=Array.from({length:15},(_,j)=>{const n=u.map((a,k)=>a*cos(tau*j/14)+v[k]*sin(tau*j/14));return [c0.map((a,k)=>a+r*n[k]),n]})
     if(prev)for(let j=0;j<14;j++){const [[a,h],[b,k2],[d,l],[e,m]]=[prev[j],prev[j+1],ring[j+1],ring[j]];quad(body,a,b,d,e,h,k2,l,m)}
     prev=ring
     if(i%5===3&&i<68){const out=unit([c0[0],.55,c0[2]]),base=c0.map((a,k)=>a+out[k]*r*.82),tip=c0.map((a,k)=>a+out[k]*(r+.13)),w=dir.map(a=>a*.075)
      const l=base.map((a,k)=>a-w[k]),q=base.map((a,k)=>a+w[k]),f=[base[0],base[1],base[2]+.04],bk=[base[0],base[1],base[2]-.04]
      tri(spine,tip,l,f);tri(spine,tip,f,q);tri(spine,tip,q,bk);tri(spine,tip,bk,l)}
    }
    const [hx,hy,hz]=path(1), H=[hx,hy+.13,hz+.04]
    const egg=(c,x,y,z,r,sx,sy,sz)=>{let q=data.length;orb(c,0,0,0,r);for(let j=q;j<data.length;j+=9){data[j]=data[j]*sx+x;data[j+1]=data[j+1]*sy+y;data[j+2]=data[j+2]*sz+z}}
    egg(body,H[0],H[1],H[2],.23,1.05,.9,.95)                       // голова
    egg(body,H[0],H[1]-.07,H[2]+.21,.15,1.1,.66,1)                 // морда
    egg(R,H[0],H[1]-.17,H[2]+.19,.11,1.15,.4,1)                    // пасть
    for(const d of [-1,1]){
     egg(S,H[0]+d*.11,H[1]+.05,H[2]+.19,.07,1,1,.6);orb(N,H[0]+d*.11,H[1]+.05,H[2]+.235,.034)
     orb(N,H[0]+d*.065,H[1]-.04,H[2]+.355,.022)
     tube(G,t=>[H[0]+d*(.1+.2*t),H[1]+.15+.26*t,H[2]-.04-.16*t*t],.036,8);orb(G,H[0]+d*.3,H[1]+.41,H[2]-.2,.046)
     tube(spine,t=>[H[0]+d*(.12+.34*t),H[1]-.08-.14*sin(PI*t)+.12*t*t,H[2]+.27-.08*t],.017,12)
     tri(spine,[H[0]+d*.21,H[1]+.08,H[2]],[H[0]+d*.42,H[1]+.12,H[2]-.08],[H[0]+d*.19,H[1]-.08,H[2]-.04])
     tri(spine,[H[0]+d*.21,H[1]+.08,H[2]],[H[0]+d*.19,H[1]-.08,H[2]-.04],[H[0]+d*.42,H[1]+.12,H[2]-.08])
    }
    orb([.93,.97,1],-.05,.08,.55,.155);loop(G,.08,.205,.55,.016,0,.35)       // жемчужина
    for(let i=0;i<id-31;i++)star(G,-.76,.94-i*.29,0,.14)
   }else if(id===35){  // пьедестал чемпиона
    for(const [x,h] of [[0,.62],[-.52,.42],[.52,.3]]){box(S,x,-.31+h/2,0,.5,h,.46);box(G,x,-.31+h,0,.54,.06,.5)}
    box(N,0,.02,.24,.3,.44,.02);box(G,.02,.02,.27,.075,.32,.02);box(G,-.04,.13,.27,.13,.06,.02,.7);box(G,.02,-.13,.27,.2,.06,.02)
    revolve(G,[[.52,.27],[.66,.3],[.7,.27]],40)
    for(let i=0;i<5;i++){const x=(i-2)*.14,h=i===2?.36:i%2?.22:.29;tube(G,t=>[x*(1+.3*t),.66+h*t,.14],.042,4);orb(i%2?R:J,x*1.3,.66+h+.03,.14,.055)}
    star(G,-.66,.62,0,.14);star(G,.66,.5,0,.11)
   }else if(id===36){  // огонь пяти дней подряд
    const flame=(c,x0,y0,z,h,r,bend)=>{          // язык пламени: капля с загнутым кончиком
     const path=t=>[x0+bend*sin(t*PI*1.25)*t,y0+h*t,z]
     const rad=t=>t<.28?r*Math.sqrt(1-((.28-t)/.28)**2*.9):r*Math.pow(Math.max(0,1-(t-.28)/.72),1.15)
     let prev
     for(let i=0;i<=24;i++){
      const t=i/24,c0=path(t),dir=unit(sub(path(Math.min(1,t+.01)),path(Math.max(0,t-.01)))),u=unit(cross(dir,[0,0,1])),v=cross(dir,u),q=rad(t)+.004
      const ring=Array.from({length:19},(_,j)=>{const n=u.map((w,k)=>w*cos(tau*j/18)+v[k]*sin(tau*j/18));return [c0.map((w,k)=>w+q*n[k]),n]})
      if(prev)for(let j=0;j<18;j++){const [[a,h1],[b,h2],[d,h3],[e,h4]]=[prev[j],prev[j+1],ring[j+1],ring[j]];quad(c,a,b,d,e,h1,h2,h3,h4)}
      prev=ring
     }
    }
    flame(R,0,-.28,0,1.32,.4,.17)
    flame(R,-.34,-.22,.04,.84,.23,-.24);flame(R,.34,-.22,.04,.9,.23,.24)
    flame([1,.42,.02],.02,-.2,.3,.86,.27,-.16);flame(G,0,-.14,.5,.52,.17,.12)
    for(let i=0;i<5;i++){const a=(i-2)*.52;star(G,.86*sin(a),.3+.82*cos(a),0,.105)}
   }else if(id===37){  // пятеро за день: звезда из пяти рукопожатий
    const P=i=>{const a=i*tau/5;return [.66*sin(a),.42+.66*cos(a),0]}
    for(let i=0;i<5;i++){const a=P(i),b=P((i+1)%5);tube(S,t=>a.map((v,k)=>v+(b[k]-v)*t),.035,6);tube(G,t=>[a[0]*t,.42+(a[1]-.42)*t,0],.024,6)}
    for(let i=0;i<5;i++){const [x,y]=P(i),c=[R,J,B,V,[1,.45,.02]][i];orb(c,x,y,.04,.17);for(const d of [-1,1])orb(S,x+d*.055,y+.035,.2,.028)}
    disc(N,0,.42,.05,.2);loop(G,.42,.21,.05,.032);star(G,0,.42,.1,.17)
    tube(S,t=>[0,-.32+.5*t,-.1],.06,3)
   }else if(id===38){  // разговор с ZERO
    const egg=(c,x,y,z,r,sx,sy,sz)=>{let q=data.length;orb(c,0,0,0,r);for(let j=q;j<data.length;j+=9){data[j]=data[j]*sx+x;data[j+1]=data[j+1]*sy+y;data[j+2]=data[j+2]*sz+z}}
    tube(S,t=>[0,-.32+.25*t,-.05],.07,3)
    egg(N,0,.5,0,.56,1.4,1,.34)
    tube(S,t=>[.784*cos(t*tau),.5+.56*sin(t*tau),.02],.045,80)
    for(const z of [.07,-.07]){tri(S,[-.5,.08,z],[-.2,.0,z],[-.66,-.24,0]);tri(S,[-.2,.0,z],[-.5,.08,z],[-.66,-.24,0])}
    for(const from of [.4,.4+tau/3,.4+2*tau/3])tube(J,t=>{const a=from+1.5*t;return [.32*sin(a),.5+.32*cos(a),.22]},.055,24)
    for(const x of [-.13,0,.13])orb(G,x,.5,.24,.048)
    orb(R,.66,1.0,.1,.11);star(S,-.78,1.02,0,.11)
   }else{              // сундук с легендой
    tube(S,t=>[0,-.32+.1*t,0],.09,3)
    box(D,0,.02,0,1.04,.46,.56);box(G,0,.26,0,1.1,.07,.62);box(G,0,-.2,0,1.1,.06,.62)
    for(const x of [-.36,.36])box(G,x,.02,.29,.09,.46,.03)
    box(G,0,.12,.31,.18,.2,.03);orb(N,0,.11,.33,.038)
    const a=[-.52,.3,-.28],b=[.52,.3,-.28],c=[.52,.78,-.5],d=[-.52,.78,-.5]
    quad(D,a,b,c,d);quad(D,b,a,d,c)
    for(const [f,g] of [[a,d],[d,c],[c,b]])tube(G,t=>f.map((v,i)=>v+(g[i]-v)*t),.045,6)
    gem(V,0,.76,.27);star(G,0,1.14,0,.11)
    for(const [x,y,r] of [[-.34,.5,.11],[.36,.56,.13],[-.66,.82,.09],[.68,.9,.08]])star(G,x,y,.05,r,4)
    for(let i=0;i<7;i++)orb(i%2?G:[1,.45,.02],-.36+i*.12,.32+(i%3)*.025,.05,.085)
   }
  }
 }else{
  // Twin handled championship chalice
  for(let d of [-1,1]){
   tube(G,t=>[d*(.51+.48*Math.sin(Math.PI*t)*(.52+.68*t)),.065+.69*t+.266*sin(PI*t*1.72)*t+.15*t,0],.068)
   orb(G,d*.56,.116,0,.092)
  }
  revolve(G,[[-.65,.38],[-.59,.34],[-.53,.23],[-.42,.145],[-.21,.13],[-.16,.23],[-.1,.22],[0,.38],[.13,.54],[.34,.634],[.87,.70],[.91,.739],[.98,.739],[1,.695],[.98,.65],[.88,.63],[.43,.50],[.3,0]])
  revolve(R,[[-.47,.154],[-.435,.169],[-.343,.148],[-.32,.14]])
  revolve(G,[[.774,.704],[.79,.715],[.83,.71]])
  loop(G,.42,.285,.625,.03);orb(N,0,.42,.612,.266);star(G,0,.42,.88,.217)
  for(let d of [-1,1])for(let i=0;i<5;i++){let a=.39+i*.18;orb(G,d*.57*sin(a),.16+i*.09,.61*cos(a)+.04,.047)}
 }
 return new Float32Array(data)
}

function prizeRenderer(canvas){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:true,preserveDrawingBuffer:true})
 if(!gl)return null
 const pr=gl.createProgram()
 function shader(t,src){
  const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(pr,s);gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,`attribute vec3 p,n,c;
 varying vec3 normal,col,world;
 uniform vec2 rot;
 void main(){
 float a=rot.x,b=rot.y;
 mat3 m=mat3(1.,0.,0.,0.,cos(b),sin(b),0.,-sin(b),cos(b))*mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a));
 world=m*p;normal=m*n;col=c;
 gl_Position=vec4(.758*world.xy,-.45*world.z,1.-.105*world.z);
 }`)
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec3 normal,col,world;
 float bar(float x,float pos,float w){return 1.-smoothstep(w*.66,w,abs(x-pos));}
 void main(){
 vec3 N=normalize(normal),V=normalize(vec3(0.,0.,9.5)-world);
 if(dot(N,V)<0.) N=-N;
 vec3 R=reflect(-V,N);float h=R.y+.08*R.x;
 float sheen=pow(1.-max(0.,dot(N,V)),3.);
 float sky=.26+.56*smoothstep(-.12,.6,h)+.46*bar(h,-.36,.17)
  +.79*bar(h,.39,.08)+.37*bar(h,-.72,.09);
 float light=bar(R.x,-.6,.17)+bar(R.x,.53,.08)+.62*bar(R.x,.86,.086);
 float glint=pow(max(0.,dot(R,normalize(vec3(-.6,.67,.44)))),34.);
 float lambert=.16+.4*max(0.,dot(N,vec3(-.54,.66,.5)));
 vec3 gold=col*(.82*sky+lambert+light*.75);
 vec3 shine=(.1+col*.9)*(light*.67+glint*2.8+sheen*.64)+vec3(.9,.92,1.)*(glint*.83+bar(h,.47,.032)*.29);
 gl_FragColor=vec4(pow(gold+shine,vec3(.91)),1.);
 }`)
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr))
 gl.useProgram(pr);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0)
 const rot=gl.getUniformLocation(pr,'rot'),buf=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buf)
 ;['p','n','c'].forEach((k,i)=>{let loc=gl.getAttribLocation(pr,k);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,36,i*12);gl.enableVertexAttribArray(loc)})
 let prev=-1,count
 return (id,a=0,b=.1)=>{
  if(prev!==id){let data=trophyMesh(id);count=data.length/9;gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);prev=id}
  gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform2f(rot,a,b);gl.drawArrays(gl.TRIANGLES,0,count)
 }
}

// Hainan Cup. Demonstration standings stay separate from locally earned awards.
const players16=[[11,1070,0],[8,1025,1],[16,990,2],[9,950,4],[14,910,3],[12,860,2],[7,845,-1],[3,820,4],[10,780,1],[5,765,0],[1,710,3],[13,695,4],[4,670,2],[2,640,1],[6,620,0],[15,590,3]]
const self16=players16.findIndex(a=>a[0]===7)
const cups16=[
 ['Нефритовый компас','翡翠罗盘','Открой рейтинг сезона на Хайнане.',''],
 ['Свой стиль','个人风格','Смени эмблему на пропуске или примени покупку из магазина.','К пропуску'],
 ['Шесть фраз','六句话','Переверни пропуск и посмотри любые шесть фраз разговорника.','К разговорнику'],
 ['Орбита','星轨','Открой первую капсулу. Подойдёт любой результат сканирования.','Открыть капсулы'],
 ['Чистая серия','全对','Дай шесть верных ответов подряд в тренировке «Протокол 60».','Начать тренировку'],
 ['Кубок Хайнаня','海南杯','Займи первое место по REP в финале сезона.','Церемония'],
 ['Сигнал принят','信号','Пройди «Сигнал 00» до финала и получи значок допуска.','К витрине'],
 ['Память друзей','回忆','Открой три воспоминания героев в «Сигнале 00» и ответь на них.','К витрине'],
 ['Флаг острова','海岛旗','Сыграй в «Захват кампуса».','К витрине'],
 ['Своя компания','朋友圈','Обменяйся кодом-рукопожатием с тремя разными участниками за один день.','К витрине'],
 ['Знаток слов','词王','Сыграй в «Протокол 60» вместе со сменой.','К витрине'],
 ['Мастер саботажа','破坏王','Сыграй в «Саботаж».','К витрине'],
 ['Под прикрытием','特工','Выполни хотя бы одно задание в «Тайном агенте».','К витрине'],
 ['Мастер игр','全能','Сыграй в пять разных игр.','К витрине'],
 ['Призёр','获奖者','Получи приз за игру: «Протокол 60», «Саботаж» или «Контрабанда».','К витрине'],
 ['Первая оценка','第一分','Получи оценку за дневник.','К витрине'],
 ['Три звезды','三星','Получи три звезды за день дневника.','К витрине'],
 ['Летописец','记录者','Получи оценки за десять дней дневника.','К витрине'],
 ['Приказ выполнен','任务完成','Выполни все три приказа штаба за один день.','К витрине'],
 ['Коллекционер','收藏家','Собери целиком одну коллекцию магазина.','К витрине'],
 ['Торговец','商人','Зайди торговать на «Рынок Контрабанды».','К витрине'],
 ['Дуэлянт','决斗','Проведи дуэль в «Захвате кампуса».','К витрине'],
 ['Душа стола','桌游','Сыграй в три разные игры за столом.','К витрине'],
 ['Пазл встреч','拼图','Обменивайся кодом с участниками, пока не соберёшь весь пазл встреч.','К витрине'],
 ['Меняла','交换','Соверши обмен предметами с другим участником.','К витрине'],
 ['Щедрое сердце','热心','Отправь другу подарок, открытку или салют из Happy Mart.','К витрине'],
 ['Фонарь знаний','好学','Делай «Китайский на сегодня» пять разных дней.','К витрине'],
 ['Отличник','优秀','Получи три звезды за дневник в три разных дня.','К витрине'],
 ['Всегда вовремя','准时','Будь отмечен «на месте» на пяти перекличках.','К витрине'],
 ['Хранитель архива','档案','Раскрой все скрытые файлы и получи награду.','К витрине'],
 ['Кузнец','工匠','Собери новый имплант в Мастерской.','К витрине'],
 ['Память о Хайнане','纪念','Собери пять разных сувениров Хайнаня.','К витрине'],
 ['Медный дракон','铜龙','Собери десять других наград.','К витрине'],
 ['Серебряный дракон','银龙','Собери двадцать других наград.','К витрине'],
 ['Золотой дракон','金龙','Собери тридцать других наград.','К витрине'],
 ['Чемпион','冠军','Займи первое место в «Протоколе 60» и получи приз.','К витрине'],
 ['Без пропусков','全勤','Получи оценки за дневник пять дней подряд.','К витрине'],
 ['Пять за день','好客','Обменяйся рукопожатием с пятью разными участниками за один день.','К витрине'],
 ['Собеседник ZERO','对话','Ответь на десять сообщений в «Сигнале 00».','К витрине'],
 ['Легенда','传说','Получи легендарный имплант.','К витрине']
]
const SECRET19=[39]                                  // пока не получена, не видно ни названия, ни фигуры
const DRAGONS19=[32,33,34]
const SHELF19=[['Особые',[0,1,2,3,4,5,6,7]],['Игры',[8,10,11,12,13,14,21,22,35]],['Общение',[9,23,24,25,37,38]],['Учёба',[15,16,17,26,27,36]],['События и коллекции',[18,19,28,29,30,31,39]],['Драконы',[32,33,34]]]
const cupPictures=Array.from({length:40},(_,i)=>'award'+i+'.webp')
const podiumTrack=new Audio('podium.mp3')
podiumTrack.volume=.67;mix19?.media(podiumTrack,'music')
const GAMES19=[
 ['royale','Протокол 60','大逃杀','Викторина на выбывание · ведёт вожатый'],
 ['capture','Захват кампуса','占领','Дома · нужен GPS'],
 ['agent','Тайный агент','特工','Тайная цель на весь день'],
 ['sabotage','Саботаж','破坏','Кампус · 30 минут · запускает вожатый'],
 ['table','Игры за столом','游戏','Шпион, Шифровальщики, Сбой, Контрабанда · по коду комнаты']]
const LIVEKEY={fault:'table',customs:'table',spy:'table',cipher:'table'}
const eventsLive=(()=>{
  let items=[]
  const sid=()=>window.account19?.shop?.sid?.()||null
  // До запуска сезона вожатый и Марк Альбертович открывают игры за столом, чтобы проверить их с ботами.
  const rehearsal=()=>{const s=window.account19?.season;return Boolean(s?.can_manage&&s.status==='draft')}
  const table=k=>rehearsal()&&LIVEKEY[k]==='table'
  return {
    active:()=>Boolean(sid()),
    rehearsal,
    live:k=>Boolean(sid())||table(k),
    async sync(){
      items=sid()?(await window.account19.today.snapshot()).items||[]:[]
      shelf.forEach(g=>{if(sid()||table(g.key)){g.play=true;g.button='Играть'}})
    },
    open(k){return LIVEKEY[k]||k}
  }
})()
// «Вместе»: Во фрейме остаётся только карта.
const TOGETHER19=[
 ['hq','Штаб','指挥部','icons19/megaphone.webp','Приказы и Дома'],
 ['meet','Встречи','相遇','icons19/group.webp','Пазл из знакомств'],
 ['trade','Обмен','交换','icons19/trade.webp','Дубли из рук в руки'],
 ['antivirus','Антивирус','杀毒','icons19/shield.webp','Лечение и защита'],
 ['workshop','Мастерская','工坊','icons19/forge.webp','4 одинаковых → новый'],
 ['campus-map','Карта','地图','icons19/map.webp','Туман и метки'],
 ['story','Архив','档案','icons19/archive.webp','Скрытые файлы'],
 ['diary','Дневник','','icons19/diary.webp','Оценки и рейтинг']]
function togetherView(){return cn('一起　 /　 ВМЕСТЕ')+'<div class="together19">'+TOGETHER19.map(x=>'<button type="button" data-together="'+x[0]+'"><img alt="" src="'+x[3]+'"><b>'+x[1]+'</b><small>'+(x[2]?'<span lang="zh">'+x[2]+'</span> · ':'')+x[4]+'</small></button>').join('')+'</div>'}
window.addEventListener('social19:cure',()=>{if(!game&&!page)openTogether('antivirus')})
let leaveTogether19
function openTogether(k){
 const x=TOGETHER19.find(y=>y[0]===k);if(!x)return
 if(window.account19?.locked?.(x[0],x[1]))return
 if(k!=='campus-map'){
  const fromTogether=page==='together'                    // «Штаб» открывают и прямо с рабочего стола
  $('home').textContent=fromTogether?'‹ Вместе':'‹ Домой'
  prevScreen=fromTogether;fromRoom=false;game=k;hide()
  $('app').hidden=false;$('ribbon').classList.add('game19');$('title').textContent=x[1]
  leaveTogether19=k==='meet'?window.mountMeet19($('inner'),window.account19.meet,tone):
   k==='hq'?window.mountHq19($('inner'),window.account19,tone,hqGo):
   window.mountTogether19($('inner'),x,window.account19,tone,()=>{
    leaveTogether19?.();leaveTogether19=null;openTogether('campus-map')
   })
  return
 }
 if(!window.account19?.shop?.sid?.()){toast('Сначала войдите и дождитесь сезона');return}
 openLiveFrame(x[1],d=>{
  const shell=d.querySelector('.app-shell'),button=d.querySelector('[data-open-screen="'+k+'"]:not([data-map-mode])')
  const w=d.defaultView
  if(!shell||shell.inert||!button||w.ZhidaoSession?.mode!=='authenticated')return false
  button.click();return true
 },'‹ Вместе')
}
// Кнопка «Перейти» у приказа: сервер называет экран так, как в старом приложении.
function hqGo(screen){
 home()
 if(screen==='cases')openPanel('cases')
 else if(screen==='games')openPanel('events')
 else openTogether(screen)
}
// Приказы штаб выдаёт по первому запросу за день и сам засчитывает выполненное,
// поэтому OS спрашивает его раз в минуту, даже если окно «Штаб» не открывали.
const hqShown=new Set()
window.hqNews19=news=>(news||[]).forEach(n=>{
 const key=JSON.stringify(n)
 if(hqShown.has(key))return
 hqShown.add(key)
 toast(n.kind==='orders'?'Приказы дня выполнены: +'+n.stars+'★':'Серия '+n.days+' дн.: '+n.name_ru)
})
const hqPing=()=>{
 if(!document.hidden&&window.account19?.shop?.sid?.())window.account19.hq.view().then(d=>window.hqNews19(d.news),()=>{})
}
setTimeout(hqPing,8000);setInterval(hqPing,60000)
function openLiveGame(k,disc){
 const g=GAMES19.find(x=>x[0]===k);if(!g)return
 openLiveFrame(g[1],d=>{
  const nav=d.querySelector('[data-target="games"]')
  if(nav&&!nav.dataset.opened19){nav.dataset.opened19=1;nav.click()}
  const tile=d.querySelector('.catalog-tile[data-key="'+k+'"]')
  if(!tile)return false
  if(k==='table')window.mountTable19(d,disc)
  tile.click();return true
 },'‹ Ивенты',disc||k)
}
function openLiveFrame(title,go,homeLabel,disc){
 $('home').textContent=homeLabel;prevScreen=true;fromRoom=false;game='live';hide();$('app').hidden=false;$('ribbon').classList.add('game19');$('title').textContent=title
 const f=document.createElement('iframe');f.title=title;f.allow='fullscreen; geolocation';f.allowFullscreen=true
 f.onload=()=>{
  const w=f.contentWindow,d=f.contentDocument
  mix19?.frame(w)
  if(mix19)w.osSoundCue19=(name,key)=>{
   if(!f.isConnected||game!=='live'||!key)return
   if(name==='mute'){mix19.scene();return}
   if(key==='market'&&name==='buy'){play19('deal');return}
   if(key==='market'&&name==='turn')return
   // Only common transitions. No private target, role, elimination or result.
   if(key==='agent')return
   // One public lobby -> running cue for every player. Never inspect a role or title.
   if(key==='sabotage'&&name==='start'){play19('role');return}
   if(key==='sabotage'||key==='table'){
    if(!['start','win','lose','stamp','stamp-hard','tick','meeting'].includes(name))return
    if(name==='win'||name==='lose')name='finish'
   }
   const id=({start:'start',turn:'round',alert:'urgent',tick:'tick',win:'win',lose:'loss',finish:'finish',stamp:'stamp','stamp-hard':'stamp',buy:'success',join:'join',rare:'stars',meeting:'vote'})[name]
   if(id)play19(id)
  }
  w.addEventListener('zhidao:game-open',e=>{
   if(!f.isConnected)return
   mix19?.scene()
   if(!e.detail)return
   try{if(w.localStorage.getItem('zhidao.v4.game-sound')==='off')return}catch{}
   mix19?.warm('start')
   const id=({spy:'spy',cipher:'cipher',customs:'smuggle',fault:'fault',table:'lobby',agent:'mission',royale:'royale'})[e.detail==='table'?disc:e.detail]
   if(id)play19(id)
   if(['market','capture'].includes(e.detail))mix19?.background(e.detail==='market'?'market':'campus')
  })
  const type=d.createElement('link');type.rel='stylesheet';type.href='os-1.9/fonts19.css?v=f66b3bbe';d.head.append(type)
  const css=d.createElement('link');css.rel='stylesheet';css.href='os-1.9/game-frame.css?v=9f0347b6';d.head.append(css);d.documentElement.dataset.theme='dark'
  // Рынок, Захват и Саботаж: вид OS 1.9 и 3D-витрина.
  const look=d.createElement('link');look.rel='stylesheet';look.href='os-1.9/campus19.css?v=e8995ff2';d.head.append(look)
  const hero=d.createElement('script');hero.src='os-1.9/campus19.js?v=f9c4592e';d.head.append(hero)
  const step=()=>{
   if(!f.isConnected)return
   const gate=d.getElementById('authGate')
   if(gate&&!gate.hidden&&gate.dataset.state==='checking'||!go(d)){setTimeout(step,250);return}
   setTimeout(()=>{clearTimeout(late);wait.remove();f.classList.remove('opening19')},350)
  }
  step()
 }
 // Пока игра не открылась, под ней старый интерфейс: его не показываем.
 f.className='opening19'
 const wait=document.createElement('div');wait.className='wait19';wait.setAttribute('role','status');wait.textContent='Открываем…'
 const late=setTimeout(()=>{wait.textContent='Связь слабая, ещё загружаем. Можно вернуться и попробовать позже.'},15000)
 f.src='../index.html'
 $('inner').replaceChildren(f,wait)
}
let filesAt=0
const repLive=(()=>{
  // Рейтинг OS показывает настоящий REP сезона; без сезона остаётся демо.
  let st=null,at=0
  const sid=()=>window.account19?.rep?.sid?.()||null
  return {
    active:()=>Boolean(st&&sid()),
    fresh:()=>Boolean(st&&Date.now()-at<20000),
    async sync(){
      if(!sid()){st=null;return}
      st=await window.account19.rep.board();at=Date.now()
    },
    rows(){
      const map=new Map()
      ;[...st.leaders,...st.around].forEach(r=>map.set(r.rank,r))
      return [...map.values()].sort((x,y)=>x.rank-y.rank)
    },
    me:()=>st.me,
    total:()=>st.total
  }
})()
let arenaMode='table',awardReturn=false,cupId=0,rot16=-.14,pitch16=.12,storeY=0,onlyMine=false,animateCup=0,prizeCanvas,render16,arenaTime=0
const collection16=load('collection16',{won:[],read:[],pin:null})
const owns16=i=>collection16.won.includes(i)
// В сезоне кубки выдаёт сервер (cups.py); на телефоне только копия для показа. Без сезона — локальное демо.
const CUPS19=['compass','style','phrases','orbit','series','hainan','signal','memory','flag','friends',
  'royale','sabotage','agent','allgames','prize','grade','excellent','chronicle','orders','collector',
  'market','duel','table','crowd','swap','gift','daily','brilliant','rollcall','archive','craft','souvenir',
  'bronze','silver','gold','champion','streak','fiveday','zerotalk','legend']
const cupsLive=(()=>{
  let on=false,pending=new Set()
  const sid=()=>window.account19?.shop?.sid?.()||null
  function apply(st){
    if(collection16.who!==st.account_id){collection16.who=st.account_id;collection16.read=[];collection16.pin=null}
    const won=st.earned.map(c=>CUPS19.indexOf(c)).filter(i=>i>=0)
    const fresh=on?won.filter(i=>!collection16.won.includes(i)):[]
    collection16.won=won;on=true
    if(collection16.pin!=null&&!won.includes(collection16.pin))collection16.pin=null
    save('collection16',collection16)
    if(fresh.length)play19('achievement')
    if(fresh.length)toast('Новая награда · '+cups16[fresh[0]][0])
  }
  return {
    active:()=>Boolean(sid()||window.account19?.over),
    async sync(){
      if(!sid()){on=false;return}
      try{apply(await account19.shop.cups())}catch{}
    },
    async claim(i){
      if(!sid()||owns16(i)||pending.has(i))return
      pending.add(i)
      try{apply(await account19.shop.claimCup(CUPS19[i]))
        if(owns16(i)){toast('Новая награда · '+cups16[i][0]);if(page==='rating')goto16(arenaMode)}
      }catch{}
      pending.delete(i)
    }
  }
})()
function paintCup19(){                                   // кубок «на пропуске» в карточке профиля
  const anchor=$('badge19');if(!anchor)return
  let row=$('cup19')
  const i=collection16.pin
  const mini=document.querySelector('#pcard19 .pc19-cup')   // он же на карточке участника
  if(mini){mini.hidden=i==null||!owns16(i);if(!mini.hidden)mini.src=cupPictures[i]}
  if(i==null||!owns16(i)){row?.remove();return}
  if(!row){row=document.createElement('div');row.id='cup19';row.append(document.createElement('img'),document.createElement('b'));anchor.after(row)}
  row.firstChild.src=cupPictures[i];row.firstChild.alt='';row.lastChild.textContent=cups16[i][0]
}
function grant16(i,show=true){
 if(cupsLive.active()){if(i===0||i===2||i===4)cupsLive.claim(i);return}
 if(owns16(i)||i>=5)return
 collection16.won.push(i);save('collection16',collection16)
 if(show)toast('Новая награда · '+cups16[i][0])
}
function syncCups(){
 if(Object.values(equip()).some(Boolean)||symbol!==0)grant16(1,false)
 if(capsule.log.length)grant16(3,false)
}
function readPhrase16(i){
 if(!collection16.read.includes(i)){collection16.read.push(i);save('collection16',collection16)}
 if(collection16.read.length>=6)grant16(2)
}
window.winSix=()=>{if(game==='royale')grant16(4)}
const medalImage=i=>`<img class="cupImg16" alt="" src="${cupPictures[i]}">`
const btn16=(k,t,cl='',label='')=>`<button class="${cl}" data-arena="${k}" ${label?'aria-label="'+label+'"':''}>${t}</button>`
function pinned16(){
 const i=collection16.pin
 return btn16('profilecup',`${i==null?'<img src="'+icons.rating[1]+'" alt="">':medalImage(i)}<span>${i==null?'Награды сезона':cups16[i][0]}<small>${i==null?'Выбрать награду для пропуска':'Моя награда　·　'+cups16[i][1]}</small></span>${ico.right}`,'pinrow16')
}
const rep16=n=>n.toString().replace(/(\d)(\d{3})$/,'$1 $2')
const crest16=i=>badge(i===self16?symbol:players16[i][2])
const player16=i=>'Игрок '+pad(players16[i][0])
const shown19=i=>i!==20   // 20 -- «Торговец»: Рынок в эту смену скрыт
const cupAwarded=()=>collection16.won.filter(i=>i<cups16.length&&shown19(i)).length
function arenaTabs(){
 return `<div class="aTabs16">${btn16('table','Рейтинг',arenaMode==='table'?'chosen16':'')}${btn16('shelf','Награды　'+cupAwarded()+'/'+cups16.filter((c,i)=>shown19(i)).length,arenaMode!=='table'?'chosen16':'')}</div>`
}
const keys16=[0,1,2].map(i=>{
 let petals=''
 for(let j=0;j<9;j++)for(let dir of [-1,1])petals+=`<i data-os-paint="--j:${dir*(12+j*9)}deg;--b:${dir*35}deg"></i>`
 return `<div class="stand16 step16-${i}"><div class="champ16">${i===0?'<svg class="crown16" viewBox="0 0 80 42"><defs><linearGradient id="yellow16" x1="0" y1="0" x2="0" y2="1"><stop stop-color="white"/><stop offset=".45" stop-color="#ffcc20"/><stop offset=".8" stop-color="#ed7a00"/><stop offset="1" stop-color="#fff674"/></linearGradient></defs><path d="M4 9l20 13L40 3l16 19L76 9l-9 29H13Z" fill="url(#yellow16)"/><path d="M14 32h52"/><path d="M40 16l5 7-5 6-5-6Z" fill="#f54b09"/></svg>':''}${crest16(i)}<div class="laurel16">${petals}</div></div>
 <div class="block16"><div class="cap16"></div><b>${i+1}</b><strong>${player16(i)}</strong><small>${rep16(players16[i][1])} REP</small></div></div>`
}).join('')
function stadium16(){
 return `<div class="stadium16" aria-hidden="true"><div class="stands16"></div><div class="lamps16"></div><div class="lamps16 right16"></div><i></i><i></i><i></i><i></i><u></u></div>`
}
const crestLive=r=>{const b=badge(r.is_you?symbol:r.rank%5),c=gems[r.frame?.slice(3)];return c?`<span class="rim19${r.frame.startsWith('fr_legend')?' legend19':''}" data-os-paint="--gem:${c}">${b}</span>`:b}
function podiumLive(){
 const rows=repLive.rows()
 return [0,1,2].map(i=>{
  const r=rows.find(x=>x.rank===i+1)
  let petals=''
  for(let j=0;j<9;j++)for(let dir of [-1,1])petals+=`<i data-os-paint="--j:${dir*(12+j*9)}deg;--b:${dir*35}deg"></i>`
  return `<div class="stand16 step16-${i}"><div class="champ16">${r?crestLive(r):''}<div class="laurel16">${petals}</div></div>
 <div class="block16"><div class="cap16"></div><b>${i+1}</b><strong>${r?esc16(r.display_name):'—'}</strong><small>${r?rep16(r.rep)+' REP':'пока пусто'}</small></div></div>`
 }).join('')
}
const esc16=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
function platform16(){
 const live=repLive.active()
 return `<div class="arena16">${stadium16()}<div class="stageName16"><span>海南杯</span> ХАЙНАНЬ${live?'':'　/　04 <span>ДЕМО</span>'}</div>
 <div class="floor16"></div><div class="pod16">${live?podiumLive():keys16}</div></div>`
}
function climb16(me,best){
 if(me.next_rep>me.rep)return 'До следующего места ещё '+(me.next_rep-me.rep)+' REP'
 if(!best)return 'Первые REP ещё ни у кого'
 return me.rep>=best?'Ты впереди всех':'Заработай REP — и поднимешься выше'
}
function standingsLive(){
 const rows=repLive.rows(),me=repLive.me()
 let prev=0,body=''
 rows.forEach(r=>{
  if(prev&&r.rank>prev+1)body+='<div class="rank16 gap19"><i>…</i><span></span><b></b></div>'
  prev=r.rank
  body+=`<div class="rank16 ${r.is_you?'mine16':''}"><i>${pad(r.rank)}</i>${crestLive(r)}<span>${esc16(r.display_name)} ${r.is_you?'<small>ЭТО ТЫ</small>':''}</span><b>${rep16(r.rep)}</b></div>`
 })
 if(!rows.length)body='<div class="rank16 gap19"><i></i><span>Пока никто не набрал REP</span><b></b></div>'
 const foot=me?btn16('me',crestLive({is_you:1,rank:me.rank})+`<span>${me.rank}-е место из ${repLive.total()}<small>${climb16(me,rows[0]?.rep||0)}</small></span><b>${rep16(me.rep)} <small>REP</small></b>`,'mySpot16','Показать моё место в таблице'):''
 return `<div class="standings16">${platform16()}
 <div class="table16"><div class="trhead16"><span>Место</span><b>Участник</b><span>REP</span></div><div id="teams16">${body}</div></div>${foot}</div>`
}
function standings16(){
 if(repLive.active())return standingsLive()
 const pts=players16[self16][1],diff=players16[self16-1][1]-pts
 return `<div class="standings16">${platform16()}${btn16('show',medalImage(5)+'<b>Церемония награждения</b>'+fileIcons.play,'showBtn16')}
 <div class="table16"><div class="trhead16"><span>Место</span><b>Участник</b><span>REP</span></div><div id="teams16">${players16.map(([id,rep],i)=>`<div id="rank16-${i}" class="rank16 ${i===self16?'mine16':''}"><i>${pad(i+1)}</i>${crest16(i)}<span>${player16(i)} ${i===self16?'<small>ЭТО ТЫ</small>':''}</span><b>${rep16(rep)}</b></div>`).join('')}</div></div>
 ${btn16('me',crest16(self16)+`<span>${self16+1}-е место<small>До 6-го места ещё ${diff} REP</small></span><b>${pts} <small>REP</small></b>${ico.right}`,'mySpot16','Показать моё место в таблице')}</div>`
}
const hidden19=i=>SECRET19.includes(i)&&!owns16(i)
function shelf16(){
 return `<div class="glassCab16"><div class="headShelf16"><span>Витрина　奖杯</span>${btn16('toggle',onlyMine?'Показать все':'Только мои')}</div><div class="prizes16">
 ${SHELF19.map(([title,ids])=>{
  const list=ids.filter(i=>!onlyMine||owns16(i))
  return list.length?`<h3 class="group19">${title}<small>${ids.filter(owns16).length} из ${ids.length}</small></h3>`+list.map(i=>{const [name,han]=hidden19(i)?['Секретная награда','？？？']:cups16[i];return btn16('cup'+i,`<span class="tray16">${hidden19(i)?'<em class="secret19">?</em>':medalImage(i)}<i>${owns16(i)?fileIcons.check:fileIcons.lock}</i></span><b>${name}</b><small>${collection16.pin===i?'На пропуске':han}</small>`,owns16(i)?'own16':'')}).join(''):''
 }).join('')}</div></div>`
}
function prizeView16(){
 let [name,han,desc,action]=cups16[cupId],ok=owns16(cupId),why=ok?'Получено':cupId===2?'Просмотрено '+Math.min(6,collection16.read.length)+' / 6':cupId===5?'Приз за 1-е место':'Ещё не получено'
 const dragon=DRAGONS19.indexOf(cupId)
 if(dragon>=0&&!ok)why='Собрано '+collection16.won.filter(i=>i<cups16.length&&!DRAGONS19.includes(i)).length+' из '+(dragon+1)*10
 if(hidden19(cupId))[name,han,desc]=['Секретная награда','？？？','Что за неё нужно сделать, станет известно, когда она тебе достанется.']
 return `<div class="single16">${btn16('shelf',ico.left+' К витрине','back16')}<div class="stage16">
 <div class="dais16"></div><div id="cup16">${hidden19(cupId)?'<em class="secret19 big19">?</em>':medalImage(cupId)}</div>
 ${onlyMine&&cupAwarded()===1?'':btn16('prev',ico.left,'turnLeft16','Предыдущая награда')+btn16('next',ico.right,'turnRight16','Следующая награда')}
 <small class="hint16">Проведи пальцем по награде</small></div>
 <div class="more16"><small>${ok?fileIcons.check:fileIcons.lock}${why}　·　${han}</small><h2>${name}</h2><div>${cupId===2?'Нажми на каждую фразу и прочитай её вслух.':desc}</div>
 ${cupId===2?phrases19():''}
 ${cupId===2&&!ok?'':btn16(ok?'attach':'earn',ok?(collection16.pin===cupId?'Снять с пропуска':'На пропуск'):cupId===5&&repLive.active()?'К рейтингу':action,'gold')}</div></div>`
}
const phrases19=()=>`<div class="says19">${expressions.map((x,i)=>btn16('say'+i,`<b lang="zh">${x[1]}</b><small>${collection16.read.includes(i)?x[2]+' · '+x[3]:x[0]}</small>`,collection16.read.includes(i)?'read19':'')).join('')}</div>`
function show16(){
 return `<section class="ceremony16 ${reduced.matches?'fast16':''}"><div class="broadcast16"><i></i> НАГРАЖДЕНИЕ　·　颁奖典礼</div>
 <div class="callouts16" aria-hidden="true">${[2,1,0].map((i,j)=>`<div class="call16 step16-${i}" data-os-paint="--start:${1.6*j}s"><div class="coin16"><b>${i+1}</b></div><strong>${player16(i)}</strong><small>${['ЗОЛОТО','СЕРЕБРО','БРОНЗА'][i]}　·　${rep16(players16[i][1])} REP</small></div>`).join('')}</div>
 <div class="ending16"><div>Кубок Хайнаня</div><div id="cup16">${medalImage(5)}</div></div>${platform16()}
 <div class="finish16">${btn16('table','‹ Рейтинг')}${btn16('shelf','Награды　›','gold')+btn16('again','↻','','Повторить церемонию')}</div>
 ${btn16('skip','Пропустить　›','skip16')}</section>`
}
function scoreView(){
 syncCups();grant16(0,false)
 return `<div id="championship" class="mode-${arenaMode}">${['table','shelf'].includes(arenaMode)?arenaTabs():''}${({table:standings16,shelf:shelf16,prize:prizeView16,show:show16})[arenaMode]()}</div>`
}
function stopCup(){
 cancelAnimationFrame(animateCup);podiumTrack.pause();prizeCanvas?.remove()
}
function leaveArena(keep=false){
 if(page==='rating'){
  if(keep)storeY=$('teams16')?.scrollTop||q('.prizes16')?.scrollTop||0
  stopCup()
 }
 if(!keep){arenaMode='table';storeY=0;onlyMine=false}
 if(arenaMode==='show')arenaMode='table'
}
function goto16(k){
 stopCup()
 arenaMode=k;$('content').innerHTML=scoreView();$('content').scrollTop=0;mountArena()
}
function mountArena(){
 stereo18.sync()
 const scroller=$('teams16')||q('.prizes16')
 if(scroller){scroller.scrollTop=storeY;storeY=0;return}
 if(arenaMode==='show'&&!reduced.matches&&cfg.sound&&!quiet){podiumTrack.currentTime=0;podiumTrack.play().catch(()=>{})}
 arenaTime=performance.now()
 const holder=$('cup16');if(!holder)return
 if(arenaMode==='prize'&&hidden19(cupId)){const hint=q('.hint16');if(hint)hint.textContent='Секрет';return}
 if(!prizeCanvas){
  prizeCanvas=document.createElement('canvas');prizeCanvas.width=prizeCanvas.height=512
  try{render16=prizeRenderer(prizeCanvas)}catch{render16=null}
  prizeCanvas.addEventListener('webglcontextlost',()=>{
   const el=prizeCanvas.parentElement
   cancelAnimationFrame(animateCup)
   if(el){el.innerHTML=medalImage(arenaMode==='show'?5:cupId);if(q('.hint16'))q('.hint16').textContent='Плоский просмотр'}
   prizeCanvas=null;render16=null
  })
 }
 if(!render16){const hint=q('.hint16');if(hint)hint.textContent='Плоский просмотр';return}
 holder.replaceChildren(prizeCanvas)
 const i=arenaMode==='show'?5:cupId
 rot16=-.16;pitch16=.13
 let pointer=null,moved=0,last=0
 const draw=()=>render16?.(i,rot16,pitch16)
 const frame=t=>{
  if(!holder.isConnected||!render16)return
  if(!document.hidden&&pointer==null&&t-moved>1600&&t-last>36){
   if(arenaMode==='show'&&!moved){
    if(t-arenaTime>=4650||q('.fast16')){rot16=.54*Math.sin((t-arenaTime-5020)*.00105);draw()}
   }else{rot16+=Math.min(55,t-last)*.00059;draw()}
   last=t
  }
  animateCup=requestAnimationFrame(frame)
 }
 draw()
 if(!reduced.matches)animateCup=requestAnimationFrame(frame)
 holder.onpointerdown=e=>{if(!e.isPrimary)return;pointer=[e.clientX,e.clientY,rot16,pitch16];holder.setPointerCapture(e.pointerId)}
 holder.onpointermove=e=>{
  if(!pointer)return
  rot16=pointer[2]+(e.clientX-pointer[0])*.022;pitch16=Math.max(-.68,Math.min(.72,pointer[3]-(e.clientY-pointer[1])*.013));draw()
 }
 holder.onpointerup=holder.onpointercancel=()=>{pointer=null;moved=performance.now()}
}
function arenaBack(){goto16(arenaMode==='prize'?'shelf':'table')}
function arenaClick(e){
 const el=e.target.closest('[data-arena]');if(!el)return false
 if(animating)return true
 const k=el.dataset.arena
 if(k!=='show'&&k!=='again'&&!quiet)tone()
 if(k==='profilecup'){cupId=collection16.pin??0;arenaMode=collection16.pin==null?'shelf':'prize';openPanel('rating');return true}
 if(page!=='rating')return true
 if(k==='skip'){q('.ceremony16').classList.add('fast16');podiumTrack.pause();return true}
 if(k==='me'){
  const a=$('teams16'),r=repLive.active()?q('.rank16.mine16'):$('rank16-'+self16)
  if(!r)return true
  a.scrollTo({top:r.getBoundingClientRect().top-a.getBoundingClientRect().top+a.scrollTop-(a.clientHeight-r.offsetHeight)/2,behavior:reduced.matches?'instant':'smooth'})
 }else if(k==='toggle'){onlyMine=!onlyMine;goto16('shelf')}
 else if(k.startsWith('cup')){cupId=+k.slice(3);goto16('prize')}
 else if(k==='next'||k==='prev'){
  do{cupId=(cupId+(k==='next'?1:cups16.length-1))%cups16.length}while(!shown19(cupId)||onlyMine&&!owns16(cupId))
  goto16('prize')
 }else if(k==='attach'&&owns16(cupId)){
  collection16.pin=collection16.pin===cupId?null:cupId;save('collection16',collection16)
  flipped=false;openPanel('profile')
 }else if(k.startsWith('say')){
  const i=+k.slice(3)
  readPhrase16(i);goto16('prize')
  const clip=mix19?.speak(expressions[i]?.[1])
  if(clip)play19(clip)
 }else if(k==='earn'){
  if(cupId===5)goto16(repLive.active()?'table':'show')
  else if(cupId>5)goto16('shelf')
  else if(cupId===2&&cupsLive.active()){collection16.read=[0,1,2,3,4,5];save('collection16',collection16);cupsLive.claim(2)}
  else if(cupId===1||cupId===2){
   flipped=false;word=0;openPanel('profile')
   if(cupId===2)flip()
  }else if(cupId===3||cupId===4){
   awardReturn=true;launch(cupId===3?'cases':'royale')
  }
 }else if(k==='again')goto16('show')
 else if(['shelf','table','show'].includes(k))goto16(k)
 return true
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)podiumTrack.pause();else if(arenaMode==='show'&&page==='rating'&&performance.now()-arenaTime<7800&&cfg.sound&&!quiet&&!reduced.matches&&!q('.fast16')){podiumTrack.currentTime=(performance.now()-arenaTime)/1000;podiumTrack.play().catch(()=>{})}})

// Orthographic island panorama. The sky, shore and foliage are cached separately.
// The ocean samples the sky and city in horizontal slices at varying depths.
function makeBay17(canvas,thumb=false){
 const ctx=canvas.getContext('2d',{alpha:false})
 const layer=()=>document.createElement('canvas'), sky=layer(),palms=layer(),cloud=layer(),ref=layer()
 let cloudMap,cloudKey,w,h,H,S,X,Y,L,light,key='',sea,air,star,night,wet
 const tau=Math.PI*2,sin=Math.sin,cos=Math.cos,clamp=x=>Math.min(1,Math.max(0,x))
 const rand=(n=745)=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 const r=rand(),data=Float32Array.from({length:65536},r)
 function noise(x,y){
  let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b
  u=u*u*(3-2*u);v=v*v*(3-2*v)
  let i=(a+256*b)&65535
  return (data[i]*(1-u)+data[(i+1)&65535]*u)*(1-v)+(data[(i+256)&65535]*(1-u)+data[(i+257)&65535]*u)*v
 }
 const rgb=s=>s.match(/../g).map(x=>parseInt(x,16))
 const color=a=>'rgb('+a.map(Math.round)+')'
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 // Zenith, upper sky, low sky, horizon, cloud shadows, cloud tops, deep water, ridges, foliage
 const stops=[
 [0,'030b29 141d5a 353481 9a69ab 282960 616696 032355 131a42 020e24'],
 [5,'081135 35377c 865590 ffa485 55396a b47893 052950 1a2954 030f25'],
 [6.5,'254a96 948ac4 fba384 ffe59f da7482 fff2ca 065777 614969 172048'],
 [8,'0764b3 52c7f7 fde7ba fffae1 9baacd fffbed 00788c 346688 053d47'],
 [12,'0046aa 009eed 6de2ff e5fcff 79b9e2 ffffff 0062a1 096489 003b4e'],
 [16,'0750a2 30a8ed a7e7fa fff8c7 759acb fffbe1 03689b 205e85 063950'],
 [17.5,'1c398c 9886cf ff967f ffd875 a75680 ffe2a3 144687 4f406b 111f46'],
 [18.5,'132668 63499c f06580 ffaf53 75315d ffab76 102865 352452 0b163a'],
 [19.5,'040e36 272571 854184 fc906e 432361 a95792 09184e 23194d 050c2b'],
 [21,'030b29 141d5a 353481 9a69ab 282960 616696 032355 131a42 020e24'],
 [24,'030b29 141d5a 353481 9a69ab 282960 616696 032355 131a42 020e24']
 ].map(([t,s])=>[t,s.split(' ').map(rgb)])
 function gradient(c,a,b,pairs){
  const g=c.createLinearGradient(0,a,0,b)
  for(const [k,col] of pairs)g.addColorStop(k,col)
  return g
 }
 function glow(c,x,y,r,col,alpha=1){
  let g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,'transparent')
  c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function disk(c,x,y,s,col){c.beginPath();c.arc(x,y,s,0,tau);c.fillStyle=col;c.fill()}
 function poly(c,col,...pts){
  c.fillStyle=col;c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill()
 }
 function clouds(){
  let W=cloud.width=Math.min(560,Math.round(w*.65)),B=cloud.height=Math.max(50,Math.round(H*.56))
  const c=cloud.getContext('2d'),im=c.createImageData(W,B)
  if(cloudKey!==W+":"+B){
   cloudKey=W+":"+B
   cloudMap=new Float32Array(W*B*2)
   for(let j=0;j<B;j++)for(let i=0;i<W;i++){
   let x=i/W,y=j/B,d=1/(1.65-y),a=x*4.6*d,b=y*6*d,f=0,k=1
   for(let z=0;z<7;z++){f+=noise(a+11,b+36)*k;k*=.55;a=a*2.08+3;b=b*2.08-7}
   let pos=(i+j*W)*2;cloudMap[pos]=f;cloudMap[pos+1]=noise(a/42,b/42)
   }
  }
  for(let j=0;j<B;j++)for(let i=0;i<W;i++){
   let x=i/W,y=j/B,f=cloudMap[2*(i+j*W)]
   let q=clamp((f-1.13+wet*.28+Math.abs(x-.5)*.23)*4.3)*clamp((1-y)*9)
   let m=clamp(.24+1.6*(cloudMap[2*(i+j*W)+1]-.45)*.34+(f-1.16)*1.24+(1-y)*.27)
   if(!wet)m=clamp(m+.25)
   const pos=4*(i+W*j)
   for(let n=0;n<3;n++)im.data[pos+n]=L[4][n]+(L[5][n]-L[4][n])*m
   im.data[pos+3]=255*q*(wet?.91:.68)
  }
  c.putImageData(im,0,0)
 }
 function build(hour,weather){
  wet=weather/2
  let j=stops.findIndex(v=>v[0]>hour),[a,p]=stops[j-1],[b,q]=stops[j]
  light=clamp(Math.min(hour-5,20-hour)*.61)
  night=hour<5.6||hour>19.3
  L=p.map((v,i)=>{
   let m=mix(v,q[i],(hour-a)/(b-a)),grey=(m[0]+m[1]+m[2])/3
   return mix(m,[grey*.48,grey*.63,grey*.76],wet*.85)
  })
  let c=sky.getContext('2d'),g=L.map(color)
  c.fillStyle=gradient(c,0,H,[[0,g[0]],[.44,g[1]],[.79,g[2]],[1,g[3]]]);c.fillRect(0,0,w,H)
  let rng=rand(123)
  if(light<1)for(let i=0;i<290;i++){
   c.globalAlpha=rng()*(1-light)*(1-wet)*.96
   disk(c,rng()*w,rng()*H*.77,rng()*1.7*S,'white')
  }
  c.globalAlpha=1
  let phase=night?((hour+5)%24)/11:(hour-5.6)/13.7
  X=w*(.29+.44*phase);Y=H*(.97-.55*sin(Math.PI*phase))
  const radius=S*(night?27:33)
  star=night?'#e6faff':'#ffffe4'
  c.globalAlpha=1-wet*.94
  c.globalCompositeOperation='lighter'
  glow(c,X,Y,S*270,night?'#4c9aff':'#ffb33a',night?.4:.5)
  glow(c,X,Y,radius*2.3,star,.72)
  c.globalCompositeOperation='source-over'
  disk(c,X,Y,radius,star)
  if(night)for(let i=0;i<36;i++){let a=rng()*tau,d=rng()*.78*radius;disk(c,X+cos(a)*d,Y+sin(a)*d,rng()*.18*radius,'#5daadd1c')}
  c.globalAlpha=1
  clouds();c.drawImage(cloud,0,0,w,H)
  if(!night&&hour>6&&hour<19)glow(c,X,Y,radius*3,'#fff7a4',.36*(1-wet))
  for(let j=0;j<4;j++){
   let col=mix(L[3],L[7],.28+.18*j)
   c.fillStyle=gradient(c,H-104*S,H,[[0,color(col)],[1,color(mix(col,L[3],.24))]])
   c.beginPath();c.moveTo(0,H)
   for(let x=0;x<=w+2;x+=1){
    let u=x/w,t=u*8+27*j,amp=.24+Math.abs(u-.57)*1.65
    let n=noise(t,18)+.36*noise(t*2,14)+.13*noise(t*8,6)+.06*noise(t*32,57)+.028*rng()
    c.lineTo(x,H-S*(amp*(119-16*j)*n-j*10))
   }
   c.lineTo(w,H);c.fill()
  }
  const lamp=clamp((.9-light)*2+wet*.36+(hour>=17.5&&hour<=19.5?.7:0))
  // Lingshui waterfront, hotels and curved glass sails.
  c.save();c.translate(0,H);c.scale(S,S)
  for(let n=0;n<52;n++){
   let x=rng()*w/S*.44,b=4+rng()*15,h=(8+rng()*63)*(1-x*S/w*1.78)
   let rgb=mix(L[8],L[7],rng()*.7+.27)
   c.fillStyle=color(rgb);c.fillRect(x,-h,b,h)
   c.fillStyle='#bdedff47';c.fillRect(x,-h,b,1);c.fillRect(x+b-2,-h,2,h)
   for(let y=-h+3;y<0;y+=4)for(let u=x+2;u<x+b-2;u+=4){
    c.fillStyle=rng()<lamp*.66?(rng()<.66?'#ffe593':'#ffac72'):'#aaf5ff50';c.fillRect(u,y,1.9,1.6)
   }
  }
  for(let [x,z] of [[.103,1.12],[.168,.84],[.223,.58]]){
   c.save();c.translate(w*x/S,0);c.scale(z,z);c.beginPath();c.moveTo(-20,0);c.quadraticCurveTo(-14,-83,18,-122);c.quadraticCurveTo(9,-61,24,0);c.closePath();c.clip()
   c.fillStyle=gradient(c,-122,0,[[0,color(mix(L[2],L[7],.38))],[1,g[8]]]);c.fillRect(-21,-124,49,126)
   for(let y=-120;y<0;y+=4){c.fillStyle=rng()<lamp*.21?'#ffcd76':'#b8e4ff6b';c.fillRect(-20,y,46,1.4)}
   c.fillStyle='#04163370';c.fillRect(3,-120,18,120);c.fillStyle=lamp?'#7ceaff':'#d5faff';c.fillRect(11,-120,1.7,120)
   c.restore()
  }
  c.restore()
  for(let j=0;j<2;j++){
   c.fillStyle=color(mix(L[8],L[7],j?.15:.37))
   c.beginPath();c.moveTo(0,H)
   for(let i=0;i<=w;i++){
    let u=i/w,t=clamp(j?1-u*2.15:1-(1-u)*3.65)
    c.lineTo(i,H-S*(t>0?t*(j?13:59)+Math.min(1,t*3)*(11*noise(u*48,6)+rng()*8):0))
   }c.lineTo(w,H);c.closePath();c.fill()
  }
  c.save();c.translate(w*.834,H-21*S);c.scale(S,S)
  poly(c,'#f3e5d6',-7,1,-4,-31,4,-31,7,1);poly(c,'#587097',2,1,1,-31,4,-31,7,1)
  poly(c,'#f14531',-5,-14,5,-14,6,-6,-6,-6)
  c.fillStyle='#172648';c.fillRect(-7,-31,14,3);c.fillRect(-5,-41,10,10)
  poly(c,'#d6372e',-8,-40,0,-48,8,-40)
  c.fillStyle='#fff4a8';c.fillRect(-3,-39,6,7)
  if(lamp)glow(c,0,-36,23,'#ffb637',.88)
  c.restore()
  for(let i=0;i<95;i++){
   let x=rng()*w
   if(x/w>.46&&x/w<.78)continue
   c.globalAlpha=lamp;glow(c,x,H-4*S,7*S,'#ff922d',.87);disk(c,x,H-4*S,1.4*S,'#ffef9a')
  }
  c.globalAlpha=1
  air=g[3];sea=gradient(ctx,H,h,[[0,color(mix(L[3],L[6],.44))],[.34,color(mix(L[6],L[1],.26))],[1,color(mix(L[8],L[6],.48))]])
  foliage()
 }
 function foliage(){
  let c=palms.getContext('2d'),rng=rand(827)
  c.clearRect(0,0,w,h)
  function leaf(x,y,ang,size){
   c.save();c.translate(x,y);c.rotate(ang);c.scale(size,size)
   for(let j=-1;j<=1;j+=2){
    for(let i=0;i<62;i++){
     let u=i/62,ax=260*u,ay=94*u*u-54*u,k=(.17+Math.pow(sin(u*3.13),.7))*(.53+rng()*.5),len=k*70
     let dx=24+u*42+j*-15,dy=j*len+16
     c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(ax+dx*.32,ay+dy*.66,ax+dx,ay+dy+9);c.quadraticCurveTo(ax+dx*.3+9,ay+dy*.47,ax+8,ay);c.fillStyle=color(mix(L[8],L[7],.05+rng()*.35))
     c.fill()
    }
   }
   c.beginPath();c.moveTo(-14,3);c.quadraticCurveTo(100,-30,258,41);c.quadraticCurveTo(100,-23,-14,8);c.fillStyle=color(L[8]);c.fill()
   c.restore()
  }
  for(let j=0;j<2;j++){
   c.save();c.translate(j?w:0,0);c.scale((j?-1:1)*S,S)
   let z=j?.76:1
   for(let [a,m] of [[.15,1.26],[1.55,1.19],[.94,1.19],[.52,1.22],[1.24,.82],[-.16,1.5]])leaf(-25,-20,a,m*z)
   c.restore()
  }
 }
 function junk(c,x,y,size,t){
  c.save();c.translate(x,y);c.scale(size,size);c.rotate(.029*sin(t*1.4))
  poly(c,'#13223c',-49,-11,48,-10,33,1,-32,1)
  poly(c,'#c2662d',-47,-10,45,-10,38,-7,-43,-7)
  c.fillStyle='#202743';c.fillRect(-24,-17,41,9);c.fillStyle='#ffe39c';for(let i=-21;i<16;i+=6)c.fillRect(i,-15,4,4)
  for(let [a,z] of [[4,1],[-29,.62]]){
   c.save();c.translate(a,-16);c.scale(z,z);c.fillStyle='#291d30';c.fillRect(-1,-72,2,76)
   for(let i=0;i<8;i++){
    let u=i/8,v=u+.125,b=u=>19+sin(u*2.9)*18
    poly(c,i%2?'#ee5020':'#ff7030',-4-u*6,-66+65*u,b(u),-75+70*u,b(v),-76+70*v,-4-v*6,-67+65*v)
    poly(c,'#8e16216b',-4-u*6,-66+65*u,b(u),-75+70*u,-4-v*6,-67+65*v)
   }c.restore()
  }
  c.restore()
 }
 return (ratio,hour,weather,t)=>{
  const id=[ratio,hour,weather].join(':')
  if(canvas.width!==w)key=''                 // холст занимали живые обои
  if(id!==key){
   if(!key||w!==Math.round(h*ratio)){
    h=canvas.height=thumb?Math.min(canvas.height,480):Math.round(Math.min(1480,1200/ratio))
    w=canvas.width=Math.round(h*ratio)
    S=Math.min(w/690,h/760)
    H=Math.floor(h*(ratio<.86?.496:.59))
    sky.width=ref.width=palms.width=w;sky.height=ref.height=H;palms.height=h
   }
   build(hour,weather);key=id
  }
  let c=ctx,rng=rand(178),k=ref.getContext('2d')
  k.drawImage(sky,0,0)
  if(light<.8)for(let i=0;i<58;i++){
   let x=rng()*w,y=rng()*H*.69
   k.globalAlpha=(1-light)*(.5+.5*sin(t*2+i))*(1-wet)
   disk(k,x,y,S*1.35,'#d9faff')
  }
  k.globalAlpha=1
  let shipX=(((t*.012+.48)%1.3)-.15)*w,shipY=H+S*(86+1.6*sin(t*1.8))
  c.drawImage(ref,0,0);c.fillStyle=sea;c.fillRect(0,H,w,h-H)
  // Reflected strips grow with distance from the shore.
  c.save();c.translate(0,2*H);c.scale(1,-1)
  for(let y=0;y<Math.min(h-H,H);){
   let u=y/H,z=1+Math.floor(u*6),v=sin(233*u-t*2)+sin(76*u+t*1.6)+sin(378*u+t)
   let sy=Math.max(0,Math.min(H-z,H-y-z+Math.round(v*(1+u*21))))
   let dx=v*(1+u*19)*S
   c.globalAlpha=(1-u)*(.5+.05*v)*(1-.5*wet)
   c.drawImage(ref,0,sy,w,z,dx-26,H-y-z,w+52,z);y+=z
  }c.restore()
  for(let i=0;i<1480;i++){
   let u=rng()**1.65,y=H+u*(h-H),x=rng()*w
   let f=sin(i*18+t*(1.1+u))*.5+.5
   x+=sin(t*.72+i)*S*(2+u*11)
   let s=S*(2+rng()*24)*(u*1.3+.38),spec=Math.abs(x-X)<S*(8+u*147)*rng()
   c.fillStyle=spec?star:i%4?'#d8fbff':'#051e4d'
   c.globalAlpha=f*(spec?.97*(1-wet*.76):.06+rng()*.22)
   c.fillRect(x,y,s,(1+u*2)*S)
  }
  c.globalAlpha=1
  for(let i=0;i<6;i++){
   let x=((.61+.022*t+.034*i)%1.3-.15)*w,y=H*.65+S*(sin(i*4)*16-i*6+sin(t+i)*4),a=S*(6+3*sin(i*3)),z=sin(t*3+i*1.7)
   c.beginPath();c.moveTo(x-a,y+z*a*.41);c.quadraticCurveTo(x-a*.35,y-a*.4,x,y);c.quadraticCurveTo(x+a*.54,y-a*.52,x+a,y+z*a*.35);c.strokeStyle=color(L[8]);c.lineWidth=S*1.8;c.stroke()
  }
  c.save();c.translate(0,shipY*2);c.scale(1,-1);c.globalAlpha=.22
  junk(c,shipX,shipY,S*.83,t);c.restore()
  for(let i=0;i<25;i++){
   c.fillStyle=color(L[6]);c.globalAlpha=.28
   c.fillRect(shipX+(-36+15*sin(i+t))*S,shipY+i*3*S,68*S,(1+sin(t*2+i))*S)
  }
  c.globalAlpha=1;junk(c,shipX,shipY,S*.83,t)
  if(light<.8||hour>=17.5){
   for(let n=0;n<145;n++){
    let u=rng()**2,x=[.053,.14,.208,.269,.834][n%5]*w+S*(rng()-.5)*(7+u*24)
    c.globalAlpha=(1-u)*(.3+.23*sin(n+t*2.6));c.fillStyle=n%3?'#ffc164':'#98ebff'
    c.fillRect(x,H+S*195*u,2+9*S*rng(),1.7*S)
   }c.globalAlpha=1
  }
  c.drawImage(palms,0,0)
  if(weather===2){
   c.lineWidth=S*1.35
   for(let j=0;j<3;j++){
    c.strokeStyle=['#d9f7ff42','#daf6ff7f','#cbedff9c'][j];c.beginPath()
    for(let i=0;i<160-j*57;i++){
     let u=(rng()+t*(.68+j*.52))%1,x=((rng()-.19*u+1)%1)*w,y=u*(h+60)-60,a=(7+j*12)*S
     c.moveTo(x,y);c.lineTo(x-.19*a*w/h,y+a)
    }c.stroke()
   }
   for(let i=0;i<68;i++){
    let x=rng()*w,y=H+rng()*(h-H),a=(rng()+t*1.55)%1
    c.globalAlpha=(1-a)*.69;c.beginPath();c.ellipse(x,y,13*S*a,2.1*S*a,0,0,tau);c.stroke()
   }c.globalAlpha=1
  }
 }
}

// Пресеты сохраняют выбранный свет независимо от погоды и времени в студии.
const presetHours17=[17.8,22,12]
function presetThumb17(canvas,i){
 makeBay17(canvas,true)(canvas.width/canvas.height,presetHours17[i],0,0)
}
const draw17=makeBay17($('bay17')),themes17=['Лазурь','Нефрит','Ирис','Коралл'],wx17=['晴','多云','雨']
let cycle17=null,cycleAt17=0,cycleTimer17
let draft17=null,focus17=null,stamp17='',input17=0
const minute17=()=>{
 if(cycle17!==null)return cycle17
 const pref=draft17||cfg,d=local(Date.now())
 return pref.auto===false?pref.minute:d.getUTCHours()*60+d.getUTCMinutes()
}
const isNight17=()=>minute17()<336||minute17()>=1160
const time17=m=>pad(Math.floor(m/60))+':'+pad(m%60)
const sym17=n=>'<span class="symbol17 type'+n+'"><i></i><b></b><u></u></span>'
const wallName17=()=>isLive(equip().wallpaper)?catalog[equip().wallpaper]?.name_ru||'Живые обои':'Живая бухта'
function studioLink17(){
 const own=isLive(equip().wallpaper)
 return '<button class="open17'+(own?' own19':'')+'" data-climate="open">'+(own?'<canvas data-card19 width="360" height="110"></canvas>':'')+'<span>'+wallName17()+'<small>'+(isLive(equip().wallpaper)||(!equip().wallpaper&&cfg.base===3)?'На рабочем столе':'Живые обои')+'\u00a0· '+themes17[cfg.theme||0]+'</small></span><i>Настроить ›</i></button>'+(own?'<button class="line bezel" data-open="base3">Вернуть Живую бухту<span>›</span></button>':'')
}
function syncClimate17(){
 const d=draft17||cfg,show=!!draft17||!scene
 $('device').dataset.hue=d.theme||0
 $('device').classList.toggle('dark17',isNight17())
 $('device').classList.toggle('bayOn17',show)
 $('bay17').hidden=!show
 $('water').hidden=show
 const w=$('weather17'),sk=real?real.sky:weather,str=sk+'-'+(real?real.temp:'')
 if(w.dataset.state!==str){
  w.dataset.state=str
  w.innerHTML=sym17(sk)+'<span><b>'+(real?real.temp+'°</b> '+wx17[sk]:wx17[sk]+'</b>')+'<small>'+skyNames[sk]+'</small></span>'
  w.setAttribute('aria-label',(real?'В Линшуе '+real.temp+'°, ':'Небо на обоях: ')+skyNames[sk]+'. Настроить живую бухту')
 }
}
function open17(){
 if(animating||game)return
 dismissPop();focus17=document.activeElement
 draft17={minute:minute17(),auto:cfg.auto!==false,theme:cfg.theme||0,weather,pick:sky18,move:cfg.move}
 let box=$('studio17')
 box.innerHTML=`
 <div id="look17">
 <div class="top17 glass"><b>${wallName17()}</b><span>海南　/　陵水</span>
 <button data-climate="zoom" aria-label="На весь экран"><svg viewBox="0 0 24 24"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg></button></div>
 <button id="enlarge17" data-climate="zoom" aria-label="Посмотреть обои на весь экран"></button>
 <div class="foot17"><button id="return17" class="glass" data-climate="zoom">‹　Назад</button><button id="film17" class="glass" data-climate="film">▶　Сутки за 12 с</button></div></div>
 <div id="panel17">
 <div id="controls17">
 <div class="meter17"><span>Свет</span><strong id="hour17"></strong><button data-climate="auto" class="switch17"><i></i>По Хайнаню</button></div>
 <input id="scrub17" type="range" min="0" max="1439" step="1" aria-label="Время суток на обоях">
 <div class="times17">${['Рассвет','День','Закат','Ночь'].map((s,i)=>'<button data-climate="time'+i+'">'+s+'</button>').join('')}</div>
 <div class="label17">Небо на обоях <small>天气</small>${real?'<button data-climate="realsky" class="switch17"><i></i>Настоящее</button>':''}</div>
 <div class="wx17">${skyNames.map((s,i)=>'<button data-climate="sky'+i+'">'+sym17(i)+s+'</button>').join('')}</div>
 ${real?'<div class="src17">'+weatherLine()+'</div>':''}
 <div class="label17">Цвет панелей <small id="name17"></small></div>
 <div class="palette17">${themes17.map((s,i)=>'<button data-climate="hue'+i+'" data-hue="'+i+'" aria-label="'+s+'"><i></i></button>').join('')}</div>
 <div class="motion17"><span>Анимация обоев</span><button class="switch17" data-climate="move"><i></i><span></span></button></div>
 </div>
 <div class="end17"><button data-climate="cancel" class="glass">Отмена</button><button data-climate="apply" class="gold">На рабочий стол　›</button></div>
 </div>`
 $('device').classList.add('editing17');box.hidden=false
 for(const el of document.querySelectorAll('header,main,footer,#sheet'))el.inert=true
 $('scrub17').oninput=e=>{
  draft17.auto=false;draft17.minute=+e.target.value
  cancelAnimationFrame(input17);input17=requestAnimationFrame(()=>{if(draft17)refresh17()})
 }
 size17.observe($('look17'));refresh17();q('[data-climate=auto]').focus({preventScroll:true})
}
function fit17(){
 if(!draft17)return
 const el=$('look17'),can=$('bay17'),bar=q('.top17')
 const y=bar.offsetHeight?bar.offsetTop+bar.offsetHeight:0
 can.style.cssText="width:"+el.clientWidth+"px;height:"+Math.max(1,el.clientHeight-y+12)+"px;top:"+y+"px"
}
const size17=new ResizeObserver(()=>{if(draft17){fit17();paint()}})
function refresh17(){
 let d=draft17,m=minute17()
 $('hour17').textContent=time17(m)
 $('scrub17').value=m;$('scrub17').setAttribute('aria-valuetext',time17(m))
 $('name17').textContent=themes17[d.theme]
 const press=(k,v)=>q('[data-climate='+k+']').setAttribute('aria-pressed',v)
 press('auto',d.auto);press('move',d.move&&!reduced.matches)
 let btn=q('[data-climate=move]');btn.disabled=reduced.matches
 btn.lastElementChild.textContent=reduced.matches?'Система':d.move?'Вкл':'Выкл'
 for(let i=0;i<4;i++){
  press('hue'+i,i===d.theme)
  press('time'+i,!d.auto&&i===(m<330||m>=1160?3:m<480?0:m<990?1:2))
  if(i<3)press('sky'+i,i===d.weather)
 }
 if(q('[data-climate=realsky]'))press('realsky',d.pick<0)
 syncClimate17();fit17();paint()
}
function back17(){
 if($('device').classList.contains('full17'))zoom17()
 else exit17(false)
}
function stop17(){
 cycle17=null;clearInterval(cycleTimer17)
 const b=$('film17')
 if(b)b.textContent='▶　Сутки за 12 с'
}
function cycleTick17(elapsed){
 if(!draft17||elapsed>=12000||reduced.matches){
  stop17()
  if(draft17)refresh17()
  return
 }
 cycle17=(360+Math.floor(elapsed*.12))%1440
 $('film17').textContent='Ⅱ　'+time17(cycle17)+'　Стоп'
 paint()
}
function run17(){
 if(cycle17!==null){stop17();refresh17();return}
 cycleAt17=performance.now()
 cycleTick17(0)
 cycleTimer17=setInterval(()=>cycleTick17(performance.now()-cycleAt17),90)
}
function zoom17(){
 stop17()
 let full=$('device').classList.toggle('full17')
 $(full?'return17':'enlarge17').focus({preventScroll:true});refresh17()
}
function exit17(apply){
 if(apply){
  const {weather:chosen,pick,...settings}=draft17
  const bought=isLive(equip().wallpaper)          // купленные обои остаются на столе
  weather=chosen;sky18=pick;save('sky18',pick);Object.assign(cfg,settings,bought?{}:{base:3});save('prefs',cfg)
  if(!bought&&shop?.equipped){delete shop.equipped.wallpaper;save('shop',shop)}
  if(page)hide()
 }
 stop17();size17.disconnect();$('bay17').removeAttribute('style');draft17=null;$('device').classList.remove('editing17','full17')
 $('studio17').hidden=true;$('studio17').replaceChildren()
 for(const el of document.querySelectorAll('header,main,footer,#sheet'))el.inert=false
 update()
 if(!apply&&focus17?.isConnected)focus17.focus({preventScroll:true})
 else $('weather17').focus({preventScroll:true})
 focus17=null
}
function climateClick17(e){
 let k=e.target.closest('[data-climate]')?.dataset.climate
 if(!k)return !!draft17
 tone()
 if(k==='open'){if(!window.account19?.locked?.('climate','Обои'))open17()}
 else if(k==='zoom')zoom17()
 else if(k==='film')run17()
 else if(k==='apply'||k==='cancel')exit17(k==='apply')
 else if(draft17){
  let i=+k.at(-1),d=draft17
  if(k==='auto'){d.minute=minute17();d.auto=!d.auto}
  if(k==='move')d.move=!d.move
  if(k.startsWith('hue'))d.theme=i
  if(k.startsWith('sky'))d.weather=d.pick=i
  if(k==='realsky'){d.pick=d.pick<0?d.weather:-1;if(d.pick<0)d.weather=real.sky}
  if(k.startsWith('time')){d.auto=false;d.minute=[385,730,1080,1320][i]}
  refresh17()
 }
 return true
}
setInterval(()=>{
 let m=minute17()
 if(cycle17!==null||m===stamp17||document.hidden)return
 stamp17=m
 if(draft17)refresh17()
 else{
  syncClimate17()
  if(page==='day'&&q('.sky')){q('.sky').outerHTML=sky();tickDay()}
  if(!cfg.move||reduced.matches)paint()
 }
},5000)
reduced.addEventListener('change',()=>{if(draft17){stop17();refresh17()}})

// Настоящая погода Линшуя приходит с сервера (MET Norway). Нет ответа — градусов нет.
const weatherLine=()=>'В Линшуе '+real.temp+'°, '+skyNames[real.sky].toLowerCase()+' · прогноз MET Norway'
let weatherTimer
async function pullWeather(){
 clearTimeout(weatherTimer)
 try{real=(await window.account19.weather()).now}catch{}
 weatherTimer=setTimeout(pullWeather,real?900000:60000)
 window.liveWeather19=Boolean(real)
 if(draft17)return
 weather=sky18>=0?sky18:real?real.sky:0
 syncClimate17()
 if(real&&!window.account19.departure)$('weather17').hidden=false
 if(page==='day'&&q('.sky')){q('.sky').outerHTML=sky();tickDay()}
 if(!cfg.move||reduced.matches)paint()
}
setTimeout(pullWeather,1500)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pullWeather()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&cycle17!==null)stop17()})

// One transport survives re-rendering and minimization. A user pause clears intent,
// a game, the event shelf, ceremony or hidden document only suspends playback.
icons.stereo=['Музыка','icons19/music.webp']
const stereo18=(()=>{
 const discs=[
  ['Остров грёз','梦之岛','Mèng zhī dǎo','island.mp3',editionArt[5],'#62efff',49.50,120],
  ['Скорость','极速','Jísù','speed.mp3',editionArt[0],'#9eff65',46.786,168],
  ['Ночной рынок','夜市','Yèshì','market.mp3','label-market.webp','#ffb45c',51.875,96],
  ['Лунный свет','月光','Yuèguāng','moon.mp3',editionArt[4],'#b3a5ff',52.895,76],
  ['Голубая бухта','蓝色海湾','Lánsè hǎiwān',song.src,landscapes[2],'#43ffe6',17.143,112],
  ['Стеклянный прилив','玻璃潮','Bōli cháo','aero/glass-tide.mp3','aero/glass-tide.webp','#54efff',96,0],
  ['Ангел связи','拨号天使','Bōhào tiānshǐ','aero/dial-up-angel.mp3','aero/dial-up-angel.webp','#eca5ff',96,0],
  ['Нефритовый сад','翡翠花园','Fěicuì huāyuán','aero/jade-garden.mp3','aero/jade-garden.webp','#98ff93',96,0],
  ['Санья онлайн','三亚在线','Sānyà zàixiàn','aero/sanya-hyperlink.mp3','aero/sanya-hyperlink.webp','#ff9873',96,0],
  ['Спящий режим','睡眠模式','Shuìmián móshì','aero/sleep-mode.mp3','aero/sleep-mode.webp','#9aafff',96,0],
  ['Неоновый дождь','霓虹雨','Níhóng yǔ','aero/neon-rain.mp3','aero/neon-rain.webp','#ff83cc',104,0],
  ['Последний монорельс','末班单轨列车','Mòbān dānguǐ lièchē','aero/last-monorail.mp3','aero/last-monorail.webp','#6bfaff',108,0],
  ['Коралловый кеш','珊瑚缓存','Shānhú huǎncún','aero/coral-cache.mp3','aero/coral-cache.webp','#b5ff86',100,0],
  ['Невесомость','失重','Shīzhòng','aero/zero-gravity.mp3','aero/zero-gravity.webp','#ba97ff',106,0],
  ['Рассвет.exe','日出','Rìchū','aero/sunrise-exe.mp3','aero/sunrise-exe.webp','#ffb37a',110,0]
 ]
 const presets=[['Ровно',0,0,0,0,0],['Бас',6,3,-1,0,1],['Поп',-1,2,4,2,1],['Электро',4,1,-2,2,5]]
 const freq=[80,250,1000,4000,12000]
 const paths={
  play:'M7 4v16l13-8Z',pause:'M5 4h5v16H5zM14 4h5v16h-5z',next:'M4 5v14l11-7zM16 5h3v14h-3z',prev:'M20 5v14L9 12zM5 5h3v14H5z',
  vol:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 6q6 6 0 12',mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
  eq:'M5 3v7m0 4v7M12 3v12m0 4v2M19 3v2m0 4v12M2 12h6m1 5h6m1-10h6',
  heart:'M12 20 3.8 12C-2 5 7 0 12 7c5-7 14-2 8.2 5Z',
  repeat:'M20 11V8a2 2 0 0 0-2-2H4m3-3L4 6l3 3m-3 4v3a2 2 0 0 0 2 2h14m-3 3 3-3-3-3',
  random:'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
  disk:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM6 10l4-4m4 12 4-4'
 }
 const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="i18 '+k+'"><path d="'+paths[k]+'"/></svg>'
 const key=(k,txt,name,attr='')=>'<button type="button" data-mu="'+k+'" '+(name?'aria-label="'+name+'"':'')+' '+attr+'>'+txt+'</button>'
 const builtIn=discs.length
 const settings=load('player18',{}),a=new Audio()
 // Before Aero, slot 5 held the podium cue and later slots were seasonal.
 if(settings.aero===true && settings.id>=10){settings.id=0;settings.at=0}
 if(!settings.aero){
  if(settings.id>=5){settings.id=0;settings.at=0}
  settings.likes=(settings.likes||[]).filter(n=>n<5)
 }
 let id=discs[settings.id]?settings.id:0,take=discs[settings.id]?Number(settings.at)||0:0,vol=settings.vol??64,restore=vol||64,mode=settings.mode||0,
     likes=new Set((settings.likes||[]).filter(n=>n<builtIn)),gains=settings.gains||[0,0,0,0,0],style=settings.style||0,
     tab='deck',only=false,intent=false,pending=false,graph=false,eq=[],meter,bands,gain,frame=0,lastPaint=0,
     peaks=Array(32).fill(0),lastSave=0,history=[],bag=[],version=0
 const title=()=>discs[id][0],dur=()=>Number.isFinite(a.duration)?a.duration:discs[id][6]
 const at=()=>take||a.currentTime||0
 const clock=n=>pad(Math.floor(n/60))+':'+pad(Math.floor(n)%60)
 let hushed=false
 const pausedByOS=()=>hushed||document.hidden||game||!cfg.sound||page==='events'||page==='rating'&&arenaMode==='show'
 const store=()=>{
  if(albumKey)save(albumKey,[...likes].filter(n=>n>=builtIn).map(n=>discs[n][3]))
  save('player18',{aero:2,id:id<builtIn?id:0,at:id<builtIn?at():0,vol,mode,likes:[...likes].filter(n=>n<builtIn),gains,style})
 }
 const cover=i=>'background-image:url('+discs[i][4]+')'
 const all=(s,f)=>document.querySelectorAll(s).forEach(f)
 function plug(){
  if(!graph){
   try{
    context??=new AudioContext()
    const source=context.createMediaElementSource(a)
    meter=context.createAnalyser();meter.fftSize=2048;meter.minDecibels=-87;meter.maxDecibels=-27;meter.smoothingTimeConstant=.68
    bands=new Uint8Array(meter.frequencyBinCount)
    eq=freq.map((f,i)=>{
     let filter=context.createBiquadFilter();filter.type=i===0?'lowshelf':i===4?'highshelf':'peaking'
     filter.frequency.value=f;filter.Q.value=1;filter.gain.value=gains[i];return filter
    })
    gain=context.createGain()
    const limiter=context.createDynamicsCompressor()
    limiter.threshold.value=-5;limiter.ratio.value=8;limiter.attack.value=.004
    let node=source
    for(const n of [...eq,meter,gain,limiter,context.destination]){node.connect(n);node=n}
    graph=true;volume()
   }catch{graph='plain';volume()}
  }
  if(context?.state==='suspended')context.resume().catch(()=>{})
 }
 function volume(){
  const scale=mix19?.volume('music')??1
  if(gain)gain.gain.setTargetAtTime(scale*vol/100*(id===4?1.7:id===5?.87:1),context.currentTime,.017)
  else if(graph==='plain')a.volume=scale*vol/100
  if($('vol18')){
   $('vol18').value=vol;$('vol18').style.setProperty('--pos',vol+'%')
   $('v18').textContent=vol
   q('[data-mu=mute]').innerHTML=icon(vol?'vol':'mute')
   q('[data-mu=mute]').setAttribute('aria-label',vol?'Выключить звук плеера':'Вернуть звук')
  }
 }
 function tune(){
  eq.forEach((f,i)=>f.gain.setTargetAtTime(gains[i],context.currentTime,.018))
  if(!$('board18'))return
  presets.forEach((p,i)=>q('[data-mu=preset'+i+']').setAttribute('aria-pressed',p.slice(1).every((g,j)=>gains[j]===g)))
  gains.forEach((g,i)=>{
   $('hz18'+i).value=g;$('db18'+i).textContent=(g>0?'+':'')+g
   $('hz18'+i).setAttribute('aria-valuetext',g+' дБ')
  })
 }
 function setSrc(){
  version++;pending=false;a.pause();a.src=discs[id][3];a.preload='metadata';a.load();volume()
 }
 a.addEventListener('loadedmetadata',()=>{
  if(take){a.currentTime=take<dur()-.1?take:0;take=0}progress()
 })
 function start(){
  if(!cfg.sound){mix19?.mute(false);cfg.sound=true;save('prefs',cfg);toast('Звук оболочки включён')}

  intent=true;plug();sync()
 }
 function toggle(){
  if(intent&&!pausedByOS()){intent=false;sync();store()}else start()
 }
 function sync(){
  volume()
  const wanted=intent&&!pausedByOS()&&(mix19?.volume('music')??1)>0
  if(!wanted){
   if(!a.paused||pending){version++;pending=false;a.pause();store()}
  }else if(a.paused&&!pending){
   pending=true;const v=++version
   if(context?.state==='suspended')context.resume().catch(()=>{})
   a.play().catch(()=>{
    if(v!==version)return
    intent=false;reflect();toast('Нажми ▶ для запуска музыки')
   }).finally(()=>{if(v===version){pending=false;reflect()}})
  }
  reflect()
 }
 function choose(i,play=true){
  if(id!==i||a.ended){id=i;take=0;setSrc();peaks.fill(0)}
  else if(play){take=0;a.currentTime=0}
  if(play&&mix19&&!mix19.volume('music')){intent=false;sync();toast('Прибавь музыку в разделе «Система → Звук»');return}
  if(play&&!cfg.sound){intent=false;sync();toast('Звук выключен. Нажми ▶, чтобы включить.')}
  else if(play)start();else sync()
  store()
 }
 function step(delta,automatic=false){
  if(id>=builtIn && mode===0){const count=discs.length-builtIn;choose(builtIn+(id-builtIn+delta+count)%count,false);return}
  let i=(id+delta+discs.length)%discs.length
  if(mode===1&&automatic)i=id
  else if(mode===2){
   if(delta<0&&history.length){bag.unshift(id);i=history.pop()}
   else{
    if(!bag.length)bag=discs.map((_,j)=>j).filter(j=>j!==id).sort(()=>Math.random()-.5)
    history.push(id);history=history.slice(-32);i=bag.shift()
   }
  }
  choose(i,false)
 }
 a.onended=()=>{if(intent){if(mode===1){a.currentTime=0;sync()}else step(1,true)}}
 a.ontimeupdate=()=>{progress();if(performance.now()-lastSave>3500){lastSave=performance.now();store()}}
 a.onplaying=()=>{if(!intent||pausedByOS())a.pause();reflect()}
 a.onpause=()=>{if(!a.ended)reflect()}
 window.addEventListener('pagehide',store)
 document.addEventListener('visibilitychange',sync)
 // Пока открыт Rewind или трейлер, плеер молчит, потом играет дальше.
 window.addEventListener('hush19',e=>{hushed=e.detail;sync()})
 reduced.addEventListener('change',()=>reflect())
 function progress(){
  let v=at(),max=dur(),pc=Math.min(100,v/max*100)
  if(page==='stereo'&&$('seek18')){
   $('seek18').value=pc*10;$('seek18').style.setProperty('--pos',pc+'%')
   $('seek18').setAttribute('aria-valuetext',clock(v)+' / '+clock(max))
   $('elapsed18').textContent=clock(v);$('total18').textContent=clock(max)
  }
  $('mini18').style.setProperty('--pos',pc+'%')
 }
 function spectrum(){
  if(!meter)return Array(32).fill(0)
  meter.getByteFrequencyData(bands)
  return Array.from({length:32},(_,i)=>{
   const lo=Math.max(i,Math.floor(1.7*1.22**i)),hi=Math.max(lo+1,Math.floor(1.7*1.22**(i+1)))
   let value=0
   for(let j=lo;j<Math.min(hi,bands.length);j++)value=Math.max(value,bands[j])
   return Math.min(1,(value/255)**1.35)
  })
 }
 function draw(values){
  let el=$('viz18');if(!el)return
  let c=el.getContext('2d')
  c.clearRect(0,0,640,100)
  let g=c.createLinearGradient(0,100,0,0)
  ;['#0ac3f9','#56ffef','#a1ff60','#ffee36','#ff733c'].forEach((col,i)=>g.addColorStop(i/4,col))
  if(style){
   c.beginPath();c.moveTo(0,99)
   values.forEach((v,i)=>c.lineTo(10+20*i,94-v*90))
   c.lineTo(640,99);c.strokeStyle='#89fff8';c.lineWidth=4;c.stroke()
   c.globalAlpha=.5;c.fillStyle=g;c.fill();c.globalAlpha=1
  }else values.forEach((v,i)=>{
   let n=Math.max(1,Math.round(v*12))
   peaks[i]=Math.max(n,peaks[i]-.24)
   c.fillStyle=g
   for(let j=0;j<n;j++)c.fillRect(2+i*20,94-j*8,15,5)
   c.fillStyle='#edffff';c.fillRect(2+i*20,94-Math.round(peaks[i])*8,15,3)
  })
 }
 function tick(t){
  if(page!=='stereo'||!$('viz18')||a.paused||document.hidden||reduced.matches)return
  if(t-lastPaint>33){lastPaint=t;draw(spectrum());progress()}
  frame=requestAnimationFrame(tick)
 }
 function reflect(){
  let playing=intent&&!pausedByOS()&&!a.paused
  let mini=$('mini18')
  mini.hidden=!minimized.includes('stereo')
  if(!mini.hidden){
   if(mini.dataset.album!==String(id)){
    mini.dataset.album=id
    mini.innerHTML='<button data-open="stereo"><i data-os-paint="'+cover(id)+'"></i><span>'+title()+'<small>'+discs[id][1]+'　·　'+pad(id+1)+'/'+pad(discs.length)+'</small></span></button>'+key('play','','Играть')+key('next',icon('next'),'Следующий трек')
   }
   mini.classList.toggle('running',playing)
  }
  $('discKey').classList.toggle('running',playing)
  if(page==='stereo'&&$('unit18')){
   const unit=$('unit18')
   if(unit.dataset.track!==String(id)){
    unit.dataset.track=id;unit.style.setProperty('--laser',discs[id][5])
    $('disc18').innerHTML=discArt(id)
    $('t18').textContent=title();$('cn18').textContent=discs[id][1]+'　'+discs[id][2]
    $('count18').textContent='CD '+pad(id+1)+' / '+pad(discs.length)
    $('bpm18').textContent=discs[id][7]?discs[id][7]+' BPM':'MP3'
    $('disc18').setAttribute('aria-label','Открыть коллекцию дисков. '+title())
    if(tab==='library')library()
   }
   unit.classList.toggle('spinning',playing&&!reduced.matches)
   $('led18').textContent=!cfg.sound?'ЗВУК ВЫКЛ':playing?'ИГРАЕТ':intent?'ЗАГРУЗКА':'ПАУЗА'
   const m=q('[data-mu=mode]')
   m.innerHTML=icon(mode===2?'random':'repeat')+(mode===1?'<b>1</b>':'')
   m.setAttribute('aria-label',['Повтор коллекции','Повтор трека','Вперемешку'][mode])
   m.setAttribute('aria-pressed',mode!==0)
   q('[data-mu=like]').setAttribute('aria-pressed',likes.has(id))
   q('[data-mu=like]').setAttribute('aria-label',likes.has(id)?'Убрать из избранного':'В избранное')
   if(!playing||reduced.matches){peaks.fill(0);draw(Array(32).fill(0))}
   volume();tune()
  }
  all('[data-mu=play]',el=>{
   el.innerHTML=icon(playing?'pause':'play');el.setAttribute('aria-label',playing?'Пауза':!cfg.sound?'Включить звук и играть':'Воспроизвести')
  })
  cancelAnimationFrame(frame);if(playing&&page==='stereo'&&!reduced.matches)frame=requestAnimationFrame(tick)
  progress()
 }
 const discArt=i=>`<span class="cd18"><span class="print18" data-os-paint="${cover(i)}"><strong>${discs[i][1]}</strong><small>ZHIDAO　 /　${pad(i+1)}</small></span></span><i class="cap18"></i>`
 function library(){
  q('[data-mu=all]').textContent='Все диски · '+discs.length
  $('stack18').innerHTML=discs.map(([title,hz,py,src,img,col,seconds],i)=>only&&!likes.has(i)?'':key('track'+i,
   `<span class="case18" data-os-paint="${cover(i)}"><i>${pad(i+1)}</i><b>${hz}</b>${likes.has(i)?icon('heart'):''}</span><span class="track18">${title}<small>${clock(seconds)}</small></span>`,title,'aria-pressed="'+(i===id)+'"')).join('')||'<p>Нажми на сердечко в плеере, чтобы добавить сюда первый диск.</p>'
  q('[data-mu=all]').setAttribute('aria-pressed',!only)
  q('[data-mu=favs]').setAttribute('aria-pressed',only)
  q('[data-mu=favs]').innerHTML=icon('heart')+' Избранное · '+likes.size
 }
 function view(){
  return `<div id="unit18">
   <div id="upper18">
    <div id="deck18">
     <div class="brand18"><b>ZHIDAO <i>音</i></b><small>H A I N A N　/　04</small></div>
     <div class="port18"><div class="tray18"><button id="disc18" data-mu="library"></button></div><i class="pin18"></i><i class="pin18"></i></div>
    </div>
    <div id="library18" hidden><div class="filters18">${key('all','Все диски · '+discs.length)}${key('favs','Избранное')}</div><div id="stack18"></div></div>
    <div id="board18" hidden><div class="eqhead18"><b>Эквалайзер</b><span>± 8 дБ</span></div>
    <div class="bands18">${freq.map((f,i)=>`<label><output id="db18${i}">0</output><input id="hz18${i}" aria-label="${f} Гц" type="range" min="-8" max="8" step="1" value="${gains[i]}"><span>${f>=1000?f/1000+'к':f}</span></label>`).join('')}</div>
    <div class="presets18">${presets.map(([n],i)=>key('preset'+i,n)).join('')}</div></div>
   </div>
   <div id="lower18">
    <div class="lcd18">
     <div class="lcdtop18"><span id="count18"></span><b id="led18"></b><span id="bpm18"></span></div>
     <div class="name18">${key('mode','','Повтор')}<div><b id="t18"></b><small id="cn18" lang="zh-Hans"></small></div>${key('like',icon('heart'),'В избранное')}</div>
     ${key('viz','<canvas id="viz18" width="640" height="100"></canvas>','Переключить вид спектра')}
     <div class="seekline18"><time id="elapsed18"></time><input type="range" min="0" max="1000" step="1" id="seek18" aria-label="Позиция в треке"><time id="total18"></time></div>
    </div>
    <div class="keys18">${key('prev',icon('prev'),'Предыдущий трек')}${key('play','','Воспроизвести')}${key('next',icon('next'),'Следующий трек')}</div>
    <div class="loud18">${key('mute',icon('vol'),'Звук')}<input type="range" min="0" max="100" step="1" id="vol18" aria-label="Громкость"><output id="v18"></output></div>
    <div class="tabs18">${key('library',ico.list+' Диски')}${key('deck',icon('disk')+' Плеер')}${key('board',icon('eq')+' Звук')}</div>
   </div>
  </div>`
 }
 function switchTab(k){
  tab=k
  for(let n of ['deck','board','library']){
   $(n+'18').hidden=n!==k
   q('.tabs18 [data-mu='+n+']').setAttribute('aria-pressed',k===n)
  }
  if(k==='library')library()
  if(k==='board')tune()
  if(k==='deck'&&graph==='plain')toast('В этом браузере эквалайзер недоступен')
 }
 function mount(){
  switchTab(tab)
  $('seek18').oninput=e=>{let t=dur()*e.target.value/1000;if(a.readyState){take=0;a.currentTime=t}else take=t;progress()}
  $('seek18').onchange=store
  $('vol18').oninput=e=>{vol=+e.target.value;if(vol)restore=vol;volume();store()}
  freq.forEach((f,j)=>$('hz18'+j).oninput=e=>{gains[j]=+e.target.value;tune();store()})
  reflect()
 }
 function click(e){
  const k=e.target.closest('[data-mu]')?.dataset.mu
  if(!k)return false
  if(animating)return true
  if(['library','deck','board'].includes(k))switchTab(k)
  else if(k==='play')toggle()
  else if(k==='prev'||k==='next')step(k==='prev'?-1:1)
  else if(k==='like'){likes.has(id)?likes.delete(id):likes.add(id);if(tab==='library')library()}
  else if(k==='all'||k==='favs'){only=k==='favs';library()}
  else if(k.startsWith('track')){history=[];bag=[];choose(+k.slice(5));switchTab('deck')}
  else if(k==='mode'){mode=(mode+1)%3;bag=[];history=[];toast(['Повтор всех дисков','Повтор одного трека','Вперемешку'][mode])}
  else if(k==='viz')style=1-style
  else if(k==='mute'){vol=vol?0:restore;volume()}
  else if(k.startsWith('preset')){gains=presets[+k.slice(-1)].slice(1);tune()}
  reflect();store();return true
 }
 function close(){intent=false;tab='deck';only=false;sync();store()}
 function back(){if(tab==='deck')return false;switchTab('deck');return true}
 setSrc()
 
 let signature='', albumKey=''
 function seasonAlbum(sid,album){
  const next=JSON.stringify([sid,album])
  if(signature===next)return
  signature=next
  if(albumKey)save(albumKey,[...likes].filter(n=>n>=builtIn).map(n=>discs[n][3]))
  if(id>=builtIn){intent=false;id=0;take=0;setSrc()}
  bag=[];history=[]
  discs.length=builtIn
  likes=new Set([...likes].filter(n=>n<builtIn))
  albumKey=sid?'season-likes-'+sid:''
  const saved=new Set(albumKey?load(albumKey,[]):[])
  for(const t of album.tracks){
   const url='/api/v4/seasons/'+sid+'/music/'+t.key
   if(saved.has(url))likes.add(discs.length)
   const art=t.cover?url+'/cover?v='+t.cover:editionArt[discs.length%6]
   discs.push([t.title,'音乐',album.name,url,art,'#ffce67',t.seconds,0])
  }
  if($('mini18'))delete $('mini18').dataset.album
  if($('unit18'))delete $('unit18').dataset.track
  reflect()
 }
 a.addEventListener('error',()=>{if(id>=builtIn){intent=false;reflect();toast('Трек недоступен. Обнови профиль.')}})
 return {view,mount,sync,click,close,title,back,seasonAlbum}
})()

function render(k){
 const eq=equip()
 switch(k){
 case 'menu':return cn('海南　 /　 ZHIDAO OS　1.9')+'<div class="grid">'+account19.shortcuts(true)+'</div>'+line('info')
 case 'stereo':return stereo18.view()
 case 'events':return eventView()
 case 'together':return togetherView()
 case 'day':return organizer()
 case 'rating':return scoreView()
 case 'inbox':return messenger()
 case 'lounge':return roomView()
 case 'profile':return passView()
 case 'files':return foldersView()
 case 'info':return cn('海南　 /　 ZHIDAO OS　1.9')+action('boot','Повторить заставку')+(window.account19?.intro?.().replay?'<button class="line" data-welcome="novel">Знакомство с вожатыми<span>›</span></button>':'')+(window.account19?.intro?.().open?'<button class="line" data-welcome="quiz">Квиз о Хайнане<span>›</span></button>':'')+line('prefs')
 case 'prefs':return line('profile')+ studioLink17()+cn('壁纸　 /　 ОБОИ')+'<div class="swatch">'+landscapes.slice(0,3).map((l,i)=>'<button data-open="base'+i+'" aria-pressed="'+(!eq.wallpaper&&cfg.base===i)+'" data-os-paint="position:relative;background-image:url('+l+')"><canvas aria-hidden="true" width="180" height="148" data-os-paint="position:absolute;inset:0;width:100%;height:100%"></canvas><span data-os-paint="position:relative">'+baseNames[i]+'</span></button>').join('')+'</div>'+(mix19?.controls()??action('sound','Звук оболочки',cfg.sound?'Вкл':'Выкл'))+action('motion','Анимация обоев',reduced.matches?'Ограничено':cfg.move?'Вкл':'Выкл')+line('info')
 case 'windows':return windowList()
 }
}
function update(){$('device').classList.toggle('still19',!cfg.move);stereo18.sync(); $('now').hidden=fold;$('windows').classList.toggle('saved',fold||minimized.length>0);$('ring').classList.toggle('unread',!read);$('stars').textContent=account19.stars
 let eq=equip();const rim=chipsLive.frame()||eq.frame;$('pilot').style.setProperty('--rim',({fr_shell:'#ffb6d9',fr_fern:'#7be08a',fr_sunset:'#ff8f5a',fr_saturn:'#8fb4ff',fr_lantern:'#ff5964',fr_sun:'#ffd23f',fr_jade:'#54ffb1',fr_gold:'#ffc02c',fr_neon:'#fb5bdd',fr_chrome:'#e5eef9',fr_pixel:'#a9ff48',fr_aqua:'#09edff'})[rim]||gems[rim?.slice(3)]||'#a1e3ff')
 $('device').dataset.frame=rim||'';playerArt()
 const wp=eq.wallpaper||'';scene=wp;syncClimate17();$('device').classList.toggle('liveWall19',isLive(wp))
 $('scape').style.backgroundImage='url('+landscapes[cfg.base]+')'
 $('scape').style.backgroundPosition=!wp&&cfg.base===2?'63% center':'53% top'
 paint()
}
function hide(){if(page){mix19?.scene();play19(minimized.includes(page)?'minimize':'close')}if(page==='stereo'&&!minimized.includes('stereo'))stereo18.close();if(page==='rating')leaveArena(minimized.includes(page));if(page==='files'&&!fromFiles){if(minimized.includes('files'))fileScroll15=$('workspace15').scrollTop;else clearFolders();}if(page==='inbox'&&!minimized.includes('inbox'))chat='';if(page==='day'&&!minimized.includes('day')){sheetDay=0;detail=-1}if(page==='events')leaveShelf();page='';$('sheet').hidden=true;stereo18.sync();paint()}
function openPanel(k){
 if(window.account19?.locked?.(k,icons[k]?.[0]))return play19('denied')
 if(k==='profile'){paintCup19();flipped=false;word=0}
 if((k==='day'||k==='inbox')&&window.account19?.shop?.sid?.()&&!todayLive.fresh()){
  todayLive.sync().then(()=>openPanel(k),()=>toast('Сегодня не открылось: нет связи'))
  return
 }
 if(k==='events'&&window.account19?.shop?.mayJoin?.()){   // вожатый ещё не участник: без этого игры закрыты
  window.account19.shop.join().then(()=>openPanel(k),()=>toast('Ивенты не открылись: нет связи'))
  return
 }
 if(k==='events'&&(window.account19?.shop?.sid?.()||eventsLive.rehearsal())&&!eventsLive.fresh){
  eventsLive.sync().then(()=>{eventsLive.fresh=true;setTimeout(()=>{eventsLive.fresh=false},15000);openPanel(k)},()=>toast('Ивенты не открылись: нет связи'))
  return
 }
 if(k==='files'&&window.account19?.shop?.sid?.()&&Date.now()-filesAt>15000){
  Promise.all([shopLive.sync(),casesLive.sync(),chipsLive.sync().catch(()=>{})]).then(()=>{capsule=casesLive.initial();filesAt=Date.now();openPanel(k)},()=>toast('Мои вещи не открылись: нет связи'))
  return
 }
 if(k==='rating'&&window.account19?.rep?.sid?.()&&!repLive.fresh()){
  Promise.all([repLive.sync(),cupsLive.sync()]).then(()=>openPanel(k),()=>toast('Рейтинг не открылся: нет связи'))
  return
 }
 if(!['profile','menu','stereo','prefs','windows','motion','sound','boot','info','mart','stock','cases','album','day','inbox','rating','files','events','together'].includes(k)&&!/^base[0-3]$/.test(k))return
 if(animating)return
 if(k==='sound'){cfg.sound=!cfg.sound;stereo18.sync();save('prefs',cfg);if(cfg.sound)tone(true);k='prefs'}
 if(k==='motion'){if(reduced.matches){toast('На устройстве включено уменьшение движения');return}cfg.move=!cfg.move;save('prefs',cfg);update();k='prefs'}
 if(k==='fold'){fold=!fold;hide();update();return}
 if(k==='boot'){hide();boot();return}
 if(k.startsWith('base')){play19('wallpaper');cfg.base=+k.at(-1);save('prefs',cfg);if(shopLive.active()&&shop?.equipped.wallpaper)shopLive.wear('wallpaper',null);else if(shop){delete shop.equipped.wallpaper;save('shop',shop)}hide();update();return}
 if(apps[k]||k==='stock'||k==='album'){launch(k);return}
 if(page===k){hide();return}
 if(k==='day'||k==='inbox'||k==='lounge')dismissPop()
 if(!icons[k])return
 if(page==='stereo')stereo18.close()
 if(page==='events')leaveShelf()
 if(page==='rating')leaveArena(false)
 if(page==='files'&&k!=='files')clearFolders()
 if(page==='inbox')chat=''
 if(page==='day'){sheetDay=0;detail=-1}
 mix19?.scene();if(k!=='stereo')mix19?.background(mix19.landscape());play19(k==='profile'?'pass':'open')
 minimized=minimized.filter(id=>id!==k);page=k
 $('sheet').dataset.window=k;q('#bar b').textContent=icons[k][0];$('content').innerHTML=render(k);$('sheet').hidden=false;for(const c of $('content').querySelectorAll('[data-card19]'))liveWall(c,equip().wallpaper,6);$('content').scrollTop=offsets[k]||0;delete offsets[k];update();if(k==='files'){drawTiles();bindSlides();$('workspace15').scrollTop=fileScroll15;fileScroll15=0};if(k==='rating')mountArena();if(k==='events')initShelf();if(k==='day')tickDay();if(k==='stereo')stereo18.mount()
 if(k==='prefs')$('content').querySelectorAll('.swatch canvas').forEach(presetThumb17)
 if(k==='profile')passportUI.loadPass()
 if(k==='day')window.account19?.paintDeparture?.()
 if(k==='together')window.togetherHints19($('content').querySelector('.together19'))
}
$('min').onclick=minimize
$('close').onclick=()=>{if(page==='profile'){flipped=false;word=0}hide()}
$('hub').onclick=()=>openPanel('menu')
$('fold').onclick=()=>openPanel('fold')
function openStreet19(shelf=false){
 const api=window.account19?.shop
 if(!api?.sid())return launchNow('mart')
 game='street';hide();mix19?.scene();mix19?.background('market');mix19?.warm('coin');play19('shop');$('app').hidden=false;$('title').textContent='Магазин'
 $('home').textContent='‹ Домой'
 window.Street19.open($('inner'),api,minute17,shelf,()=>{
   shopLive.sync().then(()=>{
     if(game!=='street')return
     if(shopLive.offline())return toast(OFF19)
     launchNow('mart')
     $('home').textContent='‹ Улица'
   },()=>toast('Автомат недоступен. Проверь связь'))
 })
}
$('shelf19').onclick=()=>{$('shelf19').closest('dialog').close();openStreet19(true)}
function launch(k){
 if(k==='mart'&&!fromFiles&&window.account19?.shop?.mayJoin?.()){
  window.account19.shop.join().then(()=>launch(k),()=>toast('Магазин не открылся: нет связи'))
  return
 }
 if(k==='mart'&&!fromFiles&&window.account19?.shop?.sid?.())return openStreet19()
 if((k==='cases'||k==='album')&&window.account19?.shop?.sid?.()){
  casesLive.sync().then(()=>launchNow(k),()=>toast('Капсулы не открылись: нет связи'))
  return
 }
 if((k==='mart'||k==='stock')&&window.account19?.shop?.sid?.()){
  shopLive.sync().then(()=>k==='mart'&&shopLive.offline()?toast(OFF19):launchNow(k),()=>toast('Магазин не открылся: нет связи'))
  return
 }
 launchNow(k)
}
function launchNow(k){
 const name=k==='stock'?'mart':k==='album'?'cases':k
 if(!apps[name]&&shelf.some(g=>g.key===name)){   // игры идут только на сервере сезона, своей копии в приложении нет
  if(eventsLive.live(name))openLiveGame(eventsLive.open(name),name);else toast('Играть можно во время поездки')
  return
 }
 $('home').textContent=awardReturn?'‹ Награды':fromFiles?'‹ Мои вещи':fromRoom?'‹ Лобби':prevScreen?'‹ Ивенты':'‹ Домой';game=name;hide();$('app').hidden=false;$('title').textContent=icons[k][0]
 const f=document.createElement('iframe');cancelAnimationFrame(raf);f.title=icons[k][0];f.allow='fullscreen';f.allowFullscreen=true
 let html=new TextDecoder().decode(Uint8Array.from(atob(apps[name]),c=>c.charCodeAt(0)))
 if(name==='cases')html=html.replaceAll('localStorage','parent.capsuleStore')
 if(name==='royale')html=html.replace('if(!ok||index===6){', 'if(ok&&index===6)parent.winSix();if(!ok||index===6){')
 html=html.replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="color-scheme" content="only light"><link rel="stylesheet" href="fonts19.css?v=f66b3bbe">')
 if(name==='mart')html=html.replaceAll('localStorage','parent.shopStore')
 if(name==='mart'&&shopLive.active())html=html.replace('<body>','<link rel="stylesheet" href="shop-live.css"><body>')
 f.onload=async()=>{try{
 await f.contentWindow.ready;if(!f.isConnected)return
 mix19?.frame(f.contentWindow)
 const d=f.contentDocument,n=d.getElementById('night')
 if(name==='mart'&&shopLive.active())shopLive.ui(d)
 if(name==='mart'&&n&&((cfg.base===1||cfg.base===3&&isNight17()))!==n.textContent.includes('Вернуть'))n.click()
 if(name==='mart'&&fromFiles&&purchaseCode){
   const idx=(shop?.day||firstStock).indexOf(purchaseCode)
   if(idx<0)toast('Товара пока нет на витрине')
   else for(let j=0;j<idx;j++)d.getElementById('next')?.click()
  }
  if(k==='stock')d.getElementById('bag')?.click()
 if(k==='album')d.getElementById('album')?.click()
 f.contentWindow.addEventListener('keydown',e=>{if(e.key==='Escape'&&!d.querySelector('dialog[open]'))home()})
 }catch(error){console.warn('СЦЕНА',String(error?.stack||error));if(f.isConnected)toast(document.createElement('canvas').getContext('webgl2')?'Сцена не открылась. Закрой и открой ещё раз':'Этот телефон не показывает 3D (нет WebGL 2)')}}
 f.srcdoc=html;$('inner').replaceChildren(f)
}
function home(){
 if(game==='street'&&window.Street19.back())return
 if(game==='mart'&&!fromFiles&&$('home').textContent==='‹ Улица')return openStreet19()
 leaveTogether19?.();leaveTogether19=null;$('ribbon').classList.remove('game19');const old=scene;syncCups();mix19?.scene();game='';$('inner').replaceChildren();$('app').hidden=true;update();if(awardReturn){awardReturn=false;arenaMode='prize';openPanel('rating')}else if(fromFiles){fromFiles=false;purchaseCode='';openPanel('files')}else if(fromRoom){fromRoom=false;openPanel('lounge')}else if(prevScreen){prevScreen=false;openPanel($('home').textContent==='‹ Вместе'?'together':'events')}if(scene&&scene!==old)toast(catalog[scene]?.name_ru||'Обои применены')}
$('home').onclick=home
document.addEventListener('click',e=>{
 const lg=e.target.closest('[data-live-game]');if(lg){openLiveGame(lg.dataset.liveGame);return}
 if(stereo18.click(e)||climateClick17(e)||arenaClick(e)||filesClick(e)||plannerClick(e))return
 if(e.composedPath().includes($('content'))&&e.composedPath().some(v=>v.id==='hall')){if(!e.target.closest('#tune,#startDisc'))tone();return}
 if(e.target.closest('button')&&!e.target.closest('#boot,[data-open],.mix19,#home,#close,#daily19'))tone()
 const t19=e.target.closest('[data-together]');if(t19){openTogether(t19.dataset.together);return}
 let el=e.target.closest('[data-open]')
 if(el){openPanel(el.dataset.open);return}
 if(page&&!e.composedPath().some(v=>['sheet','passport19','travel19','daily19','medals19','staff19','app','hub','windows','prefs','ring','pilot','pay'].includes(v.id)))hide()
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(document.querySelector('#gift19[open],#recap19[open],#trailer19[open],#dossier19[open],#laundry19[open],#rooms19[open],#welcome19[open],#departure19[open],#passport19[open],#travel19[open],#daily19[open],#medals19[open],#staff19[open],#meetHelp19[open],#codePanel19[open],#social19 dialog[open]'))return;if(draft17){back17();return}if(page==='stereo'&&stereo18.back())return;if(!$('alertBox').hidden)dismissPop();else if(page==='rating'&&arenaMode!=='table')arenaBack();else if(page==='files'&&dir)folderBack();else if(page==='inbox'&&chat){chat='';redrawPlan()}else if(page==='day'&&detail>=0){detail=-1;redrawPlan()}else game?home():hide()}})
function finish(){
  document.getElementById('appIntro')?.dispatchEvent(new Event('pointerdown'))
}
function boot(){
  if (document.getElementById('appIntro') || reduced.matches) return
  const layer = document.createElement('div')
  layer.id = 'appIntro'
  layer.className = 'app-intro'
  layer.setAttribute('aria-hidden','true')
  document.body.prepend(layer)
  const script = document.createElement('script')
  script.dataset.replay = '1'
  script.src = 'intro.js?v=012472bb'
  script.onload = () => script.remove()
  script.onerror = () => { layer.remove(); script.remove(); toast('Заставка недоступна') }
  document.head.append(script)
}
const canvas=$('water'),windowScene=()=>scene
let raf=0,last=0
function paint(t=0,tile=null){
 const canvas=tile?.el||$('water'),c=canvas.getContext('2d'),scene=tile?tile.key:windowScene(),base=tile?.base??cfg.base
 if(!tile){
 cancelAnimationFrame(raf)
 if(document.hidden||game)return
 if(!draft17&&page&&['files','rating','events','inbox','lounge','day','stereo'].includes(page)&&!$('sheet').hidden)return
 let motion=(draft17?draft17.move:cfg.move)&&!reduced.matches
 if(motion)raf=requestAnimationFrame(paint)
 if(t&&t-last<49)return
 last=t
 if(draft17&&isLive(scene)){                       // студия показывает то, что стоит на столе
   const b=$('bay17'),W=720,H=Math.round(W*b.clientHeight/Math.max(1,b.clientWidth))
   if(b.width!==W||b.height!==H){b.width=W;b.height=H}
   liveWall(b,scene,motion?(t||performance.now())*.001:6,paint)
   return
 }
 if(draft17||!scene){
   const layer=$('bay17')
   const fixed=!draft17&&presetHours17[base]!=null
   if(!layer.clientWidth||!layer.clientHeight)return
   draw17(layer.clientWidth/layer.clientHeight,fixed?presetHours17[base]:minute17()/60,fixed?0:(draft17?.weather??weather),motion?(t||performance.now())*.001:0)
   return
 }
 }else if(scene==='base'+base&&presetHours17[base]!=null){
   presetThumb17(canvas,base);return
 }else if(tile.base===3){
   makeBay17(canvas,true)(canvas.width/canvas.height,minute17()/60,weather,0);return
 }
 if(isLive(scene)){
   if(!tile){
     const d=$('device'),W=720,H=Math.round(W*d.clientHeight/Math.max(1,d.clientWidth))
     if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
   }
   liveWall(canvas,scene,!tile&&cfg.move&&!reduced.matches?(t||performance.now())*.001:6,tile?null:paint)
   return
 }
 if(!tile&&canvas.width!==140){canvas.width=140;canvas.height=Math.round(140*$('device').clientHeight/$('device').clientWidth)}
 const motion=!tile&&cfg.move&&!reduced.matches
 let w=canvas.width,h=canvas.height,u=motion?t*.001:0
 const box=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(~~x,~~y,Math.ceil(a),Math.ceil(b))}
 const disc=(x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 const grad=(a,b)=>{let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 c.clearRect(0,0,w,h)
 {
 let coast=base!==2,y=coast?.616:.625
 if(w/h<1.1)for(let i=0;i<34;i++){let a=Math.sin(u*1.55+i*4);box(i*33%w+3*a,(y+.043*(i%9)/9)*h,1+(a+1)*2,1,'rgba(200,250,255,'+(.22+.17*a)+')')}
 }
}
function resize(){canvas.width=140;canvas.height=Math.round(canvas.width*$('device').clientHeight/$('device').clientWidth);canvas.style.imageRendering='pixelated';paint()}
window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>paint());reduced.addEventListener('change',()=>paint());resize();update()