'use strict'
// The existing Three.js build is shared by the street and souvenir viewer.
window.StreetModel19=(()=>{
 let loading
 function library(){
  if(window.THREE)return Promise.resolve(window.THREE)
  return loading??=new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='../vendor/three.min.js'
   script.onload=()=>resolve(window.THREE)
   script.onerror=()=>{loading=null;reject()}
   document.head.append(script)
  })
 }
 function sculpt(T,code){
  const group=new T.Group()
  function mesh(geometry,color,x=0,y=0,z=0,options={}){
   const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.33,...options}))
   group.add(m);m.position.set(x,y,z);return m
  }
  const ball=(color,x,y,z,r)=>mesh(new T.SphereGeometry(r,24,16),color,x,y,z)
  const box=(color,x,y,z,w,h,d)=>mesh(new T.BoxGeometry(w,h,d),color,x,y,z)
  const cyl=(color,y,r1,r2,h)=>mesh(new T.CylinderGeometry(r1,r2,h,40),color,0,y,0)
  const ring=(color,x,y,z,r,t)=>mesh(new T.TorusGeometry(r,t,10,48),color,x,y,z,{metalness:.3})
  const tube=(color,points,r)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),40,r,12,false),color)
  const gold=0xffbf34,ivory=0xfff2cc,jade=0x14c595
  if(code==='coconut'){
   mesh(new T.DodecahedronGeometry(.89),0x85be24,0,-.11)
   cyl(ivory,.48,.54,.7,.21)
   cyl(0xafc654,.59,.34,.35,.02)
   cyl(0x614525,.61,.15,.17,.03)
   tube(0xf44938,[[.01,.6,0],[.18,.96,0],[.26,1.03,0],[.55,1.04,0]],.046)
   ring(0xffd136,-.37,.65,.28,.24,.055)
  }else if(code==='coin'){
   const shape=new T.Shape()
   shape.absarc(0,0,.89,0,Math.PI*2,false)
   const hole=new T.Path()
   hole.moveTo(-.21,-.21);hole.lineTo(-.21,.21);hole.lineTo(.21,.21);hole.lineTo(.21,-.21);hole.closePath()
   shape.holes.push(hole)
   mesh(new T.ExtrudeGeometry(shape,{depth:.1,bevelSize:.02,bevelThickness:.02,bevelSegments:2}),0xe99823,0,0,-.05,{metalness:.32})
   for(const z of [-.07,.07]){
    ring(gold,0,0,z,.84,.049)
    for(let i=0;i<8;i++){
     const a=i*Math.PI/4
     box(gold,.59*Math.cos(a),.59*Math.sin(a),z,.17,.17,.06).rotation.z=a+.785
    }
   }
  }else if(code==='ticket'){
   box(ivory,0,0,0,2,1.08,.055)
   for(const dir of [-1,1]){
    const z=.036*dir
    box(0x1399dd,0,.395,z,2,.29,.012)
    for(let i=0;i<13;i++)box(0x103060,dir*(.53+.032*i),-.14,z,.01+(i%2)*.012,.49,.01)
    box(0x034899,-.26*dir,-.12,z,.88,.085,.02)
    for(const s of [-1,1])box(0x034899,-.22*dir,-.12+.14*s,z,.09,.36,.02).rotation.z=-s*dir*.6
    box(0xf2633e,-.64*dir,-.12,z,.08,.3,.02)
   }
   group.rotation.z=.16
  }else if(code==='sand'){
   cyl(0xf4bd67,-.46,.58,.58,.76)
   cyl(0xffdc83,-.07,.58,.58,.04)
   const glass=mesh(new T.LatheGeometry([[.02,-.9],[.57,-.9],[.65,-.79],[.65,.32],[.33,.6],[.3,.82]].map(v=>new T.Vector2(...v)),32),0x93eaff,0,0,0,{transparent:true,opacity:.25,side:T.DoubleSide,depthWrite:false})
   glass.renderOrder=1
   cyl(0xbc7741,.87,.28,.27,.27)
   cyl(0x32c9d2,.74,.35,.35,.06)
   for(let i=0;i<5;i++){
    const a=i*1.257
    box(0xfc7656,Math.sin(a)*.15,-.38+Math.cos(a)*.15,.59,.11,.34,.07).rotation.z=-a
   }
  }else if(code==='pearl'){
   for(let i=-4;i<=4;i++){
    const a=i*.25
    const shell=ball(i%2?0xfcaabb:0xffd4cc,Math.sin(a)*.68,-.39+Math.cos(a)*.78,-.3,.6)
    shell.scale.set(.34,1,.27);shell.rotation.z=-a
   }
   ball(0xee95b6,0,-.43,0,.92).scale.set(1,.18,.89)
   ball(0xdbefff,0,.045,.31,.42)
   ring(gold,0,-.47,0,.78,.05).rotation.x=Math.PI/2
  }else if(code==='guanyin'){
   ring(gold,0,.6,-.21,.4,.037)
   cyl(ivory,-.24,.18,.57,1.21)
   ball(ivory,0,.55,0,.25).scale.y=1.27
   ball(gold,0,.87,0,.12)
   for(const s of [-1,1]){
    tube(ivory,[[s*.14,.28,0],[s*.36,-.1,.08],[s*.06,.05,.34]],.11)
    tube(gold,[[s*.13,.28,.12],[s*.2,-.18,.26],[s*.27,-.73,.45]],.025)
   }
   cyl(gold,-.9,.69,.6,.12)
   for(let i=0;i<12;i++)ball(0xf5a5ad,.53*Math.sin(i*.524),-.78,.53*Math.cos(i*.524),.16)
  }else if(code==='dragon'){
   tube(jade,[[.95,-.4,0],[0,-.72,.1],[-.78,-.22,0],[-.43,.26,-.2],[.37,-.14,.08],[.68,.33,.07],[.3,.69,0]],.165)
   ball(jade,.14,.68,.03,.26).scale.x=1.42
   ball(jade,-.15,.58,.05,.19)
   for(const s of [-1,1]){
    ball(gold,.03,.75,.245*s,.06)
    tube(gold,[[.27,.76,.12*s],[.43,.94,.2*s],[.64,.99,.23*s]],.045)
   }
   for(let i=-3;i<=3;i++)ball(gold,i*.17,-.85+i*i*.014,.08,.072)
  }
  return group
 }
 // All dimensions are local to the cabinet, with the shop window facing +Z.
 function cabinet(T,c){
  const g=new T.Group(),{id,brand,zh,items}=c
  const zero=id==='zero',disc=id==='digital',ball=id==='memory',happy=id==='happy'
  const paint={original:0x1266b2,digital:0x0099c7,memory:0x00b79c,happy:0xd92322,zero:0x212331}[id]
  const trim=zero?0x676379:happy?0xffebc4:0xc6deea, dark=0x08152a
  const neon=zero?0xff2838:happy?0xffc439:0x69faff
  function part(geo,col,x,y,z,basic=false){
   const mat=basic?new T.MeshBasicMaterial({color:col}):new T.MeshStandardMaterial({color:col,metalness:.22,roughness:.29})
   mat.color.convertSRGBToLinear()
   const m=new T.Mesh(geo,mat)
   g.add(m);m.position.set(x,y,z);return m
  }
  function box(x,y,z,w,h,d,col,r=.02){
   r=Math.min(r,w*.48,h*.48)
   const a=w/2-r,b=h/2-r,s=new T.Shape()
   s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI)
   s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2)
   const t=Math.min(r*.42,d*.33)
   return part(new T.ExtrudeGeometry(s,{depth:d-2*t,bevelSize:t,bevelThickness:t,bevelSegments:3,curveSegments:4}),col,x,y,z-d/2+t)
  }
  function sign(x,y,z,w,h,title,small,bg,fg){
   const cv=document.createElement('canvas');cv.width=512;cv.height=Math.round(512*h/w)
   const a=cv.getContext('2d'),H=cv.height
   a.fillStyle=bg;a.fillRect(0,0,512,H);a.textAlign='center';a.textBaseline='middle'
   a.fillStyle=fg;a.shadowColor=fg;a.shadowBlur=zero?9:2
   a.font='italic 900 '+Math.floor(H*(small?.5:.67))+'px Arial'
   a.fillText(title,256,H*(small?.34:.53),480)
   if(small){a.font='bold '+Math.floor(H*.28)+'px sans-serif';a.fillText(small,256,H*.79,475)}
   const p=part(new T.PlaneGeometry(w,h),0xffffff,x,y,z,true)
   p.material.map=new T.CanvasTexture(cv);p.material.map.encoding=T.sRGBEncoding
   return p
  }
  const tube=(x,y,z,r,d,col)=>part(new T.CylinderGeometry(r,r,d,32),col,x,y,z)
  function rim(x,y,z,r,t,col){return part(new T.TorusGeometry(r,t,8,48),col,x,y,z)}
  const colors=[0xff465c,0x23cef6,0xffb919,0x86dd60,0xca80ff,0xff699b,0x58a2ff]
  box(0,0,0,1.63,2.77,1.02,paint,zero?.045:.113)
  box(0,-1.4,0,1.56,.12,.98,dark)
  for(const s of [-1,1]){
   box(s*.68,-1.49,0,.19,.11,.82,dark)
   box(s*.808,0,.34,.048,2.59,.05,trim)
   const side=sign(s*.868,.15,0,1.81,.46,brand,zh,zero?'#11121f':happy?'#be1520':ball?'#008373':'#074e83','#ffffff')
   side.rotation.y=s*Math.PI/2;side.rotateZ(Math.PI/2)
   for(let i=0;i<6;i++)box(s*.858,-.94-i*.052,-.04,.012,.018,.51,dark)
  }
  box(0,1.09,.53,1.48,.44,.115,trim,.055)
  sign(0,1.09,.59,1.39,.35,brand,zh,zero?'#130318':happy?'#fff7db':ball?'#006862':'#003975',zero?'#ff4653':happy?'#c91518':'#efffff')
  box(0,.19,.53,1.49,1.27,.1,trim,.047)
  box(0,.19,.59,1.39,1.19,.036,dark)
  const dial=tube(.47,-.655,.62,.138,.17,trim);dial.rotation.x=Math.PI/2
  const handle=box(.47,-.655,.738,.24,.067,.063,paint)
  handle.rotation.z=.5
  sign(-.29,-.658,.568,.72,.21,zero?'SIGNAL 00':'★  ZHIDAO','', '#07172a',zero?'#ff4050':'#a8ffeb')
  box(.148,-.655,.57,.085,.21,.08,dark)
  box(.148,-.655,.615,.021,.15,.02,trim)
  box(-.13,-1.059,.552,1.17,.374,.123,trim,.05)
  box(-.13,-1.06,.622,1.08,.29,.05,dark)
  box(-.13,-1.19,.71,1.08,.049,.23,paint)
  for(let j=0;j<5;j++)box(.52+j*.048,-1.05,.55,.018,.29,.04,dark)
  function goods(i,x,y,z,r){
   const start=g.children.length
   const col=colors[i%7]
   let body
   if(ball){
    body=part(new T.SphereGeometry(r,22,16),col,x,y,z)
    part(new T.SphereGeometry(r*1.006,22,8,0,Math.PI*2,Math.PI/2,Math.PI/2),0xf3ffff,x,y,z)
    rim(x,y,z,r,.009,trim).rotation.x=Math.PI/2
   }else if(disc){
    body=tube(x,y,z,r,.042,trim);body.rotation.x=Math.PI/2
    rim(x,y,z+.025,r*.82,.019,col)
    rim(x,y,z+.029,r*.26,.025,dark)
    part(new T.RingGeometry(r*.38,r*.97,10,1,.37,.54),0xfef4ce,x,y,z+.024,true)
   }else if(zero){
    body=box(x,y,z,.23,.275,.065,0x4a1724)
    sign(x,y,z+.035,.21,.24,'0'+(i+1),'ZERO','#130313','#ff4558')
   }else{
    body=tube(x,y,z,r,.338,col)
    for(const s of [-1,1])tube(x,y+s*.164,z,r*1.025,.022,trim)
    sign(x,y,z+r,.14,.119,['✚','礼','★','✉','◒','♻'][i%6],'','#142744','#ffffff')
   }
   for(const child of g.children.slice(start))child.userData.code=items[i]?.code
   return body
  }
  const count=items.length||8
  if(ball){
   rim(0,.195,.687,.581,.045,trim)
   for(let i=0;i<7;i++){
    const a=i*Math.PI/3
    goods(i,i===6?0:.352*Math.sin(a),.195+(i===6?0:.352*Math.cos(a)),.715,.169)
   }
   const dome=part(new T.SphereGeometry(.57,32,20),0xcfffff,0,.195,.693)
   dome.scale.z=.53;Object.assign(dome.material,{transparent:true,opacity:.16,depthWrite:false})
  }else{
   for(let j=0;j<2;j++){
    const n=j?Math.floor(count/2):Math.ceil(count/2)
    const y=.47-j*.545
    box(0,y-.204,.707,1.337,.036,.203,trim)
    for(let i=0;i<n;i++){
     const k=j*Math.ceil(count/2)+i,x=(i-(n-1)/2)*1.3/n
     goods(k,x,y,.697,disc?.154:.105)
     const price=sign(x,y-.245,.815,.249,.089,items[k]?items[k].price+' ★':'★','','#041722',zero?'#ff3434':'#93ffec')
     price.userData.code=items[k]?.code
    }
   }
   const pane=part(new T.PlaneGeometry(1.37,1.17),neon,0,.195,.824,true)
   Object.assign(pane.material,{transparent:true,opacity:.065,depthWrite:false})
   for(const s of [-1,1])part(new T.BoxGeometry(.019,1.15,.016),neon,s*.679,.19,.817,true)
  }
  if(c.drop){
   const start=g.children.length
   goods(Math.max(0,items.findIndex(i=>i.code===c.drop)),0,0,0,.135)
   const parcel=new T.Group()
   for(const child of g.children.slice(start))parcel.add(child)
   g.add(parcel)
   g.userData.animate=t=>{
    handle.rotation.z=.5-t*6.28
    parcel.visible=t>.28
    const u=Math.max(0,(t-.28)/.72)
    parcel.position.set(-.13,-.99+.075*Math.abs(Math.sin(u*7))*(1-u),.34+.78*u)
    parcel.rotation.x=disc?0:Math.PI*2*u
    parcel.scale.setScalar(.67+.4*u)
   }
  }
  return g
 }
 return async function(mount,code,ready){
  const cab=typeof code==='object'

  const canvas=document.createElement('canvas')
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl)return
  const T=await library().catch(()=>null)
  if(!T||!mount.isConnected){gl.getExtension('WEBGL_lose_context')?.loseContext();return}
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  renderer.setSize(480,cab?600:480,false)
  renderer.outputEncoding=T.sRGBEncoding
  const camera=new T.PerspectiveCamera(34,cab?.8:1,.1,12)
  camera.position.z=cab?5.94:4.25
  const scene=new T.Scene(),obj=cab?cabinet(T,code):sculpt(T,code)
  const sun=new T.DirectionalLight(0xfff2de,2.1)
  sun.position.set(-3,5,4)
  scene.add(obj,sun,new T.HemisphereLight(0xe6f6ff,0x8286bc,1.35))
  obj.rotation.x=.15;obj.rotation.y=-.22
  const render=()=>renderer.render(scene,camera)
  if(cab){
   obj.rotation.set(.074,code.drop?-.09:-.34,0)
   sun.intensity=1.13;scene.children[2].intensity=.81
   const edge=new T.DirectionalLight(0xb5eeff,1.15)
   edge.position.set(4,3,-3);scene.add(edge)
   obj.userData.animate?.(0)
  }
  render();mount.append(canvas)
  canvas.addEventListener('webglcontextlost',()=>canvas.remove())
  if(cab)mount.classList.add('built')

  let moving=0,x,y
  canvas.onpointerdown=e=>{cancelAnimationFrame(moving);canvas.setPointerCapture(e.pointerId);x=e.clientX;y=e.clientY}
  canvas.onpointermove=e=>{
   if(!canvas.hasPointerCapture(e.pointerId))return
   obj.rotation.y+=(e.clientX-x)/55;obj.rotation.x+=(e.clientY-y)/55
   x=e.clientX;y=e.clientY;render()
  }
  if(cab){
   let down,drag=false
   canvas.onpointerdown=e=>{
    if(!code.pick)return
    canvas.setPointerCapture(e.pointerId)
    cancelAnimationFrame(moving);down=x=e.clientX;y=e.clientY;drag=false
   }
   canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return
    if(Math.abs(e.clientX-down)>4)drag=true
    if(drag){
     obj.rotation.y+=(e.clientX-x)/94
     obj.rotation.x=Math.max(-.38,Math.min(.48,obj.rotation.x+(e.clientY-y)/140))
     x=e.clientX;y=e.clientY;render()
    }
   }
   canvas.onpointerup=e=>{
    if(!code.pick||drag||!canvas.hasPointerCapture(e.pointerId))return
    const b=canvas.getBoundingClientRect(),ray=new T.Raycaster()
    ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera)
    const hit=ray.intersectObjects(obj.children,true).find(h=>!h.object.material.transparent)
    const codeHit=hit?.object.userData.code
    if(codeHit)code.pick(codeHit)
   }
   const still=matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('#device.still19')
   const start=performance.now()
   function frame(now){
    const t=still?1:Math.min(1,Math.max(0,now-start)/(code.drop?1150:550))
    if(code.drop)obj.userData.animate(t)
    else obj.rotation.y=-.34-.47*(1-t)**3
    render()
    if(t<1)moving=requestAnimationFrame(frame)
   }
   frame(start)
  }
  let disposed=false
  function dispose(){
   if(disposed)return
   disposed=true
   cancelAnimationFrame(moving)
   obj.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()})
   canvas.remove();renderer.dispose();renderer.forceContextLoss()
  }
  dispose.turn=()=>{
   cancelAnimationFrame(moving)
   const start=performance.now(),angle=obj.rotation.y
   const still=matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('#device.still19')
   function tick(now){
    const t=still?1:Math.min(1,(now-start)/900)
    obj.rotation.y=angle+Math.PI/2*t;render()
    if(t<1)moving=requestAnimationFrame(tick)
   }
   tick(start)
  }
  ready(dispose)
 }
})()
