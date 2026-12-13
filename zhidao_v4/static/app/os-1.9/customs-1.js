
const goods=[{"code":"mango","zh":"芒果","pinyin":"mángguǒ","ru":"манго","weight":2,"legal":true,"value":2,"penalty":2,"count":16},{"code":"coconut","zh":"椰子","pinyin":"yēzi","ru":"кокос","weight":3,"legal":true,"value":3,"penalty":2,"count":14},{"code":"tea","zh":"茶叶","pinyin":"cháyè","ru":"чай","weight":1,"legal":true,"value":3,"penalty":2,"count":12},{"code":"rice","zh":"大米","pinyin":"dàmǐ","ru":"рис","weight":2,"legal":true,"value":2,"penalty":2,"count":14},{"code":"disc","zh":"盗版光盘","pinyin":"dàobǎn guāngpán","ru":"пиратский диск","weight":1,"legal":false,"value":6,"penalty":4,"count":6},{"code":"floppy","zh":"病毒软盘","pinyin":"bìngdú ruǎnpán","ru":"дискета с вирусом","weight":2,"legal":false,"value":7,"penalty":4,"count":5},{"code":"pearl","zh":"珍珠","pinyin":"zhēnzhū","ru":"жемчуг","weight":1,"legal":false,"value":8,"penalty":5,"count":4},{"code":"phone","zh":"假手机","pinyin":"jiǎ shǒujī","ru":"поддельный телефон","weight":3,"legal":false,"value":9,"penalty":5,"count":3}];
const cases=[
["Изъятие","Жемчуг найден. Штраф 5 元.",{kind:"inspect",honest:false,confiscated:["pearl"],fine:5},5],
["Ошибка таможни","Сумка честная. Компенсация 6 元.",{kind:"inspect",honest:true,officer_paid:6},6],
["Свободный проход","Сумка уезжает без досмотра.",{kind:"pass",bribe:0},6],
["Взятка","Купец передаёт таможеннику 3 元.",{kind:"pass",bribe:3},6],
["Сбой сканера","Сигнал пропадает. Досмотр отменён.",{kind:"hacked"},6],
["Досмотр без изъятия","Ничего не конфисковано. Штраф 0 元.",{kind:"inspect",honest:false,confiscated:[],fine:0},5]];
let staff=true;
const info=document.querySelector('#info'),tabs=[...document.querySelectorAll('nav button')];
const update=()=>info.textContent=staff?'На весах видны показания и заявленный вес.':'Показания весов скрыты.';
tabs.forEach((tab,i)=>tab.onclick=()=>{staff=i===0;tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===tab)));update()});update();
cases.forEach(([title,sub,d,weight],i)=>{
const btn=document.createElement('button');btn.className='play';btn.innerHTML='<i>0'+(i+1)+'</i><span><b>'+title+'</b><small>'+sub+'</small></span><em>▶</em>';
btn.onclick=()=>{const dm=(d.officer_paid||0)-(d.bribe||d.fine||0);
if(!ZhidaoSmuggleScene.enqueue({good:code=>goods.find(g=>g.code===code),declared:{declared:'mango',count:3},merchantName:'Саша',officerName:'Маша',money:{m:30+dm,o:30-dm},scale:staff?{weight,expected:6}:null,d},update))info.textContent='В системе включено уменьшение движения. Для просмотра разреши анимации.';};
document.querySelector('section').append(btn)});
