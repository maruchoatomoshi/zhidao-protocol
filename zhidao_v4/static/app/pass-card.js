"use strict";
/* Карточка участника в «Личном пропуске»: фоны, переворот, наклон и выбор вида.
   «Нефритовый пропуск» бесплатен, остальные продаются в магазине сезона (slot "card"). */
(function () {
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const rng = (n) => () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
  const lin = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((v, i) => g.addColorStop(i / (st.length - 1), v)); return g; };
  const disc = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); };
  function guilloche(c, x, y, R, col) { c.strokeStyle = col; c.lineWidth = .8; for (let k = 0; k < 14; k++) { c.beginPath(); for (let i = 0; i <= 240; i++) { const a = i / 240 * TAU, r = R * (.72 + .28 * sin(a * 12 + k * TAU / 14)); c[i ? "lineTo" : "moveTo"](x + cos(a) * r, y + sin(a) * r); } c.stroke(); } }
  function cloud(c, x, y, s, col) {                          // облако-завиток 祥云
    c.strokeStyle = col; c.lineWidth = s * .09; c.lineCap = "round";
    for (const [dx, dy, r, d] of [[0, 0, .5, 1], [.62, .1, .34, 1], [-.6, .14, .32, -1]]) { c.beginPath(); for (let i = 0; i <= 50; i++) { const k = i / 50, a = Math.PI + d * k * TAU * 1.45, rr = s * r * (1 - k * .72); c[i ? "lineTo" : "moveTo"](x + dx * s + cos(a) * rr * d, y + dy * s + sin(a) * rr); } c.stroke(); }
    c.beginPath(); c.moveTo(x - s * 1.25, y + s * .46); c.quadraticCurveTo(x, y + s * .62, x + s * 1.25, y + s * .42); c.stroke();
  }
  function frame(c, w, h, col) {                             // двойная рамка с меандром по углам
    c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.roundRect(9, 9, w - 18, h - 18, 16); c.stroke(); c.lineWidth = 1; c.beginPath(); c.roundRect(15, 15, w - 30, h - 30, 11); c.stroke();
    c.lineWidth = 2;
    for (const [x, y, dx, dy] of [[20, 20, 1, 1], [w - 20, 20, -1, 1], [20, h - 20, 1, -1], [w - 20, h - 20, -1, -1]]) { c.beginPath(); [[0, 30], [0, 0], [30, 0], [30, 7], [7, 7], [7, 24], [21, 24], [21, 14], [14, 14]].forEach(([a, b], i) => c[i ? "lineTo" : "moveTo"](x + a * dx, y + b * dy)); c.stroke(); }
  }
  const ART = {
    jade(c, w, h) {
      c.fillStyle = lin(c, 0, 0, w, h, ["#0f6b5c", "#06382f", "#021b17"]); c.fillRect(0, 0, w, h);
      guilloche(c, w * .5, h * .3, w * .46, "rgba(150,255,220,.16)"); guilloche(c, w * .92, h * .9, w * .34, "rgba(255,215,120,.16)");
      for (let k = 0; k < 4; k++) { const base = h * (.72 + k * .075); c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 6) c.lineTo(x, base - Math.abs(sin(x * .019 + k * 2.1)) * h * (.09 - k * .012) - sin(x * .05 + k) * 4); c.lineTo(w, h); c.fillStyle = ["#0d5a4c", "#0a4a3e", "#073a31", "#052a23"][k]; c.fill(); c.strokeStyle = "rgba(255,214,128,.5)"; c.lineWidth = 1; c.stroke(); }
      cloud(c, w * .18, h * .14, 30, "#e8c36a"); cloud(c, w * .83, h * .42, 24, "#e8c36a"); cloud(c, w * .14, h * .55, 18, "rgba(232,195,106,.7)");
      frame(c, w, h, "#f0cd74");
    },
    lantern(c, w, h) {
      c.fillStyle = lin(c, 0, 0, w, h, ["#c8202c", "#86101f", "#3d050f"]); c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(255,200,120,.14)"; c.lineWidth = 2; const d = 34;
      for (let y = -d; y < h + d; y += d) for (let x = -d; x < w + d; x += d) { c.strokeRect(x + 6, y + 6, d - 12, d - 12); c.beginPath(); c.moveTo(x + d / 2, y); c.lineTo(x + d / 2, y + 6); c.moveTo(x, y + d / 2); c.lineTo(x + 6, y + d / 2); c.stroke(); }
      const g = c.createRadialGradient(w / 2, h * .3, 10, w / 2, h * .3, w * .55); g.addColorStop(0, "#ffb347"); g.addColorStop(.25, "rgba(255,120,60,.55)"); g.addColorStop(1, "rgba(120,0,10,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      const r = rng(21);
      const branch = (pts) => { c.strokeStyle = "#2a0a0a"; c.lineCap = "round"; for (let i = 1; i < pts.length; i++) { c.lineWidth = 9 - i * 1.6; c.beginPath(); c.moveTo(...pts[i - 1]); c.quadraticCurveTo((pts[i - 1][0] + pts[i][0]) / 2 + 12, (pts[i - 1][1] + pts[i][1]) / 2 - 10, ...pts[i]); c.stroke(); } };
      const bloom = (x, y, s) => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + s; disc(c, x + cos(a) * s * .62, y + sin(a) * s * .62, s * .52, "#ffd5de"); disc(c, x + cos(a) * s * .5, y + sin(a) * s * .5, s * .3, "#ff8fa8"); } disc(c, x, y, s * .26, "#ffd34d"); };
      const a = [[-10, h * .9], [w * .16, h * .76], [w * .2, h * .6], [w * .08, h * .5]], b = [[w + 10, h * .06], [w * .82, h * .12], [w * .72, h * .06], [w * .6, h * .09]];
      branch(a); branch(b); for (const pts of [a, b]) for (let i = 1; i < pts.length; i++) for (let j = 0; j < 4; j++) bloom(pts[i][0] + (r() - .5) * 42, pts[i][1] + (r() - .5) * 34, 5 + r() * 6);
      for (let i = 0; i < 26; i++) disc(c, r() * w, r() * h, 1 + r() * 2.4, "rgba(255,213,222,.55)");
      frame(c, w, h, "#ffd36e");
    },
    orbit(c, w, h) {
      c.fillStyle = lin(c, 0, 0, w, h, ["#1b1560", "#0b0a35", "#02030f"]); c.fillRect(0, 0, w, h);
      const r = rng(61);
      for (const [x, y, s, col] of [[.2, .2, .6, "120,80,255"], [.85, .45, .55, "40,200,255"], [.4, .85, .6, "255,70,190"]]) { const g = c.createRadialGradient(w * x, h * y, 0, w * x, h * y, w * s); g.addColorStop(0, `rgba(${col},.42)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(0, 0, w, h); }
      for (let i = 0; i < 260; i++) disc(c, r() * w, r() * h, r() * 1.3 + .2, `rgba(255,255,255,${.3 + r() * .7})`);
      for (let i = 0; i < 4; i++) { c.strokeStyle = `rgba(160,220,255,${.5 - i * .09})`; c.lineWidth = 1.2; c.beginPath(); c.ellipse(w * .5, h * .3, w * (.3 + i * .09), w * (.11 + i * .035), -.32, 0, TAU); c.stroke(); disc(c, w * .5 + cos(i * 1.9 + .4) * w * (.3 + i * .09) * cos(-.32), h * .3 + sin(i * 1.9 + .4) * w * (.11 + i * .035) + cos(i * 1.9 + .4) * w * (.3 + i * .09) * sin(-.32), 4 - i * .4, ["#ffd86a", "#7ff5ff", "#ff8fd0", "#b7a0ff"][i]); }
      const g = c.createRadialGradient(w * .84, h * .86, 4, w * .84, h * .86, w * .22); g.addColorStop(0, "#ffd9a0"); g.addColorStop(.6, "#d8649a"); g.addColorStop(1, "#4a2070"); disc(c, w * .84, h * .86, w * .2, g); c.strokeStyle = "rgba(255,230,190,.8)"; c.lineWidth = 3; c.beginPath(); c.ellipse(w * .84, h * .86, w * .33, w * .075, -.35, 0, TAU); c.stroke();
      frame(c, w, h, "#8fdcff");
    },
    wave(c, w, h) {
      c.fillStyle = lin(c, 0, 0, 0, h, ["#ffe2a8", "#ff9d76", "#d8567a"]); c.fillRect(0, 0, w, h);
      c.save(); c.translate(w * .5, h * .3); for (let i = 0; i < 28; i++) { c.rotate(TAU / 28); c.beginPath(); c.moveTo(0, 0); c.lineTo(w, -w * .045); c.lineTo(w, w * .045); c.fillStyle = "rgba(255,255,255,.13)"; c.fill(); } c.restore();
      disc(c, w * .5, h * .3, w * .3, lin(c, 0, h * .1, 0, h * .5, ["#fff6c8", "#ffb14e", "#f2603f"]));
      const d = 26;
      for (let row = 0, y = h * .6; y < h + d; row++, y += d * .5) for (let x = (row % 2) * d - d; x < w + d * 2; x += d * 2) { const col = ["#0e6f9e", "#0b5a8a", "#094a78", "#073a66"][Math.min(3, row >> 2)]; disc(c, x, y + d * .5, d, col); c.strokeStyle = "rgba(220,250,255,.75)"; c.lineWidth = 1.3; for (const k of [1, .72, .46, .2]) { c.beginPath(); c.arc(x, y + d * .5, d * k, Math.PI, TAU); c.stroke(); } }
      cloud(c, w * .15, h * .16, 24, "#fffaf0"); cloud(c, w * .84, h * .48, 28, "#fffaf0");
      frame(c, w, h, "#fff3d0");
    },
  };
  window.PassCards = { art: (canvas, code) => ART[code](canvas.getContext("2d"), canvas.width, canvas.height),
    list: [["jade", "Нефритовый пропуск", "翡翠"], ["lantern", "Праздник фонарей", "灯节"], ["orbit", "Орбита", "星轨"], ["wave", "Южное море", "南海"]] };
}());

(function () {
  const card = document.getElementById("pcard19");
  if (!card) return;
  const skins = document.getElementById("pskins19"), dialog = document.getElementById("passport19");
  const NAMES = { jade: "Нефритовый", lantern: "Фонари", orbit: "Орбита", wave: "Южное море" };
  const PHRASES = [["很高兴认识你！", "Hěn gāoxìng rènshi nǐ!", "Рад знакомству!"], ["加油！", "Jiāyóu!", "Давай, у тебя получится!"],
    ["这个多少钱？", "Zhège duōshao qián?", "Сколько это стоит?"], ["请再说一遍。", "Qǐng zài shuō yí biàn.", "Повторите, пожалуйста."],
    ["我们一起去吧！", "Wǒmen yìqǐ qù ba!", "Пойдём вместе!"], ["太好吃了！", "Tài hǎochī le!", "Очень вкусно!"], ["明天见！", "Míngtiān jiàn!", "До завтра!"]];
  let worn = "jade", data = null, turn = 0, down = null, busy = false, run = 0;

  const progress = card.querySelector("progress");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => motion.matches || document.getElementById("device").classList.contains("still19");
  // Имена уточняют только иллюстрацию у сотрудников. Права определяет сервер.
  function portrait(roles, name) {
    if (roles.includes("architect")) return "architect";
    if (!roles.some(role => role === "operator" || role === "system_admin")) return "guest";
    const label = name.trim().toLowerCase().replace(/\s+/g, " ");
    if (label === "мю" || label === "михаил юрьевич") return "mu";
    if (label === "архитектор" || label === "марк альбертович") return "architect";
    if (/^(ася|анастасия дмитриевна)$/.test(label)) return "asya";
    if (/^(сунь )?тянь ?хао$/.test(label)) return "tianhao";
    return "staff";
  }

  function paint(code) { card.dataset.skin = code; card.querySelectorAll("canvas").forEach((c) => window.PassCards.art(c, code)); }
  function pose(rx = 0, ry = 0) {
    card.classList.toggle("pc19-still", still());
    card.setAttribute("aria-pressed", String(turn % 360 !== 0));
    card.style.transform = `rotateX(${rx}deg) rotateY(${turn + ry}deg)`;
  }
  function phrase() {
    const p = PHRASES[Math.floor(Date.now() / 864e5) % PHRASES.length], say = card.querySelector(".pc19-say");
    [say.children[0].textContent, say.children[1].textContent, say.children[2].textContent] = p;
  }

  function choices() {
    skins.replaceChildren();
    if (!data) return;
    for (const code of Object.keys(NAMES)) {
      const item = "card_" + code, offer = data.vitrine.find((v) => v.code === item);
      const owned = code === "jade" || data.cosmetics.some((v) => v.code === item);
      if (!owned && !offer) continue;
      const b = document.createElement("button"), sub = document.createElement("small");
      b.dataset.skin = code; b.type = "button"; b.textContent = NAMES[code]; b.setAttribute("aria-pressed", String(code === worn));
      sub.textContent = code === worn ? "Надета" : owned ? "Надеть" : offer.remaining > 0 ? "Примерить · " + offer.price + "★" : "Завтра";
      b.append(sub);
      b.disabled = busy || code === worn || (!owned && offer.remaining <= 0);
      b.onclick = () => (owned ? wear(code) : preview(code, offer, b));
      skins.append(b);
    }
  }
  // Первое нажатие — примерка, второе — покупка: случайным тапом звёзды не тратятся.
  function preview(code, offer, button) {
    if (button.dataset.sure) return buy(code, offer);
    choices();
    const cancel = skins.querySelector('[aria-pressed="true"]');
    cancel.disabled = false;
    cancel.lastChild.textContent = "Отменить примерку";
    cancel.onclick = () => { paint(worn); choices(); };
    const again = [...skins.children].find((b) => b.dataset.skin === code);
    again.dataset.sure = "1"; again.focus({preventScroll:true}); again.lastChild.textContent = "Купить за " + offer.price + "★";
    paint(code);
  }
  async function act(job) {
    if (busy) return;
    busy = true; choices();
    const problem = document.getElementById("problem19");
    problem.hidden = true;
    try { await job(window.account19.shop); }
    catch (e) { problem.textContent = e.status === 409 && e.message ? e.message : "Не получилось: нет связи с сервером"; problem.hidden = false; }
    busy = false;
    await sync();
  }
  const wear = (code) => act((shop) => shop.equip("card", code === "jade" ? null : "card_" + code));
  const buy = (code, offer) => act(async (shop) => {
    shop.setStars((await shop.buy("card_" + code, data.shop_day, offer.price)).stars);
    await shop.equip("card", "card_" + code);
  });

  function reset({roles = [], name = "", member = true} = {}) {
    card.dataset.hero = portrait(roles, name);
    document.getElementById("holder19").classList.toggle("pc19-long", name.length > 22);
    card.classList.toggle("pc19-no-wallet", !member);
    progress.hidden = true;
    down = null;
    run++; data = null; worn = "jade"; turn = 0; pose(); paint(worn); choices();
    document.getElementById("rep19").textContent = document.getElementById("points19").textContent = "—";
    document.getElementById("pcups19").textContent = "—";
    card.querySelector(".pc19-cup").hidden = true;
  }
  async function sync() {
    const shop = window.account19?.shop;
    if (!shop?.sid()) return;
    const mine = ++run;
    try {
      const [state, cups] = await Promise.all([shop.state(), shop.cups().catch(() => null)]);
      if (mine !== run) return;
      data = state;
      worn = state.equipped.card ? state.equipped.card.slice(5) : "jade";
      if (!(worn in NAMES)) worn = "jade";
      progress.hidden = !cups;
      if (cups) {
        const pin = shop.pinnedCup(cups);
        const cup = card.querySelector(".pc19-cup");
        cup.hidden = !pin;
        if (pin) cup.src = pin;
        progress.value = cups.earned.length;
        document.getElementById("pcups19").textContent = cups.earned.length + "/" + progress.max;
      }
      paint(worn); choices();
    } catch { if (mine === run) choices(); }
  }

  card.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
  card.addEventListener("pointermove", (e) => {
    if (still()) return;
    const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty("--fx", x * 100 + "%"); card.style.setProperty("--fy", y * 100 + "%");
    pose((0.5 - y) * 12, (x - 0.5) * 14);
  });
  card.addEventListener("pointerup", (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8) turn += 180; down = null; pose(); });
  card.addEventListener("pointerleave", () => pose());
  card.addEventListener("pointercancel", () => { down = null; pose(); });
  card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); turn += 180; pose(); } });
  dialog.addEventListener("close", () => { turn = 0; pose(); paint(worn); choices(); });
  phrase(); paint(worn);
  window.PassCard = { sync, reset };
}());
