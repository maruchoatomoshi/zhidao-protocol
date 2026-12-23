"use strict";
// Perspective renderer for the Protocol 60 studio. World Y is up, +Z faces the audience.
// Surfaces are drawn from the back wall towards the camera. No textures or GPU extensions.
(() => {
  const {sin,cos,PI,min,max} = Math;
  const tau = PI*2;
  const clamp = (x,a,b) => max(a,min(x,b));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const gold = ["#7b3708","#ffc14b","#fffad0","#d68711","#ffe37b","#8c4909"];
  const silver = ["#29518c","#8bbef9","#fff","#6795d2","#b4e5ff","#234688"];
  const bronze = ["#67201a","#da7436","#ffdfac","#a1431d","#ffb077","#722214"];
  const steel = ["#020d28","#1154a0","#296bc2","#071c49","#01082a","#1454ab","#051633"];
  const lit = ["#047dda","#adfcff","#43d5ff","#1585ff"];
  const ruby = ["#8f1044","#ff8291","#ff2856","#97112f"];

  function paint(ctx, width, height, state, seconds, orbit, animate) {
    const lobby = state.mode === "lobby", awards = state.mode === "awards";
    const wide = width/height;
    const scale = min(height,width/(awards?1.35:1.08));
    const time = animate ? seconds : 0;
    const angle = clamp(orbit + (lobby ? .25 : awards ? .105 : .055)*sin(time*.54),-.58,.58);
    const radius = 12.5, eye = lobby ? 4.5 : awards ? 4.1 : 3.7;
    const target = lobby ? 2.35 : awards ? 2.75 : 2.85;
    const pitch = Math.atan2(eye-target,radius);
    const co = cos(angle), si = sin(angle), cp = cos(pitch), sp = sin(pitch);
    const zoom = scale*(lobby ? 1.58 : awards ? 1.69 : 1.87);
    const center = height*(lobby ? .48 : .54);
    function project(x,y,z) {
      const d = radius-z*co-x*si, dy=y-eye;
      const k = zoom/max(.5,cp*d-sp*dy);
      return [width*.5+(x*co-z*si)*k,center-(dy*cp+d*sp)*k,k];
    }
    function gradient(a,b,colors) {
      const g=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
      return g;
    }
    function path(points,fill,line,size=1) {
      ctx.beginPath();
      points.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      if (fill) {ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
      if (line) {ctx.lineWidth=size;ctx.strokeStyle=line;ctx.stroke();}
    }
    function halo(p,r,c) {
      const g=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],r);
      g.addColorStop(0,c);g.addColorStop(1,"transparent");
      ctx.fillStyle=g;ctx.fillRect(p[0]-r,p[1]-r,2*r,2*r);
    }
    // Lathed surfaces, projected circular rims and camera-facing curved sides.
    function rim(x,y,z,r,start=0,length=tau,n=54) {
      const a=[];
      for(let i=0;i<=n;i++){
        const t=start+length*i/n;
        a.push(project(x+sin(t)*r,y,z+cos(t)*r));
      }
      return a;
    }
    function turn(x,z,profile) {
      const az=Math.atan2(radius*si-x,radius*co-z);
      const edge=(y,r)=>rim(x,y,z,r,az-PI/2,PI,24);
      for(let i=1;i<profile.length;i++){
        const [y0,r0]=profile[i-1], [y,r,palette]=profile[i];
        const low=edge(y0,r0),high=edge(y,r);
        const side=gradient(high[0],high[high.length-1],palette);
        path(low.concat(high.reverse()),side,side,.65);
        if (y<eye) path(rim(x,y,z,r),palette[1]);
      }
    }
    const blue="#5eeaff", yellow="#ffda68";
    const sky=gradient([0,0],[0,height],["#01051b","#0d3279","#1968ad","#031036","#02081a"]);
    ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
    const polar=(a,y,r)=>project(r*sin(a),y,-r*cos(a));
    // Curved bank of light columns and recessed LED strips.
    for(let i=-18;i<18;i++){
      const a=i*.095,b=a+.089;
      const tint=state.duel && i>=0;
      const q=[polar(a,0,9),polar(b,0,9),polar(b,9,9),polar(a,9,9)];
      if (q[0][0]>width+height || q[1][0]<-height) continue;
      path(q,gradient(q[0],q[1],tint?["#170e32","#700f45","#270b2b"]:["#020e38","#154997","#041339"]));
      path([q[0],q[3]],null,tint?"#fe5a88":"#318cf3",scale*.003);
      for (let j=0;j<4;j++){
        const y=1.2+j*1.46;
        path([polar(a+.012,y,8.96),polar(b-.012,y,8.96)],null,tint?"#ff777d":"#61baff",scale*.006);
      }
    }
    for(const y of [.5,.75,6.6,6.9,8.25]){
      path(rim(0,y,0,8.7,PI-1.67,3.34,70),null,y===6.6?yellow:"#4ebaff",scale*.006);
    }
    // Floor, radial inlays, raised centre platform.
    path(rim(0,0,0,9.4,0,tau,84),gradient([0,height*.57],[0,height],["#082b64","#031129","#104383","#010822"]));
    for(let i=0;i<36;i++)path([polar(i*tau/36,0,4),polar(i*tau/36,0,9.4)],null,"#267ac8",.8);
    for(const r of [5.5,5.7,7.25,8.5])path(rim(0,.02,0,r),null,"#409be6",scale*.005);
    turn(0,0,[[0,5.05],[.14,5.05,steel],[.2,5.05,lit],[.35,4.92,steel],[.41,4.92,gold]]);
    path(rim(0,.42,0,4.9),gradient([0,height*.55],[0,height],["#102576","#1a519c","#051536","#0c3377"]));
    for(const r of [2.7,3.85,4.55])path(rim(0,.43,0,r),null,r===3.85?yellow:"#4fb5ff",scale*.004);
    // Overhead light cones have fixed bases in world space and moving targets.
    ctx.globalCompositeOperation="lighter";
    for (const side of [-1,1]) for(let j=0;j<4;j++){
      const source=project(side*(4+j*2.45),6.9,-4+j*.9);
      const dest=project(side*(1.4+j*2.8+sin(time*.75+j)*1.2),.45,1.6);
      const color=state.duel && side>0?"#ff415393":"#50baff96";
      path([source,[dest[0]-scale*.17,dest[1]],[dest[0]+scale*.17,dest[1]]],
        gradient(source,dest,[color,"#6dadff29","#218dff05"]));
      halo(source,scale*.145,color);halo(source,scale*.035,"#ffffff");
      halo(dest,scale*.18,"#408eff52");
    }
    ctx.globalCompositeOperation="source-over";
    // A deep, 60-division clock with a live deadline.
    const cy=lobby?3.49:awards?3.85:3.52, z=-3.25;
    const R=lobby?2.48:awards?2.95:3.41;
    const face=(a,r,d=0)=>project(sin(a)*r,cy+cos(a)*r,z+d);
    function dial(r,d,color,stroke,thickness) {
      const pts=[];
      for(let i=0;i<=80;i++)pts.push(face(i*tau/80,r,d));
      path(pts,color,stroke,thickness);
    }
    const metal=gradient(face(-PI/2,R),face(PI/2,R),gold);
    dial(R+.24,-.42,"#020820",metal,scale*.024);
    dial(R+.2,0,metal,"#fff6be",scale*.005);
    dial(R+.06,.04,"#031647","#925315",scale*.009);
    dial(R,.055,gradient(face(-PI/2,R),face(PI/2,R),state.duel?
      ["#145aca","#031538","#0a1231","#601338"]:["#164e99","#071939","#0e2a65"]),"#63b5fb",scale*.006);
    const ratio=state.deadline?clamp((state.deadline-Date.now())/state.duration,0,1):1;
    for(let i=0;i<60;i++){
      const a=i*tau/60;
      path([face(a,R-.06,.08),face(a,R-(i%5?.21:.39),.08)],null,
        i>=ratio*60?"#365080":state.deadline && ratio<.26?"#ff7954":i%5?"#a2e7ff":yellow,scale*(i%5?.004:.011));
    }
    dial(R-.46,.09,null,"#5c96cd",scale*.002);
    if (lobby){
      const a=time*.45;
      path([face(a+PI,.36,.15),face(a,1.97,.15)],null,yellow,scale*.014);
      path([face(0,0,.15),face(a+2.22,1.38,.15)],null,"#fff4be",scale*.024);
      dial(.14,.2,"#ffe47a","#fff",1.5);
    }
    if (wide>2.9) {
      const haze=ctx.createLinearGradient(0,0,width,0);
      for (const [k,c] of [[0,"#010923"],[.19,"#020c3060"],[.33,"#00153400"],[.67,"#00153400"],[.81,"#020c3060"],[1,"#010923"]]) haze.addColorStop(k,c);
      ctx.fillStyle=haze;ctx.fillRect(0,0,width,height);
    }
    if (awards) {
      // The DOM keeps the accessible names, the plinths and cup live in the scene.
      const reveal=animate && state.started ? Date.now()-state.started : Infinity;
      const positions = state.places;
      const spread=min(2.85, width/scale*2.17);
      for(const rank of [2,3,1]){
        const n=positions.indexOf(rank);
        if(n<0) continue;
        const k=1-Math.pow(1-clamp((reveal-850*n)/650,0,1),3);
        if(!k)continue;
        const mat=rank===1?gold:rank===2?silver:bronze;
        const x=rank===1?0:rank===2?-spread:spread,depth=rank===1?1.12:.15;
        const full=rank===1?2.25:rank===2?1.65:1.2;
        const y=.45+full*k,r=spread*.455;
        if (k<.22) continue;
        turn(x,depth,[[.43,r],[y-.23,r,steel],[y-.14,r*1.04,mat],[y-.06,r*1.04,steel],[y,r,mat]]);
        const label=project(x,(y+.43)/2-.16,depth+r);
        ctx.textAlign="center";ctx.fillStyle="#fff3bc";
        ctx.font="italic 900 "+scale*.068+"px Arial";ctx.fillText(String(rank),label[0],label[1]);
        if (rank===1) {
          const h=y, d=depth;
          for(const sign of [-1,1]){
            const handle=[];
            for(let j=0;j<=32;j++){
              const a=j*PI/32;
              handle.push(project(sign*(.47+.7*sin(a)),h+1.66+.49*cos(a),d));
            }
            path(handle,null,"#994609",scale*.026);path(handle,null,"#ffe170",scale*.016);
          }
          turn(0,d,[[h,.61],[h+.12,.63,gold],[h+.3,.52,steel],[h+.38,.5,gold],
            [h+.5,.2,gold],[h+.92,.12,gold],[h+1.04,.36,gold],[h+1.2,.53,gold],
            [h+1.52,.72,gold],[h+2.18,.87,gold],[h+2.26,.94,gold],[h+2.32,.94,gold]]);
          path(rim(0,h+2.32,d,.87),metal,"#fff7b4",scale*.007);
          const star=[];
          for(let j=0;j<10;j++){
            const a=tau*j/10,rr=j%2?.155:.33;
            star.push(project(rr*sin(a),h+1.72+rr*cos(a),d+.83));
          }
          path(star,"#ad5a04","#fff2a6",scale*.005);
        }
      }
    } else {
      // Teams occupy opposite consoles during a duel.
      const gap=wide>2.8?4.7:3.02;
      for (const side of [-1,1]) {
        const x=side*gap,d=1.35;
        const accent=state.feedback==="right" ? ["#036b50","#abffcc","#31ff91","#008765"] : state.feedback==="wrong" || (side>0 && state.duel) ? ruby : lit;
        turn(x,d,[[.43,1],[.52,1.08,steel],[.61,1.05,accent],[.74,.88,steel],
          [1.84,.62,steel],[1.93,.76,gold],[2.05,.92,steel],[2.12,.95,accent],[2.24,.91,steel]]);
        path(rim(x,2.25,d,.80),accent[0],accent[1],scale*.005);
        for(const dx of [-.31,.31])path([project(x+dx,.76,d+.78),project(x+dx,1.84,d+.54)],null,accent[1],scale*.006);
      }
      if (lobby) {
        turn(0,2.36,[[.45,.94],[.57,1,gold],[.74,.91,steel],[1.69,.72,steel],[1.79,.8,gold],[1.95,.94,steel],[2.04,.95,gold]]);
      }
    }
  }

  // One static triangle batch per scene. The vertex shader handles the clock,
  // the contestants and the podium lift, without rebuilding geometry per frame.
  const vertexSource = `
    precision highp float;
    attribute vec3 pos, normal, color;
    attribute vec2 material;
    attribute float group;
    uniform vec3 eye, aim;
    uniform vec2 lens;
    uniform vec4 phase;
    varying vec3 vP, vN, vColor;
    varying vec2 vMat;
    void main(){
      vec3 p=pos;
      vN=normal; vColor=color; vMat=material;
      if(group>0.5 && group<4.0){
        float k=smoothstep(0.,.65,phase.z-(group-1.)*.85);
        p.y=mix(-3.0,p.y,k);
      }
      if(group>4.5 && group<7.0){
        p.y+=.055*sin(phase.x*2.6+group*3.);
        if(pos.y>2.46){
          vec2 pivot=vec2(group<5.5?-3.1:3.1,.88);
          float a=(group<5.5?.22:-.22)+.14*sin(phase.x*1.7+group);
          mat2 rotate=mat2(cos(a),-sin(a),sin(a),cos(a));
          p.xz=rotate*(p.xz-pivot)+pivot;
          vN.xz=rotate*vN.xz;
        }
      }
      if(group>7.5){
        float a=phase.x*(group<8.5?.54:.085);
        p.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*(p.xy-vec2(0.,3.5))+vec2(0.,3.5);
      }
      if(material.y>1.5 && material.y<3.0){
        if(material.x>phase.y) vColor=vec3(.055,.12,.24);
        else if(phase.y<.26) vColor=vec3(1.,.14,.045);
      }
      vP=p;
      vec3 f=normalize(aim-eye),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);
      vec3 q=p-eye;
      float z=dot(q,f);
      gl_Position=vec4(dot(q,r)*lens.x,dot(q,u)*lens.y,z*1.005-.201,z);
    }`;
  const fragmentSource = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
    #else
      precision mediump float;
    #endif
    uniform vec3 eye;
    uniform vec4 phase;
    varying vec3 vP, vN, vColor;
    varying vec2 vMat;
    const vec3 cyan=vec3(.07,.68,1.), gold=vec3(1.,.61,.12);
    float square(float x){return x*x;}
    void main(){
      vec3 p=vP,n=normalize(vN),v=normalize(eye-p);
      if(p.z>5.35 && length(p.xz)>8.) discard;
      vec3 light=normalize(vec3(-3.,8.,5.)-p);
      vec3 r=reflect(-v,n);
      float fres=pow(1.-clamp(dot(n,v),0.,1.),3.);
      float az=atan(p.x,-p.z+.0001);
      vec3 side=mix(cyan,vec3(1.,.07,.19),phase.w*smoothstep(-1.,1.,p.x));
      vec3 c=vColor;
      if(vMat.y<.5){
        float highlight=pow(max(0.,dot(reflect(-light,n),v)),40.);
        float strip=pow(abs(cos(atan(r.x,r.z+.0001)*2.+.25)),18.);
        float metal=vMat.x;
        c*=.37+.57*max(dot(n,light),0.)+metal*(.63*strip+.32*r.y+.16);
        c+=highlight*.58+fres*(side*.36+vColor*.6)+metal*strip*vec3(.27,.26,.22);
      } else if(vMat.y>2.5 && vMat.y<3.5){
        // Sweeping recessed light columns in the curved LED wall.
        float a=az*16.;
        float beam=pow(max(0.,cos(a+.4*sin(phase.x+p.y*.38))),9.);
        float panel=pow(max(0.,cos(2.*a)),36.);
        float dots=step(.79,fract(az*88.))*step(.76,fract(p.y*7.));
        c=vec3(.012,.032,.106)+side*(.09+.19*beam+.28*panel+.18*dots);
        c+=side*exp(-2.*abs(p.y-1.4))*.48;
        float cone=abs(fract(az*1.34+sin(phase.x*.75+az*4.)*.025*(7.6-p.y))-.5);
        c+=side*.48*exp(-cone*8./max(.04,7.6-p.y))/(1.+abs(p.y-7.6)*.43);
        c+=vec3(1.,1.,.96)*exp(-cone*26.-abs(p.y-7.6)*4.2);
      } else if(vMat.y>3.5 && vMat.y<4.5){
        float rad=length(p.xz);
        vec3 hit=p+r*max(0.,(-3.3-p.z)/min(-.01,r.z));
        float dial=abs(length(hit.xy-vec2(0.,3.5))-3.);
        float stripe=pow(abs(sin(az*12.)),14.);
        float shadow=exp(-square((abs(p.x)-3.1)*.82)-square((p.z-1.2)*.65));
        c=(vec3(.018,.054,.145)+side*(.11*stripe+.15*exp(-abs(rad-4.6)*4.))
          +gold*.29*exp(-dial*3.)+.07*fres)*(1.-shadow*.95);
      } else if(vMat.y>4.5){
        float d=length(p.xy-vec2(0.,3.5));
        c=vec3(.01,.035,.11)+side*(.025+.20*pow(min(1.,d/3.),4.));
      } else c*=1.15;
      gl_FragColor=vec4(c,1.);
    }`;

  function buildStudio(state){
    const vertices=[];
    const navy=[.025,.083,.22],ink=[.008,.018,.055],steel=[.19,.36,.64];
    const brass=[1,.59,.085],white=[.86,.96,1],aqua=[.17,.88,1],red=[1,.105,.25];
    const lobby=state.mode==="lobby",awards=state.mode==="awards";
    let group=0;
    function emit(p,n,color,metal,kind){vertices.push(...p,...n,...color,metal,kind,group);}
    // Revolve a profile around a vertical axis or a horizontal dial axle.
    function surface(x,y,z,ra,rb,height,col,m=.4,type=0,front=false,count=48){
      const slope=Math.atan2(ra-rb,height);
      function vertex(a,b){
        const s=sin(a),c=cos(a),r=b?rb:ra,h=b?height:0;
        const nx=s*cos(slope),ny=sin(slope),nz=c*cos(slope);
        emit(front?[x+s*r,y+c*r,z+h]:[x+s*r,y+h,z+c*r],
          front?[nx,nz,ny]:[nx,ny,nz],col,m,type);
      }
      for(let i=0;i<count;i++){
        const a=tau*i/count,b=tau*(i+1)/count;
        vertex(a,0);vertex(b,0);vertex(a,1);vertex(a,1);vertex(b,0);vertex(b,1);
      }
    }
    function lathe(x,z,rows,n=44){
      for(let i=1;i<rows.length;i++){
        const [h,r,col,m,type]=rows[i],[prev,base]=rows[i-1];
        surface(x,prev,z,base,r,h-prev,col,m,type,false,n);
      }
    }
    function orb(x,y,z,rx,ry,rz,col,m=.22,type=0){
      function point(a,b){
        const i=sin(a)*cos(b),j=sin(b),k=cos(a)*cos(b);
        emit([x+rx*i,y+ry*j,z+rz*k],[i/rx,j/ry,k/rz],col,m,type);
      }
      for(let i=0;i<20;i++)for(let j=0;j<12;j++){
        const a=i*tau/20,b=a+tau/20,u=(j-6)*PI/12,v=u+PI/12;
        point(a,u);point(b,u);point(a,v);point(a,v);point(b,u);point(b,v);
      }
    }
    function spoke(angle,start,end,w,z,col,m=0,type=1){
      const pos=(d,k)=>[sin(angle)*d+cos(angle)*k,3.5+cos(angle)*d-sin(angle)*k,z];
      const points=[pos(start,-w),pos(start,w),pos(end,w),pos(end,-w)];
      for(const i of [0,1,2,0,2,3])emit(points[i],[0,0,1],col,m,type);
    }
    surface(0,-.1,0,10,10,10,navy,0,3,false,96);
    for(const y of [.55,.8,1.5,5.8,6.1,7.8]){
      surface(0,y,0,9.86,9.86,.055,y===6.1?brass:aqua,0,1,false,96);
    }
    surface(0,0,0,10,0,0,navy,0,4);
    lathe(0,0,[[0,5.3],[.17,5.3,steel],[.22,5.3,aqua,0,1],[.36,5.12,navy],
      [.43,5.12,brass,1],[.44,0,navy,0,4]],80);
    for(const r of [2.38,3.89,4.63,4.77,6.6,7.4]){
      surface(0,r>5?.012:.452,0,r,r-.042,0,r===3.89?brass:aqua,0,1,false,88);
    }
    const dial=(z,a,b,h,col,m,type)=>surface(0,3.5,z,a,b,h,col,m,type,true,88);
    dial(-3.85,3.47,3.47,.46,navy,.68,0);
    dial(-3.39,3.47,3.36,.11,brass,1,0);
    dial(-3.28,3.36,3.30,0,[1,.89,.43],0,1);
    dial(-3.28,3.30,3.10,.06,brass,1,0);
    dial(-3.22,3.10,0,0,navy,0,5);
    dial(-3.20,2.49,2.465,0,steel,0,1);
    for(let i=0;i<60;i++)spoke(i*tau/60,i%5?2.82:2.59,3.03,i%5?.025:.068,-3.18,i%5?aqua:brass,(i+.5)/60,2);
    if(lobby){
      group=8;spoke(0,-.35,2.42,.045,-3.15,white);
      group=9;spoke(2,-.18,1.61,.094,-3.12,brass);
      group=0;orb(0,3.5,-3.08,.2,.2,.18,brass,1);
    }
    if(awards){
      for(const rank of state.places){
        group=state.places.indexOf(rank)+1;
        const x=rank===1?0:rank===2?-2.8:2.8,z=rank===1?1.2:.15;
        const h=rank===1?2.42:rank===2?1.95:1.6;
        const mat=rank===1?brass:rank===2?[.76,.84,.94]:[.88,.32,.115];
        lathe(x,z,[[.45,1.34],[.54,1.34,aqua,0,1],[h-.28,1.23,navy,.48],
          [h-.14,1.32,mat,.98],[h-.08,1.32,mat,0,1],[h,1.26,mat,1],[h,0,mat,.6]]);
        if(rank!==1)continue;
        lathe(0,z,[[h,.65],[h+.14,.68,brass,1],[h+.34,.5,ink],[h+.39,.5,brass,1],
          [h+.57,.18,brass,1],[h+.96,.14,brass,1],[h+1.1,.45,brass,1],
          [h+1.47,.71,brass,1],[h+2.25,.85,brass,1],[h+2.29,.91,white,1],
          [h+2.37,.91,brass,1],[h+2.37,.8,brass,1],[h+1.35,.3,brass,.65],[h+1.35,0,ink]]);
        for(const sign of [-1,1]){
          function handle(t,a){
            const x=sign*sin(t)*cos(a),y=cos(t)*cos(a),z0=sin(a);
            emit([sign*(.58+.58*sin(t))+.092*x,h+1.72+.49*cos(t)+.092*y,z+.092*z0],
              [x,y,z0],brass,1,0);
          }
          for(let i=0;i<24;i++) for(let j=0;j<10;j++){
            const t=PI*i/24,u=t+PI/24,a=tau*j/10,b=a+tau/10;
            handle(t,a);handle(t,b);handle(u,a);handle(t,b);handle(u,a);handle(u,b);
          }
        }
      }
    } else {
      for(const side of [-1,1]){
        const x=side*3.1;
        const accent=state.feedback==="right"?[.12,1,.54]:state.feedback==="wrong"||side===1&&state.duel?red:aqua;
        lathe(x,1.4,[[.45,1.03],[.58,1.03,steel],[.65,1.03,accent,0,1],[.77,.9,navy],
          [1.65,.64,navy,.65],[1.79,.76,brass,1],[1.94,.94,navy],[2.04,.94,accent,0,1],[2.1,.87,steel],[2.1,0,ink]]);
        if(!lobby && !state.duel)continue;
        // Two original robot contestants. The eye colour follows the podium.
        group=side<0?5:6;
        orb(x,2.33,.84,.59,.66,.42,steel,.48);
        orb(x,3.11,.88,.67,.62,.6,white,.45);
        orb(x-side*.09,3.09,1.18,.608,.454,.39,ink,.14);
        for(const sign of [-1,1]){
          orb(x+sign*.19-side*.12,3.12,1.55,.068,.133,.052,accent,0,1);
          orb(x+sign*.55,2.27,1.26,.185,.21,.23,white,.38);
          orb(x+sign*.646,3.1,.87,.105,.25,.24,accent,.45);
        }
        group=0;
      }
    }
    return new Float32Array(vertices);
  }

  function gpuRenderer(canvas){
    const gl=canvas.getContext("webgl",{alpha:false,antialias:true,depth:true});
    if(!gl)return null;
    const program=gl.createProgram();
    for(const [kind,src] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]){
      const shader=gl.createShader(kind);
      gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    for(const [key,size,offset] of [["pos",3,0],["normal",3,3],["color",3,6],["material",2,9],["group",1,11]]){
      const loc=gl.getAttribLocation(program,key);
      gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,48,offset*4);
    }
    const loc=key=>gl.getUniformLocation(program,key);
    const eye=loc("eye"),aim=loc("aim"),lens=loc("lens"),phase=loc("phase");
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(.006,.018,.074,1);
    let cached="",count=0;
    return (width,height,state,seconds,orbit,animate)=>{
      if(gl.isContextLost())throw Error("WebGL context lost");
      const key=[state.mode,state.duel,state.feedback,state.places].join("/");
      if(key!==cached){
        const mesh=buildStudio(state);
        gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
        if(gl.getError()!==gl.NO_ERROR)throw Error("WebGL buffer");
        cached=key;count=mesh.length/12;
      }
      const lobby=state.mode==="lobby",awards=state.mode==="awards";
      const t=animate?seconds:0;
      const a=clamp(orbit+(lobby ? .31 : awards ? .13 : .045)*sin(t*.59),-.55,.55);
      const radius=lobby?12.8+cos(t*.64)*.52:12.6;
      const zoom=min(height,width/(awards?1.29:lobby||state.duel?1.35:1.18))*(lobby?2.94:awards?3.25:3.59);
      const ratio=state.deadline?clamp((state.deadline-Date.now())/state.duration,0,1):1;
      const reveal=animate && state.started!=null?(Date.now()-state.started)/1000:5;
      gl.viewport(0,0,width,height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(eye,radius*sin(a),lobby?4.85:awards?4.25:3.65,radius*cos(a));
      gl.uniform3f(aim,0,lobby?2.41:awards?2.68:2.91,0);
      gl.uniform2f(lens,zoom/width,zoom/height);
      gl.uniform4f(phase,t,ratio,reveal,state.duel?1:0);
      gl.drawArrays(gl.TRIANGLES,0,count);
    };
  }

  // Reuse one canvas per surface, even when a poll replaces its host.
  function create() {
    const canvas=document.createElement("canvas");
    canvas.className="ry-world";
    canvas.setAttribute("aria-hidden","true");
    const surface=document.createElement("canvas");
    let gpu=null,attempted=false;
    const ctx=canvas.getContext("2d",{alpha:false});
    if(!ctx) return () => {};
    let host=null,state=null,frame=0,visible=true,last=-Infinity,orbit=0,drag=null;
    const start=performance.now();
    let idleTimer;
    const enabled=()=>!reduced.matches && document.documentElement.dataset.motion==="full";
    function fallback(){
      gpu=null;
      canvas.dataset.renderer="canvas";
      surface.width=surface.height=1;
    }
    surface.addEventListener("webglcontextlost",event=>{event.preventDefault();fallback();wake();});
    function draw(now) {
      frame=0;
      if(!host || !canvas.isConnected || !visible || document.hidden) return;
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(w<2 || h<2) return;
      const motion=enabled();
      if(now-last>=1000/24 || !motion){
        last=now;
        const density=min(devicePixelRatio||1,2,Math.sqrt(950000/(w*h)));
        const W=Math.round(w*density),H=Math.round(h*density);
        if(canvas.width!==W || canvas.height!==H){canvas.width=W;canvas.height=H;}
        try {
          if(!attempted){
            attempted=true;
            try{ gpu=gpuRenderer(surface); }catch(_){ fallback(); }
            canvas.dataset.renderer=gpu?"webgl":"canvas";
          }
          const elapsed=(now-start)/1000;
          if(gpu){
            try{
              if(surface.width!==W || surface.height!==H){surface.width=W;surface.height=H;}
              gpu(W,H,state,elapsed,orbit,motion);
              ctx.drawImage(surface,0,0);
            }catch(_){ fallback(); }
          }
          if(!gpu) paint(ctx,W,H,state,elapsed,orbit,motion);
          host.classList.add("ry-spatial");
        } catch (_) {
          host.classList.remove("ry-spatial");
          canvas.remove();
          return;
        }
      }
      if(motion) frame=requestAnimationFrame(draw);
      else if(state.deadline>Date.now()) idleTimer=setTimeout(wake,250);
    }
    function wake(){
      clearTimeout(idleTimer);last=-Infinity;
      if(!frame && host)frame=requestAnimationFrame(draw);
    }
    const resize=window.ResizeObserver ? new ResizeObserver(wake) : null;
    const observer=window.IntersectionObserver ? new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].isIntersecting;
      if(visible)wake();
    }):null;
    if(!resize)window.addEventListener("resize",wake);
    document.addEventListener("visibilitychange",wake);
    reduced.addEventListener?.("change",wake);
    new MutationObserver(wake).observe(document.documentElement,{attributes:true,attributeFilter:["data-motion"]});
    canvas.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0 || (state.mode!=="lobby" && !state.rotatable))return;
      drag={x:e.clientX,angle:orbit};canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove=e=>{
      if(!drag || !e.isPrimary)return;
      orbit=clamp(drag.angle+(e.clientX-drag.x)*1.5/canvas.clientWidth,-.62,.62);
      wake();
    };
    canvas.onlostpointercapture=()=>{drag=null;};
    return (next,view)=>{
      clearTimeout(idleTimer);resize?.disconnect();observer?.disconnect();
      host?.classList.remove("ry-spatial");
      canvas.remove();drag=null;visible=true;
      host=next;state=view;
      if(!host)return;
      if(state.mode!=="lobby") orbit=0;
      canvas.dataset.mode=state.mode;canvas.classList.toggle("ry-rotatable",Boolean(state.rotatable));
      host.prepend(canvas);host.classList.add("ry-spatial");resize?.observe(canvas);observer?.observe(host);wake();
    };
  }
  window.RoyaleStudio={create};
})();
