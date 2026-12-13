'use strict'
const $=id=>document.getElementById(id), q=s=>document.querySelector(s)
const apps=/*games*/{}, catalog=/*catalog*/{}
const icons={
 day:['Сегодня','@nav-schedule.png'],events:['Ивенты','@desktop-spy.svg'],cases:['Кейсы','@nav-cases.png'],mart:['Магазин','@nav-shop.png'],rating:['Рейтинг','@nav-rating.png'],files:['Мои вещи','@desktop-collection.svg'],
 profile:['Пропуск','@desktop-person.svg'],inbox:['Входящие','@desktop-bell.svg'],prefs:['Система','@desktop-weather.svg'],windows:['Окна','@desktop-archive.svg'],menu:['Программы','@zhidao-dragon-logo-256.png'],info:['О системе','@desktop-info.svg'],
 agent:['Тайный агент','@desktop-spy.svg'],fault:['Сбой системы','@desktop-shield.svg'],customs:['Таможня','@desktop-archive.svg'],album:['Коллекция','@desktop-collection.svg'],stock:['Инвентарь','@nav-shop.png']
}
icons.royale=['Протокол 60','@nav-rating.png']
const landscapes=['@coast0.jpg','@coast1.jpg','@bg.jpg','@coast0.jpg'], baseNames=['Закат','Ночь','День','Живая бухта']
let page='',minimized=[],game='',scene='',delay,timeout,context,fold=false,read=false,stamp='',quiet=false
const memory={},reduced=matchMedia('(prefers-reduced-motion:reduce)')
function load(k,f){try{return JSON.parse(localStorage.getItem('os-hn-'+k))??memory[k]??f}catch{return memory[k]??f}}
function save(k,v){memory[k]=v;try{localStorage.setItem('os-hn-'+k,JSON.stringify(v))}catch{}}
let cfg=load('prefs',{base:3,sound:true,move:true}), shop=load('shop',null)
window.shopStore={getItem(){return JSON.stringify(shop)},setItem(k,s){shop=JSON.parse(s);save('shop',shop);syncCups()}}
function equip(){return shop?.equipped||{}}
function tone(boot=false,sample=''){
 if(!cfg.sound)return
 try{context??=new AudioContext();context.resume()
 let type=sample||equip().sounds||'snd_crystal',now=context.currentTime
 let seq=boot?[392,587.33,659.25,880,1174.66]:type==='snd_modem'?[1100,760]:type==='snd_arcade'?[523,784]:[740,1108]
 seq.forEach((n,i)=>{let a=context.createOscillator(),v=context.createGain(),t=now+i*(boot?.113:.053)
 a.frequency.value=n;a.type=type==='snd_modem'?'square':type==='snd_arcade'?'triangle':'sine'
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(type==='snd_modem'?.012:.045,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+(boot?.78:.19));a.connect(v);v.connect(context.destination);a.start(t);a.stop(t+1)})
 }catch{}
}
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(delay);delay=setTimeout(()=>$('toast').hidden=true,2100)}
function time(){let t=new Date(Date.now()+8*3600000).toISOString();$('time').textContent=t.slice(11,16);stamp=t.slice(8,10)+'.'+t.slice(5,7)}
time();setInterval(time,5000)
function shortcut(k){let [label,img]=icons[k];return '<button class="short" data-open="'+k+'"><img src="'+img+'" alt=""><span>'+label+'</span></button>'}
$('icons').innerHTML=Object.keys(icons).slice(0,6).map(shortcut).join('')
const cn=s=>'<div class="kicker">'+s+'</div>',action=(k,label,tip='›')=>'<button class="line" data-open="'+k+'">'+label+'<span>'+tip+'</span></button>',line=k=>action(k,'<img alt="" src="'+icons[k][1]+'">'+icons[k][0]),rows=names=>names.map(line).join(''),gold=(k,s)=>'<button class="gold" data-open="'+k+'">'+s+' ❯</button>'
/*pass*/
/*rack*/
/*planner*/
/*locker*/
/*arena*/
/*climate*/
/*stereo*/
function render(k){
 const eq=equip()
 switch(k){
 case 'menu':return cn('海南　 /　 ZHIDAO OS　1.8')+'<div class="grid">'+['day','events','cases','mart','rating','files','profile','inbox','prefs'].map(shortcut).join('')+'</div>'+line('stereo')+line('info')
 case 'stereo':return stereo18.view()
 case 'events':return eventView()
 case 'day':return organizer()
 case 'rating':return scoreView()
 case 'inbox':return messenger()
 case 'lounge':return roomView()
 case 'profile':return passView()
 case 'files':return foldersView()
 case 'info':return '<div class="word">ZHIDAO <i>OS</i></div>'+cn('海南　 /　 СЕЗОН 04　 /　 1.8')+'<p>Автономная демонстрация. Часы показывают время Хайнаня. Игроки, даты поездки, сообщения, расписание и погода демонстрационные. Лобби работает локально, без сети. Звёзды и предметы доступны только здесь.</p><p>Для игр нужен WebGL 2. Данные сохраняются в этом браузере, если доступно локальное хранилище.</p>'+action('boot','Повторить заставку')+line('prefs')
 case 'prefs':return studioLink17()+cn('壁纸　 /　 ОБОИ')+'<div class="swatch">'+landscapes.slice(0,3).map((l,i)=>'<button data-open="base'+i+'" aria-pressed="'+(!eq.wallpaper&&cfg.base===i)+'" style="background-image:url('+l+')"><span>'+baseNames[i]+'</span></button>').join('')+'</div>'+action('stock','Обои магазина',catalog[eq.wallpaper]?.name_ru||'Выбрать')+action('sound','Звук оболочки',cfg.sound?'Вкл':'Выкл')+action('motion','Анимация обоев',reduced.matches?'Ограничено':cfg.move?'Вкл':'Выкл')+action('fold',fold?'Показать событие':'Свернуть событие')+line('info')
 case 'windows':return windowList()
 }
}
function update(){syncNotes();stereo18.sync(); $('now').hidden=fold;$('windows').classList.toggle('saved',fold||minimized.length>0);$('ring').classList.toggle('unread',!read);$('stars').textContent=shop?.stars??300
 let eq=equip();$('pilot').style.setProperty('--rim',({fr_jade:'#54ffb1',fr_gold:'#ffc02c',fr_neon:'#fb5bdd',fr_chrome:'#e5eef9',fr_pixel:'#a9ff48',fr_aqua:'#09edff'})[eq.frame]||'#a1e3ff')
 $('device').dataset.frame=eq.frame||'';playerArt()
 const wp=eq.wallpaper||'';scene=wp;syncClimate17()
 $('scape').style.backgroundImage='url('+landscapes[wp==='wp_bubbles'?2:wp==='wp_night_market'?1:cfg.base]+')'
 $('scape').style.backgroundPosition=wp==='wp_bubbles'||(!wp&&cfg.base===2)?'63% center':'53% top'
 paint()
}
function hide(){if(page==='stereo'&&!minimized.includes('stereo'))stereo18.close();if(page==='rating')leaveArena(minimized.includes(page));if(page==='files'&&!fromFiles){if(minimized.includes('files'))fileScroll15=$('workspace15').scrollTop;else clearFolders();}if(page==='inbox'&&!minimized.includes('inbox'))chat='';if(page==='day'&&!minimized.includes('day')){sheetDay=0;detail=-1}if(page==='events')leaveShelf();page='';$('sheet').hidden=true;stereo18.sync();paint()}
function openPanel(k){
 if(animating)return
 if(k==='sound'){cfg.sound=!cfg.sound;stereo18.sync();save('prefs',cfg);if(cfg.sound)tone(true);k='prefs'}
 if(k==='motion'){if(reduced.matches){toast('На устройстве включено уменьшение движения');return}cfg.move=!cfg.move;save('prefs',cfg);update();k='prefs'}
 if(k==='fold'){fold=!fold;hide();update();return}
 if(k==='boot'){hide();boot();return}
 if(k.startsWith('base')){cfg.base=+k.at(-1);save('prefs',cfg);if(shop){delete shop.equipped.wallpaper;save('shop',shop)}hide();update();return}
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
 minimized=minimized.filter(id=>id!==k);page=k
 $('sheet').dataset.window=k;q('#bar b').textContent=icons[k][0];$('content').innerHTML=render(k);$('sheet').hidden=false;$('content').scrollTop=offsets[k]||0;delete offsets[k];update();if(k==='files'){drawTiles();bindSlides();$('workspace15').scrollTop=fileScroll15;fileScroll15=0};if(k==='rating')mountArena();if(k==='events')initShelf();if(k==='day')tickDay();if(k==='stereo')stereo18.mount()
}
$('min').onclick=minimize
$('close').onclick=()=>{if(page==='profile'){flipped=false;word=0}hide()}
$('hub').onclick=()=>openPanel('menu')
$('fold').onclick=()=>openPanel('fold')
function launch(k){
 const name=k==='stock'?'mart':k==='album'?'cases':k
 $('home').textContent=awardReturn?'‹ Награды':fromFiles?'‹ Мои вещи':fromRoom?'‹ Лобби':prevScreen?'‹ Ивенты':'‹ Домой';game=name;hide();$('app').hidden=false;$('title').textContent=icons[k][0]
 const f=document.createElement('iframe');cancelAnimationFrame(raf);f.title=icons[k][0];f.allow='fullscreen';f.allowFullscreen=true
 let html=new TextDecoder().decode(Uint8Array.from(atob(apps[name]),c=>c.charCodeAt(0)))
 if(name==='cases')html=html.replaceAll('localStorage','parent.capsuleStore')
 if(name==='royale')html=html.replace('if(!ok||index===6){', 'if(ok&&index===6)parent.winSix();if(!ok||index===6){')
 if(name==='mart')html=html.replaceAll('localStorage','parent.shopStore')
 f.onload=async()=>{try{
 await f.contentWindow.ready;if(!f.isConnected)return
 const d=f.contentDocument,n=d.getElementById('night')
 if(name==='mart'&&n&&((cfg.base===1||cfg.base===3&&isNight17()))!==n.textContent.includes('Вернуть'))n.click()
 if(name==='mart'&&fromFiles&&purchaseCode){
   const idx=(shop?.day||firstStock).indexOf(purchaseCode)
   if(idx<0)toast('Товара пока нет на витрине')
   else for(let j=0;j<idx;j++)d.getElementById('next')?.click()
  }
  if(k==='stock')d.getElementById('bag')?.click()
 if(k==='album')d.getElementById('album')?.click()
 f.contentWindow.addEventListener('keydown',e=>{if(e.key==='Escape'&&!d.querySelector('dialog[open]'))home()})
 }catch{if(f.isConnected)toast('Для этой сцены нужен WebGL 2')}}
 f.srcdoc=html;$('inner').replaceChildren(f)
}
function home(){const old=scene;syncCups();game='';$('inner').replaceChildren();$('app').hidden=true;update();if(awardReturn){awardReturn=false;arenaMode='prize';openPanel('rating')}else if(fromFiles){fromFiles=false;purchaseCode='';openPanel('files')}else if(fromRoom){fromRoom=false;openPanel('lounge')}else if(prevScreen){prevScreen=false;openPanel('events')}if(scene&&scene!==old)toast(catalog[scene]?.name_ru||'Обои применены')}
$('home').onclick=home
document.addEventListener('click',e=>{
 if(stereo18.click(e)||climateClick17(e)||arenaClick(e)||filesClick(e)||plannerClick(e))return
 if(e.composedPath().includes($('content'))&&e.composedPath().some(v=>v.id==='hall')){if(!e.target.closest('#tune,#startDisc'))tone();return}
 if(e.target.closest('button')&&!e.target.closest('#boot,[data-open=sound]'))tone()
 let el=e.target.closest('[data-open]')
 if(el){openPanel(el.dataset.open);return}
 if(page&&!e.composedPath().some(v=>['sheet','app','hub','windows','prefs','ring','pilot','pay'].includes(v.id)))hide()
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(draft17){back17();return}if(page==='stereo'&&stereo18.back())return;if(!$('alertBox').hidden)dismissPop();else if(page==='rating'&&arenaMode!=='table')arenaBack();else if(page==='files'&&dir)folderBack();else if(page==='inbox'&&chat){chat='';redrawPlan()}else if(page==='day'&&detail>=0){detail=-1;redrawPlan()}else game?home():hide()}})
function finish(){clearTimeout(timeout);$('boot').hidden=true}
function boot(){clearTimeout(timeout);$('boot').hidden=false;timeout=setTimeout(finish,reduced.matches?120:1450)}
$('boot').onclick=()=>{tone(true);finish()}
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
 if(draft17||(!scene&&base===3)){
   const layer=$('bay17')
   draw17(layer.clientWidth/Math.max(1,layer.clientHeight),minute17()/60,draft17?.weather??weather,motion?(t||performance.now())*.001:0)
   return
 }
 }else if(tile.base===3){
   makeBay17(canvas,true)(canvas.width/canvas.height,minute17()/60,weather,0);return
 }
 const motion=!tile&&cfg.move&&!reduced.matches
 let w=canvas.width,h=canvas.height,u=motion?t*.001:0
 const box=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(~~x,~~y,Math.ceil(a),Math.ceil(b))}
 const disc=(x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 const grad=(a,b)=>{let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 c.clearRect(0,0,w,h)
 if(scene==='wp_pixel_sea'){
 let y=h*.54,x=w*.64,R=w*.104
 box(0,0,w,h,grad('#282387','#ff99b1'));box(0,0,w,y,grad('#39269c','#fa73a7'));box(0,y*.5,w,y*.5,(()=>{let g=c.createLinearGradient(0,y*.5,0,y);g.addColorStop(0,'#ec71a900');g.addColorStop(1,'#ffb56a');return g})())
 for(let i=0;i<24;i++)box((i*113)%w,(i*43)%(h*.29),1,1,'#ffe8e9')
 for(let i=-R;i<=R;i++){let a=Math.sqrt(R*R-i*i);box(x-a,y-R+i,a*2,1,'#fff9ae')}
 for(let i=0;i<w;i+=2){let m=(Math.cos(i*.094)+Math.sin(i*.29)*.37+1.55)*Math.pow(Math.abs(i-x)/w,1.6)*w*.17;box(i,y-m,2,m+2,'#493081')}
 let g=c.createLinearGradient(0,y,0,h);g.addColorStop(0,'#fa73a7');g.addColorStop(.24,'#6339b1');g.addColorStop(1,'#05174e');box(0,y,w,h-y,g)
 for(let i=0;i<200;i++){let v=i*73.7%(h-y);box((i*111.3+4*Math.sin(i+u))%w,y+v,3+i%9,1,'#ffcedb50')}
 for(let i=0;i<33;i++){let a=R*(1+Math.sin(i*1.5+u*1.75)*.59);box(x-a+Math.cos(i)*5,y+i*2,2*a,1,'#fff7a5b8')}
 for(let i=0;i<w;i+=2){let m=Math.sin(i*.07)*4+Math.sin(i*.19)*2+Math.cos(i*.4)*2;box(i,h*.71+m,2,h*.36,'#191b54')}
 }else if(scene==='wp_bamboo'){
 box(0,0,w,h,grad('#1e9f90','#002c38'));for(let i=0;i<18;i++){c.save();c.translate(i*w/16,0);c.rotate(Math.sin(i*9)*.16);for(let j=0;j<h+40;j+=25){box(0,j,5,24,'#0b53497f');box(1,j,1,24,'#d6ff8c60');if((j+i)%4===0){c.beginPath();c.ellipse(8,j,9,1.5,-.63+Math.sin(u+i)*.11,0,7);c.fillStyle='#bffda352';c.fill()}}c.restore()}
 }else if(scene==='wp_luna'||scene==='wp_grid'){
 box(0,0,w,h,grad('#1463b2','#020e37'));if(scene==='wp_luna'){for(let i=0;i<h;i+=3)box(0,i,w,1,'#57deff44');disc(w*.68,h*.23,w*.16,'#fff9c9');disc(w*.625,h*.21,w*.156,'#105ba3')}
 else {for(let i=0;i<w;i+=9)box(i,0,1,h,'#00c5ee77');for(let i=0;i<h;i+=9)box(0,i, w,1,'#1bc8f044');box(0,u*16%h,w,2,'#8bf7ff80')}
 }else if(scene==='wp_bubbles'){
 for(let i=0;i<23;i++){let x=i*37%w,y=h-(i*87+u*5)%(h+20),r=2+i%8;disc(x,y,r,'#bdf8ff50');c.strokeStyle='#f6ffffba';c.lineWidth=.55;c.stroke();disc(x-r*.4,y-r*.45,1,'white')}
 }else{
 let coast=base!==2||scene==='wp_night_market',y=coast?.616:.625
 if(w/h<1.1)for(let i=0;i<34;i++){let a=Math.sin(u*1.55+i*4);box(i*33%w+3*a,(y+.043*(i%9)/9)*h,1+(a+1)*2,1,'rgba(200,250,255,'+(.22+.17*a)+')')}
 if(scene==='wp_night_market'){for(let i=0;i<10;i++){let x=w*(i+.5)/10,y=h*.28+Math.sin(i)*6;box(x,0,1,y,'#160e2e');disc(x,y,4,'#ff451a');box(x-2,y-3,1,6,'#ffbe58');box(x,y+4,1,5,'#ffa152')}}
 }
}
function resize(){canvas.width=140;canvas.height=Math.round(canvas.width*$('device').clientHeight/$('device').clientWidth);canvas.style.imageRendering='pixelated';paint()}
window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>paint());reduced.addEventListener('change',()=>paint());resize();update();boot()