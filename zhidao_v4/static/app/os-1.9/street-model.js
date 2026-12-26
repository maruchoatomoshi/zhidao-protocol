'use strict'
// Уличные автоматы и просмотр товара. Модели товаров и общие кисти — в street-goods.js.
window.StreetModel19=(()=>{
 const REST=-.26,DROP=3120,COLLECT=1.35,HOME=[0,.18,5.9]
 const Goods=window.StreetGoods19
 // ── Корпуса. Размеры локальные, витрина смотрит в +Z, низ на y=-1.5. ──
 const LOOK={
  original:{paint:0xd5232b,trim:0xf4ead6,neon:0xffd35a,brand:'知道商店',sub:'海南 · 自动售货机',sign:['#fff7e2','#c6121f'],inner:['#fffdf6','#bfe4f5']},
  happy:{paint:0xef5a1f,trim:0xfff3dc,neon:0xffd23a,brand:'Happy Mart',sub:'快乐便利店',sign:['#fff8e6','#d9341c'],inner:['#fffef8','#ffe3b0']},
  memory:{paint:0x0fa98f,trim:0xf1e3c2,neon:0x8dfff0,brand:'Hainan Memories',sub:'海南记忆 · 扭蛋机',sign:['#fdf3d6','#0a6b5c'],inner:['#c4f1ea','#14606e']},
  digital:{paint:0x0d8fd6,trim:0xdbe7f2,neon:0x69f6ff,brand:'Digital Paradise',sub:'数码天堂 · CD-ROM',sign:['#06245c','#dffcff'],inner:['#10306e','#061538']},
  zero:{paint:0x20222e,trim:0x767283,neon:0xff2f45,brand:'ZERO',sub:'零号终端 · SIGNAL 00',sign:['#12040c','#ff4a5c'],inner:['#2a0b16','#08040a']}
 }
 const colors=[0xff4d62,0x28c4f4,0xffb81c,0x6fd14f,0xb678ff,0xff6fa5,0x4f9bff]
 const hex=n=>'#'+n.toString(16).padStart(6,'0')
 function cabinet(T,c){
  const g=new T.Group(),{id,items}=c,L=LOOK[id]
  const zero=id==='zero',dark=0x0a1124
  const {linear,mat,add,slab,box,cyl,ball,ring,pipe,paint,plate,fill,text}=Goods.kit(T,g),rr=Goods.rr
  const pane=(x,y,z,w,h)=>{
   const m=plate(x,y,z,w,h,(a,W,H)=>{
    const q=a.createLinearGradient(0,0,W,H*.72)
    for(const [s,o] of [[0,.2],[.2,.03],[.3,0],[.31,.17],[.41,.07],[.42,0],[.47,.1],[.5,0],[1,.05]])q.addColorStop(s,'rgba(235,252,255,'+o+')')
    a.fillStyle=q;a.fillRect(0,0,W,H)
   },g,200)
   m.material.depthWrite=false;m.renderOrder=5
   return m
  }
  function logo(a,x,y,r){
   const q=a.createLinearGradient(0,y-r,0,y+r);q.addColorStop(0,'#7fe6ff');q.addColorStop(1,'#0b63b6')
   a.fillStyle=q;a.beginPath();a.arc(x,y,r,0,7);a.fill()
   a.fillStyle='#ffd23a';a.beginPath();a.arc(x+r*.3,y-r*.25,r*.3,0,7);a.fill()
   a.strokeStyle='#fff';a.lineWidth=r*.13;a.lineCap='round'
   a.beginPath();a.moveTo(x-r*.15,y+r*.55);a.quadraticCurveTo(x-r*.05,y,x-r*.3,y-r*.35);a.stroke()
   for(const [dx,dy] of [[-.75,-.15],[-.55,-.62],[.02,-.6],[.15,-.2]]){a.beginPath();a.moveTo(x-r*.3,y-r*.35);a.quadraticCurveTo(x+r*dx*.5-r*.1,y+r*dy-r*.15,x+r*dx,y+r*dy);a.stroke()}
   a.beginPath();a.moveTo(x-r*.7,y+r*.55);a.lineTo(x+r*.65,y+r*.55);a.stroke()
  }

  // Корпус, бока, ножки и тень под автоматом.
  // Корпус и витрина шире на K, товары при этом не растягиваются.
  const K=1.2,WIN=1.42*K,W=1.66*K,D=.92,F=D/2
  const shadow=plate(0,-1.53,.05,2.5*K,1.5,(a,w,h)=>{
   const q=a.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);q.addColorStop(0,'rgba(0,8,28,.75)');q.addColorStop(.55,'rgba(0,8,28,.45)');q.addColorStop(1,'rgba(0,8,28,0)')
   a.scale(1,h/w);a.fillStyle=q;a.fillRect(0,0,w,w)
  },g,120)
  shadow.rotation.x=-Math.PI/2;shadow.material.depthWrite=false
  add(slab(W,2.72,D,zero?.05:.13),mat(L.paint,'paint'),0,-.04,0)
  box(0,-1.42,0,W-.06,.1,D-.04,dark,.03)
  for(const s of [-1,1])for(const z of [-.3,.3])cyl(s*.66*K,-1.49,z,.075,.07,0x3a4152,'metal')
  // Printed enamel, service hatch, registration stickers and worn edges.
  function skin(a,w,h,side){
   const red=id==='original',ink=zero?'#ff4659':'#fffbdf'
   let seed=193
   const random=()=>((seed=seed*16807%2147483647)/2147483647)
   a.save();a.scale(w/400,h/800)
   function seam(x,y,b,d){
    a.lineWidth=2;a.strokeStyle='#ffffff75';a.strokeRect(x,y+2,b,d)
    a.strokeStyle='#00132ab0';a.strokeRect(x,y,b,d)
    for(const X of [x+9,x+b-9])for(const Y of [y+10,y+d-10]){
     a.fillStyle='#081525';a.beginPath();a.arc(X,Y,4,0,7);a.fill()
     a.fillStyle='#d6dce0';a.beginPath();a.arc(X-1,Y-1,3,0,7);a.fill()
     a.fillStyle='#32374d';a.fillRect(X-3,Y-2,5,2)
    }
   }
   if(side){
    const q=a.createLinearGradient(0,0,400,0)
    q.addColorStop(0,'#0006');q.addColorStop(.32,'#ffffff24');q.addColorStop(.97,'#0002');q.addColorStop(1,'#0008')
    a.fillStyle=q;a.fillRect(0,0,400,800)
    seam(8,9,384,782)
    a.fillStyle='#060c26a8';a.fillRect(25,38,350,438)
    const bg=a.createLinearGradient(0,38,0,476)
    bg.addColorStop(0,L.sign[0]);bg.addColorStop(1,zero?'#550a24':hex(L.paint))
    a.fillStyle=bg;a.fillRect(29,42,342,426)
    a.save();a.beginPath();a.rect(29,42,342,426);a.clip()
    a.translate(200,183)
    for(let i=0;i<18;i++){a.rotate(Math.PI/9);a.fillStyle='#ffffff27';a.beginPath();a.moveTo(0,0);a.lineTo(310,10);a.lineTo(310,49);a.fill()}
    if(zero)text(a,'Ø',0,0,186,ink,190);else logo(a,0,0,100)
    a.restore()
    text(a,L.brand,200,326,54,ink,315,'Arial','italic 900')
    text(a,L.sub,200,390,30,ink,308)
    for(let i=0;i<12;i++){a.fillStyle=i%2?ink:'#0b1939';a.fillRect(32+i*28,430,28,15)}
    seam(25,508,350,256)
    a.fillStyle=ink;a.fillRect(48,532,164,70)
    a.fillStyle='#172031'
    for(let x=58;x<201;x+=6)a.fillRect(x,542,1+random()*4,24)
    text(a,'HN • 05 / 0'+(Object.keys(LOOK).indexOf(id)+1),130,585,16,'#101a26',144)
    a.save();a.translate(280,568);a.rotate(-.11);a.fillStyle='#ffd13b';a.fillRect(-58,-38,116,76)
    text(a,'检修',0,-8,29,'#2c1f11',96);text(a,'2005.08',0,20,17,'#2c1f11',86);a.restore()
    for(let i=0;i<8;i++){a.fillStyle='#ffffff60';a.fillRect(61,626+i*15,278,9);a.fillStyle='#000b';a.fillRect(61,624+i*15,278,7)}
   }else{
    seam(3,5,394,790)
    seam(8,524,384,259)
    a.fillStyle=red?'#960d1d':'#06163088';a.fillRect(233,713,144,52)
    for(let i=0;i<20;i++){a.fillStyle='#000b';a.fillRect(238+i*7,718,4,40);a.fillStyle='#ffffff44';a.fillRect(242+i*7,719,1,39)}
    for(const y of [160,444,621]){a.fillStyle='#001630';a.fillRect(0,y,10,50);a.fillStyle='#afbec7';a.fillRect(1,y,6,47)}
   }
   for(let i=0;i<11000;i++){
    a.fillStyle=random()>.5?'#fff2':'#00112822'
    a.fillRect(random()*400,random()*800,random()*2,1)
   }
   for(let j=0;j<160;j++){
    a.fillStyle=j%3?'#f4e6c773':'#160f1d72'
    a.fillRect(random()*398,785+random()*14,random()*8,random()*3)
    a.fillRect((j%2?390:0)+random()*10,random()*800,random()*4,random()*14)
   }
   a.restore()
  }
  plate(0,-.04,F+.002,1.58*K,2.63,(a,w,h)=>skin(a,w,h,false),g,290)
  for(const s of [-1,1]){
   box(s*.795*K,-.04,F-.005,.034,2.56,.034,L.trim,.012,'metal')
   const side=plate(s*(W/2+.003),-.04,0,.82,2.59,(a,w,h)=>skin(a,w,h,true),g,400)
   side.rotation.y=s*Math.PI/2
  }
  // Световая вывеска.
  const bulbs=[]
  function marquee(y,w,h){
   for(const dy of [h/2+.052,-h/2-.052])for(let i=0;i<13;i++)bulbs.push(add(new T.SphereGeometry(.019,10,8),mat(i%2?L.neon:0xfff3b0,'basic'),(i-6)*w/13.2,y+dy,F+.078))
   box(0,y,F+.02,w+.07,h+.07,.1,L.trim,.07,'metal')
   plate(0,y,F+.074,w,h,(a,W2,H)=>{
    fill(a,W2,H,L.sign[0],id==='digital'?'#0a4ea8':zero?'#26070f':'#ffe6bd')
    const chinese=id==='original'
    if(!zero)logo(a,H*.53,H*.5,H*.34)
    const x=zero?(W2-H*.7)/2:(W2+H*.22)/2,max=W2-H*(zero?1.1:1.8)
    a.shadowColor=L.sign[1];a.shadowBlur=zero?16:id==='digital'?12:0
    text(a,L.brand,x,H*.4,H*(chinese?.56:.4),L.sign[1],max,'Arial',chinese?'900':'italic 900')
    a.shadowBlur=0
    text(a,L.sub,x,H*.79,H*.17,zero?'#ffb0b8':id==='digital'?'#8ef3ff':'#173a63',max)
    a.fillStyle=zero?'#ff2f45':'#d92632';rr(a,W2-H*.62,H*.16,H*.48,H*.68,H*.07);a.fill()
    text(a,zero?'零':'海',W2-H*.38,H*.34,H*.29,'#fff6e8');text(a,zero?'号':'南',W2-H*.38,H*.66,H*.29,'#fff6e8')
   })
  }

  // Освещённая ниша витрины: задняя стенка, боковины, лампа, рамка.
  function showcase(y,w,h,spots=[]){
   box(0,y,F+.012,w+.11,h+.11,.07,L.trim,.055,'metal')
   box(0,y,F+.05,w+.015,h+.015,.012,dark,.035)
   plate(0,y,F+.059,w,h,(a,W2,H)=>{
    fill(a,W2,H,L.inner[0],L.inner[1])
    a.strokeStyle=zero?'#ff2f4533':id==='digital'?'#69f6ff30':'#0b6f9a22';a.lineWidth=2
    for(let x=W2/12;x<W2;x+=W2/12){a.beginPath();a.moveTo(x,0);a.lineTo(x,H);a.stroke()}
    const q=a.createRadialGradient(W2/2,0,0,W2/2,0,H*.9);q.addColorStop(0,zero?'#ff5a6c66':'#ffffffee');q.addColorStop(1,'#ffffff00')
    a.fillStyle=q;a.fillRect(0,0,W2,H)
    const shade=a.createLinearGradient(0,0,W2,0)
    for(const [k,v] of [[0,.7],[.09,.14],[.5,0],[.91,.09],[1,.65]])shade.addColorStop(k,'rgba(0,9,31,'+v+')')
    a.fillStyle=shade;a.fillRect(0,0,W2,H)
    const light=a.createLinearGradient(0,0,0,H)
    for(const k of [0,.5]){
     light.addColorStop(k,zero?'#ff35487d':'#efffffbc');light.addColorStop(k+.16,'#ffffff00');light.addColorStop(k+.49,'#000d3299')
    }
    a.fillStyle=light;a.fillRect(0,0,W2,H)
    // Мягкий свет за каждым товаром, чтобы он читался на задней стенке.
    for(const [sx,sy] of spots){
     const px=W2*(.5+sx/w),py=H*(.5-(sy-y)/h),rad=H*.17,halo=a.createRadialGradient(px,py,0,px,py,rad)
     halo.addColorStop(0,zero?'rgba(255,92,112,.62)':'rgba(255,255,255,.85)');halo.addColorStop(.55,zero?'rgba(255,60,90,.22)':id==='digital'?'rgba(120,230,255,.34)':'rgba(255,255,255,.3)');halo.addColorStop(1,'rgba(255,255,255,0)')
     a.fillStyle=halo;a.fillRect(px-rad,py-rad,rad*2,rad*2)
    }
   },g,200)
   add(new T.BoxGeometry(w*.92,.028,.05),mat(zero?0xff4a5c:0xf4ffff,'basic'),0,y+h/2-.025,F+.1)
   for(const s of [-1,1]){
    add(new T.BoxGeometry(.03,h,.2),mat(L.trim,'metal'),s*(w/2+.008),y,F+.14)
    add(new T.BoxGeometry(.012,h*.94,.012),mat(L.neon,'basic'),s*(w/2-.014),y,F+.235)
   }
   for(const s of [-1,1])add(new T.BoxGeometry(w+.05,.03,.2),mat(L.trim,'metal'),0,y+s*(h/2+.008),F+.14)
  }

  function shelf(y,w){
   box(0,y,F+.15,w,.026,.2,0xcbd8e6,.008,'metal')
   box(0,y-.052,F+.245,w,.084,.026,dark,.012)
  }
  function price(x,y,w,item,n){
   const m=plate(x,y,F+.268,w,id==='original'?.109:.089,(a,W2,H)=>{
    a.fillStyle=zero?'#2b0710':id==='original'?'#0052a7':'#04203a';rr(a,1,1,W2-2,H-2,H*.3);a.fill()
    a.fillStyle='#ffd23a';rr(a,H*.14,H*.16,H*.86,H*.68,H*.2);a.fill()
    text(a,String(n+1).padStart(2,'0'),H*.57,H*.52,H*.5,'#3b2200',H*.8)
    text(a,(item?item.price:'')+' ★',W2*.63,H*.54,H*.78,zero?'#ff8a94':'#d6fff6',W2*.6)
   })
   if(item)m.userData.code=item.code
  }
  const tag=(group,code)=>group.traverse(m=>{m.userData.code=code})

  // ── Товары ──
  const slots={}
  const product=(code,size)=>{const n=Goods.item(T,code);n.scale.setScalar(size);return n}
  function place(node,code,x,y,z){
   node.position.set(x,y,z);g.add(node)
   const contact=plate(x,y-(id==='memory'?.19:id==='happy'||id==='original'?.2:.15),z-.02,.35,.22,(a,w,h)=>{
    a.scale(w,h)
    const q=a.createRadialGradient(.5,.5,.02,.5,.5,.5)
    q.addColorStop(0,'#000819ee');q.addColorStop(1,'#00102800')
    a.fillStyle=q;a.fillRect(0,0,1,1)
   },g,180)
   contact.rotation.x=-Math.PI/2;contact.material.depthWrite=false
   node.userData.contact=contact
   if(code){tag(node,code);slots[code]={node,x,y,z}}
   return node
  }
  function capsule(code,i,r=.193){
   const p=new T.Group(),col=colors[i%7]
   const top=new T.Group(),bottom=new T.Group();p.add(bottom,top)
   if(code){const m=product(code,r*.94);m.position.y=.012;m.rotation.y=code==='coin'?0:-.25;p.add(m);p.userData.inner=m}
   add(new T.SphereGeometry(r,28,14,0,Math.PI*2,Math.PI*.64,Math.PI*.36),mat(col,'paint'),0,0,0,bottom)
   ring(0,-r*.43,0,r*.905,r*.055,0xffffff,null,bottom).rotation.x=Math.PI/2
   const shell=add(new T.SphereGeometry(r*1.004,28,18,0,Math.PI*2,0,Math.PI*.64),new T.MeshPhysicalMaterial({color:linear(0xdff8ff),transparent:true,opacity:.14,roughness:.04,metalness:0,clearcoat:1,envMapIntensity:2.4,depthWrite:false}),0,0,0,top)
   shell.renderOrder=3
   // Контур и блик, чтобы прозрачная крышка читалась на светлом фоне.
   const glint=(geo,opacity,color)=>{const m=add(geo,new T.MeshBasicMaterial({color:linear(color),transparent:true,opacity,depthWrite:false}),0,0,0,top);m.renderOrder=4;return m}
   glint(new T.TorusGeometry(r,r*.028,8,40),.85,col).position.z=.004
   const shine=glint(new T.SphereGeometry(r*.17,12,8),.92,0xffffff);shine.position.set(-r*.48,r*.5,r*.74);shine.scale.set(1,.6,.15);shine.rotation.z=.75
   p.userData.top=top;p.userData.bottom=bottom
   return p
  }

  // ── Панель оплаты и окно выдачи ──
  let flap,knob
  const PX=.47*K
  function payment(y){
   coinY=y-.035
   box(PX,y,F+.03,.54,.5,.07,L.trim,.045,'metal')
   box(PX,y,F+.07,.49,.45,.02,dark,.03)
   plate(PX,y+.145,F+.083,.42,.115,(a,w,h)=>{
    fill(a,w,h,zero?'#2c0610':'#043a3c',zero?'#160308':'#021d22')
    text(a,zero?'请扫描':'请投币 ★',w/2,h*.52,h*.5,zero?'#ff6473':'#6dffd8',w*.92,'monospace')
   })
   box(PX-.12,y-.035,F+.087,.13,.12,.022,0xaab6c6,.02,'metal');box(PX-.12,y-.035,F+.1,.018,.075,.008,dark,.004)
   for(let j=0;j<3;j++)for(let k=0;k<3;k++){const b=cyl(PX+.02+k*.072,y+.015-j*.052,F+.088,.022,.022,j===2&&k===2?0xff8a1c:0xdfe8f2,'metal');b.rotation.x=Math.PI/2}
   plate(PX,y-.165,F+.083,.4,.085,(a,w,h)=>{
    a.strokeStyle=zero?'#ff4a5c':'#43e0ff';a.lineWidth=h*.08;rr(a,3,3,w-6,h-6,h*.28);a.stroke()
    text(a,zero?'通行证':'刷卡区 )))',w/2,h*.54,h*.5,'#eafcff',w*.86,'sans-serif')
   })
  }
  function bay(x,y,w,h,caption){
   box(x,y,F+.035,w+.1,h+.1,.08,L.trim,.05,'metal')
   box(x,y,F+.078,w,h,.012,0x03060f,.03)
   add(new T.BoxGeometry(w,.03,.09),mat(0x8d9cae,'metal'),x,y-h/2+.016,F+.118)
   for(const s of [-1,1])add(new T.BoxGeometry(.022,h,.08),mat(0x55627a,'metal'),x+s*(w/2-.011),y,F+.112)
   flap=new T.Group();flap.position.set(x,y+h/2,F+.15);g.add(flap)
   const door=plate(0,-h*.39,0,w-.02,h*.77,(a,W2,H)=>{
    fill(a,W2,H,'rgba(190,232,255,.5)','rgba(40,90,140,.62)')
    a.fillStyle='rgba(255,255,255,.55)';a.fillRect(0,H*.08,W2,H*.07)
    for(let i=0;i<4;i++){a.fillStyle='#0413296b';a.fillRect(0,H*(.13+i*.1),W2,H*.034)}
    text(a,caption,W2/2,H*.6,H*.44,'#ffffff',W2*.92,'sans-serif')
   },flap)
   door.material.depthWrite=false
   box(x,y-h/2,F+.175,w+.04,.034,.19,L.trim,.012,'metal')
   box(x,y-h/2+.023,F+.26,w*.9,.008,.012,L.neon,.003,'basic')
   box(0,-h*.78,.004,w-.05,.022,.014,L.trim,.007,'metal',flap)
  }

  // ── Автоматы ──
  let outlet=[0,-1.1],drop=null,act=null,coinY=-.85
  const find=code=>Math.max(0,items.findIndex(i=>i.code===code))
  const fillers=[],coils={},leds=[]
  if(id==='memory'){
   // Гасяпон: купол, прозрачный бак с капсулами, большая ручка.
   for(let i=0;i<7;i++){
    const p=ball((i-3)*.18*K,1.37+(i%2)*.03+(3-Math.abs(i-3))*.036,.05+(i%3)*.08,.095,colors[i],'paint')
    fillers.push(p)
   }
   const dome=add(new T.SphereGeometry(.76,32,16,0,Math.PI*2,0,Math.PI/2),mat(0xbff8ff,'glass'),0,1.29,0);dome.scale.set(1.06*K,.62,.6);dome.renderOrder=3;dome.material.opacity=.42
   const gleam=add(new T.SphereGeometry(.09,14,10),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false}),-.45*K,1.6,.34);gleam.scale.set(1.5,.45,.15);gleam.rotation.z=.6;gleam.renderOrder=4
   const lip=ring(0,1.31,0,.8,.035,L.trim,'metal');lip.rotation.x=Math.PI/2;lip.scale.set(K,.57,1)
   cyl(0,1.76,0,.075,.05,0xffd23a,'metal');ball(0,1.82,0,.06,0xffd23a,'metal')
   marquee(1.085,WIN,.34)
   const count=items.length||7
   const spot=i=>[i>=4?(i-5)*.36*K:(i-1.5)*.345*K,i>=4?.385:-.17]
   showcase(.19,WIN,1.28,Array.from({length:count},(_,i)=>spot(i)))
   // Запас капсул под верхней лампой.
   for(let i=0;i<8;i++){
    const x=(i-3.5)*.17*K,y=.66
    const p=new T.Group(),col=colors[(i*3+1)%7]
    add(new T.SphereGeometry(.098,20,10,0,Math.PI*2,Math.PI/2,Math.PI/2),mat(col,'paint'),0,0,0,p)
    add(new T.SphereGeometry(.098,20,10,0,Math.PI*2,0,Math.PI/2),mat(0xe8f8ff,'paint'),0,0,0,p)
    p.position.set(x,y+((i*7)%3)*.012,F+.17);p.rotation.z=((i*29)%17)/17*1.6-.8;p.rotation.x=.25;g.add(p);fillers.push(p)
   }
   for(let i=0;i<count;i++){
    const [x,y]=spot(i)
    place(capsule(items[i]?.code,i),items[i]?.code,x,y,F+.235)
    price(x,y-(i>=4?.23:.235),.29*K,items[i],i)
   }
   box(0,-.385,F+.17,WIN,.025,.17,0xcbd8e6,.008,'metal')
   pane(0,.19,F+.44,WIN,1.28)
   knob=new T.Group();knob.position.set(-.45*K,-.76,F+.06);g.add(knob)
   const base=cyl(0,0,0,.215,.07,L.trim,'metal',knob);base.rotation.x=Math.PI/2
   ring(0,0,.04,.17,.022,0xffd23a,'metal',knob)
   box(0,0,.085,.34,.085,.075,0xd9e4ef,.04,'metal',knob);const hub=cyl(0,0,.135,.055,.05,0xff5d5d,null,knob);hub.rotation.x=Math.PI/2
   payment(-.79)
   bay(-.15*K,-1.19,.82*K,.34,'取扭蛋')
   outlet=[-.15*K,-1.2]
   drop=()=>capsule(c.drop,find(c.drop))
   act=u=>{
    // Ручка щёлкает тремя рывками, капсулы в баке подпрыгивают.
    const n=Math.min(3,u*3),step=Math.min(3,Math.floor(n)+Math.min(1,(n%1)*1.7))
    knob.rotation.z=-step*Math.PI*2/3
    fillers.forEach((f,i)=>{f.userData.y??=f.position.y;f.position.y=f.userData.y+(u>0&&u<1?Math.abs(Math.sin(u*22+i*1.7))*.035:0)})
   }
  }else if(id==='digital'){
   // Дисковый киоск: арка с большим диском, коробки CD, экран и лоток.
   const arch=add(new T.CylinderGeometry(.76,.76,D-.1,40,1,false,-Math.PI/2,Math.PI),mat(L.paint,'paint'),0,1.29,0);arch.rotation.x=-Math.PI/2;arch.scale.set(K,1,.46)
   const rim=add(new T.TorusGeometry(.76,.028,10,48,Math.PI),mat(L.trim,'metal'),0,1.29,F-.03);rim.scale.set(K,.46,1)
   const crown=plate(0,1.45,F-.04,.66,.66,Goods.rainbow,g,240);crown.material.side=T.DoubleSide
   for(const s of [-1,1]){const aerial=cyl(s*.56*K,1.6,0,.012,.34,0xdbe7f2,'metal');aerial.rotation.z=-s*.4;ball(s*.63*K,1.76,0,.035,0xff5fa8,'gloss')}
   marquee(1.09,WIN,.34)
   const count=items.length||7
   const spot=i=>[i>=4?(i-5)*.37*K:(i-1.5)*.345*K,i>=4?-.094:.421]
   showcase(.25,WIN,1.16,Array.from({length:count},(_,i)=>spot(i)))
   shelf(.23,WIN);shelf(-.285,WIN)
   for(let i=0;i<count;i++){
    const low=i>=4,[x,y]=spot(i)
    const code=items[i]?.code
    if(code)place(product(code,low?.232:.216),code,x,y,F+.19)
    price(x,low?-.337:.178,.29*K,items[i],i)
   }
   pane(0,.25,F+.3,WIN,1.16)
   box(-.3*K,-.62,F+.03,.82*K,.38,.07,L.trim,.05,'metal')
   plate(-.3*K,-.62,F+.072,.74*K,.3,(a,w,h)=>{
    fill(a,w,h,'#0b2a63','#030d24')
    for(let k=0;k<22;k++){const v=.18+((k*7)%11)/16;a.fillStyle=k%2?'#43e0ff':'#8dff9a';a.fillRect(w*.04+k*w*.042,h*(.92-v*.55),w*.028,h*v*.55)}
    text(a,'▶ INSERT ★  ·  请选光盘',w/2,h*.2,h*.14,'#dffcff',w*.92,'monospace')
   })
   for(let k=0;k<12;k++)leds.push(add(new T.BoxGeometry(.028,.03,.01),mat(k%2?0x43e0ff:0x8dff9a,'basic'),(-.6+k*.055)*K,-.77,F+.08))
   payment(-.83)
   bay(-.3*K,-1.13,.78*K,.34,'取光盘')
   for(let k=0;k<8;k++)add(new T.BoxGeometry(.05,.05,.02),mat(colors[k%7],'basic'),(-.62+k*.092)*K,-.865,F+.03)
   outlet=[-.3*K,-1.13]
   drop=()=>product(c.drop,.2)
   act=u=>leds.forEach((l,i)=>{l.scale.y=u>0&&u<1?1+1.5*Math.abs(Math.sin(u*26+i*.9)):1})
  }else if(id==='happy'){
   // Мини-маркет: полосатый навес и товары на спиралях.
   marquee(1.11,1.44*K,.34)
   const count=items.length||6,per=Math.ceil(count/2)
   const spot=n=>[((n%per)-(per-1)/2)*.45*K,(n>=per?-.27:.33)+.213]
   showcase(.21,WIN,1.2,Array.from({length:count},(_,n)=>spot(n)))
   for(let k=0;k<9;k++){
    const col=k%2?0xfff3dc:0xe8323f,x=(-.68+k*.17)*K
    const flapTop=box(x,.845,F+.21,.168*K,.022,.3,col,.008);flapTop.rotation.x=.42
    const tip=add(new T.CircleGeometry(.084*K,20,Math.PI,Math.PI),mat(col),x,.782,F+.348)
    tip.material.side=T.DoubleSide
   }
   for(let j=0;j<2;j++){
    const y=j?-.27:.33;shelf(y,WIN)
    for(let i=0;i<per&&j*per+i<count;i++){
     const n=j*per+i,[x]=spot(n)
     const code=items[n]?.code
     if(code)place(product(code,.256),code,x,y+.213,F+.18)
     const turns=[];for(let k=0;k<=60;k++){const q=k/60*Math.PI*8;turns.push([Math.cos(q)*.116,Math.sin(q)*.032,k/60*.16])}
     const coil=pipe(turns,.0065,0xd7e2ee,'metal');coil.position.set(x,y+.05,F+.07);if(code)coils[code]=coil
     price(x,y-.052,.33*K,items[n],n)
    }
   }
   pane(0,.21,F+.38,WIN,1.2)
   payment(-.74)
   box(-.3*K,-.62,F+.03,.82*K,.19,.06,L.trim,.04,'metal')
   plate(-.3*K,-.62,F+.067,.76*K,.14,(a,w,h)=>{fill(a,w,h,'#ffdf48','#ff9d14');text(a,'快乐每一天 · HAPPY ★',w/2,h*.53,h*.46,'#6b1500',w*.94,'sans-serif')})
   bay(-.3*K,-1.04,.78*K,.42,'▼ 取货口 ▼')
   outlet=[-.3*K,-1.1]
   const burst=plate(-.66*K,-.93,F+.02,.2,.2,(a,w,h)=>{a.fillStyle='#ffd23a';a.beginPath();for(let i=0;i<24;i++){const r=i%2?w*.36:w*.49,q=i*Math.PI/12;a.lineTo(w/2+Math.cos(q)*r,h/2+Math.sin(q)*r)}a.fill();text(a,'新品',w/2,h*.53,h*.3,'#b3121f',w*.8,'sans-serif')},g,400)
   burst.rotation.z=.2
   drop=()=>product(c.drop,.23)
   act=u=>{const coil=coils[c.drop];if(coil)coil.rotation.z=-u*Math.PI*6}
  }else if(zero){
   // Терминал: ЭЛТ-монитор, картриджи в гнёздах, кабели и сканер.
   box(0,1.44,-.02,1.14*K,.3,.7,0x2b2d3a,.05,'paint')
   box(0,1.44,F-.08,1.02*K,.25,.06,L.trim,.04,'metal')
   plate(0,1.44,F-.045,.94*K,.2,(a,w,h)=>{
    fill(a,w,h,'#2a0410','#0a0106')
    a.strokeStyle='#ff3349';a.lineWidth=3;a.beginPath();for(let x=0;x<=w;x+=6){const v=Math.sin(x*.09)*Math.sin(x*.013)*h*.3;x?a.lineTo(x,h*.62+v):a.moveTo(x,h*.62+v)}a.stroke()
    text(a,'Ø  SIGNAL 00  ▮',w/2,h*.28,h*.3,'#ff8b95',w*.9,'monospace')
    a.fillStyle='#0006';for(let y=0;y<h;y+=5)a.fillRect(0,y,w,2)
   })
   for(const s of [-1,1]){
    pipe([[s*.58*K,1.42,-.1],[s*.93*K,1.28,-.02],[s*.97*K,.55,.05],[s*.84*K,.3,.1]],.033,0x14151d)
    pipe([[s*.55*K,1.36,-.2],[s*.9*K,1.05,-.2],[s*.93*K,-.5,-.1],[s*.83*K,-.82,0]],.022,0xb8242f)
    for(const y of [.3,-.82])box(s*.838*K,y,.06,.05,.12,.12,0x767283,.012,'metal')
   }
   marquee(1.085,WIN,.33)
   const count=items.length||7
   const spot=i=>[i>=4?(i-5)*.37*K:(i-1.5)*.345*K,i>=4?-.075:.485]
   showcase(.24,WIN,1.16,Array.from({length:count},(_,i)=>spot(i)))
   for(let i=0;i<count;i++){
    const low=i>=4,[x]=spot(i),y=low?-.11:.45
    box(x,y-.15,F+.17,.3*K,.07,.17,0x171925,.018,'metal')
    add(new T.BoxGeometry(.2*K,.008,.01),mat(0xff3349,'basic'),x,y-.15,F+.262)
    const code=items[i]?.code
    if(code)place(product(code,low?.24:.214),code,x,y+.04,F+.19)
    price(x,y-.232,.29*K,items[i],i)
   }
   pane(0,.24,F+.3,WIN,1.16)
   plate(-.3*K,-.51,F+.02,.86*K,.13,(a,w,h)=>{
    a.fillStyle='#ffd23a';a.fillRect(0,0,w,h);a.fillStyle='#14030a'
    for(let x=-h;x<w;x+=h){a.beginPath();a.moveTo(x,h);a.lineTo(x+h*.45,h);a.lineTo(x+h*1.45,0);a.lineTo(x+h,0);a.fill()}
    a.fillStyle='#14030a';a.fillRect(w*.2,h*.14,w*.6,h*.72);text(a,'禁止进入 · ACCESS',w/2,h*.53,h*.42,'#ff5565',w*.56,'monospace')
   })
   box(-.3*K,-.75,F+.035,.62*K,.27,.07,0x3c3a48,.05,'metal')
   plate(-.3*K,-.75,F+.073,.55*K,.21,(a,w,h)=>{
    fill(a,w,h,'#22060e','#0d0206');a.strokeStyle='#ff3349';a.lineWidth=4
    for(const r of [.14,.27,.4]){a.beginPath();a.arc(w*.2,h*.5,h*r,-.9,.9);a.stroke()}
    text(a,'扫描通行证',w*.62,h*.38,h*.22,'#ff9aa3',w*.6,'sans-serif');text(a,'SCAN PASS',w*.62,h*.68,h*.17,'#ff5565',w*.6,'monospace')
   })
   payment(-.83)
   bay(-.3*K,-1.12,.78*K,.34,'弹出口')
   outlet=[-.3*K,-1.12]
   for(let k=0;k<6;k++)leds.push(add(new T.BoxGeometry(.035,.022,.01),mat(k%3?0xff3349:0x59ff9c,'basic'),PX-.33+(k%3)*.06,-.43-Math.floor(k/3)*.05,F+.03))
   const beam=add(new T.PlaneGeometry(1.36*K,.055),new T.MeshBasicMaterial({color:linear(0xff3349),transparent:true,opacity:.75,depthWrite:false}),0,.8,F+.33)
   beam.renderOrder=5;beam.visible=false
   drop=()=>product(c.drop,.2)
   act=u=>{
    beam.visible=u>0&&u<1;beam.position.y=.8-1.12*(u*2%1)
    leds.forEach((l,i)=>{l.visible=!(u>0&&u<1)||Math.sin(u*40+i*2.1)>0})
   }
  }else{
   // Автомат дня: тот же силуэт, что у настоящего внутри.
   marquee(1.09,1.44*K,.38)
   showcase(.23,WIN,1.16)
   for(let j=0;j<2;j++){
    const y=j?-.22:.36;shelf(y,WIN)
    for(let i=0;i<3;i++){const n=j*3+i,x=(i-1)*.44*K;place(product('o'+n,.26),null,x,y+.215,F+.17);price(x,y-.052,.35*K,items[n],n)}
   }
   pane(0,.23,F+.36,WIN,1.16)
   box(-.3*K,-.62,F+.03,.82*K,.17,.06,0xa8131c,.04,'paint')
   plate(-.3*K,-.62,F+.066,.76*K,.13,(a,w,h)=>text(a,'▼  取货口  ▼',w/2,h*.55,h*.72,'#fff6e2',w*.94,'sans-serif'))
   payment(-.78)
   bay(-.3*K,-1.02,.78*K,.42,'请取走您的商品')
  }
  const dynamic=new Set([...bulbs,...leds,...Object.values(coils),...fillers])
  Goods.batch(T,g,g.children.filter(m=>!dynamic.has(m)&&!m.userData.code))
  if(c.selected&&!c.drop){
   const marker=ring(0,0,F+.45,.232,.013,0xffed55,'basic')
   marker.material.depthWrite=false
   marker.raycast=()=>{}
   g.userData.mark=code=>{
    const slot=slots[code]
    marker.visible=!!slot
    if(slot)marker.position.set(slot.x,slot.y,F+.45)
   }
   g.userData.mark(c.selected)
  }
  if(c.drop&&drop)deliver()
  return g
  // Выдача: монета → механизм → товар падает в окно → выезжает крупно.
  function deliver(){
   const code=c.drop,slot=slots[code]||{x:0,y:.2,z:F+.2}
   const parcel=drop(),base=slot.node?.scale.x??parcel.scale.x,capsuleDrop=id==='memory'
   const hero=capsuleDrop?parcel.userData.inner:null,small=hero?hero.scale.x:0
   // Открытая крышка должна читаться крышкой, а не обручем: подкрашиваем её и гасим на лету.
   const lid=capsuleDrop?parcel.userData.top.children:[]
   lid.forEach((m,i)=>{if(!i){m.material.color.copy(lid[1].material.color);m.material.opacity=.36}m.userData.o=m.material.opacity})
   parcel.traverse(m=>{m.renderOrder+=20;delete m.userData.code})
   g.add(parcel)
   const coin=new T.Group();g.add(coin)
   const face=cyl(0,0,0,.07,.016,0xffc23a,'metal',coin);face.rotation.x=Math.PI/2
   ring(0,0,.011,.048,.007,0xfff0a0,'metal',coin)
   // Затемнение и лучи за товаром.
   const stage=[0,-.08,F+1.02]
   const veil=plate(stage[0],stage[1],F+.62,3,3.9,(a,w,h)=>{
    a.translate(w/2,h/2);a.scale(1,h/w)
    const q=a.createRadialGradient(0,0,0,0,0,w*.5);q.addColorStop(0,'rgba(2,14,42,.9)');q.addColorStop(.62,'rgba(2,14,42,.74)');q.addColorStop(1,'rgba(2,14,42,0)')
    a.fillStyle=q;a.fillRect(-w/2,-w/2,w,w)
   },g,100)
   const rays=plate(stage[0],stage[1],F+.7,2.3,2.3,(a,w)=>{
    const x=w/2,q=a.createRadialGradient(x,x,w*.06,x,x,w*.5);q.addColorStop(0,zero?'rgba(255,190,200,1)':'rgba(255,250,200,1)');q.addColorStop(.5,zero?'rgba(255,50,75,.6)':'rgba(255,196,40,.62)');q.addColorStop(1,'rgba(255,180,0,0)')
    a.fillStyle=q;for(let i=0;i<14;i++){a.beginPath();a.moveTo(x,x);a.arc(x,x,x,i*Math.PI/7,i*Math.PI/7+.23);a.fill()}
    const glow=a.createRadialGradient(x,x,0,x,x,w*.3);glow.addColorStop(0,'rgba(255,255,255,.75)');glow.addColorStop(1,'rgba(255,255,255,0)');a.fillStyle=glow;a.fillRect(0,0,w,w)
   },g,200)
   for(const [m,o] of [[veil,6],[rays,7]]){m.material.depthWrite=false;m.renderOrder=o}
   const bits=Array.from({length:18},(_,i)=>{
    const b=add(new T.PlaneGeometry(.045,.075),new T.MeshBasicMaterial({color:linear(zero?[0xff2f45,0xffd7dc,0x59ff9c][i%3]:colors[i%7]),side:T.DoubleSide}),0,0,0)
    const a=i*2.399,v=.55+((i*37)%19)/19*.75
    b.userData={vx:Math.cos(a)*v*.95,vy:Math.sin(a)*v*.8+.5,vz:((i*13)%7)/7*.35,spin:3+(i%5)}
    return b
   })
   const part=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),smooth=u=>u*u*(3-2*u),mix=(a,b,u)=>a+(b-a)*u
   const show=.56
   // Камера идёт за покупкой: автомат целиком → ячейка → лоток → товар перед игроком.
   const near=[slot.x*.6,Math.max(-.2,Math.min(.45,slot.y)),3.9],tray=[outlet[0]*.8,outlet[1]+.2,3.2]
   const path=[[0,HOME],[.08,HOME],[.27,near],[.38,near],[.57,tray],[.66,tray],[.84,[0,-.06,5]],[1,[0,-.06,5]]]
   g.userData.view=t=>{
    let i=1
    while(i<path.length-1&&path[i][0]<t)i++
    const [t0,a]=path[i-1],[t1,b]=path[i],u=smooth(part(t,t0,t1))
    return a.map((v,n)=>mix(v,b[n],u))
   }
   const [turn,lift,impact]=({memory:[-Math.PI*2,.17,.022],happy:[-2.8,.09,.03],digital:[-.45,.036,.009],zero:[0,.012,.016]})[id]
   g.userData.animate=t=>{
    const pay=part(t,0,.13),work=part(t,.12,.38),fall=part(t,.38,.55),open=part(t,.54,.63),out=part(t,.66,.86),end=part(t,.76,1)
    coin.visible=t>.001&&pay<1
    coin.position.set(mix(PX+.15,PX-.12,smooth(pay)),mix(coinY+.42,coinY,pay*pay),mix(F+.7,F+.11,smooth(pay)));coin.rotation.y=pay*9
    act?.(work)
    const gone=t>.12
    if(slots[code]){slot.node.visible=!gone;slot.node.userData.contact.visible=!gone}
    parcel.visible=gone||!slots[code]
    // Выезд с полки, падение с отскоком, выход к игроку.
    const front=F+(capsuleDrop?.36:.34),push=smooth(part(t,.16,.38))
    let x=slot.x,y=slot.y+(capsuleDrop?0:.02*Math.sin(push*Math.PI)),z=mix(slot.z,front,push),size=base,spin=0,roll=0
    if(t>.38){
     x=mix(slot.x,outlet[0],smooth(fall));y=mix(slot.y,outlet[1]+.04,fall*fall);z=mix(front,F+.3,fall)
     roll=fall*turn
     const bounce=part(t,.55,.66)
     y+=Math.abs(Math.sin(bounce*Math.PI*2.45))*(1-bounce)**1.6*lift
     roll+=Math.sin(bounce*Math.PI*2)*lift*(1-bounce)
     z+=smooth(bounce)*.16
    }
    if(t>.66){
     const e=smooth(out)
     x=mix(outlet[0],stage[0],e);y=mix(outlet[1]+.04,stage[1],e)+Math.sin(out*Math.PI)*.22;z=mix(F+.46,stage[2],e)
     size=mix(base,show,e);spin=(1-e)*(zero?0:-Math.PI*2);roll=mix(turn,id==='digital'||zero?0:-Math.PI*2,e)
    }
    parcel.position.set(x,y,z);parcel.rotation.set(0,spin,roll)
    if(capsuleDrop){
     // Капсула растёт, раскрывается, и сувенир остаётся один.
     const k=smooth(part(t,.82,.97)),grown=t>.66?mix(1,2.5,smooth(out)):1,top=parcel.userData.top,bottom=parcel.userData.bottom
     parcel.scale.setScalar(grown)
     top.position.set(-k*.32,k*.42,0);top.rotation.z=k*1.1;bottom.position.set(k*.23,-k*.4,-k*.05);bottom.rotation.z=-k*.7
     top.visible=bottom.visible=k<.98
     lid.forEach(m=>{m.material.opacity=m.userData.o*(1-smooth(part(k,.35,1)))})
     if(hero){hero.scale.setScalar(mix(small,show/2.5,k));hero.position.y=.012*(1-k)}
    }else parcel.scale.setScalar(size)
    if(flap)flap.rotation.x=-1.44*smooth(open)*(1-smooth(part(t,.72,.82)))+.16*Math.sin(12*part(t,.82,.94))*(1-part(t,.82,.94))
    const hit=part(t,.55,.68);g.position.y=hit>0&&hit<1?Math.sin(hit*30)*impact*(1-hit):0
    const lit=smooth(part(t,.68,.82))
    veil.material.opacity=lit;veil.visible=lit>0
    rays.material.opacity=lit;rays.visible=lit>0;rays.scale.setScalar(.35+.65*lit);rays.rotation.z=t*2.2
    for(const b of bits){
     const d=b.userData,u=end
     b.visible=u>0
     b.position.set(stage[0]+d.vx*(.22+u*.86),stage[1]+d.vy*(.22+u*.86)-1.15*u*u,stage[2]-.12+d.vz*u)
     b.rotation.set(u*d.spin,u*d.spin*1.7,u*d.spin*.6)
    }
    bulbs.forEach((b,i)=>b.scale.setScalar(t>0&&t<1&&(i+Math.floor(t*26))%3===0?1.7:1))
   }

  }
 }
 return async function(mount,config,ready){
  const cab=!config.item
  const canvas=document.createElement('canvas')
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl)return
  const T=await Goods.library().catch(()=>null)
  if(!T||!mount.isConnected){gl.getExtension('WEBGL_lose_context')?.loseContext();return}
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  renderer.setSize(cab?576:480,cab?720:480,false)
  renderer.outputEncoding=T.sRGBEncoding
  // На выдаче камера подходит близко: холст во всю сцену, чтобы не было прямых краёв по бокам.
  let aspect=cab?.8:1
  if(config.drop&&config.tray&&mount.clientHeight){
   aspect=Math.max(.8,Math.min(1.25,mount.clientWidth/mount.clientHeight))
   renderer.setSize(Math.round(720*aspect),720,false);canvas.className='vtWide'
  }
  const camera=new T.PerspectiveCamera(34,aspect,.1,14)
  if(!cab)camera.position.set(0,0,4.5)
  else camera.position.set(0,HOME[1],config.pick||config.drop?HOME[2]:6.2)
  const scene=new T.Scene(),obj=cab?cabinet(T,config):Goods.item(T,config.item,config)
  const dim={night:.55,blackout:.28,sunset:.85}[config.light]||1
  const sun=new T.DirectionalLight(0xfff2de,.95*dim)
  sun.position.set(-3,5,4)
  if(config.light==='sunset')sun.color.set(0xffc08a)
  if(config.light==='night')sun.color.set(0x9fb4ff)
  const edge=new T.DirectionalLight(config.id==='zero'?0xff5566:0xb5eeff,.9)
  edge.position.set(4,3,-3)
  scene.add(obj,sun,edge,new T.HemisphereLight(0xe6f6ff,0x8286bc,.62*dim))
  scene.environment=Goods.studio(T,renderer,config.light)
  let glow
  if(cab){
   glow=new T.PointLight(config.id==='zero'?0xff91ab:0xfff6dc,.64,1.92)
   glow.position.set(0,.83,1.59);scene.add(glow)
  }
  const base=cab?{x:config.drop?.05:.07,y:config.drop?0:config.pick?-.075:REST}:{x:.14,y:-.3}
  obj.rotation.set(base.x,base.y,0)
  const render=()=>renderer.render(scene,camera)
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('#device.still19')
  if(config.drop){
   // Материалы и картинки выдачи готовим заранее, чтобы на раскрытии не было рывка.
   obj.userData.animate(1);renderer.compile(scene,camera);render()
   // Без анимации сразу виден товар в лотке, после «Забрать» — крупно.
   const rest=config.tray?.656:1
   obj.userData.animate(still()?rest:0)
   camera.position.set(...(still()?obj.userData.view(rest):HOME))
  }
  render();mount.append(canvas)
  canvas.addEventListener('webglcontextlost',()=>canvas.remove())
  if(cab)mount.classList.add('built')

  let moving=0,x,y,down,drag=false
  const stop=()=>cancelAnimationFrame(moving)
  canvas.onpointerdown=e=>{
   if(cab&&(!config.pick||config.drop))return
   canvas.setPointerCapture(e.pointerId);stop();down=x=e.clientX;y=e.clientY;drag=false
  }
  canvas.onpointermove=e=>{
   if(!canvas.hasPointerCapture(e.pointerId))return
   if(Math.hypot(e.clientX-down,e.clientY-y)>4)drag=true
   if(drag&&!config.swipe){
    obj.rotation.y+=(e.clientX-x)/(cab?94:55)
    obj.rotation.x=Math.max(-.38,Math.min(.48,obj.rotation.x+(e.clientY-y)/140))
    x=e.clientX;y=e.clientY;render()
   }
  }
  canvas.onpointerup=e=>{
   if(!canvas.hasPointerCapture(e.pointerId))return
   if(!drag&&config.tap)return config.tap()
   if(!config.pick||config.drop)return
   if(config.swipe&&Math.abs(e.clientX-down)>48){config.swipe(Math.sign(down-e.clientX));return}
   if(drag)return
   const b=canvas.getBoundingClientRect(),ray=new T.Raycaster()
   ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera)
   const hit=ray.intersectObjects(obj.children,true).find(h=>h.object.userData.code||!h.object.material.transparent)
   const code=hit?.object.userData.code
   if(code)config.pick(code)
  }
  // Выдача проигрывается целиком, просмотр товара мягко покачивается и сам затихает.
  const start=performance.now()
  let collected=0,atTray=false,done=null,lastCue=0
  const beats=[[.001,'coin'],[.12,'motor'],[.27,'turn'],[.38,'drop'],[.55,'accept']]
  function frame(now){
   const passed=Math.max(0,now-start),calm=still()
   let more=false
   if(config.drop){
    const pause=.656
    const t=config.tray&&!calm?collected?Math.min(1,pause+Math.max(0,now-collected)/(DROP*COLLECT)):Math.min(pause,passed/DROP):calm?(config.tray&&!collected?pause:1):Math.min(1,passed/DROP)
    camera.position.set(...obj.userData.view(t))
    glow.intensity=.64-.54*Math.max(0,Math.min(1,(t-.62)/.16))
    obj.userData.animate(t)
    let cue
    while(lastCue<beats.length&&t>=beats[lastCue][0])cue=beats[lastCue++][1]
    if(cue&&!calm&&t<pause)config.cue?.(cue)
    if(config.tray&&!atTray&&t>=pause){atTray=true;config.tray()}
    more=t<1&&(!atTray||!!collected)
    if(t>=1&&done){const next=done;done=null;next()}
   }else if(cab){
    const t=calm?1:Math.min(1,passed/550)
    obj.rotation.y=base.y-.47*(1-t)**3
    more=t<1
   }else{
    if(!calm)obj.rotation.y=base.y+Math.sin(passed/900)*.5
    more=!calm&&passed<9000
   }
   render()
   if(more)moving=requestAnimationFrame(frame)
  }
  frame(start)
  let disposed=false
  function dispose(){
   if(disposed)return
   disposed=true
   stop()
   Goods.release(obj);scene.environment?.dispose()
   canvas.remove();renderer.dispose();renderer.forceContextLoss()
  }
  dispose.select=code=>{obj.userData.mark?.(code);render()}
  dispose.collect=after=>{stop();done=after||null;collected=performance.now();frame(collected)}
  if(config.pick)dispose.zoom=near=>{
   stop()
   obj.rotation.set(.018,near?0:base.y,0)
   camera.position.set(0,near?.24:HOME[1],near?4.45:HOME[2])
   render()
  }
  dispose.turn=()=>{
   stop()
   const begin=performance.now(),angle=obj.rotation.y
   function tick(now){
    const t=still()?1:Math.min(1,(now-begin)/900)
    obj.rotation.y=angle+Math.PI/2*t;render()
    if(t<1)moving=requestAnimationFrame(tick)
   }
   tick(begin)
  }
  ready(dispose)
 }
})()
