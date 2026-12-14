"use strict";
/* Сцена Протокола 60 (режим «по очкам»): закат на Хайнане, красный кабинет-автомат, кафедры и силуэты игроков.
   Рисует только то, что пришло от royale.js (postMessage state): сервер решает всё, сцена ничего не считает.
   three.js — vendor/three.min.js (r128, MIT). Макет-первоисточник: design/royale-v2/stage.html. */
const $ = (s, r=document) => r.querySelector(s);
/* ======================= 3D-сцена: закат на Хайнане, автомат-кабинет ======================= */
const LVL_COLOR = {1:0x24c7ff, 2:0xffc21a, 3:0xff5fb4};
const LVL_CSS = {1:"#24c7ff", 2:"#ffc21a", 3:"#ff5fb4"};
const world = {ready:false, pods:[], state:{title:"ПРОТОКОЛ 60",big:"",small:"",cat:"",ring:1,hot:false,tiles:null}};
let renderer, scene, camera, clock, confetti, pushTarget = 0, pushNow = 0;
const RED = 0xc8202a, CREAM = 0xf6ecdc;

function canvasTex(w, h, draw, rep){
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const ctx = c.getContext("2d"); draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
  if(rep){ t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return {c, ctx, t, draw};
}
const STD = (c, o={}) => new THREE.MeshStandardMaterial(Object.assign({color:c, roughness:.38, metalness:.1}, o));
function mesh(geo, mat, x, y, z, parent){ const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (parent||scene).add(m); return m; }
function rbox(w, h, d, r, mat, x, y, z, parent){   // коробка с округлыми рёбрами (экструзия скруглённого прямоугольника)
  const s = new THREE.Shape(), hw = w/2-r, hh = h/2-r;
  s.moveTo(-hw-r+r, -hh-r+r); s.absarc(hw, hh, r, 0, Math.PI/2); s.absarc(-hw, hh, r, Math.PI/2, Math.PI); s.absarc(-hw, -hh, r, Math.PI, Math.PI*1.5); s.absarc(hw, -hh, r, Math.PI*1.5, Math.PI*2);
  const g = new THREE.ExtrudeGeometry(s, {depth:Math.max(.01, d-2*r*.5), bevelEnabled:true, bevelThickness:r*.5, bevelSize:r*.5, bevelSegments:3, curveSegments:8});
  g.translate(0, 0, -d/2+r*.5); return mesh(g, mat, x, y, z, parent);
}

function initScene(){
  const host = document.body;
  try { renderer = new THREE.WebGLRenderer({antialias:true, alpha:false}); }
  catch(e){ parent.postMessage({zhidao:"royale-stage", type:"nogl"}, location.origin); return false; }
  renderer.setPixelRatio(Math.min(devicePixelRatio||1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.insertBefore(renderer.domElement, host.firstChild);
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xc78ab0, 32, 90);
  camera = new THREE.PerspectiveCamera(46, 1, .1, 200);
  clock = new THREE.Clock();

  // небо на закате + солнце
  const sky = canvasTex(8, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    [[0,"#1f2a78"],[.28,"#5a3a9a"],[.5,"#c7589f"],[.66,"#ff8a6a"],[.76,"#ffc36b"],[.8,"#ffe9a8"],[.8,"#2a6fc0"],[1,"#0a2c78"]].forEach(([p,c]) => gr.addColorStop(p, c));
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(120, 24, 16), new THREE.MeshBasicMaterial({map:sky.t, side:THREE.BackSide, fog:false}));
  dome.rotation.y = Math.PI; scene.add(dome);
  const sunT = canvasTex(256, 256, (g, w) => {
    const r = g.createRadialGradient(w/2, w/2, 4, w/2, w/2, w/2);
    r.addColorStop(0, "#fffbe0"); r.addColorStop(.18, "#fff0a0"); r.addColorStop(.3, "rgba(255,200,110,.55)"); r.addColorStop(1, "rgba(255,120,120,0)");
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), new THREE.MeshBasicMaterial({map:sunT.t, transparent:true, depthWrite:false, fog:false}));
  sun.position.set(-16, 6.5, -80); scene.add(sun);

  // море
  const seaT = canvasTex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#ffd9a0"); gr.addColorStop(.12, "#ff9a86"); gr.addColorStop(.4, "#4a7fd0"); gr.addColorStop(1, "#143c94");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(255,246,200,.75)"; for(let i=0;i<90;i++){ const y = Math.pow(Math.random(), 1.6)*h*.7, x = Math.random()*w; g.fillRect(x, y, 3+Math.random()*10*(1-y/h), 1.2); }
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(260, 90), new THREE.MeshBasicMaterial({map:seaT.t, fog:false}));
  sea.rotation.x = -Math.PI/2; sea.position.set(0, -.6, -60); scene.add(sea);

  // освещение: тёплое солнце сзади-слева, розовое небо сверху, мягкая подсветка спереди
  scene.add(new THREE.HemisphereLight(0xffc6e0, 0x5a3a9a, .85));
  const key = new THREE.DirectionalLight(0xffd199, .9); key.position.set(-9, 12, -9);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -.0006;
  Object.assign(key.shadow.camera, {left:-12, right:12, top:12, bottom:-12, near:1, far:45}); scene.add(key);
  const fill = new THREE.DirectionalLight(0xdff0ff, .75); fill.position.set(2, 6, 14); scene.add(fill);

  // настил палубы
  const deckT = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#7a5a7a"; g.fillRect(0, 0, w, h);
    for(let i=0;i<8;i++){ const y = i*h/8; g.fillStyle = i%2 ? "#86607f" : "#765479"; g.fillRect(0, y, w, h/8-3); g.fillStyle = "#3a2552"; g.fillRect(0, y+h/8-3, w, 3);
      for(let k=0;k<3;k++){ g.fillStyle = "rgba(40,20,60,.18)"; g.fillRect((k*97 + i*53)%w, y+8, 60, 2); } }
  }, [8, 5]);
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(64, 34), STD(0xffffff, {map:deckT.t, roughness:.62}));
  deck.rotation.x = -Math.PI/2; deck.position.set(0, 0, 3); deck.receiveShadow = true; scene.add(deck);

  // перила вдоль моря
  const white = STD(0xf4f0f8, {roughness:.3});
  for(let x=-30; x<=30; x+=2.4) mesh(new THREE.CylinderGeometry(.09, .09, 1.5, 10), white, x, .75, -13.4);
  [.5, 1.1, 1.5].forEach(y => { const r = mesh(new THREE.CylinderGeometry(.045, .045, 62, 8), white, 0, y, -13.4); r.rotation.z = Math.PI/2; });

  // ===== кабинет-автомат за кафедрами =====
  const redM = STD(RED, {roughness:.32, metalness:.18}), dark = STD(0x7c1119, {roughness:.4});
  const chrome = STD(0xdfe8f0, {roughness:.2, metalness:.8});
  rbox(10.2, 7.6, 1.8, .22, redM, 0, 3.8, -9.6);
  rbox(1.0, 7.5, 1.9, .2, dark, 5.25, 3.8, -9.5);                       // боковая полоса
  rbox(10.0, 1.9, 1.9, .2, STD(0xfaf1e0, {roughness:.35}), 0, 8.55, -9.55);   // вывеска
  const signT = canvasTex(1024, 190, (g, w, h) => {
    g.fillStyle = "#f6ecdc"; g.fillRect(0, 0, w, h);
    const r = g.createRadialGradient(95, 95, 6, 95, 95, 70); r.addColorStop(0, "#ffe9a8"); r.addColorStop(.5, "#ff9a6a"); r.addColorStop(1, "#2aa6c0");
    g.fillStyle = r; g.beginPath(); g.arc(95, 95, 66, 0, 7); g.fill();
    g.fillStyle = "#14507a"; g.font = "700 74px OS, Arial"; g.textAlign = "center"; g.fillText("60", 95, 120);
    g.textAlign = "left"; g.lineJoin = "round"; g.lineWidth = 14; g.strokeStyle = "#fff"; g.fillStyle = "#c8202a";
    g.font = "700 118px SC, 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif"; g.strokeText("知道协议", 200, 128); g.fillText("知道协议", 200, 128);
    g.fillStyle = "#6a1a22"; g.font = "700 26px OS, Arial"; g.fillText("ПРОТОКОЛ 60 · 海南 · 竞技", 206, 168);
    g.fillStyle = "#c8202a"; g.fillRect(836, 28, 150, 138); g.fillStyle = "#fff"; g.fillRect(842, 34, 138, 126); g.fillStyle = "#c8202a"; g.fillRect(846, 38, 130, 118);
    g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "700 54px SC, 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif"; g.fillText("海南", 911, 96); g.fillText("限定", 911, 148);
  });
  mesh(new THREE.PlaneGeometry(9.6, 1.78), new THREE.MeshBasicMaterial({map:signT.t}), 0, 8.55, -8.62).castShadow = false;

  // стеклянное окно-экран
  const scr = canvasTex(1024, 640, ()=>{});
  world.screen = scr;
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.5), new THREE.MeshBasicMaterial({map:scr.t}));
  sm.position.set(0, 4.55, -8.66); scene.add(sm);
  const fr = STD(0xc9d6e2, {roughness:.22, metalness:.85});
  mesh(new THREE.BoxGeometry(7.7, .24, .3), fr, 0, 4.55+2.37, -8.55); mesh(new THREE.BoxGeometry(7.7, .24, .3), fr, 0, 4.55-2.37, -8.55);
  mesh(new THREE.BoxGeometry(.24, 4.98, .3), fr, -3.73, 4.55, -8.55); mesh(new THREE.BoxGeometry(.24, 4.98, .3), fr, 3.73, 4.55, -8.55);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.5), new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.09, depthWrite:false}));
  glass.position.set(0, 4.55, -8.5); glass.rotation.z = .0; scene.add(glass);
  // нижняя часть: окошко выдачи, картридер
  rbox(4.6, 1.1, .3, .12, STD(0x2a0a10, {roughness:.5}), -1.6, 1.0, -8.65);
  rbox(1.7, 1.1, .3, .12, STD(0x0c1a2a, {roughness:.3}), 3.1, 1.0, -8.65);
  const payT = canvasTex(256, 128, (g, w, h) => { g.fillStyle = "#06141f"; g.fillRect(0,0,w,h); g.fillStyle = "#6bff9a"; g.font = "700 62px 'Courier New'"; g.textAlign = "center"; g.fillText("250★", w/2, 84); });
  mesh(new THREE.PlaneGeometry(1.4, .62), new THREE.MeshBasicMaterial({map:payT.t}), 3.1, 1.1, -8.48).castShadow = false;
  const slotT = canvasTex(512, 64, (g, w, h) => { g.fillStyle = "#e8c9a0"; g.font = "700 38px SC, 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif"; g.textAlign = "center"; g.fillText("▼  取 货 口  ▼", w/2, 46); });
  mesh(new THREE.PlaneGeometry(4.2, .52), new THREE.MeshBasicMaterial({map:slotT.t, transparent:true}), -1.6, 1.0, -8.48).castShadow = false;

  // ===== кафедры-автоматики и силуэты =====
  const names = Array.from({length:7}, (_, i) => ({name:"", lvl:1, me:i === 3}));
  const black = new THREE.MeshStandardMaterial({color:0x07060e, roughness:.9, metalness:0});
  names.forEach((p, i) => {
    const gx = (i-3)*1.95, gz = .028*gx*gx - (p.me?-1.3:0.2);
    const g = new THREE.Group(); g.position.set(gx, 0, gz); g.rotation.y = -gx*.035;
    const s = p.me ? 1.12 : 1;
    const rimC = p.me ? 0xffc21a : LVL_COLOR[p.lvl];
    // силуэт
    const sil = new THREE.Group(); sil.position.set(0, 0, -.75*s);
    const rimMat = new THREE.MeshBasicMaterial({color:rimC, side:THREE.BackSide});
    [[new THREE.CylinderGeometry(.38,.46,1.9,20), 0, 1.0, 0, 1,1,1],
     [new THREE.SphereGeometry(.5,24,14), 0, 2.0, 0, 1,.46,.62],
     [new THREE.CylinderGeometry(.1,.12,.25,10), 0, 2.3, 0, 1,1,1],
     [new THREE.SphereGeometry(.27,24,18), 0, 2.62, 0, 1,1.12,1]
    ].forEach(([geo,x,y,z,sx,sy,sz]) => {
      const m = new THREE.Mesh(geo, black); m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.castShadow = true; sil.add(m);
      const r = new THREE.Mesh(geo, rimMat); r.position.copy(m.position); r.scale.set(sx*1.055,sy*1.055,sz*1.055); sil.add(r);
    });
    sil.userData.phase = Math.random()*6; g.add(sil);
    // кафедра — красный корпус, кремовая столешница, хромированный бортик
    rbox(1.5*s, 1.2*s, .9*s, .1, STD(RED, {roughness:.3, metalness:.15}), 0, .6*s, 0, g);
    rbox(1.66*s, .12, 1.06*s, .05, STD(CREAM, {roughness:.35}), 0, 1.24*s, .02, g).rotation.x = .16;
    mesh(new THREE.BoxGeometry(1.5*s, .06, .06), STD(0xdfe8f0, {roughness:.2, metalness:.85}), 0, 1.34*s, .5*s, g);
    const lampMat = new THREE.MeshBasicMaterial({color:rimC});
    const lamp = mesh(new THREE.BoxGeometry(1.2*s, .07, .05), lampMat, 0, .08, .46*s, g); lamp.castShadow = false;
    // ценник-табло
    const plate = canvasTex(256, 128, ()=>{});
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.28*s, .64*s), new THREE.MeshBasicMaterial({map:plate.t}));
    pm.position.set(0, .66*s, .46*s); g.add(pm);
    // шкала очков: стеклянная колба с золотом
    const slot = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 3.4, 14, 1, true), new THREE.MeshStandardMaterial({color:0xffffff, transparent:true, opacity:.22, roughness:.1, side:THREE.DoubleSide, depthWrite:false}));
    slot.position.set(.98*s, 1.7, -.2); g.add(slot);
    const tubeMat = new THREE.MeshStandardMaterial({color:rimC, emissive:rimC, emissiveIntensity:.55, roughness:.25});
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(.085, .085, 1, 14), tubeMat);
    tube.geometry.translate(0, .5, 0); tube.position.set(.98*s, 0, -.2); tube.scale.y = .05; g.add(tube);
    // луч: тёплый, мягкий
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.3, 8, 20, 1, true), new THREE.MeshBasicMaterial({color:p.me?0xfff0b0:0xffe4cc, transparent:true, opacity:p.me?.1:.05, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide}));
    beam.position.set(0, 4.2, 0); g.add(beam);
    scene.add(g);
    const pod = {tube, tubeMat, rimMat, g, sil, lampMat, baseColor:rimC, plate, name:p.name, lvl:p.lvl, me:p.me, score:0, shown:0, flash:0, flashColor:0, beam};
    world.pods.push(pod); drawPlate(pod);
  });

  // золотая звезда лидера
  const star = new THREE.Shape(); for(let k=0;k<10;k++){ const a = k/10*Math.PI*2 - Math.PI/2, r = k%2 ? .17 : .4; k ? star.lineTo(Math.cos(a)*r, Math.sin(a)*r) : star.moveTo(Math.cos(a)*r, Math.sin(a)*r); }
  const crown = new THREE.Mesh(new THREE.ExtrudeGeometry(star, {depth:.12, bevelEnabled:true, bevelSize:.03, bevelThickness:.03, bevelSegments:2}), STD(0xffc21a, {metalness:.7, roughness:.25, emissive:0xff9a00, emissiveIntensity:.35}));
  crown.geometry.translate(0, 0, -.06); scene.add(crown); world.crown = crown;

  // пальмовые листья и фонарики на переднем плане (следуют за камерой)
  world.fg = new THREE.Group(); scene.add(world.fg);
  const leafM = new THREE.MeshStandardMaterial({color:0x1f8a45, roughness:.6, side:THREE.DoubleSide});
  const leaf2 = new THREE.MeshStandardMaterial({color:0x2db35a, roughness:.6, side:THREE.DoubleSide});
  function frond(sx){
    const f = new THREE.Group();
    for(let k=0;k<13;k++){
      const t = k/12, len = 2.6*Math.sin(Math.PI*(.15+.8*t))+.5;
      [-1,1].forEach(side => {
        const lf = new THREE.Mesh(new THREE.PlaneGeometry(.26, len, 1, 4), k%2 ? leafM : leaf2);
        lf.geometry.translate(0, len/2, 0);
        lf.position.set(0, t*3.4, -t*.3); lf.rotation.z = side*(1.05 - t*.25); lf.rotation.x = -.4;
        f.add(lf);
      });
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.03, .06, 3.6, 6), STD(0x3a6a2a)); stem.position.y = 1.7; f.add(stem);
    f.scale.set(sx, 1, 1); return f;
  }
  const fl = frond(1), frr = frond(-1);
  fl.position.set(-4.2, 3.4, 0); fl.rotation.z = -1.0; fl.rotation.y = .5; frr.position.set(4.2, 3.4, 0); frr.rotation.z = 1.0; frr.rotation.y = -.5;
  world.fg.add(fl, frr); world.fronds = [fl, frr];
  world.lanterns = [];
  [[-2.3, 3.6], [2.6, 3.9], [-3.4, 3.2]].forEach(([x, y], k) => {
    const l = new THREE.Group(); l.position.set(x, y, 0);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 4, 4), STD(0x5a1a1a)); cord.position.y = 2.2; l.add(cord);
    const body = new THREE.Mesh(new THREE.SphereGeometry(.5, 24, 16), new THREE.MeshStandardMaterial({color:0xe3202e, emissive:0xff2a2a, emissiveIntensity:.55, roughness:.4}));
    body.scale.y = .86; l.add(body);
    [-1,1].forEach(s => { const cap = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .1, 16), STD(0xffc21a, {metalness:.6, roughness:.3})); cap.position.y = s*.44; l.add(cap); });
    const tas = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .45, 6), STD(0xffc21a)); tas.position.y = -.68; l.add(tas);
    l.userData.ph = k*1.7; world.fg.add(l); world.lanterns.push(l);
  });

  // искры в воздухе и конфетти
  const N = 140, pos = new Float32Array(N*3);
  for(let i=0;i<N;i++){ pos[3*i]=(Math.random()-.5)*20; pos[3*i+1]=Math.random()*8; pos[3*i+2]=(Math.random()-.5)*14-2; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(pos,3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({color:0xfff2c8, size:.07, transparent:true, opacity:.65, depthWrite:false}));
  scene.add(dust); world.dust = dust;
  const CN = 220, cp = new Float32Array(CN*3), cc = new Float32Array(CN*3);
  const pal = [[1,.76,.1],[1,.37,.7],[.5,1,.7],[.4,.8,1],[1,1,1]];
  for(let i=0;i<CN;i++){ cc.set(pal[i%5], i*3); cp[3*i+1] = -50; }
  const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.BufferAttribute(cp,3)); cg.setAttribute("color", new THREE.BufferAttribute(cc,3));
  confetti = new THREE.Points(cg, new THREE.PointsMaterial({size:.2, vertexColors:true, depthWrite:false}));
  confetti.userData.v = new Float32Array(CN*3); scene.add(confetti);

  addEventListener("resize", resize); resize();
  world.ready = true; drawScreen(); requestAnimationFrame(loop);
  parent.postMessage({zhidao:"royale-stage", type:"ready"}, location.origin);
  return true;
}

function resize(){
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w/h;
  world.camZ = THREE.MathUtils.clamp(12.4 / Math.min(1, camera.aspect*1.05), 12, 19);
  camera.updateProjectionMatrix();
}

function rr(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x+r, y); g.arcTo(x+w, y, x+w, y+h, r); g.arcTo(x+w, y+h, x, y+h, r); g.arcTo(x, y+h, x, y, r); g.arcTo(x, y, x+w, y, r); g.closePath(); }
function drawPlate(p){
  const {ctx:g, t} = p.plate; g.clearRect(0,0,256,128);
  g.fillStyle = "#03234a"; rr(g, 2, 2, 252, 124, 22); g.fill();
  g.fillStyle = LVL_CSS[p.lvl]; rr(g, 6, 6, 244, 116, 18); g.fill();
  const gr = g.createLinearGradient(0, 10, 0, 118); gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, "#d3ecff");
  g.fillStyle = gr; rr(g, 12, 12, 232, 104, 13); g.fill();
  g.textAlign = "center"; g.fillStyle = p.me ? "#b3151f" : "#0b2f66"; g.font = "700 34px OS, Arial"; g.fillText(p.name ? p.name.toUpperCase() : "—", 128, 46);
  g.fillStyle = "#04234d"; g.font = "700 56px OS, Arial"; g.fillText(p.name ? String(Math.round(p.shown)) : "", 112, 100);
  g.fillStyle = "#ffb100"; g.strokeStyle = "#8a5200"; g.lineWidth = 3; g.font = "700 44px Arial"; g.strokeText("★", 188, 98); g.fillText("★", 188, 98);
  g.fillStyle = LVL_CSS[p.lvl]; g.font = "700 18px Arial"; g.textAlign = "left"; g.fillText("★".repeat(p.lvl), 20, 108);
  t.needsUpdate = true;
}
function wrap(g, text, x, y, maxW, lh){
  const words = String(text).split(/(?<=[ ·])/); let line = "";
  words.forEach(w => { const test = line + w; if(g.measureText(test).width > maxW && line){ g.fillText(line, x, y); line = w; y += lh; } else line = test; });
  g.fillText(line, x, y);
}
function drawScreen(){
  const s = world.state, {ctx:g, t} = world.screen, W = 1024, H = 640;
  const bg = g.createLinearGradient(0,0,0,H); bg.addColorStop(0,"#f2fdff"); bg.addColorStop(.55,"#cdf1ff"); bg.addColorStop(1,"#9fd9f5");
  g.fillStyle = bg; g.fillRect(0,0,W,H);
  g.fillStyle = "rgba(255,255,255,.55)"; for(let x=60;x<W;x+=170) g.fillRect(x,0,26,H);          // блики стекла
  g.fillStyle = "rgba(20,90,150,.18)"; g.fillRect(0, H-18, W, 18);
  // кольцо таймера
  const cx = 890, cy = 124, R = 70;
  g.lineWidth = 18; g.strokeStyle = "#a9d4ef"; g.beginPath(); g.arc(cx,cy,R,0,7); g.stroke();
  if(s.ring != null){ g.strokeStyle = s.hot ? "#e5333f" : "#0a7fd8"; g.lineCap = "round"; g.beginPath(); g.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+Math.PI*2*s.ring); g.stroke(); g.lineCap = "butt"; }
  g.fillStyle = s.hot ? "#c01a2c" : "#06326f"; g.font = "700 62px OS, Arial"; g.textAlign = "center"; g.fillText(s.secs != null ? s.secs : "60", cx, cy+22);
  // категория и название
  g.textAlign = "left";
  if(s.cat){ const col = {ЯЗЫК:"#14a85a",ЛОГИКА:"#1d78d8",ХИТРОСТЬ:"#d62e8c"}[s.cat]; g.fillStyle = col; rr(g, 40, 36, g.measureText(s.cat).width+110, 56, 28); g.fill();
    g.fillStyle = "#fff"; g.font = "700 32px OS, Arial"; g.fillText(s.cat, 62, 76); }
  g.fillStyle = "#0b3a7a"; g.font = "700 40px OS, Arial"; g.fillText((s.title||"").toUpperCase(), 44, 140);
  // содержимое
  g.textAlign = "center"; g.lineJoin = "round";
  if(s.tiles){
    g.font = "700 100px SC, 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";
    const n = s.tiles.length, per = Math.min(n, 3);
    s.tiles.forEach((w,i) => { const row = Math.floor(i/per), col = i%per, cnt = Math.min(per, n-row*per), X = W/2 + (col-(cnt-1)/2)*250, Y = 340 + row*135;
      g.lineWidth = 12; g.strokeStyle = "#fff"; g.strokeText(w.split(" ")[0], X, Y); g.fillStyle = "#c8202a"; g.fillText(w.split(" ")[0], X, Y); });
  } else if(s.big){
    const len = [...s.big].length;
    g.font = `700 ${len>6?100:len>3?160:250}px SC, 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif`;
    g.lineWidth = 18; g.strokeStyle = "#fff"; g.strokeText(s.big, W/2, 410); g.fillStyle = "#c8202a"; g.fillText(s.big, W/2, 410);
    if(s.small){ g.fillStyle = "#06326f"; g.font = "700 54px OS, Arial"; g.fillText(s.small, W/2, 510); }
  } else if(s.msg){
    g.font = "700 74px OS, Arial"; g.lineWidth = 14; g.strokeStyle = "#fff"; g.fillStyle = s.msgColor || "#c8202a";
    const lines = []; { let line = ""; String(s.msg).split(/(?<=[ ·])/).forEach(w => { if(g.measureText(line+w).width > 880 && line){ lines.push(line); line = w; } else line += w; }); lines.push(line); }
    lines.forEach((l, k) => { const y = 340 + (k - (lines.length-1)/2)*88; g.strokeText(l, W/2, y); g.fillText(l, W/2, y); });
  } else {
    g.font = "700 180px SC, 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif"; g.lineWidth = 16; g.strokeStyle = "#fff"; g.strokeText("?", W/2, 420); g.fillStyle = "#1d78d8"; g.fillText("?", W/2, 420);
  }
  if(s.footer){ g.fillStyle = "#0b3a7a"; g.font = "700 36px Arial"; g.textAlign = "center"; g.fillText(s.footer, W/2, 598); }
  t.needsUpdate = true;
}
function setScreen(o){ Object.assign(world.state, {big:"", small:"", tiles:null, msg:"", footer:"", ring:null, secs:null, hot:false, cat:"", title:"", msgColor:""}, o); if(world.ready) drawScreen(); }

function flashPod(p, color){ p.flash = 1; p.flashColor = color; }
function burst(){
  const pos = confetti.geometry.attributes.position, v = confetti.userData.v;
  for(let i=0;i<pos.count;i++){ pos.setXYZ(i, (Math.random()-.5)*5, 5.5, -2+Math.random()*3); v[3*i]=(Math.random()-.5)*.13; v[3*i+1]=Math.random()*.16; v[3*i+2]=(Math.random()-.5)*.05; }
  confetti.userData.live = true;
}

function loop(){
  requestAnimationFrame(loop);
  const t = clock.getElapsedTime();
  pushNow += (pushTarget - pushNow) * .06;
  camera.position.set(Math.sin(t*.22)*.7, 3.2 + Math.sin(t*.31)*.1 - pushNow*.25, world.camZ - pushNow*1.3);
  camera.lookAt(0, 2.6, -2);
  world.pods.forEach(p => {
    p.sil.position.y = Math.sin(t*1.3 + p.sil.userData.phase) * .018;
    p.sil.rotation.z = Math.sin(t*.7 + p.sil.userData.phase) * .02;
    if(p.flash > 0){ p.flash = Math.max(0, p.flash - .02); p.lampMat.color.setHex(p.flashColor); p.beam.material.opacity = (p.me?.1:.05) + p.flash*.22; }
    else { p.lampMat.color.setHex(p.baseColor); p.beam.material.opacity += ((p.me?.1:.05) - p.beam.material.opacity)*.1; }
    if(Math.abs(p.shown - p.score) > .3){ p.shown += (p.score - p.shown) * .12; drawPlate(p); }
    else if(p.shown !== p.score){ p.shown = p.score; drawPlate(p); }
    const h = Math.min(1, Math.max(0, p.shown)/90) * 3.3; p.tube.scale.y += (Math.max(.05, h) - p.tube.scale.y) * .1;
  });
  let lead = world.pods[0]; world.pods.forEach(p => { if(p.shown > lead.shown) lead = p; });
  if(lead.shown > 0){ world.crown.visible = true; world.crown.position.set(lead.g.position.x, 3.9 + Math.sin(t*3)*.08, lead.g.position.z - .75); world.crown.rotation.y = t*2; } else world.crown.visible = false;
  // передний план держится у камеры
  world.fg.position.set(camera.position.x, camera.position.y + 1.2, camera.position.z - 6);
  world.lanterns.forEach(l => { l.rotation.z = Math.sin(t*1.1 + l.userData.ph)*.06; });
  world.fronds.forEach((f, i) => { f.rotation.x = Math.sin(t*.8 + i*2)*.03; });
  const dp = world.dust.geometry.attributes.position;
  for(let i=0;i<dp.count;i++){ let y = dp.getY(i) + .003; if(y > 8) y = 0; dp.setY(i, y); }
  dp.needsUpdate = true;
  if(confetti.userData.live){
    const pos = confetti.geometry.attributes.position, v = confetti.userData.v;
    for(let i=0;i<pos.count;i++){ v[3*i+1] -= .004; pos.setXYZ(i, pos.getX(i)+v[3*i], pos.getY(i)+v[3*i+1], pos.getZ(i)+v[3*i+2]); }
    pos.needsUpdate = true;
  }
  renderer.render(scene, camera);
}


/* ======================= связь с панелью ======================= */
const ORDER = [4, 2, 5, 1, 6, 0];      // куда садятся соперники по рейтингу, центр (3) — «ты» или лидер
let G = null, phaseKey = "", seenAnswered = 0, lastDraw = "";
const KIND = {
  word: ["ЯЗЫК", "ПЕРЕВОД"], tone: ["ЯЗЫК", "ТОН"], number: ["ЛОГИКА", "ЧИСЛО"], odd: ["ЛОГИКА", "ЛИШНЕЕ СЛОВО"], pair: ["ЯЗЫК", "СОБЕРИ СЛОВО"], seq: ["ЛОГИКА", "ПРОДОЛЖИ РЯД"], tf: ["ХИТРОСТЬ", "ПРАВДА ИЛИ БЛЕФ"], ded: ["ЛОГИКА", "ДЕДУКЦИЯ"],
};

function setPod(p, row, mine){
  if(!row){ p.name = ""; p.score = 0; p.shown = 0; p.sil.visible = false; p.tube.visible = false; drawPlate(p); return; }
  p.sil.visible = true; p.tube.visible = true;
  p.name = mine ? "ТЫ" : String(row.name || "").slice(0, 9); p.lvl = row.level; p.score = row.score;
  const color = mine ? 0xffc21a : LVL_COLOR[row.level];
  p.baseColor = color; p.rimMat.color.setHex(color); p.tubeMat.color.setHex(color); p.tubeMat.emissive.setHex(color);
  drawPlate(p);
}

function fillPods(game){
  const rows = (game.board || []).slice(), me = game.me;
  let centre = null, others = rows;
  if(me){
    centre = {level: me.level, score: me.score};
    others = me.place >= 1 && me.place <= rows.length ? rows.filter((_, i) => i !== me.place - 1) : rows;
  } else if(rows.length){ centre = rows[0]; others = rows.slice(1); }
  setPod(world.pods[3], centre && {name: centre.name, level: centre.level, score: centre.score}, Boolean(me));
  ORDER.forEach((slot, i) => setPod(world.pods[slot], others[i], false));
}

function screenFor(game){
  const q = game.question, me = game.me, o = {};
  if(!game.status){ return {title:"Протокол 60", msg:"Ждём вожатого"}; }
  if(game.status === "lobby") return {title:"Протокол 60", msg:`Ждём старта · игроков ${game.players}`, footer: me ? "Вы в игре" : "Выберите уровень и входите"};
  if(game.status === "over"){
    if(game.cancelled) return {title:"Протокол 60", msg:"Игра остановлена"};
    const place = me && me.place;
    return {title:"Итог", msg: place === 1 ? "ПОБЕДА!" : place ? `${place} МЕСТО` : "ИГРА ОКОНЧЕНА", msgColor:"#c8202a", footer: me && me.score != null ? `${me.score} очк.` : ""};
  }
  if(game.intro_until || !q) return {title:"Приготовьтесь", big: String(Math.max(1, Math.ceil((G.t.intro - Date.now()) / 1000)))};
  const [cat, title] = KIND[q.kind] || KIND.word;
  if(game.status === "reveal"){
    const right = q.options[game.reveal.answer];
    let msg = "Разбор", color = "#0b3a7a";
    if(me){
      msg = !me.answered ? "Не успел" : me.correct ? `Верно! +${me.points}` : me.points < 0 ? `Мимо ${me.points}` : "Мимо";
      color = me.correct ? "#0b9a5c" : "#d71a2a";
    }
    return {cat, title, msg, msgColor:color, footer: q.explain || `Ответ: ${right}`};
  }
  if(q.kind === "odd") return {cat, title, msg:"Какое слово лишнее?"};
  if(q.prompt.zh) o.big = q.prompt.zh;
  if(q.kind === "pair") o.small = q.prompt.ru; else if(q.kind === "tone") o.small = "какой тон?"; else if(q.kind === "number") o.small = "какое число?"; else if(q.prompt.pinyin) o.small = q.prompt.pinyin;
  if(!o.big) o.msg = q.prompt.ru || title;
  return {cat, title, ...o};
}

function apply(game){
  G = game;
  const key = `${game.id}:${game.status}:${game.round}`;
  const fresh = key !== phaseKey;
  phaseKey = key;
  fillPods(game);
  const me = game.me;
  $("#hl").textContent = game.status === "question" || game.status === "reveal" ? `РАУНД ${game.round} / ${game.rounds}` : game.status === "over" ? "ИТОГ" : "ПРОТОКОЛ 60";
  $("#hs").textContent = me ? String(me.score) : "";
  $("#wal").hidden = !me;
  $("#title").hidden = game.status === "question" || game.status === "reveal";
  $("#tl").hidden = !(game.status === "question" && game.question && !game.intro_until);
  if(fresh){
    if(game.status === "question") pushTarget = 0;
    if(game.status === "reveal" && me){
      flashPod(world.pods[3], me.correct ? 0x2cff9a : 0xff4a63);
      pushTarget = me.correct ? 1 : -.3;
      const s = document.createElement("span"); s.textContent = me.answered ? `${me.points > 0 ? "+" : ""}${me.points}` : "—";
      s.style.color = me.correct ? "#7dffb0" : "#ff7d8f"; $("#pop").replaceChildren(s);
    }
    if(game.status === "over"){ pushTarget = 1.4; if(!game.cancelled) burst(); } else confetti.userData.live = false;
    seenAnswered = 0;
  }
  const answered = game.answered || 0;
  if(answered > seenAnswered){ for(let k = seenAnswered; k < answered; k++){ const p = world.pods[ORDER[Math.floor(Math.random() * ORDER.length)]]; if(p.sil.visible) flashPod(p, 0xffffff); } }
  seenAnswered = answered;
  lastDraw = "";
  tickScreen();
}

function tickScreen(){
  if(!world.ready || !G) return;
  const now = Date.now(), q = G.question;
  let ring = null, secs = null, hot = false;
  if(G.status === "question" && q && !G.intro_until){
    const total = Math.max(1, G.t.deadline - G.t.open), left = Math.max(0, G.t.deadline - now);
    ring = left / total; secs = Math.ceil(left / 1000); hot = ring < .25;
    const f = $("#tlf"); f.style.width = (ring * 100) + "%"; f.classList.toggle("hot", hot); $("#tlt").textContent = secs + " с";
  }
  const screen = screenFor(G);
  const sig = JSON.stringify([screen, secs, ring == null ? null : Math.round(ring * 60)]);
  if(sig === lastDraw) return;
  lastDraw = sig;
  setScreen({...screen, ring, secs, hot});
}

addEventListener("message", e => {
  if(e.origin !== location.origin || e.source !== parent) return;
  const m = e.data;
  if(!m || m.zhidao !== "royale-stage" || m.type !== "state" || !world.ready) return;
  apply(m.game);
});
setInterval(tickScreen, 120);

const fontsReady = document.fonts && document.fonts.load
  ? Promise.all([document.fonts.load("700 40px OS", "60Аб"), document.fonts.load("700 40px SC", "知道")]).catch(() => {}) : Promise.resolve();
fontsReady.then(() => {
  if(initScene()) setScreen({title:"Протокол 60", msg:"Ждём вожатого"});
});
