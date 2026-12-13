// Parametric trophy meshes, local coordinates in the display case.
function trophyMesh(id){
 const sin=Math.sin,cos=Math.cos,PI=Math.PI,tau=PI*2
 const G=[1,.68,.15],S=[.82,.92,1],N=[.04,.11,.22],J=[.025,.86,.64],R=[1,.105,.05],B=[.04,.65,1],V=[.65,.26,1],D=[.45,.19,.035]
 let data=[]
 const sub=(a,b)=>a.map((v,i)=>v-b[i])
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
 const unit=a=>a.map(x=>x/(Math.hypot(...a)||1))
 const tri=(c,p,q,r,n,m,s)=>{
  let h=n||unit(cross(sub(q,p),sub(r,p)))
  data.push(...p,...h,...c,...q,...(m||h),...c,...r,...(s||h),...c)
 }
 function quad(c,p,q,r,s,n,m,o,l){tri(c,p,q,r,n,m,o);tri(c,p,r,s,n,o,l)}
 function revolve(c,profile,sides=64,off=0,z=0){
  for(let j=1;j<profile.length;j++){
   let [y0,r0]=profile[j-1],[y1,r1]=profile[j]
   const f=(x,y,r)=>[sin(x)*r,y,z+cos(x)*r]
   const n=x=>unit([(y1-y0)*sin(x),r0-r1,(y1-y0)*cos(x)])
   for(let i=0;i<sides;i++){
    let a=i*tau/sides+off,b=a+tau/sides,h=sides>18?n(a):n((a+b)/2),k=sides>18?n(b):h
    quad(c,f(a,y0,r0),f(b,y0,r0),f(b,y1,r1),f(a,y1,r1),h,k,k,h)
   }
  }
 }
 function tube(c,path,r0=.04,steps=48){
  let prev
  for(let i=0;i<=steps;i++){
   let t=i/steps,p=path(t),dir=unit(sub(path(t+.0002),path(t-.0002))),u=unit(cross(dir,[0,0,1])),v=cross(dir,u)
   let ring=Array.from({length:13},(_,j)=>{
    let n=u.map((a,k)=>a*cos(tau*j/12)+v[k]*sin(tau*j/12))
    return [p.map((a,k)=>a+r0*n[k]),n]
   })
   if(prev)for(let j=0;j<12;j++){
    const [[a,h],[b,k],[d,l],[e,m]]=[prev[j],prev[j+1],ring[j+1],ring[j]]
    quad(c,a,b,d,e,h,k,l,m)
   }
   prev=ring
  }
 }
 function loop(c,y,r,z=0,w=.04,angle=0,tilt=0){
  tube(c,t=>{let x=r*cos(t*tau),b=r*sin(t*tau)
   return [x*cos(angle)-b*cos(tilt)*sin(angle),y+x*sin(angle)+b*cos(tilt)*cos(angle),z+b*sin(tilt)]},w,80)
 }
 function orb(c,x,y,z,r){
  let p=data.length
  revolve(c,Array.from({length:19},(_,i)=>[y-r*cos(PI*i/18),r*sin(PI*i/18)]),36,0,z)
  for(let j=p;j<data.length;j+=9)data[j]+=x
 }
 function star(c,x,y,z,r,l=5){
  const pt=(i,d)=>[x+r*(i%2?.49:1)*sin(i*PI/l),y+r*(i%2?.49:1)*cos(i*PI/l),z+d]
  for(let i=0;i<l*2;i++){
   tri(c,[x,y,z+r*.38],pt(i+1,.035),pt(i,.035))
   tri(c,[x,y,z-r*.38],pt(i,-.035),pt(i+1,-.035))
   quad(D,pt(i,.035),pt(i+1,.035),pt(i+1,-.035),pt(i,-.035))
  }
 }
 const metal=[G,S,G,S,G,G][id],accent=[J,B,R,V,B,R][id]
 revolve(N,[[-1.14,0],[-1.14,.63],[-1.09,.68],[-1.04,.68],[-1,.61],[-.84,.55],[-.79,.53],[-.79,0]],12,PI/12)
 revolve(metal,[[-1.1,.686],[-1.07,.7],[-1.03,.7],[-1.01,.64]],12,PI/12)
 revolve(accent,[[-1,.617],[-.963,.607]],12,PI/12)
 revolve(metal,[[-.84,.59],[-.79,.59],[-.74,.52],[-.74,0]],48)
 revolve(N,[[-.74,.48],[-.69,.41],[-.69,0]])
 revolve(metal,[[-.7,.426],[-.65,.41],[-.63,.3],[-.63,0]])
 for(let i=0;i<3;i++)star(i===1?G:S,(i-1)*.17,-.906,.575,.063)
 if(id===0){
  // Jade compass
  for(let d of [-1,1])tube(G,t=>[d*(.21+.54*t),-.65+.64*t+.06*sin(PI*t),0],.065)
  loop(G,.29,.79,0,.053);loop(J,.29,.681,0,.1);loop(G,.29,.575,0,.028)
  for(let j=0;j<24;j++){let a=tau*j/24;orb(G,.69*sin(a),.29+.69*cos(a),.091,j%6?.026:.056)}
  star(G,0,.29,0,.62,4);orb(J,0,.29,.198,.125)
 }else if(id===1){
  // Six-sided ice crystal
  revolve(S,[[-.65,.31],[-.52,.32],[-.46,.23],[-.46,0]])
  revolve(B,[[-.54,.18],[.05,.52],[.71,.46],[1.13,0]],6)
  for(let d of [-1,1])for(let i=0;i<3;i++){
   let x=.7-.1*i
   tube(i===1?G:S,t=>[d*(.13+x*t),-.58+t*(1.14-i*.18),.18+.25*sin(t*PI)],.042)
  }
  loop(S,.27,.27,.474,.027);star(G,0,.27,.49,.23,6)
 }else if(id===2){
  // Three levels of the red pavilion
  let y=-.62
  for(let j=0;j<3;j++){
   let w=.73-j*.14
   revolve(R,[[y,w*.67],[y+.33,w*.63]],8,PI/8)
   for(let m=0;m<8;m++){let a=m*PI/4+PI/8;tube(G,t=>[w*.66*sin(a),y+t*.34,w*.66*cos(a)],.025,3)}
   revolve(G,[[y+.24,0],[y+.287,w],[y+.36,w*1.04],[y+.347,w*.92]],8,PI/8)
   revolve(N,[[y+.34,w*.94],[y+.39,w*.63],[y+.53,w*.29],[y+.54,0]],8,PI/8)
   for(let m=0;m<8;m++){let a=m*PI/4+PI/8,r=w*1.04;orb(G,r*sin(a),y+.36,r*cos(a),.049)}
   y+=.424
  }
  revolve(G,[[.68,.18],[.85,.08],[1.12,0]]);orb(R,0,.96,0,.091)
 }else if(id===3){
  // Violet satellite
  revolve(S,[[-.66,.34],[-.53,.19],[-.35,.1],[-.26,.25]])
  orb(V,0,.29,0,.552)
  for(let i=0;i<2;i++)loop(i?G:S,.29,.886,0,.032,i?-.56:.56,1.13)
  loop(S,.29,.56,0,.018,.43,1.56)
  orb(G,.746,.743,0,.134);orb(S,-.752,-.164,0,.102)
  star(G,0,.29,.565,.248)
 }else if(id===4){
  // Winged five-point star
  revolve(B,[[-.67,.3],[-.46,.15],[.17,.08]])
  star(G,0,.45,0,.675);star(B,0,.45,.21,.34)
  for(let d of [-1,1])for(let i=0;i<4;i++){
   let x=d*(1.03-.11*i),y=.61-i*.24
   let a=[0,-.58,.04],b=[x,y,0],c=[x*.87,y-.29,0],mid=[x*.5,(y-.8)*.5,.145]
   tri(i===0?G:S,a,b,mid);tri(S,b,c,mid);tri(i===0?G:S,c,a,mid);tri(G,a,c,b)
  }
 }else{
  // Twin handled championship chalice
  for(let d of [-1,1]){
   tube(G,t=>[d*(.51+.48*Math.sin(Math.PI*t)*(.52+.68*t)),.065+.69*t+.266*sin(PI*t*1.72)*t+.15*t,0],.068)
   orb(G,d*.56,.116,0,.092)
  }
  revolve(G,[[-.65,.38],[-.59,.34],[-.53,.23],[-.42,.145],[-.21,.13],[-.16,.23],[-.1,.22],[0,.38],[.13,.54],[.34,.634],[.87,.70],[.91,.739],[.98,.739],[1,.695],[.98,.65],[.88,.63],[.43,.50],[.3,0]])
  revolve(R,[[-.47,.154],[-.435,.169],[-.343,.148],[-.32,.14]])
  revolve(G,[[.774,.704],[.79,.715],[.83,.71]])
  loop(G,.42,.285,.625,.03);orb(N,0,.42,.612,.266);star(G,0,.42,.88,.217)
  for(let d of [-1,1])for(let i=0;i<5;i++){let a=.39+i*.18;orb(G,d*.57*sin(a),.16+i*.09,.61*cos(a)+.04,.047)}
 }
 return new Float32Array(data)
}

function prizeRenderer(canvas){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:true,preserveDrawingBuffer:true})
 if(!gl)return null
 const pr=gl.createProgram()
 function shader(t,src){
  const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(pr,s);gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,`attribute vec3 p,n,c;
 varying vec3 normal,col,world;
 uniform vec2 rot;
 void main(){
 float a=rot.x,b=rot.y;
 mat3 m=mat3(1.,0.,0.,0.,cos(b),sin(b),0.,-sin(b),cos(b))*mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a));
 world=m*p;normal=m*n;col=c;
 gl_Position=vec4(.758*world.xy,-.45*world.z,1.-.105*world.z);
 }`)
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec3 normal,col,world;
 float bar(float x,float pos,float w){return 1.-smoothstep(w*.66,w,abs(x-pos));}
 void main(){
 vec3 N=normalize(normal),V=normalize(vec3(0.,0.,9.5)-world);
 if(dot(N,V)<0.) N=-N;
 vec3 R=reflect(-V,N);float h=R.y+.08*R.x;
 float sheen=pow(1.-max(0.,dot(N,V)),3.);
 float sky=.26+.56*smoothstep(-.12,.6,h)+.46*bar(h,-.36,.17)
  +.79*bar(h,.39,.08)+.37*bar(h,-.72,.09);
 float light=bar(R.x,-.6,.17)+bar(R.x,.53,.08)+.62*bar(R.x,.86,.086);
 float glint=pow(max(0.,dot(R,normalize(vec3(-.6,.67,.44)))),34.);
 float lambert=.16+.4*max(0.,dot(N,vec3(-.54,.66,.5)));
 vec3 gold=col*(.82*sky+lambert+light*.75);
 vec3 shine=(.1+col*.9)*(light*.67+glint*2.8+sheen*.64)+vec3(.9,.92,1.)*(glint*.83+bar(h,.47,.032)*.29);
 gl_FragColor=vec4(pow(gold+shine,vec3(.91)),1.);
 }`)
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr))
 gl.useProgram(pr);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0)
 const rot=gl.getUniformLocation(pr,'rot'),buf=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buf)
 ;['p','n','c'].forEach((k,i)=>{let loc=gl.getAttribLocation(pr,k);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,36,i*12);gl.enableVertexAttribArray(loc)})
 let prev=-1,count
 return (id,a=0,b=.1)=>{
  if(prev!==id){let data=trophyMesh(id);count=data.length/9;gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);prev=id}
  gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform2f(rot,a,b);gl.drawArrays(gl.TRIANGLES,0,count)
 }
}
