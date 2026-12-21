"use strict";
/* Живые обои магазина: та же механика, что у «Живой бухты» демо — час, погода, движение — и тот же
   пиксельный вид. Сцена рисуется маленькой (230 точек в ширину), цвета сводятся к палитре с
   дизерингом, потом всё увеличивается без сглаживания.
   LiveWalls.make(canvas)(сцена, час 0..24, погода 0..2, секунды). Неподвижное кэшируется. */
(function () {
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const rgb = (s) => s.match(/../g).map((x) => parseInt(x, 16));
  const css = (a, al = 1) => `rgba(${a[0] | 0},${a[1] | 0},${a[2] | 0},${al})`;
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const hex = (h, al = 1) => css(rgb(h), al);
  const rng = (n) => () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
  // зенит, середина неба, горизонт, дальний план, ближний план
  const SKY = [[0, "040b2a 12215c 2c3c7e 18265a 070d26"], [5, "0a1444 3a3a82 b56a8c 33356a 0d1233"],
    [6.5, "2a55a0 c995b4 ffd9a0 7a6a9a 2a2450"], [9, "0a72c8 6cc8f2 eafcff 4f9fb0 14574c"],
    [13, "0456b8 1fa0ee d6f6ff 3f93ac 0f5a46"], [16.5, "0c58a8 55b4ea ffeebc 527fa4 1c4a4a"],
    [18.5, "251d70 c4568c ffb060 63356e 1d1440"], [20, "0a1040 3c2a72 b05a84 2a2356 0c0e2c"],
    [21.5, "040b2a 12215c 2c3c7e 18265a 070d26"], [24, "040b2a 12215c 2c3c7e 18265a 070d26"]]
    .map(([h, s]) => [h, s.split(" ").map(rgb)]);
  function palette(hour, weather) {
    let j = SKY.findIndex((v) => v[0] > hour); if (j < 1) j = SKY.length - 1;
    const [a, p] = SKY[j - 1], [b, q] = SKY[j];
    let c = p.map((v, i) => mix(v, q[i], (hour - a) / (b - a || 1)));
    const day = clamp(Math.min(hour - 5.2, 19.6 - hour) * .7);
    if (weather) c = c.map((v, i) => mix(v, mix([28, 34, 52], [150, 166, 182], day), weather * (i < 3 ? .34 : .14)));
    return { zen: c[0], mid: c[1], hor: c[2], far: c[3], near: c[4], day, night: 1 - day, wet: weather === 2, cloud: weather };
  }
  function lin(c, y0, y1, stops) { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, v]) => g.addColorStop(o, v)); return g; }
  function glow(c, x, y, r, col, al = 1) {
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, css(col, al)); g.addColorStop(.4, css(col, al * .35)); g.addColorStop(1, css(col, 0));
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function disc(c, x, y, r, f) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); }
  function poly(c, f, pts) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = f; c.fill(); }
  function rr(c, x, y, w, h, r, f) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); }

  function sky(c, w, h, p, hour, hz) {
    c.fillStyle = lin(c, 0, hz, [[0, css(p.zen)], [.55, css(p.mid)], [1, css(p.hor)]]); c.fillRect(0, 0, w, h);
    const r = rng(11);
    if (p.night > .1) for (let i = 0; i < 150; i++) disc(c, r() * w, r() * hz * .8, r() * w * .0028 + .4, `rgba(255,248,230,${p.night * (.3 + r() * .7) * (p.cloud ? .3 : 1)})`);
    const sun = hour >= 5.5 && hour <= 19, k = sun ? (hour - 5.5) / 13.5 : ((hour + 24 - 19) % 24) / 10.5;
    const x = w * (.1 + .8 * k), y = hz * (.82 - .62 * sin(k * Math.PI));
    if (p.cloud < 2) {
      glow(c, x, y, w * (sun ? .5 : .28), sun ? mix([255, 150, 80], [255, 250, 220], sin(k * Math.PI)) : [160, 190, 255], sun ? .8 : .4);
      disc(c, x, y, w * (sun ? .052 : .044), sun ? "#fff6cf" : "#eef4ff");
      if (!sun) { disc(c, x + w * .02, y - w * .012, w * .038, css(mix(p.zen, p.mid, clamp(y / hz)), .96)); }
    }
    // облака
    for (let i = 0; i < 6 + p.cloud * 7; i++) {
      const cx = r() * w * 1.2 - w * .1, cy = hz * (.08 + r() * .55), s = w * (.06 + r() * .1);
      const col = mix(mix(p.hor, [255, 255, 255], .65 * p.day), p.mid, .2 + .3 * p.night + .2 * p.cloud);
      for (let j = 0; j < 9; j++) glow(c, cx + (r() - .5) * s * 3.4, cy + (r() - .5) * s * .55, s * (.6 + r() * .7), col, .2 + p.cloud * .07);
    }
  }

  function lantern(c, x, y, s, night, sway) {
    c.save(); c.translate(x, y); c.rotate(sway);
    c.strokeStyle = "#2a1210"; c.lineWidth = s * .05; c.beginPath(); c.moveTo(0, -s * .9); c.lineTo(0, -s * .42); c.stroke();
    if (night > .15) glow(c, 0, 0, s * 2.3, [255, 120, 50], .55 * night);
    const g = c.createRadialGradient(-s * .12, -s * .1, 0, 0, 0, s * .62);
    g.addColorStop(0, night > .4 ? "#fff0b0" : "#ff8a5a"); g.addColorStop(.45, "#f0401f"); g.addColorStop(1, "#8a0d16");
    c.beginPath(); c.ellipse(0, 0, s * .56, s * .44, 0, 0, TAU); c.fillStyle = g; c.fill();
    c.strokeStyle = "rgba(90,0,10,.45)"; c.lineWidth = s * .025;
    for (const k of [.18, .36]) { c.beginPath(); c.ellipse(0, 0, s * k, s * .44, 0, 0, TAU); c.stroke(); }
    rr(c, -s * .24, -s * .52, s * .48, s * .12, s * .04, "#e8b23c"); rr(c, -s * .24, s * .4, s * .48, s * .12, s * .04, "#e8b23c");
    c.strokeStyle = "#f2c14e"; c.lineWidth = s * .03;
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * s * .045, s * .52); c.lineTo(i * s * .06 + sway * s * .5, s * .86); c.stroke(); }
    c.restore();
  }
  function roof(c, x, y, w, h, body, edge) {                 // черепичная крыша с загнутыми углами
    c.beginPath(); c.moveTo(x - w * .1, y); c.quadraticCurveTo(x + w * .06, y - h * .2, x + w * .14, y - h);
    c.lineTo(x + w * .86, y - h); c.quadraticCurveTo(x + w * .94, y - h * .2, x + w * 1.1, y); c.quadraticCurveTo(x + w * .5, y - h * .25, x - w * .1, y);
    c.fillStyle = body; c.fill(); c.strokeStyle = edge; c.lineWidth = Math.max(1, h * .05);
    for (let i = 1; i < 12; i++) { const k = i / 12; c.globalAlpha = .45; c.beginPath(); c.moveTo(x + w * (.14 + .72 * k), y - h); c.lineTo(x + w * (-.05 + 1.1 * k), y - h * .16); c.stroke(); }
    c.globalAlpha = 1; rr(c, x + w * .12, y - h * 1.12, w * .76, h * .16, h * .06, edge);
  }

  // --- мелкие детали, общие для сцен ---
  const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  function word(c, text, x, y, size, col, edge) {
    c.font = `700 ${Math.max(9, Math.round(size))}px sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
    if (edge) { c.fillStyle = edge; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.fillText(text, Math.round(x) + dx, Math.round(y) + dy); }
    c.fillStyle = col; c.fillText(text, Math.round(x), Math.round(y));
  }
  function reflect(c, hz, depth, t, al) {                     // отражение в воде: строки сверху вниз с рябью
    const W = c.canvas.width;
    c.save();
    for (let y = 1; y < depth; y++) {
      const src = hz - 1 - Math.floor(y * 1.15); if (src < 0) break;
      c.globalAlpha = al * (1 - y / depth * .75);
      if ((y + Math.floor(t * 3)) % 7 === 0) continue;
      c.drawImage(c.canvas, 0, src, W, 1, Math.round(sin(y * .55 + t * 2.2) * (1 + y * .045)), hz + y, W, 1);
    }
    c.restore();
  }
  function person(c, x, y, s, shirt, p, step) {
    px(c, x - s, y - s * 5, s * 2, s * 2, css(mix([236, 190, 150], p.near, .35 * p.night)));
    px(c, x - s, y - s * 5.4, s * 2, s * .8, "#1c1420");
    px(c, x - s * 1.5, y - s * 3, s * 3, s * 2.2, css(mix(shirt, p.near, .15 + .45 * p.night)));
    px(c, x - s * 1.2 - step, y - s * .8, s * .9, s * 1.6, css(p.near)); px(c, x + s * .3 + step, y - s * .8, s * .9, s * 1.6, css(p.near));
  }

  const SCENES = {
    market: {                                               // Ночной рынок: улица, лавки, фонари
      still(c, w, h, p, hour) {
        const hz = h * .5; sky(c, w, h, p, hour, hz);
        const r = rng(5);
        for (let i = 0; i < 11; i++) {                      // дальние дома
          const bw = w * (.1 + r() * .08), x = i * w * .097 - w * .03, bh = h * (.08 + r() * .13);
          c.fillStyle = css(mix(p.far, p.hor, .25)); c.fillRect(x, hz - bh, bw, bh + h * .1);
          for (let yy = hz - bh + 6; yy < hz; yy += h * .022) for (let xx = x + 4; xx < x + bw - 6; xx += w * .024) if (r() > .55) { c.fillStyle = hex("ffd27a", .25 + .75 * p.night); c.fillRect(xx, yy, w * .011, h * .009); }
        }
        // пагода вдали
        for (let i = 0; i < 4; i++) { const pw = w * (.2 - i * .035), y = hz - h * (.015 + i * .052); c.fillStyle = css(mix(p.far, p.near, .3)); c.fillRect(w * .5 - pw * .32, y - h * .05, pw * .64, h * .05); roof(c, w * .5 - pw * .5, y - h * .045, pw, h * .025, css(p.near), css(mix(p.hor, p.near, .5)));
          if (p.night > .3) for (let k = -1; k <= 1; k++) { c.fillStyle = hex("ffd27a", p.night); c.fillRect(w * .5 + k * pw * .18 - w * .008, y - h * .034, w * .016, h * .022); } }
        c.fillStyle = lin(c, hz, h, [[0, css(mix(p.far, [90, 60, 60], .5))], [1, css(mix(p.near, [20, 10, 20], .4))]]); c.fillRect(0, hz, w, h - hz);
        for (let i = 0; i < 16; i++) { const y = hz + Math.pow(i / 16, 1.7) * (h - hz); c.strokeStyle = `rgba(255,235,210,${.05 + .06 * p.day})`; c.lineWidth = 1; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
        for (let i = -7; i <= 7; i++) { c.beginPath(); c.moveTo(w * .5 + i * w * .03, hz); c.lineTo(w * .5 + i * w * .2, h); c.stroke(); }
        for (const side of [-1, 1]) {                       // два ряда лавок в перспективе
          c.save(); if (side > 0) { c.translate(w, 0); c.scale(-1, 1); }
          for (let i = 2; i >= 0; i--) {
            const k = [1, .66, .44][i], x = [-.07, .17, .3][i] * w, bw = w * .34 * k, top = hz - h * .17 * k, base = hz + h * .2 * k;
            c.fillStyle = css(mix([126, 46, 38], p.near, .25 + .4 * p.night + i * .08)); c.fillRect(x, top, bw, base - top);
            const win = c.createLinearGradient(0, top + bw * .28, 0, base); win.addColorStop(0, hex("fff0b8", .5 + .5 * p.night)); win.addColorStop(1, hex("ff8a2a", .35 + .55 * p.night));
            rr(c, x + bw * .1, top + bw * .3, bw * .8, (base - top) * .46, 4 * k, win);
            for (let j = 1; j < 4; j++) { c.fillStyle = css(p.near, .7); c.fillRect(x + bw * (.1 + .2 * j), top + bw * .3, 2 * k, (base - top) * .46); }
            for (let j = 0; j < 7; j++) disc(c, x + bw * (.17 + .11 * j), top + bw * .3 + (base - top) * .46 - bw * .025, bw * .036, ["#e94b35", "#ffb02e", "#6cc04a", "#f6e27f"][(j + i) % 4]);
            for (let j = 0; j < 8; j++) { const aw = bw * 1.08 / 8, ax = x - bw * .04 + j * aw, ay = top + bw * .19; c.fillStyle = css(mix(j % 2 ? [255, 236, 214] : [222, 52, 44], p.near, .42 * p.night)); c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + aw, ay); c.lineTo(ax + aw, ay + bw * .1); c.arc(ax + aw / 2, ay + bw * .1, aw / 2, 0, Math.PI); c.closePath(); c.fill(); }
            roof(c, x, top + bw * .06, bw, bw * .24, css(mix([30, 92, 90], p.near, .2 + .4 * p.night)), css(mix([240, 190, 90], p.near, .35 * p.night)));
            rr(c, x + bw * .22, top + bw * .07, bw * .56, bw * .11, 3, "#8c1420");
            c.fillStyle = "#ffe08a"; c.font = `700 ${bw * .085}px serif`; c.textAlign = "center"; c.save(); c.translate(x + bw * .5, top + bw * .155); if (side > 0) c.scale(-1, 1); c.fillText(["小吃店", "茶馆", "面馆"][(i + (side > 0 ? 1 : 0)) % 3], 0, 0); c.restore();
            rr(c, x + bw * .02, base - (base - top) * .14, bw * .96, (base - top) * .14, 4, css(mix([96, 52, 30], p.near, .4 * p.night)));
            if (p.night > .2) glow(c, x + bw * .5, base, bw * .8, [255, 150, 60], .3 * p.night);
          }
          c.restore();
        }
        const d = rng(17);
        for (const [x, y, ch, col] of [[.2, .36, "奶茶", "#1f6f8b"], [.8, .37, "夜市", "#a3243a"], [.335, .42, "书", "#2f7a46"], [.665, .42, "药", "#6a3a8c"]]) {   // висячие вывески
          const n = ch.length, bx = w * x, by = h * y, bw = w * .065, bh = n * w * .052 + 6;
          px(c, bx - 1, by - h * .022, 2, h * .022, "#1a0c0c"); px(c, bx - bw / 2 - 1, by - 1, bw + 2, bh + 2, "#ffd36e"); px(c, bx - bw / 2, by, bw, bh, col);
          for (let i = 0; i < n; i++) word(c, ch[i], bx, by + 8 + i * w * .052, w * .045, "#fff4cc");
          if (p.night > .3) glow(c, bx, by + bh / 2, w * .09, rgb(col.slice(1)), .5 * p.night);
        }
        for (const [bx, by] of [[w * .09, h * .755], [w * .9, h * .775]]) {                         // столики под зонтом
          poly(c, css(mix([232, 80, 70], p.near, .35 * p.night)), [bx - w * .11, by - h * .06, bx, by - h * .095, bx + w * .11, by - h * .06]);
          for (let i = -2; i <= 2; i++) poly(c, css(mix([255, 232, 200], p.near, .35 * p.night)), [bx + i * w * .044 - w * .008, by - h * .06, bx, by - h * .095, bx + i * w * .044 + w * .008, by - h * .06]);
          px(c, bx - 1, by - h * .062, 2, h * .07, "#2a1a14"); px(c, bx - w * .08, by - h * .008, w * .16, h * .007, css(mix([150, 92, 50], p.near, .3 * p.night)));
          for (let i = 0; i < 5; i++) { px(c, bx - w * .065 + i * w * .03, by - h * .017, w * .018, h * .009, ["#fff1d0", "#ff7a4a", "#8fe0a0"][i % 3]); }
          for (const sd of [-1, 1]) { px(c, bx + sd * w * .09 - w * .016, by + h * .012, w * .032, h * .007, "#7a3b1c"); px(c, bx + sd * w * .09 - 1, by + h * .018, 2, h * .016, "#4a2410"); }
        }
        for (const x of [w * .02, w * .945]) { px(c, x, h * .6, w * .035, h * .1, css(mix([120, 70, 40], p.near, .4))); for (let i = 0; i < 26; i++) disc(c, x + w * .017 + (d() - .5) * w * .1, h * .59 - d() * h * .05, w * .016, css(mix(d() > .7 ? [255, 130, 150] : [46, 140, 80], p.near, .2 + .4 * p.night))); }
        const cx = w * .09, cy = h * .375;                                                          // кот на крыше
        disc(c, cx, cy, w * .022, "#171018"); disc(c, cx + w * .02, cy - h * .012, w * .014, "#171018"); px(c, cx + w * .01, cy - h * .026, 2, 3, "#171018"); px(c, cx + w * .028, cy - h * .026, 2, 3, "#171018");
        px(c, cx - w * .036, cy - h * .016, 2, h * .018, "#171018"); px(c, cx + w * .016, cy - h * .013, 1, 1, "#ffe25a"); px(c, cx + w * .025, cy - h * .013, 1, 1, "#ffe25a");
        for (let i = 0; i < 260; i++) { const y = h * (.52 + d() * .47), x = d() * w; px(c, x, y, 2 + d() * 3, 1, d() > .5 ? `rgba(255,220,190,${.07 + .1 * p.day})` : "rgba(20,8,20,.18)"); }   // брусчатка
        if (p.night > .3 || p.wet) for (let i = 0; i < 70; i++) { const x = w * (.2 + d() * .6), y = h * (.68 + d() * .3); px(c, x, y, w * (.02 + d() * .05), 1, `rgba(${d() > .5 ? "255,140,70" : "255,80,110"},${.18 + .22 * p.night})`); }
      },
      move(c, w, h, p, hour, t) {
        for (let row = 0; row < 3; row++) {                 // гирлянды
          const y = h * (.16 + row * .1), s = w * (.055 - row * .012), n = 5 + row * 2;
          c.strokeStyle = "rgba(30,10,10,.6)"; c.lineWidth = 1.2; c.beginPath();
          for (let i = 0; i <= 30; i++) { const k = i / 30; c[i ? "lineTo" : "moveTo"](k * w, y + sin(k * Math.PI) * h * .045 - s * .9); } c.stroke();
          for (let i = 0; i < n; i++) { const k = (i + .5) / n; lantern(c, k * w, y + sin(k * Math.PI) * h * .045, s, p.night, sin(t * 1.3 + i + row) * .09); }
        }
        const r = rng(91);                                   // прохожие
        for (let i = 0; i < 9; i++) {
          const k = r(), dir = i % 2 ? 1 : -1, sp = .012 + r() * .014, x = ((k + dir * t * sp) % 1.2 + 1.2) % 1.2 * w - w * .1, sc = .5 + k * .7, y = h * (.56 + k * .2), bob = sin(t * 6 + i) * 2 * sc;
          const col = css(mix(["e45d4c", "3f7fd0", "e8b23c", "4fae7a", "9b6ad0"].map(rgb)[i % 5], p.near, .25 + .5 * p.night));
          disc(c, x, y - h * .062 * sc + bob, w * .024 * sc, css(mix([236, 190, 150], p.near, .4 * p.night)));
          rr(c, x - w * .027 * sc, y - h * .047 * sc + bob, w * .054 * sc, h * .045 * sc, w * .022 * sc, col);
          c.strokeStyle = css(p.near); c.lineWidth = w * .012 * sc; const step = sin(t * 6 + i) * w * .016 * sc;
          c.beginPath(); c.moveTo(x, y - h * .004 * sc); c.lineTo(x - step, y + h * .022 * sc); c.moveTo(x, y - h * .004 * sc); c.lineTo(x + step, y + h * .022 * sc); c.stroke();
        }
        for (let i = 0; i < 46; i++) { const k = i / 45, x = k * w, y = h * (.125 + sin(k * Math.PI * 3) * .008); const on = (i + Math.floor(t * 4)) % 3 !== 0; px(c, x, y, 2, 2, on ? ["#ffe25a", "#ff6a8a", "#6ae8ff", "#8aff8a"][i % 4] : "#3a2a30"); }
        for (let i = 0; i < 40; i++) { const k = ((t * (.04 + (i % 5) * .008) + i * .137) % 1), x = (i * 61 % 100) / 100 * w + sin(t + i) * 4; if (p.night > .4) px(c, x, h * (.75 - k * .5), 1, 2, `rgba(255,190,90,${(1 - k) * p.night})`); }
        for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { const k = (t * .12 + j / 6 + i * .3) % 1; glow(c, w * (.1 + i * .27) + sin(k * 9 + i) * w * .02, h * (.66 - k * .12), w * (.02 + k * .04), [240, 240, 255], .16 * (1 - k)); }
      },
    },
    karst: {                                                // Река Лицзян: горы, туман, лодка
      still(c, w, h, p, hour) {
        const hz = h * .58; sky(c, w, h, p, hour, hz);
        const peaks = (seed, n, base, hh, col, detail) => {
          const r = rng(seed);
          for (let i = 0; i < n; i++) {
            const x = (i + r() * .8 - .2) * w / (n - 1), bw = w * (.11 + r() * .13), top = base - hh * (.45 + r() * .55);
            c.beginPath(); c.moveTo(x - bw, base);
            c.bezierCurveTo(x - bw * .75, base - (base - top) * .45, x - bw * .5, top, x - bw * .05, top);
            c.bezierCurveTo(x + bw * .45, top - h * .006, x + bw * .5, base - (base - top) * .55, x + bw, base); c.closePath();
            c.fillStyle = lin(c, top, base, [[0, css(mix(col, p.hor, .1))], [.7, css(col)], [1, css(mix(col, p.hor, .55))]]); c.fill();
            if (detail) for (let j = 0; j < 55; j++) { const k = r(), yy = top + k * (base - top) * .8, spread = bw * (.18 + .55 * k); disc(c, x + (r() - .5) * spread * 2, yy, w * (.006 + r() * .009), css(mix(col, r() > .5 ? p.hor : [10, 30, 20], .14), .8)); }
          }
          for (let i = 0; i < 26; i++) glow(c, r() * w, base - r() * h * .035, w * (.08 + r() * .1), mix(p.hor, [255, 255, 255], .35 * p.day), .15);
        };
        peaks(3, 6, hz, h * .34, mix(p.far, p.hor, .55), false);
        peaks(8, 5, hz, h * .27, mix(p.far, p.hor, .2), true);
        peaks(19, 4, hz + h * .015, h * .19, mix(p.near, p.far, .45), true);
        c.fillStyle = lin(c, hz, h, [[0, css(mix(p.hor, p.far, .35))], [.4, css(mix(p.mid, p.near, .35))], [1, css(mix(p.zen, p.near, .55))]]); c.fillRect(0, hz, w, h - hz);
        c.save(); c.globalAlpha = .28; c.translate(0, hz * 2); c.scale(1, -1);
        peaks(19, 4, hz + h * .015, h * .19, mix(p.near, p.far, .35), false); c.restore();
        // пагода и деревенька на берегу
        const bx = w * .76, by = hz + h * .012;
        for (let i = 0; i < 3; i++) { const pw = w * (.11 - i * .025), y = by - i * h * .032; c.fillStyle = css(mix([150, 60, 50], p.near, .4 + .3 * p.night)); c.fillRect(bx - pw * .3, y - h * .03, pw * .6, h * .03); roof(c, bx - pw * .5, y - h * .027, pw, h * .016, css(p.near), css(mix([220, 170, 90], p.near, .4)));
          if (p.night > .3) { glow(c, bx, y - h * .015, w * .06, [255, 190, 90], .6 * p.night); c.fillStyle = "#ffd27a"; c.fillRect(bx - w * .006, y - h * .022, w * .012, h * .016); } }
        const d = rng(57);
        const tx = w * .04;                                                                          // рисовые террасы
        for (let i = 0; i < 7; i++) { const y = hz - h * .075 + i * h * .012; c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(tx + w * .12, y - h * .012 + i, w * (.2 + i * .022), y + h * .01); c.lineTo(0, y + h * .016); c.closePath(); c.fillStyle = css(mix(i % 2 ? [150, 200, 90] : [86, 150, 70], p.near, .2 + .55 * p.night)); c.fill(); px(c, 0, y, w * (.1 + i * .02), 1, css(mix(p.hor, [255, 255, 255], .3), .7)); }
        for (let i = 0; i < 7; i++) {                                                               // деревня: белые стены, тёмные крыши
          const x = w * (.27 + i * .052) + d() * 3, y = hz + h * .006 - (i % 3) * h * .007, bw = w * (.04 + d() * .018), bh = h * (.018 + d() * .012);
          px(c, x, y - bh, bw, bh, css(mix([238, 232, 220], p.near, .12 + .55 * p.night)));
          poly(c, css(mix([46, 48, 62], p.near, .3)), [x - 3, y - bh, x + bw * .5, y - bh - h * .016, x + bw + 3, y - bh]);
          px(c, x + bw * .2, y - bh * .7, bw * .2, bh * .35, p.night > .3 ? "#ffd27a" : "#4a3a34"); px(c, x + bw * .6, y - bh * .55, bw * .2, bh * .55, "#5a2a22");
          if (p.night > .4 && i % 2) glow(c, x + bw * .5, y - bh * .5, w * .045, [255, 190, 90], .5 * p.night);
        }
        const bx0 = w * .34, bx1 = w * .66, by0 = h * .665;                                          // каменный арочный мост
        c.strokeStyle = css(mix([196, 190, 178], p.near, .2 + .55 * p.night)); c.lineWidth = h * .012; c.beginPath(); c.moveTo(bx0, by0); c.quadraticCurveTo((bx0 + bx1) / 2, by0 - h * .065, bx1, by0); c.stroke();
        for (let i = 0; i <= 14; i++) { const k = i / 14, x = bx0 + (bx1 - bx0) * k, y = by0 - 2 * k * (1 - k) * h * .065; px(c, x - 1, y - h * .02, 2, h * .014, css(mix([150, 70, 60], p.near, .2 + .5 * p.night))); }
        c.strokeStyle = css(mix([150, 70, 60], p.near, .2 + .5 * p.night)); c.lineWidth = 2; c.beginPath(); c.moveTo(bx0, by0 - h * .021); c.quadraticCurveTo((bx0 + bx1) / 2, by0 - h * .086, bx1, by0 - h * .021); c.stroke();
        const wx = w * .63;                                                                          // водопад
        for (let i = 0; i < 70; i++) { const k = d(); px(c, wx + (d() - .5) * w * .018 * (1 + k), hz - h * .17 + k * h * .16, 1, 3 + d() * 4, `rgba(235,250,255,${.25 + .4 * p.day})`); }
        for (let i = 0; i < 16; i++) { const x = i < 8 ? d() * w * .34 : w * (.66 + d() * .34), y = h * (.84 + d() * .14), r = w * (.022 + d() * .022); c.beginPath(); c.ellipse(x, y, r, r * .36, 0, .35, TAU); c.lineTo(x, y); c.fillStyle = css(mix([60, 150, 90], p.near, .2 + .5 * p.night)); c.fill(); if (i % 3 === 0) { for (let k = -2; k <= 2; k++) poly(c, css(mix([255, 150, 180], p.near, .3 * p.night)), [x + k * 3 - 2, y - 2, x + k * 4, y - r * .7, x + k * 3 + 2, y - 2]); px(c, x - 1, y - 3, 3, 3, "#ffe36a"); } }
        const bam = rng(33);
        for (const [bx0, n] of [[0, 8], [w, 7]]) for (let i = 0; i < n; i++) {   // бамбук по краям
          const dir = bx0 ? -1 : 1, x = bx0 + dir * bam() * w * .13, lean = dir * bam() * w * .08, top = h * (.45 + bam() * .25), col = css(mix([40, 110, 62], p.near, .45 + .4 * p.night));
          c.strokeStyle = col; c.lineWidth = w * (.008 + bam() * .006); c.beginPath(); c.moveTo(x, h); c.quadraticCurveTo(x, (h + top) / 2, x + lean, top); c.stroke();
          for (let j = 0; j < 26; j++) { const k = bam(), px = x + lean * k * k, py = h - (h - top) * k, a = dir * (bam() * 1.6 - .5), l = w * (.035 + bam() * .035); c.save(); c.translate(px, py); c.rotate(a); poly(c, col, [0, 0, l * .5, -l * .13, l, l * .12, l * .45, l * .12]); c.restore(); }
        }
      },
      move(c, w, h, p, hour, t) {
        const hz = h * .58, r = rng(44);
        reflect(c, Math.round(hz + h * .02), Math.round(h * .26), t, .5);
        for (let i = 0; i < 3; i++) { const x = ((-t * .022 - i * .09 + 2.3) % 1.4 - .2) * w, y = h * (.27 + i * .035) + sin(t + i) * 2, f = sin(t * 3 + i * 2) * h * .012, col = css(mix([250, 250, 245], p.near, .5 * p.night)); poly(c, col, [x - 2, y, x + w * .02, y - f, x + 4, y + 1]); poly(c, col, [x - 2, y, x - w * .028, y - f, x + 2, y + 1]); px(c, x - 4, y, 9, 2, col); px(c, x - 7, y - 1, 3, 1, "#e86a3a"); }
        const rx = ((-t * .012 + .85) % 1.3 - .1) * w, ry = h * .8;                                    // бамбуковый плот с зонтом
        for (let i = 0; i < 4; i++) px(c, rx - w * .085, ry + i * 2, w * .17, 1, i % 2 ? "#c9a25a" : "#8a6a34");
        poly(c, "#d8402f", [rx - w * .05, ry - h * .032, rx, ry - h * .055, rx + w * .05, ry - h * .032]); px(c, rx - 1, ry - h * .035, 2, h * .035, "#3a2418"); person(c, rx + w * .045, ry - 1, 2, [70, 110, 190], p, 0);
        for (let i = 0; i < 90; i++) { const y = hz + Math.pow(r(), 1.3) * (h - hz), x = (r() * w + sin(t * .7 + i) * w * .03 + w) % w; c.strokeStyle = css(mix(p.hor, [255, 255, 255], .4), .1 + .22 * Math.abs(sin(t + i))); c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * (.02 + r() * .06) * (.3 + (y - hz) / (h - hz)), y); c.stroke(); }
        const x = ((t * .018 + .15) % 1.4 - .2) * w, y = h * .73 + sin(t * 1.4) * h * .003, s = w * .22, dark = css(mix(p.near, [10, 8, 14], .5));
        c.save(); c.translate(x, y);
        c.beginPath(); c.moveTo(-s * .6, -s * .03); c.quadraticCurveTo(0, s * .2, s * .62, -s * .07); c.quadraticCurveTo(0, s * .045, -s * .6, -s * .03); c.fillStyle = dark; c.fill();
        c.strokeStyle = dark; c.lineWidth = s * .014; c.beginPath(); c.moveTo(-s * .16, -s * .3); c.lineTo(-s * .5, s * .12); c.stroke();
        disc(c, -s * .24, -s * .25, s * .042, dark); poly(c, dark, [-s * .34, -s * .25, -s * .24, -s * .34, -s * .14, -s * .25]); rr(c, -s * .29, -s * .22, s * .1, s * .21, s * .04, dark);
        for (const k of [.12, .3]) { disc(c, s * k, -s * .07, s * .04, dark); poly(c, dark, [s * (k + .03), -s * .09, s * (k + .09), -s * .13, s * (k + .06), -s * .06]); }
        glow(c, s * .46, -s * .13, s * (.14 + .2 * p.night), [255, 170, 70], .25 + .6 * p.night); disc(c, s * .46, -s * .13, s * .04, "#ffcf6a");
        c.restore();
        if (p.day > .5) for (let i = 0; i < 5; i++) { const bx = ((t * .03 + i * .045) % 1.3 - .15) * w, by = h * (.2 + i % 3 * .018) + sin(t + i) * 3, f = sin(t * 7 + i) * w * .009; c.strokeStyle = css(p.near, .7); c.lineWidth = 1.4; c.beginPath(); c.moveTo(bx - w * .016, by - f); c.quadraticCurveTo(bx, by + 2, bx + w * .016, by - f); c.stroke(); }
        if (p.night > .5) for (let i = 0; i < 26; i++) { const fx = r() * w + sin(t * .6 + i) * 14, fy = h * (.6 + r() * .36) + cos(t * .8 + i) * 10; glow(c, fx, fy, w * .016, [200, 255, 120], p.night * (.35 + .5 * Math.abs(sin(t * 1.7 + i)))); }
      },
    },
    city: {                                                 // Город у залива: небоскрёбы, поезд, колесо
      still(c, w, h, p, hour) {
        const hz = h * .64; sky(c, w, h, p, hour, hz);
        const row = (seed, n, minH, maxH, col, lit) => {
          const r = rng(seed);
          for (let i = 0; i < n; i++) {
            const bw = w / n * (1 + r() * .5), x = i * w / n - bw * .2, bh = h * (minH + r() * (maxH - minH)), y = hz - bh;
            c.fillStyle = lin(c, y, hz, [[0, css(mix(col, p.hor, .16))], [1, css(col)]]); c.fillRect(x, y, bw, bh);
            const kind = (r() * 4) | 0;
            if (kind === 0) poly(c, css(col), [x, y, x + bw / 2, y - h * .04, x + bw, y]);
            if (kind === 1) { c.fillStyle = css(col); c.fillRect(x + bw * .47, y - h * .06, 2, h * .06); }
            if (kind === 2) { c.beginPath(); c.ellipse(x + bw / 2, y, bw / 2, h * .02, 0, Math.PI, TAU); c.fill(); }
            c.fillStyle = css(mix(col, [255, 255, 255], .25), .35); c.fillRect(x, y, bw * .16, bh);
            for (let yy = y + h * .012; yy < hz - 4; yy += h * .016) for (let xx = x + bw * .2; xx < x + bw * .88; xx += bw * .17) {
              const on = r() < .62 * p.night * lit;
              c.fillStyle = on ? ["#ffd98a", "#ffc45e", "#bfe9ff"][(r() * 3) | 0] : css(mix(p.mid, [255, 255, 255], .3), .1 + .2 * p.day); c.fillRect(xx, yy, bw * .09, h * .007);
            }
          }
        };
        for (let i = 0; i < 3; i++) { c.fillStyle = css(mix(p.far, p.hor, .62 - i * .06)); c.beginPath(); c.moveTo(0, hz); for (let x = 0; x <= w; x += 6) c.lineTo(x, hz - h * (.17 - i * .025) - sin(x * .025 + i * 2.6) * h * .035 - sin(x * .07 + i) * h * .012); c.lineTo(w, hz); c.fill(); }
        row(2, 15, .1, .3, mix(p.far, p.hor, .4), .6);
        row(7, 9, .08, .38, mix(p.far, p.near, .35), .9);
        // телебашня
        const tx = w * .2; c.fillStyle = css(mix(p.near, p.far, .2)); poly(c, c.fillStyle, [tx - w * .022, hz, tx - w * .007, hz - h * .42, tx + w * .007, hz - h * .42, tx + w * .022, hz]); c.fillRect(tx - 1, hz - h * .52, 2, h * .1);
        for (const [dy, s] of [[.4, .038], [.3, .05]]) { disc(c, tx, hz - h * dy, w * s, css(mix([120, 190, 230], p.near, .45 * p.night))); c.fillStyle = hex("ff5a8a", .5 + .5 * p.night); c.fillRect(tx - w * s, hz - h * dy - 1.5, w * s * 2, 3); }
        c.fillStyle = lin(c, hz, h, [[0, css(mix(p.hor, p.far, .3))], [.5, css(mix(p.mid, p.near, .4))], [1, css(mix(p.zen, p.near, .6))]]); c.fillRect(0, hz, w, h - hz);
        px(c, w * .48, hz - h * .2, w * .16, h * .038, "#201840"); word(c, "海南欢迎你", w * .56, hz - h * .181, w * .04, p.night > .4 ? "#ff7ab8" : "#ffe27a");
        if (p.night > .3) glow(c, w * .56, hz - h * .181, w * .16, [255, 90, 180], .45 * p.night);
        const br = css(mix(p.near, p.far, .3));                                                      // вантовый мост
        px(c, w * .34, hz - h * .045, w * .66, 3, br); for (const bx of [w * .52, w * .9]) { px(c, bx - 2, hz - h * .15, 4, h * .15, br); c.strokeStyle = css(mix(p.hor, [255, 255, 255], .4), .65); c.lineWidth = 1; for (let i = 1; i <= 6; i++) for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(bx, hz - h * .145 + i * h * .006); c.lineTo(bx + sd * i * w * .028, hz - h * .045); c.stroke(); } }
        if (p.night > .3) for (let i = 0; i < 30; i++) px(c, w * .34 + i * w * .022, hz - h * .05, 2, 2, "#ffe9a0");
        const r = rng(4); for (let i = 0; i < 280; i++) { const x = r() * w, y = hz + r() * h * .2; c.fillStyle = p.night > .4 ? ["rgba(255,210,130,", "rgba(255,110,170,", "rgba(110,220,255,"][(r() * 3) | 0] + (.55 * p.night * (1 - (y - hz) / (h * .22))) + ")" : css(p.zen, .14); c.fillRect(x, y, w * .006 + r() * w * .02, 1.6); }
        c.fillStyle = css(mix(p.near, [20, 16, 34], .3)); c.fillRect(0, h * .875, w, h * .125); c.fillRect(0, h * .862, w, 3);
        for (let i = 0; i < 18; i++) { c.fillRect(i * w / 17, h * .83, 3, h * .05); } c.fillRect(0, h * .83, w, 3);
        const d = rng(88);
        for (let i = 0; i < 180; i++) px(c, d() * w, h * (.878 + d() * .12), 3 + d() * 5, 1, `rgba(255,220,200,${.05 + .08 * p.day})`);
        for (let i = 0; i < 10; i++) px(c, w * (.06 + i * .097), h * .9, w * .05, h * .012, css(mix([120, 70, 50], p.near, .3 + .4 * p.night)));
        for (const x of [w * .28, w * .5, w * .72]) { px(c, x - 1, h * .775, 2, h * .095, "#14101e"); px(c, x - 5, h * .77, 10, 4, "#14101e"); px(c, x - 3, h * .776, 6, 3, p.night > .3 ? "#ffe8a0" : "#9fb6c8"); if (p.night > .3) glow(c, x, h * .78, w * .11, [255, 220, 140], .6 * p.night); }
        px(c, w * .955, hz - h * .105, w * .022, h * .105, "#e8e4f0"); for (let i = 0; i < 4; i++) px(c, w * .955, hz - h * .095 + i * h * .025, w * .022, h * .01, "#d8364a"); px(c, w * .95, hz - h * .12, w * .032, h * .016, "#ffd86a");
        for (const x of [w * .08, w * .93]) { c.fillStyle = css(p.near); c.fillRect(x - 3, h * .72, 6, h * .16); const lr = rng(x | 0); for (let j = 0; j < 9; j++) { c.save(); c.translate(x, h * .72); c.rotate(-Math.PI + j / 8 * Math.PI + (lr() - .5) * .3); poly(c, css(mix([30, 120, 80], p.near, .5 + .3 * p.night)), [0, 0, w * .08, -w * .025, w * .17, w * .012, w * .08, w * .012]); c.restore(); } }
      },
      move(c, w, h, p, hour, t) {
        const hz = h * .64, cx = w * .77, cy = h * .53, R = w * .155;
        c.strokeStyle = css(mix(p.hor, [255, 255, 255], .5), .8); c.lineWidth = 2;
        poly(c, css(p.near), [cx - w * .07, h * .64, cx, cy, cx + w * .07, h * .64, cx + w * .055, h * .64, cx, cy + w * .03, cx - w * .055, h * .64]);
        for (const k of [1, .82]) { c.beginPath(); c.arc(cx, cy, R * k, 0, TAU); c.stroke(); }
        for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * .12, x = cx + cos(a) * R, y = cy + sin(a) * R, col = ["#ff5a7a", "#ffc93c", "#44d7b6", "#6ea8ff"][i % 4];
          c.beginPath(); c.moveTo(cx, cy); c.lineTo(x, y); c.stroke(); if (p.night > .3) glow(c, x, y, w * .03, rgb(col.slice(1)), .8 * p.night); rr(c, x - w * .014, y - w * .004, w * .028, w * .024, 3, col); }
        disc(c, cx, cy, w * .016, "#ffe9a0");
        const yR = h * .666, tx = ((t * .07) % 1.9 - .5) * w;               // поезд
        c.fillStyle = css(p.near); c.fillRect(0, yR, w, h * .008); for (let i = 0; i < 8; i++) c.fillRect(i * w / 7 + w * .03, yR, w * .014, h * .03);
        for (let j = 0; j < 4; j++) { const x = tx + j * w * .125; rr(c, x, yR - h * .032, w * .118, h * .032, [j === 0 ? 4 : 4, j === 3 ? 16 : 4, 3, 3], css(mix([238, 244, 252], p.near, .25 * p.night))); c.fillStyle = "#e8424f"; c.fillRect(x, yR - h * .01, w * .118, h * .004); for (let k = 0; k < 4; k++) { c.fillStyle = p.night > .4 ? "#ffe08a" : "#3a6f9a"; c.fillRect(x + w * .012 + k * w * .026, yR - h * .026, w * .017, h * .011); } }
        reflect(c, Math.round(h * .668), Math.round(h * .16), t, .4);
        const ax = ((t * .03 + .2) % 1.6 - .3) * w, ay = h * .1;                                       // самолёт
        px(c, ax - 7, ay, 14, 2, "#e8eef8"); px(c, ax - 2, ay - 4, 3, 10, "#c8d4e8"); px(c, ax - 7, ay - 3, 2, 3, "#e84a5a"); if (Math.floor(t * 2) % 2) px(c, ax + 7, ay, 2, 2, "#ff4a4a"); for (let i = 1; i < 22; i++) px(c, ax - 7 - i * 3, ay + 1, 2, 1, `rgba(255,255,255,${.4 * (1 - i / 22)})`);
        for (let i = 0; i < 6; i++) { const k = ((t * (i % 2 ? .014 : -.011) + i * .19) % 1.2 + 1.2) % 1.2 - .1; person(c, k * w, h * (.885 + (i % 3) * .012), 2, [[228, 93, 76], [63, 127, 208], [232, 178, 60], [79, 174, 122]][i % 4], p, Math.round(sin(t * 6 + i))); }
        if (p.night > .5) { const a = t * .7; c.save(); c.globalCompositeOperation = "lighter"; poly(c, "rgba(255,240,180,.14)", [w * .965, hz - h * .112, w * .965 - w * .6, hz - h * (.16 + .06 * sin(a)), w * .965 - w * .6, hz - h * (.08 + .06 * sin(a))]); c.restore(); }
        const bx = ((t * .025 + .55) % 1.4 - .2) * w, by = h * .76 + sin(t * 1.2) * 2, s = w * .2;    // корабль
        poly(c, css(mix([180, 40, 50], p.near, .3 * p.night)), [bx - s * .5, by, bx + s * .55, by, bx + s * .38, by + s * .12, bx - s * .4, by + s * .12]); rr(c, bx - s * .3, by - s * .11, s * .55, s * .11, 4, css(mix([255, 246, 230], p.near, .3 * p.night)));
        for (let k = 0; k < 6; k++) disc(c, bx - s * .23 + k * s * .085, by - s * .055, s * .018, p.night > .4 ? "#ffd56a" : "#3a6f9a");
        if (p.night > .6) { const k = (t * .33) % 1, i = Math.floor(t * .33), r = rng(i * 7 + 3), x = w * (.2 + r() * .6), y = h * (.14 + r() * .16), col = [[255, 110, 150], [255, 210, 90], [110, 230, 255], [190, 130, 255]][i % 4];
          for (let j = 0; j < 34; j++) { const a = j / 34 * TAU, d = Math.pow(k, .5) * w * (.1 + .09 * (j % 3) / 2); disc(c, x + cos(a) * d, y + sin(a) * d + k * k * h * .04, w * .005 * (1 - k) + .5, css(col, 1 - k)); } glow(c, x, y, w * .2, col, .35 * (1 - k)); }
      },
    },
    reef: {                                                 // Коралловый риф Санья
      still(c, w, h, p, hour) {
        const top = mix([12, 34, 78], [62, 206, 214], p.day), deep = mix([2, 6, 26], [6, 58, 108], p.day);
        c.fillStyle = lin(c, 0, h, [[0, css(mix(top, p.hor, .18))], [.45, css(mix(top, deep, .6))], [1, css(deep)]]); c.fillRect(0, 0, w, h);
        const r = rng(9);
        for (let i = 0; i < 7; i++) poly(c, css(mix(deep, top, .3), .55), [r() * w, h * .78, i * w / 6 - w * .1, h * (.55 + r() * .15), i * w / 6 + w * .08, h * (.52 + r() * .2), i * w / 6 + w * .24, h * .82]);
        c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 20; i++) c.lineTo(i * w / 20, h * (.84 + sin(i * .9) * .018 + r() * .012)); c.lineTo(w, h); c.closePath(); c.fillStyle = lin(c, h * .82, h, [[0, css(mix([232, 204, 150], deep, .35 + .35 * p.night))], [1, css(mix([140, 100, 90], deep, .55))]]); c.fill();
        for (let i = 0; i < 120; i++) disc(c, r() * w, h * (.87 + r() * .13), r() * w * .008, css(r() > .5 ? [255, 235, 200] : [120, 90, 100], .25));
        const col = (v) => css(mix(v, deep, .16 + .3 * p.night));
        const stone = css(mix([140, 170, 160], deep, .45 + .25 * p.night)), dark = css(mix([70, 100, 100], deep, .5 + .25 * p.night));   // затонувшие ворота
        for (const x of [w * .3, w * .62]) { px(c, x, h * .62, w * .075, h * .24, stone); for (let i = 0; i < 11; i++) px(c, x, h * (.63 + i * .021), w * .075, 1, dark); px(c, x + w * .012, h * .62, 2, h * .24, dark); }
        roof(c, w * .25, h * .615, w * .5, h * .035, dark, stone); px(c, w * .3, h * .632, w * .4, h * .028, stone); px(c, w * .41, h * .634, w * .18, h * .024, dark); word(c, "龙宫", w * .5, h * .647, w * .055, stone);
        for (let i = 0; i < 40; i++) px(c, w * (.28 + r() * .44), h * (.6 + r() * .26), 3, 2, col([60, 140, 90]));
        const sx = w * .7, sy = h * .9;                                                              // сундук
        px(c, sx, sy, w * .13, h * .032, col([130, 74, 34])); px(c, sx, sy - h * .014, w * .13, h * .014, col([160, 96, 44])); px(c, sx, sy + h * .012, w * .13, 2, col([255, 205, 80])); px(c, sx + w * .058, sy - h * .014, w * .014, h * .046, col([255, 205, 80]));
        for (let i = 0; i < 16; i++) disc(c, sx + r() * w * .13, sy - h * .014 - r() * h * .006, 2, col([255, 218, 90]));
        const ax = w * .16, ay = h * .91;                                                            // актиния
        for (let i = 0; i < 22; i++) { const a = -Math.PI * (.05 + i / 21 * .9), l = w * (.05 + r() * .035); c.strokeStyle = col(i % 2 ? [255, 130, 180] : [255, 180, 210]); c.lineWidth = 3; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(ax + cos(a) * l * .5, ay + sin(a) * l, ax + cos(a) * l, ay + sin(a) * l * .8); c.stroke(); }
        const branch = (x, y, a, len, wd, co, d) => { const nx = x + cos(a) * len, ny = y + sin(a) * len; c.strokeStyle = co; c.lineWidth = wd; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); if (d > 0) { branch(nx, ny, a - .35 - r() * .35, len * .76, wd * .7, co, d - 1); branch(nx, ny, a + .35 + r() * .35, len * .76, wd * .7, co, d - 1); } else disc(c, nx, ny, wd * .8, co); };
        for (const [x, y, v] of [[.1, .88, [255, 92, 110]], [.87, .86, [255, 150, 60]], [.62, .93, [200, 110, 240]], [.02, .95, [255, 190, 80]]]) branch(w * x, h * y, -Math.PI / 2, h * .05, w * .022, col(v), 4);
        for (const [x, y, s, v] of [[.3, .92, .1, [120, 210, 140]], [.78, .95, .12, [255, 120, 160]], [.47, .97, .07, [90, 180, 255]]]) { for (let i = 0; i < 70; i++) { const a = Math.PI + r() * Math.PI, d = Math.sqrt(r()) * w * s; disc(c, w * x + cos(a) * d, h * y + sin(a) * d * .75, w * .017, col(mix(v, [255, 255, 255], r() * .25))); } for (let i = 0; i < 26; i++) disc(c, w * x + (r() - .5) * w * s * 1.5, h * y - r() * w * s * .6, w * .004, css([255, 255, 255], .5)); }
        for (const [x, y] of [[.2, .95], [.55, .9], [.93, .97]]) { const cx = w * x, cy = h * y; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; c.strokeStyle = col([255, 180, 60]); c.lineWidth = w * .022; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + cos(a) * w * .045, cy + sin(a) * w * .045); c.stroke(); } disc(c, cx, cy, w * .016, col([255, 215, 110])); }
      },
      move(c, w, h, p, hour, t) {
        if (p.day > .15) { c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 6; i++) { const x = w * (i / 5) + sin(t * .3 + i * 2) * w * .08; poly(c, `rgba(180,255,240,${.035 * p.day * (p.cloud ? .5 : 1)})`, [x, 0, x + w * .1, 0, x - w * .12, h * .8, x - w * .34, h * .8]); } c.restore(); }
        const r = rng(71);
        for (let i = 0; i < 16; i++) {                        // водоросли
          const x = r() * w, hh = h * (.08 + r() * .2), col = css(mix([40, 150, 90], [4, 20, 40], .25 + .45 * p.night + r() * .2));
          c.strokeStyle = col; c.lineWidth = w * (.012 + r() * .012); c.lineCap = "round"; c.beginPath(); c.moveTo(x, h); for (let k = 1; k <= 8; k++) c.lineTo(x + sin(t * 1.1 + i + k * .55) * w * .004 * k, h - hh * k / 8); c.stroke();
        }
        const fish = (x, y, s, col, dir, ph) => { c.save(); c.translate(x, y); c.scale(dir, 1); const tail = sin(t * 8 + ph) * s * .18;
          poly(c, css(mix(col[1], [4, 20, 50], .35 * p.night)), [-s * .65, 0, -s * 1.15, -s * .4 + tail, -s * 1.15, s * .4 + tail]); c.beginPath(); c.ellipse(0, 0, s * .8, s * .46, 0, 0, TAU); c.fillStyle = css(mix(col[0], [4, 20, 50], .35 * p.night)); c.fill();
          poly(c, css(col[1], .9), [-s * .2, -s * .4, s * .25, -s * .72, s * .3, -s * .4]); c.strokeStyle = css(col[2], .9); c.lineWidth = s * .13; for (const k of [-.18, .22]) { c.beginPath(); c.moveTo(s * k, -s * .42); c.quadraticCurveTo(s * (k - .14), 0, s * k, s * .42); c.stroke(); }
          disc(c, s * .48, -s * .09, s * .13, "#fff"); disc(c, s * .52, -s * .09, s * .07, "#0a1030"); c.restore(); };
        const kinds = [[[255, 122, 40], [230, 70, 20], [255, 255, 255]], [[60, 160, 255], [250, 210, 60], [10, 30, 90]], [[255, 220, 70], [255, 150, 40], [40, 40, 60]], [[210, 110, 240], [90, 220, 220], [255, 255, 255]]];
        for (let i = 0; i < 13; i++) { const d = i % 2 ? 1 : -1, sp = .02 + r() * .03, k = ((r() + t * sp) % 1.3) - .15, x = d > 0 ? k * w : w - k * w, y = h * (.2 + r() * .55) + sin(t * 1.3 + i) * h * .012; fish(x, y, w * (.022 + r() * .03), kinds[i % 4], d, i); }
        for (let i = 0; i < 46; i++) { const k = (t * .035) % 1.6 - .3, x = k * w + (i * 37 % 61) + sin(t * 2 + i) * 3, y = h * .47 + (i * 23 % 43) + sin(t * 1.5 + i * .7) * 4; px(c, x, y, 4, 2, css(mix([190, 240, 255], [30, 70, 120], .2 + .4 * p.night))); px(c, x - 2, y - 1, 2, 4, css([120, 200, 230], .8)); }
        const mx = ((-t * .016 + 1.1) % 1.6 - .3) * w, my = h * .17 + sin(t * .7) * h * .02, fl = sin(t * 1.8) * h * .022, mc = css(mix([60, 80, 130], [8, 20, 50], .3 * p.night + .2));   // скат
        poly(c, mc, [mx - w * .09, my, mx - w * .015, my - h * .018, mx + w * .015, my - h * .018, mx + w * .09, my, mx + w * .17, my + fl, mx + w * .04, my + h * .018, mx, my + h * .032, mx - w * .04, my + h * .018, mx - w * .17, my + fl]); px(c, mx - 1, my + h * .03, 2, h * .055, mc);
        for (let i = 0; i < 2; i++) { const x = w * (.4 + i * .22) + sin(t * .5 + i * 3) * w * .09, y = h * (.945 + i * .02), rc = css(mix([232, 90, 60], [20, 20, 50], .35 * p.night)); px(c, x - 5, y, 10, 5, rc); px(c, x - 4, y - 3, 2, 3, rc); px(c, x + 2, y - 3, 2, 3, rc); px(c, x - 9, y - 2 + (Math.floor(t * 4) % 2), 4, 3, rc); px(c, x + 5, y - 2 + (Math.floor(t * 4 + 1) % 2), 4, 3, rc); for (let j = 0; j < 3; j++) { px(c, x - 8 + j, y + 3 + j, 2, 1, rc); px(c, x + 6 - j, y + 3 + j, 2, 1, rc); } }
        const tx = ((t * .012 + .3) % 1.5 - .25) * w, ty = h * .34 + sin(t * .5) * h * .03, s = w * .13, sk = css(mix([110, 190, 130], [6, 30, 60], .2 + .45 * p.night)), flap = sin(t * 1.6) * .35;
        c.save(); c.translate(tx, ty); for (const [fx, fy, a, l] of [[.3, -.2, -1.1 + flap, .9], [.3, .2, 1.1 - flap, .9], [-.5, -.2, -2.3 - flap * .5, .5], [-.5, .2, 2.3 + flap * .5, .5]]) { c.save(); c.translate(s * fx, s * fy); c.rotate(a); c.beginPath(); c.ellipse(s * l * .5, 0, s * l * .55, s * .13, 0, 0, TAU); c.fillStyle = sk; c.fill(); c.restore(); }
        disc(c, s * .72, 0, s * .2, sk); disc(c, s * .8, -s * .07, s * .035, "#06122a"); c.beginPath(); c.ellipse(0, 0, s * .65, s * .46, 0, 0, TAU); c.fillStyle = css(mix([70, 130, 80], [6, 30, 60], .2 + .45 * p.night)); c.fill();
        for (const [px, py, pr] of [[0, 0, .2], [.32, -.12, .13], [.32, .12, .13], [-.3, -.13, .15], [-.3, .13, .15]]) disc(c, s * px, s * py, s * pr, css(mix([190, 170, 90], [10, 40, 60], .25 + .45 * p.night), .85)); c.restore();
        for (let i = 0; i < 6; i++) { const x = r() * w, y = h - ((t * (.025 + r() * .03) + r()) % 1) * h; for (let j = 0; j < 4; j++) { c.strokeStyle = "rgba(220,250,255,.45)"; c.lineWidth = 1; c.beginPath(); c.arc(x + sin(t * 3 + j) * 4 + j * 3, y + j * w * .03, w * (.004 + j % 3 * .003), 0, TAU); c.stroke(); } }
        if (p.night > .4) { for (let i = 0; i < 70; i++) glow(c, r() * w + sin(t * .4 + i) * 10, r() * h * .9 + cos(t * .5 + i) * 8, w * (.008 + r() * .016), [90, 255, 220], p.night * (.3 + .6 * Math.abs(sin(t * 1.3 + i))));
          for (let i = 0; i < 3; i++) { const x = w * (.22 + i * .31) + sin(t * .3 + i) * w * .05, y = h * (.2 + i % 2 * .24) + sin(t * .9 + i * 2) * h * .03, s = w * (.05 + i * .008), pul = 1 + sin(t * 2.2 + i) * .1; glow(c, x, y, s * 3, [220, 120, 255], .5 * p.night); c.beginPath(); c.ellipse(x, y, s * pul, s * .75 / pul, 0, Math.PI, TAU); c.fillStyle = "rgba(236,160,255,.72)"; c.fill(); c.strokeStyle = "rgba(240,190,255,.6)"; c.lineWidth = 1.4; for (let j = -3; j <= 3; j++) { c.beginPath(); c.moveTo(x + j * s * .26, y); for (let k = 1; k <= 6; k++) c.lineTo(x + j * s * .26 + sin(t * 2 + k + j) * s * .09, y + k * s * .3); c.stroke(); } } }
      },
    },
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + .5) / 16);
  function posterize(g, W, H) {                                 // палитра с дизерингом: ровные заливки распадаются на точки
    const im = g.getImageData(0, 0, W, H), d = im.data, STEP = 17;
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
      const th = BAYER[(y & 3) * 4 + (x & 3)];
      d[i] = Math.floor(d[i] / STEP + th) * STEP; d[i + 1] = Math.floor(d[i + 1] / STEP + th) * STEP; d[i + 2] = Math.floor(d[i + 2] / STEP + th) * STEP;
    }
    g.putImageData(im, 0, 0);
  }
  const FOCUS = { market: .38, karst: .56, city: .56, reef: .72 };   // что показывать в узком окне примерки

  function make(canvas) {
    const ctx = canvas.getContext("2d"), back = document.createElement("canvas"), low = document.createElement("canvas");
    const g = low.getContext("2d", { willReadFrequently: true });
    let key = "";
    return function draw(scene, hour, weather, t) {
      const s = SCENES[scene]; if (!s || !canvas.width || !canvas.height) return;
      const W = 230, ratio = canvas.height / canvas.width, H = Math.round(W * Math.max(1.6, Math.min(2.3, ratio)));
      const p = palette(hour, weather), k = `${scene}|${Math.round(hour * 12)}|${weather}|${H}`;
      if (k !== key) { key = k; back.width = low.width = W; back.height = low.height = H; s.still(back.getContext("2d"), W, H, p, hour); }
      g.drawImage(back, 0, 0);
      s.move(g, W, H, p, hour, t);
      if (p.wet) { const r = rng(8); for (let i = 0; i < 130; i++) { const x = r() * W * 1.2, y = ((r() + t * (.9 + r() * .5)) % 1) * H; for (let j = 0; j < 5; j++) { g.fillStyle = "rgba(200,230,255,.45)"; g.fillRect(Math.round(x - j * .4), Math.round(y + j * 2), 1, 2); } } }
      posterize(g, W, H);
      ctx.imageSmoothingEnabled = false;
      const sh = Math.min(H, Math.round(W * ratio)), sy = Math.round(Math.max(0, Math.min(H - sh, H * FOCUS[scene] - sh / 2)));
      ctx.drawImage(low, 0, sy, W, sh, 0, 0, canvas.width, canvas.height);
    };
  }
  window.LiveWalls = { make, has: (code) => Object.prototype.hasOwnProperty.call(SCENES, String(code).slice(8)) && String(code).startsWith('wp_live_'), list: [["market", "Ночной рынок", "夜市"], ["karst", "Река Лицзян", "漓江"], ["city", "Огни залива", "海湾灯火"], ["reef", "Коралловый риф", "珊瑚礁"]] };
}());
