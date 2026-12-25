"use strict";

/* «Саботаж»: ночная станция над морем. Реактор в стекле, вокруг него полоса
   заданий экипажа и терминалы, по кругу -- человечки по числу игроков.
   Выведенный становится призраком, на собрании воет тревога. Ролей сцена не
   знает и не показывает. */

window.Scenes19 = window.Scenes19 || {};
window.Scenes19.sabotage = function (K, scene, camera) {
  const { T, TAU, std, gloss, flat, clear, rbox, box, cyl, ball, dome, ring, plane, group, canvas, text, sign, halo, billboard, tone } = K;

  camera.position.set(0, 4.3, 6.4);
  camera.lookAt(0, 0.62, 0);

  const sea = K.night(scene, { top: "#02060f", middle: "#0b1d4a", low: "#1f5484", moon: [6.5, 4.5, -24], sea: -1.1 });

  // --- палуба ---------------------------------------------------------------------------------
  const floor = canvas(1024, 1024, (g, w) => {
    const c = w / 2;
    g.fillStyle = "#1c3f6e";
    g.fillRect(0, 0, w, w);
    g.strokeStyle = "rgba(9,24,48,.9)";
    g.lineWidth = 6;
    for (let i = 0; i <= w; i += 96) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, w); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
    g.fillStyle = "rgba(150,200,255,.35)";
    for (let x = 14; x < w; x += 96) for (let y = 14; y < w; y += 96) { g.fillRect(x, y, 8, 8); g.fillRect(x + 68, y + 68, 8, 8); }
    const circle = (r, color, width, dash) => { g.setLineDash(dash || []); g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); };
    circle(430, "#ffc53d", 26, [44, 34]);
    circle(392, "#63e6ff", 7);
    circle(250, "rgba(99,230,255,.6)", 5);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      g.strokeStyle = "rgba(99,230,255,.55)"; g.lineWidth = 8;
      g.beginPath(); g.moveTo(c + Math.cos(a) * 250, c + Math.sin(a) * 250); g.lineTo(c + Math.cos(a) * 390, c + Math.sin(a) * 390); g.stroke();
    }
  }, "deck");
  const steel = gloss(0x3a5c8c, { metalness: 0.55, roughness: 0.35 });
  const dark = std(0x14233f, { metalness: 0.4, roughness: 0.5 });
  const top = K.mesh(K.geometry("deck-top", () => new T.CircleGeometry(3.42, 6)), std(0xffffff, { map: floor, metalness: 0.3, roughness: 0.5 }), 0, 0.004, 0);
  top.rotation.x = -Math.PI / 2;
  scene.add(cyl(3.42, 3.2, 0.34, dark, 0, -0.17, 0, 6), top);
  scene.children[scene.children.length - 2].rotation.y = Math.PI / 6;
  top.rotation.z = 0;
  const rimGlow = ring(3.42, 0.035, flat(0x6fe0ff), 0, 0.01, 0, TAU, 6);
  rimGlow.rotation.x = Math.PI / 2;
  scene.add(rimGlow);
  [0, 1, 2, 3, 4, 5].forEach((i) => {
    const a = (i / 6) * TAU;
    scene.add(cyl(0.16, 0.22, 1.2, dark, Math.cos(a) * 2.8, -0.9, Math.sin(a) * 2.8, 10), halo(0x3fd0ff, 0.6, Math.cos(a) * 3.42, 0.03, Math.sin(a) * 3.42, 0.6));
  });
  for (let i = 0; i <= 12; i += 1) {
    const a = Math.PI + (i / 12) * Math.PI;
    scene.add(cyl(0.03, 0.03, 0.55, steel, Math.cos(a) * 3.22, 0.27, Math.sin(a) * 3.22 * 0.9, 8), ball(0.05, flat(0xffd35a), Math.cos(a) * 3.22, 0.57, Math.sin(a) * 3.22 * 0.9, 8));
  }
  const rail = ring(3.22, 0.032, steel, 0, 0.5, 0, Math.PI, 48);
  rail.rotation.set(Math.PI / 2, 0, Math.PI);
  rail.scale.y = 0.9;
  scene.add(rail);

  // --- реактор ----------------------------------------------------------------------------------
  const reactor = group(0, 0, 0);
  scene.add(reactor);
  reactor.add(cyl(0.95, 1.12, 0.26, steel, 0, 0.13, 0, 8), cyl(0.78, 0.9, 0.14, dark, 0, 0.33, 0, 8));
  const baseRing = ring(0.86, 0.035, flat(0x6fe0ff), 0, 0.4, 0);
  baseRing.rotation.x = Math.PI / 2;
  reactor.add(baseRing, cyl(0.64, 0.64, 1.35, clear(0xa9ecff, 0.11), 0, 1.08, 0, 28), cyl(0.74, 0.68, 0.16, steel, 0, 1.83, 0, 8), cyl(0.42, 0.62, 0.16, dark, 0, 1.98, 0, 8));
  const tip = ball(0.07, flat(0xff5a6a), 0, 2.3, 0, 10);
  reactor.add(cyl(0.02, 0.02, 0.24, steel, 0, 2.16, 0, 6), tip);
  [-0.5, 0.5].forEach((x) => [-0.4, 0.4].forEach((z) => reactor.add(cyl(0.03, 0.03, 1.36, steel, x, 1.08, z, 8))));
  const coreLook = new T.MeshStandardMaterial({ color: tone(0x59e6ff), emissive: tone(0x17a0d8), emissiveIntensity: 1.1, roughness: 0.25, metalness: 0.2, flatShading: true });
  const core = K.mesh(K.geometry("core", () => new T.IcosahedronGeometry(0.34, 0)), coreLook, 0, 1.1, 0);
  const orbitLook = new T.MeshBasicMaterial({ color: tone(0xbff6ff), toneMapped: false });
  const orbits = [0.47, 0.58].map((r) => ring(r, 0.016, orbitLook, 0, 1.1, 0));
  const coreGlow = halo(0x39c6ff, 2.5, 0, 1.1, 0, 0.6);
  const coreLight = new T.PointLight(tone(0x3fd0ff), 1.1, 6);
  coreLight.position.set(0, 1.2, 0.4);
  reactor.add(core, ...orbits, coreGlow, coreLight);

  const segments = [];
  const lit = flat(0x66ffae);
  const unlit = flat(0x1a355c);
  for (let i = 0; i < 24; i += 1) {
    const a = Math.PI - (i / 24) * TAU;
    const s = rbox(0.24, 0.07, 0.15, unlit, Math.sin(a) * 1.42, 0.05, Math.cos(a) * 1.42, 0.025);
    s.rotation.y = a;
    segments.push(s);
    scene.add(s);
  }

  // --- терминалы и тревога ------------------------------------------------------------------------
  const screenMap = (n, done) => canvas(192, 128, (g, w, h) => {
    g.fillStyle = done ? "#0b4a34" : "#0a2b55";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = done ? "#7dffc0" : "#6fe0ff";
    g.lineWidth = 8;
    g.strokeRect(4, 4, w - 8, h - 8);
    text(g, done ? "完成" : "任务", w / 2, h / 2 - 14, 46, "#ffffff");
    text(g, `0${n}`, w / 2, h / 2 + 34, 30, done ? "#7dffc0" : "#9fe8ff");
  }, `screen|${n}|${done}`);
  const consoles = [-2.35, -1.02, 1.02, 2.35].map((side, i) => {
    const a = Math.PI + side * 0.72;
    const station = group(Math.sin(a) * 2.95, 0, Math.cos(a) * 2.75);
    station.rotation.y = a + Math.PI;
    const screenLook = new T.MeshBasicMaterial({ map: screenMap(i + 1, false), toneMapped: false });
    const screen = plane(0.5, 0.33, screenLook, 0, 0.72, 0.09);
    screen.rotation.x = -0.35;
    const frame = rbox(0.58, 0.4, 0.07, dark, 0, 0.715, 0.04, 0.02);
    frame.rotation.x = -0.35;
    const lamp = ball(0.05, flat(0xffb02e), 0.22, 0.97, 0, 10);
    station.add(rbox(0.56, 0.5, 0.34, steel, 0, 0.25, 0, 0.06), rbox(0.6, 0.05, 0.38, dark, 0, 0.52, 0, 0.015), frame, screen, lamp);
    scene.add(station);
    return { screen, screenLook, lamp, done: false, n: i + 1 };
  });

  const alarm = new T.PointLight(tone(0xff3344), 0, 10);
  alarm.position.set(0, 2.8, 0.5);
  scene.add(alarm);
  const beacons = [-2.7, 2.7].map((x) => {
    const post = group(x, 0, -1.6, cyl(0.05, 0.07, 1.5, steel, 0, 0.75, 0, 8), dome(0.14, flat(0xff4a5a), 0, 1.52, 0, 0.5), cyl(0.16, 0.16, 0.05, dark, 0, 1.5, 0, 14));
    const sweep = group(0, 1.58, 0);
    [0, Math.PI].forEach((turn) => {
      const ray = K.mesh(K.geometry("ray", () => {
        const made = new T.ConeGeometry(0.34, 1.9, 18, 1, true);
        made.translate(0, -0.95, 0);
        made.rotateZ(Math.PI / 2);
        return made;
      }), clear(0xff3b4e, 0.22, { blending: T.AdditiveBlending, side: T.DoubleSide }));
      ray.rotation.y = turn;
      sweep.add(ray);
    });
    sweep.visible = false;
    post.add(sweep);
    scene.add(post);
    return sweep;
  });

  // --- экипаж ------------------------------------------------------------------------------------
  const COLORS = [0x2fa8ff, 0xff5a5a, 0xffc62e, 0x45d36a, 0xae7bff, 0xff8a2e, 0x22d3b8, 0xff6fb5, 0x6c8cff, 0xe6eef8, 0x9bd12f, 0xe8694a];
  const HAIR = [0x2b1b14, 0x101018, 0x7a4a22, 0x3a2418, 0xc8892c, 0x1b1424];
  const crew = new T.Group();
  scene.add(crew);
  let members = [];
  const beams = new T.Group();
  scene.add(beams);

  // --- голограмма, конфетти, искры ------------------------------------------------------------------
  const holo = new T.Group();
  scene.add(holo);
  const holoMap = (value, color) => canvas(384, 128, (g, w, h) => {
    g.shadowColor = color;
    g.shadowBlur = 22;
    text(g, value, w / 2, h / 2, 80, "#ffffff", w - 30);
    text(g, value, w / 2, h / 2, 80, "#ffffff", w - 30);
  }, `holo|${value}|${color}`);

  const confetti = [];
  const party = new T.Group();
  for (let i = 0; i < 70; i += 1) {
    const piece = plane(0.07, 0.12, flat(COLORS[i % 8], { side: T.DoubleSide }), 0, 0, 0);
    confetti.push({ piece, x: ((i * 37) % 61) / 10 - 3, z: ((i * 53) % 47) / 10 - 2.3, at: ((i * 29) % 70) / 70, spin: 2 + (i % 5) });
    party.add(piece);
  }
  party.visible = false;
  scene.add(party);
  const sparks = [];
  const short = new T.Group();
  for (let i = 0; i < 26; i += 1) {
    const spark = box(0.04, 0.04, 0.12, flat(i % 3 ? 0xff8a3d : 0xfff0a0), 0, 0, 0);
    sparks.push({ spark, a: (i * 2.4) % TAU, up: 0.5 + (i % 5) * 0.22, at: ((i * 17) % 26) / 26 });
    short.add(spark);
  }
  short.visible = false;
  scene.add(short);

  // --- состояние игры ------------------------------------------------------------------------------
  let fingerprint = "";
  let meeting = false;
  let shownPlayers = null;

  function update(data) {
    const game = data && data.game;
    const key = JSON.stringify(game && [game.status, game.players, game.alive, game.bar, game.results && game.results.winner, game.cancelled]);
    if (key === fingerprint) return null;
    fingerprint = key;
    meeting = Boolean(game && game.status === "meeting");
    const over = Boolean(game && game.status === "over" && !game.cancelled);
    const winner = over && game.results ? game.results.winner : null;
    const lost = Boolean(winner && winner !== "crew");
    const running = Boolean(game && (game.status === "running" || game.status === "meeting"));
    const idle = !game || game.cancelled;

    const color = meeting || lost ? 0xff5a6a : winner === "crew" ? 0xffd35a : 0x59e6ff;
    coreLook.color.copy(tone(color));
    coreLook.emissive.copy(tone(meeting || lost ? 0xb01528 : winner === "crew" ? 0xc08800 : 0x17a0d8));
    orbitLook.color.copy(tone(meeting || lost ? 0xffc0c6 : winner === "crew" ? 0xfff0b0 : 0xbff6ff));
    coreGlow.material.color.copy(tone(color));
    coreLight.color.copy(tone(color));

    const bar = game && game.status !== "lobby" && !idle ? game.bar || 0 : 0;
    const count = Math.round((bar / 100) * segments.length);
    segments.forEach((s, i) => { s.material = i < count ? lit : unlit; });
    consoles.forEach((c) => {
      const done = bar >= c.n * 25 - 0.5;
      if (done !== c.done) { c.done = done; c.screenLook.map = screenMap(c.n, done); }
      c.lamp.material = flat(done ? 0x66ffae : 0xffb02e);
    });

    // Экипаж: по человечку на игрока (не больше двенадцати, точное число -- в подписи).
    const total = !idle && game.status !== "over" ? Math.min(12, game.players) : 6;
    const standing = running ? Math.min(total, game.alive) : total;
    K.empty(crew);
    K.empty(beams);
    members = [];
    for (let i = 0; i < total; i += 1) {
      const out = i >= standing;
      const c = K.chibi({ shirt: COLORS[i % 12], pants: 0x1b2a48, hair: HAIR[i % 6], hat: i % 3 === 1 ? "helmet" : "headset", hatColor: i % 3 === 1 ? 0xffd23f : COLORS[i % 12], ghost: out });
      const a = (i / Math.max(1, total)) * TAU + 0.35;
      const radius = meeting ? 1.95 : 2.42;
      const x = Math.sin(a) * radius;
      const z = Math.cos(a) * radius * 0.9;
      c.g.position.set(x, 0, z);
      // Лицом к реактору и чуть к зрителю, чтобы спины не закрывали лица.
      c.g.rotation.y = Math.atan2(-x, 3.4 - z);
      c.g.scale.setScalar(0.82);
      crew.add(c.g);
      const fresh = shownPlayers !== null && i >= shownPlayers && game && game.status === "lobby";
      let beam = null;
      if (fresh) {
        beam = cyl(0.3, 0.3, 2.6, clear(0x8ff0ff, 0.35, { blending: T.AdditiveBlending }), x, 1.3, z, 18);
        beams.add(beam);
      }
      members.push({ c, out, beam, born: fresh ? -1 : null });
    }
    shownPlayers = total;

    K.empty(holo);
    const word = meeting ? ["紧急会议", "#ff3b4e"] : winner === "crew" ? ["任务完成", "#3fe08a"] : lost ? ["系统故障", "#ff3b4e"]
      : running ? [`${game.bar}%`, "#39c6ff"] : ["集合", "#39c6ff"];
    holo.add(billboard(holoMap(word[0], word[1]), 1.85, 0.62, 0, 2.6, 0, true));
    party.visible = winner === "crew";
    short.visible = lost;

    if (idle) return "Станция ждёт экипаж";
    if (game.status === "lobby") return `Экипаж собирается · в лобби ${game.players}`;
    if (meeting) return "Тревога! Собрание экипажа";
    if (over) return winner === "crew" ? "Станция спасена" : "Саботажники победили";
    return `Задания экипажа ${game.bar}% · в игре ${game.alive} из ${game.players}`;
  }

  function frame(t) {
    sea(t);
    core.rotation.set(t * 0.6, t * 0.9, 0);
    core.position.y = 1.1 + Math.sin(t * 1.6) * 0.06;
    orbits[0].rotation.set(t * 1.4, 0.7, t * 0.3);
    orbits[1].rotation.set(1.2, t * -1.1, t * 0.7);
    coreGlow.material.opacity = 0.55 + Math.sin(t * (meeting ? 7 : 2.4)) * 0.12;
    tip.visible = !t || (t * 1.4) % 1 < 0.6;
    alarm.intensity = meeting ? 1.4 + Math.sin(t * 6) * 0.9 : 0;
    beacons.forEach((b, i) => { b.visible = meeting; b.rotation.y = t * 3.2 + i * 1.6; });
    holo.position.y = Math.sin(t * 1.8) * 0.05;
    members.forEach((m, i) => {
      m.c.live(t);
      if (m.out) {
        m.c.g.position.y = 0.34 + Math.sin(t * 1.5 + i) * 0.1;
        return;
      }
      if (m.born === -1) m.born = t;
      const k = m.born === null || !t ? 1 : Math.min(1, (t - m.born) / 0.8);
      m.c.g.position.y = (1 - k) ** 2 * 2.2 + (meeting ? 0 : Math.abs(Math.sin(t * 2 + i)) * 0.035 * k);
      if (m.beam) m.beam.visible = k < 1;
      // На собрании показывают друг на друга, в работе -- машут руками у терминалов.
      m.c.armR.rotation.x = meeting && (t + i) % 3 < 1.1 ? -1.5 : meeting ? 0 : Math.sin(t * 3 + i) * 0.25;
      m.c.armL.rotation.x = meeting ? 0 : -Math.sin(t * 3 + i) * 0.25;
    });
    if (party.visible) {
      confetti.forEach((c) => {
        const k = (c.at + t * 0.22) % 1;
        c.piece.position.set(c.x + Math.sin(t * 2 + c.spin) * 0.15, 3.3 - k * 3.2, c.z);
        c.piece.rotation.set(t * c.spin, t * c.spin * 0.7, 0);
      });
    }
    if (short.visible) {
      sparks.forEach((s) => {
        const k = (s.at + t * 0.9) % 1;
        const r = 0.3 + k * 1.3;
        s.spark.position.set(Math.sin(s.a) * r, 1.1 + s.up * k * 2 - k * k * 2.1, Math.cos(s.a) * r);
        s.spark.lookAt(0, 1.1, 0);
      });
    }
  }

  [core, ...orbits, tip, ...segments, ...beacons, ...consoles.flatMap((c) => [c.screen, c.lamp]), crew, beams, holo, party, short].forEach(K.live);
  K.bake(scene);

  return { update, frame, picks: () => [], sway: 0.45, aspect: 1.45 };
};
