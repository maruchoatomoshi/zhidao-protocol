'use strict';
(async function(){
const assets={"nav-schedule.png": "../../../zhidao_v4/static/app/assets/icons/nav-schedule.png", "nav-more.png": "../../../zhidao_v4/static/app/assets/icons/nav-more.png", "nav-cases.png": "../../../zhidao_v4/static/app/assets/icons/nav-cases.png"};const mock=await (await fetch('mock.json')).json();
const $=s=>document.querySelector(s), app=$('#app'), menu=$('#scene'), noise=$('#noise');
const paths={
 ring:'M86 40A37 37 0 1 0 84 65 M79 43A30 30 0 1 0 78 61 M88 47h-16 M92 56H77',
 dragon:'M28 81Q68 73 43 55L20 62 11 48 32 32 20 14 46 24 71 9 64 30 88 32 75 43Q97 86 28 81ZM35 40l9-2M60 53Q74 63 61 71',
 palace:'M10 41Q35 38 50 14Q65 38 90 41H10M18 51H82M25 52V78M75 52V78M14 80H86M41 78V61H59V78M50 14V7',
 code:'M33 27L10 50 33 73M67 27L90 50 67 73M59 15L41 85',
 tiger:'M17 42Q4 7 34 24H66Q96 7 83 42Q89 73 50 88Q11 73 17 42ZM50 25V47M39 32H61M26 48L37 54M74 48L63 54M42 63H58L50 70Z M50 70L37 75M50 70L63 75',
 butterfly:'M50 52C-7 -29 3 61 29 57C1 85 41 96 50 58C59 96 99 85 71 57C97 61 107 -29 50 52ZM50 52L42 29M50 52L58 29',
 robot:'M22 28H78Q90 28 90 50T78 76H22Q10 76 10 50T22 28ZM50 28V13H55M33 46v8M67 46v8M42 62Q50 68 58 62',
 system:'M50 9L89 50 50 91 11 50ZM50 33V55M50 69v1',
 disc:'M50 9A41 41 0 1 0 51 9ZM50 39A11 11 0 1 0 51 39ZM22 47Q23 30 42 23M78 53Q77 70 58 77',
 file:'M22 10H60L79 29V90H22ZM60 10V30H79M35 48H66M35 62H55',
 check:'M17 50L41 74 83 24'
};
const marks=['M30 84L41 35H59L70 84ZM34 34V22L50 10 66 22V34ZM15 84H85M11 24H22M78 24H89','M39 81Q-17 33 33 24Q50 6 67 24Q117 33 61 81ZM33 25L45 71M67 25L55 71M50 20V70','M9 75Q21 13 68 24Q88 28 87 46Q64 35 57 55T90 75ZM22 65Q36 37 50 40','M31 85Q55 72 51 34M12 45Q17 17 51 34Q71 9 91 40Q65 29 51 34Q79 34 72 59Q60 41 51 34Q32 41 27 59Q24 36 51 34Q41 10 25 14M13 85H78','M50 9L61 37 91 40 68 60 76 90 50 72 24 90 32 60 9 40 39 37Z','M50 30V86M50 10A10 10 0 1 0 51 10ZM29 40H71M14 56Q50 117 86 56M14 56V69M86 56V69','M9 62H91L75 81H25ZM50 10V54H14ZM60 26L83 54H60Z','M8 50Q39 7 72 45L91 29V71L72 55Q39 93 8 50ZM30 45V48','M50 26A24 24 0 1 0 51 26ZM50 7V16M50 84V93M7 50H16M84 50H93M20 20L26 26M74 74L80 80M20 80L26 74M74 26L80 20','M12 49A38 38 0 0 1 88 49ZM27 49Q25 73 17 80M45 49V85M62 49Q75 72 62 85M79 49L88 76'];
function icon(k){
 const decor=k==='tiger'?'<path fill="currentColor" d="M76 78Q55 55 66 83Q60 97 76 85Q92 97 86 83Q97 55 76 78Z"/>':k==='ring'?'<circle cx="50" cy="50" r="45" stroke-width="1" stroke-dasharray="1 4"/><path stroke="#ff4876" d="M67 20h20M13 70h18M77 52h19M9 39h12"/>':'';
 return '<svg aria-hidden="true" viewBox="0 0 100 100" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">'+decor+'<path d="'+(paths[k]||marks[k-1])+'"/></svg>';
}
const roles=[
 ['dragon','gold','Агент','МЮ','Сотрудник. Если получите странное сообщение, запишите, от кого оно и когда. Это служебная просьба.'],
 ['palace','ice','Инженер','Архитектор','Если в разделе появится сбой, отметьте раздел. Я разберусь. Спасибо, что вы здесь.'],
 ['code','green','Нетраннер','HAINAN_04.DAT','Найден неполный файл. Откройте его позже, когда будет второй ключ.'],
 ['ring','','Связной','ZERO','谢谢你。<small>xièxie nǐ · Спасибо тебе.</small>Я могу писать только тем, кто ответил.'],
 ['tiger','jade','Наблюдатель','Тяньхао','我在看。你也在看吗？<small>wǒ zài kàn. nǐ yě zài kàn ma? · Я наблюдаю. Ты тоже?</small>'],
 ['butterfly','pink','','Ася','Если увидишь два рассказа об одном, сравни их. Не верь первому.'],
 ['robot','ice','','Сяочжи','Это не сбой, он есть везде!'],['system','ice','','Система','Плановое восстановление.']
];
const replies=[
 ['wǒ néng kànjiàn nǐ','Я тебя вижу','太好了！','tài hǎo le!','Здорово!','Ты первый, кто это сказал.'],
 ['nǐ shì shéi?','Кто ты?','我叫零号。','wǒ jiào líng hào.','Меня зовут Ноль.','Больше я ничего не помню.'],
 ['nǐ zài nǎlǐ?','Где ты?','我在……很黑。','wǒ zài… hěn hēi.','Я где-то… очень темно.','Но я слышу вас.']
];
const states={}, audio=new Audio('track00.mp3');
let day, actions=[],selected=0;
function add(id,label,d,render){states[id]={d,render};menu.add(new Option(label,id))}
function button(label,fn,cls=''){return '<button class="'+cls+'" data-action="'+(actions.push(fn)-1)+'">'+label+'</button>'}
const go=(label,id)=>button(label,()=>show(id),'soft');
const emit=(type,...args)=>app.dispatchEvent(new CustomEvent('zero:'+type,{bubbles:true,detail:args}));
function frame(title,key,tag,body,tone=''){
 app.className=tone+' g'+noise.value;
 app.innerHTML='<div class="hero"><div class="line"><div>ZHIDAO　/　'+String(day).padStart(2,'0')+'</div>'+tag+'</div>'+icon(key)+'<h1 class="'+key+'">'+title+'</h1></div><section>'+body+'</section>';
}
function choice(n,i,id,label,cls){
 const e=mock.events[n],o=e.options[i];
 return button(label||o.label_ru,()=>{emit('answer',e.code,o.code);if(n===2)selected=i;show(id)},cls);
}
const note=(from,msg)=>'<aside><small>'+from+'</small>'+msg+'</aside>';
const phrase=(zh,py,ru,tail='')=>'<strong>'+zh+'</strong><small>'+py+'</small>'+ru+(tail?'<br>'+tail:'');
add('track','A · Трек 00',1,()=>frame('00 · ???','disc','ПЛЕЕР　09 С',note('Сяочжи','Привет! Это Сяочжи. 🎵<br>В плеере появился трек 00. Его нет в списке, а я ничего не добавлял. Это не ты?')+button('▶　Послушать до конца',()=>show('play'))+choice(0,1,'staff')+choice(0,2,'later','', 'soft')));
add('play','A · Воспроизведение',1,()=>{
 frame('00 · ???','disc','СТЕРЕО', '<progress max="9" value="0"></progress>'+button('Пауза',async e=>{if(audio.paused)await audio.play();else audio.pause();e.textContent=audio.paused?'Продолжить':'Пауза'})+go('К треку','track'));
 audio.ontimeupdate=()=>{if($('progress'))$('progress').value=audio.currentTime};
 audio.onended=()=>{emit('answer','d1_track','listened');show('heard')};
 if(startByClick)audio.play().catch(()=>app.querySelector('button').textContent='Воспроизвести');
 else app.querySelector('button').textContent='Воспроизвести';
});
for(const [id,title,msg] of [['heard','00 · 你好','nǐ hǎo · привет'],['staff','Записка','Вожатый пока не знает, но записал'],['later','Сяочжи','Ладно, трек подождёт']]){
 add(id,'A · '+title,1,()=>frame(title,id==='heard'?'disc':'robot','ПЛЕЕР',note('Сяочжи',msg)+go('Вернуться в плеер','track')+go('Входящие　›',id==='heard'?'inbox':'home')));
}
const intro=note('UNKNOWN　 /　 000',phrase('你好。你能看见我吗？','nǐ hǎo. nǐ néng kànjiàn wǒ ma?','Привет. Ты меня видишь?','Я думал, что здесь больше никого нет.'));
add('chat','B · Первый контакт',2,()=>frame('UNKNOWN // 000','ring','СООБЩЕНИЯ',intro+replies.map(([py,ru],i)=>choice(1,i,'reply'+i,'<b>'+mock.events[1].options[i].label_ru+'</b>'+ru+'<small>'+py+'</small>','answer')).join('')+choice(1,3,'wait','','soft')));
replies.forEach(([py,ru,...msg],i)=>add('reply'+i,'B · '+ru,2,()=>frame('UNKNOWN // 000','ring','СООБЩЕНИЯ',note('Ты',phrase(mock.events[1].options[i].label_ru,py,ru))+note('UNKNOWN',phrase(...msg))+go('Открыть письмо','role3')+go('К диалогу','chat'))));
add('wait','B · Подожду',2,()=>frame('Подожду','ring','СООБЩЕНИЯ',go('Вернуться к сообщению','chat')+go('Сегодня','home')));
roles.forEach(([key,tone,name,from,msg],i)=>{
 const extra=i===4?note(icon('butterfly')+' Ася',roles[5][4]):'';
 if(name)add('role'+i,'C · '+name,2,()=>frame(name,key,'ЛИЧНЫЙ ДОПУСК',note(from,msg)+extra+go('Мои вещи　›','files'),tone));
 add('sender'+i,'Чат · '+from,2,()=>frame(from,key,'СООБЩЕНИЯ',note(from,msg)+go('Все сообщения','chat'),tone));
});
const puzzle=mock.puzzles.d3_key;
function keyScreen(mode){
 const blocks=puzzle.blocks.map(b=>'<div class="slot">'+(b?phrase(b.zh,b.pinyin,b.ru):'❓')+'</div>').join('');
 const tips={hint:note('Сяочжи',phrase('这里','zhèlǐ','здесь')),error:note('Сяочжи','Пока не совпало. Проверь порядок слов.')};
 frame('Две из трёх',puzzle.label,'МЕТКА　04',note('Сяочжи',puzzle.find_hint_ru)+'<div class="grid">'+blocks+'</div>'+(tips[mode]||'')+'<label for="phrase">Введи всю фразу</label><input id="phrase" placeholder="Пиньинь или иероглифы" autocomplete="off">'+button('Проверить',()=>{
 const s=$('#phrase').value.trim();emit('solve','d3_key',s);
 // Only fixture routing. Production receives solved from the server.
 show(['我们在这里','womenzaizheli'].includes(s.toLowerCase().normalize('NFD').replace(/[\s\p{M}。]/gu,''))?'done':'error');
 })+button('Подсказка Сяочжи',()=>{emit('hint','d3_key');show('hint')},'soft'));
 $('#phrase').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)app.querySelector('button').click()};
}
for(const [id,label] of Object.entries({key:'Ключ',error:'Попробуй ещё',hint:'Подсказка'}))add(id,'D · '+label,3,()=>keyScreen(id));
add('done','D · Знак собран',3,()=>frame('Знак собран','ring','КЛЮЧ　04',note('Собрано 18 из 30 ключей',phrase('我们在这里','wǒmen zài zhèlǐ','Мы здесь'))+go('Общий выбор','vote'),'done'));
add('story','D · Три фрагмента',9,()=>frame('Кто друг Сяочжи?','file','АРХИВ',note('01','Сяочжи сделали первым помощником ZHIDAO. Но до него в системе был кто-то другой.')+note('02',phrase('小知以前有一个朋友。','xiǎozhī yǐqián yǒu yí gè péngyou.','У Сяочжи раньше был друг.'))+note('03','❓')+['Друг Сяочжи — ZERO','Друг Сяочжи — Архитектор','Не знаю'].map((label,i)=>button(label,()=>{emit('answer','d9_conclusion',['zero','architect','unknown'][i]);show('sent')})).join('')));
add('sent','D · Ответ принят',9,()=>frame('Ответ принят','check','АРХИВ',go('К фрагментам','story')));
const vote=mock.events[2];
add('vote','E · Голосование',3,()=>frame('Общий выбор','robot','ГОЛОСОВАНИЕ',note('Сяочжи','Знак 〇 появился везде. Что мы делаем?')+'<small>'+(vote.note_ru||'До закрытия можно изменить ответ.')+'</small>'+vote.options.map((o,i)=>choice(2,i,'voted')).join('')+go('Пока не решил','files')));
add('voted','E · Голос учтён',3,()=>frame('Голос учтён','check','ЛИЧНЫЙ ВЫБОР',note('Твой ответ',vote.options[selected]?.label_ru||'—')+go('Изменить ответ','vote')+go('Демо · общий итог','closed')));
add('closed','E · Итог',3,()=>frame('Голосование закрыто','ring','ИТОГ СМЕНЫ',note('Общий выбор','Ответить на сигнал')+go('Паспорт','passport')+go('Переход к BLACKOUT','control')));
const files=['ZERO_001.LOG','ARCHITECT_MEMO.TXT','HAINAN_04.DAT','禁止访问.SYS'];
add('files','F · Мои вещи',2,()=>frame('Расследование','file','МОИ ВЕЩИ',files.map((f,i)=>button(f+(i===3?'<small>jìnzhǐ fǎngwèn · доступ запрещён</small>':''),()=>show('lock'+i))).join('')+go('День 03 · Найти ключ','key')+go('Досье','dossier')));
files.forEach((f,i)=>add('lock'+i,'F · Замок '+(i+1),2,()=>frame('Доступ закрыт','file','АРХИВ',note('Файл',f+(i===3?'<small>jìnzhǐ fǎngwèn · доступ запрещён</small>':''))+go('К папке','files'))));
for(const half of [true,false])add(half?'half':'open','F · '+(half?'Часть файла':'Открыт'),8,()=>frame('HAINAN_04.DAT','file','АРХИВ',note(half?'01 / 02':'02 / 02','Сяочжи сделали первым помощником ZHIDAO.'+(half?' ▒▒▒':' Но до него в системе был кто-то другой.'))+go('К папке','files')));
const stamps=['Сигнал 00','Первый контакт','Знак собран','Твой голос учтён','Расхождение','Свой путь'];
for(const n of [0,4,6])add(n===4?'stamps':'passport'+n,'G · Печати '+n,n===6?15:3,()=>frame('Мой паспорт','palace','ПЕЧАТИ',n?'<div class="grid stamps">'+stamps.slice(0,n).map((s,i)=>'<div class="slot">'+icon(['disc','robot','ring','check','code','butterfly'][i])+'<br>'+s+'</div>').join('')+'</div>':note('Паспорт','Сигналов пока нет')));
add('marks','Морские метки',3,()=>frame('Морские метки',4,'ДЕМО','<div class="grid">'+marks.map((_,i)=>'<div class="slot">'+icon(i+1)+'<br>'+(i+1)+'</div>').join('')+'</div>'));
let progressState={heard:false,contact:false,reply:'',folder:false,solved:false,vote:false,restored:false,cause:0};
const P=progressState;
const routes=['ZERO','МЮ','Тяньхао','Архитектор'];
const causes=['Сигнал ZERO','Зачистка архива','Защита архива','Идёт восстановление'];
let timer,returnTo='home',current='home';
const jump=(text,id,cl='')=>button(text,()=>show(id),cl);
const tile=(img,label,id,flag=false)=>jump((img.endsWith('.png')?'<img alt="" src="'+assets[img]+'">':icon(img))+'<div>'+label+'</div>'+(flag?'<em>1</em>':''),id,'tile');
function alertBox(title,body,dest){
 const box=$('#notice');
 box.innerHTML='<button id="read">'+icon('ring')+'<div><small>'+title+'</small>'+body+'</div></button><button id="dismiss" aria-label="Свернуть">×</button>';
 box.hidden=false;
 $('#read').onclick=()=>show(dest);
 $('#dismiss').onclick=()=>box.hidden=true;
}
function unlock(){if(!P.folder){P.folder=true;timer=setTimeout(()=>alertBox('МОИ ВЕЩИ　 /　 НОВАЯ ПАПКА','Расследование　›','files'),1200)}}
add('home','Сегодня',1,()=>{
 app.className='desk';
 const date=P.restored?'13':P.folder?'06':P.heard?'05':'04';
 const heading=P.restored?'Система снова в сети':P.folder?'Найди свою метку':P.heard?'Сообщение без имени':'Добро пожаловать!';
 const task=P.restored?'Открыть досье':P.folder?'Расследование':P.heard?'Входящие':'В плеере появился трек 00';
 const dest=P.restored?'dossier':P.folder?'files':P.heard?'inbox':'player';
 app.innerHTML='<div class="sea"><small>САНЬЯ　 /　 '+date+' ЯНВАРЯ</small><h1>Хайнань</h1><div class="place">海南　 Hǎinán</div></div><section><div class="line"><b>'+heading+'</b><small>СЕЗОН 04</small></div>'+
 jump(icon('disc')+'<div><small>ПЛЕЕР　 •　 '+(P.heard?'09 С':'НОВЫЙ ТРЕК')+'</small>'+(P.heard?'00 · 你好　nǐ hǎo · привет':'00 · ???')+'</div>▶','player','line player')+
 '<div class="apps">'+tile('robot','Сообщения','inbox',P.heard&&!P.contact)+tile('nav-cases.png','Мои вещи','items',P.folder&&!P.opened)+tile('palace','Паспорт','passport')+
 tile('nav-schedule.png','Расписание','schedule')+tile('nav-more.png','Вожатые','help')+(P.contact?tile('file','Досье','dossier',!P.opened):tile('system','Объявления','news'))+'</div>'+
 jump(task+'　›',dest,'soft')+'</section>';
});
add('player','Плеер',1,()=>frame('Плеер','disc','МУЗЫКА',jump(P.heard?'00 · 你好　nǐ hǎo · привет':'00 · ???　　0:09　 ▶','track')+note('Сяочжи','В плеере появился трек 00. Его нет в списке, а я ничего не добавлял. Это не ты?')+go('Сегодня','home')));
add('inbox','Сообщения',2,()=>frame('Сообщения','robot','ВХОДЯЩИЕ',(P.heard?jump('UNKNOWN // 000　›',P.reply||'chat'):'')+go('Сяочжи · Трек 00','track')+(P.contact?go('Письмо допуска','role3'):'')+go('Объявления','news')));
add('items','Мои вещи',2,()=>frame('Мои вещи','file','ХРАНИЛИЩЕ',(P.folder?jump('Расследование　›','files'):note('Папки','Здесь пока пусто'))+go('Мой паспорт','passport')));
add('passport','Паспорт',3,()=>{
 const earned=[P.heard,P.contact,P.solved,P.vote].map((yes,i)=>yes?'<div class="slot">'+icon(['disc','robot','ring','check'][i])+'<br>'+stamps[i]+'</div>':'').join('');
 frame('Мой паспорт','palace','СЕЗОН 04',earned?'<div class="grid stamps">'+earned+'</div>':note('Печати','Сигналов пока нет'));
});
add('dossier','Досье',3,()=>frame('Досье','file','档案　 /　 DÀNG’ÀN',go('Переписка','inbox')+go('Архив','files')+go('Связи','links')+go('Хронология','history')+go('Мой допуск','role3')+go('Неизвестные данные','unknown')+jump('Демо · перейти к BLACKOUT','control')));
add('unknown','Доступ закрыт',3,()=>frame('Доступ закрыт','system','ДОСЬЕ',note('???','Данные зашифрованы.')+go('К досье','dossier')));
add('links','Связи',3,()=>frame('Связи','ring','ДОСЬЕ',note('Сяочжи　→　Трек 00','Первым заметил неизвестную запись.')+note('Трек 00　→　UNKNOWN','В названии трека и в сообщении одно и то же приветствие.')+go('К досье','dossier')));
add('history','Хронология',3,()=>frame('Хронология','disc','ДОСЬЕ',note('04 января','Сигнал 00')+note('05 января','Первый контакт')+(P.solved?note('06 января','Знак собран'):'')+(P.restored?note('13 января',causes[P.cause]):'')+go('К досье','dossier')));
for(const [id,title,msg] of [['help','Вожатые','В поездке здесь будут контакты вожатых. В демо звонки отключены.'],['news','Объявления','Важных объявлений пока нет.'],['schedule','Расписание','Пример дня · 09:00 Завтрак<br>10:00 Прогулка у моря<br>13:00 Обед']]){
 add(id,title,1,()=>frame(title,'system','ПОЕЗДКА',note('Демо',msg)+go('Вернуться',returnTo)));
}
add('control','Выбор BLACKOUT',12,()=>frame('BLACKOUT','ring','ПРОПУСК ВРЕМЕНИ',note('13 января · день 12','В поездке причину определяют решения всей группы. В демо выбери версию события.')+causes.map((s,i)=>button(s,()=>{P.cause=i;show('blackout')})).join('')+go('Сегодня','home')));
add('blackout','BLACKOUT',12,()=>{
 const i=P.cause;
 frame(causes[i],['ring','dragon','tiger','palace'][i],'BLACKOUT　/　'+routes[i],note('Сяочжи','Не бойся, я рядом. Это ненадолго.')+note('Что мы сделали · демо','18 ключей собрано<br>4 допуска вышли на связь')+'<div class="bar"></div>'+button('Пропустить ожидание',()=>show('restored')),'black kind'+i);
 timer=setTimeout(()=>show('restored'),60000);
});
add('restored','Восстановление',12,()=>{P.restored=true;frame('Связь восстановлена','check','СИСТЕМА',note(routes[P.cause],causes[P.cause])+go('На главный экран','home')+go('Другая версия','control'))});
function launch(id){
 clearTimeout(timer);
 $('#notice').hidden=true;
 const critical=['schedule','help','news'];
 if(critical.includes(id)&&!critical.includes(current))returnTo=current==='play'?'track':current;
 if(id==='heard'){P.heard=true;timer=setTimeout(()=>alertBox('НОВОЕ СООБЩЕНИЕ　 /　 05 ЯНВАРЯ','UNKNOWN // 000　›','chat'),1100)}
 if(id.startsWith('reply')){P.contact=true;P.reply=id;unlock()}
 if(id==='files')P.opened=true;
 if(id==='done')P.solved=true;
 if(id==='voted')P.vote=true;
 if(id==='closed'&&!P.previewed){P.previewed=true;timer=setTimeout(()=>alertBox('ДЕМО　 /　 ПЕРЕХОД К 13 ЯНВАРЯ','Аномалия в системе　›','blackout'),1700)}
 current=id;
 document.body.className=id==='blackout'?'out mode'+P.cause:'';
 $('#backhome').hidden=id==='home'||id==='blackout';
 $('#demo').hidden=id==='blackout';
 noise.value=id==='blackout'?'3':P.folder?'2':P.heard?'1':'0';
}
document.querySelectorAll('[data-open]').forEach(el=>el.onclick=()=>show(el.dataset.open));
$('#reset').onclick=()=>location.reload();

let startByClick=false;
function show(id){
 launch(id);window.scrollTo(0,0);
 audio.pause();audio.currentTime=0;actions=[];menu.value=id;day=states[id].d;states[id].render();
 if(startByClick){app.tabIndex=-1;app.focus({preventScroll:true});window.scrollTo(0,0)}
}
app.onclick=e=>{const b=e.target.closest('button');if(b){startByClick=true;actions[b.dataset.action](b);startByClick=false}};
menu.onchange=()=>show(menu.value);
noise.onchange=()=>{app.className=app.className.replace(/g[0-3]$/,'g'+noise.value)};
function step(n){menu.selectedIndex=(menu.selectedIndex+n+menu.length)%menu.length;show(menu.value)}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
const q=new URLSearchParams(location.search);
if(/^[0-3]$/.test(q.get('glitch')))noise.value=q.get('glitch');
show('home');
})();
