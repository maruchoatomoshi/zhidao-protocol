'use strict'
// The existing Three.js build is only fetched when inspecting a souvenir.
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
 return async function(mount,code,ready){
  const canvas=document.createElement('canvas')
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl)return
  const T=await library().catch(()=>null)
  if(!T||!mount.isConnected){gl.getExtension('WEBGL_lose_context')?.loseContext();return}
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  renderer.setSize(400,400,false)
  renderer.outputEncoding=T.sRGBEncoding
  const camera=new T.PerspectiveCamera(34,1,.1,10)
  camera.position.z=4.25
  const scene=new T.Scene(),obj=sculpt(T,code)
  const sun=new T.DirectionalLight(0xfff2de,2.1)
  sun.position.set(-3,5,4)
  scene.add(obj,sun,new T.HemisphereLight(0xe6f6ff,0x8286bc,1.35))
  obj.rotation.x=.15;obj.rotation.y=-.22
  const render=()=>renderer.render(scene,camera)
  render();mount.append(canvas)
  let moving=0,x,y
  canvas.onpointerdown=e=>{cancelAnimationFrame(moving);canvas.setPointerCapture(e.pointerId);x=e.clientX;y=e.clientY}
  canvas.onpointermove=e=>{
   if(!canvas.hasPointerCapture(e.pointerId))return
   obj.rotation.y+=(e.clientX-x)/55;obj.rotation.x+=(e.clientY-y)/55
   x=e.clientX;y=e.clientY;render()
  }
  function dispose(){
   cancelAnimationFrame(moving)
   obj.children.forEach(m=>{m.geometry.dispose();m.material.dispose()})
   renderer.dispose();renderer.forceContextLoss()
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
