const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{
 const fft=JSON.parse(fs.readFileSync('fast/fft.json'))
 const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']})
 const p=await b.newPage({viewport:{width:392,height:812},deviceScaleFactor:1.5,hasTouch:true})
 p.on('pageerror',e=>console.error(e.message.slice(0,140)))
 // Use a frame clock only in this capture. PCM and the spectrum are synchronized
 // by movie_audio.py rather than relying on the speed of screen capture.
 await p.addInitScript(()=>{
  Date.now=()=>Date.UTC(2026,11,13,10,0,15);window.setInterval=()=>0
  window.frameNo=0;window.fft=[];window.requestAnimationFrame=()=>0
  const NativeAudio=window.Audio
  window.Audio=class extends NativeAudio{
   get currentTime(){return this.on?(frameNo-this.base)/24:0}
   set currentTime(t){this.base=frameNo-t*24}
   get paused(){return !this.on}
   play(){this.on=true;this.base=frameNo;return Promise.resolve()}
   pause(){this.on=false}
  }
  AnalyserNode.prototype.getByteFrequencyData=function(arr){arr.set(window.fft)}
 })
 const source=fs.readFileSync('ZHIDAO-OS-1.8.html','utf8').replace('return {view,mount,sync,click,close,title,back}', 'window.renderSound=()=>{progress();if(page==="stereo"&&!a.paused)draw(spectrum())};return {view,mount,sync,click,close,title,back}')
 fs.writeFileSync('fast/capture.html',source)
 await p.goto('file://'+process.cwd()+'/fast/capture.html')
 await p.evaluate(async()=>{
  await document.fonts.ready;finish();quiet=true;cancelAnimationFrame(raf)
  let anims=new WeakMap()
  window.snap=(i,sel,spec)=>{
   window.frameNo=i;window.fft=spec
   if(sel){
    const t=q(sel[0]==='.'||sel.startsWith('#')?sel:'#unit18 [data-mu="'+sel+'"]')
    if(!t)throw new Error(sel)
    let r=t.getBoundingClientRect()
    t.click()
    let dot=document.createElement('div');dot.style.cssText='pointer-events:none;position:absolute;width:44px;height:44px;border-radius:50%;border:1.5px solid white;background:#cffaff58;z-index:100;left:'+(r.x+r.width/2-22)+'px;top:'+(r.y+r.height/2-22)+'px';document.body.append(dot)
    dot.animate([{transform:'scale(.42)',opacity:1},{transform:'scale(1.6)',opacity:0}],{duration:380,fill:'forwards'})
   }
   if(i===351){
    const flight=$('sheet').getAnimations().find(a=>a.onfinish)
    if(!flight)throw new Error('Missing minimize transition')
    flight.finish()
    // Paused Web Animations do not dispatch the finish event in a stepped clock.
    if(animating){let f=flight.onfinish;flight.onfinish=null;f();flight.cancel()}
   }
   if(i===360&&(page!==''||$('mini18').hidden))throw new Error('Minimization failed')
   if(i===486&&stereo18.title()!=='Лунный свет')throw new Error('Mini next failed')
   if(i===539&&page!=='stereo')throw new Error('Restore failed')
   if(!page){let el=$('bay17');draw17(el.clientWidth/el.clientHeight,18,0,i/24)}
   window.renderSound?.()
   for(let a of document.getAnimations()){if(!anims.has(a)){a.pause();anims.set(a,i)}
    if(a.animationName==='roll18'&&i<48)anims.set(a,i)
    a.currentTime=(i-anims.get(a))*1000/24}
  }
 })
 const events={15:'#discKey',48:'play',95:'like',118:'board',144:'preset1',192:'preset0',204:'.tabs18 [data-mu=library]',240:'track2',298:'viz',345:'#min',480:'#mini18 [data-mu=next]',528:'#mini18 [data-open]',560:'viz'}
 for(let i=0;i<624;i++){
  await p.evaluate(([n,s,spec])=>window.snap(n,s,spec),[i,events[i],fft[i]])
  if(i>=118&&i<345&&process.env.PATCH)continue
  await p.screenshot({path:'fast/'+String(i).padStart(3,'0')+'.jpg',type:'jpeg',quality:92,timeout:14000})
 }
 await b.close()
})().catch(e=>{console.error(String(e).slice(0,460));process.exit(1)})
