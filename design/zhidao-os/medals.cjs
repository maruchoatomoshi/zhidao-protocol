const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:840,height:560}})
await p.setContent('<style>body{margin:0;background:radial-gradient(#106a9f,#02132d);display:grid;grid-template-columns:repeat(3,1fr)}img{width:280px}</style>')
await p.addScriptTag({path:'trophy.js'})
const pics=await p.evaluate(()=>{
let c=document.createElement('canvas');c.width=c.height=512
let render=prizeRenderer(c)
return Array.from({length:6},(_,id)=>{render(id,-.17,.12)
let img=document.createElement('img');img.src=c.toDataURL('image/webp',.96);document.body.append(img);return img.src.split(',')[1]})
})
pics.forEach((v,i)=>fs.writeFileSync('award'+i+'.webp',Buffer.from(v,'base64')))
await p.screenshot({path:'cups.jpg',quality:93});await b.close()})().catch(e=>{console.log(e.message.slice(0,390));process.exit(1)})
