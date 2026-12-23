'use strict'
// Уличные автоматы и просмотр товара. Модели товаров и общие кисти — в street-goods.js.
window.StreetModel19=(()=>{
 const REST=-.3,DROP=2800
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
  const W=1.66,D=.92,F=D/2
  const shadow=plate(0,-1.53,.05,2.5,1.5,(a,w,h)=>{
   const q=a.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);q.addColorStop(0,'rgba(0,8,28,.75)');q.addColorStop(.55,'rgba(0,8,28,.45)');q.addColorStop(1,'rgba(0,8,28,0)')
   a.scale(1,h/w);a.fillStyle=q;a.fillRect(0,0,w,w)
  },g,120)
  shadow.rotation.x=-Math.PI/2;shadow.material.depthWrite=false
  add(slab(W,2.72,D,zero?.05:.13),mat(L.paint,'paint'),0,-.04,0)
  box(0,-1.42,0,W-.06,.1,D-.04,dark,.03)
  for(const s of [-1,1])for(const z of [-.3,.3])cyl(s*.66,-1.49,z,.075,.07,0x3a4152,'metal')
  for(const s of [-1,1]){
   box(s*.795,-.04,F-.005,.034,2.56,.034,L.trim,.012,'metal')
   const side=plate(s*(W/2+.003),.1,-.02,.62,2.1,(a,w,h)=>{
    a.save();a.translate(w/2,h*.42);a.rotate(s*Math.PI/2)
    text(a,L.brand,0,-w*.06,w*.34,'#ffffff',h*.76,'Arial','italic 900')
    text(a,L.sub,0,w*.25,w*.13,'#ffffffcc',h*.76)
    a.restore()
    a.fillStyle='rgba(0,0,0,.45)';for(let i=0;i<9;i++){rr(a,w*.14,h*.83+i*h*.018,w*.72,h*.008,4);a.fill()}
    if(!zero){logo(a,w/2,h*.07,w*.26)}else{text(a,'Ø',w/2,h*.07,w*.6,'#ff3349')}
   },g,240)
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
  function showcase(y,w,h){
   box(0,y,F+.012,w+.11,h+.11,.07,L.trim,.055,'metal')
   box(0,y,F+.05,w+.015,h+.015,.012,dark,.035)
   plate(0,y,F+.059,w,h,(a,W2,H)=>{
    fill(a,W2,H,L.inner[0],L.inner[1])
    a.strokeStyle=zero?'#ff2f4533':id==='digital'?'#69f6ff30':'#0b6f9a22';a.lineWidth=2
    for(let x=W2/12;x<W2;x+=W2/12){a.beginPath();a.moveTo(x,0);a.lineTo(x,H);a.stroke()}
    const q=a.createRadialGradient(W2/2,0,0,W2/2,0,H*.9);q.addColorStop(0,zero?'#ff5a6c66':'#ffffffee');q.addColorStop(1,'#ffffff00')
    a.fillStyle=q;a.fillRect(0,0,W2,H)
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
   const m=plate(x,y,F+.262,w,.072,(a,W2,H)=>{
    a.fillStyle=zero?'#2b0710':'#04203a';rr(a,1,1,W2-2,H-2,H*.3);a.fill()
    a.fillStyle='#ffd23a';rr(a,H*.14,H*.16,H*.86,H*.68,H*.2);a.fill()
    text(a,String(n+1).padStart(2,'0'),H*.57,H*.52,H*.5,'#3b2200',H*.8)
    text(a,(item?item.price:50)+' ★',W2*.63,H*.54,H*.66,zero?'#ff8a94':'#d6fff6',W2*.6)
   })
   if(item)m.userData.code=item.code
  }
  const tag=(group,code)=>group.traverse(m=>{m.userData.code=code})

  // ── Товары ──
  const slots={}
  const product=(code,size)=>{const n=Goods.item(T,code);n.scale.setScalar(size);return n}
  function place(node,code,x,y,z){
   node.position.set(x,y,z);g.add(node)
   if(code){tag(node,code);slots[code]={node,x,y,z}}
   return node
  }
  function capsule(code,i,r=.165){
   const p=new T.Group(),col=colors[i%7]
   const top=new T.Group(),bottom=new T.Group();p.add(bottom,top)
   if(code){const m=product(code,r*.8);m.position.y=.012;m.rotation.y=code==='coin'?0:-.25;p.add(m);p.userData.inner=m}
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
  function payment(y){
   coinY=y-.035
   box(.47,y,F+.03,.54,.5,.07,L.trim,.045,'metal')
   box(.47,y,F+.07,.49,.45,.02,dark,.03)
   plate(.47,y+.145,F+.083,.42,.115,(a,w,h)=>{
    fill(a,w,h,zero?'#2c0610':'#043a3c',zero?'#160308':'#021d22')
    text(a,zero?'请扫描':'请投币 ★',w/2,h*.52,h*.5,zero?'#ff6473':'#6dffd8',w*.92,'monospace')
   })
   box(.35,y-.035,F+.087,.13,.12,.022,0xaab6c6,.02,'metal');box(.35,y-.035,F+.1,.018,.075,.008,dark,.004)
   for(let j=0;j<3;j++)for(let k=0;k<3;k++){const b=cyl(.49+k*.072,y+.015-j*.052,F+.088,.022,.022,j===2&&k===2?0xff8a1c:0xdfe8f2,'metal');b.rotation.x=Math.PI/2}
   plate(.47,y-.165,F+.083,.4,.085,(a,w,h)=>{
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
   const door=plate(0,-h*.27,0,w-.02,h*.5,(a,W2,H)=>{
    fill(a,W2,H,'rgba(190,232,255,.5)','rgba(40,90,140,.62)')
    a.fillStyle='rgba(255,255,255,.55)';a.fillRect(0,H*.08,W2,H*.07)
    text(a,caption,W2/2,H*.6,H*.44,'#ffffff',W2*.92,'sans-serif')
   },flap)
   door.material.depthWrite=false
   box(0,-h*.53,.004,w-.05,.022,.014,L.trim,.007,'metal',flap)
  }

  // ── Автоматы ──
  let outlet=[0,-1.1],drop=null,act=null,coinY=-.85
  const find=code=>Math.max(0,items.findIndex(i=>i.code===code))
  const fillers=[],coils={},leds=[]
  if(id==='memory'){
   // Гасяпон: купол, прозрачный бак с капсулами, большая ручка.
   for(let i=0;i<9;i++){const p=capsule(null,i,.092);p.position.set((i-4)*.155,1.37+(i%2)*.03+(4-Math.abs(i-4))*.028,.05+(i%3)*.08);p.rotation.z=((i*29)%11)/11*1.4-.7;g.add(p);fillers.push(p)}
   const dome=add(new T.SphereGeometry(.76,32,16,0,Math.PI*2,0,Math.PI/2),mat(0xbff8ff,'glass'),0,1.29,0);dome.scale.set(1.06,.62,.6);dome.renderOrder=3;dome.material.opacity=.42
   const gleam=add(new T.SphereGeometry(.09,14,10),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false}),-.45,1.6,.34);gleam.scale.set(1.5,.45,.15);gleam.rotation.z=.6;gleam.renderOrder=4
   const lip=ring(0,1.31,0,.8,.035,L.trim,'metal');lip.rotation.x=Math.PI/2;lip.scale.y=.57
   cyl(0,1.76,0,.075,.05,0xffd23a,'metal');ball(0,1.82,0,.06,0xffd23a,'metal')
   marquee(1.085,1.42,.34)
   showcase(.19,1.42,1.28)
   const count=items.length||7
   // Запас капсул насыпан у верха бака, двумя рядами.
   for(let i=0;i<15;i++){
    const front=i<8,x=front?(i-3.5)*.168:(i-11)*.17,y=front?.655:.735
    const p=new T.Group(),col=colors[(i*3+1)%7]
    add(new T.SphereGeometry(.087,20,10,0,Math.PI*2,Math.PI/2,Math.PI/2),mat(col,'paint'),0,0,0,p)
    add(new T.SphereGeometry(.087,20,10,0,Math.PI*2,0,Math.PI/2),mat(0xe8f8ff,'paint'),0,0,0,p)
    p.position.set(x,y+((i*7)%3)*.012,F+(front?.17:.1));p.rotation.z=((i*29)%17)/17*1.6-.8;p.rotation.x=.25;g.add(p);fillers.push(p)
   }
   for(let i=0;i<count;i++){
    const top=i>=4,x=top?(i-5)*.36:(i-1.5)*.345,y=top?.385:-.19
    place(capsule(items[i]?.code,i),items[i]?.code,x,y+(top?0:.02),F+.235)
    price(x,y-.215,.29,items[i],i)
   }
   box(0,-.385,F+.17,1.42,.025,.17,0xcbd8e6,.008,'metal')
   pane(0,.19,F+.42,1.42,1.28)
   knob=new T.Group();knob.position.set(-.45,-.81,F+.06);g.add(knob)
   const base=cyl(0,0,0,.215,.07,L.trim,'metal',knob);base.rotation.x=Math.PI/2
   ring(0,0,.04,.17,.022,0xffd23a,'metal',knob)
   box(0,0,.085,.34,.085,.075,0xd9e4ef,.04,'metal',knob);const hub=cyl(0,0,.135,.055,.05,0xff5d5d,null,knob);hub.rotation.x=Math.PI/2
   payment(-.81)
   bay(-.15,-1.17,.82,.27,'取扭蛋')
   outlet=[-.15,-1.19]
   drop=()=>capsule(c.drop,find(c.drop))
   act=u=>{
    // Ручка щёлкает тремя рывками, капсулы в баке подпрыгивают.
    const n=Math.min(3,u*3),step=Math.min(3,Math.floor(n)+Math.min(1,(n%1)*1.7))
    knob.rotation.z=-step*Math.PI*2/3
    fillers.forEach((f,i)=>{f.userData.y??=f.position.y;f.position.y=f.userData.y+(u>0&&u<1?Math.abs(Math.sin(u*22+i*1.7))*.035:0)})
   }
  }else if(id==='digital'){
   // Дисковый киоск: арка с большим диском, коробки CD, экран и лоток.
   const arch=add(new T.CylinderGeometry(.76,.76,D-.1,40,1,false,-Math.PI/2,Math.PI),mat(L.paint,'paint'),0,1.29,0);arch.rotation.x=-Math.PI/2;arch.scale.z=.46
   const rim=add(new T.TorusGeometry(.76,.028,10,48,Math.PI),mat(L.trim,'metal'),0,1.29,F-.03);rim.scale.y=.46
   const crown=plate(0,1.45,F-.04,.66,.66,Goods.rainbow,g,240);crown.material.side=T.DoubleSide
   for(const s of [-1,1]){const aerial=cyl(s*.56,1.6,0,.012,.34,0xdbe7f2,'metal');aerial.rotation.z=-s*.4;ball(s*.63,1.76,0,.035,0xff5fa8,'gloss')}
   marquee(1.09,1.42,.34)
   showcase(.25,1.42,1.16)
   const count=items.length||7
   shelf(.23,1.42);shelf(-.285,1.42)
   for(let i=0;i<count;i++){
    const low=i>=4,x=low?(i-5)*.37:(i-1.5)*.345,y=low?-.13:.385
    const code=items[i]?.code
    if(code)place(product(code,.166),code,x,y+.012,F+.19)
    price(x,low?-.337:.178,.29,items[i],i)
   }
   pane(0,.25,F+.3,1.42,1.16)
   box(-.3,-.62,F+.03,.82,.38,.07,L.trim,.05,'metal')
   plate(-.3,-.62,F+.072,.74,.3,(a,w,h)=>{
    fill(a,w,h,'#0b2a63','#030d24')
    for(let k=0;k<22;k++){const v=.18+((k*7)%11)/16;a.fillStyle=k%2?'#43e0ff':'#8dff9a';a.fillRect(w*.04+k*w*.042,h*(.92-v*.55),w*.028,h*v*.55)}
    text(a,'▶ INSERT ★  ·  请选光盘',w/2,h*.2,h*.14,'#dffcff',w*.92,'monospace')
   })
   for(let k=0;k<12;k++)leds.push(add(new T.BoxGeometry(.028,.03,.01),mat(k%2?0x43e0ff:0x8dff9a,'basic'),-.6+k*.055,-.77,F+.08))
   payment(-.83)
   bay(-.3,-1.11,.78,.26,'取光盘')
   for(let k=0;k<8;k++)add(new T.BoxGeometry(.05,.05,.02),mat(colors[k%7],'basic'),-.62+k*.092,-.865,F+.03)
   outlet=[-.3,-1.11]
   drop=()=>product(c.drop,.166)
   act=u=>leds.forEach((l,i)=>{l.scale.y=u>0&&u<1?1+1.5*Math.abs(Math.sin(u*26+i*.9)):1})
  }else if(id==='happy'){
   // Мини-маркет: полосатый навес и товары на спиралях.
   marquee(1.11,1.44,.34)
   showcase(.21,1.42,1.2)
   for(let k=0;k<9;k++){
    const col=k%2?0xfff3dc:0xe8323f,x=-.68+k*.17
    const flapTop=box(x,.845,F+.21,.168,.022,.3,col,.008);flapTop.rotation.x=.42
    const tip=add(new T.CircleGeometry(.084,20,Math.PI,Math.PI),mat(col),x,.782,F+.348)
    tip.material.side=T.DoubleSide
   }
   const count=items.length||6,per=Math.ceil(count/2)
   for(let j=0;j<2;j++){
    const y=j?-.27:.33;shelf(y,1.42)
    for(let i=0;i<per&&j*per+i<count;i++){
     const n=j*per+i,x=(i-(per-1)/2)*.45
     const code=items[n]?.code
     if(code)place(product(code,.195),code,x,y+.205,F+.18)
     const turns=[];for(let k=0;k<=60;k++){const q=k/60*Math.PI*8;turns.push([Math.cos(q)*.1,Math.sin(q)*.032,k/60*.16])}
     const coil=pipe(turns,.0065,0xd7e2ee,'metal');coil.position.set(x,y+.05,F+.07);if(code)coils[code]=coil
     price(x,y-.052,.33,items[n],n)
    }
   }
   pane(0,.21,F+.36,1.42,1.2)
   payment(-.74)
   box(-.3,-.62,F+.03,.82,.19,.06,L.trim,.04,'metal')
   plate(-.3,-.62,F+.067,.76,.14,(a,w,h)=>{fill(a,w,h,'#ffdf48','#ff9d14');text(a,'快乐每一天 · HAPPY ★',w/2,h*.53,h*.46,'#6b1500',w*.94,'sans-serif')})
   bay(-.3,-1.03,.78,.4,'▼ 取货口 ▼')
   outlet=[-.3,-1.1]
   const burst=plate(-.66,-.93,F+.02,.2,.2,(a,w,h)=>{a.fillStyle='#ffd23a';a.beginPath();for(let i=0;i<24;i++){const r=i%2?w*.36:w*.49,q=i*Math.PI/12;a.lineTo(w/2+Math.cos(q)*r,h/2+Math.sin(q)*r)}a.fill();text(a,'新品',w/2,h*.53,h*.3,'#b3121f',w*.8,'sans-serif')},g,400)
   burst.rotation.z=.2
   drop=()=>product(c.drop,.195)
   act=u=>{const coil=coils[c.drop];if(coil)coil.rotation.z=-u*Math.PI*6}
  }else if(zero){
   // Терминал: ЭЛТ-монитор, картриджи в гнёздах, кабели и сканер.
   box(0,1.44,-.02,1.14,.3,.7,0x2b2d3a,.05,'paint')
   box(0,1.44,F-.08,1.02,.25,.06,L.trim,.04,'metal')
   plate(0,1.44,F-.045,.94,.2,(a,w,h)=>{
    fill(a,w,h,'#2a0410','#0a0106')
    a.strokeStyle='#ff3349';a.lineWidth=3;a.beginPath();for(let x=0;x<=w;x+=6){const v=Math.sin(x*.09)*Math.sin(x*.013)*h*.3;x?a.lineTo(x,h*.62+v):a.moveTo(x,h*.62+v)}a.stroke()
    text(a,'Ø  SIGNAL 00  ▮',w/2,h*.28,h*.3,'#ff8b95',w*.9,'monospace')
    a.fillStyle='#0006';for(let y=0;y<h;y+=5)a.fillRect(0,y,w,2)
   })
   for(const s of [-1,1]){
    pipe([[s*.58,1.42,-.1],[s*.93,1.28,-.02],[s*.97,.55,.05],[s*.84,.3,.1]],.033,0x14151d)
    pipe([[s*.55,1.36,-.2],[s*.9,1.05,-.2],[s*.93,-.5,-.1],[s*.83,-.82,0]],.022,0xb8242f)
    for(const y of [.3,-.82])box(s*.838,y,.06,.05,.12,.12,0x767283,.012,'metal')
   }
   marquee(1.085,1.42,.33)
   showcase(.24,1.42,1.16)
   const count=items.length||7
   for(let i=0;i<count;i++){
    const low=i>=4,x=low?(i-5)*.37:(i-1.5)*.345,y=low?-.11:.45
    box(x,y-.15,F+.17,.3,.07,.17,0x171925,.018,'metal')
    add(new T.BoxGeometry(.2,.008,.01),mat(0xff3349,'basic'),x,y-.15,F+.262)
    const code=items[i]?.code
    if(code)place(product(code,.165),code,x,y+.035,F+.19)
    price(x,y-.232,.29,items[i],i)
   }
   pane(0,.24,F+.3,1.42,1.16)
   plate(-.3,-.51,F+.02,.86,.13,(a,w,h)=>{
    a.fillStyle='#ffd23a';a.fillRect(0,0,w,h);a.fillStyle='#14030a'
    for(let x=-h;x<w;x+=h){a.beginPath();a.moveTo(x,h);a.lineTo(x+h*.45,h);a.lineTo(x+h*1.45,0);a.lineTo(x+h,0);a.fill()}
    a.fillStyle='#14030a';a.fillRect(w*.2,h*.14,w*.6,h*.72);text(a,'禁止进入 · ACCESS',w/2,h*.53,h*.42,'#ff5565',w*.56,'monospace')
   })
   box(-.3,-.75,F+.035,.62,.27,.07,0x3c3a48,.05,'metal')
   plate(-.3,-.75,F+.073,.55,.21,(a,w,h)=>{
    fill(a,w,h,'#22060e','#0d0206');a.strokeStyle='#ff3349';a.lineWidth=4
    for(const r of [.14,.27,.4]){a.beginPath();a.arc(w*.2,h*.5,h*r,-.9,.9);a.stroke()}
    text(a,'扫描通行证',w*.62,h*.38,h*.22,'#ff9aa3',w*.6,'sans-serif');text(a,'SCAN PASS',w*.62,h*.68,h*.17,'#ff5565',w*.6,'monospace')
   })
   payment(-.83)
   bay(-.3,-1.11,.78,.28,'弹出口')
   outlet=[-.3,-1.11]
   for(let k=0;k<6;k++)leds.push(add(new T.BoxGeometry(.035,.022,.01),mat(k%3?0xff3349:0x59ff9c,'basic'),.14+(k%3)*.06,-.43-Math.floor(k/3)*.05,F+.03))
   const beam=add(new T.PlaneGeometry(1.36,.055),new T.MeshBasicMaterial({color:linear(0xff3349),transparent:true,opacity:.75,depthWrite:false}),0,.8,F+.33)
   beam.renderOrder=5;beam.visible=false
   drop=()=>product(c.drop,.165)
   act=u=>{
    beam.visible=u>0&&u<1;beam.position.y=.8-1.12*(u*2%1)
    leds.forEach((l,i)=>{l.visible=!(u>0&&u<1)||Math.sin(u*40+i*2.1)>0})
   }
  }else{
   // Автомат дня: тот же силуэт, что у настоящего внутри.
   marquee(1.09,1.44,.38)
   showcase(.23,1.42,1.16)
   for(let j=0;j<2;j++){
    const y=j?-.22:.36;shelf(y,1.42)
    for(let i=0;i<3;i++){const n=j*3+i,x=(i-1)*.44;place(product('o'+n,.165),null,x,y+.18,F+.17);price(x,y-.052,.35,null,n)}
   }
   pane(0,.23,F+.36,1.42,1.16)
   box(-.3,-.62,F+.03,.82,.17,.06,0xa8131c,.04,'paint')
   plate(-.3,-.62,F+.066,.76,.13,(a,w,h)=>text(a,'▼  取货口  ▼',w/2,h*.55,h*.72,'#fff6e2',w*.94,'sans-serif'))
   payment(-.78)
   bay(-.3,-1.02,.78,.42,'请取走您的商品')
  }
  if(c.drop&&drop)deliver()
  return g
  // Выдача: монета → механизм → товар падает в окно → выезжает крупно.
  function deliver(){
   const code=c.drop,slot=slots[code]||{x:0,y:.2,z:F+.2}
   const parcel=drop(),base=parcel.scale.x,capsuleDrop=id==='memory'
   const hero=capsuleDrop?parcel.userData.inner:null,small=hero?hero.scale.x:0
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
   const bits=Array.from({length:44},(_,i)=>{
    const b=add(new T.PlaneGeometry(.045,.075),new T.MeshBasicMaterial({color:linear(colors[i%7]),side:T.DoubleSide}),0,0,0)
    const a=i*2.399,v=.55+((i*37)%19)/19*.75
    b.userData={vx:Math.cos(a)*v*.95,vy:Math.sin(a)*v*.8+.5,vz:((i*13)%7)/7*.35,spin:3+(i%5)}
    return b
   })
   const part=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),smooth=u=>u*u*(3-2*u),mix=(a,b,u)=>a+(b-a)*u
   const show=.56
   g.userData.animate=t=>{
    const pay=part(t,0,.13),work=part(t,.12,.38),fall=part(t,.38,.55),open=part(t,.54,.63),out=part(t,.66,.86),end=part(t,.76,1)
    coin.visible=t>.001&&pay<1
    coin.position.set(mix(.62,.35,smooth(pay)),mix(coinY+.42,coinY,pay*pay),mix(F+.7,F+.11,smooth(pay)));coin.rotation.y=pay*9
    act?.(work)
    const gone=t>.12
    if(slots[code])slots[code].node.visible=!gone
    parcel.visible=gone||!slots[code]
    // Выезд с полки, падение с отскоком, выход к игроку.
    const front=F+(capsuleDrop?.36:.34),push=smooth(part(t,.16,.38))
    let x=slot.x,y=slot.y+(capsuleDrop?0:.02*Math.sin(push*Math.PI)),z=mix(slot.z,front,push),size=base,spin=0,roll=0
    if(t>.38){
     x=mix(slot.x,outlet[0],smooth(fall));y=mix(slot.y,outlet[1]+.04,fall*fall);z=mix(front,F+.3,fall)
     roll=fall*(capsuleDrop?-Math.PI*2:-4.2)
     const bounce=part(t,.55,.66);y+=Math.abs(Math.sin(bounce*Math.PI*2))*(1-bounce)*.11
    }
    if(t>.66){
     const e=smooth(out)
     x=mix(outlet[0],stage[0],e);y=mix(outlet[1]+.04,stage[1],e)+Math.sin(out*Math.PI)*.22;z=mix(F+.3,stage[2],e)
     size=mix(base,show,e);spin=(1-e)*-Math.PI*2;roll=capsuleDrop?-Math.PI*2:mix(-4.2,-Math.PI*2,e)
    }
    parcel.position.set(x,y,z);parcel.rotation.set(0,spin,roll)
    if(capsuleDrop){
     // Капсула растёт, раскрывается, и сувенир остаётся один.
     const k=smooth(part(t,.82,.97)),grown=t>.66?mix(1,2.5,smooth(out)):1,top=parcel.userData.top,bottom=parcel.userData.bottom
     parcel.scale.setScalar(grown)
     top.position.set(-k*.22,k*.34,0);top.rotation.z=k*1.1;bottom.position.set(k*.13,-k*.31,-k*.05);bottom.rotation.z=-k*.7
     top.visible=bottom.visible=k<.98
     if(hero){hero.scale.setScalar(mix(small,show/2.5,k));hero.position.y=.012*(1-k)}
    }else parcel.scale.setScalar(size)
    if(flap)flap.rotation.x=-Math.PI*.42*open*(1-part(t,.82,.92))
    const hit=part(t,.55,.68);g.position.y=hit>0&&hit<1?Math.sin(hit*30)*.022*(1-hit):0
    const lit=smooth(part(t,.68,.82))
    veil.material.opacity=lit;veil.visible=lit>0
    rays.material.opacity=lit;rays.visible=lit>0;rays.scale.setScalar(.35+.65*lit);rays.rotation.z=t*2.2
    for(const b of bits){
     const d=b.userData,u=end
     b.visible=u>0
     b.position.set(stage[0]+d.vx*u,stage[1]+d.vy*u-1.15*u*u,stage[2]-.12+d.vz*u)
     b.rotation.set(u*d.spin,u*d.spin*1.7,u*d.spin*.6)
    }
    bulbs.forEach((b,i)=>b.scale.setScalar(t>0&&t<1&&(i+Math.floor(t*26))%3===0?1.7:1))
   }
   // Покой после выдачи: товар покачивается, лучи медленно идут по кругу.
   g.userData.idle=s=>{
    const sway=Math.sin(s*1.7)*.5
    if(capsuleDrop){if(hero)hero.rotation.y=-.25+sway}else parcel.rotation.y=sway
    rays.rotation.z=2.2+s*.25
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
  renderer.setSize(cab?720:540,cab?900:540,false)
  renderer.outputEncoding=T.sRGBEncoding
  const camera=new T.PerspectiveCamera(34,cab?.8:1,.1,14)
  camera.position.set(0,cab?.04:0,cab?6.55:4.5)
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
  const base=cab?{x:config.drop?.05:.07,y:config.drop?0:REST}:{x:.14,y:-.3}
  obj.rotation.set(base.x,base.y,0)
  const render=()=>renderer.render(scene,camera)
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('#device.still19')
  if(config.drop){
   // Материалы и картинки выдачи готовим заранее, чтобы на раскрытии не было рывка.
   obj.userData.animate(1);renderer.compile(scene,camera);render()
   obj.userData.animate(still()?1:0)
  }
  render();mount.append(canvas)
  canvas.addEventListener('webglcontextlost',()=>canvas.remove())
  if(cab)mount.classList.add('built')

  let moving=0,x,y,down,drag=false
  const stop=()=>cancelAnimationFrame(moving)
  canvas.onpointerdown=e=>{
   if(cab&&!config.pick)return
   canvas.setPointerCapture(e.pointerId);stop();down=x=e.clientX;y=e.clientY;drag=false
  }
  canvas.onpointermove=e=>{
   if(!canvas.hasPointerCapture(e.pointerId))return
   if(Math.abs(e.clientX-down)>4)drag=true
   if(drag){
    obj.rotation.y+=(e.clientX-x)/(cab?94:55)
    obj.rotation.x=Math.max(-.38,Math.min(.48,obj.rotation.x+(e.clientY-y)/140))
    x=e.clientX;y=e.clientY;render()
   }
  }
  canvas.onpointerup=e=>{
   if(!config.pick||drag||!canvas.hasPointerCapture(e.pointerId))return
   const b=canvas.getBoundingClientRect(),ray=new T.Raycaster()
   ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera)
   const hit=ray.intersectObjects(obj.children,true).find(h=>h.object.userData.code||!h.object.material.transparent)
   const code=hit?.object.userData.code
   if(code)config.pick(code)
  }
  // Выдача проигрывается целиком, просмотр товара мягко покачивается и сам затихает.
  const start=performance.now()
  function frame(now){
   const passed=Math.max(0,now-start),calm=still()
   let more=false
   if(config.drop){
    const t=calm?1:Math.min(1,passed/DROP)
    obj.userData.animate(t)
    if(t>=1&&!calm)obj.userData.idle((passed-DROP)/1000)
    more=!calm&&passed<DROP+6000
   }else if(cab){
    const t=calm?1:Math.min(1,passed/550)
    obj.rotation.y=REST-.47*(1-t)**3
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
