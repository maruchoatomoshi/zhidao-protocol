"use strict";

/* Общий набор для 3D-сцен OS 1.9 «Рынка», «Саботажа» и «Захвата»: материалы с
   тенями, ночной Хайнань (небо, луна, море, пальмы, фонарики) и пухлые
   человечки в духе таможни. Сцены лежат в stage19-<игра>.js, окно и касания --
   в campus19.js. Всё рисуется кодом: ни одной чужой модели или картинки. */

window.Kit19 = function (T) {
  const TAU = Math.PI * 2;
  const materials = new Map();
  const geometries = new Map();
  const textures = new Map();

  const tone = (color) => new T.Color(color).convertSRGBToLinear();
  const shared = (thing) => { thing.keep19 = true; return thing; };

  // --- материалы -----------------------------------------------------------------------------

  /* Свойства со своей картинкой не кешируются: такой материал живёт вместе с объектом. */
  function material(Kind, color, options = {}) {
    const own = options.map || options.emissiveMap;
    const key = own ? null : `${Kind.name}|${color}|${JSON.stringify(options)}`;
    if (key && materials.has(key)) return materials.get(key);
    const made = new Kind({ ...options, color: tone(color), ...(options.emissive != null ? { emissive: tone(options.emissive) } : {}) });
    if (key) materials.set(key, shared(made));
    return made;
  }
  const std = (color, options = {}) => material(T.MeshStandardMaterial, color, { roughness: 0.62, metalness: 0.05, ...options });
  const gloss = (color, options) => std(color, { roughness: 0.22, metalness: 0.25, ...options });
  const flat = (color, options = {}) => material(T.MeshBasicMaterial, color, { toneMapped: false, ...options });
  const clear = (color, opacity, options) => flat(color, { transparent: true, opacity, depthWrite: false, ...options });

  // --- формы ---------------------------------------------------------------------------------

  function geometry(key, make) {
    if (!geometries.has(key)) geometries.set(key, shared(make()));
    return geometries.get(key);
  }

  function mesh(shape, look, x = 0, y = 0, z = 0) {
    const made = new T.Mesh(shape, look);
    made.position.set(x, y, z);
    if (!look.transparent && !look.isMeshBasicMaterial) {
      if (!shape.boundingSphere) shape.computeBoundingSphere();
      made.castShadow = shape.boundingSphere.radius > 0.075;   // мелочь тени не отбрасывает: дорого и не видно
      made.receiveShadow = true;
    }
    return made;
  }

  /* Брусок со скруглёнными рёбрами: таких в r128 нет, выдавливаем с фаской. */
  function rbox(w, h, d, look, x, y, z, radius) {
    const r = Math.min(radius ?? Math.min(w, h, d) * 0.22, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
    return mesh(geometry(`rb|${w}|${h}|${d}|${r}`, () => {
      const a = w / 2 - r;
      const b = h / 2 - r;
      const c = Math.min(r * 0.8, a, b);
      const s = new T.Shape();
      s.moveTo(-a + c, -b);
      s.lineTo(a - c, -b); s.quadraticCurveTo(a, -b, a, -b + c);
      s.lineTo(a, b - c); s.quadraticCurveTo(a, b, a - c, b);
      s.lineTo(-a + c, b); s.quadraticCurveTo(-a, b, -a, b - c);
      s.lineTo(-a, -b + c); s.quadraticCurveTo(-a, -b, -a + c, -b);
      const made = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 2, curveSegments: 3 });
      made.translate(0, 0, -(d - 2 * r) / 2);
      return made;
    }), look, x, y, z);
  }
  const box = (w, h, d, look, x, y, z) => mesh(geometry(`b|${w}|${h}|${d}`, () => new T.BoxGeometry(w, h, d)), look, x, y, z);
  const cyl = (top, bottom, h, look, x, y, z, sides = 20) =>
    mesh(geometry(`c|${top}|${bottom}|${h}|${sides}`, () => new T.CylinderGeometry(top, bottom, h, sides)), look, x, y, z);
  const cone = (r, h, look, x, y, z, sides = 20) =>
    mesh(geometry(`k|${r}|${h}|${sides}`, () => new T.ConeGeometry(r, h, sides)), look, x, y, z);
  const ball = (r, look, x, y, z, parts = 18) =>
    mesh(geometry(`s|${r}|${parts}`, () => new T.SphereGeometry(r, parts, Math.ceil(parts * 0.75))), look, x, y, z);
  const dome = (r, look, x, y, z, cut = 0.5) =>
    mesh(geometry(`d|${r}|${cut}`, () => new T.SphereGeometry(r, 22, 12, 0, TAU, 0, Math.PI * cut)), look, x, y, z);
  const ring = (r, tube, look, x, y, z, arc = TAU, sides = 36) =>
    mesh(geometry(`t|${r}|${tube}|${arc}|${sides}`, () => new T.TorusGeometry(r, tube, 8, sides, arc)), look, x, y, z);
  const plane = (w, h, look, x, y, z) => mesh(geometry(`p|${w}|${h}`, () => new T.PlaneGeometry(w, h)), look, x, y, z);

  /* Тело вращения по профилю [[радиус, высота], ...]. */
  const lathe = (profile, look, x, y, z, sides = 20) =>
    mesh(geometry(`l|${JSON.stringify(profile)}|${sides}`, () => new T.LatheGeometry(profile.map(([r, h]) => new T.Vector2(r, h)), sides)), look, x, y, z);

  function group(x = 0, y = 0, z = 0, ...children) {
    const g = new T.Group();
    g.position.set(x, y, z);
    if (children.length) g.add(...children);
    return g;
  }

  /* Отметить то, что движется или меняется: склейка его не трогает. */
  const live = (thing) => { thing.userData.live = true; return thing; };

  /* Неподвижные непрозрачные части -- одним объектом на материал: телефону
     дешевле нарисовать один большой объект, чем сотню маленьких. */
  function bake(root) {
    root.updateMatrixWorld(true);
    const back = new T.Matrix4().copy(root.matrixWorld).invert();
    const buckets = new Map();
    const used = [];
    (function walk(o) {
      if (o !== root && o.userData.live) return;
      if (o.isMesh && !o.children.length && ![].concat(o.material).some((m) => m.transparent)) {
        const shape = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
        shape.applyMatrix4(new T.Matrix4().multiplyMatrices(back, o.matrixWorld));
        const count = shape.attributes.position.count;
        const parts = Array.isArray(o.material) ? shape.groups : [{ start: 0, count, materialIndex: 0 }];
        parts.forEach((group) => {
          const look = [].concat(o.material)[group.materialIndex];
          const key = `${look.uuid}|${o.castShadow}`;
          if (!buckets.has(key)) buckets.set(key, { look, cast: o.castShadow, receive: o.receiveShadow, position: [], normal: [], uv: [] });
          const bucket = buckets.get(key);
          const end = Math.min(count, group.start + group.count);
          for (const [name, size] of [["position", 3], ["normal", 3], ["uv", 2]]) {
            const from = shape.attributes[name];
            for (let i = group.start * size; i < end * size; i += 1) bucket[name].push(from ? from.array[i] : 0);
          }
        });
        shape.dispose();
        used.push(o);
        return;
      }
      o.children.slice().forEach(walk);
    })(root);
    used.forEach((o) => { if (!o.geometry.keep19) o.geometry.dispose(); o.parent.remove(o); });
    buckets.forEach((bucket) => {
      const shape = new T.BufferGeometry();
      shape.setAttribute("position", new T.Float32BufferAttribute(bucket.position, 3));
      shape.setAttribute("normal", new T.Float32BufferAttribute(bucket.normal, 3));
      shape.setAttribute("uv", new T.Float32BufferAttribute(bucket.uv, 2));
      const made = new T.Mesh(shape, bucket.look);
      made.castShadow = bucket.cast;
      made.receiveShadow = bucket.receive;
      root.add(made);
    });
    return root;
  }

  // --- картинки из канвы -----------------------------------------------------------------------

  function canvas(w, h, draw, key) {
    if (key && textures.has(key)) return textures.get(key);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"), w, h);
    const made = new T.CanvasTexture(c);
    made.encoding = T.sRGBEncoding;
    made.anisotropy = 4;
    if (key) textures.set(key, shared(made));
    return made;
  }

  function text(g, value, x, y, size, color, maxWidth, weight = 700) {
    let px = size;
    const font = () => `${weight} ${px}px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`;
    g.font = font();
    while (px > 12 && maxWidth && g.measureText(value).width > maxWidth) { px -= 2; g.font = font(); }
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = color;
    g.fillText(value, x, y + px * 0.05);
  }

  /* Табличка с надписью. */
  function sign(value, w, h, { fg = "#fff3b0", bg = "#7a1430", edge = "#ffd35a", size } = {}) {
    const ratio = h / w;
    const map = canvas(384, Math.round(384 * ratio), (g, cw, ch) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, cw, ch);
      g.strokeStyle = edge;
      g.lineWidth = Math.max(8, ch * 0.08);
      g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, cw - g.lineWidth, ch - g.lineWidth);
      text(g, value, cw / 2, ch / 2, size || ch * 0.62, fg, cw - g.lineWidth * 3);
    }, `sign|${value}|${w}|${h}|${fg}|${bg}|${edge}`);
    const look = flat(0xffffff, { map });
    shared(look);   // картинка из кеша
    return plane(w, h, look, 0, 0, 0);
  }

  // --- свечение --------------------------------------------------------------------------------

  const soft = () => canvas(64, 64, (g) => {
    const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    fill.addColorStop(0, "rgba(255,255,255,1)");
    fill.addColorStop(0.35, "rgba(255,255,255,.5)");
    fill.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = fill;
    g.fillRect(0, 0, 64, 64);
  }, "soft");

  function halo(color, size, x = 0, y = 0, z = 0, opacity = 0.75) {
    const made = new T.Sprite(new T.SpriteMaterial({ map: soft(), color: tone(color), transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
    made.scale.set(size, size, 1);
    made.position.set(x, y, z);
    return made;
  }

  /* Всегда повёрнутая к камере картинка (ярлык, голограмма). */
  function billboard(map, w, h, x = 0, y = 0, z = 0, onTop = false) {
    const made = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, depthTest: !onTop, toneMapped: false }));
    made.scale.set(w, h, 1);
    made.position.set(x, y, z);
    if (onTop) made.renderOrder = 10;
    return made;
  }

  /* Убрать всё из группы, не трогая общие формы, материалы и картинки. */
  function empty(g) {
    while (g.children.length) {
      const child = g.children.pop();
      child.traverse((o) => {
        if (o.geometry && !o.geometry.keep19 && !o.isSprite) o.geometry.dispose();
        [].concat(o.material || []).forEach((m) => {
          if (m.keep19) return;
          if (m.map && !m.map.keep19) m.map.dispose();
          m.dispose();
        });
      });
    }
  }

  // --- ночной Хайнань ----------------------------------------------------------------------------

  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  /* Купол неба с градиентом и звёздами, луна с ореолом, море с лунной дорожкой. */
  function night(scene, { top = "#050b24", middle = "#17306e", low = "#7a4a86", moon = [-7, 7.5, -22], sea = -0.6 } = {}) {
    const sky = canvas(1024, 512, (g, w, h) => {
      const fill = g.createLinearGradient(0, 0, 0, h);
      fill.addColorStop(0, top);
      fill.addColorStop(0.36, middle);
      fill.addColorStop(0.5, low);
      fill.addColorStop(0.52, "#0a1c46");
      fill.addColorStop(1, "#040a1c");
      g.fillStyle = fill;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 420; i += 1) {
        const y = random() * h * 0.44;
        g.fillStyle = `rgba(255,255,255,${0.25 + random() * 0.7})`;
        const r = random() < 0.06 ? 2.2 : 1.1;
        g.fillRect(random() * w, y, r, r);
      }
    });
    const world = new T.Group();
    const skyLook = new T.MeshBasicMaterial({ map: sky, side: T.BackSide, toneMapped: false, fog: false });
    const bowl = new T.Mesh(new T.SphereGeometry(45, 32, 20), skyLook);
    world.add(bowl);
    const disc = canvas(128, 128, (g) => {
      g.fillStyle = "#fff6d8";
      g.beginPath();
      g.arc(64, 64, 60, 0, TAU);
      g.fill();
      g.fillStyle = "rgba(214,196,150,.5)";
      [[44, 46, 13], [80, 70, 17], [58, 92, 8], [88, 38, 7]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); });
    }, "moon");
    world.add(halo(0x9fc8ff, 8, moon[0], moon[1], moon[2], 0.55), billboard(disc, 2.4, 2.4, moon[0], moon[1], moon[2] + 0.1));

    const waves = canvas(512, 512, (g, w, h) => {
      const fill = g.createLinearGradient(0, 0, 0, h);
      fill.addColorStop(0, "#1b3f7c");
      fill.addColorStop(1, "#06122e");
      g.fillStyle = fill;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 700; i += 1) {
        g.fillStyle = `rgba(130,200,255,${0.05 + random() * 0.2})`;
        g.fillRect(random() * w, random() * h, 8 + random() * 34, 1.5);
      }
    });
    waves.wrapS = waves.wrapT = T.RepeatWrapping;
    waves.repeat.set(5, 3);
    const water = new T.Mesh(new T.PlaneGeometry(90, 45), new T.MeshBasicMaterial({ map: waves, toneMapped: false }));
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, sea, -16);
    world.add(water);
    const glints = [];
    for (let i = 0; i < 16; i += 1) {
      const glint = plane(0.5 + random() * 1.4, 0.07, clear(0xfff0c0, 0.35, { blending: T.AdditiveBlending }), moon[0] * 0.72 + (random() - 0.5) * 1.4, sea + 0.03, -7 - i * 0.75);
      glint.rotation.x = -Math.PI / 2;
      glints.push(live(glint));
      world.add(glint);
    }
    scene.add(world);
    return (t) => {
      waves.offset.x = t * 0.008;
      glints.forEach((m, i) => { m.scale.x = 0.7 + 0.45 * Math.sin(t * 1.7 + i * 2.1); });
    };
  }

  /* Кокосовая пальма: гнутый ствол, перистые листья, орехи. */
  function palm(x, y, z, height = 2.8, lean = 0.5, turn = 0) {
    const g = group(x, y, z);
    g.rotation.y = turn;
    const at = (k) => lean * k * k;
    for (let i = 0; i < 9; i += 1) {
      const k = i / 9;
      const piece = cyl(0.085 - k * 0.03, 0.12 - k * 0.04, height / 9 + 0.02, std(i % 2 ? 0x7a5636 : 0x8d6641, { roughness: 0.9 }), at(k + 0.055), (k + 0.055) * height, 0, 10);
      piece.rotation.z = -Math.atan2(at(k + 0.11) - at(k), height / 9);
      g.add(piece);
    }
    const leaf = geometry("leaf", () => {
      const points = [];
      const index = [];
      const steps = 12;
      for (let i = 0; i <= steps; i += 1) {
        const k = i / steps;
        const half = Math.sin(Math.PI * Math.min(0.94, k * 0.9 + 0.05)) * 0.2 * (i % 2 ? 0.55 : 1);
        const along = k * 1.35;
        const drop = 0.55 * k - 1.05 * k * k;
        points.push(along, drop + 0.04, 0, along, drop - 0.02, half, along, drop - 0.02, -half);
      }
      for (let i = 0; i < steps; i += 1) {
        const a = i * 3;
        const b = a + 3;
        index.push(a, a + 1, b + 1, a, b + 1, b, a, b, b + 2, a, b + 2, a + 2);
      }
      const made = new T.BufferGeometry();
      made.setAttribute("position", new T.Float32BufferAttribute(points, 3));
      made.setIndex(index);
      made.computeVertexNormals();
      return made;
    });
    const crown = group(at(1), height, 0);
    for (let i = 0; i < 8; i += 1) {
      const frond = mesh(leaf, std(i % 2 ? 0x2f9e63 : 0x237a52, { side: T.DoubleSide, roughness: 0.75, emissive: 0x06241a }));
      frond.rotation.y = (i / 8) * TAU + (i % 2) * 0.2;
      frond.rotation.z = i % 3 === 0 ? 0.2 : 0;
      crown.add(frond);
    }
    [[0.12, -0.1, 0.08], [-0.1, -0.12, 0.06], [0.01, -0.13, -0.12]].forEach(([a, b, c]) => crown.add(ball(0.11, std(0x6d4a22), a, b, c, 10)));
    g.add(live(crown));
    bake(crown);
    g.userData.crown = crown;
    return g;
  }

  /* Красный фонарь с золотыми кольцами и кисточкой; висит в точке (x, y, z). */
  function lantern(x, y, z, size = 1) {
    const g = group(x, y, z);
    g.scale.setScalar(size);
    const red = std(0xe5302b, { emissive: 0x8c1208, roughness: 0.45 });
    const gold = gloss(0xf5c451, { emissive: 0x3a2600 });
    const body = ball(0.27, red, 0, -0.52, 0);
    body.scale.y = 0.82;
    g.add(cyl(0.01, 0.01, 0.3, std(0x2b1a10), 0, -0.15, 0, 6), body);
    for (let i = 0; i < 4; i += 1) {
      const rib = ring(0.268, 0.006, std(0xb81f1f), 0, -0.52, 0);
      rib.scale.y = 0.82;
      rib.rotation.y = (i / 4) * Math.PI;
      g.add(rib);
    }
    g.add(cyl(0.12, 0.14, 0.07, gold, 0, -0.29, 0), cyl(0.14, 0.12, 0.07, gold, 0, -0.75, 0), cyl(0.012, 0.045, 0.2, std(0xffb02e), 0, -0.89, 0, 8));
    const fortune = sign("福", 0.2, 0.2, { fg: "#ffe28a", bg: "#b01818", edge: "#ffd35a", size: 250 });
    fortune.position.set(0, -0.52, 0.275);
    const light = halo(0xff6a3a, 1.25, 0, -0.52, 0, 0.45);
    g.add(fortune, light);
    g.userData.light = light;
    bake(g);
    return live(g);
  }

  /* Гирлянда лампочек от точки a к точке b с провисанием. */
  function lights(a, b, sag = 0.35, count = 11) {
    const g = new T.Group();
    const bulbs = [];
    const points = [];
    const colors = [0xffd35a, 0x6fe7ff, 0xff8fb0];
    for (let i = 0; i <= count; i += 1) {
      const k = i / count;
      const p = new T.Vector3().fromArray(a).lerp(new T.Vector3().fromArray(b), k);
      p.y -= Math.sin(Math.PI * k) * sag;
      points.push(p);
      if (i > 0 && i < count) {
        const color = colors[i % 3];
        const bulb = group(p.x, p.y - 0.07, p.z, ball(0.045, flat(color), 0, 0, 0, 8), halo(color, 0.42, 0, 0, 0, 0.55));
        bulbs.push(bulb);
        g.add(bulb);
      }
    }
    g.add(new T.Line(new T.BufferGeometry().setFromPoints(points), new T.LineBasicMaterial({ color: tone(0x1b1b2c) })));
    live(g);
    return {
      g,
      twinkle(t, on = 1) {
        bulbs.forEach((bulb, i) => {
          bulb.children[1].material.opacity = on * (0.4 + 0.25 * Math.sin(t * 2.4 + i * 1.9));
          bulb.children[0].visible = on > 0.3;
        });
      },
    };
  }

  // --- человечки -----------------------------------------------------------------------------

  /* Пухлый человечек, как на таможне: большая голова, блик в глазах, румянец.
     Лицом к +z, ноги на y = 0, рост около 1.15. */
  function chibi({ skin = 0xffcfa6, shirt = 0x2f7fd6, pants = 0x24344f, shoes = 0xf2f4f8, hair = 0x3a2418, hat = null, hatColor = 0xe8b35a, ghost = false } = {}) {
    const g = new T.Group();
    const faded = ghost ? std(0xbfe6ff, { transparent: true, opacity: 0.38, depthWrite: false, emissive: 0x2a5a80 }) : null;
    const look = (color, options) => faded || std(color, options);
    const dark = faded || std(0x1c1420, { roughness: 0.25 });

    const hips = group(0, 0, 0);
    [-0.095, 0.095].forEach((x) => {
      hips.add(cyl(0.062, 0.058, 0.2, look(pants), x, 0.17, 0, 12), rbox(0.13, 0.085, 0.18, look(shoes), x, 0.045, 0.025, 0.035));
    });
    const torso = lathe([[0.001, 0], [0.16, 0.005], [0.19, 0.09], [0.17, 0.23], [0.13, 0.31], [0.001, 0.335]], look(shirt), 0, 0.24, 0);
    const zipper = box(0.022, 0.24, 0.012, look(0xffffff), 0, 0.39, 0.182);
    zipper.rotation.x = -0.09;

    const arm = (side) => {
      const pivot = group(side * 0.165, 0.5, 0);
      pivot.add(cyl(0.05, 0.043, 0.22, look(shirt), 0, -0.11, 0, 10), ball(0.052, look(shirt), 0, 0, 0, 10), ball(0.055, look(skin), 0, -0.245, 0, 10));
      pivot.rotation.z = side * 0.34;
      return pivot;
    };
    const armL = arm(-1);
    const armR = arm(1);

    const head = group(0, 0.84, 0);
    head.add(ball(0.27, look(skin, { roughness: 0.7 }), 0, 0, 0, 26));
    const cap = dome(0.285, look(hair, { roughness: 0.5 }), 0, 0.012, -0.012, 0.52);
    cap.rotation.x = -0.42;
    head.add(cap);
    [[-0.17, 0.17, 0.17, 0.085], [-0.04, 0.215, 0.185, 0.095], [0.11, 0.2, 0.18, 0.085], [0.21, 0.11, 0.11, 0.075], [-0.235, 0.06, 0.06, 0.075]].forEach(([x, y, z, r]) => {
      head.add(ball(r, look(hair, { roughness: 0.5 }), x, y, z, 10));
    });
    const eyes = [-0.092, 0.092].map((x) => {
      const eye = group(x, 0.005, 0.247);
      const iris = ball(0.038, dark, 0, 0, 0, 12);
      iris.scale.set(1, 1.3, 0.6);
      eye.add(iris, ball(0.012, faded || flat(0xffffff), 0.012, 0.017, 0.025, 8));
      head.add(eye);
      return eye;
    });
    [-0.165, 0.165].forEach((x) => {
      const blush = ball(0.042, faded || clear(0xff6f7d, 0.55), x, -0.068, 0.205, 10);
      blush.scale.set(1, 0.6, 0.45);
      head.add(blush);
    });
    const smile = ring(0.042, 0.009, dark, 0, -0.07, 0.262, Math.PI, 14);
    smile.rotation.z = Math.PI;
    head.add(smile);

    if (hat === "straw") {
      const brim = cyl(0.43, 0.45, 0.028, look(hatColor, { roughness: 0.95 }), 0, 0.2, -0.02, 28);
      const crown = dome(0.235, look(hatColor, { roughness: 0.95 }), 0, 0.2, -0.02, 0.5);
      crown.scale.y = 0.85;
      const band = ring(0.232, 0.026, look(0xd7263d), 0, 0.235, -0.02);
      band.rotation.x = Math.PI / 2;
      head.add(brim, crown, band);
    } else if (hat === "cap" || hat === "helmet") {
      const shell = dome(hat === "helmet" ? 0.31 : 0.297, look(hatColor, { roughness: 0.3 }), 0, 0.045, -0.01, 0.46);
      shell.rotation.x = -0.14;
      head.add(shell);
      if (hat === "cap") {
        const peak = rbox(0.3, 0.032, 0.17, look(hatColor, { roughness: 0.3 }), 0, 0.125, 0.29, 0.014);
        peak.rotation.x = 0.2;
        head.add(peak, ball(0.042, faded || gloss(0xffd35a), 0, 0.225, 0.25, 10));
      } else {
        const rim = ring(0.304, 0.028, look(hatColor, { roughness: 0.3 }), 0, 0.085, -0.01);
        rim.rotation.x = Math.PI / 2 - 0.14;
        head.add(rim, rbox(0.09, 0.06, 0.05, faded || flat(0xfff3b0), 0, 0.2, 0.27, 0.015));
      }
    } else if (hat === "headset") {
      const band = ring(0.295, 0.022, look(0x22304a), 0, 0.02, -0.02, Math.PI, 24);
      const boom = cyl(0.012, 0.012, 0.2, look(0x22304a), -0.21, -0.12, 0.17, 6);
      boom.rotation.set(Math.PI / 2.4, 0, -0.9);
      head.add(band, ...[-0.285, 0.285].map((x) => rbox(0.07, 0.15, 0.13, look(hatColor), x, -0.01, 0, 0.03)), boom, ball(0.028, look(hatColor), -0.13, -0.135, 0.245, 8));
    }

    g.add(hips, torso, zipper, armL, armR, head);
    eyes.forEach(live);
    [head, armL, armR].forEach((moving) => { bake(moving); live(moving); });
    bake(g);
    live(g);
    if (ghost) g.traverse((o) => { o.castShadow = false; });
    const offset = (g.id % 17) * 0.63;
    return {
      g, head, armL, armR,
      /* Дышит, моргает и чуть качает головой. */
      live(t) {
        const k = t + offset;
        head.position.y = 0.84 + Math.sin(k * 2.1) * 0.008;
        head.rotation.z = Math.sin(k * 0.9) * 0.05;
        const blink = t && (k % 3.4) < 0.13 ? 0.12 : 1;
        eyes.forEach((e) => { e.scale.y = blink; });
      },
    };
  }

  return {
    T, TAU, tone, std, gloss, flat, clear, geometry, mesh, rbox, box, cyl, cone, ball, dome, ring, plane, lathe, group,
    canvas, text, sign, soft, halo, billboard, empty, live, bake, night, palm, lantern, lights, chibi,
  };
};

window.Scenes19 = window.Scenes19 || {};
