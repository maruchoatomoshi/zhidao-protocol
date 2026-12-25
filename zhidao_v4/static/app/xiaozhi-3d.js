"use strict";

/* Сяочжи в 3D. window.Xiaozhi.mount(host, { mood, mini }) -> { mood(name), talk(ms), destroy() }.
   Настроения: calm, happy, wow, think, sad. Лицо нарисовано на экране, голова — «подушка» из кода (без моделей).
   three.js берётся из vendor/ и грузится только когда фигурка впервые нужна; без WebGL остаётся картинка. */
(function () {
  const BASE = document.currentScript.src;
  const MOODS = ["calm", "happy", "wow", "think", "sad"];
  const still = () => Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  let libPromise = null;
  let audio = null;
  // Голос: короткое «чириканье». Каждый слог — [частота в начале, в конце, длительность].
  const VOICE = {
    calm: [[660, 780, .07], [740, 700, .06], [700, 880, .09]],
    happy: [[660, 990, .07], [880, 1320, .07], [1175, 1568, .12]],
    wow: [[520, 1400, .16], [1400, 1760, .08]],
    think: [[520, 500, .1], [0, 0, .08], [560, 700, .14]],
    sad: [[620, 520, .14], [520, 370, .24]],
  };
  // Тембр следует купленному набору звуков: с «Аркадой» он говорит по-восьмибитному.
  const TIMBRE = { snd_arcade: "square", snd_modem: "sawtooth", snd_finale: "triangle", snd_flute: "sine", snd_chime: "sine", snd_crystal: "sine" };
  const stored = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } };
  function voice(mood) {
    const prefs = stored("os-account19-prefs");
    if (prefs && prefs.sound === false) return;                        // звук выключен в «Системе»
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;   // до первого касания браузер молчит
    const shop = stored("os-account19-shop");
    const wave = TIMBRE[shop && shop.equipped && shop.equipped.sounds] || "triangle";
    const loud = wave === "square" || wave === "sawtooth" ? .035 : .09;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      let at = audio.currentTime + .01;
      for (const [from, to, len] of VOICE[mood] || VOICE.calm) {
        if (from) {
          const osc = audio.createOscillator(), gain = audio.createGain();
          osc.type = wave;
          osc.frequency.setValueAtTime(from, at);
          osc.frequency.exponentialRampToValueAtTime(to, at + len);
          gain.gain.setValueAtTime(.0001, at);
          gain.gain.exponentialRampToValueAtTime(loud, at + .012);
          gain.gain.exponentialRampToValueAtTime(.0001, at + len);
          osc.connect(gain).connect(audio.destination);
          osc.start(at);
          osc.stop(at + len + .02);
        }
        at += len + .015;
      }
    } catch (e) { /* без звука */ }
  }

  function lib() {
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

  function mount(host, options) {
    const opt = options || {};
    const mini = Boolean(opt.mini);
    let mood = MOODS.includes(opt.mood) ? opt.mood : "calm";
    let dead = false, engine = null, talkUntil = 0, hopAt = 0;
    const now = () => performance.now() / 1000;
    host.classList.add("xz-host");
    const flat = document.createElement("img");
    flat.className = "xz-flat";
    flat.alt = "Сяочжи";
    const showFlat = () => { flat.src = new URL(`./assets/zero/xiaozhi/${mood}.webp`, BASE).href; };
    showFlat();
    host.append(flat);

    const api = {
      mood(name, quiet) {
        if (!MOODS.includes(name)) return;
        const changed = name !== mood;
        mood = name;
        host.dataset.mood = name;
        if (!engine) showFlat();
        if (changed && !quiet) { hopAt = now(); talkUntil = now() + 1.4; voice(mood); }
      },
      mouth(active) { talkUntil = active ? now() + .085 : 0; },
      talk(ms) { talkUntil = now() + (ms || 1400) / 1000; hopAt = now(); voice(mood); },
      destroy() {
        dead = true;
        if (engine) engine.dispose();
        engine = null;
        flat.remove();
      },
    };
    host.dataset.mood = mood;
    host.addEventListener("click", () => { if (!dead && !opt.externalVoice) api.talk(1200); });

    lib().then((T) => {
      if (dead) return;
      try { engine = build(T, host, mini, () => ({ mood, talkUntil, hopAt })); flat.remove(); } catch (e) { engine = null; }
    }).catch(() => {});
    return api;
  }

  function build(T, host, mini, state) {
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.className = "xz-canvas";
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(28, 1, .1, 60);
    const trash = [];
    const keep = (x) => { trash.push(x); return x; };
    const col = (hex) => new T.Color(hex).convertSRGBToLinear();

    // окружение для бликов: тёмная комната с тремя «окнами»
    const room = new T.Scene();
    room.add(new T.Mesh(new T.SphereGeometry(10, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, color: col(0x2a3152) })));
    [[0xfff3df, -5, 4, 5, 4], [0xffa04a, 7, 1, -3, 3], [0x58e8ff, -7, -2, -2, 2.4], [0x8f7bd8, 0, -7, 2, 5]].forEach(([c, x, y, z, s]) => {
      const p = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ color: col(c), side: T.DoubleSide }));
      p.position.set(x, y, z); p.lookAt(0, 0, 0); room.add(p);
    });
    const pmrem = new T.PMREMGenerator(renderer);
    const env = keep(pmrem.fromScene(room, .04));
    scene.environment = env.texture;
    pmrem.dispose();

    scene.add(new T.HemisphereLight(0xcfe2ff, 0x33234a, .35));
    const key = new T.DirectionalLight(0xfff2e0, .7); key.position.set(-3, 4, 5); scene.add(key);
    const rim = new T.DirectionalLight(0xff9c40, 1.1); rim.position.set(5, 1.5, -2.5); scene.add(rim);
    const rim2 = new T.DirectionalLight(0x46d8ff, .7); rim2.position.set(-5, -1, -2.5); scene.add(rim2);

    const A = 1.3, B = 1.0, C = .95, P = 2.7;
    const pw = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
    function shell() {
      const g = new T.SphereGeometry(1, mini ? 56 : 96, mini ? 40 : 64), p = g.attributes.position, n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const k = Math.pow(Math.abs(x) ** P + Math.abs(y) ** P + Math.abs(z) ** P, -1 / P);
        p.setXYZ(i, x * k * A, y * k * B, z * k * C);
        const nx = pw(x * k, P - 1) / A, ny = pw(y * k, P - 1) / B, nz = pw(z * k, P - 1) / C, l = Math.hypot(nx, ny, nz);
        n.setXYZ(i, nx / l, ny / l, nz / l);
      }
      return g;
    }
    const front = (x, y) => C * Math.pow(Math.max(0, 1 - Math.abs(x / A) ** P - Math.abs(y / B) ** P), 1 / P);
    const round = (u, v, q) => { const m = Math.max(Math.abs(u), Math.abs(v)); return m ? m / Math.pow(Math.abs(u) ** q + Math.abs(v) ** q, 1 / q) : 0; };
    function patch(w, h, q, lift) {
      const g = new T.PlaneGeometry(2, 2, 64, 48), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i), v = p.getY(i), s = round(u, v, q), x = u * s * w, y = v * s * h - .04;
        p.setXYZ(i, x, y, front(x, y) + lift);
      }
      g.computeVertexNormals();
      return g;
    }
    function outline(w, h, q, lift, r) {
      const pts = [];
      for (let i = 0; i < 80; i++) {
        const a = (i / 80) * Math.PI * 2, u = Math.cos(a), v = Math.sin(a);
        const s = 1 / Math.pow(Math.abs(u) ** q + Math.abs(v) ** q, 1 / q), x = u * s * w, y = v * s * h - .04;
        pts.push(new T.Vector3(x, y, front(x, y) + lift));
      }
      return new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 160, r, 10, true);
    }
    function belt(y, r) {                                  // шов по корпусу
      const pts = [];
      const k = Math.pow(1 - Math.abs(y / B) ** P, 1 / P);
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2, u = Math.cos(a), v = Math.sin(a);
        const s = 1 / Math.pow(Math.abs(u) ** P + Math.abs(v) ** P, 1 / P);
        pts.push(new T.Vector3(u * s * A * k * 1.002, y, v * s * C * k * 1.002));
      }
      return new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 128, r, 8, true);
    }
    const mat = (color, extra) => new T.MeshPhysicalMaterial(Object.assign({ color: col(color), roughness: .28, metalness: .05, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: .9 }, extra));
    const white = mat(0xf1eef6), teal = mat(0x2fd2c2, { emissive: col(0x0d7a70), emissiveIntensity: .6 });
    const metal = mat(0x9aa3b8, { metalness: .85, roughness: .25 }), dark = mat(0x3a4058, { metalness: .5 });
    const neon = new T.MeshBasicMaterial({ color: col(0x66f5e4), toneMapped: false });

    const bot = new T.Group(), head = new T.Group(); bot.add(head); scene.add(bot);
    const add = (geo, m, parent) => { const mesh = new T.Mesh(geo, m); (parent || head).add(mesh); return mesh; };
    add(shell(), white);
    add(belt(-.8, .012), dark);
    add(patch(1.09, .77, 4, .004), dark);
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 360;
    const tex = keep(new T.CanvasTexture(cv)); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
    add(patch(1.02, .71, 4, .014), new T.MeshBasicMaterial({ map: tex, toneMapped: false }));
    add(patch(1.02, .71, 4, .024), new T.MeshPhysicalMaterial({ color: 0x000000, roughness: .06, metalness: 0, clearcoat: 1, transparent: true, blending: T.AdditiveBlending, depthWrite: false, envMapIntensity: .55 }));
    add(outline(1.055, .745, 4, .018, .022), metal);

    [-1, 1].forEach((s) => {
      const cup = new T.Group(); cup.position.set(s * 1.37, -.1, .1); cup.rotation.y = -s * .12; head.add(cup);
      add(new T.CylinderGeometry(.43, .43, .2, 48), white, cup).rotation.z = Math.PI / 2;
      const ringM = add(new T.TorusGeometry(.33, .03, 10, 48), neon, cup); ringM.rotation.y = Math.PI / 2; ringM.position.x = s * .11;
      const pad = add(new T.SphereGeometry(.29, 40, 24), teal, cup); pad.scale.set(.45, 1, 1); pad.position.x = s * .1;
    });
    const antenna = new T.Group(); antenna.position.set(0, B - .03, 0); head.add(antenna);
    add(new T.CylinderGeometry(.14, .2, .08, 32), metal, antenna).position.y = .04;
    add(new T.CylinderGeometry(.032, .045, .42, 16), metal, antenna).position.y = .24;
    const bulbMat = mat(0xffd27a, { emissive: col(0xff9a1f) });
    add(new T.SphereGeometry(.17, 32, 24), bulbMat, antenna).position.y = .54;

    function glow(rgb, size) {
      const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, `rgba(${rgb},.85)`); g.addColorStop(.3, `rgba(${rgb},.25)`); g.addColorStop(1, `rgba(${rgb},0)`);
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
      const s = new T.Sprite(new T.SpriteMaterial({ map: keep(new T.CanvasTexture(c)), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
      s.scale.set(size, size, 1); return s;
    }
    const halo = glow("255,176,70", 1.25); halo.position.y = .54; antenna.add(halo);
    let ring = null, dots = null;
    if (!mini) {
      ring = add(new T.TorusGeometry(.72, .035, 12, 96), neon, scene); ring.rotation.x = Math.PI / 2; ring.position.y = -1.55;
      const inner = add(new T.TorusGeometry(.46, .014, 8, 96), neon, ring); inner.rotation.x = 0;
      const pool = glow("70,240,220", 2.6); pool.position.y = -1.55; pool.scale.set(2.8, .9, 1); scene.add(pool);
      const N = 40, pos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 4.4; pos[i * 3 + 1] = Math.random() * 3.6 - 1.8; pos[i * 3 + 2] = (Math.random() - .5) * 1.6 - .5; }
      const dg = new T.BufferGeometry(); dg.setAttribute("position", new T.BufferAttribute(pos, 3));
      dots = new T.Points(dg, new T.PointsMaterial({ color: col(0x7df7e8), size: .035, transparent: true, opacity: .8, toneMapped: false }));
      scene.add(dots);
    }

    // --- лицо: параметры плавно тянутся к настроению ---
    const FACE = {                      // ширина глаза, высота, дуга-улыбка, наклон бровей, бровь видна, румянец, улыбка рта, открытый рот
      calm:  [30, 38, 0, 0, 0, .25, 1, 0],
      happy: [32, 34, 1, 0, 0, 1, 1, 1],
      wow:   [40, 46, 0, -8, .8, .3, 0, .75],
      think: [30, 30, 0, 14, 1, 0, .15, 0],
      sad:   [28, 34, 0, 18, 1, 0, -1, 0],
    };
    const cur = FACE[state().mood].slice();
    let lookX = 0, lookY = 0;
    function face(t, m, talking) {
      const goal = FACE[m];
      for (let i = 0; i < cur.length; i++) cur[i] += (goal[i] - cur[i]) * .22;
      const [w, h, arc, tilt, brow, blush, smile, open] = cur;
      const x = cv.getContext("2d");
      const g = x.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, "#14203a"); g.addColorStop(1, "#050914");
      x.fillStyle = g; x.fillRect(0, 0, 512, 360);
      x.fillStyle = "#ffffff05";
      for (let y = 4; y < 360; y += 8) x.fillRect(0, y, 512, 2);
      const blink = t % 3.7 < .14 || (t % 11.3 > 11 && t % 11.3 < 11.12);
      x.lineCap = "round"; x.shadowColor = "#35e6d4"; x.shadowBlur = 26;
      [156, 356].forEach((bx, i) => {
        const ex = bx + lookX * 14, ey = 162 + lookY * 10;
        x.strokeStyle = x.fillStyle = "#6dfbea";
        if (arc > .5) { x.lineWidth = 24; x.beginPath(); x.arc(ex, ey + 14, 40, Math.PI * 1.13, Math.PI * 1.87); x.stroke(); }
        else {
          const eh = blink ? 4 : h * (m === "think" && i ? .6 : 1);
          x.beginPath(); x.ellipse(ex, ey, w, eh, 0, 0, Math.PI * 2); x.fill();
          if (!blink) {
            x.shadowBlur = 0; x.fillStyle = "#ffffff";
            x.beginPath(); x.arc(ex + w * .32, ey - eh * .36, w * .24, 0, Math.PI * 2); x.fill();
            x.beginPath(); x.arc(ex - w * .28, ey + eh * .38, w * .11, 0, Math.PI * 2); x.fill();
            x.shadowBlur = 26;
          }
        }
        if (brow > .05) {
          const side = i ? -1 : 1, lift = m === "think" && i ? 18 : 0;
          x.globalAlpha = Math.min(1, brow); x.strokeStyle = "#6dfbea"; x.lineWidth = 13; x.beginPath();
          x.moveTo(ex - 32, ey - 66 - lift + tilt * side); x.lineTo(ex + 32, ey - 66 - lift - tilt * side); x.stroke(); x.globalAlpha = 1;
        }
      });
      if (blush > .03) {
        x.shadowBlur = 22; x.shadowColor = "#ff6fa0"; x.fillStyle = `rgba(255,120,160,${.55 * blush})`;
        [86, 426].forEach((cx) => { x.beginPath(); x.ellipse(cx, 232, 34, 14, 0, 0, Math.PI * 2); x.fill(); });
        x.shadowColor = "#35e6d4";
      }
      x.strokeStyle = x.fillStyle = "#6dfbea"; x.lineWidth = 18;
      const mx = 256 + lookX * 8, my = 252 + lookY * 6;
      if (talking) { x.beginPath(); x.ellipse(mx, my, 30, 9 + Math.abs(Math.sin(t * 16)) * 23, 0, 0, Math.PI * 2); x.fill(); }
      else if (open > .4 && smile > .5) { x.beginPath(); x.arc(mx, my - 18, 42, 0, Math.PI); x.closePath(); x.fill(); x.shadowBlur = 0; x.fillStyle = "#ff8fb4"; x.beginPath(); x.ellipse(mx, my + 14, 18, 8, 0, 0, Math.PI * 2); x.fill(); }
      else if (open > .4) { x.beginPath(); x.arc(mx, my + 4, 20, 0, Math.PI * 2); x.stroke(); }
      else if (m === "think") { x.beginPath(); x.moveTo(mx - 24, my + 6); x.quadraticCurveTo(mx, my + 12, mx + 26, my - 6); x.stroke(); }
      else { x.beginPath(); x.moveTo(mx - 34, my); x.quadraticCurveTo(mx, my + 38 * smile, mx + 34, my); x.stroke(); }
      x.shadowBlur = 0; tex.needsUpdate = true;
    }

    host.append(renderer.domElement);
    let tx = 0, ty = 0, raf = 0, last = 0, lastMoved = 0;
    const onMove = (e) => {
      const r = host.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / 220));
      ty = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / 220));
      lastMoved = performance.now() / 1000;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onMove);
    let cw = 0, ch = 0;
    function size() {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h || (w === cw && h === ch)) return;
      cw = w; ch = h;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      const dist = mini ? 6.6 : 8.6, lookAt = mini ? .12 : -.2;
      camera.position.set(0, lookAt + .25, Math.max(dist, dist * .8 / camera.aspect));
      camera.lookAt(0, lookAt, 0);
      camera.updateProjectionMatrix();
    }
    function frame(ms) {
      raf = requestAnimationFrame(frame);
      if (document.hidden || !host.isConnected || ms - last < (mini ? 32 : 15)) return;
      last = ms;
      size();
      if (!cw) return;
      const t = ms / 1000, s = state(), m = still() ? 0 : 1;
      if (t - lastMoved > 3) { tx = Math.sin(t * .5) * .35 * m; ty = 0; }      // без пальца сам поглядывает по сторонам
      lookX += (tx - lookX) * .12; lookY += (ty - lookY) * .12;
      head.rotation.y += (tx * .4 - head.rotation.y) * .1;
      head.rotation.x += (ty * .16 + (s.mood === "sad" ? .14 : 0) - head.rotation.x) * .1;
      head.rotation.z += ((s.mood === "think" ? .15 : 0) + Math.sin(t * .9) * .025 * m - head.rotation.z) * .1;
      const j = Math.max(0, 1 - (t - s.hopAt) / .55);
      bot.position.y = Math.sin(t * 1.7) * .09 * m + Math.sin(j * Math.PI) * (mini ? .14 : .36) * m - (s.mood === "sad" ? .12 : 0);
      const squash = Math.sin(j * Math.PI * 2) * .05 * m;
      head.scale.set(1 - squash, 1 + squash, 1);
      antenna.rotation.z += ((Math.sin(t * 2.3) * .07 + Math.sin(t * 22) * j * .22) * m + (s.mood === "sad" ? .55 : 0) - antenna.rotation.z) * .3;
      const lit = s.mood === "sad" ? .3 : .85 + Math.sin(t * 2.6) * .15 * m;
      halo.material.opacity = lit; bulbMat.emissiveIntensity = lit;
      if (ring) { const rs = 1 - bot.position.y * .25; ring.scale.set(rs, rs, 1); dots.rotation.y = Math.sin(t * .2) * .25 * m; }
      face(t, s.mood, t < s.talkUntil);
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(frame);

    return {
      dispose() {
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerdown", onMove);
        scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
        trash.forEach((x) => x.dispose());
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      },
    };
  }

  window.Xiaozhi = { mount, moods: MOODS };
}());
