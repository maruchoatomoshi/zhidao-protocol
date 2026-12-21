"use strict";
/* Живые обои магазина: механика «Живой бухты» — час, погода, движение — и мелкий пиксель.
   Неподвижная часть считается попиксельно (облака, скалы, камень, вода) и кэшируется,
   поверх каждый кадр рисуются отражения и всё, что движется.
   LiveWalls.make(canvas)(сцена, час 0..24, погода 0..2, секунды). */
(function () {
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor, round = Math.round, max = Math.max, min = Math.min, pow = Math.pow;
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const rgb = (s) => [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const css = (a, al = 1) => `rgba(${a[0] | 0},${a[1] | 0},${a[2] | 0},${al})`;
  const rng = (n) => () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
  // шум
  const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function noise(x, y) {
    const xi = floor(x), yi = floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
  }
  function fbm(x, y, n = 4) { let s = 0, a = .5; for (let i = 0; i < n; i++) { s += a * noise(x, y); x = x * 2.03 + 17.1; y = y * 2.01 + 9.2; a *= .5; } return s / (1 - pow(.5, n)); }

  // --- свет и время суток: зенит, середина, горизонт, свет на облаках, тень облаков ---
  const SKY = [[0, "020619 0a1440 1d2a5c 6f7fb4 111a3e"], [5, "0b1236 2a2f6a 8a5a86 b98aa6 232452"],
    [6.3, "23427e 8d83b4 f7b58c ffd9b0 5c5484"], [8, "2a66b0 85b4e0 ffe6c4 fff4e2 7f93b8"],
    [13, "14549c 4c94d4 c4e2f2 ffffff 8aa8c8"], [16.5, "23528e 6d9ccc f3d9ae fff0cc 8a88a8"],
    [18.2, "28246a a2588c ff9c5c ffc08a 58386c"], [19.4, "141646 4a3276 c0607a d08a9a 2a2054"],
    [21, "030a24 0e1a4a 28356a 7484b8 141e46"], [24, "020619 0a1440 1d2a5c 6f7fb4 111a3e"]]
    .map(([h, s]) => [h, s.split(" ").map(rgb)]);
  function light(hour, weather, w, hz) {
    let j = SKY.findIndex((v) => v[0] > hour); if (j < 1) j = SKY.length - 1;
    const [a, p] = SKY[j - 1], [b, q] = SKY[j];
    let c = p.map((v, i) => mix(v, q[i], clamp((hour - a) / (b - a || 1))));
    const day = smooth(5.4, 8, hour) * (1 - smooth(17.8, 20, hour));
    if (weather) { const grey = mix([22, 28, 46], [128, 144, 162], day); c = c.map((v, i) => mix(v, i === 3 ? mix(grey, [255, 255, 255], .25 * day) : i === 4 ? mul(grey, .65) : grey, weather * (i < 3 ? .3 : .24))); }
    const up = hour >= 5.6 && hour <= 19.2, k = up ? (hour - 5.6) / 13.6 : ((hour - 19.2 + 24) % 24) / 10.4;
    const sx = w * (.12 + .76 * k), sy = hz * (.86 - .7 * sin(clamp(k) * Math.PI));
    const low = 1 - clamp(sin(clamp(k) * Math.PI) * 1.4);
    const sunCol = up ? mix([255, 246, 222], [255, 138, 66], low) : [170, 190, 240];
    return { zen: c[0], mid: c[1], hor: c[2], lit: c[3], shade: c[4], day, night: 1 - day, dusk: up ? low : 0, up, sx, sy, sun: sunCol, weather, wet: weather === 2 };
  }
  // цвет поверхности: освещение (0..1) + дымка по расстоянию
  function toned(base, p, k, far = 0) {
    const amb = mix(mul(p.zen, .9), [150, 165, 190], p.day * .55), sun = mix([95, 115, 175], p.sun, p.day);
    const lum = .22 + .78 * p.day;
    const c = [base[0] * (amb[0] * .5 + sun[0] * k * .95) / 255, base[1] * (amb[1] * .5 + sun[1] * k * .95) / 255, base[2] * (amb[2] * .5 + sun[2] * k * .95) / 255];
    return mix(mul(c, .55 + .45 * lum), mix(p.hor, p.mid, .35), far);
  }

  // --- растр ---
  function raster(c, x0, y0, x1, y1, fn) {
    x0 = max(0, floor(x0)); y0 = max(0, floor(y0)); x1 = min(c.canvas.width, Math.ceil(x1)); y1 = min(c.canvas.height, Math.ceil(y1));
    if (x1 <= x0 || y1 <= y0) return;
    const im = c.getImageData(x0, y0, x1 - x0, y1 - y0), d = im.data, out = [0, 0, 0, 0];
    for (let y = y0, i = 0; y < y1; y++) for (let x = x0; x < x1; x++, i += 4) {
      if (!fn(x, y, out)) continue;
      const a = out[3], b = 1 - a;
      d[i] = d[i] * b + out[0] * a; d[i + 1] = d[i + 1] * b + out[1] * a; d[i + 2] = d[i + 2] * b + out[2] * a; d[i + 3] = max(d[i + 3], a * 255);
    }
    c.putImageData(im, x0, y0);
  }
  const put = (out, col, a = 1) => { out[0] = col[0]; out[1] = col[1]; out[2] = col[2]; out[3] = a; return true; };

  function sky(c, w, hz, p) {
    const th = [.55, .45, .3][p.weather];
    raster(c, 0, 0, w, hz, (x, y, o) => {
      const v = y / hz;
      let col = v < .55 ? mix(p.zen, p.mid, v / .55) : mix(p.mid, p.hor, pow((v - .55) / .45, 1.2));
      const dx = x - p.sx, dy = y - p.sy, d2 = dx * dx + dy * dy;
      const halo = Math.exp(-d2 / (w * w * .06)) * (p.up ? .75 : .3) * (p.weather === 2 ? .2 : 1);
      col = mix(col, p.sun, halo);
      if (p.night > .3 && hash(x, y) > .9962) col = mix(col, [255, 248, 232], p.night * (.3 + .7 * hash(y, x)) * (1 - v * v));
      // облака: искажённый шум, подсветка со стороны солнца
      const wx = x * .011 + fbm(x * .02, y * .03, 3) * .9, wy = y * .03 + fbm(x * .017 + 7, y * .025, 3) * .7;
      const den = fbm(wx, wy, 5);
      const a = smooth(th, th + .2, den) * (1 - .35 * smooth(.75, 1, v));
      if (a > .01) {
        const len = Math.sqrt(d2) || 1, toward = fbm(wx - dx / len * .16, wy - dy / len * .3, 5);
        const lit = clamp((den - toward) * 6 + .5);
        let cc = mix(p.shade, p.lit, lit);
        cc = mix(cc, p.sun, halo * .7 * lit);
        cc = mix(cc, col, .18 + .3 * (1 - v) * (1 - lit));
        col = mix(col, cc, a * .96);
      }
      return put(o, col);
    });
    if (p.weather < 2) {
      const r = w * (p.up ? .032 : .03);
      raster(c, p.sx - r - 1, p.sy - r - 1, p.sx + r + 1, p.sy + r + 1, (x, y, o) => {
        const d = Math.hypot(x - p.sx, y - p.sy) / r; if (d > 1) return false;
        if (p.up) return put(o, mix([255, 253, 238], p.sun, d * d * .6), 1 - smooth(.85, 1, d));
        const sh = Math.hypot(x - p.sx - r * .55, y - p.sy + r * .2) / r;   // серп с кратерами
        if (sh < .95) return false;
        return put(o, mul([228, 236, 255], .78 + .3 * fbm(x * .5, y * .5, 3)), 1 - smooth(.85, 1, d));
      });
    }
  }
  // горный хребет: top(x) — линия вершин; фактура скал и зарослей, свет по склону, дымка
  function ridge(c, w, base, top, p, o) {
    const tops = new Float32Array(w + 8); for (let x = -4; x < w + 4; x++) tops[x + 4] = top(x);
    let high = base; for (const v of tops) if (v < high) high = v;
    const side = p.sx < w / 2 ? -1 : 1;
    raster(c, 0, high - 6, w, base, (x, y, out) => {
      const t = tops[x + 4];
      const bumps = (noise(x * .35, y * .35) - .5) * 7 + (noise(x * .9, y * .9) - .5) * 3;   // кроны по краю
      if (y < t + bumps * o.leaf) return false;
      const slope = clamp((tops[x + 7] - tops[x + 1]) * -side * .07 + (tops[x + 4] - t) * 0, -1, 1);
      const clump = fbm(x * .11, y * .13, 4), fine = noise(x * .55, y * .6);
      const cliff = smooth(.55, .68, fbm(x * .07, y * .014, 4));                             // вертикальные обнажения
      let k = .5 + slope * .32 + (clump - .5) * 1.1 + (fine - .5) * .35 + (y - t < 3 ? .22 : 0);
      let col = mix(o.leafCol, o.rockCol, cliff * o.rock * (.6 + .4 * noise(x * .3, y * .05)));
      col = toned(col, p, clamp(k, .05, 1.15), 0);
      const depth = (y - t) / max(1, base - t);
      const haze = clamp(o.far + pow(depth, 3) * o.mist * (.7 + .6 * noise(x * .03, y * .08)));
      return put(out, mix(col, mix(p.hor, p.mid, .3 * (1 - depth)), haze));
    });
  }
  const towers = (seed, n, w, base, amp) => {                 // карстовые башни
    const r = rng(seed), list = [];
    for (let i = 0; i < n; i++) list.push([(i + r() * .9 - .3) * w / (n - 1), w * (.07 + r() * .12), amp * (.45 + r() * .55), r() * 9]);
    return (x) => { let h = amp * .12; for (const [cx, wd, ht, ph] of list) { const u = abs((x - cx) / wd); if (u < 1.35) { const v = ht * pow(max(0, 1 - pow(u / 1.35, 2.6)), 1.4); if (v > h) h = v; } } return base - h - (fbm(x * .06, seed, 4) - .5) * amp * .22; };
  };
  // крона: сотни точек-листьев, светлее с солнечной стороны
  function foliage(c, x, y, rx, ry, col, p, seed, far = 0) {
    const r = rng(seed), side = p.sx < c.canvas.width / 2 ? -1 : 1, n = round(rx * ry * .55);
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, d = Math.sqrt(r()), dx = cos(a) * d, dy = sin(a) * d;
      const k = clamp(.55 + dx * side * .3 - dy * .45 + (r() - .5) * .5, .08, 1.1);
      c.fillStyle = css(toned(col, p, k, far)); c.fillRect(round(x + dx * rx), round(y + dy * ry), r() > .7 ? 3 : 2, 2);
    }
  }
  const box = (c, x, y, w, h, col, al = 1) => { c.fillStyle = css(col, al); c.fillRect(round(x), round(y), max(1, round(w)), max(1, round(h))); };
  const poly = (c, col, pts, al = 1) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = css(col, al); c.fill(); };
  const line = (c, col, lw, x0, y0, x1, y1, al = 1) => { c.strokeStyle = css(col, al); c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  function glow(c, x, y, r, col, al) {
    if (al <= .01) return;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, css(col, al)); g.addColorStop(.35, css(col, al * .35)); g.addColorStop(1, css(col, 0));
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // человек обычных пропорций, высотой s
  function walker(c, x, y, s, coat, p, step) {
    const dark = toned([40, 36, 48], p, .5), body = toned(coat, p, .7), skin = toned([222, 176, 140], p, .8), side = p.sx < c.canvas.width / 2 ? -1 : 1;
    line(c, dark, max(1, s * .09), x - s * .04, y - s * .42, x - s * .1 - step * s * .12, y);
    line(c, dark, max(1, s * .09), x + s * .04, y - s * .42, x + s * .1 + step * s * .12, y);
    poly(c, body, [x - s * .14, y - s * .76, x + s * .14, y - s * .76, x + s * .12, y - s * .38, x - s * .12, y - s * .38]);
    box(c, x + side * s * .07, y - s * .74, max(1, s * .06), s * .34, toned(coat, p, 1.1));
    line(c, body, max(1, s * .07), x - s * .14, y - s * .72, x - s * .19 + step * s * .08, y - s * .45);
    line(c, body, max(1, s * .07), x + s * .14, y - s * .72, x + s * .19 - step * s * .08, y - s * .45);
    c.beginPath(); c.ellipse(x, y - s * .85, max(.8, s * .06), max(1, s * .075), 0, 0, TAU); c.fillStyle = css(skin); c.fill();
    c.beginPath(); c.ellipse(x - side * s * .008, y - s * .875, max(1, s * .07), max(.8, s * .062), 0, Math.PI, TAU); c.fillStyle = "rgb(30,22,26)"; c.fill();
    if (s > 34) { box(c, x - side * s * .17, y - s * .66, s * .09, s * .2, toned([70, 56, 50], p, .7)); line(c, dark, 1, x - side * s * .12, y - s * .66, x + side * s * .02, y - s * .74); box(c, x - s * .12, y - s * .4, s * .24, s * .03, dark); }
    c.fillStyle = "rgba(0,0,0,.28)"; c.fillRect(round(x - s * .16), round(y), round(s * .34), max(1, round(s * .04)));
  }
  // отражение в воде: строки берутся из уже нарисованного кадра и ломаются рябью
  function reflect(c, p, hz, t, o) {
    const W = c.canvas.width, H = c.canvas.height, deep = mix(toned(o.deep, p, .6), p.zen, .35);
    const g = c.createLinearGradient(0, hz, 0, H); g.addColorStop(0, css(mix(p.hor, deep, .35))); g.addColorStop(.45, css(mix(p.mid, deep, .7))); g.addColorStop(1, css(mul(deep, .55)));
    c.fillStyle = g; c.fillRect(0, hz, W, H - hz);
    for (let y = hz; y < min(H, hz + o.depth); y++) {
      const d = y - hz, src = floor(hz - 1 - d * o.squash); if (src < 0) break;
      const from = o.src || c.canvas;
      const amp = .6 + d * .045, off = sin(y * .42 + t * 1.6) * amp * .55 + sin(y * 1.31 - t * 2.3) * amp * .3 + (noise(y * .23, t * .9) - .5) * amp * 1.6;
      c.globalAlpha = (1 - d / o.depth) * .62;
      c.drawImage(from, 0, src, W, 1, round(off), y, W, 1);
    }
    c.globalAlpha = 1;
    const r = rng(o.seed || 5);
    for (let i = 0; i < 420; i++) {                             // блики и тени волн
      const v = pow(r(), 1.7), y = hz + 2 + v * (H - hz - 2), len = 2 + v * 14 * r(), x = (r() * W + sin(t * .5 + i) * 6 * (1 + v) + W) % W;
      const flick = sin(t * (1 + r() * 2) + i * 1.7);
      if (flick > .2) box(c, x, y, len, 1, mix(p.hor, p.lit, .4), .1 + .2 * flick * (1 - v * .6)); else box(c, x, y, len * 1.4, 1, mul(deep, .45), .22);
    }
    if (p.weather < 2) for (let i = 0; i < 150; i++) {          // солнечная (лунная) дорожка
      const v = pow(r(), 1.3), y = hz + 1 + v * (H - hz), x = p.sx + (r() - .5) * W * (.04 + v * .22) + sin(t * 2 + i) * 2;
      if (sin(t * 3 + i * 2.3) > -.1) box(c, x, y, 1 + v * 7 * r(), 1, mix(p.sun, [255, 255, 255], .25), (p.up ? .75 : .45) * (1 - v * .5));
    }
  }

  // ------------------------------------------------------------------ Река Лицзян
  function house(c, x, y, w, h, p, seed) {
    const r = rng(seed), wall = [224, 218, 204], tile = [58, 62, 78], side = p.sx < c.canvas.width / 2 ? -1 : 1;
    box(c, x, y - h, w, h, toned(wall, p, .62)); box(c, side < 0 ? x : x + w * .72, y - h, w * .28, h, toned(wall, p, .9));
    for (let i = 0; i < w * h * .06; i++) box(c, x + r() * w, y - h + r() * h, 1, 2, toned([150, 140, 130], p, .6), .5);
    const rh = h * .55, over = w * .12;                                                       // черепичная крыша с коньком
    poly(c, toned(tile, p, .55), [x - over, y - h + 2, x + w * .14, y - h - rh, x + w * .86, y - h - rh, x + w + over, y - h + 2]);
    for (let j = 1; j < rh; j += 2) { const k = j / rh, a = x - over + (w * .14 + over) * k, b = x + w + over - (w * .14 + over) * k; for (let xx = a; xx < b; xx += 3) box(c, xx + (j % 4 ? 1 : 0), y - h - j + 1, 2, 1, toned(tile, p, .85 + r() * .25)); }
    box(c, x + w * .1, y - h - rh - 1, w * .8, 2, toned([30, 30, 42], p, .6)); box(c, x + w * .06, y - h - rh - 3, 2, 3, toned([30, 30, 42], p, .6)); box(c, x + w * .92, y - h - rh - 3, 2, 3, toned([30, 30, 42], p, .6));
    box(c, x - over, y - h + 2, w + over * 2, 1, [20, 14, 20], .55);
    for (let i = 0; i < 3; i++) { const wx = x + w * (.12 + i * .3), lit = p.night > .35 && r() > .35; box(c, wx - 1, y - h * .72 - 1, w * .14 + 2, h * .26 + 2, toned([80, 54, 40], p, .6)); box(c, wx, y - h * .72, w * .14, h * .26, lit ? [255, 204, 112] : toned([54, 66, 86], p, .6)); box(c, wx + w * .065, y - h * .72, 1, h * .26, toned([80, 54, 40], p, .5)); if (lit) glow(c, wx + w * .07, y - h * .6, w * .4, [255, 180, 80], .35 * p.night); }
    box(c, x + w * .42, y - h * .36, w * .16, h * .36, toned([112, 46, 36], p, .7)); box(c, x + w * .495, y - h * .36, 1, h * .36, toned([50, 20, 18], p, .6));
    if (r() > .4) { box(c, x + w * .34, y - h * .34, 2, 4, [220, 50, 40]); box(c, x + w * .64, y - h * .34, 2, 4, [220, 50, 40]); if (p.night > .3) glow(c, x + w * .5, y - h * .25, w * .5, [255, 90, 50], .4 * p.night); }
  }
  const karst = {
    hz: .56, focus: .56,
    still(c, w, H, p, hz) {
      sky(c, w, hz, p);
      const leaf = [70, 112, 74], rock = [176, 166, 150];
      ridge(c, w, hz, towers(3, 7, w, hz, H * .25), p, { leafCol: leaf, rockCol: rock, rock: .5, leaf: .2, far: .76, mist: .2 });
      ridge(c, w, hz, towers(8, 6, w, hz, H * .2), p, { leafCol: leaf, rockCol: rock, rock: .7, leaf: .45, far: .52, mist: .45 });
      ridge(c, w, hz, towers(19, 5, w, hz + 4, H * .15), p, { leafCol: [62, 104, 56], rockCol: rock, rock: .9, leaf: .8, far: .24, mist: .5 });
      ridge(c, w, hz + 3, towers(41, 4, w, hz + 6, H * .075), p, { leafCol: [56, 96, 46], rockCol: [150, 130, 100], rock: .4, leaf: 1, far: .06, mist: .25 });
      for (let k = 0; k < 2; k++) { const my = hz - H * (.03 + k * .075); raster(c, 0, my - 16, w, my + 16, (x, y, o) => { const a = smooth(.42, .75, fbm(x * .018 + k * 9, y * .09, 4)) * (1 - abs(y - my) / 16); return a > .02 && put(o, mix(p.hor, p.lit, .5), a * .6); }); }
      const r = rng(77), base = hz + H * .012;
      for (let i = 0; i < 46; i++) foliage(c, r() * w, base - H * .012 - r() * 5, 7 + r() * 8, 7 + r() * 7, r() > .85 ? [150, 132, 60] : [58, 102, 56], p, 200 + i);
      for (let i = 0; i < 9; i++) { const hw = 17 + (i * 7) % 11; house(c, w * (.19 + i * .062) + (i % 3), base - (i % 3) * 5, hw, 11 + (i * 5) % 6, p, 300 + i); }
      const px = w * .83;                                                                     // пагода
      for (let i = 0; i < 5; i++) { const pw = 30 - i * 4, y = base - 3 - i * 12; box(c, px - pw * .3, y - 9, pw * .6, 9, toned([150, 70, 52], p, .7)); box(c, px - pw * .3, y - 9, pw * .2, 9, toned([190, 104, 70], p, .9)); for (let k = -1; k <= 1; k++) box(c, px + k * pw * .16 - 1, y - 7, 2, 5, p.night > .3 ? [255, 206, 110] : toned([50, 30, 30], p, .5)); poly(c, toned([54, 66, 72], p, .75), [px - pw * .62, y - 8, px - pw * .5, y - 10, px - pw * .3, y - 13, px + pw * .3, y - 13, px + pw * .5, y - 10, px + pw * .62, y - 8]); box(c, px - pw * .5, y - 9, pw, 1, [20, 14, 20], .5); }
      line(c, toned([200, 160, 80], p, .9), 1, px, base - 63, px, base - 76); if (p.night > .3) glow(c, px, base - 30, 40, [255, 180, 90], .35 * p.night);
      for (let i = 0; i < 40; i++) { const x = r() * w; foliage(c, x, base + 1, 5 + r() * 7, 3 + r() * 3, [66, 108, 50], p, 500 + i); }
      box(c, 0, base + 2, w, hz + H * .022 - base, toned([92, 80, 62], p, .5));
    },
    move(c, w, H, p, hz, t) {
      const wl = round(hz + H * .022);
      reflect(c, p, wl, t, { deep: [34, 92, 96], depth: H * .26, squash: 1.15, src: this.src });
      const stone = [168, 160, 146], bx0 = w * .3, bx1 = w * .72, by = H * .665;                // каменный мост в три пролёта
      for (let a = 0; a < 3; a++) { const x0 = bx0 + (bx1 - bx0) * a / 3, x1 = x0 + (bx1 - bx0) / 3, m = (x0 + x1) / 2, rad = (x1 - x0) / 2 - 4, rise = [15, 21, 15][a];
        c.beginPath(); c.moveTo(x0, by + 4); c.lineTo(x0, by - rise - 7); c.quadraticCurveTo(m, by - rise - 14, x1, by - rise - 7); c.lineTo(x1, by + 4); c.lineTo(x1 - 4, by + 4); c.ellipse(m, by + 4, rad, rise, 0, 0, Math.PI, true); c.closePath(); c.fillStyle = css(toned(stone, p, .7)); c.fill();
        for (let i = 0; i <= 12; i++) { const an = Math.PI + i / 12 * Math.PI; line(c, toned([92, 86, 80], p, .6), 1, m + cos(an) * rad, by + 4 + sin(an) * rise, m + cos(an) * (rad + 4), by + 4 + sin(an) * (rise + 4)); }
        for (let i = 0; i < 26; i++) box(c, x0 + hash(a, i) * (x1 - x0 - 4), by - rise - 6 + hash(i, a) * 6, 3, 1, toned(hash(i, i) > .5 ? [190, 184, 170] : [112, 108, 100], p, .7));
        for (let i = 0; i <= 6; i++) { const x = x0 + (x1 - x0) * i / 6, y = by - rise - 7 - sin(i / 6 * Math.PI) * 3.5; box(c, x - 1, y - 7, 2, 7, toned(stone, p, .9)); box(c, x - 1, y - 8, 3, 1, toned([215, 208, 192], p, 1)); if (i < 6) line(c, toned(stone, p, .85), 1, x, y - 5, x + (x1 - x0) / 6, by - rise - 12 - sin((i + 1) / 6 * Math.PI) * 3.5); }
        c.save(); c.globalAlpha = .3; c.beginPath(); c.ellipse(m + sin(t + a) * 1.5, by + 5, rad, rise * .8, 0, 0, Math.PI); c.strokeStyle = css(toned(stone, p, .7)); c.lineWidth = 3; c.stroke(); c.restore(); }
      const x = ((t * .012 + .16) % 1.3 - .15) * w, y = H * .745 + sin(t * 1.2), s = 50, dk = toned([48, 34, 30], p, .55);   // лодочник с бакланами
      c.save(); c.translate(x, y);
      c.beginPath(); c.moveTo(-s * .75, -s * .05); c.quadraticCurveTo(0, s * .15, s * .78, -s * .09); c.quadraticCurveTo(0, s * .04, -s * .75, -s * .05); c.fillStyle = css(dk); c.fill();
      line(c, toned([150, 120, 70], p, .8), 1, -s * .72, -s * .03, s * .74, -s * .07);
      walker(c, -s * .34, -s * .02, s * .36, [66, 74, 96], p, 0); poly(c, toned([176, 142, 80], p, .9), [-s * .43, -s * .33, -s * .34, -s * .4, -s * .25, -s * .33]);
      line(c, dk, 1, -s * .2, -s * .4, -s * .62, s * .16);
      for (const k of [.1, .24, .38]) { box(c, s * k, -s * .09, 3, 4, dk); box(c, s * k + 2, -s * .14, 1, 3, dk); box(c, s * k + 3, -s * .14, 2, 1, toned([230, 170, 60], p, .9)); }
      glow(c, s * .55, -s * .16, 8 + 22 * p.night, [255, 170, 70], .3 + .55 * p.night); box(c, s * .55 - 1, -s * .19, 3, 4, [255, 214, 130]); line(c, dk, 1, s * .55, -s * .07, s * .55, -s * .19);
      c.restore();
      c.globalAlpha = .28; c.drawImage(c.canvas, max(0, x - 40), y - 20, 80, 22, max(0, x - 40) + sin(t * 2), y + 3, 80, 16); c.globalAlpha = 1;
      const r = rng(33);
      for (let i = 0; i < 26; i++) { const lx = i < 13 ? r() * w * .3 : w * (.72 + r() * .28), ly = H * (.86 + r() * .13), rr = 4 + r() * 6;      // лотосы
        c.beginPath(); c.ellipse(lx, ly, rr, rr * .34, 0, .5, TAU + .1); c.lineTo(lx, ly); c.fillStyle = css(toned([74, 138, 84], p, .5 + r() * .35)); c.fill(); line(c, toned([140, 190, 120], p, .8), 1, lx, ly, lx - rr * .8, ly);
        if (i % 4 === 0) { for (let k = -2; k <= 2; k++) poly(c, toned(k % 2 ? [255, 214, 222] : [240, 140, 168], p, .95), [lx + k - 2, ly - 1, lx + k * 2.6, ly - 8 + abs(k), lx + k + 2, ly - 1]); box(c, lx - 1, ly - 3, 2, 2, [250, 214, 90]); } }
      const b = rng(12);                                                                        // бамбук на берегах
      for (const [bx, dir, n] of [[0, 1, 9], [w, -1, 8]]) for (let i = 0; i < n; i++) {
        const sx = bx + dir * b() * w * .11, lean = dir * (6 + b() * 26) + sin(t * .7 + i) * 2, top = H * (.5 + b() * .26), k = .3 + b() * .55, col = toned([92, 140, 70], p, k);
        c.strokeStyle = css(col); c.lineWidth = 2 + (i % 2); c.beginPath(); c.moveTo(sx, H); c.quadraticCurveTo(sx, (H + top) / 2, sx + lean, top); c.stroke();
        for (let j = 1; j < 14; j++) { const q = j / 14; box(c, sx + lean * q * q - 2, H - (H - top) * q, 4, 1, toned([170, 196, 110], p, k)); }
        for (let j = 0; j < 46; j++) { const q = .25 + b() * .75, lx = sx + lean * q * q, ly = H - (H - top) * q, an = (dir > 0 ? 0 : Math.PI) + (b() - .35) * 2.2 + sin(t + j) * .05, l = 6 + b() * 9; line(c, toned([80, 132, 66], p, k + b() * .4), 1.4, lx, ly, lx + cos(an) * l, ly + sin(an) * l * .6 + 2); }
      }
      for (let i = 0; i < 3; i++) { const ex = ((-t * .016 - i * .07 + 2.3) % 1.3 - .15) * w, ey = H * (.3 + i * .022) + sin(t + i) * 2, f = sin(t * 3.2 + i * 2) * 5, col = toned([244, 244, 238], p, 1); line(c, col, 1.5, ex, ey, ex - 8, ey - f); line(c, col, 1.5, ex, ey, ex + 8, ey - f); line(c, col, 2, ex - 3, ey, ex + 4, ey + 1); }
      if (p.night > .5) for (let i = 0; i < 40; i++) { const fx = hash(i, 21) * w + sin(t * .6 + i) * 9, fy = H * (.62 + hash(i, 22) * .34) + cos(t * .8 + i) * 6, a = p.night * abs(sin(t * 1.4 + i)); glow(c, fx, fy, 4, [200, 255, 120], a * .7); box(c, fx, fy, 1, 1, [232, 255, 170], a); }
    },
  };

  // ------------------------------------------------------------------ Ночной квартал: улица в перспективе
  const WALL = [[150, 66, 52], [120, 92, 74], [78, 96, 104], [138, 110, 70], [100, 58, 62]];
  const SIGNS = ["茶馆", "面馆", "奶茶", "书店", "药房", "小吃", "夜市", "糖水"];
  const street = {
    hz: .54, focus: .42,
    proj(w, H, hz) { const f = w * .72; return { f, at: (X, Y, Z) => [w / 2 + X * f / Z, hz + (1.6 - Y) * f / Z] }; },
    still(c, w, H, p, hz) {
      sky(c, w, hz + 12, p);
      ridge(c, w, hz + 12, towers(62, 5, w, hz + 12, H * .11), p, { leafCol: [64, 100, 72], rockCol: [150, 140, 130], rock: .3, leaf: .4, far: .62, mist: .5 });
      const { f, at } = this.proj(w, H, hz), r = rng(9);
      for (let i = 0; i < 7; i++) { const pw = 46 - i * 5, y = hz + 8 - i * 14; box(c, w / 2 - pw * .3, y - 11, pw * .6, 11, toned([140, 78, 62], p, .6, .3)); if (p.night > .3) for (let k = -2; k <= 2; k++) box(c, w / 2 + k * pw * .11 - 1, y - 8, 2, 4, [255, 204, 112]); poly(c, toned([56, 76, 84], p, .7, .25), [w / 2 - pw * .66, y - 9, w / 2 - pw * .34, y - 15, w / 2 + pw * .34, y - 15, w / 2 + pw * .66, y - 9]); }
      // мостовая: каменные плиты в перспективе
      const wet = p.wet ? 1 : .35;
      raster(c, 0, hz, w, H, (x, y, o) => {
        const Z = 1.6 * f / (y - hz + .5), X = (x - w / 2) * Z / f;
        const row = floor(Z / .36), off = (row & 1) * .21, cx = floor((X + off) / .42), u = (X + off) / .42 - cx, v = Z / .36 - row;
        const gap = u < .055 + Z * .004 || v < .075 + Z * .005;
        const tone = .4 + hash(cx, row) * .34 + (fbm(X * 7, Z * 7, 3) - .5) * .7 + (noise(X * 26, Z * 26) - .5) * .22 + (!gap && (u < .17 || v > .83) ? .17 : 0) - .2 * smooth(.6, .85, fbm(X * 1.3 + 9, Z * 1.1, 3));
        let col = toned([128, 116, 112], p, gap ? .12 : tone, clamp((Z - 14) / 45) * .8);
        const warm = max(0, 1 - abs(abs(X) - 2.9) / 2.4) * (.55 + .45 * noise(Z * .9, 3.1));
        col = mix(col, [255, 160, 74], warm * p.night * .5 * (gap ? .25 : 1));
        const sheen = smooth(.52, .72, fbm(X * .7, Z * .28, 4)) * wet;
        if (sheen > .02) col = mix(col, noise(X * 14, Z * .8) > .5 ? mix(p.hor, [255, 140, 70], p.night * .7) : mul(p.mid, .5), sheen * .42);
        return put(o, col);
      });
      // стены домов: для каждого столбца считаем расстояние, по нему — этажи, окна, кладку и крыши
      for (const side of [-1, 1]) {
        const X = 3.5;
        raster(c, side < 0 ? 0 : w / 2 + 1, 0, side < 0 ? w / 2 - 1 : w, H, (x, y, o) => {
          const Z = X * f / abs(x - w / 2); if (Z > 34) return false;
          const Y = 1.6 - (y - hz) * Z / f;
          const bi = floor(Z / 3.4) + (side > 0 ? 40 : 0), u = Z / 3.4 - floor(Z / 3.4), tall = 4.4 + hash(bi, 7) * 2.6;
          if (Y < 0) return false;
          const lx = u * 3.4, aa = Z / f;                        // размер пикселя в метрах
          const roofY = tall + .55 - .25 * pow(abs(u - .5) * 2, 4) * -1;
          if (Y > roofY) return false;
          const fog = clamp((Z - 10) / 34) * .75, wallC = WALL[(bi * 3 + 1) % WALL.length];
          let col, lit = 0;
          if (Y > tall - .12) {                                  // черепица
            const k = (lx + Math.floor(Y / .13) % 2 * .08) % .17 / .17;
            col = toned([54, 62, 74], p, .35 + .5 * sin(k * Math.PI) + (noise(lx * 9, Y * 9) - .5) * .4, fog);
            if (Y > roofY - .1) col = toned([190, 150, 92], p, .9, fog);
            if (Y < tall + .02) col = toned([30, 20, 22], p, .3, fog);
          } else if (lx < .14 || lx > 3.26) col = toned([92, 44, 36], p, lx < .07 || lx > 3.33 ? .45 : .75, fog);
          else if (Y > 2.55) {                                   // верхние этажи: окна с переплётом и балкон
            const fy = (Y - 2.75) % 1.7, wu = (lx - .3) % 1.02, inWin = lx > .3 && lx < 3.3 && wu < .72 && fy > .38 && fy < 1.38 && Y < tall - .35;
            if (inWin) {
              const id = hash(bi * 13 + floor((lx - .3) / 1.02), floor((Y - 2.75) / 1.7)), frame = wu < .06 || wu > .66 || fy < .45 || fy > 1.31 || abs(wu - .36) < max(.022, aa * .5) || abs(fy - 1.02) < max(.022, aa * .5);
              if (frame) col = toned([96, 52, 36], p, .7, fog);
              else if (id > .42 && p.night > .25) { col = mix([255, 190, 96], [255, 232, 170], noise(wu * 7, fy * 4)); col = mix(col, [120, 50, 40], wu < .2 || wu > .54 ? .45 : 0); if (id > .82 && abs(wu - .36) < .14 && fy < .95) col = mix(col, [70, 30, 40], .7); lit = 1; }
              else col = mix(toned([46, 62, 86], p, .8, fog), mix(p.mid, p.hor, .5), .28 + .3 * smooth(.5, .7, noise(wu * 2 + bi, fy * 2 - wu * 3)));
            } else if (fy < .38 && fy > .06 && Y < tall - .35) col = toned([120, 60, 44], p, fy > .32 || fy < .1 ? 1 : (lx % .16 < .06 ? .8 : .3), fog);
            else {
              const brick = ((Y % .14) < max(.025, aa * .6)) || (((lx + floor(Y / .14) % 2 * .17) % .34) < max(.02, aa * .5));
              col = toned(wallC, p, (brick ? .38 : .62) + (noise(lx * 5 + bi, Y * 5) - .5) * .45 - .18 * smooth(.6, .9, fbm(lx * 1.4 + bi, Y * .5, 3)), fog);
              if (p.night > .3) col = mix(col, [255, 150, 70], .22 * p.night * max(0, 1 - (Y - 2.55) / 1.6));
            }
          } else if (Y > 2.02) {                                  // вывеска и карниз
            col = Y > 2.44 || Y < 2.09 ? toned([190, 150, 90], p, Y > 2.5 ? 1 : .6, fog) : toned([96, 22, 30], p, .65 + (noise(lx * 8, Y * 20) - .5) * .3, fog);
          } else if (Y > .28) {                                   // витрина
            const bay = (lx - .14) % 1.04;
            if (bay < .09 || Y > 1.94 || abs(Y - 1.55) < max(.02, aa * .5)) col = toned([82, 46, 34], p, bay < .04 ? .9 : .55, fog);
            else {
              const warm = hash(bi, 3) > .12 ? 1 : .25, glowK = .35 + .65 * p.night;
              col = mix(toned([60, 44, 40], p, .6, fog), mix([214, 120, 56], [255, 222, 150], clamp(Y / 1.8)), warm * glowK);
              const shelf = floor(Y / .42), item = floor((lx * 7 + shelf * 3));
              if (Y % .42 < .055) col = mul(col, .45);
              else if (Y % .42 < .06 + hash(item, shelf) * .3 && (lx * 7) % 1 < .72) col = mix(col, [[170, 60, 50], [60, 110, 90], [230, 200, 130], [80, 70, 120]][(item + shelf) & 3], .62);
              col = mix(col, p.lit, .28 * p.day * smooth(.55, .75, noise(lx * 1.3 + Y * 1.8, Y * .4)));
              lit = warm * p.night;
            }
          } else col = toned([110, 100, 96], p, Y > .2 ? .9 : .45 + (noise(lx * 8, Y * 8) - .5) * .4, fog);
          if (!lit && u < .2) col = mul(col, .8 + u);            // тень соседнего дома
          return put(o, lit ? mix(col, mix(p.hor, p.mid, .4), fog * .6) : col);
        });
        // навесы, объёмные вывески, товар у дверей, растения
        for (let i = 9; i >= 0; i--) {
          const bi = i + (side > 0 ? 40 : 0), z0 = i * 3.4 + .35, z1 = z0 + 2.7; if (z0 < 2.6) continue;
          const col = [[176, 44, 40], [48, 100, 104], [186, 132, 52], [84, 56, 108]][(bi * 5 + 2) % 4], fog = clamp((z0 - 10) / 34) * .7;
          for (let k = 0; k < 10; k++) { const a = z0 + k * .27, b = a + .27; poly(c, toned(k % 2 ? col : mix(col, [240, 226, 204], .7), p, .7, fog), [...at(side * 3.5, 2.06, a), ...at(side * 3.5, 2.06, b), ...at(side * 2.62, 1.82, b), ...at(side * 2.62, 1.82, a)]); poly(c, toned(k % 2 ? col : mix(col, [240, 226, 204], .7), p, .42, fog), [...at(side * 2.62, 1.82, a), ...at(side * 2.62, 1.82, b), ...at(side * 2.62, 1.68, (a + b) / 2)]); }
          const [sx, sy] = at(side * 2.55, 3.55, z0 + .5), s = f / (z0 + .5) * .34, name = SIGNS[(bi * 3) % SIGNS.length];
          line(c, [26, 18, 20], 1, sx, sy - s * .5, at(side * 3.5, 3.7, z0 + .5)[0], at(side * 3.5, 3.7, z0 + .5)[1] - s * .3);
          box(c, sx - s * .62, sy - s * .5, s * 1.24, s * 2.5, toned([196, 154, 90], p, .8, fog)); box(c, sx - s * .5, sy - s * .38, s, s * 2.26, mix(toned(col, p, .7, fog), col, p.night * .75));
          if (s > 7) { c.font = `700 ${round(s * .82)}px serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = css(mix([236, 214, 170], [255, 244, 206], p.night)); [...name].forEach((ch, n) => c.fillText(ch, round(sx), round(sy + s * (.2 + n * 1.02)))); }
          glow(c, sx, sy + s * .8, s * 2.6, col.map((v) => min(255, v + 70)), .3 * p.night);
          const q = rng(700 + bi);
          for (let k = 0; k < 4; k++) { const z = z0 + .2 + k * .55, [ax, ay] = at(side * (3.05 + q() * .2), 0, z), u = f / z; if (q() > .45) { box(c, ax - u * .2, ay - u * .42, u * .4, u * .42, toned([140, 100, 62], p, .6, fog)); box(c, ax - u * .2, ay - u * .42, u * .4, u * .06, toned([190, 150, 96], p, .9, fog)); for (let m = 0; m < 9; m++) box(c, ax - u * .17 + q() * u * .34, ay - u * .48 + q() * u * .08, u * .07, u * .06, toned([[226, 96, 44], [240, 190, 60], [120, 170, 70], [196, 50, 60]][(k + bi) & 3], p, .9, fog)); } else { box(c, ax - u * .1, ay - u * .22, u * .2, u * .22, toned([150, 84, 56], p, .7, fog)); foliage(c, ax, ay - u * .42, u * .22, u * .24, [58, 110, 62], p, 800 + bi * 7 + k, fog); } }
        }
      }
      for (let i = 0; i < 60; i++) { const Z = 2.4 + hash(i, 31) * 14, [ax, ay] = at((hash(i, 32) - .5) * 6.4, 0, Z), u = f / Z; box(c, ax, ay, u * .09, max(1, u * .025), toned(hash(i, 33) > .6 ? [214, 180, 90] : hash(i, 33) > .3 ? [190, 70, 60] : [90, 130, 70], p, .7)); }   // лепестки и обрывки
      for (const [sd, z, goods] of [[-1, 4.1, 0], [1, 4.9, 1]]) {                              // тележки с едой на переднем плане
        const [ax, ay] = at(sd * 1.95, 0, z), u = f / z, wood = [132, 82, 48];
        c.fillStyle = "rgba(0,0,0,.34)"; c.beginPath(); c.ellipse(ax, ay, u * .85, u * .1, 0, 0, TAU); c.fill();
        walker(c, ax + sd * u * .25, ay - u * .2, u * 1.55, goods ? [70, 110, 120] : [164, 90, 70], p, 0);
        box(c, ax - u * .66, ay - u * .86, u * 1.32, u * .56, toned(wood, p, .62)); box(c, ax - u * .66, ay - u * .86, u * 1.32, u * .07, toned([196, 152, 96], p, .95));
        for (let k = 0; k < 8; k++) box(c, ax - u * .62 + k * u * .165, ay - u * .77, max(1, u * .016), u * .44, toned([80, 46, 28], p, .6));
        box(c, ax - u * .4, ay - u * .7, u * .8, u * .24, toned([150, 34, 34], p, .85)); c.font = `700 ${round(u * .19)}px serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = css(mix([232, 208, 160], [255, 240, 200], p.night)); c.fillText(goods ? "水果" : "包子", round(ax), round(ay - u * .575));
        for (const wx of [-.48, .48]) { c.strokeStyle = css(toned([58, 40, 30], p, .8)); c.lineWidth = max(2, u * .05); c.beginPath(); c.arc(ax + wx * u, ay - u * .2, u * .2, 0, TAU); c.stroke(); for (let k = 0; k < 6; k++) line(c, toned([120, 90, 60], p, .8), 1, ax + wx * u, ay - u * .2, ax + wx * u + cos(k * TAU / 6) * u * .19, ay - u * .2 + sin(k * TAU / 6) * u * .19); }
        if (goods) for (let row = 0; row < 3; row++) for (let k = 0; k < 11 - row * 2; k++) { const fx = ax - u * .55 + (k + row) * u * .11, fy = ay - u * .9 - row * u * .075, col = [[232, 120, 40], [232, 196, 60], [180, 50, 56], [110, 160, 70]][floor(k / 3) % 4]; c.beginPath(); c.arc(fx, fy, u * .056, 0, TAU); c.fillStyle = css(toned(col, p, .75)); c.fill(); box(c, fx - u * .03, fy - u * .03, max(1, u * .02), max(1, u * .02), toned([255, 240, 210], p, 1)); }
        else for (const [bx, n] of [[-.36, 3], [.06, 4], [.46, 2]]) for (let k = 0; k < n; k++) { const by = ay - u * .9 - k * u * .1; box(c, ax + bx * u - u * .19, by - u * .06, u * .38, u * .09, toned([206, 164, 98], p, .85)); box(c, ax + bx * u - u * .19, by - u * .02, u * .38, max(1, u * .018), toned([120, 84, 46], p, .7)); }
        for (const px of [-.62, .62]) line(c, toned([70, 48, 34], p, .7), max(1, u * .035), ax + px * u, ay - u * .86, ax + px * u, ay - u * 1.86);
        for (let k = 0; k < 8; k++) { const a = ax - u * .82 + k * u * .205; poly(c, toned(k % 2 ? [236, 222, 196] : goods ? [50, 104, 108] : [172, 46, 40], p, .8), [a, ay - u * 1.82, a + u * .205, ay - u * 1.82, ax - u * .5 + (k + 1) * u * .125, ay - u * 2.1, ax - u * .5 + k * u * .125, ay - u * 2.1]); c.beginPath(); c.arc(a + u * .102, ay - u * 1.82, u * .102, 0, Math.PI); c.fillStyle = css(toned(k % 2 ? [236, 222, 196] : goods ? [50, 104, 108] : [172, 46, 40], p, .55)); c.fill(); }
        box(c, ax - u * .03, ay - u * 1.72, u * .06, u * .08, p.night > .3 ? [255, 236, 170] : toned([200, 200, 190], p, .9)); c.save(); c.globalCompositeOperation = "lighter"; glow(c, ax, ay - u * 1.25, u * 1.25, [120, 76, 34], .75 * p.night); c.restore(); glow(c, ax, ay - u * 1.55, u * 1.3, [255, 190, 100], .4 * p.night); glow(c, ax, ay, u * 1.4, [255, 150, 60], .2 * p.night);
      }
      for (let i = 0; i < 5; i++) { const z = 7.5 + i * 4.6, sd = i % 2 ? 1 : -1, [ax, ay] = at(sd * 2.25, 0, z), u = f / z;      // столы с посетителями
        walker(c, ax - u * .42, ay - u * .05, u * 1.25, [88, 104, 140], p, 0); walker(c, ax + u * .42, ay - u * .05, u * 1.2, [146, 74, 70], p, 0);
        box(c, ax - u * .45, ay - u * .74, u * .9, u * .07, toned([150, 100, 62], p, .85)); box(c, ax - u * .03, ay - u * .7, u * .06, u * .7, toned([80, 52, 34], p, .6));
        for (let k = -1; k <= 1; k++) box(c, ax + k * u * .22 - u * .06, ay - u * .82, u * .12, u * .07, toned([232, 226, 210], p, .95));
        glow(c, ax, ay - u * .8, u * .9, [255, 180, 90], .3 * p.night); }
    },
    move(c, w, H, p, hz, t) {
      const { f, at } = this.proj(w, H, hz);
      for (let i = 6; i >= 0; i--) {                              // гирлянды фонарей поперёк улицы
        const z = 4.6 + i * 3.3, u = f / z;
        c.strokeStyle = "rgba(24,14,16,.75)"; c.lineWidth = 1; c.beginPath();
        for (let k = 0; k <= 16; k++) { const [x, y] = at(-3.5 + k / 16 * 7, 4.35 - sin(k / 16 * Math.PI) * .55, z); c[k ? "lineTo" : "moveTo"](x, y); } c.stroke();
        for (let k = 1; k < 6; k++) {
          const X = -3.5 + k / 6 * 7, [x, y] = at(X + sin(t * 1.1 + i + k) * .04, 4.2 - sin(k / 6 * Math.PI) * .55, z), rr = u * .14;
          glow(c, x, y + rr * .4, rr * 4.5, [255, 110, 50], .5 * p.night);
          const g = c.createRadialGradient(x - rr * .25, y - rr * .2, 0, x, y, rr * 1.15); g.addColorStop(0, p.night > .4 ? "#ffe9ae" : "#e8604a"); g.addColorStop(.5, p.night > .4 ? "#f4552a" : "#b52a20"); g.addColorStop(1, "#6a0f14");
          c.beginPath(); c.ellipse(x, y, rr, rr * .8, 0, 0, TAU); c.fillStyle = g; c.fill();
          if (rr > 3) { c.strokeStyle = "rgba(60,0,8,.4)"; c.beginPath(); c.ellipse(x, y, rr * .5, rr * .8, 0, 0, TAU); c.stroke(); }
          box(c, x - rr * .45, y - rr, rr * .9, rr * .24, [170, 130, 60]); box(c, x - rr * .45, y + rr * .75, rr * .9, rr * .24, [170, 130, 60]); box(c, x, y + rr, max(1, rr * .16), rr * .8, [224, 170, 70]);
        }
      }
      { const [ax, ay] = at(-1.95, 1.45, 4.1), u = f / 4.1;                                     // пар над корзинами
        for (let k = 0; k < 14; k++) { const a = (t * .3 + k / 14) % 1; glow(c, ax + (hash(k, 4) - .5) * u * .7 + sin(a * 6 + k) * 5, ay - a * u * .8, 4 + a * 15, [236, 240, 248], .2 * (1 - a)); } }
      const q = rng(91), list = [];
      for (let i = 0; i < 16; i++) { const dir = i % 2 ? 1 : -1, start = q(), sp = .35 + q() * .35, lane = -1.7 + q() * 3.4, coat = [[168, 70, 60], [60, 100, 150], [190, 150, 70], [70, 120, 96], [110, 80, 140], [180, 176, 168], [56, 60, 74]][i % 7], size = 1.45 + q() * .35;
        list.push({ z: 6 + ((start * 26 + dir * sp * t) % 26 + 26) % 26, lane, coat, size, i }); }
      list.sort((a, b) => b.z - a.z);
      for (const m of list) { const [x, y] = at(m.lane, 0, m.z); walker(c, x, y, f / m.z * m.size, m.coat, p, sin(t * 5 + m.i)); }
      for (let i = 0; i < 3; i++) { const [x, y] = at(i % 2 ? 2.8 : -2.8, 1.15, 6 + i * 5.5); for (let k = 0; k < 7; k++) { const a = (t * .22 + k / 7 + i * .37) % 1; glow(c, x + sin(a * 7 + i) * 5, y - a * 42, 4 + a * 12, [232, 236, 245], .17 * (1 - a)); } }
      if (p.night > .5) for (let i = 0; i < 46; i++) { const a = (t * .03 + i * .071) % 1, x = (i * 61 % 101) / 101 * w + sin(t + i) * 5; box(c, x, H * (.72 - a * .45), 1, 1, [255, 186, 90], (1 - a) * p.night); }
    },
  };

  // ------------------------------------------------------------------ Огни залива
  const city = {
    hz: .6, focus: .56,
    still(c, w, H, p, hz) {
      sky(c, w, hz, p);
      ridge(c, w, hz, towers(71, 4, w, hz, H * .17), p, { leafCol: [70, 110, 80], rockCol: [160, 150, 140], rock: .3, leaf: .25, far: .7, mist: .3 });
      ridge(c, w, hz, towers(23, 5, w, hz, H * .1), p, { leafCol: [62, 100, 66], rockCol: [160, 150, 140], rock: .4, leaf: .6, far: .45, mist: .4 });
      const side = p.sx < w / 2 ? -1 : 1;
      const block = (x, bw, bh, far, seed) => {
        const r = rng(seed), y = round(hz - bh), kind = floor(r() * 4), stepX = kind === 0 ? 3 : 4, stepY = kind === 2 ? 6 : 4;
        const glass = [[92, 126, 158], [140, 136, 140], [78, 118, 122], [160, 140, 124], [88, 96, 130]][floor(r() * 5)];
        const tiers = r() > .5 ? [[0, 1]] : [[0, .72], [.14, 1]];
        for (const [inset, hk] of tiers) {
          const tx = round(x + bw * inset), tw = round(bw * (1 - inset * 2)), ty = round(hz - bh * hk);
          raster(c, tx, ty, tx + tw, hz, (px, py, o) => {
            const u = (px - tx) / tw, lx = (px - tx) % stepX, ly = (py - ty) % stepY;
            const face = (side < 0 ? u < .34 : u > .66) ? .98 : .55;
            const refl = smooth(.45, .72, fbm((px + py * .5) * .035 + seed, py * .02, 3));
            let col = toned(glass, p, face, far);
            col = mix(col, mix(p.hor, p.mid, (hz - py) / bh), (.18 + .5 * refl) * (.35 + .65 * p.day) * (1 - far * .5));
            const mullion = lx === 0 || ly === 0;
            if (mullion) col = mul(col, kind === 2 && ly === 0 ? .62 : .78);
            else if (p.night > .15) {
              const id = hash(floor((px - tx) / stepX) + seed * 31, floor((py - ty) / stepY)), floorOn = hash(floor((py - ty) / stepY), seed) > .25;
              if (id < (floorOn ? .42 : .1) * p.night) col = mix(id < .06 ? [172, 214, 255] : id < .2 ? [255, 232, 180] : [255, 196, 108], mix(p.hor, p.mid, .4), far * .55);
            }
            if (py - ty < 2) col = toned([210, 210, 220], p, .9, far);
            return put(o, col);
          });
        }
        const tx = x + bw / 2;
        if (kind === 1) { box(c, x + bw * .2, y - 4, bw * .6, 4, toned(glass, p, .6, far)); line(c, toned([200, 200, 210], p, .8, far), 1, tx, y - 4, tx, y - 4 - bh * .18); box(c, tx - 1, y - 5 - bh * .18, 2, 2, [255, 80, 80], p.night); }
        if (kind === 3) poly(c, toned(glass, p, .9, far), [x, y, tx, y - bw * .5, x + bw, y]);
        if (kind === 0) for (let i = 0; i < 3; i++) box(c, x + bw * (.1 + r() * .7), y - 3, bw * .14, 3, toned([120, 120, 130], p, .7, far));
      };
      const r = rng(5);
      for (let i = 0; i < 26; i++) block(i * w / 25 - 6 + r() * 8, 11 + r() * 13, H * (.04 + r() * .11), .55, 100 + i);
      for (let i = 0; i < 15; i++) block(i * w / 14 - 10 + r() * 10, 16 + r() * 18, H * (.05 + r() * (i > 3 && i < 9 ? .25 : .15)), .26, 200 + i);
      for (let i = 0; i < 9; i++) block(i * w / 8 - 14 + r() * 14, 20 + r() * 18, H * (.025 + r() * .07), .06, 300 + i);
      const tx = w * .2, th = H * .34;                                                        // телебашня
      poly(c, toned([190, 196, 210], p, .75, .1), [tx - 7, hz, tx - 2, hz - th, tx + 2, hz - th, tx + 7, hz]); line(c, toned([240, 240, 250], p, 1), 1, tx - 1, hz - th, tx - 4, hz);
      for (const [k, s] of [[.62, 13], [.92, 8]]) { const y = hz - th * k; c.beginPath(); c.ellipse(tx, y, s, s * .55, 0, 0, TAU); c.fillStyle = css(toned([140, 170, 200], p, .8)); c.fill(); for (let i = -s + 2; i < s - 1; i += 3) box(c, tx + i, y - 1, 2, 2, p.night > .3 ? [255, 214, 130] : toned([60, 90, 130], p, .8)); box(c, tx - s, y + s * .3, s * 2, 1, [255, 90, 140], .4 + .6 * p.night); }
      line(c, toned([220, 220, 230], p, .9), 1, tx, hz - th, tx, hz - th - H * .06);
      for (let i = 0; i < 80; i++) foliage(c, i * w / 79 + r() * 6, hz - 3 - r() * 3, 4 + r() * 5, 3 + r() * 4, r() > .9 ? [190, 90, 110] : [56, 104, 64], p, 1000 + i, .04);
      box(c, 0, hz - 2, w, 6, toned([150, 140, 130], p, .6)); box(c, 0, hz - 2, w, 1, toned([210, 200, 184], p, .9));
      for (let x = 3; x < w; x += 9) { box(c, x, hz - 6, 1, 5, toned([60, 60, 70], p, .6)); if (x % 27 < 9 && p.night > .3) { glow(c, x, hz - 6, 9, [255, 214, 130], .7 * p.night); box(c, x - 1, hz - 7, 3, 2, [255, 238, 180]); } }
    },
    move(c, w, H, p, hz, t) {
      const cx = w * .8, cy = hz - H * .09, R = w * .12;                                       // колесо обозрения
      const steel = toned([232, 236, 244], p, .95);
      line(c, toned([150, 156, 170], p, .7), 3, cx - R * .5, hz, cx, cy); line(c, toned([150, 156, 170], p, .7), 3, cx + R * .5, hz, cx, cy);
      for (const k of [1, .88]) { c.strokeStyle = css(steel, .9); c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, R * k, 0, TAU); c.stroke(); }
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + t * .09, x = cx + cos(a) * R, y = cy + sin(a) * R; line(c, steel, 1, cx, cy, x, y, .4); line(c, steel, 1, cx + cos(a) * R * .88, cy + sin(a) * R * .88, cx + cos(a + .26) * R, cy + sin(a + .26) * R, .5);
        const col = [[232, 86, 110], [240, 196, 80], [72, 196, 170], [110, 158, 240]][i % 4]; if (i % 2 === 0) { box(c, x - 3, y, 6, 5, toned(col, p, .85)); box(c, x - 2, y + 1, 4, 2, p.night > .3 ? [255, 236, 170] : toned([60, 90, 130], p, .8)); } if (p.night > .3) { glow(c, x, y, 6, col, .7 * p.night); box(c, x, y, 1, 1, col); } }
      box(c, cx - 3, cy - 3, 6, 6, [255, 226, 150]);
      reflect(c, p, round(hz + 4), t, { deep: [30, 72, 110], depth: H * .25, squash: 1.1, seed: 8, src: this.src });
      const yB = hz + H * .032, deck = toned([120, 112, 124], p, .7);                          // вантовый мост и поезд
      for (let x = w * .02; x < w; x += w * .12) { box(c, x, yB + 3, 4, H * .02, toned([104, 98, 108], p, .6)); }
      box(c, 0, yB, w, 4, deck); box(c, 0, yB, w, 1, toned([200, 192, 200], p, .95));
      for (const bx of [w * .37, w * .68]) { box(c, bx - 2, yB - H * .085, 3, H * .1, toned([220, 214, 220], p, .85)); for (let i = 1; i <= 9; i++) for (const s of [-1, 1]) line(c, toned([230, 232, 242], p, .9), 1, bx, yB - H * .083 + i * H * .0035, bx + s * i * w * .017, yB, .55); box(c, bx - 1, yB - H * .09, 1, 2, [255, 70, 70]); }
      if (p.night > .3) for (let x = 2; x < w; x += 8) box(c, x, yB - 1, 1, 1, [255, 232, 170], p.night);
      const tx = ((t * .05) % 1.8 - .45) * w;
      for (let j = 0; j < 6; j++) { const x = tx + j * 25; poly(c, toned([232, 236, 244], p, .9), [x, yB, x, yB - 8, x + (j === 5 ? 17 : 24), yB - 8, x + 24, yB - 3, x + 24, yB]); box(c, x, yB - 3, 24, 1, [200, 60, 72]); for (let k = 0; k < 6; k++) box(c, x + 2 + k * 3.6, yB - 7, 2.4, 2.4, p.night > .4 ? [255, 228, 150] : toned([54, 84, 120], p, .9)); }
      const boat = (bx, by, s, hull) => { poly(c, toned(hull, p, .7), [bx - s, by, bx + s * 1.1, by, bx + s * .8, by + s * .2, bx - s * .85, by + s * .2]); box(c, bx - s * .6, by - s * .2, s * 1.1, s * .2, toned([238, 232, 222], p, .9)); box(c, bx - s * .35, by - s * .34, s * .6, s * .14, toned([238, 232, 222], p, 1)); for (let k = 0; k < 9; k++) box(c, bx - s * .55 + k * s * .12, by - s * .14, 2, 2, p.night > .4 ? [255, 214, 120] : toned([54, 90, 120], p, .9)); for (let k = 1; k < 16; k++) box(c, bx - s - k * 3, by + s * .2 + (k % 3), 2 + k % 4, 1, [235, 245, 255], .42 * (1 - k / 16)); };
      boat(((t * .016 + .5) % 1.4 - .2) * w, H * .7 + sin(t) , 24, [168, 46, 52]);
      const sx = ((-t * .007 + .25) % 1.3 + 1.3) % 1.3 * w - w * .1, sy = H * .76;               // джонка с красными парусами
      poly(c, toned([96, 60, 44], p, .7), [sx - 20, sy, sx + 24, sy - 3, sx + 14, sy + 6, sx - 14, sy + 6]);
      for (const [mx, mh, mw] of [[-7, 36, 17], [10, 27, 13]]) { line(c, toned([70, 46, 34], p, .7), 1, sx + mx, sy, sx + mx, sy - mh - 3); poly(c, toned([190, 64, 44], p, .8), [sx + mx, sy - mh, sx + mx + mw * .9, sy - mh * .72, sx + mx + mw, sy - 6, sx + mx, sy - 4]); for (let k = 1; k < 5; k++) line(c, toned([120, 34, 28], p, .7), 1, sx + mx, sy - mh + k * mh * .19, sx + mx + mw * (.9 + k * .025), sy - mh * .72 + k * mh * .14); }
      const pr = H * .875;                                                                      // набережная с пальмами
      box(c, 0, pr, w, H - pr, toned([112, 92, 86], p, .42));
      for (let y = pr + 3; y < H; y += 6 + (y - pr) * .12) box(c, 0, y, w, 1, toned([60, 48, 48], p, .5), .7);
      for (let i = 0; i < 340; i++) box(c, hash(i, 1) * w, pr + hash(i, 2) * (H - pr), 3 + hash(i, 3) * 4, 1, toned(hash(i, 4) > .5 ? [180, 156, 140] : [70, 56, 56], p, .55), .5);
      for (let x = 0; x < w; x += 11) box(c, x, pr - 15, 2, 15, toned([70, 72, 84], p, .7)); box(c, 0, pr - 17, w, 2, toned([170, 150, 120], p, .9)); box(c, 0, pr - 9, w, 1, toned([90, 92, 104], p, .7));
      for (const x of [w * .3, w * .55, w * .74]) { box(c, x - 1, pr - 46, 2, 46, toned([44, 44, 56], p, .7)); box(c, x - 4, pr - 50, 8, 2, toned([44, 44, 56], p, .7)); box(c, x - 3, pr - 48, 6, 4, p.night > .3 ? [255, 232, 160] : toned([170, 190, 206], p, .9)); glow(c, x, pr - 45, 42, [255, 214, 130], .55 * p.night); }
      for (let i = 0; i < 6; i++) { const k = ((t * (i % 2 ? .012 : -.01) + i * .19) % 1.2 + 1.2) % 1.2 - .1; walker(c, k * w, pr + 14 + (i % 3) * 11, 27 + (i % 3) * 3, [[168, 70, 60], [60, 100, 150], [190, 150, 70], [70, 120, 96]][i % 4], p, sin(t * 5 + i)); }
      for (const [x, lean, hh] of [[w * .06, 16, .2], [w * .13, 8, .13], [w * .95, -18, .22]]) {
        const top = pr - H * hh; c.strokeStyle = css(toned([120, 94, 70], p, .6)); c.lineWidth = 5; c.beginPath(); c.moveTo(x, H); c.quadraticCurveTo(x, (H + top) / 2, x + lean, top); c.stroke();
        for (let y = top + 8; y < H; y += 7) box(c, x + lean * pow((H - y) / (H - top), 2) - 3, y, 6, 1, toned([70, 52, 40], p, .5));
        for (let j = 0; j < 9; j++) { const a = -Math.PI + j / 8 * Math.PI + sin(t * .8 + j) * .03, L = 34 + hash(j, x | 0) * 14, ex = x + lean + cos(a) * L, ey = top + sin(a) * L * .55 + L * .28;
          const mx = x + lean + cos(a) * L * .6, my = top + sin(a) * L * .7 - 5; c.strokeStyle = css(toned([90, 130, 60], p, .8)); c.lineWidth = 1; c.beginPath(); c.moveTo(x + lean, top); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
          for (let k = 2; k < 14; k++) { const q = k / 14, px = (1 - q) * (1 - q) * (x + lean) + 2 * q * (1 - q) * mx + q * q * ex, py = (1 - q) * (1 - q) * top + 2 * q * (1 - q) * my + q * q * ey; line(c, toned([64, 118, 62], p, .5 + hash(j, k) * .6), 1, px, py, px + cos(a) * 4, py + 9 - q * 3); } } }
      const ax = ((t * .02 + .2) % 1.7 - .35) * w, ay = H * .1;                                    // самолёт со следом
      for (let i = 1; i < 60; i++) box(c, ax - 5 - i * 2.5, ay + 1, 2, 1, p.lit, .5 * (1 - i / 60));
      box(c, ax - 5, ay, 11, 2, [228, 234, 246]); poly(c, [190, 200, 220], [ax, ay, ax - 4, ay - 4, ax - 2, ay]); poly(c, [190, 200, 220], [ax, ay + 2, ax - 4, ay + 6, ax - 2, ay + 2]); if (floor(t * 2) % 2) box(c, ax + 5, ay, 2, 2, [255, 70, 70]);
      if (p.night > .6) for (let n = 0; n < 2; n++) { const tt = t * .26 + n * .5, k = tt % 1, i = floor(tt) * 2 + n, q = rng(i * 7 + 3), x = w * (.25 + q() * .55), y = H * (.13 + q() * .15), col = [[255, 110, 150], [255, 210, 90], [110, 230, 255], [190, 130, 255]][i % 4];
        for (let j = 0; j < 90; j++) { const a = q() * TAU, sp = .35 + q() * .65, d = pow(k, .45) * w * .17 * sp; for (let m = 0; m < 3; m++) box(c, x + cos(a) * d * (1 - m * .07), y + sin(a) * d * (1 - m * .07) + k * k * 26, 1, 1, m ? col : mix(col, [255, 255, 255], .5), (1 - k) * (1 - m * .28)); } glow(c, x, y, w * .26, col, .32 * (1 - k) * (1 - k)); }
    },
  };

  // ------------------------------------------------------------------ Дворец дракона
  const reef = {
    hz: .8, focus: .72,
    still(c, w, H, p) {
      const d = p.day, top = mix([14, 44, 92], [72, 188, 204], d), midc = mix([6, 20, 52], [16, 98, 148], d), deep = mix([2, 6, 22], [4, 36, 74], d);
      this.water = { top, midc, deep };
      raster(c, 0, 0, w, H, (x, y, o) => {
        const v = y / H; let col = v < .45 ? mix(top, midc, v / .45) : mix(midc, deep, (v - .45) / .55);
        col = mix(col, p.hor, .22 * max(0, 1 - v * 4));
        col = mix(col, mix([150, 232, 226], p.sun, .25), smooth(.55, .8, fbm(x * .045 + fbm(x * .03, y * .1, 3) * 2, y * .16, 4)) * max(0, 1 - v * 6) * (.25 + .55 * d));
        return put(o, mul(col, .96 + .08 * noise(x * .5, y * .5)));
      });
      const layer = (seed, base, amp, fog, detail) => {                                        // дальние скалы в толще воды
        const tops = []; for (let x = 0; x < w; x++) tops[x] = base - amp * pow(fbm(x * .013 + seed, seed, 4), 1.6) * 2.1 - noise(x * .11, seed) * 7 * detail;
        raster(c, 0, base - amp * 2.2, w, H, (x, y, o) => {
          if (y < tops[x]) return false;
          const n = fbm(x * .06 + seed, y * .06, 4), k = clamp(.5 + (n - .5) * 1.8 + (y - tops[x] < 3 ? .35 : 0) + (tops[min(w - 1, x + 3)] - tops[max(0, x - 3)]) * .03);
          return put(o, mix(mix(mul(deep, .5), mix([86, 116, 108], midc, .35), k), mix(midc, deep, clamp((y - base + amp) / amp * .5)), fog));
        });
      };
      layer(3, H * .62, H * .13, .74, .5); layer(11, H * .72, H * .11, .52, 1);
      const amb = (col, k, fog = 0) => mix(mul([col[0] * (.36 + .64 * d), col[1] * (.5 + .5 * d), col[2] * (.62 + .38 * d)], k), midc, fog);
      this.amb = amb;
      // затонувшие ворота из камня
      const stone = (x, y, sw, sh, k = 1) => raster(c, x, y, x + sw, y + sh, (px, py, o) => {
        const n = fbm(px * .12, py * .12, 4), moss = smooth(.56, .7, fbm(px * .05 + 4, py * .08, 4)), seam = (py - y) % 9 < 1 || ((px - x + floor((py - y) / 9) * 7) % 16) < 1;
        let col = amb(mix([136, 150, 140], [70, 128, 74], moss), (seam ? .45 : .72) + (n - .5) * .9 + (px - x < 2 ? .25 : 0) - (x + sw - px < 3 ? .2 : 0), .34);
        return put(o, col);
      });
      const gx = w * .3, gw = w * .42, gy = H * .605;
      for (const x of [gx, gx + gw - 17]) { stone(x, gy, 17, H * .24); stone(x - 4, gy + H * .225, 25, H * .018); stone(x - 3, gy - 5, 23, 6); }
      stone(gx - 14, gy - 18, gw + 28, 9); stone(gx - 6, gy + 14, gw + 12, 7);
      const roofTiles = (cx, y, rw, rh) => { poly(c, amb([58, 92, 92], .75, .3), [cx - rw * .62, y, cx - rw * .5, y - rh * .35, cx - rw * .34, y - rh, cx + rw * .34, y - rh, cx + rw * .5, y - rh * .35, cx + rw * .62, y]); for (let j = 1; j < rh; j += 3) { const half = rw * (.34 + .28 * pow(1 - j / rh, 1.6)); for (let x = cx - half; x < cx + half; x += 4) box(c, x + (j % 2) * 2, y - j, 2, 2, amb([96, 150, 134], .5 + hash(x | 0, j) * .6, .3)); } box(c, cx - rw * .32, y - rh - 2, rw * .64, 2, amb([190, 160, 96], .8, .3)); };
      roofTiles(w * .51, gy - 18, gw * 1.02, 24);
      box(c, w * .51 - 24, gy - 4, 48, 17, amb([44, 40, 48], .8, .2)); box(c, w * .51 - 22, gy - 2, 44, 13, amb([92, 48, 44], .9, .2));
      c.font = "700 12px serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = css(amb([226, 190, 110], 1, .12)); c.fillText("龙宫", round(w * .51), round(gy + 5));
      layer(29, H * .9, H * .05, .2, 1.6);
      // песок с рябью и солнечной сеткой
      raster(c, 0, H * .84, w, H, (x, y, o) => {
        const edge = H * .865 + (fbm(x * .02, 2, 3) - .5) * 26; if (y < edge) return false;
        const ripple = sin(y * .9 + fbm(x * .03, y * .06, 3) * 14), a = fbm(x * .075 + fbm(x * .05, y * .09, 3), y * .13, 3), caust = pow(1 - abs(a - .5) * 2, 7);
        const col = amb([196, 176, 132], .66 + ripple * .1 + (noise(x * .8, y * .8) - .5) * .34, .22 * (1 - (y - edge) / (H - edge)));
        return put(o, mix(col, [190, 255, 236], caust * d * .42));
      });
      const r = rng(19);
      const boulder = (cx, cy, rx, ry, col, grooves, seed) => raster(c, cx - rx - 4, cy - ry - 4, cx + rx + 4, cy + ry, (x, y, o) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, e = nx * nx + ny * ny, rough = (noise(x * .18 + seed, y * .18) - .5) * .5;
        if (e + rough > 1 || y > cy + ry * .5) return false;
        const lz = Math.sqrt(max(0, 1 - e));
        let k = .28 + .55 * lz - ny * .4 + (p.sx < w / 2 ? -nx : nx) * .15;
        if (grooves) { const g = abs(fbm(x * .11 + seed, y * .11, 3) - .5); k *= g < .045 ? .55 : 1.08; } else k += (fbm(x * .16, y * .16 + seed, 4) - .5) * .9;
        return put(o, amb(col, k));
      });
      for (const [x, y, rx, ry] of [[.04, .93, 46, 40], [.96, .9, 52, 58], [.64, .95, 30, 22], [.24, .97, 34, 24]]) boulder(w * x, H * y, rx, ry, [112, 104, 108], false, x * 90);
      boulder(w * .1, H * .9, 30, 25, [196, 160, 96], true, 3); boulder(w * .73, H * .945, 26, 20, [206, 108, 128], true, 8); boulder(w * .4, H * .975, 22, 17, [120, 178, 128], true, 15);
      const coral = (x, y, a, len, wd, col, depth) => {                                          // ветвистые кораллы
        const nx = x + cos(a) * len, ny = y + sin(a) * len;
        line(c, amb(col, .55), wd + 1, x, y, nx, ny); line(c, amb(col, .95), max(1, wd * .5), x - .6, y, nx - .6, ny);
        for (let i = 0; i < 3; i++) box(c, x + (nx - x) * r() + (r() - .5) * wd * 2, y + (ny - y) * r(), 1, 1, amb(col, 1.3));
        if (depth > 0) for (let i = 0; i < (r() > .7 ? 3 : 2); i++) coral(nx, ny, a + (r() - .5) * 1.5, len * (.7 + r() * .15), max(1, wd * .72), col, depth - 1); else box(c, nx - 1, ny - 1, 2, 2, amb([255, 236, 220], 1));
      };
      for (const [x, y, col, len] of [[.11, .86, [224, 88, 100], 17], [.91, .83, [232, 138, 72], 20], [.82, .9, [170, 100, 196], 13], [.02, .9, [230, 170, 90], 12], [.57, .93, [210, 80, 120], 9]]) for (let i = 0; i < 3; i++) coral(w * x + i * 6 - 6, H * y + i * 3, -Math.PI / 2 + (i - 1) * .45, len, 4, col, 4);
      for (const [x, y, s] of [[.19, .875, 30], [.83, .965, 24]]) { const cx = w * x, cy = H * y; for (let i = 0; i < 90; i++) { const a = -Math.PI + r() * Math.PI, l = s * (.55 + r() * .45); line(c, amb([186, 90, 180], .4 + r() * .7), 1, cx, cy, cx + cos(a) * l, cy + sin(a) * l); if (r() > .5) line(c, amb([206, 120, 200], .9), 1, cx + cos(a) * l * .7, cy + sin(a) * l * .7, cx + cos(a + .25) * l * .95, cy + sin(a + .25) * l * .95); } }
      for (let i = 0; i < 9; i++) { const x = r() * w, y = H * (.9 + r() * .08), rr = 4 + r() * 4; for (let k = 0; k < 9; k++) { const a = -Math.PI + k / 8 * Math.PI; line(c, amb(k % 2 ? [236, 208, 180] : [200, 150, 130], .9), 1.4, x, y, x + cos(a) * rr, y + sin(a) * rr); } }
      for (let i = 0; i < 260; i++) box(c, r() * w, H * (.89 + r() * .11), 1 + r() * 2, 1, amb(r() > .5 ? [240, 226, 196] : [110, 90, 90], .8));
    },
    move(c, w, H, p, hz, t) {
      const amb = this.amb, d = p.day, r = rng(71);
      c.save(); c.globalCompositeOperation = "lighter";                                        // лучи
      for (let i = 0; i < 11; i++) { const x = w * (i / 9) + sin(t * .23 + i * 2.1) * 22, wd = 6 + hash(i, 5) * 20, a = (.016 + .03 * hash(i, 2)) * (.15 + .85 * d) * (p.weather ? .55 : 1) * (.7 + .3 * sin(t * .6 + i));
        const g = c.createLinearGradient(0, 0, 0, H * .85); g.addColorStop(0, `rgba(190,255,240,${a * 2})`); g.addColorStop(1, "rgba(190,255,240,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + wd, 0); c.lineTo(x - H * .16 + wd * 2.4, H * .85); c.lineTo(x - H * .16, H * .85); c.fill(); }
      c.restore();
      const fish = (x, y, s, back, belly, fin, dir, ph, fog) => {                                // рыба: тёмная спина, светлое брюхо
        c.save(); c.translate(x, y); c.scale(dir, 1); const tail = sin(t * 7 + ph) * s * .16, col = (v, k) => amb(v, k, fog);
        poly(c, col(fin, .8), [-s * .7, 0, -s * 1.15, -s * .34 + tail, -s * .98, tail * .5, -s * 1.15, s * .34 + tail]);
        poly(c, col(fin, .7), [-s * .3, -s * .28, s * .1, -s * .62, s * .34, -s * .25]); poly(c, col(fin, .6), [-s * .1, s * .28, -s * .02, s * .56, s * .24, s * .26]);
        const g = c.createLinearGradient(0, -s * .4, 0, s * .4); g.addColorStop(0, css(col(back, .7))); g.addColorStop(.5, css(col(back, 1.05))); g.addColorStop(1, css(col(belly, 1)));
        c.beginPath(); c.moveTo(s * .92, 0); c.quadraticCurveTo(s * .4, -s * .5, -s * .28, -s * .3); c.quadraticCurveTo(-s * .62, -s * .1, -s * .76, 0); c.quadraticCurveTo(-s * .62, s * .1, -s * .28, s * .3); c.quadraticCurveTo(s * .4, s * .5, s * .92, 0); c.fillStyle = g; c.fill();
        if (s > 8) { for (let k = 0; k < 3; k++) line(c, col(fin, .55), 1, s * (.2 - k * .26), -s * (.34 - k * .03), s * (.12 - k * .26), s * (.32 - k * .03), .7); box(c, s * .55, -s * .12, 2, 2, [240, 240, 232]); box(c, s * .55 + 1, -s * .12, 1, 2, [10, 14, 30]); line(c, col(back, .4), 1, s * .4, -s * .18, s * .34, s * .16); }
        c.restore();
      };
      const school = (seed, n, cx, cy, spreadX, spreadY, s, back, belly, sp, fog) => { const q = rng(seed), dir = sp > 0 ? 1 : -1, base = ((t * sp + q()) % 1.6 + 1.6) % 1.6 * w - w * .3;
        for (let i = 0; i < n; i++) fish(base + (q() - .5) * spreadX + sin(t * 1.3 + i) * 4, cy + (q() - .5) * spreadY + sin(t * 1.7 + i * .8) * 3, s * (.8 + q() * .4), back, belly, back, dir, i, fog); };
      school(4, 70, 0, H * .47, w * .42, H * .05, 4, [120, 170, 196], [220, 236, 240], .014, .35);
      school(9, 34, 0, H * .27, w * .3, H * .04, 5, [180, 150, 90], [244, 226, 160], -.011, .28);
      const tx = ((t * .008 + .28) % 1.5 - .25) * w, ty = H * .35 + sin(t * .45) * 9, s = 34, flap = sin(t * 1.4) * .34;   // черепаха
      const shell = [96, 118, 76], skin = [142, 152, 112];
      c.save(); c.translate(tx, ty); c.rotate(sin(t * .45 + 1) * .05);
      const flipper = (fx, fy, a, l, wd, dim) => { c.save(); c.translate(s * fx, s * fy); c.rotate(a); c.beginPath(); c.moveTo(0, -s * wd); c.quadraticCurveTo(s * l * .7, -s * wd * 1.6, s * l, s * .02); c.quadraticCurveTo(s * l * .5, s * wd * .5, 0, s * wd); c.fillStyle = css(amb(skin, .7 * dim, .12)); c.fill(); for (let k = 0; k < 16; k++) box(c, s * l * (.08 + hash(k, 3) * .8), -s * wd * hash(k, 5), 2, 1, amb([70, 80, 60], dim, .12)); c.restore(); };
      flipper(.22, -.12, -1.9 + flap * .7, .8, .12, .7); flipper(-.45, .05, 2.7 - flap * .3, .5, .11, .7);
      c.beginPath(); c.ellipse(s * .83, -s * .04, s * .22, s * .14, -.1, 0, TAU); c.fillStyle = css(amb(skin, .85, .12)); c.fill(); box(c, s * .9, -s * .1, 2, 2, [14, 18, 20]); line(c, amb([66, 76, 56], 1), 1, s * .86, s * .03, s * 1.03, -s * .01);
      c.beginPath(); c.ellipse(0, s * .07, s * .66, s * .24, 0, 0, TAU); c.fillStyle = css(amb([192, 178, 128], .8, .12)); c.fill();
      const g = c.createRadialGradient(-s * .1, -s * .3, 2, 0, 0, s * .85); g.addColorStop(0, css(amb(shell, 1.35, .12))); g.addColorStop(1, css(amb(shell, .55, .12))); c.beginPath(); c.ellipse(0, -s * .02, s * .68, s * .38, 0, Math.PI, TAU); c.ellipse(0, -s * .02, s * .68, s * .12, 0, 0, Math.PI); c.fillStyle = g; c.fill();
      c.strokeStyle = css(amb([52, 62, 40], 1, .12)); c.lineWidth = 1; for (const [hx, hy, hr] of [[-.3, -.16, .14], [0, -.24, .15], [.3, -.16, .14], [-.14, -.05, .11], [.16, -.05, .11]]) { c.beginPath(); for (let k = 0; k <= 6; k++) { const a = k / 6 * TAU; c[k ? "lineTo" : "moveTo"](s * hx + cos(a) * s * hr, s * hy + sin(a) * s * hr * .72); } c.stroke(); }
      flipper(.34, .06, .9 + flap, .92, .14, 1); flipper(-.45, .1, 2.2 + flap * .4, .46, .1, 1);
      c.restore();
      const mx = ((-t * .012 + 1.1) % 1.6 - .3) * w, my = H * .16 + sin(t * .6) * 8, fl = sin(t * 1.5) * 13;                 // скат вдали
      const mc = amb([46, 66, 104], 1, .4);
      c.beginPath(); c.moveTo(mx + 30, my); c.quadraticCurveTo(mx + 6, my - 9, mx - 2, my - 36 - fl); c.quadraticCurveTo(mx - 6, my - 8, mx - 24, my); c.quadraticCurveTo(mx - 6, my + 8, mx - 2, my + 30 + fl * .5); c.quadraticCurveTo(mx + 6, my + 9, mx + 30, my); c.fillStyle = css(mc, .9); c.fill(); line(c, mc, 1, mx - 22, my, mx - 58, my + 3); box(c, mx + 30, my - 6, 4, 2, mc); box(c, mx + 30, my + 4, 4, 2, mc);
      const kinds = [[[214, 112, 50], [240, 190, 130], [120, 50, 30]], [[52, 110, 196], [150, 200, 232], [220, 180, 70]], [[206, 176, 62], [240, 226, 160], [60, 60, 66]], [[140, 88, 168], [210, 172, 214], [90, 180, 184]]];
      for (let i = 0; i < 12; i++) { const dir = i % 2 ? 1 : -1, sp = .012 + r() * .022, k = ((r() + t * sp) % 1.3) - .15, x = dir > 0 ? k * w : w - k * w, y = H * (.56 + r() * .33) + sin(t * 1.1 + i) * 6, q = kinds[i % 4]; fish(x, y, 8 + r() * 8, q[0], q[1], q[2], dir, i, .06 + r() * .18); }
      for (let i = 0; i < 24; i++) {                                                              // водоросли
        const x = i < 13 ? r() * w * .26 : w * (.7 + r() * .3), hh = H * (.07 + r() * .2), col = amb(r() > .5 ? [58, 132, 76] : [110, 140, 62], .45 + r() * .6);
        let px = x, py = H; for (let k = 1; k <= 18; k++) { const nx = x + sin(t * .9 + i + k * .42) * k * .55, ny = H - hh * k / 18; line(c, col, max(1, 4 - k * .18), px, py, nx, ny); if (k % 2) line(c, col, 1.4, nx, ny, nx + (k % 4 === 1 ? 7 : -7), ny - 5 + sin(t + k) * 2); px = nx; py = ny; }
      }
      for (let i = 0; i < 2; i++) { const x = w * (.45 + i * .2) + sin(t * .4 + i * 3) * 34, y = H * (.93 + i * .025), col = amb([206, 92, 62], .9); box(c, x - 5, y, 10, 4, col); box(c, x - 3, y - 2, 6, 2, amb([232, 130, 90], 1)); box(c, x - 4, y - 4, 1, 4, col); box(c, x + 3, y - 4, 1, 4, col); for (const s2 of [-1, 1]) { for (let j = 0; j < 3; j++) line(c, col, 1, x + s2 * 4, y + 2, x + s2 * (8 + j), y + 5 + j + (floor(t * 4 + j) % 2)); box(c, x + s2 * 8 - 1, y - 3, 3, 3, col); } }
      for (let i = 0; i < 9; i++) { const x = r() * w, y = H - ((t * (.02 + r() * .025) + r()) % 1) * H; for (let j = 0; j < 4; j++) { const bx = x + sin(t * 2.4 + j + i) * 3 + j * 2, by = y + j * 9, br = 1 + (j % 3); c.strokeStyle = "rgba(208,244,255,.5)"; c.lineWidth = 1; c.beginPath(); c.arc(bx, by, br, 0, TAU); c.stroke(); box(c, bx - br * .5, by - br * .5, 1, 1, [255, 255, 255], .8); } }
      for (let i = 0; i < 200; i++) box(c, (hash(i, 8) * w + sin(t * .3 + i) * 7 + w) % w, (hash(i, 9) * H + t * (2 + hash(i, 3) * 3)) % H, 1, 1, [200, 232, 240], .1 + .3 * hash(i, 4));
      if (p.night > .4) {
        for (let i = 0; i < 110; i++) { const x = hash(i, 11) * w + sin(t * .4 + i) * 6, y = hash(i, 12) * H + cos(t * .5 + i) * 5, a = p.night * abs(sin(t * 1.2 + i)); if (i % 4 === 0) glow(c, x, y, 5, [90, 255, 220], a * .5); box(c, x, y, 1, 1, [150, 255, 228], a * .9); }
        for (let i = 0; i < 4; i++) { const x = w * (.16 + i * .23) + sin(t * .25 + i) * 16, y = H * (.18 + i % 2 * .22) + sin(t * .7 + i * 2) * 10, rr = 9 + i % 3 * 3, pul = 1 + sin(t * 1.9 + i) * .11;
          glow(c, x, y, rr * 3.4, [190, 130, 255], .34 * p.night);
          const g = c.createRadialGradient(x, y - rr * .3, 0, x, y, rr * 1.3); g.addColorStop(0, "rgba(255,230,255,.8)"); g.addColorStop(.55, "rgba(200,130,240,.45)"); g.addColorStop(1, "rgba(130,90,220,.12)"); c.beginPath(); c.ellipse(x, y, rr * pul, rr * .78 / pul, 0, Math.PI, TAU); c.quadraticCurveTo(x, y + rr * .3, x - rr * pul, y); c.fillStyle = g; c.fill();
          for (let j = -4; j <= 4; j++) { c.strokeStyle = `rgba(220,180,255,${.35 - abs(j) * .025})`; c.lineWidth = j % 3 ? 1 : 2; c.beginPath(); c.moveTo(x + j * rr * .2, y); for (let k = 1; k <= 8; k++) c.lineTo(x + j * rr * .2 + sin(t * 1.7 + k * .7 + j) * k * .5, y + k * rr * (.34 - abs(j) * .025)); c.stroke(); } } }
    },
  };

  const SCENES = { market: street, karst, city, reef };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + .5) / 16);
  function posterize(g, W, H) {                                 // палитра с лёгким дизерингом
    const im = g.getImageData(0, 0, W, H), d = im.data, STEP = 9;
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
      const th = BAYER[(y & 3) * 4 + (x & 3)];
      d[i] = floor(d[i] / STEP + th) * STEP; d[i + 1] = floor(d[i + 1] / STEP + th) * STEP; d[i + 2] = floor(d[i + 2] / STEP + th) * STEP;
    }
    g.putImageData(im, 0, 0);
  }

  const stills = new Map();
  function still(scene, hour, weather, W, H) {
    const s = SCENES[scene], key = `${scene}|${round(hour * 6)}|${weather}|${H}`;
    let e = stills.get(key);
    if (!e) {
      const back = document.createElement("canvas"), g = back.getContext("2d", { willReadFrequently: true }), hz = round(H * s.hz);
      back.width = W; back.height = H;
      const p = light(hour, weather, W, hz);
      s.still(g, W, H, p, hz); posterize(g, W, H);
      stills.set(key, e = { back, p, hz, amb: s.amb });
      if (stills.size > 6) stills.delete(stills.keys().next().value);
    }
    return e;
  }
  function make(canvas) {
    const ctx = canvas.getContext("2d"), low = document.createElement("canvas"), g = low.getContext("2d");
    return function draw(scene, hour, weather, t) {
      const s = SCENES[scene]; if (!s || !canvas.width || !canvas.height) return;
      const W = 360, ratio = canvas.height / canvas.width, H = round(W * max(1.7, min(2.2, ratio)));
      const e = still(scene, hour, weather, W, H), p = e.p;
      if (low.width !== W || low.height !== H) { low.width = W; low.height = H; }
      s.src = e.back; s.amb = e.amb;
      g.drawImage(e.back, 0, 0);
      s.move(g, W, H, p, e.hz, t);
      if (p.wet) { const r = rng(8); for (let i = 0; i < 260; i++) { const x = r() * W * 1.2, y = ((r() + t * (1 + r() * .6)) % 1) * H, l = 6 + r() * 9; line(g, [205, 228, 250], 1, x, y, x - l * .24, y + l, .18 + r() * .25); } }
      ctx.imageSmoothingEnabled = false;
      const sh = min(H, round(W * ratio)), sy = round(max(0, min(H - sh, H * s.focus - sh / 2)));
      ctx.drawImage(low, 0, sy, W, sh, 0, 0, canvas.width, canvas.height);
    };
  }
  window.LiveWalls = { make, has: (code) => String(code).startsWith("wp_live_") && Object.prototype.hasOwnProperty.call(SCENES, String(code).slice(8)),
    list: [["market", "Ночной квартал", "夜街"], ["karst", "Река Лицзян", "漓江"], ["city", "Огни залива", "海湾灯火"], ["reef", "Дворец дракона", "龙宫"]] };
}());
