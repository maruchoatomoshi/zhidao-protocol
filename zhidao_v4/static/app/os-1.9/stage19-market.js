"use strict";

/* «Рынок Контрабанды»: ночная набережная Хайнаня, лавка ребёнка с его товарами.
   На прилавке -- то, что у ребёнка в мешке (каждый товар своей моделью и с
   ценником), рядом человечек: торговец или патрульный NetWatch с дроном. Рынок
   закрыт -- опущен ставень. */

window.Scenes19 = window.Scenes19 || {};
window.Scenes19.market = function (K, scene, camera) {
  const { T, TAU, std, gloss, flat, clear, rbox, box, cyl, cone, ball, dome, ring, plane, lathe, group, canvas, text, sign, halo, billboard } = K;

  camera.position.set(0, 2.55, 5.9);
  camera.lookAt(0, 1.2, 0);

  const sea = K.night(scene, { top: "#0a1134", middle: "#2b2c72", low: "#b85a7e", moon: [-8, 8.5, -24] });

  // --- набережная и соседи ---------------------------------------------------------------
  const planks = canvas(512, 512, (g, w, h) => {
    for (let i = 0; i < 12; i += 1) {
      g.fillStyle = i % 2 ? "#7a5340" : "#86593f";
      g.fillRect(0, (i * h) / 12, w, h / 12);
      g.fillStyle = "#3d2a26";
      g.fillRect(0, (i * h) / 12, w, 3);
      for (let j = 0; j < 3; j += 1) g.fillRect(((i * 197 + j * 181) % 512), (i * h) / 12, 3, h / 12);
    }
  }, "planks");
  const floor = plane(16, 8.4, std(0xffffff, { map: planks, roughness: 0.85 }), 0, 0, 0.6);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const rope = std(0xd9b77a, { roughness: 0.9 });
  for (let i = -6; i <= 6; i += 1) {
    scene.add(cyl(0.06, 0.07, 0.55, std(0x4a3128), i * 1.1, 0.27, -3.55, 8), ball(0.085, gloss(0xf5c451), i * 1.1, 0.58, -3.55, 10));
    if (i < 6) {
      const tie = cyl(0.018, 0.018, 1.1, rope, i * 1.1 + 0.55, 0.45, -3.55, 6);
      tie.rotation.z = Math.PI / 2;
      scene.add(tie);
    }
  }
  const palms = [K.palm(-3.9, 0, -3, 3.5, 0.8, 0.3), K.palm(4.1, 0, -3.3, 3.9, 0.7, Math.PI - 0.3)];
  scene.add(...palms);

  const stripes = (a, b, key) => canvas(256, 64, (g, w, h) => {
    for (let i = 0; i < 8; i += 1) { g.fillStyle = i % 2 ? b : a; g.fillRect((i * w) / 8, 0, w / 8, h); }
  }, key);
  [[-3.35, "#1fa7a0", "#eaf7f0"], [3.35, "#7a4fc0", "#f3e8ff"]].forEach(([x, a, b], n) => {
    const stall = group(x, 0, -2.3,
      rbox(1.35, 0.72, 0.6, std(0x5c4466), 0, 0.36, 0, 0.06), rbox(1.45, 0.07, 0.7, std(0xc99a63), 0, 0.76, 0),
      cyl(0.035, 0.035, 1.9, std(0x3c2a3a), -0.66, 0.95, -0.2, 8), cyl(0.035, 0.035, 1.9, std(0x3c2a3a), 0.66, 0.95, -0.2, 8));
    const top = rbox(1.6, 0.06, 0.9, std(0xffffff, { map: stripes(a, b, `side${n}`) }), 0, 1.92, 0);
    top.rotation.x = 0.22;
    stall.add(top, K.lantern(n ? -0.55 : 0.55, 1.82, 0.42, 0.55));
    [[-0.42, 0xffa62b], [-0.05, 0x58c26a], [0.36, 0xe5533d]].forEach(([dx, color]) => {
      stall.add(ball(0.13, std(color), dx, 0.92, 0.05, 12), ball(0.11, std(color), dx + 0.13, 0.9, 0.16, 12));
    });
    scene.add(stall);
  });
  const shopper = K.chibi({ shirt: 0xf06292, pants: 0x3a3f66, hair: 0x241a2e, hat: "headset", hatColor: 0x56d6ff });
  shopper.g.position.set(-2.95, 0, -1.35);
  shopper.g.rotation.y = 0.75;
  scene.add(shopper.g);

  const strings = [K.lights([-5.2, 3.7, -2.4], [0, 3.95, -2.6], 0.45, 12), K.lights([0, 3.95, -2.6], [5.2, 3.7, -2.4], 0.45, 12)];
  strings.forEach((s) => scene.add(s.g));
  scene.add(cyl(0.05, 0.06, 3.7, std(0x2c2038), -5.2, 1.85, -2.4, 8), cyl(0.05, 0.06, 3.7, std(0x2c2038), 5.2, 1.85, -2.4, 8));

  // --- лавка ------------------------------------------------------------------------------
  const wood = std(0x8a4f2d, { roughness: 0.75 });
  const pale = std(0xd9a066, { roughness: 0.55 });
  const trim = gloss(0xf5c451);
  const stall = new T.Group();
  scene.add(stall);
  stall.add(rbox(3.5, 0.8, 0.9, wood, 0, 0.42, 0.05, 0.07), rbox(3.78, 0.1, 1.12, pale, 0, 0.87, 0.06, 0.035), rbox(3.4, 0.2, 0.42, wood, 0, 1.02, -0.24, 0.04));
  [-1.72, -1.16, 1.16, 1.72].forEach((x) => stall.add(rbox(0.07, 0.68, 0.03, pale, x, 0.42, 0.515, 0.012)));
  const plate = sign("知道夜市", 1.45, 0.36, { fg: "#ffe9a8", bg: "#5a0f2c" });
  plate.position.set(0, 0.33, 0.53);
  stall.add(plate, rbox(3.56, 0.06, 0.96, trim, 0, 0.05, 0.05, 0.02));
  [[-1.83, -0.55], [1.83, -0.55], [-1.83, 0.62], [1.83, 0.62]].forEach(([x, z]) => {
    stall.add(cyl(0.055, 0.065, 2.72, wood, x, 1.36, z, 10), ball(0.08, trim, x, 2.76, z, 10));
  });
  const awning = group(0, 2.76, 0.06);
  awning.rotation.x = 0.14;
  awning.add(rbox(4.05, 0.07, 1.62, std(0xffffff, { map: stripes("#d7263d", "#fff1d6", "awning"), roughness: 0.7 }), 0, 0, 0, 0.025));
  for (let i = 0; i < 8; i += 1) {
    const x = -1.772 + i * 0.506;
    const scallop = K.mesh(K.geometry("scallop", () => new T.CircleGeometry(0.253, 16, Math.PI, Math.PI)), std(i % 2 ? 0xfff1d6 : 0xd7263d, { side: T.DoubleSide }), x, -0.02, 0.82);
    awning.add(scallop);
  }
  stall.add(awning);
  const neon = sign("黑市", 1.18, 0.5, { fg: "#ffd0ee", bg: "#1a0f33", edge: "#63f0ff" });
  neon.position.set(0, 3.2, 0.1);
  const neonGlow = halo(0xff4fb0, 2.1, 0, 3.2, 0, 0.5);
  stall.add(neonGlow, neon, cyl(0.02, 0.02, 0.3, trim, -0.4, 2.9, 0.1, 6), cyl(0.02, 0.02, 0.3, trim, 0.4, 2.9, 0.1, 6));
  const lanterns = [-1.72, 1.72].map((x) => K.lantern(x, 2.66, 0.86, 0.95));
  stall.add(...lanterns);

  // --- товары ---------------------------------------------------------------------------------
  const speckle = (base, dots, key) => canvas(128, 128, (g, w, h) => {
    const fill = g.createLinearGradient(0, 0, 0, h);
    base.forEach((c, i) => fill.addColorStop(i / Math.max(1, base.length - 1), c));
    g.fillStyle = fill;
    g.fillRect(0, 0, w, h);
    g.fillStyle = dots;
    for (let i = 0; i < 260; i += 1) g.fillRect((i * 53) % 128, (i * 97 + (i % 7) * 13) % 128, 2, 2);
  }, key);

  const MODELS = {
    mango() {
      const skin = std(0xffffff, { map: speckle(["#ff5a36", "#ffa024", "#ffd33c"], "rgba(150,60,0,.35)", "mango"), roughness: 0.4 });
      return [[-0.14, 0.15, 0.03, 0.3], [0.14, 0.14, -0.02, -0.5], [0, 0.3, 0, 0.1]].map(([x, y, z, turn]) => {
        const fruit = group(x, y, z, ball(0.13, skin, 0, 0, 0, 20), cyl(0.012, 0.016, 0.06, std(0x5b3a1c), -0.14, 0.04, 0, 6));
        fruit.children[0].scale.set(1.28, 0.95, 0.98);
        const leaf = ball(0.06, std(0x2f9e4f), -0.12, 0.1, 0, 10);
        leaf.scale.set(1.5, 0.18, 0.8);
        leaf.rotation.z = -0.5;
        fruit.add(leaf);
        fruit.rotation.set(0, turn, 0.18);
        return fruit;
      });
    },
    coconut() {
      const husk = std(0xffffff, { map: speckle(["#8d6239", "#5d3b1f"], "rgba(255,220,160,.35)", "husk"), roughness: 0.95 });
      const young = std(0x7ab83c, { roughness: 0.5 });
      const straw = cyl(0.013, 0.013, 0.26, std(0xe5302b), 0.19, 0.46, 0.04, 8);
      straw.rotation.z = -0.4;
      return [ball(0.155, husk, -0.14, 0.16, 0, 20), ball(0.14, husk, 0.02, 0.15, -0.14, 18), ball(0.165, young, 0.14, 0.2, 0.05, 20), cyl(0.055, 0.075, 0.03, std(0xfff3dc), 0.14, 0.365, 0.05, 14), straw];
    },
    tea() {
      const wrap = canvas(512, 160, (g, w, h) => {
        g.fillStyle = "#1f6b43";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#e9d9a0";
        g.fillRect(0, 10, w, 8);
        g.fillRect(0, h - 18, w, 8);
        [96, 352].forEach((x) => { g.beginPath(); g.arc(x, h / 2, 46, 0, Math.PI * 2); g.fillStyle = "#f7efd6"; g.fill(); text(g, "茶", x, h / 2, 60, "#1f6b43"); });
      }, "teawrap");
      return [[-0.13, 0.02, 0.9], [0.14, -0.03, 1.15]].map(([x, z, s]) => {
        const tin = group(x, 0, z, cyl(0.12, 0.12, 0.27, std(0xffffff, { map: wrap, metalness: 0.25, roughness: 0.35 }), 0, 0.135, 0, 26), cyl(0.127, 0.127, 0.045, trim, 0, 0.29, 0, 26), ball(0.03, trim, 0, 0.325, 0, 10));
        tin.scale.setScalar(s);
        tin.rotation.y = -0.6 + x;
        return tin;
      });
    },
    rice() {
      const cloth = std(0xead9b0, { roughness: 1 });
      const sack = lathe([[0.001, 0], [0.17, 0.01], [0.215, 0.11], [0.19, 0.24], [0.09, 0.32], [0.075, 0.34], [0.12, 0.39], [0.001, 0.37]], cloth, -0.04, 0, -0.03, 18);
      const tie = ring(0.08, 0.018, std(0xc0392b), -0.04, 0.325, -0.03);
      tie.rotation.x = Math.PI / 2;
      const mark = sign("米", 0.19, 0.19, { fg: "#b3261e", bg: "#fff7e0", edge: "#b3261e", size: 270 });
      mark.position.set(-0.04, 0.15, 0.19);
      const small = lathe([[0.001, 0], [0.1, 0.01], [0.125, 0.08], [0.1, 0.16], [0.05, 0.2], [0.001, 0.21]], cloth, 0.21, 0, 0.05, 14);
      return [sack, tie, mark, small];
    },
    disc() {
      const rainbow = canvas(128, 128, (g) => {
        ["#ff6ad5", "#ffd36a", "#7dffb0", "#6ad5ff", "#b98aff", "#ff6ad5", "#ffd36a", "#6ad5ff"].forEach((c, i) => {
          g.fillStyle = c; g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 64, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4 + 0.02); g.fill();
        });
        g.fillStyle = "#e8eef8"; g.beginPath(); g.arc(64, 64, 20, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#17223a"; g.beginPath(); g.arc(64, 64, 9, 0, Math.PI * 2); g.fill();
      }, "cd");
      const cases = [0, 1, 2].map((i) => {
        const jewel = rbox(0.34, 0.045, 0.3, gloss([0xb63fbf, 0x2f7fd6, 0xd63a6a][i]), 0.08, 0.025 + i * 0.05, -0.05, 0.012);
        jewel.rotation.y = (i - 1) * 0.16;
        return jewel;
      });
      const disc = K.mesh(K.geometry("cd", () => new T.CircleGeometry(0.17, 40)), flat(0xffffff, { map: rainbow, side: T.DoubleSide }), -0.14, 0.2, 0.1);
      disc.rotation.set(-0.25, 0.3, 0);
      return [...cases, disc];
    },
    floppy() {
      return [[-0.12, 0x2b3a78, -0.14], [0.13, 0x222831, 0.2]].map(([x, color, turn], i) => {
        const skull = sign("毒", 0.19, 0.14, { fg: "#ff5a7a", bg: "#fff7f0", edge: "#ff5a7a", size: 190 });
        skull.position.set(0, -0.055, 0.031);
        const disk = group(x, 0.19, i * 0.07,
          rbox(0.33, 0.34, 0.05, std(color, { roughness: 0.35 }), 0, 0, 0, 0.018), rbox(0.17, 0.11, 0.058, gloss(0xc8d2e0), 0.01, 0.105, 0, 0.008),
          box(0.035, 0.07, 0.062, std(color), 0.05, 0.105, 0), skull);
        disk.rotation.set(-0.16, turn, -turn * 0.5);
        return disk;
      });
    },
    pearl() {
      const shell = std(0xffb7c9, { roughness: 0.35, side: T.DoubleSide });
      const bottom = dome(0.2, shell, 0, 0.11, 0, 0.5);
      bottom.rotation.x = Math.PI;
      bottom.scale.y = 0.55;
      const lid = dome(0.2, shell, 0, 0.19, -0.13, 0.5);
      lid.scale.y = 0.5;
      lid.rotation.x = -1.1;
      return [bottom, lid, ball(0.085, gloss(0xfbf7ff, { emissive: 0x555566, metalness: 0.45, roughness: 0.12 }), 0, 0.15, 0.01, 24), halo(0xcfe0ff, 0.5, 0, 0.18, 0.05, 0.6)];
    },
    phone() {
      const screen = canvas(96, 176, (g, w, h) => {
        const fill = g.createLinearGradient(0, 0, w, h);
        fill.addColorStop(0, "#5ef0ff"); fill.addColorStop(1, "#7a4fe0");
        g.fillStyle = fill; g.fillRect(0, 0, w, h);
        text(g, "手机", w / 2, h / 2, 34, "#ffffff");
      }, "screen");
      return [[-0.11, -0.2, 0], [0.12, 0.22, 0.06]].map(([x, turn, z]) => {
        const phone = group(x, 0.2, z, rbox(0.21, 0.38, 0.045, gloss(0x20283c, { metalness: 0.6 }), 0, 0, 0, 0.02), plane(0.17, 0.32, flat(0xffffff, { map: screen }), 0, 0, 0.026));
        phone.rotation.set(-0.18, turn, turn * 0.3);
        return phone;
      });
    },
  };

  function priceTag(value, color) {
    return canvas(256, 120, (g, w, h) => {
      g.fillStyle = "#fffaf0";
      g.strokeStyle = color;
      g.lineWidth = 12;
      g.beginPath();
      g.moveTo(24, 6); g.lineTo(w - 24, 6); g.quadraticCurveTo(w - 6, 6, w - 6, 24);
      g.lineTo(w - 6, h - 24); g.quadraticCurveTo(w - 6, h - 6, w - 24, h - 6);
      g.lineTo(24, h - 6); g.quadraticCurveTo(6, h - 6, 6, h - 24);
      g.lineTo(6, 24); g.quadraticCurveTo(6, 6, 24, 6);
      g.fill(); g.stroke();
      text(g, value, w / 2, h / 2, 68, "#1b1230", w - 32);
    }, `tag|${value}|${color}`);
  }

  const wares = new T.Group();
  scene.add(wares);
  let slots = [];
  let picks = [];

  function slot(good, count, x, y, z, front) {
    const g = group(x, y, z);
    g.add(cyl(0.36, 0.31, 0.06, std(0xc99a53, { roughness: 0.85 }), 0, 0.03, 0, 24));
    const rim = ring(0.352, 0.026, std(0xa9772f), 0, 0.062, 0);
    rim.rotation.x = Math.PI / 2;
    const pile = group(0, 0.06, 0);
    const make = MODELS[good.code];
    if (make) pile.add(...make());
    else pile.add(rbox(0.3, 0.3, 0.3, std(0x4b8fd6), 0, 0.15, 0));
    g.add(rim, pile);
    const contraband = good.legal === false;
    if (contraband) {
      const mark = ring(0.385, 0.02, flat(0xff4fd8), 0, 0.02, 0);
      mark.rotation.x = Math.PI / 2;
      g.add(mark, halo(0xff4fd8, 1, 0, 0.16, -0.18, 0.4));
    }
    const label = count > 1 ? `${good.zh} ×${count}` : good.zh;
    const tag = front
      ? billboard(priceTag(label, contraband ? "#c2359f" : "#1f8a55"), 0.62, 0.29, x, 0.7, z + 0.42)
      : billboard(priceTag(label, contraband ? "#c2359f" : "#1f8a55"), 0.56, 0.26, x, y + 0.66, z, true);
    wares.add(g, tag);
    slots.push({ g, pile, tag });
    picks.push({
      at: new T.Vector3(x, y + 0.24, z),
      also: tag.position,
      card: {
        zh: good.zh, pinyin: good.pinyin, ru: good.ru,
        lines: [count ? `у вас ${count}` : "", `цена ${good.value} 元`, contraband ? "запрещённый: берегитесь патруля" : "разрешённый"],
      },
    });
  }

  // --- деньги, люди, дрон, ставень ------------------------------------------------------------
  const purse = group(-2.2, 0, 0.72);
  scene.add(purse);
  purse.add(cyl(0.3, 0.3, 0.07, pale, 0, 0.52, 0, 24), cyl(0.05, 0.05, 0.5, wood, 0, 0.25, 0, 8), cyl(0.22, 0.25, 0.05, wood, 0, 0.03, 0, 20));
  const coins = group(0, 0.56, 0);
  purse.add(coins);
  const gold = gloss(0xffcf3f, { emissive: 0x4a3300, metalness: 0.7, roughness: 0.28 });

  const vendor = K.chibi({ shirt: 0xff8a3d, pants: 0x27406b, hair: 0x2b1b14, hat: "straw" });
  const patrolman = K.chibi({ shirt: 0x1d3a78, pants: 0x121c36, shoes: 0x141a2a, hair: 0x1b1424, hat: "cap", hatColor: 0x16285a });
  patrolman.g.add(rbox(0.09, 0.07, 0.02, gloss(0xffd35a, { emissive: 0x4a3300 }), -0.08, 0.46, 0.185, 0.008), rbox(0.3, 0.045, 0.27, std(0x0d1426), 0, 0.27, 0, 0.012));
  [vendor, patrolman].forEach((c) => {
    c.g.position.set(2.16, 0, 0.82);
    c.g.scale.setScalar(1.12);
    c.g.rotation.y = -0.3;
    scene.add(c.g);
  });
  patrolman.g.visible = false;

  const drone = group(0, 2.2, 1.2);
  drone.add(rbox(0.42, 0.15, 0.3, gloss(0x24365c), 0, 0, 0, 0.06), ball(0.07, flat(0x9ff4ff), 0, -0.01, 0.16, 12));
  const blink = [ball(0.035, flat(0xff4a5a), -0.12, 0.09, 0.1, 8), ball(0.035, flat(0x4aa0ff), 0.12, 0.09, 0.1, 8)];
  const rotors = [[-0.34, -0.22], [0.34, -0.22], [-0.34, 0.22], [0.34, 0.22]].map(([x, z]) => {
    const arm = cyl(0.014, 0.014, Math.hypot(x, z), std(0x5a6c94), x / 2, 0.02, z / 2, 6);
    arm.rotation.set(Math.PI / 2, 0, -Math.atan2(x, z), "ZXY");
    const rotor = cyl(0.19, 0.19, 0.008, clear(0xbfe9ff, 0.35), x, 0.09, z, 20);
    const blade = box(0.36, 0.01, 0.035, std(0xdfe9ff), x, 0.095, z);
    drone.add(arm, cyl(0.025, 0.025, 0.07, std(0x2a3754), x, 0.05, z, 8), rotor, blade);
    return blade;
  });
  const beam = cone(0.55, 1.45, clear(0x8fd8ff, 0.16, { blending: T.AdditiveBlending, side: T.DoubleSide }), 0, -0.8, 0, 28);
  drone.add(...blink, beam);
  drone.visible = false;
  scene.add(drone);

  const slats = canvas(512, 256, (g, w, h) => {
    for (let i = 0; i < 12; i += 1) {
      const fill = g.createLinearGradient(0, (i * h) / 12, 0, ((i + 1) * h) / 12);
      fill.addColorStop(0, "#8ea3c4"); fill.addColorStop(1, "#465a80");
      g.fillStyle = fill;
      g.fillRect(0, (i * h) / 12, w, h / 12);
    }
  }, "slats");
  const shutter = group(0, 2.6, 0.66);
  const curtain = group(0, -0.85, 0, rbox(3.62, 1.7, 0.05, std(0xffffff, { map: slats, metalness: 0.35, roughness: 0.4 }), 0, 0, 0, 0.012));
  shutter.add(curtain);
  const restNight = sign("休息中", 1.3, 0.42, { fg: "#fff3b0", bg: "#3a1540" });
  const restMorning = sign("九点开市", 1.5, 0.42, { fg: "#fff3b0", bg: "#14406e" });
  [restNight, restMorning].forEach((s) => { s.position.set(0, -0.05, 0.035); curtain.add(s); });
  shutter.scale.y = 0.001;
  shutter.visible = false;
  scene.add(shutter);

  // --- состояние игры --------------------------------------------------------------------------
  let fingerprint = "";
  let born = null;
  let patrol = false;
  let shut = 0;
  let closedNow = false;
  let wave = 0;

  function update(data) {
    const me = data && data.me;
    const catalog = (data && data.catalog) || [];
    const phase = data && data.phase;
    const key = JSON.stringify([me && me.goods, me && me.money, me && me.role, phase, catalog.length]);
    if (key === fingerprint) return null;
    const first = !fingerprint;
    fingerprint = key;

    K.empty(wares);
    K.empty(coins);
    slots = [];
    picks = [];
    patrol = Boolean(me && me.role === "patrol");
    vendor.g.visible = !patrol;
    patrolman.g.visible = patrol;
    drone.visible = patrol;
    closedNow = phase === "closed" || (phase === "before" && !me);
    restNight.visible = phase === "closed";
    restMorning.visible = phase !== "closed";

    const goods = me
      ? catalog.filter((g) => me.goods[g.code] > 0).map((g) => [g, me.goods[g.code]])
      : catalog.filter((g) => MODELS[g.code]).slice(0, 4).map((g) => [g, 0]);
    const shown = closedNow ? [] : goods.slice(0, 8);
    const front = shown.length > 4 ? Math.ceil(shown.length / 2) : shown.length;
    shown.forEach(([good, count], i) => {
      const inFront = i < front;
      const row = inFront ? front : shown.length - front;
      const x = ((inFront ? i : i - front) - (row - 1) / 2) * 0.86;
      slot(good, count, x, inFront ? 0.92 : 1.12, inFront ? 0.26 : -0.24, inFront);
    });

    const count = me ? Math.min(28, Math.ceil(me.money / 2)) : 0;
    for (let i = 0; i < count; i += 1) {
      const stack = Math.floor(i / 7);
      const [sx, sz] = [[0, 0.06], [-0.13, -0.06], [0.13, -0.05], [0, -0.14]][stack];
      coins.add(cyl(0.075, 0.075, 0.032, gold, sx + ((i % 3) - 1) * 0.004, 0.018 + (i % 7) * 0.035, sz, 20));
    }
    if (me) {
      coins.add(billboard(priceTag(`${me.money} 元`, "#b98600"), 0.56, 0.26, 0, 0.48, 0.05, true), halo(0xffd35a, 0.8, 0, 0.14, 0.1, 0.35));
    }
    purse.visible = Boolean(me);

    born = first ? null : -1;
    wave = -1;

    if (phase === "closed") return me ? "Торг окончен · лавка закрыта до утра" : "Рынок закрыт до утра";
    if (!me) return phase === "before" ? `Рынок откроется в ${data.open} · набор можно получить уже сейчас` : "Выйдите на рынок: получите 元 и товары";
    const total = goods.reduce((sum, [, n]) => sum + n, 0);
    return `${patrol ? "Патруль NetWatch" : "Ваша лавка"} · товаров ${total} · ${me.money} 元`;
  }

  const outBack = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  let previous = 0;

  function frame(t) {
    const step = t ? Math.min(0.1, Math.max(0, t - previous)) : 0;
    previous = t;
    sea(t);
    palms.forEach((p, i) => { p.userData.crown.rotation.z = Math.sin(t * 0.8 + i) * 0.04; });
    lanterns.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.3 + i * 2) * 0.08; l.userData.light.material.opacity = closedNow ? 0.18 : 0.4 + Math.sin(t * 3 + i) * 0.08; });
    strings.forEach((s) => s.twinkle(t, closedNow ? 0.6 : 1));
    neonGlow.material.opacity = 0.42 + Math.sin(t * 5) * 0.04 + (Math.sin(t * 0.7) > 0.97 ? -0.25 : 0);
    shopper.live(t);
    const who = patrol ? patrolman : vendor;
    who.live(t);
    // Приветствие: раз в несколько секунд и после каждой перемены в мешке.
    if (wave === -1) wave = t;
    const waving = t && (t - wave < 1.6 || (t % 7) < 1.4);
    who.armR.rotation.z = waving && !patrol ? 2.5 + Math.sin(t * 9) * 0.3 : 0.34;
    who.armL.rotation.x = patrol ? -0.9 + Math.sin(t * 1.4) * 0.12 : 0;

    if (born === -1) born = t;
    slots.forEach((s, i) => {
      const k = born === null || !t ? 1 : Math.min(1, Math.max(0, (t - born - i * 0.07) / 0.45));
      s.pile.scale.setScalar(Math.max(0.001, outBack(k)));
      s.pile.position.y = 0.06 + (1 - k) * 0.5;
    });

    const target = closedNow ? 1 : 0;
    shut = step ? shut + Math.sign(target - shut) * Math.min(Math.abs(target - shut), step * 1.6) : target;
    shutter.scale.y = Math.max(0.001, shut);
    shutter.visible = shut > 0.01;

    if (patrol) {
      drone.position.set(Math.sin(t * 0.5 + 2.4) * 2.1, 2.25 + Math.sin(t * 2.2) * 0.07, 1.15 + Math.cos(t * 0.5 + 2.4) * 0.35);
      drone.rotation.z = -Math.cos(t * 0.5 + 2.4) * 0.14;
      rotors.forEach((r, i) => { r.rotation.y = t * 38 + i; });
      blink[0].visible = (t * 2) % 1 < 0.5;
      blink[1].visible = !blink[0].visible || !t;
    }
  }

  [wares, purse, drone, shutter].forEach(K.live);
  K.bake(scene);

  return { update, frame, picks: () => picks, sway: 0.22, aspect: 1.5, fov: 43, hint: "коснитесь товара" };
};
