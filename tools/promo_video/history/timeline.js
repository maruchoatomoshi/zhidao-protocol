"use strict";
/* История ZHIDAO Protocol: seek(t) — чистая функция времени, кадр зависит только от t.
   Все экраны в телефонах — настоящие версии приложения из истории git (см. README). */
const $ = (id) => document.getElementById(id), W = 1920, HH = 1080, CAP = "/tools/promo_video/history/captures/";
const OS = "/tools/promo_video/trailer/captures/clips/";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => cl((t - a) / (b - a));
const io = (k) => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, out = (k) => 1 - (1 - k) ** 4, inn = (k) => k ** 3;
const back = (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k)))})`;
window.DUR = 112;
const cues = []; const cue = (t, type, vol = .6) => cues.push({ t, type, g: vol });

/* ---- картинки ---- */
const imgs = new Map(); let want = [];
function img(src) {
  if (!imgs.has(src)) { const i = new Image(); i.src = src; const e = { i, ok: false }; e.p = i.decode().then(() => { e.ok = true; }, () => console.error("нет картинки", src)); imgs.set(src, e); }
  const e = imgs.get(src); if (!e.ok) want.push(e.p); return e.ok ? e.i : null;
}
const stamps = {}, S = (n) => CAP + n + ".png";
const s1clip = (n, t) => { const a = stamps[n]; let i = 0; while (i + 1 < a.length && a[i + 1] <= t) i++; return `${CAP}clips/${n}/${String(i).padStart(4, "0")}.jpg`; };
const LEN = { desk: 156, pass: 210, shelf: 195, shop: 576, "game-royale": 369, "game-agent": 302, "game-capture": 310, "game-table": 274, workshop: 161, cases: 423, meetA: 228 };
const osclip = (n, t) => `${OS}${n}/f${String(cl(Math.floor(t * 30), 0, LEN[n] - 1)).padStart(4, "0")}.jpg`;

/* ---- элементы ---- */
const phones = {};
function phone(name) {
  const el = document.createElement("div"); el.className = "phone"; const c = document.createElement("canvas"); c.width = 410; c.height = 888; el.append(c, document.createElement("i")); $("phones").append(el);
  return phones[name] = { el, c, x: c.getContext("2d") };
}
for (const n of ["a", "b", "c", "d", "e", ...Array.from({ length: 9 }, (_, i) => "r" + i)]) phone(n);
/* draw: k — доля второго экрана, how: diag | water | flip */
function draw(p, a, b, k = 0, how = "diag") {
  const { x } = phones[p], A = img(a), B = b && k > 0 ? img(b) : null; x.globalAlpha = 1;
  if (A) x.drawImage(A, 0, 0, 410, 888);
  if (!B) return; if (k >= 1) { x.drawImage(B, 0, 0, 410, 888); return; }
  x.save(); x.beginPath();
  if (how === "diag") { const d = lerp(-300, 1300, k); x.moveTo(0, 0); x.lineTo(410, 0); x.lineTo(410, d - 200); x.lineTo(0, d + 100); x.clip(); x.drawImage(B, 0, 0, 410, 888); x.restore(); x.save(); x.shadowColor = "#fff"; x.shadowBlur = 40; x.strokeStyle = "#fffbe0"; x.lineWidth = 9; x.beginPath(); x.moveTo(-20, d + 115); x.lineTo(430, d - 215); x.stroke(); }
  x.restore();
}
function drawAt(p, src, yTop) { const { x } = phones[p], B = img(src); if (!B) return; const y = cl(yTop, 0, 888); x.save(); x.beginPath(); x.rect(0, y, 410, 888 - y); x.clip(); x.drawImage(B, 0, 0, 410, 888); x.restore(); }
function pose(p, { x, y = 500, s = 1, rx = 0, ry = 0, rz = 0, o = 1, glow = "#0000", rim = "#5c6b86", z = 1, blur = 0 }) {
  const st = phones[p].el.style; if (o <= .003) return; st.visibility = "visible"; st.opacity = o; st.zIndex = z; st.setProperty("--glow", glow); st.setProperty("--rim", rim); st.filter = blur > .2 ? `blur(${blur}px)` : "";
  st.transform = `translate(${x - 217}px,${y - 456}px) perspective(1700px) scale(${s}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
}
const texts = [];
/* текст живёт от a до b; how — способ появления */
function T(a, b, cls, x, y, html, { how = "up", col = "", w } = {}) {
  const el = document.createElement("div"); el.className = "t " + cls; el.style.left = x + "px"; el.style.top = y + "px"; if (w) el.style.width = w + "px"; if (col) el.style.cssText += ";" + col;
  if (how === "type") { el.dataset.full = html; } else el.innerHTML = html; $("texts").append(el); texts.push({ a, b, el, how, html }); return el;
}
function paintTexts(t) {
  for (const q of texts) {
    const { a, b, el, how, html } = q; if (t < a || t > b) { el.style.opacity = 0; continue; }
    const k = seg(t, a, a + .55), z = seg(t, b - .35, b), e = out(k); let tf = "", o = e * (1 - z), f = "", sh = "";
    if (how === "up") tf = `translateY(${(1 - e) * 60 - inn(z) * 40}px)`;
    if (how === "left") tf = `translateX(${(1 - e) * -140 + inn(z) * -160}px) skewX(${(1 - e) * 14}deg)`;
    if (how === "pop") tf = `scale(${lerp(1.7, 1, e) - z * .15})`;
    if (how === "type") { const n = Math.floor(seg(t, a, a + html.length * .055) * html.length); el.textContent = html.slice(0, n) + (Math.floor(t * 2.4) % 2 || n < html.length ? "█" : " "); o = 1 - z; }
    if (how === "glitch") { const j = k < 1 || z > 0 ? (rnd(Math.floor(t * 30)) - .5) * 46 : (rnd(Math.floor(t * 12)) > .93 ? 10 : 0); tf = `translateX(${j}px)`; o = (k < 1 && rnd(Math.floor(t * 30) + 5) < .3 ? .3 : 1) * (1 - z); sh = `${4 + Math.abs(j) / 2}px 0 #ff1f3f,${-4 - Math.abs(j) / 2}px 0 #19d8ff`; }
    if (how === "blur") { f = `blur(${(1 - e) * 24 + z * 18}px)`; tf = `scale(${lerp(1.12, 1, e)})`; }
    el.style.opacity = o; el.style.transform = tf; el.style.filter = f; el.style.textShadow = sh || (t > 58.8 && t < 76.2 ? "0 4px 26px #03406ecc,0 2px 5px #03406e88" : t > 76 && t < 94 ? "0 5px 30px #000c" : "");
  }
}
const logo = (src, w) => { const i = new Image(); i.src = src; i.className = "logo"; i.style.width = w + "px"; $("texts").append(i); return i; };
const red = logo(CAP + "logo-red.png", 760), blue = logo("/zhidao_v4/static/app/assets/intro/logo.webp", 760);
function put(el, x, y, s, o, ry = 0, f = "") { el.style.opacity = o; el.style.transform = `translate(${x - 380}px,${y - (el.height || 760) / 2}px) perspective(1600px) scale(${s}) rotateY(${ry}deg)`; el.style.filter = f; }

/* ---- фоны ---- */
const g = $("bg").getContext("2d"), fx = $("fx").getContext("2d");
function grad(top, bot, c = g) { const q = c.createLinearGradient(0, 0, 0, HH); q.addColorStop(0, top); q.addColorStop(1, bot); c.fillStyle = q; c.fillRect(0, 0, W, HH); }
function glow(x, y, r, col, a = 1, c = g) { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, "transparent"); c.globalAlpha = a; c.fillStyle = q; c.fillRect(0, 0, W, HH); c.globalAlpha = 1; }
function grid(t, col) { g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); const o = (t * 40) % 80; for (let x = -80; x < W + 80; x += 80) { g.moveTo(x + o, 0); g.lineTo(x + o, HH); } for (let y = -80; y < HH + 80; y += 80) { g.moveTo(0, y + o); g.lineTo(W, y + o); } g.stroke(); }
const KAN = "知道协议龙北京数据网络红信号系统代码天地人学习";
function rain(t, col, a) { g.font = "700 26px 'Noto Sans CJK SC'"; g.textAlign = "center"; for (let i = 0; i < 48; i++) { const x = i * 41 + 14, sp = 120 + rnd(i) * 260, len = 8 + Math.floor(rnd(i + 90) * 12), h = ((t * sp + rnd(i + 40) * 2400) % (HH + 700)); for (let j = 0; j < len; j++) { const y = h - j * 32; if (y < -30 || y > HH + 30) continue; g.globalAlpha = a * (1 - j / len) * (.35 + rnd(i + 7) * .65); g.fillStyle = j ? col : "#ffd9c0"; g.fillText(KAN[Math.floor(rnd(i * 31 + j + Math.floor(t * 3 + j)) * KAN.length)], x, y); } } g.globalAlpha = 1; }
function bubbles(t, a, c = g, n = 46) { for (let i = 0; i < n; i++) { const r = 6 + rnd(i) * 34, sp = 50 + rnd(i + 3) * 120, y = HH + 60 - ((t * sp + rnd(i + 8) * 1500) % (HH + 140)), x = rnd(i + 5) * W + Math.sin(t * 1.3 + i) * 26; const q = c.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r); q.addColorStop(0, "#fff"); q.addColorStop(.25, "#ffffff55"); q.addColorStop(.8, "#ffffff10"); q.addColorStop(1, "#ffffffb0"); c.globalAlpha = a * .75; c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.globalAlpha = 1; }
function rays(t, a) { g.save(); g.translate(W * .7, -260); for (let i = 0; i < 9; i++) { const an = 1.05 + i * .14 + Math.sin(t * .4 + i) * .03; g.globalAlpha = a * (.10 + .07 * Math.sin(t * .9 + i * 2)); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * 2400, Math.sin(an) * 2400); g.lineTo(Math.cos(an + .06) * 2400, Math.sin(an + .06) * 2400); g.fill(); } g.restore(); }
function stars(t, a, n = 120, c = g) { for (let i = 0; i < n; i++) { c.globalAlpha = a * (.3 + .7 * Math.abs(Math.sin(t * (.6 + rnd(i)) + i))); c.fillStyle = "#cfeeff"; const r = 1 + rnd(i + 2) * 2.4; c.beginPath(); c.arc((rnd(i + 11) * W + t * 8 * rnd(i)) % W, rnd(i + 17) * HH, r, 0, 7); c.fill(); } c.globalAlpha = 1; }
function cover(src, zoom = 1, a = 1, blur = 0, py = .5) { const i = img(src); if (!i) return; const s = Math.max(W / i.width, HH / i.height) * zoom, w = i.width * s, h = i.height * s; g.save(); g.globalAlpha = a; if (blur) g.filter = `blur(${blur}px)`; g.drawImage(i, (W - w) / 2, (HH - h) * py, w, h); g.restore(); }
function sparks(t, t0, x, y, n, col, sp = 900, c = fx) { const d = t - t0; if (d < 0 || d > 1.6) return; for (let i = 0; i < n; i++) { const a = rnd(i + t0) * 6.283, v = sp * (.25 + rnd(i + 50 + t0)), k = 1 - Math.exp(-d * 3), r = v * k / 1.6; c.globalAlpha = (1 - d / 1.6) ** 1.5; c.strokeStyle = Array.isArray(col) ? col[i % col.length] : col; c.lineWidth = 2 + rnd(i) * 4; const X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r + 120 * d * d; c.beginPath(); c.moveTo(X, Y); c.lineTo(X - Math.cos(a) * 40 * (1 - k + .08), Y - Math.sin(a) * 40 * (1 - k + .08)); c.stroke(); } c.globalAlpha = 1; }
function ring(t, t0, x, y, col, c = fx) { const d = (t - t0) / 1.1; if (d < 0 || d > 1) return; c.globalAlpha = (1 - d) ** 2; c.strokeStyle = col; c.lineWidth = 26 * (1 - d) + 2; c.beginPath(); c.arc(x, y, out(d) * 1100, 0, 7); c.stroke(); c.globalAlpha = 1; }
const beatA = (t) => { const p = ((t - 4.02) / .47619) % 1; return t > 4 && t < 44 ? Math.exp(-p * 5) : 0; };
const beatB = (t) => { const p = ((t - 50.046) / .53215) % 1; return t > 62 && t < 106 ? Math.exp(-p * 5) : 0; };

/* ---- тексты ---- */
const R = "color:#ff4a55", G = "color:#ffd34f";
T(.7, 3.9, "m", 560, 470, "23 марта 2026", { how: "type", col: "color:#5b7089" });
T(1.6, 3.95, "m", 560, 530, "$ Create index.html", { how: "type", col: "font-size:56px;color:#7ff0ff" });
T(4.5, 7.6, "h", 150, 360, "Всё началось<br>с одной страницы");
T(7.7, 9.3, "h", 150, 360, "День второй", { how: "left", col: G }); T(7.9, 9.3, "s", 154, 500, "Появилась погода в Пекине");
T(9.4, 11.2, "h", 150, 360, "День пятый", { how: "left", col: G }); T(9.6, 11.2, "s", 154, 500, "Баллы, расписание и новости");
T(13.2, 18.4, "h", 150, 330, "Проснулся<br>дракон", { how: "glitch" }); T(13.8, 18.4, "s", 154, 600, "30 марта. У проекта появилось лицо", { col: "color:#ffb3a8" });
T(21.7, 26.7, "h c", 0, 44, "Выбери свой путь", { how: "pop", w: W });
T(22.3, 26.7, "h", 110, 470, "Киберпанк", { how: "left", col: R + ";font-size:88px" }); T(22.8, 26.7, "h", 1430, 480, "Приключение", { how: "up", col: "color:#4a2f00;font-size:74px" });
["Рейтинг", "Магазин", "Кейсы", "Поручения", "Импланты"].forEach((w, i) => T(27.5 + i * 1.29, 28.72 + i * 1.29 + (i === 4 ? .5 : 0), "h", 140, 380, w, { how: "left", col: "font-size:150px" }));
T(27.5, 34, "s", 146, 580, "Весна 2026. Страница стала игрой", { col: "color:#ffb3a8" });
T(35.6, 43.9, "h", 130, 330, "Первый босс:<br>Архитектор", { how: "glitch" }); T(36.6, 43.9, "s", 134, 600, "Бой для целой команды", { col: "color:#ffb3a8" });
T(45, 47.4, "m", 420, 400, "27 мая. База данных исчезла", { how: "type", col: "font-size:62px;color:#ff5a66" }); T(46.2, 47.4, "m", 420, 500, "users = 0", { how: "type", col: "font-size:62px;color:#7a8698" });
T(47.6, 49.9, "m", 420, 400, "9 июня. Сервер встал ещё раз", { how: "type", col: "font-size:62px;color:#ff5a66" }); T(48.9, 51.1, "m", 420, 500, "Собираем заново...", { how: "type", col: "font-size:62px;color:#8ff0b8" });
T(51.5, 55.6, "h c", 0, 130, "59 ребят одновременно", { how: "blur", w: W, col: "font-size:140px" }); T(52.4, 55.6, "s c", 0, 320, "29 июня. Первый настоящий запуск", { w: W }); T(53.3, 55.6, "h c", 0, 440, "Ни одного сбоя", { how: "pop", w: W, col: "color:#8ff0b8;font-size:92px" });
T(56, 58.9, "h", 150, 360, "Поездка окончена", { col: "color:#fff" }); T(56.4, 58.9, "s", 154, 510, "26 июля. Пекин ушёл в архив", { col: "color:#9fb0c8" });
T(59.3, 61.9, "h", 150, 360, "Но был черновик", { how: "blur" }); T(59.7, 61.9, "s", 154, 510, "Морская тема, спрятанная ещё в июне");
T(62.6, 66.6, "zh c", 0, 170, "海南", { how: "blur", w: 1250, col: "color:#ffffff" }); T(62.2, 66.6, "h c", 0, 520, "ХАЙНАНЬ", { how: "pop", w: 1250, col: "font-size:190px;letter-spacing:14px" }); T(63, 66.6, "s c", 0, 750, "3 сентября. Второй сезон, всё с нуля", { w: 1250 });
T(66.9, 71.2, "h", 130, 350, "Карта, кейсы,<br>коллекция", { how: "left" });
T(71.5, 76.2, "h", 130, 330, "Привет<br>из двухтысячных", { how: "left", col: "font-size:98px" }); T(72, 76.2, "s", 134, 600, "28 сентября. Стиль старых окон");
T(77, 81.6, "h c", 0, 40, "ZHIDAO OS 1.9", { how: "pop", w: W, col: "font-size:130px" });
T(81.9, 85.9, "h", 120, 340, "Целая система<br>в телефоне", { how: "left" }); T(82.4, 85.9, "s", 124, 610, "Декабрь. Капсулы, магазин, игры");
T(86.2, 93.8, "h c", 0, 48, "Игры, в которые играют вместе", { how: "up", w: W, col: "font-size:96px" });
[[95.4, "9 месяцев", "от первой строки"], [97.4, "1 734 изменения", "в коде"], [99.4, "944 проверки", "следят, чтобы ничего не сломалось"]].forEach(([a, n, s], i) => { T(a, a + 1.95, "num c", 0, 34, n, { how: "pop", w: W, col: G }); T(a + .15, a + 1.95, "s c", 0, 196, s, { w: W }); });
T(101.4, 104.1, "h c", 0, 170, "И всё это один проект", { how: "blur", w: W });
T(106.2, 111.6, "h c", 0, 740, "ZHIDAO Protocol", { how: "blur", w: W, col: "font-size:150px;letter-spacing:4px" }); T(107.2, 111.6, "s c", 0, 930, "Хайнань. 3 января 2027", { w: W, col: "color:#bfe9ff;letter-spacing:3px" });

/* ---- лента: дата и число изменений на эту дату (git rev-list --count) ---- */
const HUD = [[4.2, "23 марта", 9], [7.7, "24 марта", 20], [9.4, "27 марта", 102], [11.2, "30 марта", 143], [18.6, "Апрель", 256], [27.2, "Май", 476], [44, "27 мая", 476], [47.6, "9 июня", 655], [51.4, "29 июня", 1086], [56, "26 июля", 1180], [59, "24 июня", 979], [62, "3 сентября", 1185], [66.9, "9 сентября", 1252], [71.4, "28 сентября", 1393], [76.4, "14 декабря", 1512], [86, "29 декабря", 1734]];
function hud(t) {
  const el = $("hud"), i = HUD.findLastIndex((h) => h[0] <= t), o = seg(t, 4.4, 5) * (1 - seg(t, 94, 94.6)); el.style.opacity = t === 43.97 ? 0 : o; if (i < 0 || !o) return; const h = HUD[i], p = HUD[Math.max(0, i - 1)];
  const draft = t >= 59 && t < 62, n = Math.round(lerp(p[2], h[2], out(seg(t, h[0], h[0] + 1))));
  el.children[0].textContent = h[1]; el.children[1].textContent = "Изменений в коде: " + (draft ? 1180 : n).toLocaleString("ru-RU"); el.children[1].style.opacity = draft ? .4 : 1;
  el.children[3].style.width = lerp(0, 1728, (t - 4) / 90) + "px"; const acc = t < 7.7 ? "#4fd8ff" : t < 11 ? "#ffd34f" : t < 56 ? "#ff3b48" : t < 59 ? "#9fb0c8" : "#58f6e0"; el.style.setProperty("--acc", acc); el.style.color = t > 59.8 && t < 76 ? "#043a5e" : "#fff"; el.children[2].style.background = t > 59.8 && t < 76 ? "#043a5e40" : "#ffffff30";
}

/* ---- сцены ---- */
const RED = "#ff2a3a77", GOLD = "#ffcf4a66", SEA = "#ffffff88", TEAL = "#38d8ff88";
function start(t) { // 0-11: курсор, страница, золото
  grad("#03050c", "#070b18"); if (t < 4) { glow(960, 540, 700, "#0b2a4a", .5 * seg(t, 0, 2)); return; }
  const k = seg(t, 7.55, 8.2), gold = io(k); grad(mix([6, 16, 38], [24, 17, 4], gold), mix([4, 7, 18], [6, 5, 10], gold)); grid(t, gold > .5 ? "#ffcf4a14" : "#4fd8ff18"); glow(1350, 500, 820, gold > .5 ? "#a8780f" : "#0f6ea8", .42 + beatA(t) * .12);
  const e = back(seg(t, 4.05, 5)), z = seg(t, 10.9, 11.2);
  if (t < 9.3) draw("a", S("60ed957"), S("1868f0b"), io(seg(t, 7.55, 8.3))); else draw("a", S("1868f0b"), S("b4cc8a9"), io(seg(t, 9.3, 10)));
  pose("a", { x: 1370, y: 480, s: .94 * lerp(.1, 1, e) + beatA(t) * .008, ry: lerp(-70, -16 + Math.sin(t) * 3, out(seg(t, 4.05, 5.4))) + io(k) * 0, rx: 3, rz: 1.5, o: seg(t, 4, 4.1) * (1 - z), glow: gold > .5 ? GOLD : "#38b8ff66" });
}
function dragon(t) { // 11-18.6
  grad("#1a0206", "#050208"); rain(t, "#ff2a3a", .55); const e = seg(t, 11.2, 11.9), m = io(seg(t, 12.7, 13.4)); glow(lerp(960, 1370, m), 500, 900, "#c4101f", .45 + beatA(t) * .25);
  put(red, lerp(960, 1370, m), lerp(500, 330, m), lerp(lerp(3.4, 1.12, out(e)), .5, m) + beatA(t) * .02, (1 - seg(t, 13.0, 13.4)), (1 - out(e)) * 40, `drop-shadow(0 0 ${30 + beatA(t) * 40}px #ff2a3a)`);
  const q = seg(t, 13, 13.8); const src = t < 15.4 ? S("5e07f94") : s1clip("matrix", (t - 15.4) % 3.6); if (t < 15.4) draw("a", src); else draw("a", S("5e07f94"), src, io(seg(t, 15.4, 16)));
  pose("a", { x: 1370, y: 480, s: lerp(1.7, .94, out(q)) + beatA(t) * .01, ry: lerp(30, -14, out(q)) + Math.sin(t * .9) * 4, rx: 2, o: q > 0 ? out(q) * (1 - seg(t, 18.4, 18.65)) : 0, glow: RED, rim: "#7a1420" });
}
function path(t) { // 18.6-27
  const k = io(seg(t, 21.4, 22.3)), z = io(seg(t, 26.4, 27.1)); grad("#0a0508", "#030206"); rain(t, "#ff2a3a", .3 * (1 - k));
  const half = W / 2 * k; g.save(); g.beginPath(); g.moveTo(W / 2 - half, 0); g.lineTo(W / 2 + 60, 0); g.lineTo(W / 2 - 60, HH); g.lineTo(W / 2 - half, HH); g.closePath(); if (k > 0) { g.clip(); grad("#4a0710", "#12020a"); rain(t, "#ff4a55", .6); glow(520, 560, 700, "#ff2a3a", .3 + beatA(t) * .15); } g.restore();
  g.save(); g.beginPath(); g.moveTo(W / 2 + 60, 0); g.lineTo(W / 2 + half + 60, 0); g.lineTo(W / 2 + half + 60, HH); g.lineTo(W / 2 - 60, HH); g.closePath(); if (k > 0) { g.clip(); grad("#f1d99a", "#8a6420"); glow(1400, 500, 760, "#fff6d0", .75); for (let i = 0; i < 40; i++) { g.globalAlpha = .5 + .5 * Math.sin(t * 2 + i); g.fillStyle = "#fff8dc"; const x = 980 + rnd(i) * 940, y = (HH + 20 - ((t * (30 + rnd(i + 1) * 60) + rnd(i + 2) * 1100) % 1120)), r = 3 + rnd(i + 3) * 7; g.beginPath(); g.moveTo(x, y - r * 2); g.quadraticCurveTo(x, y, x + r * 2, y); g.quadraticCurveTo(x, y, x, y + r * 2); g.quadraticCurveTo(x, y, x - r * 2, y); g.quadraticCurveTo(x, y, x, y - r * 2); g.fill(); } g.globalAlpha = 1; } g.restore();
  if (k > 0 && k < 1) { g.strokeStyle = "#fff"; g.shadowColor = "#fff"; g.shadowBlur = 40; g.lineWidth = 8 * (1 - k) + 2; g.beginPath(); g.moveTo(W / 2 + 60, 0); g.lineTo(W / 2 - 60, HH); g.stroke(); g.shadowBlur = 0; }
  const e = back(seg(t, 18.65, 19.5)), y = 604, o = 1 - seg(t, 26.7, 27.05);
  draw("a", S("path")); pose("a", { x: 960, y: 770, s: 1.75 * lerp(.6, 1, e), ry: lerp(-90, 0, e), o: e * (1 - seg(t, 21.5, 21.8)), glow: "#ffffff33", z: 3 });
  if (k > 0) { draw("b", S("a02d331_home")); draw("c", S("s1_home_genshin-light")); pose("b", { x: lerp(960, 760, k) - z * 900, y: y + 10, s: .84, ry: lerp(0, 18, k) + Math.sin(t) * 3, rz: -3 * k, o: o * seg(t, 21.4, 21.7), glow: RED, rim: "#7a1420", z: 2 }); pose("c", { x: lerp(960, 1165, k) + z * 900, y: y + 10, s: .84, ry: lerp(0, -18, k) - Math.sin(t) * 3, rz: 3 * k, o: o * seg(t, 21.4, 21.7), glow: "#fff0b066", rim: "#d8b260", z: 2 }); }
}
const CAR = ["rating", "shop", "casino", "contracts", "implants"].map((n) => S("a02d331_" + n));
function carousel(t) { // 27-34
  grad("#160308", "#040208"); rain(t, "#ff2a3a", .4); glow(1300, 520, 900, "#a80f1c", .4 + beatA(t) * .2);
  const u = (t - 27.45) / 1.29, i = Math.floor(cl(u, 0, 4)), pos = cl(i + io(cl((u - i - .72) / .28)), 0, 4), z = inn(seg(t, 33.75, 34.5)), e = out(seg(t, 26.9, 27.7));
  "abcde".split("").forEach((p, n) => { const d = n - pos, a = d * .72; draw(p, n === 2 && t > 29.8 ? s1clip("casino", (t - 29.8) * 2.1) : CAR[n]); const front = n === 4; pose(p, { x: 1330 + Math.sin(a) * 620 * (1 + z), y: 490 + (1 - e) * 700 + Math.abs(d) * 14, s: (.6 + .36 * Math.cos(a)) * (front ? 1 + z * 5 : 1 - z * .5), ry: -d * 38, o: cl(d < 0 ? 1.15 + d * 1.1 : 1.9 - d * .62) * (front ? 1 - seg(t, 34.2, 34.5) : 1 - seg(t, 33.7, 34)), z: 20 - Math.round(Math.abs(d) * 4), blur: Math.max(0, Math.abs(d) - .8) * 3, glow: Math.abs(d) < .5 ? RED : "#0000", rim: "#7a1420" }); });
}
function boss(t) { // 34.4-44
  const sh = beatA(t) * 7 * seg(t, 35.5, 36), src = s1clip("event", ((t - 34.4) % 5.7)); g.fillStyle = "#000"; g.fillRect(0, 0, W, HH); g.save(); g.translate((rnd(Math.floor(t * 30)) - .5) * sh, (rnd(Math.floor(t * 30) + 9) - .5) * sh); cover(src, 1.12 + (t - 34) * .012, .75, 16, .42); g.restore();
  g.fillStyle = "#12000366"; g.fillRect(0, 0, W, HH); glow(1370, 480, 800, "#ff1a2a", .25 + beatA(t) * .3); for (let i = 0; i < 60; i++) { const y = HH - ((t * (80 + rnd(i) * 200) + rnd(i + 1) * 1200) % 1150), x = rnd(i + 2) * W + Math.sin(t * 2 + i) * 30; g.globalAlpha = .8 * rnd(i + 4); g.fillStyle = i % 3 ? "#ff5a2a" : "#ffd34f"; g.fillRect(x, y, 3 + rnd(i) * 5, 3 + rnd(i) * 5); } g.globalAlpha = 1;
  const e = back(seg(t, 34.5, 35.4)); draw("a", src); pose("a", { x: 1370 + (rnd(Math.floor(t * 30) + 3) - .5) * sh, y: 485, s: .97 * lerp(1.8, 1, e) + beatA(t) * .012, ry: -12 + Math.sin(t * .8) * 5, rx: 3, o: seg(t, 34.4, 34.7), glow: "#ff2a3aaa", rim: "#a01828" });
}
function crash(t) { // 44-51.3
  g.fillStyle = "#020306"; g.fillRect(0, 0, W, HH); const n = Math.floor(t * 15); if (t < 50) for (let i = 0; i < 7; i++) { g.globalAlpha = .12 * rnd(n + i); g.fillStyle = i % 2 ? "#ff2a3a" : "#19d8ff"; g.fillRect(0, rnd(n * 3 + i) * HH, W, 2 + rnd(n + i * 7) * 14); } g.globalAlpha = 1;
  const im = img(CAP + "crash.png"); if (im && t < 46.4) { const cw = 120, ch = 108; for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) { const d = Math.max(0, t - 44.02 - Math.hypot(x - 11, y - 4.5) * .055 - rnd(x * 17 + y) * .12), v = d * d; if (d > 1.7) continue; g.save(); g.translate(x * cw + 60 + (x - 11) * 60 * d, y * ch + 54 + 900 * v - 120 * d); g.rotate((rnd(x + y * 31) - .5) * 5 * d); g.globalAlpha = 1 - seg(d, 1, 1.7); g.drawImage(im, x * cw, y * ch, cw, ch, -60, -54, cw, ch); g.restore(); } g.globalAlpha = 1; }
  const p = seg(t, 49.3, 51.2); if (p > 0) { g.strokeStyle = "#8ff0b8"; g.lineWidth = 3; g.strokeRect(420, 610, 1080, 30); g.fillStyle = "#8ff0b8"; for (let i = 0; i < Math.floor(p * 36); i++) g.fillRect(426 + i * 29.8, 616, 24, 18); }
}
function launch(t) { // 51.2-56
  grad("#04121c", "#02060c"); glow(960, 420, 900, "#0f7a5c", .4); let n = 0; for (let r = 0; r < 4; r++) for (let i = 0; i < 15; i++) { if (n >= 59) break; const x = 150 + i * 116, y = 670 + r * 82, a = seg(t, 51.4 + rnd(n) * 1.6, 51.65 + rnd(n) * 1.6), s = back(a); g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a * .95; g.fillStyle = "#8ff0b8"; g.shadowColor = "#8ff0b8"; g.shadowBlur = 18; g.beginPath(); g.roundRect(-15, -27, 30, 54, 6); g.fill(); g.shadowBlur = 0; g.fillStyle = "#04121c"; g.fillRect(-11, -20, 22, 36); g.fillStyle = "#ff3b48"; g.beginPath(); g.arc(0, -2, 6, 0, 7); g.fill(); g.restore(); n++; } g.globalAlpha = 1;
}
const waterY = (t) => lerp(HH + 160, -160, io(seg(t, 58.8, 61.2)));
function wave(c, y, t, amp) { c.beginPath(); c.moveTo(0, HH); for (let x = 0; x <= W; x += 24) c.lineTo(x, y + Math.sin(x * .006 + t * 3) * amp + Math.sin(x * .013 - t * 4) * amp * .5); c.lineTo(W, HH); c.closePath(); }
function sea(t, z = 0) { grad("#8fe0fb", "#1488c9"); glow(1500, -60, 1100, "#ffffff", .8); rays(t, 1); bubbles(t, .9); }
function ending(t) { // 56-62
  grad("#0b1018", "#04060a"); rain(t * .4, "#5a6474", .22 * (1 - seg(t, 57, 59))); glow(1370, 480, 700, "#3a4a66", .35); const y = waterY(t);
  if (t > 58.7) { g.save(); wave(g, y, t, 26); g.clip(); sea(t); g.restore(); g.strokeStyle = "#fff"; g.lineWidth = 6; g.globalAlpha = .8; wave(g, y, t, 26); g.stroke(); g.globalAlpha = 1; }
  const s = .94, top = 480 - 444 * s + Math.sin(t * 1.6) * 12, e = out(seg(t, 55.9, 56.7)); draw("a", S("s1_home")); phones.a.x.globalAlpha = 1; const dim = seg(t, 56.6, 58) * (1 - seg(t, 58.8, 60)); phones.a.x.fillStyle = `rgba(0,0,0,${dim * .55})`; phones.a.x.fillRect(0, 0, 410, 888); drawAt("a", S("s1_home_aqua"), (y - top) / s);
  pose("a", { x: 1370 - seg(t, 61.7, 62.1) * 0, y: 480 + Math.sin(t * 1.6) * 12 + (1 - e) * 500, s, ry: -12 + Math.sin(t) * 4, o: e, glow: t > 60 ? SEA : "#0000", rim: t > 60 ? "#dff6ff" : "#3a4456" });
}
const V9 = (s) => S("v_0c41079_aero_" + s), V28 = (s) => S("v_4d7c093_xp_" + s);
function hainan(t) { // 62-76.4
  sea(t); const x0 = io(seg(t, 71.0, 71.9));
  if (x0 > 0) { g.globalAlpha = x0; grad("#5aa5ee", "#bfe3ff"); g.fillStyle = "#fff"; for (let i = 0; i < 7; i++) { const X = (i * 330 + t * 14) % 2300 - 300, Y = 70 + rnd(i) * 150; g.globalAlpha = x0 * .85; g.beginPath(); for (let j = 0; j < 6; j++) { const r = 34 + Math.sin(j * .63) * 40; g.moveTo(X + j * 56 + r, Y); g.arc(X + j * 56, Y, r, 0, 7); } g.fill(); } g.globalAlpha = x0; const q = g.createLinearGradient(0, 760, 0, HH); q.addColorStop(0, "#7ecb3c"); q.addColorStop(1, "#2f7d1b"); g.fillStyle = q; g.beginPath(); g.moveTo(0, 860); g.quadraticCurveTo(620, 650, 1300, 850); g.quadraticCurveTo(1650, 940, W, 800); g.lineTo(W, HH); g.lineTo(0, HH); g.fill(); g.globalAlpha = 1; }
  const m = io(seg(t, 66.5, 67.4)), e = back(seg(t, 62.05, 62.9)), z = io(seg(t, 76, 76.6)), f = seg(t, 71.2, 72.2), bb = beatB(t) * .008;
  const la = [V9("schedule"), V9("campus-map"), V9("cases")]; const flipA = f > .5;
  draw("a", flipA ? (t < 74 ? V28("schedule") : V28("schedule")) : la[0]); pose("a", { x: 1500 - z * 0, y: 480 - z * 0, s: (.9 + bb) * lerp(1.12, 1, e), ry: lerp(-14 + Math.sin(t) * 4, 166, io(f)) * (f < .5 ? 1 : 0) + (f >= .5 ? lerp(-90, -10, out((f - .5) * 2)) : 0), rx: 2, glow: SEA, rim: flipA ? "#1f6fd0" : "#e8fbff", o: 1 - z, z: 3 });
  if (m > 0) { draw("b", flipA ? V28("games") : la[1]); draw("c", flipA ? V28("shop") : la[2]); const ff = f < .5 ? io(f) * 180 : lerp(-90, 0, out((f - .5) * 2)); pose("b", { x: lerp(1500, 1170, m), y: 515, s: .76, ry: 14 + ff, o: m * (1 - z), glow: SEA, rim: flipA ? "#1f6fd0" : "#e8fbff", z: 2 }); pose("c", { x: lerp(1500, 1800, m), y: 515, s: .76, ry: -22 + ff, o: m * (1 - z), glow: SEA, rim: flipA ? "#1f6fd0" : "#e8fbff", z: 2 }); }
}
const WALL = ["wall-reef", "wall-beach", "wall-city"];
function walls(t, a, i) { const k = io(seg(t, a, a + 1)); if (k < 1) cover(S(WALL[(i + 2) % 3]), 1.05, 1, 5, .55); cover(S(WALL[i]), 1.05 + (t - a) * .008, k, 5, .55); g.fillStyle = "#02162a66"; g.fillRect(0, 0, W, HH); stars(t, .5, 60); }
function os(t) { // 76.4-94
  if (t < 81.7) { walls(t, 76.2, 0); glow(960, 520, 900, "#1f9fff", .3 + beatB(t) * .2); const e = back(seg(t, 76.5, 77.5)), u = seg(t, 77.6, 78.5), z = io(seg(t, 81.2, 81.9)); const c = out(u);
    draw("a", osclip("desk", t - 76.6)); pose("a", { x: 960 - z * 1500, y: 590, s: .8 * lerp(.3, 1, e) + beatB(t) * .008, rx: lerp(70, 0, e), o: e, glow: TEAL, rim: "#8fd6ff", z: 5 });
    draw("b", osclip("pass", t - 77)); draw("c", osclip("shelf", t - 77)); draw("d", osclip("meetA", t - 76)); draw("e", osclip("workshop", t - 77));
    [["b", -1], ["c", 1], ["d", -2], ["e", 2]].forEach(([p, n]) => pose(p, { x: 960 + n * 385 * c - z * 1500, y: 590 + Math.abs(n) * 22, s: .8 - Math.abs(n) * .09, ry: -n * 17, o: u, blur: Math.abs(n) > 1 ? 1.5 : 0, glow: "#38d8ff44", rim: "#8fd6ff", z: 5 - Math.abs(n) }));
  } else if (t < 86) { walls(t, 81.6, 1); const z = io(seg(t, 85.4, 86.1)), e = out(seg(t, 81.6, 82.6));
    draw("a", osclip("cases", 4.6 + (t - 82) * 2)); draw("b", osclip("shop", 6 + (t - 82) * 2.4)); pose("a", { x: 1200 + (1 - e) * 1100, y: 480 - z * 1100, s: .92 + beatB(t) * .008, ry: 10 + Math.sin(t) * 3, rz: -2, glow: TEAL, rim: "#8fd6ff", z: 2 }); pose("b", { x: 1650 + (1 - e) * 1400, y: 510 + z * 1100, s: .84, ry: -16, rz: 2, glow: TEAL, rim: "#8fd6ff" });
  } else { walls(t, 85.9, 2); glow(960, 560, 900, "#3a5cff", .3 + beatB(t) * .2); const L = [["a", "game-royale", 7.6, 300, 12], ["b", "game-agent", 6.6, 740, 5], ["c", "game-capture", 7, 1180, -5], ["d", "game-table", 6.2, 1620, -12]]; const z = inn(seg(t, 93.4, 94.1));
    L.forEach(([p, n, s0, x, ry], i) => { const e = back(seg(t, 86.1 + i * .266, 87 + i * .266)), sp = ((t - 90.1) / .532) % 4, on = t > 88 ? Math.max(0, 1 - Math.abs(((t - 88) / 1.33) % 4 - i - .5) * 1.4) : 0; draw(p, osclip(n, s0 + (t - 86))); pose(p, { x: lerp(x, 960, z), y: 585 + (1 - e) * 900 - on * 24, s: (.78 + on * .06) * (1 - z * .8), ry, o: e * (1 - z), glow: on > .3 ? "#ffd34f88" : TEAL, rim: on > .3 ? "#ffe9a0" : "#8fd6ff", z: on > .3 ? 5 : 1 }); });
  }
}
const ROW = [["60ed957", "23 марта"], ["b4cc8a9", "27 марта"], ["5e07f94", "30 марта"], ["a02d331_rating", "Май"], ["s1_home_genshin-light", "Июль"], ["v_0c41079_aero_schedule", "Сентябрь"], ["v_4d7c093_xp_schedule", "Сентябрь"], ["v_8f5d50d_aero_schedule", "12 декабря"], ["OS", "Сейчас"]];
const labs = ROW.map(([, l]) => { const e = document.createElement("div"); e.className = "lab"; e.textContent = l; $("texts").append(e); return e; });
function evolution(t) { // 94-105
  grad("#04213f", "#020a18"); stars(t, .9); glow(960, 560, 1000, "#1668ad", .5 + beatB(t) * .15);
  const cam = io(seg(t, 94.2, 100.4)), zoom = lerp(1, .405, io(seg(t, 100.2, 101.8))), gap = 500, cx = lerp(0, 8, cam), mid = lerp(cx, 4, io(seg(t, 100.2, 101.8))), z = inn(seg(t, 103.9, 104.9)), y = 655;
  g.strokeStyle = "#58f6e0"; g.shadowColor = "#58f6e0"; g.shadowBlur = 26; g.lineWidth = 6; g.globalAlpha = 1 - z; g.beginPath(); g.moveTo(960 + (0 - mid) * gap * zoom, y); g.lineTo(960 + (Math.max(cx + .3, 0) - mid) * gap * zoom, y); g.stroke(); g.shadowBlur = 0; g.globalAlpha = 1;
  ROW.forEach(([n], i) => { const d = i - mid, on = Math.max(0, 1 - Math.abs(i - cx)) * (1 - seg(t, 100.2, 101)), p = "r" + i, X = 960 + d * gap * zoom, k = out(seg(cx, i - 1.6, i - .7)) * out(seg(t, 94, 94.7)); if (Math.abs(X - 960) > 1500 || k <= 0) return;
    draw(p, n === "OS" ? osclip("desk", 0.2) : S(n)); const w = Math.sin(t * 2 + i) * 6, s = lerp(.68 + on * .1, .41, io(seg(t, 100.2, 101.8)));
    pose(p, { x: lerp(X, 960, z), y: lerp(y + w, 460, z), s: s * k * (1 - z * .93), ry: cl(-d * 13, -40, 40) * (1 - seg(t, 100.2, 101.8)) + z * 400, o: 1 - seg(t, 104.7, 104.95), glow: i === 8 ? TEAL : on > .4 ? "#ffffff44" : "#0000", rim: i > 4 ? "#8fd6ff" : i > 1 ? "#a01828" : "#7a88a8", z: 10 - Math.round(Math.abs(i - cx)) });
    labs[i].style.opacity = k * seg(t, 101, 101.8) * (1 - seg(t, 103.6, 104)); labs[i].style.transform = `translate(${X - 150}px,${y + 212 + w}px)`; });
}
function finale(t) { // 104.9-112
  grad("#0a4d86", "#010c22"); stars(t, 1, 160); glow(960, 440, 1000, "#2fa8ff", .55); const d = t - 104.9; const spin = io(seg(t, 105.1, 106.1)) * 180, isBlue = spin > 90, s = lerp(.15, .82, back(seg(t, 104.9, 105.7))) + Math.sin(t * 1.4) * .008, y = lerp(520, 410, io(seg(t, 105.8, 106.6)));
  put(red, 960, y, s, isBlue ? 0 : 1, spin, "drop-shadow(0 0 50px #ff2a3a)"); put(blue, 960, y, s, isBlue ? 1 : 0, spin - 180, "drop-shadow(0 0 60px #3fc8ff)");
}
const SC = [[0, start], [11.2, dragon], [18.65, path], [27.05, carousel], [34.45, boss], [44.02, crash], [51.3, launch], [55.9, ending], [62, hainan], [76.4, os], [94.1, evolution], [104.9, finale]];

function transitions(t) {
  fx.clearRect(0, 0, W, HH); let wh = 0, bl = 0;
  if (t > 3.6 && t < 4.6) { const a = inn(seg(t, 3.75, 4.03)), b = seg(t, 4.03, 4.5); fx.globalAlpha = 1 - b; fx.fillStyle = "#7ff0ff"; const w = lerp(34, W * 2.1, a), h = lerp(64, HH * 2.1, a); if (t > 3.75) fx.fillRect(1190 - w * .56, 562 - h / 2, w, h); fx.globalAlpha = 1; }
  sparks(t, 4.03, 1370, 480, 70, ["#7ff0ff", "#fff"]); sparks(t, 7.95, 1370, 480, 60, ["#ffd34f", "#fff6c8"]); sparks(t, 9.7, 1370, 480, 40, ["#ffd34f", "#fff6c8"], 700);
  if (t > 10.75 && t < 11.75) { const n = Math.floor(t * 30), p = 1 - Math.abs(t - 11.2) / .55; for (let i = 0; i < 26; i++) { fx.globalAlpha = cl(p * 1.5); fx.fillStyle = ["#ff1f3f", "#000", "#19d8ff", "#ff1f3f"][i % 4]; if (rnd(n + i * 3) < p) fx.fillRect((rnd(n * 2 + i) - .4) * W, rnd(n + i * 11) * HH, W * rnd(n + i), 8 + rnd(i + n) * 70); } fx.globalAlpha = 1; }
  if (t > 11.15) wh += Math.exp(-(t - 11.2) * 6) * seg(t, 11.15, 11.2) * .9 * (t < 13); sparks(t, 11.3, 960, 500, 110, ["#ff4a55", "#ffd34f", "#fff"], 1300); ring(t, 11.3, 960, 500, "#ff4a55");
  if (t > 18.35 && t < 19) { const k = seg(t, 18.35, 18.65), k2 = seg(t, 18.65, 19); fx.fillStyle = "#0a0508"; for (let i = 0; i < 12; i++) { const h = HH / 12, w = W * (t < 18.65 ? out(k) : 1 - out(k2)); fx.fillRect(i % 2 ? W - w : 0, i * h, w, h + 1); } }
  sparks(t, 21.6, 960, 580, 100, ["#ff4a55", "#ffd34f", "#fff"], 1200); ring(t, 21.6, 960, 580, "#fff");
  if (t > 34.1 && t < 35) { bl += seg(t, 34.15, 34.45) * (1 - seg(t, 34.45, 34.9)); }
  wh += t > 44 && t < 44.5 ? Math.exp(-(t - 44) * 12) : 0; wh += t > 51.25 && t < 52 ? .5 * Math.exp(-(t - 51.25) * 6) : 0;
  bl += seg(t, 55.55, 55.85) * (1 - seg(t, 55.9, 56.5));
  wh += t > 61.75 && t < 63 ? (t < 62 ? inn(seg(t, 61.75, 62)) : Math.exp(-(t - 62) * 4)) : 0; ring(t, 62, 1500, 480, "#fff"); sparks(t, 62, 1500, 480, 90, ["#fff", "#c8f6ff"], 1300);
  if (t > 75.9 && t < 77.1) { const cw = 160, ch = 135; for (let y = 0; y < 8; y++) for (let x = 0; x < 12; x++) { const d = (x + y) * .022, a = seg(t, 75.9 + d, 76.2 + d), b = seg(t, 76.4 + d, 76.75 + d), k = out(a) * (1 - inn(b)); if (k <= 0) continue; const q = fx.createLinearGradient(0, y * ch, 0, y * ch + ch); q.addColorStop(0, "#5fc4ff"); q.addColorStop(.5, "#1470c4"); q.addColorStop(1, "#0a3f86"); fx.fillStyle = q; fx.globalAlpha = 1; fx.fillRect(x * cw + cw / 2 * (1 - k), y * ch + ch / 2 * (1 - k), cw * k + 1, ch * k + 1); } }
  wh += t > 93.9 && t < 95 ? (t < 94.1 ? seg(t, 93.9, 94.1) : Math.exp(-(t - 94.1) * 4)) * .85 : 0; wh += t > 104.8 && t < 106 ? (t < 104.95 ? seg(t, 104.8, 104.95) : Math.exp(-(t - 104.95) * 4)) : 0;
  ring(t, 104.95, 960, 460, "#8fe0ff"); sparks(t, 104.95, 960, 460, 160, ["#58f6e0", "#fff", "#ffd34f"], 1500); sparks(t, 105.75, 960, 430, 80, ["#8fe0ff", "#fff"], 1100);
  bl += seg(t, 110.9, 111.9) + (1 - seg(t, 0, .5)); $("white").style.opacity = cl(wh); $("black").style.opacity = cl(bl);
}
function frame(t) {
  for (const p of Object.values(phones)) p.el.style.visibility = "hidden"; red.style.opacity = blue.style.opacity = 0; for (const l of labs) l.style.opacity = 0;
  g.setTransform(1, 0, 0, 1, 0, 0); SC[SC.findLastIndex((s) => s[0] <= t)][1](t); paintTexts(t); hud(t); transitions(t);
}
window.seek = async (t) => { for (let i = 0; i < 4; i++) { want = []; frame(t); if (!want.length) break; await Promise.all(want); } if (imgs.size > 260) for (const k of [...imgs.keys()].slice(0, 120)) if (k.includes("/clips/")) imgs.delete(k); };

/* ---- звуки поверх музыки ---- */
for (let i = 0; i < 13; i++) cue(.7 + i * .055, "tick", .35); for (let i = 0; i < 19; i++) cue(1.6 + i * .055, "tick", .4);
cue(3.7, "whoosh", .8); cue(7.6, "whoosh", .5); cue(9.35, "whoosh", .5); cue(10.9, "whoosh", .9); cue(18.4, "whoosh", .6); cue(21.4, "whoosh", .7); cue(26.7, "whoosh", .5); for (let i = 1; i < 5; i++) cue(27.4 + i * 1.29, "click", .5); cue(34, "whoosh", .8);
for (let i = 0; i < 26; i++) cue(45 + i * .055, "tick", .4); for (let i = 0; i < 28; i++) cue(47.6 + i * .055, "tick", .4); for (let i = 0; i < 18; i++) cue(48.9 + i * .055, "tick", .4);
cue(51.25, "ding", .5); for (let i = 0; i < 59; i += 4) cue(51.5 + rnd(i) * 1.6, "pop", .3); for (let i = 0; i < 9; i++) cue(58.9 + i * .3, "bubble", .5); cue(58.8, "whoosh", .7); cue(61.8, "whoosh", .8); cue(71.1, "whoosh", .5); cue(76, "whoosh", .6); cue(81.4, "whoosh", .5); cue(85.6, "whoosh", .5); for (let i = 0; i < 4; i++) cue(86.2 + i * .266, "pop", .4);
cue(93.8, "whoosh", .8); [95.4, 97.4, 99.4].forEach((t) => cue(t, "ding", .4)); cue(104.2, "whoosh", .9); cue(105, "chime", .6);
window.CUES = cues;
window.ready = (async () => { for (const n of ["casino", "event", "matrix"]) stamps[n] = await (await fetch(`${CAP}clips/${n}.json`)).json(); await Promise.all([document.fonts.load("700 40px cond", "Дa"), document.fonts.load("bold 40px pt", "Дa"), red.decode(), blue.decode()]); await document.fonts.ready; await window.seek(0); })();
