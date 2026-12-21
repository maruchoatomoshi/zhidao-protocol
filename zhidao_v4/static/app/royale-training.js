
let bank=[['海','hǎi','море'],['山','shān','гора'],['水','shuǐ','вода'],['船','chuán','лодка'],['风','fēng','ветер'],['雨','yǔ','дождь'],['太阳','tàiyáng','солнце'],['月亮','yuèliang','луна'],['朋友','péngyou','друг'],['学校','xuéxiào','школа'],['老师','lǎoshī','учитель'],['教室','jiàoshì','класс'],['椰子','yēzi','кокос'],['芒果','mángguǒ','манго'],['茶','chá','чай'],['米饭','mǐfàn','варёный рис'],['鱼','yú','рыба'],['书','shū','книга'],['手机','shǒujī','телефон'],['地图','dìtú','карта'],['机场','jīchǎng','аэропорт'],['火车','huǒchē','поезд'],['商店','shāngdiàn','магазин'],['房间','fángjiān','комната']]
const $=s=>document.getElementById(s);let index,round,lock
function mix(list){let a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function lamps(n){$('lamps').innerHTML=round.map((v,i)=>'<i class="'+(i<n?'on':i===n?'now':'')+'"></i>').join('')}
function show(){
 lock=false;let current=round[index];lamps(index)
 $('num').textContent='ВОПРОС　'+(index+1)+' / 6'
 $('han').textContent=current[0];$('py').textContent=current[1];$('mark').textContent='Выбери перевод';$('hint').textContent='Шесть слов до победы. Одна ошибка завершит раунд.'
 $('answers').replaceChildren()
 for(let item of mix([current,...mix(bank.filter(x=>x!==current)).slice(0,3)])){
 let b=document.createElement('button');b.textContent=item[2];b.dataset.answer=item[0];b.onclick=()=>check(item);$('answers').append(b)
 }}
function check(item){
 if(lock)return;lock=true;let right=round[index];const ok=item===right
 for(let b of $('answers').children){b.disabled=true;b.className=b.dataset.answer===right[0]?'ok':b.dataset.answer===item[0]?'bad':'dim'}
 if(ok){index++;lamps(index)}
 $('hint').textContent=right.join(' · ')
 if(ok&&index===6){let t=document.cookie.split('; ').find(x=>x.startsWith('zhidao_v4_csrf='));if(t)fetch('/api/v4/cups/claim',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':decodeURIComponent(t.split('=')[1])},body:JSON.stringify({code:'series'})}).catch(()=>{})}if(!ok||index===6){$('mark').textContent=(ok?'Победа! ':'Раунд завершён. ')+index+' из 6';$('again').hidden=false;return}
 $('mark').textContent='Верно!';setTimeout(show,820)
}
function start(){index=0;round=mix(bank).slice(0,6);$('again').hidden=true;show()}
$('again').onclick=start;fetch('assets/games/cipher.json',{credentials:'same-origin'}).then(r=>r.json()).then(d=>{let w=(d.words||[]).filter(x=>x.zh&&x.pinyin&&x.ru&&[...x.zh].length<=4).map(x=>[x.zh,x.pinyin,x.ru]);if(w.length>=12)bank=w}).catch(()=>{}).finally(start)
