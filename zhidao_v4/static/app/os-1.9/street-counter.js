'use strict'
// Use the actual OS shop shell. Only its markup is shared: inventory and purchases
// stay on the season API. Never start the demo wallet in a street machine.
window.StreetCounter19=(()=>{
 let source,muted=false
 async function shell(){
  const raw=typeof apps!=='undefined'&&apps.mart||await (await fetch('mart-src.txt')).text()
  const html=new TextDecoder().decode(Uint8Array.from(atob(raw.trim()),c=>c.charCodeAt(0)))
  const body=html.slice(html.indexOf('<header>'),html.indexOf('<script src="mart-1.js"'))
  if(!body.includes('id="store"')||body.includes('<script'))throw Error('mart shell')
  const css=document.querySelector('link[href*="street.css"]').getAttribute('href')
  return '<!doctype html><html lang="ru"><meta charset="utf-8"><link rel="stylesheet" href="mart.css"><link rel="stylesheet" href="shop-live.css"><link rel="stylesheet" href="'+css+'"><body class="vtMachine"><div id="stage"></div><button id="coll19"></button>'+body+'</body></html>'
 }
 const kind=i=>({theme:'Тема',weather:'Эффект',screen:'Экран',boot:'Заставка',shelf:'Сувенир',use:'Расходник',frame:'Рамка',name:'Имя',bot:'Помощник',album:'Фотоархив',trail:'След'})[i.slot]||'Оформление'
 return function mount(frame,api){
  let dispose,closed=false,leave,paint,resize,model,wait
  const sounds=new AbortController()
  function close(){
   closed=true;clearTimeout(wait);model?.();dispose?.();sounds.abort();resize?.disconnect()
  }
  close.back=()=>leave?.()
  close.light=()=>paint?.()
  frame.onload=()=>{
   const d=frame.contentDocument,$=id=>d.getElementById(id)
   if(closed||!$('stage'))return
   const {items,id,state}=api
   d.body.dataset.light=api.light()
   let pos=Math.max(0,items.findIndex(i=>i.code===api.selected)),phase='idle',inspect=false
   let scene=0,focus,filter='',bag=false
   const item=()=>items[pos],own=i=>state.owned[i.code],worn=i=>own(i)?.worn
   const owned=()=>state.items.filter(own)
   const idle=()=>!api.busy()&&phase==='idle'
   const canWear=i=>!['album','use','shelf'].includes(i.slot)
   const active=i=>canWear(i)?worn(i)?'Снять':'Применить':'В инвентарь'
   const sound=id=>{
    if(!closed&&!muted)window.Sound19?.play(id,false,0,sounds.signal)
   }
   window.Sound19?.frame(frame.contentWindow)
   window.Sound19?.warm('coin')
   function picture(el,i){
    el.dataset.code=i.code
    el.innerHTML=api.art(i.code)
    window.StreetGoods19.thumb(i.code,api.look(i.code)).then(cv=>{
     if(cv&&!closed&&el.isConnected&&el.dataset.code===i.code)el.replaceChildren(cv)
    }).catch(()=>{})
   }
   for(const name of ['sample','big','profile']){
    const box=d.createElement('div');box.id=name;box.className='vtPrint';$(name).replaceWith(box)
   }
   $('menu').setAttribute('aria-label','Настройки магазина')
   $('options').querySelector('.ribbon').firstChild.textContent=api.name
   $('options').querySelector('p').textContent='Листай товары свайпом или стрелками. Нажми на товар в витрине, чтобы выбрать его. Повторное нажатие откроет осмотр. После покупки забери предмет из лотка.'
   $('night').textContent='Моя полка';$('night').onclick=()=>api.go('shelf')
   $('day').remove()
   $('reset').textContent=id==='digital'?'Обои и звуки':'Почта улицы'
   $('reset').onclick=()=>id==='digital'?api.media():api.go('mail')
   $('menu').onclick=()=>$('options').showModal()
   $('back').onclick=()=>$('options').close()
   $('closeFit').onclick=()=>$('fit').close()
   $('sound').onclick=()=>{muted=!muted;if(muted)window.Sound19?.stopChannel('game');$('waves').toggleAttribute('hidden',muted);sound('select')}
   $('waves').toggleAttribute('hidden',muted)
   function info(i){
    $('fitTitle').textContent=i.name_ru
    $('caption').textContent=i.note_ru
    picture($('big'),i);$('fit').showModal()
   }
   $('look').onclick=()=>info(item())
   function update(){
    const i=item(),have=own(i)&&i.kind!=='supply',got=phase==='got',take=phase==='take',free=idle()
    const blocked=!i.remaining?'Раскуплено':state.stars<i.price?'Не хватает ★':''
    $('stars').textContent=state.stars
    $('count').textContent=Object.values(state.owned).reduce((n,o)=>n+o.qty,0)
    $('title').textContent=i.name_ru
    $('label').textContent=got?'В ИНВЕНТАРЕ':take||phase==='fly'?'В ЛОТКЕ':phase==='vend'?'ПОКУПКА':String(pos+1).padStart(2,'0')+' / '+kind(i).toUpperCase()
    $('stock').textContent=phase!=='idle'?'−'+i.price+' ★':have?worn(i)?'Применено':'Куплено':'Осталось '+i.remaining+' шт.'
    $('prev').disabled=$('next').disabled=!free
    $('shop').disabled=api.busy()
    $('bag').disabled=$('menu').disabled=$('coll19').disabled=$('zoom').disabled=$('look').disabled=!free&&!got
    $('word').textContent=i.slot==='shelf'?i.note_ru.split('.')[0]:kind(i)
    $('zoom').textContent=inspect||got?'К витрине':'Рассмотреть'
    $('buy').textContent=take?'Забрать':got?active(i):!free?phase==='fly'?'Достаём…':'Выдача…':have?active(i):blocked||'Купить за '+i.price+' ★'
    $('buy').disabled=!(take||got||free&&(have||!blocked))
    $('icon').textContent='Подробнее'
    if($('sample').dataset.code!==i.code)picture($('sample'),i)
    const dots=d.createElement('span')
    dots.className='pips19'
    for(const entry of items){
     const dot=d.createElement('i')
     if(own(entry))dot.className='on'
     dots.append(dot)
    }
    $('coll19').replaceChildren(api.name,dots,items.filter(own).length+'/'+items.length)
   }
   function choose(n){
    if(!idle()||bag)return
    pos=(n+items.length)%items.length
    if(inspect){inspect=false;drawScene()}
    else dispose?.select?.(item().code)
    const selected=item()
    sound(!own(selected)&&selected.remaining&&state.stars<selected.price?'poor':'select');update()
   }
   function toggle(){
    if(!idle()&&phase!=='got')return
    inspect=phase!=='got'&&!inspect;phase='idle'
    drawScene();update()
   }
   function take(){
    if(phase!=='take')return
    // Сначала товар вылетает из лотка, и только потом появляется карточка.
    const ticket=scene
    let shown=false
    const show=()=>{
     if(shown||closed||ticket!==scene)return
     shown=true;clearTimeout(wait);phase='got';sound('buy');update();card()
    }
    if(!dispose?.collect)return show()
    phase='fly';sound('item');update()
    dispose.collect(show);wait=setTimeout(show,2600)
   }
   function card(){
    const i=item(),box=d.createElement('div')
    box.id='reveal19';box.className='rv19';box.dataset.machine=id
    if(document.querySelector('#device.still19'))box.classList.add('calm')
    box.setAttribute('role','dialog');box.setAttribute('aria-modal','true')
    box.innerHTML='<div class="rays19"></div><div class="card19"><b class="tag19">НОВОЕ!</b><div class="art19 vtPrint"></div><h2></h2><p class="han19"></p><p class="note19"></p><div class="prog19"></div><div class="act19"><button class="gold19">Применить</button><button>Дальше</button></div></div>'
    d.body.append(box)
    const art=box.querySelector('.art19'),flat=d.createElement('div'),stand=d.createElement('div')
    // Пока грузится модель, виден снимок; потом сама модель медленно поворачивается.
    flat.className='flat19';stand.className='stand19'
    art.append(flat,stand)
    picture(flat,i)
    window.StreetModel19(stand,{item:i.code,light:api.light(),...api.look(i.code)},fn=>{
     if(closed||!box.isConnected)return fn()
     model=fn;flat.remove()
    }).catch(()=>{})
    box.querySelector('h2').textContent=i.name_ru
    // «椰子 · yēzi. …» — иероглифы крупно, пиньинь рядом, остальное ниже.
    const word=/^([\u4e00-\u9fff]+)\s*·\s*([^.]+)\.\s*(.*)$/.exec(i.note_ru),han=box.querySelector('.han19')
    if(word){
     const b=d.createElement('b');b.lang='zh-Hans';b.textContent=word[1]
     han.append(b,' '+word[2])
    }else han.hidden=true
    box.querySelector('.note19').textContent=word?word[3]:i.note_ru
    const dots=d.createElement('span');dots.className='pips19'
    for(const entry of items){const dot=d.createElement('i');if(own(entry))dot.className='on';dots.append(dot)}
    const have=items.filter(own).length,prog=box.querySelector('.prog19')
    prog.append(api.name,dots,have+'/'+items.length)
    if(have===items.length){const full=d.createElement('p');full.className='full19';full.textContent='Коллекция собрана!';prog.after(full)}
    const [wear,next]=box.querySelectorAll('button')
    const done=()=>{model?.();model=null;box.remove()}
    wear.hidden=!canWear(i)
    wear.onclick=()=>{done();api.use(i)}
    next.onclick=()=>{done();if(phase==='got')toggle()}
    next.focus()
   }
   function drawScene(){
    const ticket=++scene
    dispose?.();dispose=null
    const i=item(),stage=$('stage')
    stage.replaceChildren()
    const opts=inspect?{item:i.code,tap:toggle,...api.look(i.code)}:{
     id,items,light:api.light(),selected:i.code,
     pick:code=>{
      const n=items.findIndex(a=>a.code===code)
      if(n===pos)toggle();else if(n>=0)choose(n)
     },swipe:dir=>choose(pos+dir)
    }
    if(phase==='vend'){
     opts.drop=i.code
     opts.cue=id=>{if(scene===ticket&&phase==='vend')sound(id)}
     opts.tray=()=>{if(!closed&&scene===ticket&&phase==='vend'){phase='take';sound('tray');update()}}
    }
    stage.onclick=phase==='vend'?take:null
    stage.classList.toggle('inspect',inspect)
    window.StreetModel19(stage,opts,fn=>{
     if(closed||ticket!==scene)return fn()
     dispose=fn
    }).then(()=>{
     if(closed||ticket!==scene||dispose)return
     if(phase==='vend'){picture(stage,i);opts.tray()}
     else api.fallback()
    }).catch(()=>{if(!closed&&ticket===scene)api.fallback()})
   }
   function bagView(open){
    bag=open
    $('locker').hidden=!open
    $('coll19').hidden=open
    $('store').hidden=open
    $('bag').setAttribute('aria-pressed',String(open))
    $('shop').setAttribute('aria-pressed',String(!open))
    if(!open)return
    const all=owned(),rows=all.filter(i=>!filter||i.machine===filter)
    if(!rows.includes(focus))focus=rows[0]
    $('total').textContent=String(all.length)
    $('filters').replaceChildren()
    for(const key of ['',...new Set(all.map(i=>i.machine))]){
     const b=d.createElement('button')
     b.textContent=key?api.names[key][1]:'Все'
     b.setAttribute('aria-pressed',String(key===filter))
     b.onclick=()=>{filter=key;bagView(true)}
     $('filters').append(b)
    }
    $('list').replaceChildren()
    $('list').classList.toggle('noGoods',!rows.length)
    for(const i of rows){
     const b=d.createElement('button'),img=d.createElement('div'),label=d.createElement('span')
     img.className='vtPrint';label.textContent=i.name_ru
     b.setAttribute('aria-pressed',String(i===focus))
     b.onclick=()=>{focus=i;bagView(true)}
     b.append(img,label);$('list').append(b);picture(img,i)
    }
    d.querySelector('aside').hidden=!focus
    if(!focus){$('list').textContent='Здесь появятся покупки из автоматов.';return}
    picture($('profile'),focus)
    $('mode').textContent=worn(focus)?'Применено':'В инвентаре'
    $('ownTitle').textContent=focus.name_ru
    $('ownType').textContent=kind(focus)+' · '+own(focus).qty
    $('ownWord').textContent=focus.slot==='shelf'?focus.note_ru.split('.')[0]:''
    $('test').textContent='Подробнее';$('test').onclick=()=>info(focus)
    $('equip').textContent=canWear(focus)?active(focus):'Открыть'
    $('equip').onclick=()=>api.use(focus)
   }
   $('bag').onclick=()=>bagView(true)
   $('coll19').onclick=()=>{filter=id;bagView(true)}
   $('shop').onclick=()=>{
    bagView(false)
    if(phase==='got'||inspect)toggle()
   }
   $('prev').onclick=()=>choose(pos-1)
   $('next').onclick=()=>choose(pos+1)
   $('zoom').onclick=toggle
   $('buy').onclick=async()=>{
    if(phase==='take')return take()
    const i=item()
    if(phase==='got'||own(i)&&i.kind!=='supply'){
     if(canWear(i))return api.use(i)
     focus=i;filter='';return bagView(true)
    }
    if(!idle())return
    sound('button')
    const result=api.buy(i)
    update()
    const next=await result
    if(closed)return
    if(next){
     for(const entry of items){
      const fresh=next.items.find(p=>p.code===entry.code)
      if(fresh)Object.assign(entry,fresh)
     }
     Object.assign(state,next)
     phase='vend';inspect=false;drawScene()
    }
    update()
   }
   leave=()=>{
    if($('reveal19')){$('reveal19').querySelector('button:last-child').click();return true}
    const dialog=d.querySelector('dialog[open]')
    if(dialog){dialog.close();return true}
    if(bag){bagView(false);return true}
    if(inspect||phase==='got'){toggle();return true}
    return false
   }
   d.onkeydown=e=>{
    if(d.querySelector('dialog[open]'))return
    if($('reveal19')){if(e.key==='Escape')leave();return}
    if(e.key==='Escape')leave()
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')choose(pos+(e.key==='ArrowLeft'?-1:1))
   }
   const fit=()=>{$('stage').classList.toggle('compact',d.documentElement.clientHeight<630)}
   resize=new ResizeObserver(fit);resize.observe(d.documentElement);fit()
   paint=()=>{d.body.dataset.light=api.light();if(idle()&&!inspect)drawScene()}
   update();drawScene()
  }
  ;(source??=shell()).then(html=>{if(!closed)frame.srcdoc=html}).catch(()=>{source=null;if(!closed)api.fallback()})
  return close
 }
})()
