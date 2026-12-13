const {chromium}=require('playwright'),assert=require('assert')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:390,height:810},hasTouch:true,reducedMotion:'reduce'})
p.on('pageerror',e=>console.log(e.message.slice(0,100)))
let tap=s=>p.locator(s).first().tap({timeout:4200}),act=k=>tap('[data-arena="'+k+'"]'),shot=async n=>{await p.waitForTimeout(140);await p.screenshot({path:n+'.jpg',quality:94})}
await p.goto(process.env.ZHIDAO_PREVIEW||'file://'+process.cwd()+'/ZHIDAO-OS-1.8.html');await p.waitForFunction(()=>typeof finish==='function');await p.evaluate(()=>finish())
await tap('#icons [data-open=rating]');await shot('first')
for(let [width,height] of [[320,568],[360,740],[740,360],[390,844]]){
await p.setViewportSize({width,height});await shot('a'+width);console.log(width,await p.evaluate(()=>[$('content').scrollHeight-$('content').clientHeight,$('content').scrollWidth-$('content').clientWidth,$('teams16').clientHeight]))}
await act('me');await shot('me');await act('show');await shot('end');await act('shelf');await shot('shelf');await act('cup0');await shot('prize');await act('attach');await shot('profile');await act('profilecup');await act('next');await shot('cup1');await act('next');await act('earn')
for(let i=0;i<5;i++)await tap('#next')
assert(await p.evaluate(()=>owns16(2)))
await tap('#close');await tap('#icons [data-open=rating]');await act('shelf');await act('cup4');await act('earn')
let f=p.frames()[1]
for(let i=0;i<6;i++){
 await f.waitForSelector('button[data-answer]:enabled',{timeout:5000});await f.evaluate(()=>[...document.querySelectorAll('button[data-answer]')].find(b=>b.dataset.answer===document.getElementById('han').textContent).click())
}
await tap('#home');console.log(await p.evaluate(()=>[arenaMode,cupId,collection16,!!render16]));assert(await p.evaluate(()=>owns16(4)))
await b.close()})().catch(e=>{console.log(String(e).slice(0,430));process.exit(1)})
