const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--disable-gpu']})
 const p=await b.newPage({viewport:{width:390,height:812},hasTouch:true})
 p.setDefaultTimeout(11000)
 let errors=[]
 p.on('pageerror',e=>errors.push(e.message.slice(0,200)))
 await p.addInitScript(()=>{
  window.tracks=[];const AudioClass=Audio;window.Audio=class extends AudioClass{constructor(...a){super(...a);tracks.push(this)}}
  const create=AudioContext.prototype.createMediaElementSource
  AudioContext.prototype.createMediaElementSource=function(a){window.transport=a;return create.call(this,a)}
  const analyse=AudioContext.prototype.createAnalyser
  AudioContext.prototype.createAnalyser=function(){window.scope18=analyse.call(this);return scope18}
  window.biquads=[]
  const filter=AudioContext.prototype.createBiquadFilter
  AudioContext.prototype.createBiquadFilter=function(){const f=filter.call(this);biquads.push(f);return f}
 })
 if(!process.env.ZHIDAO_PREVIEW)await p.context().setOffline(true)
 await p.goto(process.env.ZHIDAO_PREVIEW||'file://'+process.cwd()+'/ZHIDAO-OS-1.8.html');await p.waitForFunction(()=>typeof finish==='function')
 const tap=k=>p.locator(k.startsWith('#')?k:'#unit18 [data-mu="'+k+'"]').first().tap()
 const event=async(k,v)=>p.evaluate(([k,v])=>{$(k).value=v;for(let n of ['input','change'])$(k).dispatchEvent(new Event(n))},[k,v])
 const wait=fn=>p.waitForFunction(fn,null,{timeout:8000})
 await p.evaluate(()=>finish());await tap('#discKey');await tap('play')
 await wait(()=>transport.currentTime>.28&&$('unit18').classList.contains('spinning'))
 await wait(()=>{const bins=new Uint8Array(scope18.frequencyBinCount);scope18.getByteFrequencyData(bins);return bins.some(v=>v>50)})
 await tap('like');await tap('board');await tap('preset1');await event('hz182',5)
 await wait(()=>biquads[2].gain.value>4.9&&biquads[0].gain.value>5.9)
 await event('vol18',44);await tap('mute');assert.equal(await p.locator('#vol18').inputValue(),'0')
 await tap('mute');assert.equal(await p.locator('#vol18').inputValue(),'44')
 await tap('deck');await tap('viz');await tap('play');await event('seek18',450)
 assert.ok(await p.evaluate(()=>transport.currentTime>20&&transport.paused))
 await p.reload();await p.waitForFunction(()=>typeof finish==='function');await p.evaluate(()=>finish());await tap('#discKey')
 await wait(()=>Number($('seek18').value)>425)
 assert.equal(await p.locator('#vol18').inputValue(),'44')
 await tap('#disc18');await tap('favs');assert.equal(await p.locator('#stack18 button').count(),1)
 await tap('all')
 for(let [width,height] of [[320,568],[740,360],[360,740],[430,932],[390,812]]){
  await p.setViewportSize({width,height})
  await p.waitForTimeout(100)
  assert.ok(await p.evaluate(()=>['content','stack18','unit18'].every(k=>$(k).scrollWidth<=$(k).clientWidth+1&&$(k).scrollHeight<=$(k).clientHeight+1)),width+' overflow')
 }
 for(let i=0;i<6;i++){
  await tap('track'+i);await wait(()=>transport.readyState>1&&!transport.paused&&transport.currentTime>.14)
  console.log(await p.evaluate(()=>[$('t18').textContent,transport.duration,transport.currentTime]))
  if(i<5)await tap('#disc18')
 }
 await tap('mode');await event('seek18',987)
 await wait(()=>transport.currentTime<2&&!transport.paused)
 assert.equal(await p.locator('#t18').innerText(),'Чемпион')
 await tap('mode');await tap('mode');await event('seek18',992)
 await wait(()=>$('unit18').dataset.track==='0'&&!transport.paused)
 await tap('#min');await wait(()=>page===''&&!transport.paused)
 await tap('#mini18 [data-mu=next]');await wait(()=>stereo18.title()==='Скорость'&&transport.currentTime>.15)
 await tap('#icons [data-open=events]');await wait(()=>transport.paused&&!song.paused)
 await tap('#close');await wait(()=>!transport.paused&&song.paused)
 await tap('#icons [data-open=rating]');await tap('#sheet [data-arena=show]');await wait(()=>transport.paused&&!podiumTrack.paused)
 await tap('#close');await wait(()=>!transport.paused&&podiumTrack.paused)
 await p.evaluate(()=>launch('royale'));await wait(()=>transport.paused)
 await tap('#home');await wait(()=>!transport.paused)
 await tap('#prefs');await tap('#content [data-open=sound]');await wait(()=>transport.paused)
 await tap('#prefs');await tap('#content [data-open=sound]');await wait(()=>!transport.paused)
 await tap('#mini18 [data-open]');await tap('play');await tap('#min');await wait(()=>page===''&&transport.paused)
 await tap('#windows');await tap('#content [data-dismiss=stereo]');assert.ok(await p.locator('#mini18').isHidden())
 await tap('#close')
 await p.emulateMedia({reducedMotion:'reduce'})
 await tap('#discKey');await tap('play');await wait(()=>!transport.paused)
 assert.ok(await p.evaluate(()=>!$('unit18').classList.contains('spinning')))
 await tap('#close');await wait(()=>transport.paused)
 assert.deepEqual(errors,[])
 console.log('Offline audio, controls, EQ, seek, restore, collection, repeat, end, miniature, shelf, games, ceremony, mute and motion OK')
 await b.close()
})().catch(e=>{console.error(String(e.stack).slice(0,760));process.exit(1)})
