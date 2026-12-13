// Orthographic island panorama. The sky, shore and foliage are cached separately.
// The ocean samples the sky and city in horizontal slices at varying depths.
function makeBay17(canvas,thumb=false){
 const ctx=canvas.getContext('2d',{alpha:false})
 const layer=()=>document.createElement('canvas'), sky=layer(),palms=layer(),cloud=layer(),ref=layer()
 let cloudMap,cloudKey,w,h,H,S,X,Y,L,light,key='',sea,air,star,night,wet
 const tau=Math.PI*2,sin=Math.sin,cos=Math.cos,clamp=x=>Math.min(1,Math.max(0,x))
 const rand=(n=745)=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 const r=rand(),data=Float32Array.from({length:65536},r)
 function noise(x,y){
  let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b
  u=u*u*(3-2*u);v=v*v*(3-2*v)
  let i=(a+256*b)&65535
  return (data[i]*(1-u)+data[(i+1)&65535]*u)*(1-v)+(data[(i+256)&65535]*(1-u)+data[(i+257)&65535]*u)*v
 }
 const rgb=s=>s.match(/../g).map(x=>parseInt(x,16))
 const color=a=>'rgb('+a.map(Math.round)+')'
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 // Zenith, upper sky, low sky, horizon, cloud shadows, cloud tops, deep water, ridges, foliage
 const stops=[
 [0,'030b29 141d5a 353481 9a69ab 282960 616696 032355 131a42 020e24'],
 [5,'081135 35377c 865590 ffa485 55396a b47893 052950 1a2954 030f25'],
 [6.5,'254a96 948ac4 fba384 ffe59f da7482 fff2ca 065777 614969 172048'],
 [8,'0764b3 52c7f7 fde7ba fffae1 9baacd fffbed 00788c 346688 053d47'],
 [12,'0046aa 009eed 6de2ff e5fcff 79b9e2 ffffff 0062a1 096489 003b4e'],
 [16,'0750a2 30a8ed a7e7fa fff8c7 759acb fffbe1 03689b 205e85 063950'],
 [17.5,'1c398c 9886cf ff967f ffd875 a75680 ffe2a3 144687 4f406b 111f46'],
 [18.5,'132668 63499c f06580 ffaf53 75315d ffab76 102865 352452 0b163a'],
 [19.5,'040e36 272571 854184 fc906e 432361 a95792 09184e 23194d 050c2b'],
 [21,'030b29 141d5a 353481 9a69ab 282960 616696 032355 131a42 020e24'],
 [24,'030b29 141d5a 353481 9a69ab 282960 616696 032355 131a42 020e24']
 ].map(([t,s])=>[t,s.split(' ').map(rgb)])
 function gradient(c,a,b,pairs){
  const g=c.createLinearGradient(0,a,0,b)
  for(const [k,col] of pairs)g.addColorStop(k,col)
  return g
 }
 function glow(c,x,y,r,col,alpha=1){
  let g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,'transparent')
  c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function disk(c,x,y,s,col){c.beginPath();c.arc(x,y,s,0,tau);c.fillStyle=col;c.fill()}
 function poly(c,col,...pts){
  c.fillStyle=col;c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill()
 }
 function clouds(){
  let W=cloud.width=Math.min(560,Math.round(w*.65)),B=cloud.height=Math.max(50,Math.round(H*.56))
  const c=cloud.getContext('2d'),im=c.createImageData(W,B)
  if(cloudKey!==W+":"+B){
   cloudKey=W+":"+B
   cloudMap=new Float32Array(W*B*2)
   for(let j=0;j<B;j++)for(let i=0;i<W;i++){
   let x=i/W,y=j/B,d=1/(1.65-y),a=x*4.6*d,b=y*6*d,f=0,k=1
   for(let z=0;z<7;z++){f+=noise(a+11,b+36)*k;k*=.55;a=a*2.08+3;b=b*2.08-7}
   let pos=(i+j*W)*2;cloudMap[pos]=f;cloudMap[pos+1]=noise(a/42,b/42)
   }
  }
  for(let j=0;j<B;j++)for(let i=0;i<W;i++){
   let x=i/W,y=j/B,f=cloudMap[2*(i+j*W)]
   let q=clamp((f-1.13+wet*.28+Math.abs(x-.5)*.23)*4.3)*clamp((1-y)*9)
   let m=clamp(.24+1.6*(cloudMap[2*(i+j*W)+1]-.45)*.34+(f-1.16)*1.24+(1-y)*.27)
   if(!wet)m=clamp(m+.25)
   const pos=4*(i+W*j)
   for(let n=0;n<3;n++)im.data[pos+n]=L[4][n]+(L[5][n]-L[4][n])*m
   im.data[pos+3]=255*q*(wet?.91:.68)
  }
  c.putImageData(im,0,0)
 }
 function build(hour,weather){
  wet=weather/2
  let j=stops.findIndex(v=>v[0]>hour),[a,p]=stops[j-1],[b,q]=stops[j]
  light=clamp(Math.min(hour-5,20-hour)*.61)
  night=hour<5.6||hour>19.3
  L=p.map((v,i)=>{
   let m=mix(v,q[i],(hour-a)/(b-a)),grey=(m[0]+m[1]+m[2])/3
   return mix(m,[grey*.48,grey*.63,grey*.76],wet*.85)
  })
  let c=sky.getContext('2d'),g=L.map(color)
  c.fillStyle=gradient(c,0,H,[[0,g[0]],[.44,g[1]],[.79,g[2]],[1,g[3]]]);c.fillRect(0,0,w,H)
  let rng=rand(123)
  if(light<1)for(let i=0;i<290;i++){
   c.globalAlpha=rng()*(1-light)*(1-wet)*.96
   disk(c,rng()*w,rng()*H*.77,rng()*1.7*S,'white')
  }
  c.globalAlpha=1
  let phase=night?((hour+5)%24)/11:(hour-5.6)/13.7
  X=w*(.29+.44*phase);Y=H*(.97-.55*sin(Math.PI*phase))
  const radius=S*(night?27:33)
  star=night?'#e6faff':'#ffffe4'
  c.globalAlpha=1-wet*.94
  c.globalCompositeOperation='lighter'
  glow(c,X,Y,S*270,night?'#4c9aff':'#ffb33a',night?.4:.5)
  glow(c,X,Y,radius*2.3,star,.72)
  c.globalCompositeOperation='source-over'
  disk(c,X,Y,radius,star)
  if(night)for(let i=0;i<36;i++){let a=rng()*tau,d=rng()*.78*radius;disk(c,X+cos(a)*d,Y+sin(a)*d,rng()*.18*radius,'#5daadd1c')}
  c.globalAlpha=1
  clouds();c.drawImage(cloud,0,0,w,H)
  if(!night&&hour>6&&hour<19)glow(c,X,Y,radius*3,'#fff7a4',.36*(1-wet))
  for(let j=0;j<4;j++){
   let col=mix(L[3],L[7],.28+.18*j)
   c.fillStyle=gradient(c,H-104*S,H,[[0,color(col)],[1,color(mix(col,L[3],.24))]])
   c.beginPath();c.moveTo(0,H)
   for(let x=0;x<=w+2;x+=1){
    let u=x/w,t=u*8+27*j,amp=.24+Math.abs(u-.57)*1.65
    let n=noise(t,18)+.36*noise(t*2,14)+.13*noise(t*8,6)+.06*noise(t*32,57)+.028*rng()
    c.lineTo(x,H-S*(amp*(119-16*j)*n-j*10))
   }
   c.lineTo(w,H);c.fill()
  }
  const lamp=clamp((.9-light)*2+wet*.36+(hour>=17.5&&hour<=19.5?.7:0))
  // Lingshui waterfront, hotels and curved glass sails.
  c.save();c.translate(0,H);c.scale(S,S)
  for(let n=0;n<52;n++){
   let x=rng()*w/S*.44,b=4+rng()*15,h=(8+rng()*63)*(1-x*S/w*1.78)
   let rgb=mix(L[8],L[7],rng()*.7+.27)
   c.fillStyle=color(rgb);c.fillRect(x,-h,b,h)
   c.fillStyle='#bdedff47';c.fillRect(x,-h,b,1);c.fillRect(x+b-2,-h,2,h)
   for(let y=-h+3;y<0;y+=4)for(let u=x+2;u<x+b-2;u+=4){
    c.fillStyle=rng()<lamp*.66?(rng()<.66?'#ffe593':'#ffac72'):'#aaf5ff50';c.fillRect(u,y,1.9,1.6)
   }
  }
  for(let [x,z] of [[.103,1.12],[.168,.84],[.223,.58]]){
   c.save();c.translate(w*x/S,0);c.scale(z,z);c.beginPath();c.moveTo(-20,0);c.quadraticCurveTo(-14,-83,18,-122);c.quadraticCurveTo(9,-61,24,0);c.closePath();c.clip()
   c.fillStyle=gradient(c,-122,0,[[0,color(mix(L[2],L[7],.38))],[1,g[8]]]);c.fillRect(-21,-124,49,126)
   for(let y=-120;y<0;y+=4){c.fillStyle=rng()<lamp*.21?'#ffcd76':'#b8e4ff6b';c.fillRect(-20,y,46,1.4)}
   c.fillStyle='#04163370';c.fillRect(3,-120,18,120);c.fillStyle=lamp?'#7ceaff':'#d5faff';c.fillRect(11,-120,1.7,120)
   c.restore()
  }
  c.restore()
  for(let j=0;j<2;j++){
   c.fillStyle=color(mix(L[8],L[7],j?.15:.37))
   c.beginPath();c.moveTo(0,H)
   for(let i=0;i<=w;i++){
    let u=i/w,t=clamp(j?1-u*2.15:1-(1-u)*3.65)
    c.lineTo(i,H-S*(t>0?t*(j?13:59)+Math.min(1,t*3)*(11*noise(u*48,6)+rng()*8):0))
   }c.lineTo(w,H);c.closePath();c.fill()
  }
  c.save();c.translate(w*.834,H-21*S);c.scale(S,S)
  poly(c,'#f3e5d6',-7,1,-4,-31,4,-31,7,1);poly(c,'#587097',2,1,1,-31,4,-31,7,1)
  poly(c,'#f14531',-5,-14,5,-14,6,-6,-6,-6)
  c.fillStyle='#172648';c.fillRect(-7,-31,14,3);c.fillRect(-5,-41,10,10)
  poly(c,'#d6372e',-8,-40,0,-48,8,-40)
  c.fillStyle='#fff4a8';c.fillRect(-3,-39,6,7)
  if(lamp)glow(c,0,-36,23,'#ffb637',.88)
  c.restore()
  for(let i=0;i<95;i++){
   let x=rng()*w
   if(x/w>.46&&x/w<.78)continue
   c.globalAlpha=lamp;glow(c,x,H-4*S,7*S,'#ff922d',.87);disk(c,x,H-4*S,1.4*S,'#ffef9a')
  }
  c.globalAlpha=1
  air=g[3];sea=gradient(ctx,H,h,[[0,color(mix(L[3],L[6],.44))],[.34,color(mix(L[6],L[1],.26))],[1,color(mix(L[8],L[6],.48))]])
  foliage()
 }
 function foliage(){
  let c=palms.getContext('2d'),rng=rand(827)
  c.clearRect(0,0,w,h)
  function leaf(x,y,ang,size){
   c.save();c.translate(x,y);c.rotate(ang);c.scale(size,size)
   for(let j=-1;j<=1;j+=2){
    for(let i=0;i<62;i++){
     let u=i/62,ax=260*u,ay=94*u*u-54*u,k=(.17+Math.pow(sin(u*3.13),.7))*(.53+rng()*.5),len=k*70
     let dx=24+u*42+j*-15,dy=j*len+16
     c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(ax+dx*.32,ay+dy*.66,ax+dx,ay+dy+9);c.quadraticCurveTo(ax+dx*.3+9,ay+dy*.47,ax+8,ay);c.fillStyle=color(mix(L[8],L[7],.05+rng()*.35))
     c.fill()
    }
   }
   c.beginPath();c.moveTo(-14,3);c.quadraticCurveTo(100,-30,258,41);c.quadraticCurveTo(100,-23,-14,8);c.fillStyle=color(L[8]);c.fill()
   c.restore()
  }
  for(let j=0;j<2;j++){
   c.save();c.translate(j?w:0,0);c.scale((j?-1:1)*S,S)
   let z=j?.76:1
   for(let [a,m] of [[.15,1.26],[1.55,1.19],[.94,1.19],[.52,1.22],[1.24,.82],[-.16,1.5]])leaf(-25,-20,a,m*z)
   c.restore()
  }
 }
 function junk(c,x,y,size,t){
  c.save();c.translate(x,y);c.scale(size,size);c.rotate(.029*sin(t*1.4))
  poly(c,'#13223c',-49,-11,48,-10,33,1,-32,1)
  poly(c,'#c2662d',-47,-10,45,-10,38,-7,-43,-7)
  c.fillStyle='#202743';c.fillRect(-24,-17,41,9);c.fillStyle='#ffe39c';for(let i=-21;i<16;i+=6)c.fillRect(i,-15,4,4)
  for(let [a,z] of [[4,1],[-29,.62]]){
   c.save();c.translate(a,-16);c.scale(z,z);c.fillStyle='#291d30';c.fillRect(-1,-72,2,76)
   for(let i=0;i<8;i++){
    let u=i/8,v=u+.125,b=u=>19+sin(u*2.9)*18
    poly(c,i%2?'#ee5020':'#ff7030',-4-u*6,-66+65*u,b(u),-75+70*u,b(v),-76+70*v,-4-v*6,-67+65*v)
    poly(c,'#8e16216b',-4-u*6,-66+65*u,b(u),-75+70*u,-4-v*6,-67+65*v)
   }c.restore()
  }
  c.restore()
 }
 return (ratio,hour,weather,t)=>{
  const id=[ratio,hour,weather].join(':')
  if(id!==key){
   if(!key||w!==Math.round(h*ratio)){
    h=canvas.height=thumb?Math.min(canvas.height,480):Math.round(Math.min(1480,1200/ratio))
    w=canvas.width=Math.round(h*ratio)
    S=Math.min(w/690,h/760)
    H=Math.floor(h*(ratio<.86?.496:.59))
    sky.width=ref.width=palms.width=w;sky.height=ref.height=H;palms.height=h
   }
   build(hour,weather);key=id
  }
  let c=ctx,rng=rand(178),k=ref.getContext('2d')
  k.drawImage(sky,0,0)
  if(light<.8)for(let i=0;i<58;i++){
   let x=rng()*w,y=rng()*H*.69
   k.globalAlpha=(1-light)*(.5+.5*sin(t*2+i))*(1-wet)
   disk(k,x,y,S*1.35,'#d9faff')
  }
  k.globalAlpha=1
  let shipX=(((t*.012+.48)%1.3)-.15)*w,shipY=H+S*(86+1.6*sin(t*1.8))
  c.drawImage(ref,0,0);c.fillStyle=sea;c.fillRect(0,H,w,h-H)
  // Reflected strips grow with distance from the shore.
  c.save();c.translate(0,2*H);c.scale(1,-1)
  for(let y=0;y<Math.min(h-H,H);){
   let u=y/H,z=1+Math.floor(u*6),v=sin(233*u-t*2)+sin(76*u+t*1.6)+sin(378*u+t)
   let sy=Math.max(0,Math.min(H-z,H-y-z+Math.round(v*(1+u*21))))
   let dx=v*(1+u*19)*S
   c.globalAlpha=(1-u)*(.5+.05*v)*(1-.5*wet)
   c.drawImage(ref,0,sy,w,z,dx-26,H-y-z,w+52,z);y+=z
  }c.restore()
  for(let i=0;i<1480;i++){
   let u=rng()**1.65,y=H+u*(h-H),x=rng()*w
   let f=sin(i*18+t*(1.1+u))*.5+.5
   x+=sin(t*.72+i)*S*(2+u*11)
   let s=S*(2+rng()*24)*(u*1.3+.38),spec=Math.abs(x-X)<S*(8+u*147)*rng()
   c.fillStyle=spec?star:i%4?'#d8fbff':'#051e4d'
   c.globalAlpha=f*(spec?.97*(1-wet*.76):.06+rng()*.22)
   c.fillRect(x,y,s,(1+u*2)*S)
  }
  c.globalAlpha=1
  for(let i=0;i<6;i++){
   let x=((.61+.022*t+.034*i)%1.3-.15)*w,y=H*.65+S*(sin(i*4)*16-i*6+sin(t+i)*4),a=S*(6+3*sin(i*3)),z=sin(t*3+i*1.7)
   c.beginPath();c.moveTo(x-a,y+z*a*.41);c.quadraticCurveTo(x-a*.35,y-a*.4,x,y);c.quadraticCurveTo(x+a*.54,y-a*.52,x+a,y+z*a*.35);c.strokeStyle=color(L[8]);c.lineWidth=S*1.8;c.stroke()
  }
  c.save();c.translate(0,shipY*2);c.scale(1,-1);c.globalAlpha=.22
  junk(c,shipX,shipY,S*.83,t);c.restore()
  for(let i=0;i<25;i++){
   c.fillStyle=color(L[6]);c.globalAlpha=.28
   c.fillRect(shipX+(-36+15*sin(i+t))*S,shipY+i*3*S,68*S,(1+sin(t*2+i))*S)
  }
  c.globalAlpha=1;junk(c,shipX,shipY,S*.83,t)
  if(light<.8||hour>=17.5){
   for(let n=0;n<145;n++){
    let u=rng()**2,x=[.053,.14,.208,.269,.834][n%5]*w+S*(rng()-.5)*(7+u*24)
    c.globalAlpha=(1-u)*(.3+.23*sin(n+t*2.6));c.fillStyle=n%3?'#ffc164':'#98ebff'
    c.fillRect(x,H+S*195*u,2+9*S*rng(),1.7*S)
   }c.globalAlpha=1
  }
  c.drawImage(palms,0,0)
  if(weather===2){
   c.lineWidth=S*1.35
   for(let j=0;j<3;j++){
    c.strokeStyle=['#d9f7ff42','#daf6ff7f','#cbedff9c'][j];c.beginPath()
    for(let i=0;i<160-j*57;i++){
     let u=(rng()+t*(.68+j*.52))%1,x=((rng()-.19*u+1)%1)*w,y=u*(h+60)-60,a=(7+j*12)*S
     c.moveTo(x,y);c.lineTo(x-.19*a*w/h,y+a)
    }c.stroke()
   }
   for(let i=0;i<68;i++){
    let x=rng()*w,y=H+rng()*(h-H),a=(rng()+t*1.55)%1
    c.globalAlpha=(1-a)*.69;c.beginPath();c.ellipse(x,y,13*S*a,2.1*S*a,0,0,tau);c.stroke()
   }c.globalAlpha=1
  }
 }
}
