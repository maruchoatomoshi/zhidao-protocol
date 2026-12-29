"use strict";
/* Ролик для родителей в стиле приложения: seek(t) — чистая функция времени.
   Экраны настоящие (стенд и клипы трейлера), участники вымышленные. Смены сцен — по долям «Sunrise.exe». */
const $ = (id) => document.getElementById(id), W = 1080, H = 1920;
const CAP = "/tools/promo_video/parents/captures/", OS = "/tools/promo_video/trailer/captures/clips/", APP = "/zhidao_v4/static/app/";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => cl((t - a) / (b - a)), out = (k) => 1 - (1 - k) ** 4, inn = (k) => k ** 3;
const io = (k) => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
const back = (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const BEAT = .53215, B = (n) => .046 + n * BEAT;
const beat = (t) => Math.exp(-((((t - .046) / BEAT) % 1 + 1) % 1) * 5);
const cues = []; const cue = (t, type, g = .6) => cues.push({ t, type, g }); window.CUES = cues;

const imgs = new Map(); let want = [];
function img(src) {
  if (!imgs.has(src)) { const i = new Image(); i.src = src; const e = { i, ok: false }; e.p = i.decode().then(() => { e.ok = true; }, () => console.error("нет картинки", src)); imgs.set(src, e); }
  const e = imgs.get(src); if (!e.ok) want.push(e.p); return e.ok ? e.i : null;
}
const LEN = { desk: 156, pass: 210, shelf: 195, shop: 576, "game-royale": 369, "game-agent": 302, "game-capture": 310, "game-table": 274, cases: 423, meetA: 228 };
const clip = (n, s) => `${OS}${n}/f${String(cl(Math.floor(s * 30), 0, LEN[n] - 1)).padStart(4, "0")}.jpg`;
const shot = (n) => CAP + n + ".png";

/* телефоны */
const phones = [0, 1, 2].map(() => { const el = document.createElement("div"); el.className = "phone"; const c = document.createElement("canvas"); c.width = 820; c.height = 1776; el.append(c, document.createElement("i")); $("phones").append(el); return { el, x: c.getContext("2d") }; });
function phone(n, src, { x = 540, y = 1150, s = 1.4, rx = 0, ry = 0, rz = 0, o = 1, z = 1 }) {
  const p = phones[n], i = img(src); if (!i || o <= .003) return;
  const h = i.width * 1776 / 820; p.x.drawImage(i, 0, 0, i.width, Math.min(h, i.height), 0, 0, 820, 1776 * Math.min(1, i.height / h));
  const st = p.el.style; st.visibility = "visible"; st.opacity = o; st.zIndex = z;
  st.transform = `translate(${x - 217}px,${y - 456}px) perspective(1800px) scale(${s}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
}

/* фоны */
const g = $("bg").getContext("2d"), fx = $("fx").getContext("2d");
function grad(cols, c = g) { const q = c.createLinearGradient(0, 0, 0, H); cols.forEach((v, i) => q.addColorStop(i / (cols.length - 1), v)); c.fillStyle = q; c.fillRect(0, 0, W, H); }
function glow(x, y, r, col, a = 1) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, "transparent"); g.globalAlpha = a; g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
function bubbles(t, a, n = 34, c = g) { for (let i = 0; i < n; i++) { const r = 8 + rnd(i) * 40, sp = 80 + rnd(i + 3) * 160, y = H + 60 - ((t * sp + rnd(i + 8) * 2600) % (H + 160)), x = rnd(i + 5) * W + Math.sin(t * 1.4 + i) * 30; const q = c.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r); q.addColorStop(0, "#fff"); q.addColorStop(.25, "#ffffff55"); q.addColorStop(.8, "#ffffff12"); q.addColorStop(1, "#ffffffc0"); c.globalAlpha = a * .8; c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.globalAlpha = 1; }
function rays(t, a, x = 860) { g.save(); g.translate(x, -200); for (let i = 0; i < 9; i++) { const an = .7 + i * .24 + Math.sin(t * .5 + i) * .04; g.globalAlpha = a * (.12 + .08 * Math.sin(t * 1.1 + i * 2)); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * 2600, Math.sin(an) * 2600); g.lineTo(Math.cos(an + .09) * 2600, Math.sin(an + .09) * 2600); g.fill(); } g.restore(); }
function twinkle(t, a, n = 80, c = g) { for (let i = 0; i < n; i++) { const r = 4 + rnd(i + 2) * 12, x = rnd(i + 11) * W, y = (rnd(i + 17) * H + t * 20 * rnd(i)) % H; c.globalAlpha = a * Math.abs(Math.sin(t * (1 + rnd(i) * 2) + i)); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); } c.globalAlpha = 1; }
function clouds(t, a, y0) { for (let i = 0; i < 4; i++) { const X = (i * 420 + t * (26 + i * 6)) % 1700 - 300, Y = y0 + rnd(i) * 180; g.globalAlpha = a; g.fillStyle = "#fff"; g.beginPath(); for (let j = 0; j < 5; j++) { const r = 40 + Math.sin(j * .75) * 52; g.moveTo(X + j * 70 + r, Y); g.arc(X + j * 70, Y, r, 0, 7); } g.fill(); } g.globalAlpha = 1; }
function wave(c, y, t, amp, ph = 0) { c.beginPath(); c.moveTo(0, H + 50); for (let x = 0; x <= W + 24; x += 24) c.lineTo(x, y + Math.sin(x * .008 + t * 3 + ph) * amp + Math.sin(x * .017 - t * 4) * amp * .45); c.lineTo(W, H + 50); c.closePath(); }
function ocean(t, y) { [["#38c6e8aa", 0, 0], ["#1493d0cc", 60, 2], ["#0a6bb0", 130, 4]].forEach(([c, d, ph]) => { g.fillStyle = c; wave(g, y + d, t, 24, ph); g.fill(); }); }
function fish(t, a) { for (let i = 0; i < 7; i++) { const d = i % 2 ? 1 : -1, x = ((t * (90 + rnd(i) * 80) * d + rnd(i + 3) * 1500) % 1400 + 1400) % 1400 - 160, y = 420 + rnd(i + 5) * 1300 + Math.sin(t * 2 + i) * 18, s = 22 + rnd(i + 7) * 26; g.save(); g.translate(x, y); g.scale(d, 1); g.globalAlpha = a; g.fillStyle = ["#ffb347", "#ff6f91", "#ffe066", "#8ff0ff"][i % 4]; g.beginPath(); g.ellipse(0, 0, s, s * .55, 0, 0, 7); g.moveTo(-s * .8, 0); g.lineTo(-s * 1.7, -s * .6); g.lineTo(-s * 1.7, s * .6); g.fill(); g.fillStyle = "#04213f"; g.beginPath(); g.arc(s * .5, -s * .1, s * .1, 0, 7); g.fill(); g.restore(); } }
function sparks(t, t0, x, y, n, sp = 1100) { const d = t - t0; if (d < 0 || d > 1.3) return; const col = ["#fff", "#ffe066", "#8ff0ff", "#ff8fb1"]; for (let i = 0; i < n; i++) { const a = rnd(i + t0) * 6.283, v = sp * (.25 + rnd(i + 50 + t0)), k = 1 - Math.exp(-d * 3), r = v * k / 1.6; fx.globalAlpha = (1 - d / 1.3) ** 1.5; fx.fillStyle = col[i % 4]; const X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r + 200 * d * d, q = 7 + rnd(i) * 14; fx.beginPath(); fx.moveTo(X, Y - q); fx.quadraticCurveTo(X, Y, X + q, Y); fx.quadraticCurveTo(X, Y, X, Y + q); fx.quadraticCurveTo(X, Y, X - q, Y); fx.quadraticCurveTo(X, Y, X, Y - q); fx.fill(); } fx.globalAlpha = 1; }
function disc(c, src, x, y, r, a, o = 1) { const i = img(src); if (!i) return; c.save(); c.globalAlpha = o; c.translate(x, y); c.rotate(a); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip(); c.drawImage(i, -r, -r, r * 2, r * 2); c.strokeStyle = "#e9fbff"; c.lineWidth = 8; c.stroke(); c.fillStyle = "#d9f4ffee"; c.beginPath(); c.arc(0, 0, r * .16, 0, 7); c.fill(); c.restore(); }
function sticker(src, x, y, w, rot, o = 1) { const i = img(src); if (!i || o <= 0) return; g.save(); g.globalAlpha = o; g.translate(x, y); g.rotate(rot); g.shadowColor = "#01213faa"; g.shadowBlur = 26; g.shadowOffsetY = 14; g.drawImage(i, -w / 2, -w * i.height / i.width / 2, w, w * i.height / i.width); g.restore(); }

/* тексты */
const texts = [];
function T(a, b, y, html, cls = "pill", how = "pop") { const el = document.createElement("div"); el.className = "t"; el.style.top = y + "px"; el.innerHTML = `<div class="${cls}"><span>${html}</span></div>`; $("texts").append(el); texts.push({ a, b, el, how }); }
function paintTexts(t) {
  for (const { a, b, el, how } of texts) {
    if (t < a || t > b) { el.style.opacity = 0; continue; }
    const k = seg(t, a, a + .45), z = inn(seg(t, b - .25, b)), e = back(k);
    el.style.opacity = how === "zh" ? .22 * out(k) * (1 - z) : cl(k * 3) * (1 - z);
    el.style.transform = how === "pop" ? `scale(${lerp(.4, 1, e) + beat(t) * .012}) rotate(${(1 - e) * -6}deg)` : how === "zh" ? `translateX(${(1 - out(k)) * 300 - (t - a) * 18}px)` : `translateY(${(1 - out(k)) * 90}px)`;
  }
}
const logo = new Image(); logo.src = APP + "assets/intro/logo.webp"; logo.className = "logo"; $("texts").append(logo);
function putLogo(x, y, s, o, ry = 0) { logo.style.opacity = o; logo.style.transform = `translate(${x - 360}px,${y - 360}px) perspective(1500px) scale(${s}) rotateY(${ry}deg)`; logo.style.filter = "drop-shadow(0 0 46px #aef0ff)"; }

/* ---- сцены: [начало в долях, длина, иероглиф, фраза, рисовалка] ---- */
const sky = (t) => { grad(["#1f7fe0", "#8fdcff", "#d9f7ff"]); rays(t, 1); clouds(t, .9, 420); ocean(t, 1560); bubbles(t, .8, 22); };
const sunset = (t) => { grad(["#3b2b8f", "#e0639a", "#ffb35c", "#ffe08a"]); glow(540, 1400, 620, "#fff2b0", .9); clouds(t, .45, 520); ocean(t, 1600); twinkle(t, .8, 30); };
const deep = (t) => { grad(["#0fa8d8", "#075b9c", "#021f48"]); rays(t, .9, 300); fish(t, .9); bubbles(t, 1, 40); };
const night = (t) => { grad(["#060b2e", "#132a66", "#2b63a8"]); twinkle(t, 1, 110); glow(540, 1100, 800, "#3a7dff", .45 + beat(t) * .2); };
const meadow = (t) => { grad(["#2f86e8", "#9ed8ff", "#e8f8ff"]); clouds(t, .95, 430); g.fillStyle = "#73c83a"; g.beginPath(); g.moveTo(0, 1640); g.quadraticCurveTo(360, 1430, 760, 1650); g.quadraticCurveTo(940, 1750, W, 1580); g.lineTo(W, H); g.lineTo(0, H); g.fill(); g.fillStyle = "#4ba427"; g.beginPath(); g.moveTo(0, 1800); g.quadraticCurveTo(600, 1640, W, 1810); g.lineTo(W, H); g.lineTo(0, H); g.fill(); bubbles(t, .6, 16); };

const ICON = (n) => APP + "os-1.9/nav-" + n + ".png";
const SCENES = [
  [8, 8, "欢迎", "Вся поездка —<br>в одном телефоне", (t, u) => { sky(t); const e = back(seg(u, 0, .7));
    phone(0, clip("desk", u * 1.1), { y: 1170 + (1 - e) * 1200, s: 1.46 + beat(t) * .012, ry: -14 + u * 6, rx: 4, rz: -2 + u * .6 }); }],
  [16, 8, "今天", "Расписание дня<br>всегда под рукой", (t, u) => { sunset(t); const e = out(seg(u, 0, .7));
    phone(0, shot("day"), { x: 540 + (1 - e) * 900, y: 1170, s: 1.44 + u * .012, ry: lerp(-80, -10, e) + u * 4, rz: 2 }); sticker(ICON("schedule"), 140, 1560 + Math.sin(t * 2) * 24, 230 * back(seg(u, .5, 1.1)), -.2); }],
  [24, 8, "点名", "Вожатые рядом:<br>переклички и объявления", (t, u) => { meadow(t); const e = back(seg(u, 0, .7)), k = io(seg(u, .5, 1.3));
    phone(0, shot("rollcall"), { x: lerp(540, 330, k), y: 1200 + (1 - e) * 1100, s: 1.2, ry: 18, rz: -4, z: u < 2.2 ? 3 : 1 }); phone(1, shot("notice"), { x: lerp(540, 750, k), y: 1180 + (1 - e) * 1300, s: 1.2, ry: -18, rz: 4, z: 2 }); }],
  [32, 8, "中文", "Китайский —<br>понемногу каждый день", (t, u) => { night(t); const k = out(seg(u, 0, .7)), f = seg(u, 1.9, 2.5);
    "龙海学友天书".split("").forEach((c, i) => { const a = t * .5 + i * 1.047; g.globalAlpha = .65; g.fillStyle = "#8ff0ff"; g.font = "700 110px 'Noto Sans CJK SC'"; g.textAlign = "center"; g.fillText(c, 540 + Math.cos(a) * 470, 1150 + Math.sin(a) * 620); g.globalAlpha = 1; });
    phone(0, f < .5 ? shot("chinese") : clip("game-royale", 8.2 + (u - 2.2)), { y: 1170, s: 1.42 * lerp(.4, 1, k) + beat(t) * .012, ry: f < .5 ? f * 180 : (f - 1) * 180, rz: -1.5 }); }],
  [40, 8, "游戏", "Игры, в которые<br>играют вместе", (t, u) => { night(t); ["agent", "capture", "royale", "spy", "outage", "cipher"].forEach((n, i) => { const a = t * .9 + i * 1.047; disc(g, APP + "os-1.9/cover-" + n + ".webp", 540 + Math.cos(a) * 500, 1150 + Math.sin(a) * 700, 118 * back(seg(u, i * .09, .6 + i * .09)), a * 2, .95); });
    const e = back(seg(u, .1, .8)), k = io(seg(u, .9, 1.7)); phone(0, clip("shelf", u * 1.3), { y: 1170, s: 1.3 * lerp(.2, 1, e), ry: Math.sin(t) * 6, z: 3 });
    phone(1, clip("game-agent", 6.6 + u), { x: lerp(540, 200, k), y: 1220, s: 1.02, ry: 26, o: k, z: 2 }); phone(2, clip("game-capture", 6.4 + u), { x: lerp(540, 880, k), y: 1220, s: 1.02, ry: -26, o: k, z: 2 }); }],
  [48, 8, "朋友", "Новые друзья<br>и общие пазлы", (t, u) => { sky(t); const e = out(seg(u, 0, .8));
    phone(0, clip("meetA", 1.5 + u * 1.45), { y: 1170, s: 1.44, ry: lerp(160, 8, e) - u * 3, o: seg(u, .2, .35), rz: -2 });
    for (let i = 0; i < 2; i++) sticker(ICON("events"), i ? 920 : 150, 720 + i * 700 + Math.sin(t * 2.3 + i) * 30, 200 * back(seg(u, .6 + i * .3, 1.2 + i * .3)), i ? .25 : -.2); }],
  [56, 8, "星星", "Участвуют — получают<br>звёзды и призы", (t, u) => { deep(t); const e = back(seg(u, 0, .7));
    phone(0, clip("shop", 6 + u * 2.2), { x: 310 - (1 - e) * 800, y: 1190, s: 1.2, ry: 16, rz: -5 }); phone(1, clip("cases", 5.2 + u * 2), { x: 770 + (1 - e) * 800, y: 1240, s: 1.2, ry: -16, rz: 5, z: 2 });
    for (let i = 0; i < 16; i++) { const y = ((t * (260 + rnd(i) * 200) + rnd(i + 4) * 2000) % 2200) - 150, x = rnd(i + 9) * W; g.save(); g.translate(x, y); g.rotate(t * 2 + i); g.fillStyle = "#ffd34f"; g.shadowColor = "#ffd34f"; g.shadowBlur = 24; g.font = `${50 + rnd(i) * 60}px sans-serif`; g.textAlign = "center"; g.fillText("★", 0, 0); g.restore(); } }],
  [64, 8, "日记", "Бумажный дневник<br>вожатый тоже оценит", (t, u) => { sunset(t); const e = back(seg(u, 0, .8));
    phone(0, shot("diary"), { y: 1170 - (1 - e) * 1500, s: 1.44 + u * .012, rz: lerp(-25, 2, e), ry: 8 - u * 4 }); sticker(ICON("rating"), 925, 1540 + Math.sin(t * 2) * 24, 230 * back(seg(u, .6, 1.2)), .2); }],
  [72, 8, "房间", "Своя комната<br>и соседи — в пропуске", (t, u) => { meadow(t); const e = out(seg(u, 0, .8)), f = seg(u, 1.6, 2.2);
    phone(0, f < .5 ? clip("pass", 4.6 + u) : shot("pass"), { x: 540 - (1 - e) * 900, y: 1170, s: 1.44, ry: (f < .5 ? f * 180 : (f - 1) * 180) + (1 - e) * 60, rz: -1.5 }); }],
];
const IN = B(8), OUT = B(80); window.DUR = +(B(94)).toFixed(2);
T(B(2), IN, 1180, "ZHIDAO Protocol", "big"); T(B(3), IN, 1390, "Приложение нашей поездки", "mid", "up"); T(B(4), IN, 1520, "на Хайнань", "mid", "up"); T(B(5), IN, 250, "海南", "zh", "up");
for (const [a, n, zh, cap] of SCENES) { T(B(a), B(a + n), 130, cap); }
T(B(58), B(64), 1800, "За деньги звёзды не купить", "note", "up");
T(B(82), 99, 1100, "Увидимся<br>на Хайнане!", "big"); T(B(84), 99, 1480, "3–18 января 2027", "mid", "up"); T(B(86), 99, 1640, "ZHIDAO Protocol", "mid", "up");

function intro(t) { deep(t); const up = io(seg(t, B(0), B(3))); grad(["#1f7fe0", "#8fdcff", "#d9f7ff"]); rays(t, 1, 540); clouds(t, .8, 260); ocean(t, lerp(-200, 1660, up)); bubbles(t, 1, 40);
  const e = back(seg(t, B(1), B(2.6))); putLogo(540, 720, lerp(.1, 1, e) + beat(t) * .015, seg(t, B(1), B(1.4)), (1 - e) * 120); }
function ending(t) { sunset(t); const u = t - OUT; const e = back(seg(u, 0, .8));
  ["agent", "capture", "royale", "spy", "outage", "cipher", "smuggle", "market"].forEach((n, i) => { const a = t * .7 + i * .785; disc(g, APP + "os-1.9/cover-" + n + ".webp", 540 + Math.cos(a) * 520 * e, 620 + Math.sin(a) * 440 * e, 86 * e, a * 2, .9); });
  putLogo(540, 620, lerp(.1, .86, e) + beat(t) * .015, seg(u, 0, .25), (1 - e) * -160); bubbles(t, .8, 30); }

/* переходы: по очереди волна, пузыри, диск, плитки */
function transitions(t) {
  fx.clearRect(0, 0, W, H);
  SCENES.map((s) => B(s[0])).concat(OUT).forEach((c, i) => {
    const k = seg(t, c - .3, c + .3); if (k <= 0 || k >= 1) return; const p = k < .5 ? io(k * 2) : 1 - io(k * 2 - 1), rise = k < .5;
    switch (i % 4) {
      case 0: { const y = rise ? lerp(H + 100, -120, p) : -120; fx.save(); if (rise) { wave(fx, y, t * 2, 50); fx.clip(); } else { const y2 = lerp(-120, H + 100, 1 - p); fx.beginPath(); fx.moveTo(0, y2); for (let x = 0; x <= W + 24; x += 24) fx.lineTo(x, y2 + Math.sin(x * .01 + t * 6) * 50); fx.lineTo(W, H + 200); fx.lineTo(0, H + 200); fx.clip(); } grad(["#8ff0ff", "#149bd8", "#054a86"], fx); bubbles(t * 3, 1, 40, fx); fx.restore(); break; }
      case 1: for (let j = 0; j < 130; j++) { const x = (j % 10) * 120 + (rnd(j) - .5) * 190 + 40, y = Math.floor(j / 10) * 160 + (rnd(j + 1) - .5) * 190, r = (80 + rnd(j + 3) ** 2 * 200) * cl(p * 1.8 - rnd(j + 2) * .7); if (r <= 1) continue; const q = fx.createRadialGradient(x - r * .35, y - r * .4, r * .04, x, y, r); q.addColorStop(0, "#ffffff"); q.addColorStop(.22, "#bdefff"); q.addColorStop(.78, ["#2aa6ea", "#1784d4", "#3fc4e8"][j % 3]); q.addColorStop(1, "#e4faff"); fx.fillStyle = q; fx.beginPath(); fx.arc(x, y, r, 0, 7); fx.fill(); } break;
      case 2: disc(fx, APP + "os-1.9/aero/sunrise-exe.webp", 540, rise ? lerp(2500, 960, p) : lerp(-700, 960, p), lerp(80, 1150, p), k * 9); break;
      default: { const cw = 180, ch = 160; for (let y = 0; y < 12; y++) for (let x = 0; x < 6; x++) { const v = cl(p * 1.8 - (x + y) * .05); if (v <= 0) continue; const q = fx.createLinearGradient(0, y * ch, 0, y * ch + ch); q.addColorStop(0, "#bff0ff"); q.addColorStop(.5, "#2aa6ea"); q.addColorStop(1, "#0a5aa8"); fx.fillStyle = q; fx.fillRect(x * cw + cw / 2 * (1 - v), y * ch + ch / 2 * (1 - v), cw * v + 1, ch * v + 1); } }
    }
  });
  SCENES.forEach(([a]) => sparks(t, B(a) + .12, 540, 1150, 46)); sparks(t, B(2), 540, 720, 90, 1300); sparks(t, B(81), 540, 620, 130, 1500); sparks(t, B(84), 540, 1100, 80);
  if (t < .3) { fx.globalAlpha = 1 - t / .3; fx.fillStyle = "#fff"; fx.fillRect(0, 0, W, H); fx.globalAlpha = 1; }
}
function frame(t) {
  for (const p of phones) p.el.style.visibility = "hidden"; logo.style.opacity = 0;
  const s = SCENES.find(([a, n]) => t >= B(a) && t < B(a + n));
  if (s) { const u = t - B(s[0]); s[4](t, u); g.save(); g.globalAlpha = .3 * out(seg(u, 0, .6)); g.fillStyle = "#fff"; g.font = "700 300px 'Noto Sans CJK SC'"; g.textAlign = "center"; g.fillText(s[2], 540 + (1 - out(seg(u, 0, .8))) * 400 - u * 14, 640); g.restore(); }
  else if (t < IN) intro(t); else ending(t);
  paintTexts(t); transitions(t);
}
window.seek = async (t) => { for (let i = 0; i < 4; i++) { want = []; frame(t); if (!want.length) break; await Promise.all(want); } if (imgs.size > 220) for (const k of [...imgs.keys()].slice(0, 100)) if (k.includes("/clips/")) imgs.delete(k); };

cue(B(1), "bubble", .6); cue(B(2), "chime", .5); for (const [a] of SCENES) { cue(B(a) - .3, "whoosh", .55); cue(B(a) + .12, "pop", .45); } cue(B(80) - .3, "whoosh", .7); cue(B(81), "ding", .5); cue(B(58), "ding", .4);
window.ready = (async () => { await Promise.all([document.fonts.load("700 70px cond", "Дa"), document.fonts.load("bold 40px pt", "Дa"), logo.decode()]); await document.fonts.ready; await window.seek(0); })();
