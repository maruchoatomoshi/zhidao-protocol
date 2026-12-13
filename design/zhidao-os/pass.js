const insignia=[
 ['龙','lóng','Дракон','@dragon.webp'],
 ['熊猫','xióngmāo','Панда','@bao.svg'],
 ['老虎','lǎohǔ','Тигр','@hu.svg'],
 ['锦鲤','jǐnlǐ','Карп кои','@jin.svg'],
 ['朱雀','Zhūquè','Алая птица','@huo.svg']
]
const expressions=[
 ['Кампус','请问，图书馆在哪儿？','Qǐngwèn, túshūguǎn zài nǎr?','Подскажите, где библиотека?'],
 ['В столовой','请给我一杯水。','Qǐng gěi wǒ yì bēi shuǐ.','Дайте мне стакан воды, пожалуйста.'],
 ['В магазине','这个多少钱？','Zhège duōshao qián?','Сколько это стоит?'],
 ['В дороге','我们在哪儿集合？','Wǒmen zài nǎr jíhé?','Где мы собираемся?'],
 ['В разговоре','请再说一遍。','Qǐng zài shuō yí biàn.','Повторите, пожалуйста.'],
 ['Знакомство','很高兴认识你！','Hěn gāoxìng rènshi nǐ!','Рад знакомству!']
]
let flipped=false,word=0,symbol=Number(load('symbol',0)),offsets={},animating=false,moveFocus
if(!insignia[symbol])symbol=0
const arc='<svg class="weave" viewBox="0 0 360 225" preserveAspectRatio="none" aria-hidden="true">'+Array.from({length:34},(_,i)=>'<path d="M-15 '+(124+i*3)+' Q105 '+(243-i*4)+',207 '+(171+i*1.7)+' T390 '+(52+i*4)+'"/>').join('')+'</svg>'
const badge=(num=symbol)=>'<span class="crest crest'+num+'"><img alt="" src="'+insignia[num][3]+'"></span>'
function phrase(){let [place,han,pinyin,ru]=expressions[word];return '<div class="phrase"><div class="place"><span>随身汉语</span>'+place+'　0'+(word+1)+'/06</div><strong lang="zh-Hans">'+han+'</strong><b>'+pinyin+'</b><div>'+ru+'</div></div>'}
const turnIcon='<svg viewBox="0 0 24 24"><path d="M7 8H4l3-4M4 8c4-4 16-3 16 4s-12 8-16 3M16 16h4l-2 4"/></svg>'
function passView(){
 const item=insignia[symbol]
 return '<div class="passbox"><button id="pass" class="'+(flipped?'turned':'')+'" aria-label="Перевернуть пропуск" aria-pressed="'+flipped+'"><span class="faces">'+
 '<span class="face face-a" aria-hidden="'+flipped+'">'+arc+'<span class="brand">ZHIDAO <i>PROTOCOL</i><small>海南　/　04</small></span>'+
 '<span class="art">'+badge()+'</span><span class="holder"><span>学员证　·　УЧАСТНИК</span><b>Игрок 07</b><span class="idNum">HN – 04　/　007</span></span>'+
 '<span class="serial"><i></i>ХАЙНАНЬ　·　СЕЗОН 04<span class="foil">海</span></span></span>'+
 '<span class="face face-b" aria-hidden="'+!flipped+'">'+arc+'<span id="phraseArea">'+phrase()+'</span><span class="reverseFoot">ZHIDAO　 /　 旅行汉语 <i></i></span></span>'+
 '</span></button></div>'+
 '<div class="passnav"><button id="previous" aria-label="Предыдущая фраза" '+(!flipped?'hidden':'')+'>‹</button><button id="turn">'+turnIcon+'<span>'+(flipped?'К пропуску':'Перевернуть')+'</span></button><button id="next" aria-label="Следующая фраза" '+(!flipped?'hidden':'')+'>›</button></div>'+
 pinned16()+'<section class="personal">'+cn('徽章　 /　 МОЯ ЭМБЛЕМА')+
 '<div class="selection">'+insignia.map((it,n)=>'<button class="choose" aria-label="'+it[2]+'" data-symbol="'+n+'" aria-pressed="'+(n===symbol)+'">'+badge(n)+'</button>').join('')+'</div>'+
 '<div id="description"><span lang="zh-Hans">'+item[0]+'</span> '+item[1]+'　·　'+item[2]+'</div></section>'+
 '<button class="line bezel" data-open="stock"><img alt="" src="@nav-shop.png">Мои рамки<span>'+(catalog[equip().frame]?.name_ru||'Инвентарь')+' ›</span></button>'+action('prefs','Оформление и звук')
}
function flip(){
 flipped=!flipped;if(flipped)readPhrase16(word)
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
function nextWord(delta){word=(word+expressions.length+delta)%expressions.length;readPhrase16(word);$('phraseArea').innerHTML=phrase()}
$('content').addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return
 if(['pass','turn'].includes(el.id))flip()
 if(el.id==='previous'||el.id==='next')nextWord(el.id==='next'?1:-1)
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
 if(!p||reduced.matches||e.pointerType==='touch')return
 const r=p.getBoundingClientRect();let dx=(e.clientX-r.x)/r.width-.5,dy=(e.clientY-r.y)/r.height-.5
 p.style.setProperty('--ry',dx*13+'deg');p.style.setProperty('--rx',-dy*11+'deg');p.style.setProperty('--glow',50+dx*100+'%')
})
$('content').addEventListener('pointerout',e=>{let p=e.target.closest('#pass');if(p&&!p.contains(e.relatedTarget))p.removeAttribute('style')})
function playerArt(){
 let a=q('#pilot img')
 if(a.getAttribute('src')!==insignia[symbol][3])a.src=insignia[symbol][3]
 $('device').style.setProperty('--color', $('pilot').style.getPropertyValue('--rim'))
}
function windowList(){
 const labels={stereo:stereo18.title(),lounge:'Протокол 60',day:'Сегодня',prefs:'Оформление и звук',rating:'7-е место　·　845 REP',profile:flipped?'Разговорник　·　'+(word+1)+'/6':'Личный пропуск',events:'Каталог игр',files:'Обои, рамки и коллекция',inbox:'Сообщения системы',menu:'Программы',info:'ZHIDAO OS　1.8'}
 const all=fold?['fold',...minimized]:minimized
 return cn('窗口　 /　 СВЁРНУТО　'+all.length)+(all.length?all.map(k=>{
  let [title,img]=k==='fold'?['Сегодня',icons.day[1]]:icons[k]
  let text=k==='fold'?'Карточка события':labels[k]||''
  let art=k==='profile'?'<span class="little">'+(flipped?'<b lang="zh">'+expressions[word][1]+'</b>':badge()+' 07')+'</span>':'<img src="'+img+'" alt="">'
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
