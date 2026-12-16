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

  // Reuse one canvas per surface, even when a poll replaces its host.
  function create() {
    const canvas=document.createElement("canvas");
    canvas.className="ry-world";
    canvas.setAttribute("aria-hidden","true");
    const ctx=canvas.getContext("2d",{alpha:false});
    if(!ctx) return () => {};
    let host=null,state=null,frame=0,visible=true,last=-Infinity,orbit=0,drag=null;
    const start=performance.now();
    let idleTimer;
    const enabled=()=>!reduced.matches && document.documentElement.dataset.motion==="full";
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
          paint(ctx,W,H,state,(now-start)/1000,orbit,motion);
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
