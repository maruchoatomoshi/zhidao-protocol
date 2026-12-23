'use strict'
// The existing Three.js build is shared by the street and souvenir viewer.
window.StreetModel19=(()=>{
 let loading
 const REST=-.3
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
 const HAN={vaccine:'苗',wrap:'礼',firework:'花',post:'信',paint:'彩',melt:'回',classic:'经典',aqua:'水晶',sakura:'樱花',spark:'电光',reef:'水族',crt:'显像',boot:'启动',broken:'故障',redboot:'重启',redbot:'小知',retro:'归档',glitch:'干扰',album:'相册',ring:'裂环'}

 function cabinet(T,c){
  const g=new T.Group(),{id,items}=c,L=LOOK[id]
  const zero=id==='zero',dark=0x0a1124
  const linear=col=>new T.Color(col).convertSRGBToLinear()
  function mat(col,kind){
   if(kind==='basic')return new T.MeshBasicMaterial({color:linear(col)})
   if(kind==='paint')return new T.MeshPhysicalMaterial({color:linear(col),metalness:.18,roughness:zero?.46:.3,clearcoat:.9,clearcoatRoughness:.16,envMapIntensity:zero?.5:.75})
   if(kind==='metal')return new T.MeshStandardMaterial({color:linear(col),metalness:.85,roughness:.24,envMapIntensity:1.1})
   return new T.MeshStandardMaterial({color:linear(col),metalness:.1,roughness:.45,envMapIntensity:.55})
  }
  function add(geo,material,x=0,y=0,z=0,parent=g){
   const m=new T.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m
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
  const box=(x,y,z,w,h,d,col,r=.02,kind,parent)=>add(slab(w,h,d,r),mat(col,kind),x,y,z,parent)
  const cyl=(x,y,z,r,d,col,kind,parent,r2=r,seg=28)=>add(new T.CylinderGeometry(r,r2,d,seg),mat(col,kind),x,y,z,parent)
  const ball=(x,y,z,r,col,kind,parent)=>add(new T.SphereGeometry(r,24,16),mat(col,kind),x,y,z,parent)
  const ring=(x,y,z,r,t,col,kind='metal',parent)=>add(new T.TorusGeometry(r,t,10,48),mat(col,kind),x,y,z,parent)
  const pipe=(points,r,col,kind,parent)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),40,r,8,false),mat(col,kind),0,0,0,parent)
  function paint(pw,ph,draw){
   const cv=document.createElement('canvas');cv.width=pw;cv.height=ph
   const a=cv.getContext('2d');a.textAlign='center';a.textBaseline='middle';draw(a,pw,ph)
   const tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;tx.anisotropy=4
   return tx
  }
  // Светящаяся или напечатанная плоскость: не зависит от освещения сцены.
  function plate(x,y,z,w,h,draw,parent,res=360){
   const tx=paint(Math.round(w*res),Math.round(h*res),draw)
   return add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,transparent:true}),x,y,z,parent)
  }
  const fill=(a,w,h,top,bottom)=>{const q=a.createLinearGradient(0,0,0,h);q.addColorStop(0,top);q.addColorStop(1,bottom);a.fillStyle=q;a.fillRect(0,0,w,h)}
  const text=(a,s,x,y,size,col,max,font='Arial',weight='900')=>{a.fillStyle=col;a.font=weight+' '+Math.round(size)+'px '+font;a.fillText(s,x,y,max)}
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
    a.fillStyle='rgba(0,0,0,.45)';for(let i=0;i<9;i++){a.beginPath();a.roundRect(w*.14,h*.83+i*h*.018,w*.72,h*.008,4);a.fill()}
    if(!zero){logo(a,w/2,h*.07,w*.26)}else{text(a,'Ø',w/2,h*.07,w*.6,'#ff3349')}
   },g,240)
   side.rotation.y=s*Math.PI/2
  }

  // Световая вывеска.
  function marquee(y,w,h){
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
    a.fillStyle=zero?'#ff2f45':'#d92632';a.beginPath();a.roundRect(W2-H*.62,H*.16,H*.48,H*.68,H*.07);a.fill()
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
    a.fillStyle=zero?'#2b0710':'#04203a';a.beginPath();a.roundRect(1,1,W2-2,H-2,H*.3);a.fill()
    a.fillStyle='#ffd23a';a.beginPath();a.roundRect(H*.14,H*.16,H*.86,H*.68,H*.2);a.fill()
    text(a,String(n+1).padStart(2,'0'),H*.57,H*.52,H*.5,'#3b2200',H*.8)
    text(a,(item?item.price:50)+' ★',W2*.63,H*.54,H*.66,zero?'#ff8a94':'#d6fff6',W2*.6)
   })
   if(item)m.userData.code=item.code
  }
  const tag=(group,code)=>group.traverse(m=>{m.userData.code=code})

  // ── Товары ──
  function label(a,w,h,col,han,title){
   fill(a,w,h,col,'#0b1c3a')
   a.fillStyle='#ffffff30';a.fillRect(0,0,w,h*.16)
   text(a,han,w/2,h*.45,Math.min(w*.62,h*.4)*(han.length>1?.8:1),'#fff',w*.9,'sans-serif')
   a.fillStyle='#fff';a.fillRect(0,h*.72,w,h*.2)
   text(a,title,w/2,h*.82,h*.1,'#0b1c3a',w*.92)
  }
  const short=item=>item?item.name_ru.split(' ').pop():'ZHIDAO'
  function good(code,i,item){
   const p=new T.Group(),col=colors[i%7],han=HAN[code]||['阳','终','金','湾','龙','时'][i%6]
   const face=(w,h,z,draw,y=0)=>plate(0,y,z,w,h,draw,p,900)
   if(code==='vaccine'){
    cyl(0,-.02,0,.078,.22,0xeaf8ff,'metal',p);cyl(0,.115,0,.042,.06,0xc9d6e4,'metal',p);cyl(0,.155,0,.056,.035,0xe8323f,null,p)
    face(.125,.13,.081,(a,w,h)=>{a.fillStyle='#fff';a.fillRect(0,0,w,h);a.fillStyle='#e8323f';a.fillRect(w*.38,h*.1,w*.24,h*.56);a.fillRect(w*.19,h*.26,w*.62,h*.24);text(a,'疫苗',w/2,h*.84,h*.2,'#0b1c3a',w*.9,'sans-serif')},-.025)
   }else if(code==='wrap'){
    box(0,-.035,0,.21,.19,.16,col,.02,null,p);box(0,.075,0,.23,.05,.18,col,.014,null,p)
    box(0,-.015,.093,.04,.23,.008,0xffe27a,.004,'metal',p);box(0,.104,0,.04,.008,.19,0xffe27a,.003,'metal',p)
    for(const s of [-1,1]){const b=ring(s*.045,.128,.02,.036,.013,0xffd23a,'metal',p);b.rotation.z=s*.7}
   }else if(code==='firework'){
    cyl(0,-.035,0,.062,.22,col,null,p);cyl(0,.13,0,0,.11,0xffd23a,'metal',p,.075)
    for(const y of [-.1,0])ring(0,y,0,.064,.008,0xffffff,'metal',p).rotation.x=Math.PI/2
    pipe([[0,-.14,0],[.02,-.17,.03],[.07,-.165,.04]],.006,0x6b4a2a,null,p)
    face(.09,.085,.066,(a,w,h)=>text(a,'花火',w/2,h/2,h*.42,'#fff',w,'sans-serif'),-.052)
   }else if(code==='post'){
    box(0,-.01,0,.23,.19,.028,0xfff4d8,.012,null,p)
    face(.225,.185,.017,(a,w,h)=>{a.strokeStyle='#d9a04a';a.lineWidth=h*.035;a.beginPath();a.moveTo(0,h*.05);a.lineTo(w/2,h*.55);a.lineTo(w,h*.05);a.stroke();a.fillStyle='#e8323f';a.beginPath();a.arc(w/2,h*.56,h*.16,0,7);a.fill();text(a,'信',w/2,h*.57,h*.18,'#fff',w,'sans-serif')},-.01)
   }else if(code==='paint'){
    cyl(0,-.035,0,.098,.17,0xd8e2ee,'metal',p);ring(0,.052,0,.098,.01,0x8d9cae,'metal',p).rotation.x=Math.PI/2
    cyl(0,.052,0,.085,.006,0xff5fa8,null,p);ring(0,.055,0,.1,.006,0x5b6778,'metal',p)
    face(.15,.11,.101,(a,w,h)=>{['#ff5fa8','#8ddf3f','#ffc21c'].forEach((q,n)=>{a.fillStyle=q;a.fillRect(n*w/3,0,w/3+1,h)});text(a,'彩漆',w/2,h/2,h*.36,'#fff',w,'sans-serif')},-.045)
   }else if(code==='melt'){
    cyl(0,-.035,0,.1,.19,0x2fae62,null,p,.082);cyl(0,.075,0,.11,.028,0x1d7a45,null,p)
    box(0,.102,0,.06,.022,.025,0x1d7a45,.008,null,p)
    face(.115,.12,.104,(a,w,h)=>text(a,'♻',w/2,h*.54,h*.8,'#eaffee',w),-.035)
   }else if(id==='original'){
    if(i%3===1){box(0,-.005,0,.21,.28,.12,[0x6b2f86,0x1f5a8c,0x1f6b7a][i%3],.014,null,p);face(.19,.26,.064,(a,w,h)=>label(a,w,h,hex(col),han,'知道'))}
    else{cyl(0,-.01,0,.093,.26,0xdfe8f2,'metal',p);cyl(0,-.015,0,.096,.19,[0xe8902a,0,0xb3261c,0x2a4ea8,0,0xe86a1f][i%6],null,p)
     face(.13,.15,.099,(a,w,h)=>{a.fillStyle='#fff';a.beginPath();a.arc(w/2,h*.45,w*.4,0,7);a.fill();text(a,han,w/2,h*.46,w*.5,'#a8131c',w,'sans-serif')})}
   }else{box(0,0,0,.2,.26,.12,col,.014,null,p);face(.18,.24,.064,(a,w,h)=>label(a,w,h,hex(col),han,short(item)))}
   if(item)tag(p,code)
   return p
  }
  function disc(code,i,item){
   const p=new T.Group(),col=colors[i%7]
   const cd=cyl(.052,.015,-.012,.112,.008,0xe9f6ff,'metal',p);cd.rotation.x=Math.PI/2
   ring(.052,.015,-.004,.03,.009,col,null,p)
   box(-.03,0,0,.23,.245,.024,0xd5ecff,.012,'metal',p)
   plate(-.022,0,.016,.2,.225,(a,w,h)=>{
    const art={classic:['#c3c7cb','#0a2f8f'],aqua:['#bff6ff','#0678c9'],sakura:['#ffd9e8','#d0578a'],spark:['#0a2350','#001026'],reef:['#35c6d8','#04486f'],crt:['#123a2a','#04140d'],boot:['#2b3f8f','#0a0f35']}[code]||[hex(col),'#0b1c3a']
    fill(a,w,h,art[0],art[1])
    a.lineCap='round'
    if(code==='classic'){a.fillStyle='#0a2f8f';a.fillRect(w*.16,h*.2,w*.68,h*.12);a.fillStyle='#e8ecf2';a.fillRect(w*.16,h*.32,w*.68,h*.3);a.fillStyle='#fff';a.fillRect(w*.66,h*.23,w*.12,h*.06)}
    else if(code==='aqua'){for(const [x,y,r] of [[.34,.4,.2],[.68,.28,.12],[.64,.56,.15]]){const q=a.createRadialGradient(w*(x-r/3),h*(y-r/3),1,w*x,h*y,w*r);q.addColorStop(0,'#fff');q.addColorStop(1,'#19bdf0aa');a.fillStyle=q;a.beginPath();a.arc(w*x,h*y,w*r,0,7);a.fill()}}
    else if(code==='sakura'){a.fillStyle='#fff';for(const [x,y] of [[.3,.32],[.68,.48],[.45,.6]])for(let k=0;k<5;k++){a.beginPath();a.ellipse(w*x+Math.cos(k*1.257)*w*.07,h*y+Math.sin(k*1.257)*w*.07,w*.07,w*.04,k*1.257,0,7);a.fill()}}
    else if(code==='spark'){a.fillStyle='#69f6ff';a.shadowColor='#69f6ff';a.shadowBlur=14;a.beginPath();a.moveTo(w*.58,h*.1);a.lineTo(w*.28,h*.45);a.lineTo(w*.47,h*.45);a.lineTo(w*.38,h*.68);a.lineTo(w*.74,h*.32);a.lineTo(w*.54,h*.32);a.fill();a.shadowBlur=0}
    else if(code==='reef'){for(const [x,y,q] of [[.38,.3,'#ffa514'],[.66,.52,'#ff6fa5']]){a.fillStyle=q;a.beginPath();a.ellipse(w*x,h*y,w*.16,h*.09,0,0,7);a.fill();a.beginPath();a.moveTo(w*(x+.13),h*y);a.lineTo(w*(x+.28),h*(y-.1));a.lineTo(w*(x+.28),h*(y+.1));a.fill();a.fillStyle='#fff';a.beginPath();a.arc(w*(x-.07),h*(y-.02),w*.025,0,7);a.fill()}}
    else if(code==='crt'){a.strokeStyle='#5dff9c';a.lineWidth=h*.012;for(let k=0;k<9;k++){a.beginPath();a.moveTo(w*.14,h*(.14+k*.062));a.lineTo(w*.86,h*(.14+k*.062));a.stroke()}}
    else{a.fillStyle='#fff';a.beginPath();a.moveTo(w*.34,h*.2);a.lineTo(w*.74,h*.42);a.lineTo(w*.34,h*.64);a.fill()}
    a.fillStyle='#ffffffe8';a.fillRect(0,h*.74,w,h*.2)
    text(a,HAN[code]||'盘',w/2,h*.845,h*.14,'#0b1c3a',w*.9,'sans-serif')
   },p,900)
   if(item)tag(p,code)
   return p
  }
  function cartridge(code,i,item){
   const p=new T.Group()
   box(0,0,0,.24,.27,.075,0x35313f,.018,null,p)
   box(0,.15,0,.17,.035,.06,0x8b8798,.008,'metal',p)
   for(let k=-3;k<=3;k++)box(k*.022,.163,.012,.01,.02,.04,0xd9a63a,.002,'metal',p)
   plate(0,-.01,.041,.2,.21,(a,w,h)=>{
    fill(a,w,h,i%2?'#f1e7d0':'#ffd6d9',i%2?'#cdbf9d':'#e98a94')
    a.fillStyle='#14030a';a.fillRect(0,0,w,h*.2);text(a,'ZERO·0'+(i+1),w/2,h*.11,h*.13,'#ff5565',w*.94,'monospace')
    text(a,HAN[code]||'零',w/2,h*.48,h*.28,'#2a0712',w*.92,'sans-serif')
    text(a,short(item),w/2,h*.74,h*.11,'#2a0712',w*.92)
    a.fillStyle='#14030a';for(let x=w*.1;x<w*.9;x+=w*.055)a.fillRect(x,h*.84,w*(.012+(Math.round(x)%3)*.01),h*.12)
   },p,900)
   if(item)tag(p,code)
   return p
  }
  function capsule(code,i,item,r=.165){
   const p=new T.Group(),col=colors[i%7]
   if(code){const m=sculpt(T,code);m.scale.setScalar(r*.9);m.position.y=.02;m.rotation.y=code==='coin'?0:-.25;p.add(m)}
   add(new T.SphereGeometry(r,28,14,0,Math.PI*2,Math.PI*.64,Math.PI*.36),mat(col,'paint'),0,0,0,p)
   ring(0,-r*.43,0,r*.905,r*.055,0xffffff,null,p).rotation.x=Math.PI/2
   const shell=add(new T.SphereGeometry(r*1.004,28,18,0,Math.PI*2,0,Math.PI*.64),new T.MeshPhysicalMaterial({color:linear(0xdff8ff),transparent:true,opacity:.16,roughness:.04,metalness:0,clearcoat:1,envMapIntensity:2.4,depthWrite:false}),0,0,0,p)
   shell.renderOrder=3
   // Контур и блик, чтобы прозрачная крышка читалась на светлом фоне.
   const glint=(geo,opacity,color)=>{const m=add(geo,new T.MeshBasicMaterial({color:linear(color),transparent:true,opacity,depthWrite:false}),0,0,0,p);m.renderOrder=4;return m}
   glint(new T.TorusGeometry(r,r*.028,8,40),.85,col).position.z=.004
   const shine=glint(new T.SphereGeometry(r*.17,12,8),.92,0xffffff);shine.position.set(-r*.48,r*.5,r*.74);shine.scale.set(1,.6,.15);shine.rotation.z=.75
   if(item)tag(p,code)
   return p
  }

  // ── Панель оплаты и окно выдачи ──
  let flap,knob
  function payment(y){
   box(.47,y,F+.03,.54,.5,.07,L.trim,.045,'metal')
   box(.47,y,F+.07,.49,.45,.02,dark,.03)
   plate(.47,y+.145,F+.083,.42,.115,(a,w,h)=>{
    fill(a,w,h,zero?'#2c0610':'#043a3c',zero?'#160308':'#021d22')
    text(a,zero?'请扫描':'请投币 ★',w/2,h*.52,h*.5,zero?'#ff6473':'#6dffd8',w*.92,'monospace')
   })
   box(.35,y-.035,F+.087,.13,.12,.022,0xaab6c6,.02,'metal');box(.35,y-.035,F+.1,.018,.075,.008,dark,.004)
   for(let j=0;j<3;j++)for(let k=0;k<3;k++){const b=cyl(.49+k*.072,y+.015-j*.052,F+.088,.022,.022,j===2&&k===2?0xff8a1c:0xdfe8f2,'metal');b.rotation.x=Math.PI/2}
   plate(.47,y-.165,F+.083,.4,.085,(a,w,h)=>{
    a.strokeStyle=zero?'#ff4a5c':'#43e0ff';a.lineWidth=h*.08;a.beginPath();a.roundRect(3,3,w-6,h-6,h*.28);a.stroke()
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
  let outlet=[0,-1.1],drop=null
  const find=code=>Math.max(0,items.findIndex(i=>i.code===code))
  if(id==='memory'){
   // Гасяпон: купол, прозрачный бак с капсулами, большая ручка.
   const dome=add(new T.SphereGeometry(.74,32,16,0,Math.PI*2,0,Math.PI/2),mat(L.paint,'paint'),0,1.3,0);dome.scale.set(1.08,.42,.6)
   ball(0,1.66,0,.075,0xffd23a,'metal')
   marquee(1.085,1.42,.34)
   showcase(.19,1.42,1.28)
   const count=items.length||7
   // Запас капсул насыпан у верха бака, двумя рядами.
   for(let i=0;i<15;i++){
    const front=i<8,x=front?(i-3.5)*.168:(i-11)*.17,y=front?.655:.735
    const p=new T.Group(),col=colors[(i*3+1)%7]
    add(new T.SphereGeometry(.087,20,10,0,Math.PI*2,Math.PI/2,Math.PI/2),mat(col,'paint'),0,0,0,p)
    add(new T.SphereGeometry(.087,20,10,0,Math.PI*2,0,Math.PI/2),mat(0xe8f8ff,'paint'),0,0,0,p)
    p.position.set(x,y+((i*7)%3)*.012,F+(front?.17:.1));p.rotation.z=((i*29)%17)/17*1.6-.8;p.rotation.x=.25;g.add(p)
   }
   for(let i=0;i<count;i++){
    const top=i>=4,x=top?(i-5)*.36:(i-1.5)*.345,y=top?.385:-.19
    const p=capsule(items[i]?.code,i,items[i]);p.position.set(x,y+(top?0:.02),F+.235);g.add(p)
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
   drop=()=>capsule(c.drop,find(c.drop),null,.13)
  }else if(id==='digital'){
   // Дисковый киоск: арка с большим диском, коробки CD, экран и лоток.
   const arch=add(new T.CylinderGeometry(.76,.76,D-.1,40,1,false,-Math.PI/2,Math.PI),mat(L.paint,'paint'),0,1.29,0);arch.rotation.x=-Math.PI/2;arch.scale.z=.46
   const rim=add(new T.TorusGeometry(.76,.028,10,48,Math.PI),mat(L.trim,'metal'),0,1.29,F-.03);rim.scale.y=.46
   const top=cyl(0,1.67,F-.02,.14,.03,0xeaf6ff,'metal');top.rotation.x=Math.PI/2
   ring(0,1.67,F,.045,.012,0xff5fa8)
   marquee(1.09,1.42,.34)
   showcase(.25,1.42,1.16)
   const count=items.length||7
   shelf(.23,1.42);shelf(-.285,1.42)
   for(let i=0;i<count;i++){
    const low=i>=4,x=low?(i-5)*.37:(i-1.5)*.345,y=low?-.13:.385
    const p=disc(items[i]?.code,i,items[i]);p.position.set(x,y,F+.2);p.rotation.x=-.06;g.add(p)
    price(x,low?-.337:.178,.29,items[i],i)
   }
   pane(0,.25,F+.3,1.42,1.16)
   box(-.3,-.62,F+.03,.82,.38,.07,L.trim,.05,'metal')
   plate(-.3,-.62,F+.072,.74,.3,(a,w,h)=>{
    fill(a,w,h,'#0b2a63','#030d24')
    for(let k=0;k<22;k++){const v=.18+((k*7)%11)/16;a.fillStyle=k%2?'#43e0ff':'#8dff9a';a.fillRect(w*.04+k*w*.042,h*(.92-v*.55),w*.028,h*v*.55)}
    text(a,'▶ INSERT ★  ·  请选光盘',w/2,h*.2,h*.14,'#dffcff',w*.92,'monospace')
   })
   payment(-.83)
   bay(-.3,-1.11,.78,.26,'取光盘')
   for(let k=0;k<8;k++)add(new T.BoxGeometry(.05,.05,.02),mat(colors[k%7],'basic'),-.62+k*.092,-.865,F+.03)
   outlet=[-.3,-1.11]
   drop=()=>{const p=new T.Group();const d=cyl(0,0,0,.14,.01,0xe9f6ff,'metal',p);d.rotation.x=Math.PI/2;ring(0,0,.008,.04,.012,colors[find(c.drop)%7],null,p);ring(0,0,.008,.095,.006,0x9fe8ff,'metal',p);return p}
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
     const p=good(items[n]?.code,n,items[n]);p.position.set(x,y+.19,F+.17);p.scale.setScalar(1.12);g.add(p)
     const coil=[];for(let k=0;k<=60;k++){const q=k/60*Math.PI*8;coil.push([x+Math.cos(q)*.11,y+.05+Math.sin(q)*.035,F+.07+k/60*.16])}
     pipe(coil,.0065,0xd7e2ee,'metal')
     price(x,y-.052,.33,items[n],n)
    }
   }
   pane(0,.21,F+.36,1.42,1.2)
   payment(-.74)
   box(-.3,-.62,F+.03,.82,.19,.06,L.trim,.04,'metal')
   plate(-.3,-.62,F+.067,.76,.14,(a,w,h)=>{fill(a,w,h,'#ffdf48','#ff9d14');text(a,'快乐每一天 · HAPPY ★',w/2,h*.53,h*.46,'#6b1500',w*.94,'sans-serif')})
   bay(-.3,-1.03,.78,.4,'▼ 取货口 ▼')
   outlet=[-.3,-1.1]
   drop=()=>good(c.drop,find(c.drop),items[find(c.drop)])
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
    const p=cartridge(items[i]?.code,i,items[i]);p.position.set(x,y+.01,F+.17);g.add(p)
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
   drop=()=>cartridge(c.drop,find(c.drop),items[find(c.drop)])
  }else{
   // Автомат дня: тот же силуэт, что у настоящего внутри.
   marquee(1.09,1.44,.38)
   showcase(.23,1.42,1.16)
   for(let j=0;j<2;j++){
    const y=j?-.22:.36;shelf(y,1.42)
    for(let i=0;i<3;i++){const n=j*3+i,x=(i-1)*.44;const p=good(null,n,null);p.position.set(x,y+.18,F+.17);p.scale.setScalar(1.1);g.add(p);price(x,y-.052,.35,null,n)}
   }
   pane(0,.23,F+.36,1.42,1.16)
   box(-.3,-.62,F+.03,.82,.17,.06,0xa8131c,.04,'paint')
   plate(-.3,-.62,F+.066,.76,.13,(a,w,h)=>text(a,'▼  取货口  ▼',w/2,h*.55,h*.72,'#fff6e2',w*.94,'sans-serif'))
   payment(-.78)
   bay(-.3,-1.02,.78,.42,'请取走您的商品')
  }
  // Выдача: товар появляется в окне, отскакивает и выезжает к игроку.
  if(c.drop&&drop){
   const parcel=drop();parcel.userData={};g.add(parcel)
   const open=Math.PI*.42
   g.userData.animate=t=>{
    if(knob)knob.rotation.z=-Math.min(1,t/.34)*Math.PI*2
    const u=Math.max(0,(t-.26)/.74),out=Math.max(0,(u-.45)/.55),ease=out*out*(3-2*out)
    if(flap)flap.rotation.x=-open*Math.min(1,Math.max(0,(t-.3)/.2))
    parcel.visible=t>.26
    const fall=Math.min(1,u/.45)
    const jump=Math.abs(Math.sin(fall*Math.PI*1.5))*(1-fall)*.16
    parcel.position.set(outlet[0]*(1-ease),outlet[1]+.02+jump+ease*.5,F+.2+ease*.78)
    parcel.scale.setScalar(.66+.84*ease)
    parcel.rotation.set(0,id==='memory'?0:(1-ease)*-.5,id==='digital'?(1-u)*-9:id==='memory'?(1-u)*5:(1-fall)*.35)
   }
  }
  return g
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
 return async function(mount,code,ready){
  const cab=typeof code==='object'

  const canvas=document.createElement('canvas')
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl)return
  const T=await library().catch(()=>null)
  if(!T||!mount.isConnected){gl.getExtension('WEBGL_lose_context')?.loseContext();return}
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  renderer.setSize(cab?720:480,cab?900:480,false)
  renderer.outputEncoding=T.sRGBEncoding
  const camera=new T.PerspectiveCamera(34,cab?.8:1,.1,12)
  camera.position.z=cab?6.3:4.25
  const scene=new T.Scene(),obj=cab?cabinet(T,code):sculpt(T,code)
  const sun=new T.DirectionalLight(0xfff2de,2.1)
  sun.position.set(-3,5,4)
  scene.add(obj,sun,new T.HemisphereLight(0xe6f6ff,0x8286bc,1.35))
  obj.rotation.x=.15;obj.rotation.y=-.22
  const render=()=>renderer.render(scene,camera)
  if(cab){
   obj.rotation.set(.07,code.drop?-.09:REST,0)
   const dim={night:.55,blackout:.28,sunset:.85}[code.light]||1
   sun.intensity=.95*dim;scene.children[2].intensity=.62*dim
   if(code.light==='sunset')sun.color.set(0xffc08a)
   if(code.light==='night')sun.color.set(0x9fb4ff)
   scene.environment=studio(T,renderer,code.light)
   const edge=new T.DirectionalLight(code.id==='zero'?0xff5566:0xb5eeff,.9)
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
    const hit=ray.intersectObjects(obj.children,true).find(h=>h.object.userData.code||!h.object.material.transparent)
    const codeHit=hit?.object.userData.code
    if(codeHit)code.pick(codeHit)
   }
   const still=matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('#device.still19')
   const start=performance.now()
   function frame(now){
    const t=still?1:Math.min(1,Math.max(0,now-start)/(code.drop?1150:550))
    if(code.drop)obj.userData.animate(t)
    else obj.rotation.y=REST-.47*(1-t)**3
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
   obj.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()});scene.environment?.dispose()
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
