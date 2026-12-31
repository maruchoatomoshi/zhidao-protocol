// Run with node tests/radio19.cjs. No DOM packages or server required.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const dir=path.resolve(__dirname,'../zhidao_v4/static/app/os-1.9')
global.window=new EventTarget()
global.document=new EventTarget()
const cache=new Map()
global.localStorage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)}
let media,vol=1,attached=0
window.Sound19={volume:k=>k==='voice'?vol:0,media:(el,k)=>{
 assert.equal(k,'voice');attached++;return ()=>attached--
}}
global.Audio=class {
 constructor(){media=this;this.paused=true;this.readyState=0;this.currentTime=0}
 play(){this.paused=false;this.readyState=4;this.onloadedmetadata();this.onplaying();return Promise.resolve()}
 pause(){if(!this.paused){this.paused=true;this.onpause?.()}}
 removeAttribute(){this.src=''}
 load(){this.readyState=0;this.currentTime=0}
}
require(path.join(dir,'radio19.js'))
const radio=window.Radio19
assert.doesNotMatch(radio.view(),/class="dial"/)
assert.match(radio.view(),/class="fmDial"/)
const nodes={}
const el=k=>nodes[k]??={setAttribute(k,v){this[k]=v},querySelector:el}
const rows=[0,1,2,3,4].map(i=>el(i))
const root={querySelector:el,querySelectorAll:()=>rows,classList:{toggle(){}}}
const click=dataset=>root.onclick({target:{closest:()=>({dataset})}})
radio.mount(root,'alice')
assert.equal(media.src,undefined)
assert.equal((radio.view().match(/data-ep=/g)||[]).length,5)
for(const [i,id] of ['01','02','03','05','06'].entries()){
 click({ep:String(i)})
 assert.equal(media.src,'radio/EP'+id+'.mp3')
 assert.ok(fs.statSync(path.join(dir,media.src)).size>100000)
 assert.equal(media.paused,false)
 click({fm:'forward'});assert.equal(media.currentTime,15)
 click({fm:'back'});assert.equal(media.currentTime,0)
 media.currentTime=37+i
 radio.close();assert.equal(media.paused,true);assert.equal(attached,0)
 radio.mount(root,'alice')
 assert.equal(rows[i]['aria-current'],'true')
 click({fm:'play'});assert.equal(media.currentTime,37+i)
 window.dispatchEvent(Object.assign(new Event('hush19'),{detail:true}))
 assert.equal(media.paused,true)
}
radio.close()
radio.mount(root,'bob')
assert.equal(el('input').value,0)
vol=0;click({fm:'play'});assert.equal(media.src,undefined)
vol=1;click({fm:'play'});document.hidden=true
document.dispatchEvent(new Event('visibilitychange'))
assert.equal(media.paused,true)
radio.close();assert.equal(attached,0)
// до своей даты выпуск не запускается
global.location={pathname:'/app/os-1.9/'}
global.fetch=async()=>({headers:{get:()=>'Wed, 06 Jan 2027 04:00:00 GMT'}})
media=null
radio.mount(root,'carol',true)
setTimeout(()=>{
 assert.equal(rows[1].disabled,false);assert.equal(rows[2].disabled,true);assert.equal(rows[3].disabled,true)
 click({ep:'2'});assert.equal(media.src,undefined)
 click({ep:'1'});assert.equal(media.src,'radio/EP02.mp3')
 radio.close()
 assert.equal(rows[4].disabled,true)
 global.fetch=async()=>({headers:{get:()=>'Sat, 09 Jan 2027 16:00:00 GMT'}})
 radio.mount(root,'dave',true)
 setTimeout(()=>{
   assert.equal(rows[4].disabled,false)
   click({ep:'4'});assert.equal(media.src,'radio/EP06.mp3')
   radio.close()
   console.log('Radio playback state OK')
 },20)
},20)
