"use strict";

/* «Захват кампуса»: ночная терраса и голографический стол с кампусом, вокруг --
   по человечку от каждой фракции. Контуры и дороги -- из campus.geojson, высоты
   зданий и окна условные. Флаги стоят только на подтверждённых точках. */

window.Scenes19 = window.Scenes19 || {};
window.Scenes19.capture = function (K, scene, camera, ready) {
  const { T, TAU, std, gloss, flat, clear, rbox, cyl, ball, dome, ring, group, canvas, text, halo, billboard, tone } = K;

  camera.position.set(0, 6.5, 7.3);
  camera.lookAt(0, 0.12, -0.35);

  const sea = K.night(scene, { top: "#030819", middle: "#112a66", low: "#3f67a8", moon: [-8, 3, -24], sea: -2.2 });

  // --- терраса и стол -----------------------------------------------------------------------------
  const tiles = canvas(512, 512, (g, w) => {
    g.fillStyle = "#1a2745";
    g.fillRect(0, 0, w, w);
    for (let x = 0; x < 8; x += 1) for (let y = 0; y < 8; y += 1) { g.fillStyle = (x + y) % 2 ? "#202f52" : "#182441"; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); }
  }, "terrace");
  const ground = K.mesh(K.geometry("terrace", () => new T.CircleGeometry(8.5, 48)), std(0xffffff, { map: tiles, roughness: 0.6, metalness: 0.2 }), 0, -1.3, 0);
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const grid = canvas(1024, 1024, (g, w) => {
    g.fillStyle = "#08254a";
    g.fillRect(0, 0, w, w);
    g.strokeStyle = "rgba(110,200,255,.16)";
    g.lineWidth = 2;
    for (let i = 0; i <= w; i += 48) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, w); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
    [200, 340, 470].forEach((r) => { g.strokeStyle = "rgba(110,220,255,.22)"; g.beginPath(); g.arc(w / 2, w / 2, r, 0, Math.PI * 2); g.stroke(); });
  }, "holo-grid");
  const metal = gloss(0x25406c, { metalness: 0.65, roughness: 0.32 });
  const glass = K.mesh(K.geometry("table-top", () => new T.CircleGeometry(3.92, 64)), std(0xffffff, { map: grid, roughness: 0.3, metalness: 0.3, emissive: 0x0a2240 }), 0, -0.012, 0);
  glass.rotation.x = -Math.PI / 2;
  scene.add(cyl(4.02, 3.85, 0.24, metal, 0, -0.14, 0, 64), glass);
  [[3.98, 0.075, gloss(0xf5c451, { emissive: 0x4a3300, metalness: 0.7 }), 0], [4.07, 0.03, flat(0x63e6ff), -0.1], [3.72, 0.012, flat(0x63e6ff), 0.001]].forEach(([r, tube, look, y]) => {
    const band = ring(r, tube, look, 0, y, 0, TAU, 96);
    band.rotation.x = Math.PI / 2;
    scene.add(band);
  });
  scene.add(cyl(1.1, 1.7, 1.05, metal, 0, -0.78, 0, 10), cyl(2.1, 2.35, 0.1, metal, 0, -1.25, 0, 10), halo(0x2fb8ff, 6.5, 0, -0.8, 0, 0.35));

  const palms = [K.palm(-6.4, -1.3, -4.2, 4, 0.9, 0.3), K.palm(6.6, -1.3, -4.6, 4.4, 0.8, Math.PI - 0.2)];
  scene.add(...palms);
  const lanterns = [[-4.6, -3.4], [4.6, -3.4]].map(([x, z]) => {
    scene.add(cyl(0.05, 0.07, 2.6, metal, x, 0, z, 8));
    const l = K.lantern(x, 1.62, z, 0.9);
    scene.add(l);
    return l;
  });

  // По человечку от фракции за дальним краем стола; правая рука показывает на карту.
  const TEAM = ["#2f8cff", "#ff4d62", "#ffc23a"];
  const kids = [[-2.15, 1], [Math.PI, 0], [2.15, 2]].map(([a, n], i) => {
    const color = new T.Color(TEAM[n]).getHex();
    const c = K.chibi({ shirt: color, pants: 0x1b2746, hair: [0x2b1b14, 0x101018, 0x8a5222][i], hat: ["headset", "cap", "straw"][i], hatColor: i === 2 ? 0xe8b35a : color });
    const x = Math.sin(a) * 4.45;
    const z = Math.cos(a) * 3.95;
    c.g.position.set(x, -1.3, z);
    c.g.rotation.y = Math.atan2(-x, -z) * 0.72;
    c.g.scale.setScalar(1.85);
    scene.add(c.g);
    return c;
  });

  // --- карта на столе -----------------------------------------------------------------------------
  const map = new T.Group();
  scene.add(map);
  let project = null;

  const HEIGHTS = { dorm: 0.42, academic: 0.52, library: 0.47, food: 0.27, building: 0.34, civic: 0.34, sport: 0.05, park: 0.045, grounds: 0.03, "living-zone": 0.022 };
  const WALLS = { dorm: 0x8fb4e8, academic: 0xb9c8ea, library: 0x74c6e8, food: 0xf0ad62, building: 0xa9bcd8, civic: 0xe09aa8, sport: 0x2f9e68, park: 0x237a52, grounds: 0x1d5a78, "living-zone": 0x1c4672 };
  const ROOFS = { dorm: 0xdcebff, academic: 0xf4f7ff, library: 0xcdf0ff, food: 0xffd9a0, building: 0xe4ecf5, civic: 0xf8d4d8, sport: 0x46c084, park: 0x2f9a62, grounds: 0x24708e, "living-zone": 0x215684 };
  const TALL = new Set(["dorm", "academic", "library", "food", "building", "civic"]);

  const windows = canvas(64, 64, (g) => {
    g.fillStyle = "#000000";
    g.fillRect(0, 0, 64, 64);
    [[6, 8, "#ffd98a"], [38, 8, "#7fdcff"], [6, 40, "#2a1f0a"], [38, 40, "#ffd98a"]].forEach(([x, y, c]) => { g.fillStyle = c; g.fillRect(x, y, 18, 16); });
  }, "windows");
  windows.wrapS = windows.wrapT = T.RepeatWrapping;
  windows.repeat.set(5.5, 5.5);

  /* Плоская лента по ломаной: дороги и граница видны и на маленьком экране. */
  function ribbon(lines, width, y, look) {
    const points = [];
    const index = [];
    lines.forEach((line) => {
      for (let i = 0; i + 1 < line.length; i += 1) {
        const [x1, z1] = line[i];
        const [x2, z2] = line[i + 1];
        const length = Math.hypot(x2 - x1, z2 - z1) || 1;
        const nx = (-(z2 - z1) / length) * width * 0.5;
        const nz = ((x2 - x1) / length) * width * 0.5;
        const base = points.length / 3;
        points.push(x1 + nx, y, z1 + nz, x1 - nx, y, z1 - nz, x2 + nx, y, z2 + nz, x2 - nx, y, z2 - nz);
        index.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
      }
    });
    const made = new T.BufferGeometry();
    made.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    made.setIndex(index);
    made.computeVertexNormals();
    return new T.Mesh(made, look);
  }

  async function build() {
    let geo = null;
    try {
      const response = await fetch("assets/maps/campus.geojson", { credentials: "same-origin" });
      if (response.ok) geo = await response.json();
    } catch (_) { geo = null; }
    if (!geo) return;
    const all = [];
    geo.features.forEach((f) => { if (f.geometry.type === "Polygon" && f.properties.category !== "road") all.push(...f.geometry.coordinates[0]); });
    const lons = all.map((p) => p[0]);
    const lats = all.map((p) => p[1]);
    const lon0 = (Math.min(...lons) + Math.max(...lons)) / 2;
    const lat0 = (Math.min(...lats) + Math.max(...lats)) / 2;
    const k = Math.cos((lat0 * Math.PI) / 180);
    const span = Math.max((Math.max(...lons) - Math.min(...lons)) * k, Math.max(...lats) - Math.min(...lats));
    const scale = 6.7 / span;
    project = (lon, lat) => [(lon - lon0) * k * scale, -(lat - lat0) * scale];

    const roads = [];
    geo.features.forEach((f) => {
      const kind = f.properties.category;
      if (f.geometry.type === "LineString" && kind === "road") {
        const points = f.geometry.coordinates.map((p) => project(p[0], p[1])).filter(([x, z]) => Math.hypot(x, z) < 3.65);
        if (points.length > 1) roads.push(points);
        return;
      }
      if (f.geometry.type !== "Polygon") return;
      const points = f.geometry.coordinates[0].map((p) => project(p[0], p[1]));
      if (kind === "boundary") {
        map.add(ribbon([points], 0.07, 0.06, flat(0x7ff2ff, { side: T.DoubleSide })), ribbon([points], 0.22, 0.012, clear(0x39c6ff, 0.28, { side: T.DoubleSide })));
        return;
      }
      const shape = new T.Shape(points.map(([x, z]) => new T.Vector2(x, -z)));
      const height = HEIGHTS[kind] || 0.2;
      const solid = new T.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
      const roof = std(ROOFS[kind] || 0xd0e0f0, { roughness: 0.5, emissive: 0x081830 });
      const wall = TALL.has(kind)
        ? std(WALLS[kind], { emissive: 0xffffff, emissiveMap: windows, emissiveIntensity: 0.75, roughness: 0.55 })
        : std(WALLS[kind] || 0x2a5f8a);
      const block = K.mesh(solid, [roof, wall]);
      block.rotation.x = -Math.PI / 2;
      block.position.y = kind === "living-zone" ? 0 : kind === "grounds" ? 0.004 : 0.008;
      block.castShadow = TALL.has(kind);
      block.receiveShadow = true;
      map.add(block);
    });
    map.add(ribbon(roads, 0.085, 0.04, flat(0x2a6f9c, { side: T.DoubleSide })), ribbon(roads, 0.022, 0.043, flat(0x9ff0ff, { side: T.DoubleSide })));
    K.bake(map);
    ready();   // карта пришла позже данных: поставить флаги
  }
  build();

  // --- флаги --------------------------------------------------------------------------------------
  const flags = new T.Group();
  scene.add(flags);
  const CREST = { azure: "◆", crimson: "▲", gold: "●" };
  const banner = (color, code) => canvas(128, 88, (g, w, h) => {
    g.fillStyle = color;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,255,255,.75)";
    g.lineWidth = 7;
    g.strokeRect(5, 5, w - 10, h - 10);
    text(g, CREST[code] || "○", w / 2, h / 2, 54, "#ffffff");
  }, `banner|${color}|${code}`);
  let waving = [];
  let picks = [];
  let fingerprint = "";

  function flag(p, factions, you) {
    const [x, z] = project(p.coordinates[0], p.coordinates[1]);
    const faction = factions.find((f) => f.code === p.owner);
    const color = faction ? faction.color : "#b8c6da";
    const hex = new T.Color(color).getHex();
    const mine = Boolean(p.owner && you && p.owner === you.faction);
    const g = group(x, 0, z);
    g.add(cyl(0.2, 0.24, 0.07, std(hex, { emissive: p.owner ? hex : 0x223044, emissiveIntensity: p.owner ? 0.35 : 1 }), 0, 0.05, 0, 6));
    g.add(cyl(0.022, 0.028, 1.35, gloss(0xf0f4f8, { metalness: 0.6 }), 0, 0.7, 0, 8), ball(0.055, gloss(0xf5c451, { emissive: 0x4a3300 }), 0, 1.41, 0, 10));
    const cloth = new T.Mesh(new T.PlaneGeometry(0.56, 0.38, 10, 1), new T.MeshBasicMaterial({ map: banner(color, faction ? faction.code : ""), side: T.DoubleSide, toneMapped: false }));
    cloth.position.set(0.3, 1.18, 0);
    if (!faction) { cloth.scale.set(0.72, 0.72, 1); cloth.position.set(0.22, 1.23, 0); }   // ничьи -- скромнее занятых
    g.add(cloth);
    if (p.owner) g.add(cyl(0.2, 0.2, 1.25, clear(hex, 0.2, { blending: T.AdditiveBlending, side: T.DoubleSide }), 0, 0.63, 0, 20), halo(hex, 0.9, 0, 0.12, 0, 0.6));
    let pulse = null;
    if (mine) {
      pulse = ring(0.33, 0.022, flat(0xfff0a0), 0, 0.1, 0);
      pulse.rotation.x = Math.PI / 2;
      g.add(pulse);
    }
    if (p.shield_until && Date.parse(p.shield_until) > Date.now()) {
      g.add(dome(0.5, clear(0x8ff4ff, 0.24, { blending: T.AdditiveBlending, side: T.DoubleSide }), 0, 0.05, 0, 0.5));
    }
    const level = p.level || 0;
    for (let i = 0; i < level; i += 1) {
      const gem = K.mesh(K.geometry("gem", () => new T.OctahedronGeometry(0.065, 0)), flat(0xffe07a), (i - (level - 1) / 2) * 0.16, 1.62, 0);
      g.add(gem);
    }
    K.live(cloth);
    if (pulse) K.live(pulse);
    flags.add(K.bake(g));
    waving.push({ cloth, pulse });
    picks.push({
      at: new T.Vector3(x + 0.2, 1.05, z),
      card: {
        zh: p.name_zh || "地点", ru: p.name_ru || "Точка кампуса",
        lines: [faction ? `держат ${faction.ru}` : "пока ничья", p.level == null ? "уровень скрыт туманом" : level ? `уровень ${level}` : ""],
      },
    });
  }

  function update(data) {
    if (!data) return null;
    const factions = data.factions || [];
    const caption = `Точки: ${factions.map((f) => `${f.ru} ${f.points}`).join(" · ")}`;
    if (!project) return null;
    const points = (data.points || []).filter((p) => p.coordinates);
    const key = JSON.stringify(points.map((p) => [p.code, p.owner, p.level, p.shield_until])) + (data.you && data.you.faction) + caption;
    if (key === fingerprint) return null;
    fingerprint = key;
    K.empty(flags);
    waving = [];
    picks = [];
    points.forEach((p) => flag(p, factions, data.you));
    return points.length ? caption : "Точки появятся, когда вожатый подтвердит их на месте";
  }

  function frame(t) {
    sea(t);
    palms.forEach((p, i) => { p.userData.crown.rotation.z = Math.sin(t * 0.8 + i) * 0.04; });
    lanterns.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.2 + i) * 0.08; });
    waving.forEach((w, n) => {
      const at = w.cloth.geometry.attributes.position;
      for (let i = 0; i < at.count; i += 1) {
        const along = at.getX(i) + 0.28;
        at.setZ(i, Math.sin(t * 4.5 + n - along * 9) * 0.11 * along);
      }
      at.needsUpdate = true;
      if (w.pulse) w.pulse.scale.setScalar(1 + ((t * 0.9) % 1) * 0.45);
    });
    kids.forEach((c, i) => {
      c.live(t);
      c.armR.rotation.x = -1.25 + Math.sin(t * 1.3 + i * 2.2) * 0.28;
    });
  }

  [map, flags].forEach(K.live);
  K.bake(scene);

  return {
    update, frame, picks: () => picks, sway: 0.42, aspect: 1.4, hint: "коснитесь флага",
    note: "© OpenStreetMap · высоты условные",
  };
};
