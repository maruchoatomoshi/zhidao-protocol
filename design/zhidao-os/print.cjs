const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox']})
const p=await b.newPage({viewport:{width:1124,height:800},reducedMotion:'reduce'})
await p.goto('file://'+process.cwd()+'/ZHIDAO-OS-1.8.html')
await p.addStyleTag({content:`
*{animation:none!important;transition:none!important;print-color-adjust:exact;-webkit-print-color-adjust:exact} @page{size:A4 landscape;margin:0} html,body{margin:0;background:white;color-scheme:light;overflow:visible!important}
.paper{width:296.9mm;height:209.7mm;display:flex;align-items:center;justify-content:center;break-after:page;position:relative}.paper:last-child{break-after:auto}
.wrap{width:273mm;height:183mm;display:grid;grid-template-columns:129.5mm 14mm 129.5mm;position:relative}
.panel{position:relative;container-type:inline-size}.panel span{display:block}
.narrow{position:relative}.bridge{position:absolute;left:0;top:0;bottom:0;width:129.5mm;container-type:inline-size}.bridge .binding{width:14mm;right:auto}
.etch:before,.etch:after{display:none!important}.caption{position:absolute;bottom:4mm;left:12mm;right:12mm;display:flex;justify-content:space-between;color:#445264;font:700 9pt pt}
.cut,.fold{position:absolute;height:4mm;width:.2mm;background:#233547}.fold{background:#83a4b0}.across{width:4mm;height:.2mm}
`})
const games=await p.evaluate(async()=>{
finish();cfg.move=false;cancelAnimationFrame(raf);clearTimeout(timeout)
const marks=['top','bottom'].map(y=>[0,129.5,143.5,273].map(x=>'<i class="'+(x===0||x===273?'cut':'fold')+'" style="left:'+x+'mm;'+y+':-5mm"></i>').join('')+['left','right'].map(x=>'<i class="cut across" style="'+x+':-5mm;'+y+':0"></i>').join('')).join('')
document.body.innerHTML=shelf.map(g=>'<section class="paper"><div class="wrap" style="'+pair(g)+'"><div class="panel">'+rear(g)+'</div><div class="narrow"><div class="bridge">'+bind(g)+'</div></div><div class="panel">'+jacket(g)+'</div>'+marks+'</div><div class="caption"><span>ZHIDAO　 /　 '+g.num+'　 '+g.name+'</span><span>273 × 183 мм　 /　 корешок 14 мм　 /　 печать 100%</span></div></section>').join('')
await document.fonts.ready
return shelf.map(g=>g.key)
})
await p.waitForTimeout(400)
console.log(await p.evaluate(()=>[...document.querySelectorAll('.paper')].map(el=>Math.round(el.querySelector('.stamps').getBoundingClientRect().top-el.querySelector('.abstract').getBoundingClientRect().bottom))))
await p.pdf({path:(process.env.DEST||process.cwd())+'/ZHIDAO-Sleeves.pdf',printBackground:true,preferCSSPageSize:true,landscape:true,format:'A4'})
await p.setViewportSize({width:1024,height:1447})
fs.mkdirSync('covers',{recursive:true})
for(let i=0;i<games.length;i++){
await p.evaluate(async i=>{let g=shelf[i];document.body.innerHTML='<div class="panel" style="width:1024px;height:1447px;'+pair(g)+'">'+jacket(g)+'</div>';await document.fonts.ready},i)
await p.waitForTimeout(170);await p.screenshot({path:'covers/'+String(i+1).padStart(2,'0')+'-'+games[i]+'.jpg',quality:96})
}
await b.close()})().catch(e=>{console.log(String(e).slice(0,400));process.exit(1)})
