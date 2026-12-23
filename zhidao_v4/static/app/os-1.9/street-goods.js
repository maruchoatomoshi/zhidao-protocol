'use strict'
// Товары улицы: одна объёмная модель на товар. Она же стоит в автомате,
// рисуется на карточке, крутится в просмотре и выезжает из лотка.
// Модель вписана примерно в куб 2×2×1 с центром в нуле, лицом в +Z.
window.StreetGoods19=(()=>{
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
 // Скруглённый прямоугольник на 2D-холсте: roundRect есть не на всех телефонах.
 function rr(a,x,y,w,h,r){
  r=Math.max(0,Math.min(r,w/2,h/2))
  a.beginPath();a.moveTo(x+r,y)
  a.arcTo(x+w,y,x+w,y+h,r);a.arcTo(x+w,y+h,x,y+h,r);a.arcTo(x,y+h,x,y,r);a.arcTo(x,y,x+w,y,r)
  a.closePath()
 }
 function kit(T,root){
  const linear=c=>new T.Color(c).convertSRGBToLinear()
  function mat(col,kind){
   if(kind==='basic')return new T.MeshBasicMaterial({color:linear(col)})
   if(kind==='paint')return new T.MeshPhysicalMaterial({color:linear(col),metalness:.18,roughness:.3,clearcoat:.9,clearcoatRoughness:.16,envMapIntensity:.75})
   if(kind==='gloss')return new T.MeshPhysicalMaterial({color:linear(col),metalness:.05,roughness:.14,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.1})
   if(kind==='metal')return new T.MeshStandardMaterial({color:linear(col),metalness:.85,roughness:.24,envMapIntensity:1.1})
   if(kind==='glass')return new T.MeshPhysicalMaterial({color:linear(col),transparent:true,opacity:.26,roughness:.04,metalness:0,clearcoat:1,envMapIntensity:2.2,depthWrite:false})
   return new T.MeshStandardMaterial({color:linear(col),metalness:.08,roughness:.45,envMapIntensity:.6})
  }
  const material=(col,kind)=>col&&col.isMaterial?col:mat(col,kind)
  function add(geo,m,x=0,y=0,z=0,parent=root){
   const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);parent.add(mesh);return mesh
  }
  function slab(w,h,d,r){
   r=Math.min(r,w*.48,h*.48)
   const a=w/2-r,b=h/2-r,s=new T.Shape()
   s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI)
   s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2)
   const t=Math.min(r*.5,d*.3,.035)
   const geo=new T.ExtrudeGeometry(s,{depth:d-2*t,bevelSize:t,bevelOffset:-t,bevelThickness:t,bevelSegments:3,curveSegments:8})
   geo.translate(0,0,-d/2+t)
   return geo
  }
  const box=(x,y,z,w,h,d,col,r=.02,kind,parent)=>add(slab(w,h,d,r),material(col,kind),x,y,z,parent)
  const cyl=(x,y,z,r,d,col,kind,parent,r2=r,seg=28)=>add(new T.CylinderGeometry(r,r2,d,seg),material(col,kind),x,y,z,parent)
  const ball=(x,y,z,r,col,kind,parent)=>add(new T.SphereGeometry(r,24,16),material(col,kind),x,y,z,parent)
  const ring=(x,y,z,r,t,col,kind='metal',parent,arc=Math.PI*2)=>add(new T.TorusGeometry(r,t,10,48,arc),material(col,kind),x,y,z,parent)
  const curve=points=>new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const pipe=(points,r,col,kind,parent)=>add(new T.TubeGeometry(curve(points),40,r,8,false),material(col,kind),0,0,0,parent)
  // Труба переменной толщины: тело дракона, стебли.
  function taper(points,radius,col,kind,parent){
   const path=curve(points),seg=72,sides=14,geo=new T.TubeGeometry(path,seg,1,sides,false)
   const at=geo.attributes.position,c=new T.Vector3()
   for(let i=0;i<=seg;i++){
    path.getPointAt(i/seg,c);const r=radius(i/seg)
    for(let j=0;j<=sides;j++){const k=i*(sides+1)+j;at.setXYZ(k,c.x+(at.getX(k)-c.x)*r,c.y+(at.getY(k)-c.y)*r,c.z+(at.getZ(k)-c.z)*r)}
   }
   return add(geo,material(col,kind),0,0,0,parent)
  }
  // Выдавленная плоская фигура по точкам.
  function prism(points,depth,col,kind,parent,x=0,y=0,z=0){
   const s=new T.Shape(points.map(p=>new T.Vector2(...p)))
   const geo=new T.ExtrudeGeometry(s,{depth,bevelSize:.02,bevelThickness:.02,bevelSegments:2})
   geo.translate(0,0,-depth/2)
   return add(geo,material(col,kind),x,y,z,parent)
  }
  function paint(pw,ph,draw){
   const cv=document.createElement('canvas');cv.width=Math.max(2,pw);cv.height=Math.max(2,ph)
   const a=cv.getContext('2d');a.textAlign='center';a.textBaseline='middle';draw(a,cv.width,cv.height)
   const tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;tx.anisotropy=4
   return tx
  }
  // Напечатанная или светящаяся плоскость: не зависит от освещения сцены.
  function plate(x,y,z,w,h,draw,parent,res=360){
   const tx=paint(Math.round(w*res),Math.round(h*res),draw)
   return add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,transparent:true}),x,y,z,parent)
  }
  const fill=(a,w,h,top,bottom)=>{const q=a.createLinearGradient(0,0,0,h);q.addColorStop(0,top);q.addColorStop(1,bottom);a.fillStyle=q;a.fillRect(0,0,w,h)}
  const text=(a,s,x,y,size,col,max,font='Arial',weight='900')=>{a.fillStyle=col;a.font=weight+' '+Math.round(size)+'px '+font;a.fillText(s,x,y,max)}
  return {linear,mat,add,slab,box,cyl,ball,ring,pipe,taper,prism,paint,plate,fill,text,rr}
 }
 // Отражения: небо и две световые полосы, как в витрине у павильона.
 function studio(T,renderer,light){
  const cv=document.createElement('canvas');cv.width=512;cv.height=256
  const a=cv.getContext('2d'),q=a.createLinearGradient(0,0,0,256)
  const tone={morning:['#ffd9b0','#fff6dc','#8a7a86'],sunset:['#ff9a62','#ffd9a0','#5c3f66'],night:['#0a1446','#5a6ec8','#0a0d22'],blackout:['#05060c','#2a2c3c','#030308']}[light]||['#4f9ce6','#eefcff','#6c7f96']
  q.addColorStop(0,tone[0]);q.addColorStop(.5,tone[1]);q.addColorStop(.56,tone[2]);q.addColorStop(1,'#10172c')
  a.fillStyle=q;a.fillRect(0,0,512,256)
  a.fillStyle=light==='blackout'?'#7a1420':'#ffffff';for(const [x,w] of [[60,34],[250,70],[430,18]])a.fillRect(x,30,w,92)
  const tx=new T.CanvasTexture(cv);tx.mapping=T.EquirectangularReflectionMapping;tx.encoding=T.sRGBEncoding
  const pm=new T.PMREMGenerator(renderer),env=pm.fromEquirectangular(tx).texture
  tx.dispose();pm.dispose()
  return env
 }
 // Радужный диск: общий для товаров и выдачи.
 function rainbow(a,w,h){
  a.clearRect(0,0,w,h)
  const x=w/2,y=h/2,r=w/2-2
  let q
  if(a.createConicGradient){
   q=a.createConicGradient(.6,x,y)
   for(const [s,c] of [[0,'#dff6ff'],[.12,'#ffd0f2'],[.22,'#fff6b0'],[.34,'#b8ffd8'],[.46,'#c4e4ff'],[.62,'#eef6ff'],[.74,'#ffc8ec'],[.86,'#fff0a8'],[1,'#dff6ff']])q.addColorStop(s,c)
  }else{q=a.createLinearGradient(0,0,w,h);q.addColorStop(0,'#dff6ff');q.addColorStop(.5,'#ffd0f2');q.addColorStop(1,'#b8ffd8')}
  a.fillStyle=q;a.beginPath();a.arc(x,y,r,0,7);a.fill()
  a.strokeStyle='#ffffffb0';for(let k=.35;k<1;k+=.12){a.lineWidth=1;a.beginPath();a.arc(x,y,r*k,0,7);a.stroke()}
  a.fillStyle='#9fb4c8';a.beginPath();a.arc(x,y,r*.27,0,7);a.fill()
  a.globalCompositeOperation='destination-out';a.beginPath();a.arc(x,y,r*.13,0,7);a.fill();a.globalCompositeOperation='source-over'
 }

 const HAN={classic:'经典',aqua:'水晶',sakura:'樱花',spark:'电光',reef:'水族',crt:'显像',boot:'启动'}
 const TITLE={classic:'РУБЕЖ 2000',aqua:'AQUA OS',sakura:'САКУРА',spark:'ИСКРА',reef:'АКВАРИУМ',crt:'МОНИТОР',boot:'СТАРТ'}
 const TINT={pink:0xff79b7,lime:0x7df249,gold:0xffd23a}

 // Bake static parts in local space. Keep each SKU, moving joint and transparent layer separate.
 function batch(T,root,parts){
  const buckets=new Map()
  root.updateMatrixWorld(true)
  const inverse=root.matrixWorld.clone().invert()
  for(const m of parts){
   if(!m.isMesh||m.isInstancedMesh)continue
   const a=m.material
   if(a.transparent||a.map||a.vertexColors||a.emissive?.getHex()||!m.geometry.attributes.normal)continue
   const key=[a.type,a.roughness,a.metalness,a.clearcoat,a.envMapIntensity,a.side,m.renderOrder].join('/')
   if(!buckets.has(key))buckets.set(key,[])
   buckets.get(key).push(m)
  }
  for(const meshes of buckets.values()){
   if(meshes.length<2)continue
   const count=meshes.reduce((n,m)=>n+m.geometry.attributes.position.count,0)
   const pos=new Float32Array(count*3),norm=new Float32Array(count*3),rgb=new Float32Array(count*3),idx=[]
   const material=meshes[0].material.clone()
   material.color.set(0xffffff);material.vertexColors=true
   let offset=0
   for(const mesh of meshes){
    const geo=mesh.geometry
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld))
    const {position,normal}=geo.attributes
    pos.set(position.array,offset*3);norm.set(normal.array,offset*3)
    for(let j=0;j<position.count;j++)mesh.material.color.toArray(rgb,(offset+j)*3)
    if(geo.index)for(const k of geo.index.array)idx.push(k+offset)
    else for(let j=0;j<position.count;j++)idx.push(j+offset)
    offset+=position.count
    mesh.parent.remove(mesh);geo.dispose();mesh.material.dispose()
   }
   const geo=new T.BufferGeometry()
   for(const [name,data] of [['position',pos],['normal',norm],['color',rgb]])geo.setAttribute(name,new T.BufferAttribute(data,3))
   geo.setIndex(idx)
   const merged=new T.Mesh(geo,material);merged.renderOrder=meshes[0].renderOrder;root.add(merged)
  }
 }
 function item(T,code,opts={}){
  const g=new T.Group()
  const k=kit(T,g)
  const {add,mat,box,cyl,ball,ring,pipe,taper,prism,plate,fill,text,linear}=k
  const gold=0xffc23a,ivory=0xfff4d6,white=0xfafcff
  const group=(x=0,y=0,z=0,parent=g)=>{const n=new T.Group();n.position.set(x,y,z);parent.add(n);return n}
  const star=(n,outer,inner)=>Array.from({length:n*2},(_,i)=>{const r=i%2?inner:outer,a=i*Math.PI/n+Math.PI/2;return [Math.cos(a)*r,Math.sin(a)*r]})
  const print=(x,y,z,w,h,draw,parent,res=220)=>plate(x,y,z,w,h,draw,parent,res)
  // Компакт-диск в коробке: у каждой темы своя обложка и фигурка.
  function jewel(figure){
   const disc=print(.36,.02,-.06,1.28,1.28,rainbow);disc.material.side=T.DoubleSide
   box(-.2,0,0,1.32,1.46,.13,mat(0xbfe6ff,'gloss'),.06)
   box(-.82,0,.072,.09,1.38,.012,0x24406a,.01,'metal')
   print(-.16,0,.076,1.16,1.34,(a,w,h)=>{
    const art={classic:['#d5d9de','#8f99a8'],aqua:['#c9fbff','#0678c9'],sakura:['#ffe3ef','#d65f94'],spark:['#14357a','#020a22'],reef:['#3fd3e0','#033c64'],crt:['#16493a','#03130d'],boot:['#3550b4','#0a0f35']}[code]
    fill(a,w,h,art[0],art[1])
    a.fillStyle='#ffffff22';for(let i=0;i<6;i++){a.beginPath();a.arc(w*(.15+i*.17),h*(.3+((i*7)%5)*.08),w*.09,0,7);a.fill()}
    a.fillStyle='#061634e8';a.fillRect(0,0,w,h*.17);text(a,'ZHIDAO CD-ROM',w/2,h*.09,h*.085,'#8ef3ff',w*.9,'Arial','700')
    a.fillStyle='#fffffff2';a.fillRect(0,h*.72,w,h*.28)
    text(a,TITLE[code],w/2,h*.82,h*.11,'#0b1c3a',w*.92)
    text(a,HAN[code],w/2,h*.93,h*.085,'#5a6f95',w*.9,'sans-serif')
   },g,260)
   const f=group(-.16,.09,.24);f.scale.setScalar(.68);figure(f)
  }
  // Дискета 3.5": повреждённые архивы ZERO.
  function floppy(parent,title,draw){
   box(0,0,0,1.3,1.38,.13,mat(0x2a2735,'paint'),.07,null,parent)
   box(-.06,.47,.078,.72,.4,.03,0xaab4c4,.03,'metal',parent)
   box(.14,.47,.1,.15,.28,.02,0x2a2735,.01,null,parent)
   print(0,-.22,.072,1.08,.82,(a,w,h)=>{
    fill(a,w,h,'#f7ecd4','#d9c9a4')
    a.fillStyle='#c01f36';a.fillRect(0,0,w,h*.2);text(a,title,w/2,h*.11,h*.14,'#fff',w*.92,'monospace')
    draw(a,w,h)
   },parent)
  }

  if(code==='coconut'){
   const skin=new T.MeshStandardMaterial({roughness:.55,envMapIntensity:.6,map:k.paint(256,128,(a,w,h)=>{
    fill(a,w,h,'#b9e03a','#4f8a1c')
    for(let i=0;i<260;i++){a.fillStyle=i%3?'#2f610f30':'#e8ff8a40';a.beginPath();a.ellipse((i*97)%w,(i*53)%h,2+(i%3),5,0,0,7);a.fill()}
    a.strokeStyle='#3f741440';a.lineWidth=5;for(let x=10;x<w;x+=42){a.beginPath();a.moveTo(x,0);a.quadraticCurveTo(x+16,h/2,x,h);a.stroke()}
   })})
   add(new T.SphereGeometry(.74,36,24,0,Math.PI*2,Math.PI*.2,Math.PI*.8),skin,0,-.2,0)
   cyl(0,.4,0,.44,.05,ivory,'gloss');ring(0,.425,0,.44,.035,0xd9c58a,'paint').rotation.x=Math.PI/2
   cyl(0,.432,0,.33,.012,0xcdeef2,'gloss')
   const straw=[[.02,.3,0],[.16,.78,0],[.27,.95,0],[.6,.98,0]]
   pipe(straw,.055,0xf4f7ff,'gloss')
   for(const p of [[.08,.55],[.17,.8],[.38,.975]]){const b=ring(p[0],p[1],0,.056,.02,0xee3b4a,'gloss');b.rotation.set(p[0]>.3?0:Math.PI/2,p[0]>.3?Math.PI/2:0,0)}
   const um=group(-.33,.72,-.05);um.rotation.z=.38
   cyl(0,-.24,0,.016,.55,0x8a5a32,null,um)
   for(let i=0;i<10;i++){const s=add(new T.ConeGeometry(.42,.2,4,1,true,i*Math.PI/5,Math.PI/5),mat(i%2?0xff6fa5:0xffd23a,'paint'),0,.08,0,um);s.material.side=T.DoubleSide}
   ball(0,.2,0,.035,0xee3b4a,'gloss',um)
   const flower=group(.5,.2,.55)
   for(let i=0;i<5;i++){const a=i*Math.PI*.4,p=ball(Math.cos(a)*.13,Math.sin(a)*.13,0,.13,0xff4f86,'paint',flower);p.scale.set(1,1,.3)}
   ball(0,0,.05,.07,0xffd23a,'gloss',flower)
  }else if(code==='ticket'){
   const card=group();card.rotation.z=.1
   box(0,-.1,0,1.96,1.06,.06,mat(ivory,'paint'),.07,null,card)
   const face=(z,flip)=>{const p=print(0,-.1,z,1.9,1,(a,w,h)=>{
    a.fillStyle='#fff6de';k.rr(a,0,0,w,h,h*.06);a.fill()
    a.fillStyle='#0d86d6';a.fillRect(0,0,w,h*.25)
    text(a,'登机牌  BOARDING PASS',w*.38,h*.13,h*.12,'#fff',w*.68)
    text(a,'机票',w*.87,h*.13,h*.13,'#fff',w*.2,'sans-serif')
    text(a,'ZHIDAO',w*.14,h*.42,h*.13,'#0b2a55',w*.24);text(a,'✈',w*.35,h*.43,h*.2,'#ff7a1a',w*.1);text(a,'海南',w*.54,h*.42,h*.18,'#0b2a55',w*.24,'sans-serif')
    for(const [x,label,v] of [[.11,'РЕЙС','ZD 2027'],[.33,'МЕСТО','07A'],[.53,'ВЫХОД','9']]){text(a,label,w*x,h*.62,h*.075,'#6b7a94',w*.2,'Arial','700');text(a,v,w*x,h*.73,h*.12,'#0b2a55',w*.2)}
    a.strokeStyle='#8b97ad';a.lineWidth=3;a.setLineDash([8,8]);a.beginPath();a.moveTo(w*.72,h*.25);a.lineTo(w*.72,h);a.stroke();a.setLineDash([])
    text(a,'SYX',w*.86,h*.42,h*.18,'#e0431f',w*.24);text(a,'07A',w*.86,h*.6,h*.13,'#0b2a55',w*.22)
    a.fillStyle='#14233c';for(let x=w*.76;x<w*.96;x+=w*.011)a.fillRect(x,h*.73,w*(.003+(Math.round(x)%4)*.0018),h*.19)
    for(let x=w*.05;x<w*.66;x+=w*.008)a.fillRect(x,h*.84,w*(.002+(Math.round(x)%3)*.0015),h*.11)
   },card,240);if(flip)p.rotation.y=Math.PI}
   face(.034);face(-.034,true)
   const plane=group(.42,.68,.18);plane.rotation.set(.3,-.25,.28)
   const body=ball(0,0,0,.14,white,'gloss',plane);body.scale.set(2.7,.9,.9)
   prism([[-.12,0],[.16,0],[-.14,.52],[-.24,.52]],.03,0x1ba3ee,'paint',plane,0,0,0).rotation.x=Math.PI/2
   prism([[-.12,0],[.16,0],[-.14,-.52],[-.24,-.52]],.03,0x1ba3ee,'paint',plane,0,0,0).rotation.x=Math.PI/2
   prism([[-.36,0],[-.2,0],[-.38,.26],[-.46,.26]],.03,0xff7a1a,'paint',plane)
   ball(.28,.06,.04,.06,0x1b4f8f,'gloss',plane)
  }else if(code==='guanyin'){
   const porcelain=mat(0xfff8ea,'gloss')
   ring(0,.46,-.26,.46,.035,gold)
   for(let i=0;i<20;i++){const a=i*Math.PI/10,r=cyl(Math.cos(a)*.57,.46+Math.sin(a)*.57,-.26,.008,.14,gold,'metal',g,.03,8);r.rotation.z=a-Math.PI/2}
   const robe=[[.5,-.72],[.46,-.6],[.34,-.4],[.27,-.1],[.25,.12],[.2,.28],[.12,.36],[.08,.4]].map(v=>new T.Vector2(...v))
   add(new T.LatheGeometry(robe,40),porcelain,0,0,0)
   ball(0,.55,0,.19,porcelain).scale.set(.93,1.17,1)
   for(let i=-3;i<=3;i++){
    const x=i*.11
    pipe([[x*.34,.16,.21],[x*.66,-.23,.274-x*x*.55],[x,-.64,.45-x*x]],.019,porcelain)
   }
   pipe([[-.17,.26,.167],[0,.119,.27],[.17,.26,.167]],.012,gold,'metal')
   ball(0,.61,.185,.012,gold)
   const veil=add(new T.SphereGeometry(.25,32,16,0,Math.PI*2,0,Math.PI*.62),mat(ivory,'paint'),0,.6,-.05);veil.scale.set(1,1.1,1);veil.rotation.x=-.45
   prism([[-.14,0],[-.07,.19],[0,.08],[.07,.19],[.14,0]],.04,gold,'metal',g,0,.74,.08)
   ball(0,.82,.11,.045,0xff5d6c,'gloss')
   for(const s of [-1,1]){
    pipe([[s*.19,.24,.04],[s*.38,-.06,.14],[s*.24,-.16,.3],[s*.07,-.06,.34]],.085,porcelain)
    pipe([[s*.14,.3,.12],[s*.16,-.2,.3],[s*.28,-.68,.46]],.018,gold,'metal')
    pipe([[s*.035,.543,.184],[s*.073,.538,.173],[s*.109,.55,.147]],.005,0x83654e)
    pipe([[s*.038,.578,.182],[s*.071,.589,.172],[s*.109,.58,.146]],.004,0xae8863)
    pipe([[s*.13,.734,.107],[s*.196,.54,.058],[s*.179,.37,.11],[s*.27,.16,.19]],.03,porcelain)
   }
   pipe([[-.05,.49,.17],[0,.484,.182],[.05,.49,.17]],.005,0xb87267)
   const vase=[[0,0],[.09,.01],[.11,.09],[.05,.17],[.035,.22],[.06,.25]].map(v=>new T.Vector2(...v))
   add(new T.LatheGeometry(vase,24),mat(0x35c8b8,'gloss'),0,-.16,.38)
   pipe([[0,.08,.38],[.06,.26,.4],[.2,.3,.4],[.3,.2,.4]],.011,0x3f9b35)
   for(let i=0;i<6;i++){const l=ball(.08+i*.045,.28-(i>3?(i-3)*.04:0),.41,.04,0x5cc24a);l.scale.set(.5,1.3,.3);l.rotation.z=i*.5-.4}
   for(const [n,r,y,col,tilt] of [[10,.58,-.72,0xff8fb0,1.05],[8,.45,-.65,0xffc0d2,.7]])for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n,p=group(Math.sin(a)*r*.82,y,Math.cos(a)*r*.82);p.rotation.order='YXZ';p.rotation.set(tilt,a,0)
    const leaf=ball(0,.1,0,.19,col,'gloss',p);leaf.scale.set(.82,1.35,.28)
   }
   cyl(0,-.85,0,.64,.16,gold,'metal',g,.7,40)
   cyl(0,-.95,0,.74,.06,0x8a2b2b,'paint',g,.74,40)
  }else if(code==='coin'){
   const c=group(0,.2,0)
   const s=new T.Shape();s.absarc(0,0,.72,0,Math.PI*2,false)
   const hole=new T.Path();hole.moveTo(-.19,-.19);hole.lineTo(-.19,.19);hole.lineTo(.19,.19);hole.lineTo(.19,-.19);hole.closePath();s.holes.push(hole)
   add(new T.ExtrudeGeometry(s,{depth:.12,bevelSize:.025,bevelThickness:.025,bevelSegments:3,curveSegments:40}),mat(0xad681f,'metal'),0,0,-.06,c)
   for(const z of [-.1,.1]){
    for(let j=0;j<44;j++){
     const a=j*Math.PI/22
     const bead=add(new T.SphereGeometry(.017,7,5),mat(0xffdc82,'metal'),.622*Math.cos(a),.622*Math.sin(a),z,c)
     bead.scale.y=1.6;bead.rotation.z=a
    }
    ring(0,0,z,.7,.045,gold,'metal',c);ring(0,0,z,.56,.014,0xffe27a,'metal',c)
    for(const [dx,dy,w,h] of [[0,.215,.46,.05],[0,-.215,.46,.05],[.215,0,.05,.46],[-.215,0,.05,.46]])box(dx,dy,z,w,h,.04,gold,.012,'metal',c)
    ;['长','命','富','贵'].forEach((ch,i)=>{
     const [x,y]=[[0,.39],[0,-.39],[.39,0],[-.39,0]][i]
     const p=print(x,y,z*1.08,.26,.26,(a,w,h)=>{text(a,ch,w/2+2,h/2+2,h*.86,'#7a3d00',w,'serif');text(a,ch,w/2,h/2,h*.86,'#fff2a6',w,'serif')},c,300)
     if(z<0)p.rotation.y=Math.PI
    })
   }
   const red=0xd82334
   ring(0,-.53,0,.05,.018,red,'gloss',g)
   pipe([[0,-.54,.02],[.02,-.62,.08],[0,-.68,.08]],.035,red,'gloss')
   add(new T.TorusKnotGeometry(.085,.033,48,8,2,3),mat(red,'gloss'),0,-.68,.08)
   ball(0,-.83,.08,.085,gold,'metal')
   for(let i=0;i<26;i++){const a=i*2.4,r=.02+.07*((i%7)/7),t=cyl(Math.cos(a)*r,-1.04,.08+Math.sin(a)*r,.011,.36,red,null,g,.016,5);t.rotation.z=Math.cos(a)*r*1.3}
  }else if(code==='sand'){
   const profile=[[.01,-.82],[.5,-.82],[.6,-.7],[.6,.18],[.52,.34],[.26,.48],[.24,.68]].map(v=>new T.Vector2(...v))
   const sandbag=(y,h,col)=>cyl(0,y,0,.555,h,col,null,g,.555,40)
   sandbag(-.64,.3,0xd9974a);sandbag(-.39,.2,0xf6c469);sandbag(-.19,.2,0xffe29a)
   const dune=ball(0,-.1,0,.55,0xffe29a);dune.scale.set(1,.2,1)
   for(let i=0;i<14;i++)ball(Math.sin(i*2.3)*.4,-.03+Math.cos(i)*.03,Math.cos(i*2.3)*.4,.028,i%3?0xfff0c0:0xff8d6a)
   const glass=add(new T.LatheGeometry(profile,40),mat(0xbdf3ff,'glass'),0,0,0);glass.material.side=T.DoubleSide;glass.renderOrder=2
   ring(0,.68,0,.25,.035,0xbdeeff,'gloss').rotation.x=Math.PI/2
   cyl(0,.79,0,.23,.24,0xc08950,null,g,.2)
   for(const y of [.55,.6]){const t=ring(0,y,0,.255,.022,0xa87a44,null);t.rotation.x=Math.PI/2}
   print(0,-.32,.62,.7,.36,(a,w,h)=>{a.fillStyle='#fff3d2';k.rr(a,0,0,w,h,h*.18);a.fill();a.strokeStyle='#c9873a';a.lineWidth=5;k.rr(a,5,5,w-10,h-10,h*.14);a.stroke();text(a,'三亚',w/2,h*.4,h*.46,'#a8501c',w*.8,'serif');text(a,'SANYA BEACH',w/2,h*.76,h*.17,'#0f6f8f',w*.86)})
   const sf=prism(star(5,.3,.13),.1,0xff6f4f,'paint',g,.55,-.74,.45);sf.rotation.z=.3;sf.rotation.x=-.15
   ball(.55,-.74,.53,.05,0xffd0b0,'gloss')
   const shell=group(-.6,-.78,.4)
   for(let i=-3;i<=3;i++){const s=ball(Math.sin(i*.33)*.14,Math.cos(i*.33)*.11,0,.13,i%2?0xffd9e2:0xfff2e6,'gloss',shell);s.scale.set(.4,1,.4);s.rotation.z=-i*.33}
  }else if(code==='dragon'){
   const jade=mat(0x14b98a,'gloss'),light=mat(0x9ff0cf,'gloss')
   const spine=[[.92,-.3,-.2],[.5,-.66,.12],[-.2,-.68,.2],[-.72,-.3,.05],[-.6,.12,-.22],[-.1,.14,-.3],[.34,-.08,-.02],[.42,.24,.14],[.16,.5,.14]]
   taper(spine,u=>.035+.15*Math.min(1,u*1.7),jade)
   taper(spine.map(p=>[p[0],p[1]-.05,p[2]+.085]),u=>.02+.075*Math.min(1,u*1.7),light)
   const path=new T.CatmullRomCurve3(spine.map(p=>new T.Vector3(...p)))
   for(let i=2;i<22;i++){const u=i/23,p=path.getPointAt(u),t=path.getTangentAt(u),up=new T.Vector3(-t.y,t.x,0).normalize();if(up.y<0)up.negate()
    const r=.035+.15*Math.min(1,u*1.7),f=add(new T.ConeGeometry(.055,.16,6),mat(gold,'metal'),p.x+up.x*r,p.y+up.y*r,p.z)
    f.rotation.z=Math.atan2(-up.x,up.y)}
   const head=group(.14,.62,.2);head.rotation.y=-.25
   ball(0,0,0,.25,jade,null,head).scale.set(1.05,1,.95)
   ball(.24,-.06,.02,.17,jade,null,head).scale.set(1.25,.8,.9)
   ball(.19,-.17,.02,.13,light,null,head).scale.set(1.3,.5,.85)
   for(const s of [-1,1]){
    ball(.09,.09,.19*s,.085,white,'gloss',head);ball(.125,.1,.25*s,.047,0x10202a,'gloss',head);ball(.14,.125,.285*s,.016,0xffffff,'basic',head)
    ball(.42,0,.09*s,.035,0x0a7a5c,null,head)
    taper([[-.04,.18,.11*s],[-.18,.42,.18*s],[-.36,.5,.2*s]],u=>.05*(1-u*.75),gold,'metal',head)
    taper([[-.2,.4,.18*s],[-.16,.56,.2*s]],u=>.03*(1-u*.7),gold,'metal',head)
    pipe([[.38,-.05,.12*s],[.6,.06,.26*s],[.72,-.08,.34*s],[.66,-.2,.38*s]],.016,gold,'metal',head)
    ball(-.15,.02,.22*s,.1,light,null,head).scale.set(1.2,.6,.4)
   }
   for(const [x,y,z] of [[-.5,-.5,.3],[.34,-.62,.34]]){ball(x,y,z,.12,jade);for(let i=-1;i<=1;i++)ball(x+i*.08,y-.11,z+.06,.035,ivory,'gloss')}
   ball(.62,.12,.34,.14,mat(0xfff1a8,'gloss'))
   ring(.62,.12,.34,.18,.012,gold)
   for(const [x,y,r] of [[-.62,-.86,.22],[-.3,-.9,.28],[.1,-.88,.24],[.44,-.9,.28],[.75,-.84,.19],[-.05,-.96,.2]])ball(x,y,.06,r,0xf4fbff,'gloss').scale.y=.62
  }else if(code==='pearl'){
   const fan=(lift)=>{
    const nu=108,nv=24,pos=[],col=[],idx=[],rose=linear(0xff86ab),cream=linear(0xfff0e6)
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
     const u=(i/nu-.5)*2.5,v=j/nv,edge=1+.055*Math.abs(Math.cos(u*9)),r=v*.86*edge
     pos.push(Math.sin(u)*r,Math.cos(u)*r,lift*(v*v*.39+Math.cos(u*18)*.047*v))
     const c=cream.clone().lerp(rose,v*.9*(.75+.25*Math.cos(u*18)));if(v>.92)c.lerp(cream,(v-.92)*11)
     if(v<.6)c.lerp(linear(0xb194ed),(.6-v)*.8)
     col.push(c.r,c.g,c.b)
    }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;idx.push(a,b,a+1,b,b+1,a+1)}
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
    geo.setIndex(idx);geo.computeVertexNormals()
    return new T.Mesh(geo,new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.24,clearcoat:1,envMapIntensity:.9}))
   }
   const back=fan(1);back.position.set(0,-.46,-.22);back.rotation.x=-.12;g.add(back)
   const base=fan(1);base.position.set(0,-.5,-.2);base.rotation.x=Math.PI/2.12;base.scale.set(1,1,.8);g.add(base)
   cyl(0,-.48,-.18,.09,.34,0xf2a6bb,'gloss').rotation.z=Math.PI/2
   const pearl=new T.MeshPhysicalMaterial({color:linear(0xfff2ee),metalness:.18,roughness:.08,clearcoat:1,envMapIntensity:1.5})
   add(new T.SphereGeometry(.31,32,24),pearl,0,-.2,.24)
   for(const s of [-1,1])for(let i=1;i<5;i++){
    const a=s*i*.235
    ball(Math.sin(a)*.71,-.46+Math.cos(a)*.71,.005,.023,0xffedd0,'gloss')
   }
   for(const [x,y,r] of [[-.12,-.05,.11],[.55,.45,.14],[-.62,.3,.09]])prism(star(4,r,r*.22),.02,0xffffff,'basic',g,x,y,.55)
  }else if(code==='classic'){
   jewel(f=>{
    box(0,0,0,.74,.56,.1,0xc9ced6,.04,'metal',f)
    print(0,0,.058,.68,.5,(a,w,h)=>{a.fillStyle='#d4d0c8';a.fillRect(0,0,w,h);const q=a.createLinearGradient(0,0,w,0);q.addColorStop(0,'#0a246a');q.addColorStop(1,'#3a7bd5');a.fillStyle=q;a.fillRect(5,5,w-10,h*.2);a.fillStyle='#d4d0c8';for(let i=0;i<3;i++)a.fillRect(w-14-i*16,9,12,h*.13);a.fillStyle='#fff';a.fillRect(10,h*.32,w-20,h*.56);text(a,'▦ OK',w/2,h*.62,h*.2,'#0a246a',w*.8)},f)
    prism([[0,0],[0,-.36],[.09,-.28],[.15,-.42],[.22,-.39],[.16,-.25],[.27,-.25]],.04,white,'gloss',f,.16,-.05,.14)
   })
  }else if(code==='aqua'){
   jewel(f=>{
    for(const [x,y,r,z] of [[-.14,.02,.3,0],[.28,.22,.17,.08],[.25,-.18,.21,.02],[-.34,.34,.09,.1]]){
     ball(x,y,z,r,mat(0x66dcff,'glass'),null,f).material.opacity=.5
     ball(x,y,z,r*.62,0x2fc4ff,'gloss',f)
     ball(x-r*.36,y+r*.4,z+r*.84,r*.17,0xffffff,'basic',f).scale.set(1,.6,.3)
    }
   })
  }else if(code==='sakura'){
   jewel(f=>{
    const bloom=(x,y,s,z)=>{const b=group(x,y,z,f);b.scale.setScalar(s)
     for(let i=0;i<5;i++){const a=i*Math.PI*.4,p=ball(Math.cos(a)*.17,Math.sin(a)*.17,0,.17,0xff9cc4,'gloss',b);p.scale.set(1,.78,.28);p.rotation.z=a}
     ball(0,0,.06,.08,0xffd23a,'gloss',b);for(let i=0;i<5;i++){const a=i*Math.PI*.4+.6;ball(Math.cos(a)*.11,Math.sin(a)*.11,.09,.018,0xd13a72,null,b)}}
    pipe([[-.5,-.42,0],[-.1,-.14,.02],[.14,.14,.02],[.46,.3,0]],.04,0x7a4a35,null,f)
    bloom(-.12,.02,1.15,.08);bloom(.34,.32,.72,.08);bloom(-.4,-.3,.6,.08)
   })
  }else if(code==='spark'){
   jewel(f=>{
    const bolt=[[.08,.56],[-.3,-.02],[-.04,-.02],[-.16,-.54],[.32,.12],[.05,.12],[.26,.56]]
    prism(bolt,.14,0xffd21f,'gloss',f)
    prism(bolt.map(p=>[p[0]*1.18,p[1]*1.12]),.04,0x35e6ff,'basic',f,0,0,-.1)
    for(const [x,y,r] of [[-.42,.3,.1],[.44,-.22,.13],[.4,.42,.07]])prism(star(4,r,r*.25),.03,0xffffff,'basic',f,x,y,.06)
   })
  }else if(code==='reef'){
   jewel(f=>{
    const fish=(x,y,s,col)=>{const n=group(x,y,.02,f);n.scale.setScalar(s)
     ball(0,0,0,.27,col,'gloss',n).scale.set(1.3,.85,.55)
     for(const dx of [-.06,.12]){const stripe=ring(dx,0,0,.215,.028,white,'gloss',n);stripe.rotation.y=Math.PI/2;stripe.scale.set(.56,1.04,1)}
     prism([[.28,0],[.56,.22],[.5,0],[.56,-.22]],.06,col,'gloss',n)
     ball(-.2,.06,.13,.055,white,'gloss',n);ball(-.215,.06,.175,.028,0x10202a,'gloss',n)}
    fish(-.1,.13,1,0xff8a1c);fish(.18,-.3,.66,0xff5d9c)
    for(const [x,y,r] of [[-.42,.4,.07],[-.3,.52,.04],[.36,.36,.05]])ball(x,y,.05,r,mat(0xd8fbff,'glass'),null,f).material.opacity=.7
   })
  }else if(code==='crt'){
   jewel(f=>{
    box(0,.06,-.02,.82,.64,.28,0xe4dcc4,.09,'paint',f)
    print(0,.07,.13,.64,.46,(a,w,h)=>{fill(a,w,h,'#0d3b28','#04160e');text(a,'>_ ZHIDAO',w*.5,h*.32,h*.2,'#7dffad',w*.9,'monospace');text(a,'ГОТОВ',w*.5,h*.62,h*.2,'#7dffad',w*.9,'monospace');a.fillStyle='#0005';for(let y=0;y<h;y+=4)a.fillRect(0,y,w,2)},f)
    cyl(0,-.33,0,.1,.12,0xcfc6ac,null,f);box(0,-.41,.02,.52,.07,.3,0xe4dcc4,.02,'paint',f)
    ball(.3,-.21,.14,.022,0x55ff77,'basic',f)
   })
  }else if(code==='boot'){
   jewel(f=>{
    cyl(0,0,-.03,.42,.12,0x2a3f8f,'paint',f,.42,40).rotation.x=Math.PI/2
    ring(0,0,.05,.4,.04,0xdfe8ff,'metal',f);ring(0,0,.06,.3,.022,0x43e0ff,'basic',f)
    prism([[-.12,.19],[.22,0],[-.12,-.19]],.1,white,'gloss',f,0,0,.09)
   })
  }else if(code==='vaccine'){
   prism([[-.82,.5],[0,.82],[.82,.5],[.68,-.34],[0,-.92],[-.68,-.34]],.1,0x2fc48a,'paint',g,0,.02,-.34)
   prism([[-.68,.42],[0,.68],[.68,.42],[.56,-.28],[0,-.76],[-.56,-.28]],.04,0xbff5de,'gloss',g,0,.02,-.25)
   const body=[[0,-.74],[.38,-.74],[.43,-.66],[.43,.22],[.36,.34],[.22,.4],[.22,.5]].map(v=>new T.Vector2(...v))
   add(new T.LatheGeometry(body,36),mat(0xf2fbff,'gloss'),0,0,0)
   cyl(0,.57,0,.25,.16,0xc9d6e4,'metal');cyl(0,.71,0,.29,.14,0xe8323f,'gloss')
   for(let i=0;i<22;i++){const a=i*Math.PI/11;box(Math.sin(a)*.29,.71,Math.cos(a)*.29,.022,.12,.022,0xb91f2c,.006).rotation.y=a}
   const label=add(new T.CylinderGeometry(.438,.438,.6,36,1,true,-1.25,2.5),new T.MeshBasicMaterial({map:k.paint(360,216,(a,w,h)=>{
    a.fillStyle='#fff';a.fillRect(0,0,w,h);a.fillStyle='#1596d8';a.fillRect(0,0,w,h*.12);a.fillRect(0,h*.88,w,h*.12)
    a.fillStyle='#e8323f';a.fillRect(w*.45,h*.18,w*.1,h*.42);a.fillRect(w*.37,h*.32,w*.26,h*.14)
    text(a,'疫苗',w/2,h*.75,h*.2,'#0b2a55',w*.4,'sans-serif')
   })}),0,-.2,0)
   ball(-.29,.12,.33,.05,0xffffff,'basic').scale.set(.6,2.2,.3)
  }else if(code==='wrap'){
   const paper=new T.MeshStandardMaterial({roughness:.4,envMapIntensity:.6,map:k.paint(128,128,(a,w,h)=>{a.fillStyle='#22b6ee';a.fillRect(0,0,w,h);a.fillStyle='#ffffffd0';for(const [x,y] of [[24,24],[88,24],[56,64],[24,104],[88,104]]){a.beginPath();a.arc(x,y,11,0,7);a.fill()}})})
   add(new T.BoxGeometry(1.2,.95,.9),paper,0,-.33,0)
   add(new T.BoxGeometry(1.34,.28,1.02),paper,0,.27,0)
   const red=mat(0xff3f6e,'gloss')
   box(0,-.33,.456,.24,.95,.02,red,.008);box(0,.27,.518,.24,.29,.02,red,.008);box(0,.415,0,.24,.02,1.03,red,.008)
   box(.608,-.33,0,.02,.95,.22,red,.008);box(.678,.27,0,.02,.29,.22,red,.008)
   for(const s of [-1,1]){
    const loop=ring(s*.25,.6,.05,.2,.075,red,'gloss');loop.scale.set(1.15,.72,.7);loop.rotation.z=s*.55
    const tail=pipe([[s*.05,.47,.2],[s*.3,.45,.45],[s*.52,.34,.56]],.05,red);tail.scale.y=1
   }
   ball(0,.52,.08,.13,red)
   const tag=group(.45,-.02,.55);tag.rotation.z=-.3
   print(0,0,0,.34,.22,(a,w,h)=>{a.fillStyle='#fff3c4';k.rr(a,0,0,w,h,h*.2);a.fill();text(a,'礼',w/2,h*.54,h*.72,'#d8232f',w,'serif')},tag)
  }else if(code==='firework'){
   const r=group(-.08,-.08,0);r.rotation.z=-.34
   const wrapper=new T.MeshStandardMaterial({roughness:.35,map:k.paint(256,128,(a,w,h)=>{a.fillStyle='#e62738';a.fillRect(0,0,w,h);a.fillStyle='#ffd23a';for(let x=-h;x<w;x+=52){a.beginPath();a.moveTo(x,h);a.lineTo(x+22,h);a.lineTo(x+22+h,0);a.lineTo(x+h,0);a.fill()}a.fillStyle='#fff6e2';a.fillRect(0,h*.34,w,h*.34);for(const x of [w*.12,w*.62])text(a,'花火',x,h*.52,h*.28,'#b3121f',w*.3,'serif')})})
   add(new T.CylinderGeometry(.27,.27,1,32),wrapper,0,0,0,r)
   add(new T.ConeGeometry(.34,.46,32),mat(0x2b6ae0,'gloss'),0,.73,0,r)
   ball(0,.98,0,.06,gold,'metal',r)
   for(const y of [-.5,.5])ring(0,y,0,.275,.035,gold,'metal',r).rotation.x=Math.PI/2
   for(const a of [0,2.09,4.19]){const f=group(0,-.34,0,r);f.rotation.y=a;prism([[.25,.14],[.56,-.28],[.25,-.18]],.05,0x2b6ae0,'paint',f)}
   cyl(0,-.85,-.1,.035,.8,0x9a6a3a,null,r)
   pipe([[0,-.52,.05],[.1,-.68,.1],[.3,-.66,.12]],.02,0x6b4a2a,null,r)
   prism(star(8,.13,.05),.03,0xffe14a,'basic',r,.33,-.66,.14)
   for(const [x,y,col] of [[.6,.66,0xffd23a],[-.66,.42,0xff5fa8],[.66,-.1,0x43e0ff]])for(let i=0;i<10;i++){
    const a=i*Math.PI/5,s=cyl(x+Math.cos(a)*.17,y+Math.sin(a)*.17,.1,.006,.13,col,'basic',g,.022,6);s.rotation.z=a-Math.PI/2
    ball(x+Math.cos(a)*.27,y+Math.sin(a)*.27,.1,.022,col,'basic')
   }
  }else if(code==='post'){
   const card=group(.04,.34,-.08);card.rotation.z=.08
   box(0,0,0,1.3,.9,.04,white,.04,'paint',card)
   print(0,0,.024,1.22,.82,(a,w,h)=>{fill(a,w,h,'#7fd6ff','#fff0c0');a.fillStyle='#ffb02a';a.beginPath();a.arc(w*.74,h*.22,h*.13,0,7);a.fill();text(a,'🌴',w*.2,h*.26,h*.3,'#1c7a3a',w*.3);text(a,'好运！',w*.46,h*.22,h*.18,'#c0392b',w*.46,'serif')},card)
   box(0,-.26,.06,1.56,1.02,.1,0xfff1cf,.05,'paint')
   print(0,-.26,.115,1.5,.96,(a,w,h)=>{
    a.fillStyle='#fff1cf';a.fillRect(0,0,w,h);a.fillStyle='#f3dca5';a.beginPath();a.moveTo(0,h);a.lineTo(w/2,h*.45);a.lineTo(w,h);a.fill()
    a.strokeStyle='#d9a04a';a.lineWidth=4;a.beginPath();a.moveTo(0,0);a.lineTo(w/2,h*.55);a.lineTo(w,0);a.stroke()
    for(let x=0;x<w;x+=34){a.fillStyle=x%68?'#e8323f':'#1d86d8';a.fillRect(x,h*.95,20,h*.05)}
    a.fillStyle='#1d86d8';a.fillRect(w*.8,h*.62,w*.14,h*.22);text(a,'椰',w*.87,h*.73,h*.14,'#fff',w*.12,'serif')
    text(a,'给你 · ДЛЯ ТЕБЯ',w*.3,h*.8,h*.1,'#8a5a1e',w*.46)
   })
   cyl(0,-.3,.16,.2,.08,0xd8232f,'gloss',g,.22,32).rotation.x=Math.PI/2
   ring(0,-.3,.2,.14,.015,0xff7a84,'gloss')
   prism([[0,-.09],[.1,.01],[.07,.08],[0,.04],[-.07,.08],[-.1,.01]],.03,0xffd9de,'gloss',g,0,-.3,.22)
  }else if(code==='paint'){
   cyl(-.14,-.3,0,.56,.94,0xdbe4ef,'metal',g,.56,40)
   for(const y of [-.74,.14])ring(-.14,y,0,.565,.03,0x96a5b8).rotation.x=Math.PI/2
   cyl(-.14,.18,0,.51,.03,0xff4fa0,'gloss',g,.51,40)
   for(const [x,l] of [[-.5,.36],[-.2,.52],[.1,.26]]){const z=Math.sqrt(Math.max(0,.57*.57-(x+.14)*(x+.14)))
    taper([[x,.19,z-.02],[x,.19-l*.5,z+.005],[x,.19-l,z]],u=>.075*(.75+.25*Math.sin(u*2.6)),0xff4fa0,'gloss')
    ball(x,.19-l,z,.07,0xff4fa0,'gloss')}
   const arc=ring(-.14,.14,0,.57,.02,0x6b788c,'metal',g,Math.PI);arc.rotation.x=-.5
   print(-.14,-.36,.572,.7,.42,(a,w,h)=>{a.fillStyle='#fff';k.rr(a,0,0,w,h,h*.14);a.fill();['#ff4fa0','#7fdc33','#ffc21c'].forEach((q,i)=>{a.fillStyle=q;a.beginPath();a.arc(w*(.22+i*.28),h*.36,h*.2,0,7);a.fill()});text(a,'彩漆 · КРАСКА',w/2,h*.78,h*.2,'#0b2a55',w*.9)})
   const brush=group(.56,.06,.34);brush.rotation.z=-.42
   cyl(0,.34,0,.065,.74,0xd99b52,'gloss',brush,.085);ball(0,.71,0,.075,0xd99b52,'gloss',brush)
   box(0,-.12,0,.3,.2,.12,0xc3cedc,.02,'metal',brush)
   box(0,-.36,0,.29,.3,.1,0x4a3424,.05,null,brush);box(0,-.48,.005,.3,.12,.11,0x2fc4ff,.05,'gloss',brush)
  }else if(code==='melt'){
   const green=mat(0x25b866,'paint')
   cyl(0,-.22,0,.6,1.14,green,null,g,.47,40)
   cyl(0,.38,0,.66,.13,0x17854a,'paint',g,.66,40);cyl(0,.45,0,.5,.02,0x0c3f24,null,g,.5,40)
   const lid=group(-.2,.72,-.1);lid.rotation.set(-.5,0,.32)
   cyl(0,0,0,.6,.09,0x17854a,'paint',lid,.64,40);box(0,.09,0,.3,.1,.16,0x17854a,.03,'paint',lid)
   for(const [x,a] of [[-.25,0],[0,.02],[.25,0]])box(x,-.26,.555+a,.07,.74,.04,0x1f9c57,.02)
   print(0,-.24,.62,.62,.62,(a,w,h)=>{a.fillStyle='#eaffef';a.beginPath();a.arc(w/2,h/2,w*.48,0,7);a.fill();text(a,'♻',w/2,h*.53,h*.72,'#14904c',w)})
   const disc=print(.3,.66,.06,.62,.62,rainbow);disc.rotation.z=.4;disc.material.side=T.DoubleSide
   prism(star(4,.14,.04),.03,0xfff07a,'basic',g,.66,.5,.3)
  }else if(code==='broken'){
   const f=group();f.rotation.z=-.08
   floppy(f,'ZERO OS',(a,w,h)=>{
    text(a,'ОШИБКА',w/2,h*.45,h*.2,'#2a0712',w*.9,'monospace')
    text(a,'故障 0x00',w/2,h*.68,h*.14,'#9a1830',w*.9,'monospace')
    a.strokeStyle='#14030a';a.lineWidth=4;a.beginPath();a.moveTo(w*.72,h*.2);a.lineTo(w*.56,h*.5);a.lineTo(w*.66,h*.62);a.lineTo(w*.5,h);a.moveTo(w*.56,h*.5);a.lineTo(w*.34,h*.6);a.stroke()
    for(const [x,y,bw,c] of [[.04,.3,.2,'#ff2f45'],[.7,.82,.26,'#23d6e8'],[.1,.86,.3,'#ff2f45']]){a.fillStyle=c;a.fillRect(w*x,h*y,w*bw,h*.05)}
   })
   prism([[-.3,-.26],[.3,-.26],[0,.28]],.08,0xffd23a,'gloss',f,.5,-.55,.2)
   print(.5,-.57,.27,.26,.26,(a,w,h)=>text(a,'!',w/2,h*.56,h*.86,'#2a0712',w),f)
  }else if(code==='redboot'){
   const f=group(-.18,.1,-.2);f.rotation.z=.16
   floppy(f,'BOOT ZERO',(a,w,h)=>{text(a,'▶▶▶',w/2,h*.48,h*.22,'#c01f36',w*.8,'monospace');text(a,'重启 · ЗАПУСК',w/2,h*.76,h*.16,'#2a0712',w*.92,'monospace')})
   const b=group(.34,-.34,.2)
   cyl(0,0,0,.52,.16,0x17141f,'paint',b,.52,40).rotation.x=Math.PI/2
   ring(0,0,.09,.47,.045,0x9aa3b5,'metal',b)
   cyl(0,0,.13,.37,.12,0xe8233c,'gloss',b,.4,40).rotation.x=Math.PI/2
   ring(0,-.01,.205,.17,.035,white,'basic',b,Math.PI*1.6).rotation.z=Math.PI*.7
   box(0,.13,.215,.07,.2,.02,white,.02,'basic',b)
  }else if(code==='redbot'){
   const red=mat(0xe2293f,'paint'),steel=mat(0x8f9bb0,'metal')
   box(0,.26,0,1.08,.82,.66,red,.26)
   print(0,.26,.336,.84,.56,(a,w,h)=>{a.fillStyle='#16060c';k.rr(a,0,0,w,h,h*.24);a.fill();for(const x of [.3,.7]){a.fillStyle='#ffb0b8';a.beginPath();a.ellipse(w*x,h*.44,w*.09,h*.17,0,0,7);a.fill();a.fillStyle='#fff';a.beginPath();a.arc(w*x+w*.025,h*.38,w*.025,0,7);a.fill()}a.strokeStyle='#ff6473';a.lineWidth=h*.06;a.lineCap='round';a.beginPath();a.arc(w*.5,h*.6,w*.12,.3,2.85);a.stroke()})
   for(const s of [-1,1]){
    cyl(s*.58,.26,0,.17,.1,steel,null,g,.17,24).rotation.z=Math.PI/2
    taper([[s*.36,-.34,0],[s*.6,-.46,.08],[s*.64,-.66,.2]],()=>.075,steel)
    ball(s*.64,-.68,.22,.12,red)
    box(s*.24,-.84,.06,.28,.18,.36,red,.07)
   }
   cyl(0,.76,0,.022,.2,steel);ball(0,.9,0,.09,0xffd23a,'gloss')
   box(0,-.44,0,.7,.54,.46,red,.18)
   print(0,-.43,.236,.34,.34,(a,w,h)=>{a.fillStyle='#fff';a.beginPath();a.arc(w/2,h/2,w*.46,0,7);a.fill();text(a,'知',w/2,h*.54,h*.58,'#c01f36',w*.8,'serif')})
  }else if(code==='retro'){
   box(0,.16,-.06,1.42,1.08,.6,0xd8ceb0,.14,'paint')
   box(0,.18,.25,1.22,.88,.06,0x8a826c,.08,'paint')
   print(0,.18,.29,1.1,.76,(a,w,h)=>{
    fill(a,w,h,'#0c3222','#03120b');a.textAlign='left'
    ;['ZHIDAO OS 0.9','> 归档 ARCHIVE','> LOAD ZERO','> _'].forEach((s,i)=>text(a,s,w*.07,h*(.18+i*.2),h*.115,'#8dffb0',w*.88,'monospace'))
    a.fillStyle='#0006';for(let y=0;y<h;y+=5)a.fillRect(0,y,w,2)
   })
   cyl(0,-.44,-.05,.2,.16,0xbdb296,null,g,.3)
   const board=group(0,-.72,.36);board.rotation.x=.34
   box(0,0,0,1.5,.3,.14,0xd8ceb0,.06,'paint',board)
   for(let r=0;r<2;r++)for(let i=0;i<10;i++)box(-.6+i*.134+r*.03,.06-r*.12,.08,.1,.09,.04,i===9?0xe8323f:0x5b5546,.016,null,board)
   ball(.56,-.24,.26,.035,0x55ff77,'basic')
  }else if(code==='glitch'){
   box(0,0,0,1.42,1.2,.14,mat(0x161222,'paint'),.1)
   const tag=(dx,dy,col,z)=>{const p=print(dx,dy,z,1.3,.6,(a,w,h)=>{a.strokeStyle=col;a.lineWidth=7;k.rr(a,8,8,w-16,h-16,h*.2);a.stroke();text(a,'ИМЯ_??',w/2,h*.52,h*.4,col,w*.86,'monospace')});p.material.blending=T.AdditiveBlending;p.material.depthWrite=false}
   tag(-.06,.14,'#ff2763',.085);tag(.06,.08,'#1ff6ff',.09);tag(0,.11,'#ffffff',.095)
   for(const [x,y,w,col,z] of [[-.66,.48,.54,0xff2763,.16],[.58,.34,.66,0x1ff6ff,.2],[-.5,-.24,.4,0x1ff6ff,.12],[.5,-.42,.62,0xff2763,.18],[.08,-.62,.3,0xffd23a,.14],[-.2,.72,.24,0xffd23a,.1]])box(x,y,z,w,.09,.08,col,.015,'basic')
   print(0,-.36,.09,1.1,.3,(a,w,h)=>text(a,'干扰 · GLITCH',w/2,h*.52,h*.5,'#b9a8d8',w*.94,'monospace'))
  }else if(code==='album'){
   for(const [x,y,r,hue] of [[-.38,.6,.22,'#ffb36a'],[.34,.66,-.16,'#6ac9ff']]){
    const p=group(x,y,-.14);p.rotation.z=r
    box(0,0,0,.66,.76,.03,white,.02,'paint',p)
    print(0,.06,.018,.56,.52,(a,w,h)=>{fill(a,w,h,hue,'#fff0c8');a.fillStyle='#173a63';a.beginPath();a.arc(w/2,h*.45,w*.18,0,7);a.fill();a.beginPath();a.arc(w/2,h*1.02,w*.34,Math.PI,0);a.fill()},p)
   }
   box(.04,-.14,-.06,1.34,1.42,.2,0xf4ead6,.05,'paint')
   box(0,-.14,.08,1.36,1.46,.09,mat(0x8c1d33,'paint'),.07)
   box(-.6,-.14,.13,.14,1.46,.03,0x5e0f20,.01)
   for(const [x,y,a] of [[.55,.47,0],[.55,-.75,-Math.PI/2]]){const c=group(x,y,.135);c.rotation.z=a;prism([[.12,.12],[-.14,.12],[.12,-.14]],.02,gold,'metal',c)}
   print(.06,-.14,.132,.86,.66,(a,w,h)=>{a.strokeStyle='#ffd87a';a.lineWidth=6;k.rr(a,6,6,w-12,h-12,h*.1);a.stroke();text(a,'ФОТОАРХИВ',w/2,h*.28,h*.17,'#ffd87a',w*.86);text(a,'ZERO',w/2,h*.55,h*.28,'#fff0c4',w*.8,'serif');text(a,'相册',w/2,h*.81,h*.17,'#ffd87a',w*.8,'serif')})
  }else if(code==='ring'){
   const red=mat(0xff2f48,'gloss'),dark=mat(0x26202f,'metal')
   for(const [start,arc,dx,dy] of [[.62,2.5,-.05,.05],[3.55,2.95,.05,-.05]]){
    const part=ring(dx,dy,0,.68,.13,dark,'metal',g,arc);part.rotation.z=start
    const glow=ring(dx,dy,.11,.68,.035,0xff3a52,'basic',g,arc);glow.rotation.z=start
   }
   for(const [x,y,s,r] of [[.56,.58,.17,.4],[.76,.3,.1,1.9],[.42,.82,.09,2.8],[-.8,-.34,.12,.9],[-.6,-.72,.08,2.2]]){const sh=prism([[0,s],[s*.8,-s*.5],[-s*.6,-s*.7]],.09,red,null,g,x,y,.1);sh.rotation.z=r}
   print(0,0,.02,.8,.8,(a,w,h)=>{text(a,'Ø',w/2+3,h*.52,h*.72,'#1ff6ff',w);text(a,'Ø',w/2-3,h*.52,h*.72,'#ff2f48',w);text(a,'Ø',w/2,h*.52,h*.72,'#fff',w)})
  }else{
   // Банки и коробки «Автомата дня» на уличной витрине.
   const n=Number(code.slice(1))||0,han=['阳','终','金','湾','龙','时'][n%6]
   const face=(a,w,h,col)=>{a.fillStyle='#fff';a.beginPath();a.arc(w/2,h/2,w*.46,0,7);a.fill();text(a,han,w/2,h*.52,w*.6,col,w,'serif')}
   if(n<2){
    const tint=n?0x009acf:0xd4236d
    ball(0,0,0,.764,tint,'paint')
    ring(0,-.06,0,.756,.036,0xe9f4ff,'metal').rotation.x=Math.PI/2
    cyl(0,-.71,0,.44,.12,0x15283e,'metal')
    print(0,.041,.767,.79,.79,(a,w,h)=>face(a,w,h,n?'#08569b':'#951046'))
   }else if(n===2||n===4){
    const col=['#6b2f86','#1f5a8c','#1f6b7a'][n%3]
    box(0,0,0,1.18,1.6,.6,[0x6b2f86,0x1f5a8c,0x1f6b7a][(n>>1)%3],.08,'paint')
    print(0,0,.305,1.04,1.44,(a,w,h)=>{fill(a,w,h,['#9a52c0','#2f86c8','#2a98a8'][(n>>1)%3],col);text(a,'知道商店',w/2,h*.12,h*.085,'#ffe9a8',w*.9,'serif');a.save();a.translate(0,h*.2);face(a,w,h*.6,col);a.restore();text(a,'海南限定',w/2,h*.9,h*.085,'#fff',w*.9,'serif')})
   }else{
    const col=[0xe8902a,0,0xb3261c,0xc02823,0,0xe86a1f][n%6]
    cyl(0,0,0,.56,1.52,0xdfe8f2,'metal',g,.56,36);cyl(0,-.04,0,.572,1.14,col,'paint',g,.572,36)
    for(const y of [-.76,.76])ring(0,y,0,.54,.035,0xc4d0de).rotation.x=Math.PI/2
    cyl(0,.77,0,.405,.02,0xa2b0be,'metal')
    ring(0,.79,.095,.139,.034,0xdce7ef).rotation.x=Math.PI/2
    const label=paintLabel()
    function paintLabel(){
     return k.paint(512,208,(a,w,h)=>{
      fill(a,w,h,'#'+col.toString(16).padStart(6,'0'),'#201641')
      a.fillStyle='#ffffff44'
      for(let i=0;i<14;i++)a.fillRect(i*40,0,2,h)
      a.strokeStyle='#fff3bb';a.lineWidth=6
      for(const y of [9,h-9]){a.beginPath();a.moveTo(0,y);a.lineTo(w,y);a.stroke()}
      text(a,'海南限定',w*.75,h*.45,28,'#fff',135)
      text(a,'ZHIDAO  •  330 ml',w*.75,h*.63,15,'#fff',135)
     })
    }
    add(new T.CylinderGeometry(.576,.576,1.13,32,1,true),new T.MeshStandardMaterial({map:label,metalness:.33,roughness:.25}),0,-.04,0)
    print(0,0,.585,.72,.72,(a,w,h)=>face(a,w,h,'#a8131c'))
   }
  }
  // Подставка под сувениром: её цвет меняет перекраска.
  if(opts.stand){
   const col=TINT[opts.tint]||0x2a8fc4
   const goods=new T.Group()
   for(const child of [...g.children])goods.add(child)
   const bounds=new T.Box3().setFromObject(goods)
   const scale=Math.min(.93,1.79/(bounds.max.y-bounds.min.y))
   goods.scale.setScalar(scale)
   goods.position.y=-.726-bounds.min.y*scale
   g.add(goods)
   cyl(0,-.78,0,.58,.09,col,'paint',g,.65,48)
   ring(0,-.735,0,.57,.016,0xffffff,'paint').rotation.x=Math.PI/2
  }
  const pieces=[]
  g.traverse(m=>pieces.push(m))
  batch(T,g,pieces)
  return g
 }

 const cache=new Map()
 let studioShot
 function release(obj){obj.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()})}
 function copy(source){
  const cv=document.createElement('canvas');cv.width=source.width;cv.height=source.height
  cv.getContext('2d').drawImage(source,0,0);cv.setAttribute('aria-hidden','true')
  return cv
 }
 // Картинка товара для карточки. Один WebGL-контекст на все картинки.
 async function thumb(code,opts={}){
  const key=code+'|'+(opts.stand?'s':'')+(opts.tint||'')
  if(cache.has(key))return copy(cache.get(key))
  const T=await library().catch(()=>null)
  if(!T)return null
  if(!studioShot){
   const canvas=document.createElement('canvas')
   const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
   if(!gl)return null
   const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
   renderer.setSize(300,300,false);renderer.outputEncoding=T.sRGBEncoding
   const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.1,20)
   camera.position.set(0,0,4.5)
   const sun=new T.DirectionalLight(0xfff2de,.95);sun.position.set(-3,5,4)
   const edge=new T.DirectionalLight(0xb5eeff,.7);edge.position.set(4,2,-2)
   scene.add(sun,edge,new T.HemisphereLight(0xe6f6ff,0x8286bc,.62))
   scene.environment=studio(T,renderer)
   canvas.addEventListener('webglcontextlost',()=>{if(studioShot?.canvas===canvas)studioShot=null})
   studioShot={canvas,renderer,scene,camera}
  }
  if(cache.has(key))return copy(cache.get(key))
  const {canvas,renderer,scene,camera}=studioShot
  const obj=item(T,code,opts);obj.rotation.set(.16,-.3,0)
  scene.add(obj);renderer.render(scene,camera)
  const shot=copy(canvas)
  scene.remove(obj);release(obj)
  cache.set(key,shot)
  return copy(shot)
 }
 function closeStudio(){
  cache.clear()
  if(!studioShot)return
  const {renderer,scene}=studioShot
  studioShot=null
  scene.environment.dispose();renderer.dispose();renderer.forceContextLoss()
 }
 return {library,kit,studio,item,thumb,release,rainbow,rr,batch,closeStudio}
})()
