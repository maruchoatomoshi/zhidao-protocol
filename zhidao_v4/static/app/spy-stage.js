"use strict";

/* Шпион Протокола — ночной стол (game-spy.css, V4_DESIGN.md). Макет:
   design/spy-table/mockup.html. Стол, чашки и досье — three.js (vendor/);
   таблички игроков, таймер и красная нить обвинения — обычный DOM поверх
   холста, чтобы текст был чётким, а выбор игрока — кнопкой. Без WebGL тот же
   DOM лежит на нарисованном столе (.sp-flat). Сети здесь нет; стол рисует
   только то, что пришло в view(). Кто за кого голосовал в финале, сервер до
   конца раунда не отдаёт, и мы этого не рисуем (кроме вашего голоса).

   Движение — только при data-motion="full"; без него раскрытие показывается
   сразу итоговой картинкой. */

(function () {
  const BASE = document.currentScript.src;
  const W = 390;
  const H = 440;
  const FINAL_SECONDS = 90;
  const SEAT_X = 2.7;
  const SEAT_Z = 3.55;
  const CAM = [0, 17.6, 13.2];
  const AIM = [0, 0, 0.35];
  const HALF = Math.tan((17 * Math.PI) / 180) * (H / 780);
  const COLORS = ["#c9832b", "#2f8f7a", "#a93a32", "#3a67b0", "#7a52a8", "#5c8a34", "#b0567e", "#2e7f9c"];

  let stage = null;
  let libPromise = null;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const svg = (tag, attrs) => {
    const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return n;
  };
  const full = () =>
    document.documentElement.dataset.motion === "full" &&
    !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* Та же перспектива, что у камеры three.js: точка стола → доли ширины и
     высоты холста. Нужна и без WebGL, поэтому посчитана отдельно. */
  function project(x, y, z) {
    const f = [AIM[0] - CAM[0], AIM[1] - CAM[1], AIM[2] - CAM[2]];
    const fl = Math.hypot(...f);
    f.forEach((v, i) => { f[i] = v / fl; });
    const r = [-f[2], 0, f[0]];
    const rl = Math.hypot(...r);
    r.forEach((v, i) => { r[i] = v / rl; });
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const d = [x - CAM[0], y - CAM[1], z - CAM[2]];
    const dot = (a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2];
    const depth = dot(f);
    return { x: 0.5 + dot(r) / (depth * HALF * (W / H)) / 2, y: 0.5 - dot(u) / (depth * HALF) / 2 };
  }

  /* Вы — внизу, остальные по кругу в порядке участников. */
  function layout(ids, you) {
    const n = ids.length;
    const start = Math.max(0, ids.indexOf(you));
    const out = new Map();
    ids.forEach((id, k) => {
      const i = (k - start + n) % n;
      const a = ((90 + (i * 360) / n) * Math.PI) / 180;
      const x = Math.cos(a) * SEAT_X;
      const z = Math.sin(a) * SEAT_Z;
      const p = project(x, 0.45, z);
      out.set(id, { a, x, z, sx: Math.min(0.87, Math.max(0.13, p.x)), sy: p.y });
    });
    return out;
  }

  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (!libPromise) {
      libPromise = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = new URL("./vendor/three.min.js", BASE).href;
        s.onload = () => resolve(window.THREE);
        s.onerror = () => { libPromise = null; reject(new Error("three")); };
        document.head.append(s);
      });
    }
    return libPromise;
  }

  /* ---------- сцена ---------- */

  function buildScene(T, canvas) {
    const R = new T.WebGLRenderer({ canvas, antialias: true });
    R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    R.setSize(W, H, false);
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFSoftShadowMap;
    R.toneMapping = T.ACESFilmicToneMapping;
    R.toneMappingExposure = 0.84;
    R.outputEncoding = T.sRGBEncoding;
    const S = new T.Scene();
    const cam = new T.PerspectiveCamera((2 * Math.atan(HALF) * 180) / Math.PI, W / H, 0.1, 100);
    cam.position.set(...CAM);
    cam.lookAt(...AIM);
    let seed = 5;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const tex = (w, h, draw) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      draw(c.getContext("2d"), w, h);
      const t = new T.CanvasTexture(c);
      t.encoding = T.sRGBEncoding;
      t.anisotropy = 4;
      return t;
    };

    /* фон: обложка «Шпиона», размытая и уведённая в ночь */
    const backdrop = (img) => tex(W * 2, H * 2, (g, w, h) => {
      g.fillStyle = "#03060d";
      g.fillRect(0, 0, w, h);
      if (img) {
        /* размытие уменьшением: ctx.filter есть не во всех браузерах телефонов */
        const small = document.createElement("canvas");
        small.width = 200;
        small.height = 129;
        small.getContext("2d").drawImage(img, 250, 0, 700, 450, 0, 0, 200, 129);
        g.drawImage(small, 0, 0, w, 500);
        g.fillStyle = "#03060d66";
        g.fillRect(0, 0, w, 500);
      }
      const f = g.createLinearGradient(0, 180, 0, 500);
      f.addColorStop(0, "#03060d00");
      f.addColorStop(1, "#03060d");
      g.fillStyle = f;
      g.fillRect(0, 180, w, h);
    });
    S.background = backdrop(null);
    const img = new Image();
    img.onload = () => { S.background = backdrop(img); api.dirty = true; api.kick(); };
    img.src = new URL("./assets/games/cover-spy.webp", BASE).href;

    const env = new T.Scene();
    env.background = new T.Color("#0a1424");
    for (const [x, y, z, c, size] of [[0, 8, 0, "#fff0d0", 3], [-8, 3, -4, "#3f7fd0", 4], [8, 2, -5, "#2a9fc0", 3], [4, 2, 8, "#402814", 4]]) {
      const m = new T.Mesh(new T.SphereGeometry(size, 16, 8), new T.MeshBasicMaterial({ color: c }));
      m.position.set(x, y, z);
      env.add(m);
    }
    const pmrem = new T.PMREMGenerator(R);
    S.environment = pmrem.fromScene(env, 0.06).texture;
    pmrem.dispose();

    const std = (o) => new T.MeshStandardMaterial(o);
    const wood = tex(1024, 1024, (g, w) => {
      g.fillStyle = "#4a2a17";
      g.fillRect(0, 0, w, w);
      for (let p = 0; p < 6; p += 1) {
        const x = (p * w) / 6;
        g.fillStyle = `rgba(${rnd() < 0.5 ? "0,0,0" : "150,90,50"},${0.08 + rnd() * 0.14})`;
        g.fillRect(x, 0, w / 6, w);
        g.fillStyle = "#160a0488";
        g.fillRect(x, 0, 3, w);
      }
      for (let i = 0; i < 1500; i += 1) {
        const x = rnd() * w;
        const y = rnd() * w;
        g.strokeStyle = rnd() < 0.6 ? `rgba(20,8,2,${rnd() * 0.35})` : `rgba(190,120,70,${rnd() * 0.16})`;
        g.lineWidth = 0.5 + rnd() * 2;
        g.beginPath();
        g.moveTo(x, y);
        g.bezierCurveTo(x + rnd() * 14 - 7, y + 60, x + rnd() * 20 - 10, y + 130, x + rnd() * 10 - 5, y + 90 + rnd() * 200);
        g.stroke();
      }
    });
    const brass = std({ color: "#c79a52", metalness: 0.95, roughness: 0.28 });
    const china = std({ color: "#e9eef2", roughness: 0.12, metalness: 0.05 });
    const blue = std({ color: "#1d4d8c", roughness: 0.18 });
    const leather = std({ color: "#3a1d14", roughness: 0.55 });
    const cover = std({ color: "#5a2c1a", roughness: 0.42 });
    const wax = std({ color: "#a4231a", roughness: 0.35 });
    const tea = std({ color: "#7a3d0e", roughness: 0.05, metalness: 0.3 });
    const add = (geo, mat, x = 0, y = 0, z = 0, p = S) => {
      const m = new T.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      p.add(m);
      return m;
    };
    const lathe = (pts) => new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), 48);
    const flat = (m) => { m.rotation.x = Math.PI / 2; return m; };

    /* стол */
    const table = new T.Group();
    table.scale.set(0.76, 1, 0.94);
    S.add(table);
    add(new T.CylinderGeometry(4.55, 4.4, 0.45, 96),
      [std({ color: "#2a150a", roughness: 0.35 }), std({ map: wood, color: "#b9a898", roughness: 0.34, metalness: 0.08, envMapIntensity: 0.5 }), leather],
      0, -0.23, 0, table);
    flat(add(new T.TorusGeometry(4.55, 0.08, 12, 128), brass, 0, 0, 0, table));
    flat(add(new T.TorusGeometry(1.6, 0.018, 8, 96), brass, 0, 0.01, 0));
    const compass = tex(512, 512, (g) => {
      g.translate(256, 256);
      g.strokeStyle = g.fillStyle = "#d9b374";
      g.globalAlpha = 0.55;
      g.lineWidth = 2;
      for (const r of [230, 210, 120]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
      for (let i = 0; i < 72; i += 1) { g.save(); g.rotate((i * Math.PI) / 36); g.fillRect(-1, -230, 2, i % 9 ? 8 : 18); g.restore(); }
      for (let i = 0; i < 8; i += 1) {
        g.save();
        g.rotate((i * Math.PI) / 4);
        g.beginPath();
        g.moveTo(0, i % 2 ? -130 : -200);
        g.lineTo(14, -28);
        g.lineTo(0, 0);
        g.lineTo(-14, -28);
        g.closePath();
        if (i % 2) g.stroke(); else g.fill();
        g.restore();
      }
      g.globalAlpha = 0.9;
      g.font = "64px serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("间谍", 0, 165);
    });
    const cm = add(new T.PlaneGeometry(3.3, 3.3), std({ map: compass, transparent: true, roughness: 0.3, metalness: 0.6 }), 0, 0.012, 0);
    cm.rotation.x = -Math.PI / 2;
    cm.castShadow = false;

    /* шляпа шпиона, лупа, чайник */
    const hat = new T.Group();
    hat.position.set(-0.35, 0.02, -0.1);
    hat.rotation.y = 0.5;
    hat.scale.set(0.82, 0.95, 0.82);
    S.add(hat);
    const crown = lathe([[0, 0], [1.05, 0], [1.16, 0.12], [1.1, 0.14], [0.9, 0.07], [0.68, 0.08], [0.64, 0.5], [0.56, 0.9], [0.4, 1], [0, 0.96]]);
    const v = crown.attributes.position;
    for (let i = 0; i < v.count; i += 1) {
      const x = v.getX(i);
      const y = v.getY(i);
      const z = v.getZ(i);
      const r = Math.hypot(x, z);
      if (r < 0.66 && y > 0.5) {
        v.setY(i, y - 0.2 * Math.exp(-x * x * 18) * ((y - 0.5) / 0.5));
        v.setX(i, x * (1 - 0.22 * Math.max(0, z) * ((y - 0.5) / 0.5)));
      }
      if (r > 0.8) v.setY(i, y + 0.16 * (x / r) ** 2 - 0.05 * (z / r));
    }
    crown.computeVertexNormals();
    add(crown, std({ color: "#0d1422", roughness: 0.92, envMapIntensity: 0.25 }), 0, 0, 0, hat);
    add(new T.CylinderGeometry(0.67, 0.69, 0.17, 48, 1, true), std({ color: "#38e0ff", emissive: "#1596c8", emissiveIntensity: 1.1, roughness: 0.4 }), 0, 0.17, 0, hat);
    const lens = new T.Group();
    lens.position.set(1, 0.09, 0.65);
    lens.rotation.y = -0.7;
    S.add(lens);
    flat(add(new T.TorusGeometry(0.42, 0.07, 12, 48), brass, 0, 0, 0, lens));
    add(new T.CylinderGeometry(0.41, 0.41, 0.05, 40), std({ color: "#9fdcff", transparent: true, opacity: 0.28, roughness: 0.03, metalness: 0.5 }), 0, 0, 0, lens).castShadow = false;
    add(new T.CylinderGeometry(0.08, 0.1, 0.85, 16), leather, 0.9, 0, 0, lens).rotation.z = Math.PI / 2;
    const pot = new T.Group();
    pot.position.set(0.75, 0, -1.05);
    pot.scale.setScalar(0.8);
    S.add(pot);
    add(lathe([[0, 0], [0.42, 0], [0.66, 0.22], [0.68, 0.46], [0.5, 0.72], [0.2, 0.82], [0.18, 0.88], [0, 0.9]]), blue, 0, 0, 0, pot);
    add(new T.SphereGeometry(0.1, 16, 10), brass, 0, 0.95, 0, pot);
    add(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0.55, 0.25, 0), new T.Vector3(0.98, 0.35, 0), new T.Vector3(1.08, 0.78, 0)), 24, 0.075, 10), blue, 0, 0, 0, pot);
    add(new T.TorusGeometry(0.3, 0.06, 10, 28, Math.PI * 1.25), blue, -0.66, 0.44, 0, pot).rotation.z = Math.PI * 0.38;

    /* пар над чаем и пылинки в свете лампы */
    const puff = tex(64, 64, (g) => {
      const f = g.createRadialGradient(32, 32, 2, 32, 32, 30);
      f.addColorStop(0, "rgba(255,255,255,.8)");
      f.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = f;
      g.fillRect(0, 0, 64, 64);
    });
    const sprite = (color, size, p, additive) => {
      const m = new T.Sprite(new T.SpriteMaterial({ map: puff, color, transparent: true, depthWrite: false, opacity: 0, blending: additive ? T.AdditiveBlending : T.NormalBlending }));
      m.scale.set(size, size, 1);
      p.add(m);
      return m;
    };
    const motes = Array.from({ length: 34 }, () => ({ m: sprite("#ffd9a0", 0.05 + rnd() * 0.08, S, true), x: rnd() * 8 - 4, y: rnd() * 4, z: rnd() * 8 - 4, k: rnd() * 7 }));
    const steam = [];

    /* свет */
    const hemi = new T.HemisphereLight("#5d86c9", "#120a06", 0.32);
    S.add(hemi);
    const lamp = new T.SpotLight("#ffd9a0", 2.5, 0, 0.52, 0.75, 0);
    lamp.position.set(0, 11, 1.5);
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(1024, 1024);
    lamp.shadow.radius = 4;
    lamp.shadow.bias = -0.0004;
    S.add(lamp, lamp.target);
    const soft = new T.SpotLight("#ffcf94", 0, 0, 0.55, 0.8, 0);
    soft.position.set(0, 11, 2);
    S.add(soft);
    const moon = new T.DirectionalLight("#5aa8ff", 0.75);
    moon.position.set(-7, 5, -8);
    S.add(moon);

    /* места: чашка и запечатанное досье; на раскрытии досье переворачивается */
    const places = new Map();
    const faces = new Map();
    const faceMat = (text, spy) => {
      const key = `${spy}|${text}`;
      if (!faces.has(key)) {
        const map = tex(256, 356, (g, w, h) => {
          g.fillStyle = spy ? "#7a1410" : "#efe2c4";
          g.fillRect(0, 0, w, h);
          g.strokeStyle = spy ? "#ffb4a8" : "#8a6a38";
          g.lineWidth = 8;
          g.strokeRect(16, 16, w - 32, h - 32);
          g.fillStyle = spy ? "#fff1ec" : "#24160c";
          g.font = "bold 170px serif";
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText(text, w / 2, h / 2);
        });
        faces.set(key, std({ map, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.3, roughness: 0.7 }));
      }
      return faces.get(key);
    };
    const buildPlace = (k) => {
      const g = new T.Group();
      const cup = new T.Group();
      add(lathe([[0, 0], [0.3, 0], [0.42, 0.06], [0.4, 0.075], [0, 0.03]]), china, 0, 0, 0, cup);
      add(lathe([[0, 0.05], [0.16, 0.05], [0.25, 0.34], [0.23, 0.34], [0.15, 0.09], [0, 0.09]]), china, 0, 0, 0, cup);
      flat(add(new T.TorusGeometry(0.245, 0.014, 6, 36), blue, 0, 0.335, 0, cup));
      add(new T.CircleGeometry(0.2, 32), tea, 0, 0.26, 0, cup).rotation.x = -Math.PI / 2;
      for (let i = 0; i < 3; i += 1) steam.push({ m: sprite("#dbe8ff", 0.3, cup, false), k: k * 1.7 + i * 0.9 });
      const dos = new T.Group();
      const mats = [leather, leather, cover, leather, leather, leather];
      const body = add(new T.BoxGeometry(0.62, 0.05, 0.86), mats, 0, 0, 0, dos);
      const seal = add(new T.CylinderGeometry(0.11, 0.11, 0.035, 20), wax, 0, 0.04, 0, dos);
      const mark = add(new T.PlaneGeometry(0.6, 0.84), leather, 0, -0.028, 0, dos);
      mark.rotation.set(Math.PI / 2, 0, Math.PI);
      mark.visible = false;
      g.add(cup, dos);
      S.add(g);
      return { g, cup, dos, body, seal, mark, turn: 0, deal: 1, delay: 0, flip: false };
    };

    let state = { spot: null, seats: [], round: 0 };
    let dealt = 0;
    const want = { x: 0, z: 0, dim: 0 };
    const now = { x: 0, z: 0, dim: 0 };
    let last = 0;
    let raf = 0;

    function frame(time) {
      raf = 0;
      if (!canvas.isConnected) return;
      const moving = full() && !document.hidden;
      if (moving && time - last < 30) { raf = requestAnimationFrame(frame); return; }
      const dt = Math.min(0.1, (time - last) / 1000 || 0.03);
      last = time;
      const ease = moving ? 1 - Math.exp(-dt * 9) : 1;
      now.x += (want.x - now.x) * ease;
      now.z += (want.z - now.z) * ease;
      now.dim += (want.dim - now.dim) * ease;
      const t = time / 1000;
      lamp.position.set(-now.x * 0.25, 11, 1.5 - 2.5 * now.dim);
      lamp.target.position.set(now.x, 0, now.z);
      lamp.angle = 0.52 - 0.31 * now.dim;
      lamp.intensity = 2.5 + 1.8 * now.dim + (moving ? Math.sin(t * 2.3) * 0.04 : 0);
      soft.intensity = 0.65 * now.dim;
      hemi.intensity = 0.32 - 0.21 * now.dim;
      moon.intensity = 0.75 - 0.4 * now.dim;
      for (const p of places.values()) {
        if (p.delay > 0) p.delay -= dt; else p.deal += (1 - p.deal) * (moving ? 1 - Math.exp(-dt * 7) : 1);
        p.turn += ((p.flip ? 1 : 0) - p.turn) * ease;
        p.dos.position.set(p.home.x * p.deal, 0.03 + Math.sin(p.turn * Math.PI) * 0.7 + (1 - p.deal) * 0.6, p.home.z * p.deal);
        p.dos.rotation.set(0, p.home.r + (1 - p.deal) * 4, p.turn * Math.PI);
        p.seal.visible = p.turn < 0.5;
      }
      steam.forEach((s) => {
        const k = moving ? (t * 0.45 + s.k) % 1 : 0;
        s.m.position.set(Math.sin(t + s.k * 5) * 0.08 * k, 0.36 + k * 0.75, 0);
        s.m.scale.setScalar(0.18 + k * 0.34);
        s.m.material.opacity = moving ? 0.22 * Math.sin(k * Math.PI) : 0;
      });
      for (const d of motes) {
        d.m.position.set(d.x + Math.sin(t * 0.3 + d.k) * 0.4, (d.y + t * 0.12 + d.k) % 4, d.z);
        d.m.material.opacity = moving ? (0.25 + 0.25 * Math.sin(t + d.k)) * (1 - now.dim * 0.7) : 0;
      }
      R.render(S, cam);
      api.dirty = false;
      const settling = Math.abs(want.dim - now.dim) > 0.01;
      if (moving || settling) raf = requestAnimationFrame(frame);
    }

    const api = {
      dirty: true,
      kick() { if (!raf) raf = requestAnimationFrame(frame); },
      sync(next) {
        state = next;
        const spot = state.seats.find((p) => p.id === state.spot);
        want.dim = spot ? 1 : 0;
        want.x = spot ? spot.x * 0.92 : 0;
        want.z = spot ? spot.z * 0.92 : 0;
        const ids = new Set(state.seats.map((p) => p.id));
        for (const [id, p] of places) if (!ids.has(id)) { S.remove(p.g); places.delete(id); }
        const deal = dealt !== state.round;
        dealt = state.round;
        state.seats.forEach((seat, k) => {
          let p = places.get(seat.id);
          if (!p) { p = buildPlace(k); places.set(seat.id, p); }
          const x = Math.cos(seat.a);
          const z = Math.sin(seat.a);
          p.cup.position.set(seat.x - x * 0.82 + z * 0.42, 0, seat.z - z * 0.9 - x * 0.42);
          p.home = { x: seat.x - x * 0.95 - z * 0.34, z: seat.z - z * 1.02 + x * 0.34, r: -seat.a + Math.PI / 2 + 0.2 };
          if (deal) { p.deal = full() && state.fresh ? 0 : 1; p.delay = full() ? k * 0.12 : 0; }
          p.flip = seat.flip;
          if (seat.face) { p.mark.material = faceMat(seat.face, seat.spy); p.mark.visible = true; }
          else p.mark.visible = false;
        });
        api.kick();
      },
      dispose() {
        cancelAnimationFrame(raf);
        R.dispose();
        R.forceContextLoss();
      },
    };
    return api;
  }

  /* ---------- один раз: комната ---------- */

  function mount() {
    const wrap = el("div", "sp-stage");
    wrap.dataset.step = "3";
    const ring = el("div", "sp-ring");
    const clock = el("span");
    clock.append(document.createTextNode("—"), el("small", null, ""));
    const bar = el("i", "sp-time");
    ring.append(clock, bar);
    const room = el("div", "sp-room sp-flat");
    const canvas = el("canvas", "sp-gl");
    canvas.setAttribute("aria-hidden", "true");
    const string = svg("svg", { class: "sp-strings", viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true" });
    const flash = el("div", "sp-flash");
    room.append(canvas, string, flash);
    wrap.append(ring, room);
    const s = {
      wrap, room, ring, clock, string, flash, canvas, scene: null, gone: false,
      seats: new Map(), beams: new Map(), timers: [], round: 0, phase: "", revealRound: 0,
      dressed: new Set(), flipped: new Set(), step: 3, spotId: null, ids: [], fresh: false,
    };
    loadThree().then((T) => {
      if (s.gone) return;
      s.scene = buildScene(T, canvas);
      room.classList.remove("sp-flat");
      apply(s);
    }).catch(() => { /* без WebGL остаётся нарисованный стол */ });
    return s;
  }

  function buildSeat() {
    const seat = el("button", "sp-seat");
    seat.type = "button";
    const plate = el("span", "sp-plate");
    const front = el("span", "sp-front");
    const name = el("b");
    const tag = el("small");
    front.append(name, tag);
    const back = el("span", "sp-back");
    const who = el("b");
    const role = el("small");
    back.append(who, role);
    plate.append(front, back);
    seat.append(plate);
    const item = { seat, name, tag, who, role, handler: null, color: "" };
    seat.addEventListener("click", () => { if (item.handler) item.handler(); });
    return item;
  }

  /* ---------- раскрытие ---------- */

  const later = (s, ms, fn) => s.timers.push(setTimeout(fn, ms));
  const clearTimers = (s) => { s.timers.forEach(clearTimeout); s.timers = []; };

  /* ---------- раскрытие ---------- */

  function setStep(s, n) {
    s.step = n;
    s.wrap.dataset.step = String(n);
  }

  function confetti(s, winner) {
    const colors = winner === "spy" ? ["#ff5a4e", "#2a2a38", "#ffcc66", "#e9eefb", "#c43a2f"] : ["#ffcc66", "#7ad0ff", "#9be08f", "#ff8f7a", "#d6a2ff"];
    for (let i = 0; i < 30; i += 1) {
      const a = (i / 30) * Math.PI * 2 + (i % 3) * 0.2;
      const r = 90 + ((i * 37) % 90);
      const piece = el("i", "sp-conf");
      piece.style.setProperty("--c", colors[i % 5]);
      piece.style.setProperty("--dx", `${Math.round(Math.cos(a) * r)}px`);
      piece.style.setProperty("--dy", `${Math.round(Math.sin(a) * r * 0.8 - 50)}px`);
      piece.style.setProperty("--r", `${((i * 97) % 720) - 360}deg`);
      piece.style.setProperty("--d", `${(i % 6) * 0.04}s`);
      s.room.append(piece);
      later(s, 2400, () => piece.remove());
    }
  }

  function spotAt(s, id) { s.spotId = id; }

  function finalReveal(s, result) {
    clearTimers(s);
    s.ids.forEach((id) => { s.dressed.add(id); s.flipped.add(id); });
    s.spotId = null;
    setStep(s, 3);
  }

  function playReveal(s, result) {
    clearTimers(s);
    if (!full()) { finalReveal(s, result); return; }
    s.dressed.clear();
    s.flipped.clear();
    setStep(s, 0);
    const others = s.ids.filter((id) => id !== result.spy);
    others.forEach((id, k) => later(s, 450 + k * 330, () => { spotAt(s, id); apply(s); }));
    const t0 = 450 + others.length * 330 + 100;
    later(s, t0, () => { spotAt(s, result.spy); apply(s); });
    later(s, t0 + 500, () => {
      s.dressed.add(result.spy);
      s.flipped.add(result.spy);
      setStep(s, 1);
      s.room.classList.add("sp-shake");
      s.flash.classList.remove("sp-go");
      void s.flash.offsetWidth;
      s.flash.classList.add("sp-go");
      apply(s);
    });
    later(s, t0 + 1100, () => s.room.classList.remove("sp-shake"));
    others.forEach((id, k) => later(s, t0 + 1300 + k * 220, () => { s.dressed.add(id); s.flipped.add(id); apply(s); }));
    const tEnd = t0 + 1300 + others.length * 220 + 300;
    later(s, tEnd, () => setStep(s, 2));
    later(s, tEnd + 900, () => {
      setStep(s, 3);
      s.spotId = null;
      confetti(s, result.winner);
      apply(s);
    });
  }

  /* ---------- перекраска на месте ---------- */

  function apply(s) {
    const ctx = s.ctx;
    if (!ctx) return;
    const { round, opts } = ctx;
    const revealing = round.phase === "reveal" && round.result;
    const spotOn = s.spotId != null && (round.phase === "vote" || revealing);
    s.room.classList.toggle("sp-dim", spotOn);
    const seats = [];
    s.ids.forEach((id) => {
      const item = s.seats.get(id);
      const pos = s.pos.get(id);
      const set = (cls, on) => item.seat.classList.toggle(cls, on);
      const selectable = Boolean(opts.selectable && opts.selectable(id));
      item.seat.disabled = !selectable;
      item.handler = selectable ? () => opts.onPick(id) : null;
      const accused = round.phase === "vote" && round.vote && round.vote.target === id;
      const accuser = round.phase === "vote" && round.vote && round.vote.accuser === id;
      const turn = round.phase === "discussion" ? round.turn : null;
      const asking = Boolean(turn && turn.asker === id);
      const asked = Boolean(turn && turn.target === id);
      const open = s.dressed.has(id) && Boolean(revealing);
      const spy = open && round.result.spy === id;
      const won = revealing && (round.result.winner === "spy") === (round.result.spy === id);
      set("sp-me", id === ctx.you);
      set("sp-pick", selectable);
      set("sp-armed", opts.armedId === id);
      set("sp-target", accused);
      set("sp-asking", asking);
      set("sp-asked", asked);
      set("sp-focus", spotOn && s.spotId === id);
      set("sp-open", open);
      set("sp-isspy", spy);
      set("sp-win", s.step >= 3 && Boolean(won));
      set("sp-lose", s.step >= 3 && Boolean(revealing) && !won);
      const tag = opts.armedId === id ? "ещё раз" : accused ? "обвиняют" : accuser ? "обвиняет" : selectable ? "выбрать"
        : asking ? "вопрос" : asked ? "отвечает" : id === ctx.you ? "это вы" : "за столом";
      item.tag.textContent = tag;
      item.who.textContent = item.name.textContent;
      item.role.textContent = open ? (spy ? "ШПИОН" : (round.result.roles && round.result.roles[id]) || "агент") : "";
      item.seat.setAttribute("aria-label", open ? `${item.name.textContent}: ${item.role.textContent}` : `${item.name.textContent}, ${tag}`);
      seats.push({
        id, a: pos.a, x: pos.x, z: pos.z, flip: s.flipped.has(id),
        face: revealing ? (round.result.spy === id ? "?" : Array.from(round.result.location.zh || "")[0] || "·") : "",
        spy: Boolean(revealing && round.result.spy === id),
      });
    });
    syncBeams(s, round, ctx.you);
    if (s.scene) s.scene.sync({ round: s.round, fresh: s.fresh, spot: spotOn ? s.spotId : null, seats });
  }

  /* Красная нить от обвинителя к обвиняемому, как на доске сыщика; в финале —
     ваш собственный голос. Чужие финальные голоса сервер не показывает. */
  function syncBeams(s, round, you) {
    const want = [];
    // Золотая нить — вопрос, красная — обвинение.
    if (round.phase === "discussion" && round.turn) want.push([round.turn.asker, round.turn.target, "sp-ask"]);
    if (round.phase === "vote" && round.vote) want.push([round.vote.accuser, round.vote.target]);
    if (round.phase === "final_vote" && round.final_vote && round.final_vote.your_vote != null) {
      want.push([you, round.final_vote.your_vote]);
    }
    const keys = new Set();
    for (const [from, to, kind] of want) {
      const a = s.pos.get(from);
      const b = s.pos.get(to);
      if (!a || !b) continue;
      const key = `${kind || "vote"}:${from}>${to}`;
      keys.add(key);
      if (s.beams.has(key)) continue;
      const x1 = a.sx * W;
      const y1 = a.sy * H;
      const x2 = b.sx * W;
      const y2 = b.sy * H;
      const g = svg("g", { class: kind ? `sp-beam ${kind}` : "sp-beam" });
      const d = `M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 34} ${x2} ${y2}`;
      g.append(svg("path", { d, class: "sp-thread", pathLength: "1" }),
        svg("circle", { cx: x1, cy: y1, r: 5, class: "sp-pin" }),
        svg("circle", { cx: x2, cy: y2, r: 7, class: "sp-pin" }));
      s.string.append(g);
      s.beams.set(key, g);
    }
    for (const [key, beam] of s.beams) {
      if (!keys.has(key)) { beam.remove(); s.beams.delete(key); }
    }
  }

  /* ---------- вход ---------- */

  function ringFor(s, c, round) {
    const span = s.clock;
    const { ring } = s;
    let caption = "ДО КОНЦА РАУНДА";
    let seconds = 0;
    let key = null;
    let total = 1;
    ring.classList.remove("sp-paused", "sp-urgent");
    if (round.phase === "discussion") {
      key = "round";
      seconds = round.seconds_left || 0;
      total = Math.max(60, (c.room.settings.minutes || 8) * 60);
    } else if (round.phase === "vote") {
      caption = "ТАЙМЕР НА ПАУЗЕ";
      seconds = round.seconds_left || 0;
      total = Math.max(60, (c.room.settings.minutes || 8) * 60);
      ring.classList.add("sp-paused");
    } else if (round.phase === "final_vote") {
      caption = "ФИНАЛ";
      key = "final";
      seconds = round.final_vote.seconds_left || 0;
      total = FINAL_SECONDS;
    } else {
      caption = "РАСКРЫТИЕ";
    }
    if (key) { span.dataset.timer = key; span.dataset.total = String(total); }
    else { delete span.dataset.timer; delete span.dataset.total; }
    span.classList.remove("is-low", "is-critical");
    if (round.phase === "reveal") span.firstChild.textContent = "—";
    else span.firstChild.textContent = c.format(seconds);
    span.lastChild.textContent = caption;
    ring.style.setProperty("--p", round.phase === "reveal" ? "0" : String(Math.round(Math.min(1, seconds / total) * 100)));
    if (key && seconds <= 30) ring.classList.add("sp-urgent");
  }

  /* Возвращает постоянный узел комнаты. opts: selectable(id), armedId,
     onPick(id) — выбор игрока касанием за столом. */
  function draw(c, round, opts) {
    if (!stage) stage = mount();
    const s = stage;
    const you = c.you;
    const ids = round.participants.slice();
    s.ctx = { round, opts: opts || {}, you };
    s.pos = layout(ids, you);
    s.ids = ids;
    s.room.classList.toggle("sp-crowd", ids.length > 6);
    // Игроки приходят и уходят между раундами; сидящие остаются теми же узлами.
    ids.forEach((id, k) => {
      let item = s.seats.get(id);
      if (!item) {
        item = buildSeat();
        s.seats.set(id, item);
        s.room.insertBefore(item.seat, s.flash);
      }
      item.seat.style.setProperty("--pc", COLORS[k % COLORS.length]);
      const pos = s.pos.get(id);
      item.seat.style.left = `${(pos.sx * 100).toFixed(2)}%`;
      item.seat.style.top = `${(pos.sy * 100).toFixed(2)}%`;
      const name = c.nameOf(id);
      if (item.name.textContent !== name) item.name.textContent = name;
    });
    for (const [id, item] of s.seats) {
      if (!ids.includes(id)) { item.seat.remove(); s.seats.delete(id); s.dressed.delete(id); s.flipped.delete(id); }
    }
    // Новый раунд: досье раздаются заново.
    if (s.round !== round.number) {
      clearTimers(s);
      s.fresh = round.phase === "discussion";
      s.round = round.number;
      s.dressed.clear();
      s.flipped.clear();
      s.spotId = null;
      s.room.classList.remove("sp-shake");
      s.beams.forEach((beam) => beam.remove());
      s.beams.clear();
    }
    ringFor(s, c, round);
    if (round.phase === "reveal" && round.result) {
      if (s.revealRound !== round.number) {
        // Раскрытие, которое видим «вживую», разыгрываем; зайдя в уже
        // закрытый раунд — показываем итог сразу.
        const live = ["discussion", "vote", "final_vote"].includes(s.phase);
        s.revealRound = round.number;
        if (live) playReveal(s, round.result); else finalReveal(s, round.result);
      }
    } else {
      setStep(s, 3);
      s.spotId = round.phase === "vote" && round.vote ? round.vote.target : null;
    }
    s.phase = round.phase;
    apply(s);
    if (s.scene) s.scene.kick();
    return s.wrap;
  }

  function drop() {
    if (!stage) return;
    clearTimers(stage);
    stage.gone = true;
    if (stage.scene) stage.scene.dispose();
    stage.wrap.remove();
    stage = null;
  }

  window.ZhidaoSpyStage = { draw, drop, layout };
}());
