"use strict";

/* 3D-витрины OS 1.9 для «Рынка», «Саботажа» и «Захвата кампуса».

   Подключается только внутри окна игры, которое открывает OS 1.9 (signed.js,
   openLiveFrame). Своих запросов об игре не делает: берёт последний ответ,
   который получила сама игра (window.ZhidaoGameData, событие
   zhidao:game-data), поэтому сцена и экран под ней не расходятся. Ящики на
   прилавке -- товары этого ребёнка, реактор -- полоса заданий экипажа, кампус --
   контуры из campus.geojson с флагами фракций. Высоты зданий условные.

   Нет WebGL -- остаётся обычная картинка игры. */

(function () {
  if (window.ZhidaoHero19) return;
  window.ZhidaoHero19 = true;

  const root = document.documentElement;
  const GAMES = {
    market: { window: "marketWindow" },
    sabotage: { window: "sabotageWindow" },
    // Вводный экран «Захвата» сам данные не повторяет -- просим его обновиться.
    capture: { window: "captureIntro", again: () => window.ZhidaoCaptureIntro?.refresh() },
  };
  const AGAIN_MS = 15000;
  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
    || Boolean(window.ZhidaoMotion && !window.ZhidaoMotion.enabled());

  let three = null;
  const heroes = new Map();

  function canDraw() {
    try {
      const c = document.createElement("canvas");
      return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch (_) { return false; }
  }

  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (!three) {
      three = new Promise((resolve, reject) => {
        const tag = document.createElement("script");
        tag.src = "vendor/three.min.js";
        tag.onload = () => resolve(window.THREE);
        tag.onerror = () => { three = null; reject(new Error("three")); };
        document.head.append(tag);
      });
    }
    return three;
  }

  async function getJson(url) {
    try {
      const response = await fetch(url, { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } });
      return response.ok ? await response.json() : null;
    } catch (_) { return null; }
  }

  // --- общие детали сцен -------------------------------------------------------------------

  const paint = (color, extra) => new window.THREE.MeshLambertMaterial({ color, ...extra });
  const glow = (color, extra) => new window.THREE.MeshBasicMaterial({ color, ...extra });

  function mesh(geometry, material, x = 0, y = 0, z = 0) {
    const m = new window.THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    return m;
  }
  const box = (w, h, d, material, x, y, z) => mesh(new window.THREE.BoxGeometry(w, h, d), material, x, y, z);
  const cyl = (rTop, rBottom, h, sides, material, x, y, z) =>
    mesh(new window.THREE.CylinderGeometry(rTop, rBottom, h, sides), material, x, y, z);
  const ball = (r, material, x, y, z) => mesh(new window.THREE.SphereGeometry(r, 16, 12), material, x, y, z);

  /* Надпись на грани: канва становится картинкой материала. */
  function label(text, fg, bg, w = 128, h = 128, size = 64) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,255,255,.55)";
    g.lineWidth = 6;
    g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = fg;
    g.textAlign = "center";
    g.textBaseline = "middle";
    let px = size;
    g.font = `700 ${px}px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`;
    while (px > 14 && g.measureText(text).width > w - 16) {
      px -= 2;
      g.font = `700 ${px}px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`;
    }
    g.fillText(text, w / 2, h / 2 + px * 0.04);
    const texture = new window.THREE.CanvasTexture(c);
    texture.anisotropy = 4;
    return texture;
  }

  function clear(group) {
    while (group.children.length) {
      const child = group.children.pop();
      child.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        [].concat(o.material || []).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
      });
    }
  }

  // --- Рынок: лавка с товарами ребёнка ------------------------------------------------------

  const GOOD_COLORS = {
    mango: "#f5a623", coconut: "#8d6239", tea: "#2e9d57", rice: "#d9d2bd",
    disc: "#b63fbf", floppy: "#d63a6a", pearl: "#6f7cd6", phone: "#e0482f",
  };

  function market(scene, camera) {
    const T = window.THREE;
    camera.position.set(0, 2.5, 6.2);
    camera.lookAt(0, 0.9, 0);
    const stall = new T.Group();
    const wares = new T.Group();
    scene.add(stall, wares);

    stall.add(cyl(3.7, 3.9, 0.22, 40, paint(0x14456e), 0, -0.12, 0));
    stall.add(cyl(3.72, 3.72, 0.03, 40, glow(0x57d7ff, { transparent: true, opacity: 0.35 }), 0, 0.01, 0));
    stall.add(box(3.4, 0.9, 1.2, paint(0x8a5530), 0, 0.45, 0));
    stall.add(box(3.6, 0.1, 1.4, paint(0xc88a4b), 0, 0.95, 0));
    const sign = box(1.5, 0.52, 0.06, glow(0xffffff, { map: label("黑市", "#fff3b0", "#7a1430", 256, 96, 72) }), 0, 0.46, 0.64);
    stall.add(sign);
    [[-1.75, -0.7], [1.75, -0.7], [-1.75, 0.7], [1.75, 0.7]].forEach(([x, z]) => {
      stall.add(cyl(0.06, 0.06, 2.55, 8, paint(0x6b3f22), x, 1.27, z));
    });
    for (let i = 0; i < 8; i += 1) {
      const x = -1.75 + i * 0.5;
      const color = i % 2 ? 0xffd25a : 0xd7263d;
      const strip = box(0.5, 0.08, 1.85, paint(color), x, 2.66, 0.05);
      strip.rotation.x = 0.2;
      stall.add(strip);
      const fringe = mesh(new T.ConeGeometry(0.25, 0.3, 4), paint(color), x, 2.3, 0.97);
      fringe.rotation.set(Math.PI, Math.PI / 4, 0);
      stall.add(fringe);
    }
    const lanterns = [-2.05, 2.05].map((x) => {
      const hang = new T.Group();
      hang.position.set(x, 2.55, 0.6);
      hang.add(cyl(0.012, 0.012, 0.35, 4, paint(0x3b2a1a), 0, -0.17, 0));
      const body = ball(0.28, paint(0xe0302f, { emissive: 0x6a0d0d }), 0, -0.58, 0);
      body.scale.y = 0.85;
      hang.add(body, cyl(0.13, 0.13, 0.07, 12, paint(0xf2c14e), 0, -0.33, 0), cyl(0.13, 0.13, 0.07, 12, paint(0xf2c14e), 0, -0.83, 0));
      stall.add(hang);
      return hang;
    });

    const drone = new T.Group();
    drone.add(box(0.5, 0.18, 0.36, paint(0x1d2b45)), box(0.22, 0.06, 0.04, glow(0xff5a5a), 0, 0, 0.2));
    const rotors = [[-0.36, -0.24], [0.36, -0.24], [-0.36, 0.24], [0.36, 0.24]].map(([x, z]) => {
      const r = cyl(0.2, 0.2, 0.015, 14, glow(0xbfe9ff, { transparent: true, opacity: 0.45 }), x, 0.14, z);
      drone.add(r);
      return r;
    });
    const beam = mesh(new T.ConeGeometry(0.55, 1.2, 20, 1, true), glow(0x6ecbff, { transparent: true, opacity: 0.18, depthWrite: false }), 0, -0.68, 0);
    drone.add(beam);
    drone.visible = false;
    scene.add(drone);

    let fingerprint = "";
    let bounce = 0;
    let patrol = false;

    function update(data) {
      const me = data && data.me;
      const catalog = (data && data.catalog) || [];
      const key = JSON.stringify([me && me.goods, me && me.money, me && me.role, data && data.phase, catalog.length]);
      if (key === fingerprint) return null;
      if (fingerprint) bounce = 1;
      fingerprint = key;
      clear(wares);
      patrol = Boolean(me && me.role === "patrol");
      drone.visible = patrol;

      const crates = [];
      if (me) {
        catalog.forEach((g) => {
          for (let i = 0; i < (me.goods[g.code] || 0); i += 1) crates.push(g);
        });
      } else if (data && data.phase !== "closed") {
        catalog.slice(0, 5).forEach((g) => crates.push(g));
      }
      // Ряд на прилавке, потом на земле перед ним и второй ярус сверху.
      const spots = [];
      for (let i = 0; i < 6; i += 1) spots.push([-1.42 + i * 0.57, 1.23, -0.05]);
      for (let i = 0; i < 6; i += 1) spots.push([-1.6 + i * 0.64, 0.24, 1.35]);
      for (let i = 0; i < 4; i += 1) spots.push([-0.86 + i * 0.57, 1.7, -0.05]);
      crates.slice(0, spots.length).forEach((g, i) => {
        const [x, y, z] = spots[i];
        const color = GOOD_COLORS[g.code] || "#4b8fd6";
        const face = paint(0xffffff, { map: label(g.zh, "#ffffff", color, 128, 128, 58) });
        const crate = box(0.46, 0.46, 0.46, [face, face, paint(color), paint(color), face, face], x, y, z);
        crate.rotation.y = ((i * 37) % 11 - 5) * 0.025;
        wares.add(crate);
        if (g.legal === false) wares.add(box(0.5, 0.05, 0.5, glow(0xff4fd8), x, y - 0.24, z));
      });
      const coins = me ? Math.min(24, Math.ceil(me.money / 3)) : 0;
      for (let i = 0; i < coins; i += 1) {
        const stack = Math.floor(i / 8);
        wares.add(cyl(0.16, 0.16, 0.06, 14, paint(0xffcf3f, { emissive: 0x3a2a00 }), 2.45 + stack * 0.02 - (stack % 2) * 0.36, 0.05 + (i % 8) * 0.065, 0.95 + stack * 0.22));
      }
      const phase = data && data.phase;
      if (phase === "closed") return me ? "Торг окончен · лавка закрыта до утра" : "Рынок закрыт до утра";
      if (!me) return phase === "before" ? `Рынок откроется в ${data.open} · набор можно получить уже сейчас` : "Выйдите на рынок: получите 元 и товары";
      const total = crates.length;
      return `${patrol ? "Патруль NetWatch" : "Ваша лавка"} · ящиков ${total} · ${me.money} 元`;
    }

    function frame(t) {
      lanterns.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.3 + i * 2) * 0.09; });
      if (patrol) {
        drone.position.set(Math.sin(t * 0.6 + 2.2) * 2.3, 2.15 + Math.sin(t * 2.2) * 0.07, 1.25 + Math.cos(t * 0.6 + 2.2) * 0.6);
        rotors.forEach((r, i) => { r.rotation.y = t * 30 + i; });
      }
      bounce = Math.max(0, bounce - 0.03);
      wares.position.y = Math.abs(Math.sin(bounce * 9)) * bounce * 0.35;
    }
    return { update, frame, sway: 0.34 };
  }

  // --- Саботаж: станция с реактором ----------------------------------------------------------

  const CREW = [0x39c6ff, 0xff6b6b, 0xffd23f, 0x6fe07a, 0xc08bff, 0xff9a3c, 0x3fe0c5, 0xff7fc0, 0x8fa8ff, 0xd8e4ee, 0xa3d13a, 0xe8794a];

  function sabotage(scene, camera) {
    const T = window.THREE;
    camera.position.set(0, 4.1, 6.3);
    camera.lookAt(0, 0.35, 0);
    const deck = new T.Group();
    scene.add(deck);
    deck.add(cyl(3.5, 3.7, 0.3, 6, paint(0x1a3a63), 0, -0.18, 0));
    deck.add(cyl(3.0, 3.0, 0.04, 6, paint(0x24538a), 0, 0.0, 0));
    const rim = mesh(new T.TorusGeometry(3.5, 0.045, 8, 6), glow(0x6fd8ff), 0, -0.02, 0);
    rim.rotation.set(Math.PI / 2, 0, Math.PI / 6 + Math.PI / 3);
    deck.add(rim);

    const coreMaterial = paint(0x59e6ff, { emissive: 0x1687b0 });
    const core = mesh(new T.IcosahedronGeometry(0.55, 0), coreMaterial, 0, 1.15, 0);
    deck.add(core);
    deck.add(cyl(0.95, 1.05, 0.28, 24, paint(0x34648f), 0, 0.16, 0));
    deck.add(cyl(0.72, 0.72, 1.55, 24, glow(0xa9ecff, { transparent: true, opacity: 0.14, depthWrite: false }), 0, 1.1, 0));
    deck.add(cyl(0.8, 0.8, 0.12, 24, paint(0x34648f), 0, 1.93, 0));

    const segments = [];
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * Math.PI * 2;
      const s = box(0.24, 0.14, 0.12, glow(0x234a6e), Math.sin(a) * 1.45, 0.09, Math.cos(a) * 1.45);
      s.rotation.y = a;
      segments.push(s);
      deck.add(s);
    }
    const alarm = new T.PointLight(0xff3344, 0, 9);
    alarm.position.set(0, 2.4, 0);
    scene.add(alarm);

    const crew = new T.Group();
    scene.add(crew);
    let fingerprint = "";
    let meeting = false;

    function pawn(color, out) {
      const g = new T.Group();
      const skin = paint(out ? 0x6b7688 : color);
      g.add(cyl(0.2, 0.25, 0.42, 14, skin, 0, 0.22, 0));
      g.add(ball(0.21, skin, 0, 0.52, 0));
      g.add(box(0.24, 0.1, 0.1, glow(out ? 0x39414f : 0xd9f7ff), 0, 0.55, 0.17));
      if (out) { g.rotation.z = Math.PI / 2; g.position.y = 0.2; }
      return g;
    }

    function update(data) {
      const game = data && data.game;
      const key = JSON.stringify(game && [game.status, game.players, game.alive, game.bar, game.results && game.results.winner, game.cancelled]);
      if (key === fingerprint) return null;
      fingerprint = key;
      meeting = Boolean(game && game.status === "meeting");
      const over = Boolean(game && game.status === "over" && !game.cancelled);
      const winner = over && game.results ? game.results.winner : null;

      coreMaterial.color.set(meeting ? 0xff6b6b : winner === "crew" ? 0xffd35a : winner ? 0xff4d5f : 0x59e6ff);
      coreMaterial.emissive.set(meeting ? 0x8a1020 : winner === "crew" ? 0x8a6200 : winner ? 0x7a0d1c : 0x1687b0);
      const lit = game && game.status !== "lobby" ? Math.round((game.bar || 0) / 100 * segments.length) : 0;
      segments.forEach((s, i) => s.material.color.set(i < lit ? 0x6dffb0 : 0x234a6e));

      clear(crew);
      const running = game && (game.status === "running" || game.status === "meeting");
      const total = game && game.status !== "over" ? Math.min(12, game.players) : 6;
      const standing = running ? Math.min(total, game.alive) : total;
      for (let i = 0; i < total; i += 1) {
        const a = (i / Math.max(1, total)) * Math.PI * 2 + 0.3;
        const radius = meeting ? 1.9 : 2.45;
        const p = pawn(CREW[i % CREW.length], i >= standing);
        p.position.x = Math.sin(a) * radius;
        p.position.z = Math.cos(a) * radius;
        p.rotation.y = a + Math.PI;
        crew.add(p);
      }

      if (!game || game.cancelled) return "Станция ждёт экипаж";
      if (game.status === "lobby") return `Экипаж собирается · в лобби ${game.players}`;
      if (meeting) return "Тревога! Собрание экипажа";
      if (over) return winner === "crew" ? "Станция спасена" : "Саботажники победили";
      return `Задания экипажа ${game.bar}% · в игре ${game.alive} из ${game.players}`;
    }

    function frame(t) {
      core.rotation.set(t * 0.5, t * 0.8, 0);
      core.position.y = 1.15 + Math.sin(t * 1.6) * 0.09;
      alarm.intensity = meeting ? 1.2 + Math.sin(t * 6) * 1.1 : 0;
      if (!meeting) crew.children.forEach((p, i) => { if (!p.rotation.z) p.position.y = Math.abs(Math.sin(t * 1.8 + i)) * 0.05; });
    }
    return { update, frame, sway: 0.5 };
  }

  // --- Захват: кампус с флагами фракций ------------------------------------------------------

  const HEIGHTS = { dorm: 0.5, academic: 0.62, library: 0.55, food: 0.32, building: 0.4, civic: 0.4, sport: 0.07, park: 0.06, grounds: 0.04, "living-zone": 0.03 };
  const TINTS = { dorm: 0xd9e7f4, academic: 0xf2f6fb, library: 0xbfe0ff, food: 0xffd9a0, building: 0xe4ecf5, civic: 0xf5d0d0, sport: 0x3f9e68, park: 0x2f8a55, grounds: 0x2b6f86, "living-zone": 0x2a5f8a };

  function capture(scene, camera, ready) {
    const T = window.THREE;
    camera.position.set(0, 7.0, 7.4);
    camera.lookAt(0, -0.5, 0.6);
    const board = new T.Group();
    const flags = new T.Group();
    scene.add(board, flags);
    let project = null;
    let fingerprint = "";
    const waving = [];

    async function build() {
      const geo = await getJson("assets/maps/campus.geojson");
      if (!geo) return;
      const all = [];
      const rings = (f) => f.geometry.type === "Polygon" ? [f.geometry.coordinates[0]] : f.geometry.type === "LineString" ? [f.geometry.coordinates] : [];
      geo.features.forEach((f) => rings(f).forEach((r) => { if (f.properties.category !== "road") all.push(...r); }));
      const lons = all.map((p) => p[0]);
      const lats = all.map((p) => p[1]);
      const lon0 = (Math.min(...lons) + Math.max(...lons)) / 2;
      const lat0 = (Math.min(...lats) + Math.max(...lats)) / 2;
      const k = Math.cos(lat0 * Math.PI / 180);
      const span = Math.max((Math.max(...lons) - Math.min(...lons)) * k, Math.max(...lats) - Math.min(...lats));
      const scale = 8 / span;
      project = (lon, lat) => [(lon - lon0) * k * scale, -(lat - lat0) * scale];

      geo.features.forEach((f) => {
        const kind = f.properties.category;
        if (f.geometry.type === "Polygon") {
          const points = f.geometry.coordinates[0].map((p) => project(p[0], p[1]));
          if (kind === "boundary") {
            const line = new T.BufferGeometry().setFromPoints(points.map(([x, z]) => new T.Vector3(x, 0.08, z)));
            board.add(new T.Line(line, new T.LineBasicMaterial({ color: 0x7fe8ff })));
            return;
          }
          const shape = new T.Shape(points.map(([x, z]) => new T.Vector2(x, -z)));
          const height = HEIGHTS[kind] || 0.2;
          const solid = new T.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
          const block = mesh(solid, paint(TINTS[kind] || 0x9fc3e0), 0, kind === "living-zone" ? 0 : kind === "grounds" ? 0.005 : 0.02, 0);
          block.rotation.x = -Math.PI / 2;
          board.add(block);
        } else if (kind === "road") {
          const points = f.geometry.coordinates.map((p) => project(p[0], p[1])).filter(([x, z]) => Math.abs(x) < 4.7 && Math.abs(z) < 4.7);
          if (points.length < 2) return;
          const line = new T.BufferGeometry().setFromPoints(points.map(([x, z]) => new T.Vector3(x, 0.05, z)));
          board.add(new T.Line(line, new T.LineBasicMaterial({ color: 0x6fa9d6, transparent: true, opacity: 0.8 })));
        }
      });
      board.add(cyl(4.9, 5.05, 0.16, 48, paint(0x0f3a63), 0, -0.1, 0));
      fingerprint = "";
      ready();   // карта пришла позже данных: поставить флаги и переписать подпись
    }
    build();

    function update(data) {
      if (!data) return null;
      const factions = data.factions || [];
      const caption = `Точки: ${factions.map((f) => `${f.ru} ${f.points}`).join(" · ")}`;
      if (!project) return null;
      const colors = Object.fromEntries(factions.map((f) => [f.code, f.color]));
      const points = (data.points || []).filter((p) => p.coordinates);
      const key = JSON.stringify(points.map((p) => [p.code, p.owner, p.level])) + (data.you && data.you.faction);
      if (key === fingerprint) return null;
      fingerprint = key;
      clear(flags);
      waving.length = 0;
      points.forEach((p) => {
        const [x, z] = project(p.coordinates[0], p.coordinates[1]);
        const color = colors[p.owner] || "#aebdd0";
        const mine = Boolean(p.owner && data.you && p.owner === data.you.faction);
        const pad = cyl(0.3, 0.34, 0.14, 6, paint(color, { emissive: p.owner ? 0x222222 : 0 }), x, 0.72, z);
        flags.add(pad);
        flags.add(cyl(0.028, 0.028, 0.75, 6, paint(0xf0f4f8), x, 1.14, z));
        const cloth = box(0.42, 0.26, 0.025, glow(color), x + 0.23, 1.36, z);
        flags.add(cloth);
        waving.push({ cloth, mine });
        for (let i = 0; i < (p.level || 0); i += 1) flags.add(cyl(0.05, 0.05, 0.08, 8, glow(0xffe07a), x - 0.16 + i * 0.16, 0.86, z + 0.3));
      });
      return points.length ? caption : "Точки появятся, когда вожатый подтвердит их на месте";
    }

    function frame(t) {
      waving.forEach((w, i) => {
        w.cloth.rotation.y = Math.sin(t * 3 + i) * 0.32;
        w.cloth.scale.y = w.mine ? 1 + Math.sin(t * 4) * 0.12 : 1;
      });
    }
    return { update, frame, sway: 0.55, note: "схема по карте OpenStreetMap · высоты условные" };
  }

  const BUILDERS = { market, sabotage, capture };

  // --- окно со сценой ------------------------------------------------------------------------

  /* Рамка ставится сразу, с обложкой игры внутри: пока грузится three.js, правила
     под ней не прыгают; не загрузится -- так и останется обложка. */
  function frameFor(key, host) {
    const figure = document.createElement("figure");
    figure.className = `hero19 hero19-${key}`;
    const banner = host.querySelector(":scope > .game-banner");
    const cover = banner?.cloneNode();
    if (cover) { cover.className = "hero19-cover"; cover.alt = ""; }
    const caption = document.createElement("figcaption");
    const main = document.createElement("b");
    const note = document.createElement("small");
    caption.append(main, note);
    if (cover) figure.append(cover);
    figure.append(caption);
    host.querySelector(".case-titlebar").after(figure);
    host.classList.add("has-hero19");
    return { figure, cover, main, note };
  }

  const clock = (at) => new Date(at).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Shanghai" });

  function mount(key, { figure, cover, main, note }) {
    const T = window.THREE;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");

    let renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
    } catch (_) { return null; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(36, 2, 0.1, 100);
    scene.add(new T.HemisphereLight(0xeaf7ff, 0x0a2545, 0.95));
    const sun = new T.DirectionalLight(0xfff1d6, 0.75);
    sun.position.set(4, 8, 6);
    scene.add(sun);

    let built = null;
    built = BUILDERS[key](scene, camera, () => { if (built) apply(); });
    const home = camera.position.clone();
    const aim = new T.Vector3();
    camera.getWorldDirection(aim);
    const target = home.clone().add(aim.multiplyScalar(home.length()));

    cover?.remove();
    figure.prepend(canvas);

    let turn = 0;
    let drag = null;
    canvas.addEventListener("pointerdown", (e) => { drag = e.clientX; });
    canvas.addEventListener("pointermove", (e) => {
      if (drag === null) return;
      turn += (e.clientX - drag) * 0.008;
      drag = e.clientX;
      draw(performance.now());
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach((n) => canvas.addEventListener(n, () => { drag = null; }));

    let size = "";
    function fit() {
      const w = figure.clientWidth;
      const h = figure.clientHeight;
      if (!w || !h) return false;
      if (size !== `${w}x${h}`) {
        size = `${w}x${h}`;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // Узкий экран: чуть отступаем, чтобы сцена не обрезалась по бокам.
        camera.fov = 2 * Math.atan(Math.tan(18 * Math.PI / 180) * Math.max(1, 1.5 / camera.aspect)) * 180 / Math.PI;
        camera.updateProjectionMatrix();
      }
      return true;
    }

    function draw(ms) {
      if (!fit()) return;
      const t = calm() ? 0 : ms / 1000;
      const angle = turn + Math.sin(t * 0.25) * built.sway;
      const dx = home.x - target.x;
      const dz = home.z - target.z;
      camera.position.set(target.x + dx * Math.cos(angle) + dz * Math.sin(angle), home.y, target.z - dx * Math.sin(angle) + dz * Math.cos(angle));
      camera.lookAt(target);
      built.frame(t);
      renderer.render(scene, camera);
    }

    /* Ответ игры: при обрыве связи сцена остаётся с последним кадром и его временем. */
    function apply() {
      const entry = window.ZhidaoGameData?.[key];
      if (entry) {
        const text = built.update(entry.data);
        if (text !== null) main.textContent = text;
        note.textContent = entry.offline ? `Нет связи · показано на ${clock(entry.at)}` : built.note || "";
      }
      draw(performance.now());
    }

    let raf = 0;
    let last = 0;
    let again = 0;
    let seen = true;
    let open = false;
    function loop(ms) {
      raf = requestAnimationFrame(loop);
      if (ms - last < 33) return;   // 30 кадров: телефону хватает, батарея цела
      last = ms;
      draw(ms);
    }
    function run() {
      cancelAnimationFrame(raf);
      clearInterval(again);
      raf = again = 0;
      if (!open || !seen || document.hidden) return;
      apply();
      if (GAMES[key].again) again = setInterval(GAMES[key].again, AGAIN_MS);
      if (!calm()) raf = requestAnimationFrame(loop);
    }
    new IntersectionObserver((entries) => {
      seen = entries[entries.length - 1].isIntersecting;
      run();
    }).observe(figure);
    document.addEventListener("visibilitychange", run);
    return {
      apply() { if (open) apply(); },
      show(on) { if (on !== open) { open = on; run(); } },
    };
  }

  async function sync() {
    const key = root.dataset.gameFull;
    heroes.forEach((hero, name) => { if (hero && name !== key) hero.show(false); });
    if (!GAMES[key]) return;
    if (!heroes.has(key)) {
      const host = document.getElementById(GAMES[key].window);
      if (!host || !canDraw()) return;
      heroes.set(key, null);
      const parts = frameFor(key, host);
      try {
        await loadThree();
        heroes.set(key, mount(key, parts));
      } catch (_) {
        return;   // остаётся рамка с обложкой
      }
    }
    if (heroes.get(key) && root.dataset.gameFull === key) heroes.get(key).show(true);
  }

  window.addEventListener("zhidao:game-data", (event) => heroes.get(event.detail)?.apply());
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-game-full"] });
  sync();
})();
