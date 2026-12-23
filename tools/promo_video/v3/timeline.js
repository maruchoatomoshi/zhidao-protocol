/* Ролик v3 (38,4 с, 9:16, 1080x1920): seek(t) -- чистая функция времени, ничего не анимируется само.
   Экраны телефона -- реальные снимки приложения (captures/), декор нарисован в CSS как отсылка
   к Frutiger Aero и Windows XP/7; логотипов и ресурсов Microsoft нет.
   CUES -- список звуков (время, тип, громкость): по нему audio.py синтезирует дорожку. */
(() => {
  const W = 1080, H = 1920, DUR = 38.4;
  const A = "/zhidao_v4/static/app/assets/", C = "/tools/promo_video/captures/";
  const stage = document.getElementById("stage");
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const pr = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, x) => a + (b - a) * x;
  const eO = (x) => 1 - Math.pow(1 - x, 3);
  const eIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const eBack = (x) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const mk = (cls, parent, html = "", z) => { const n = document.createElement("div"); n.className = cls || ""; if (html) n.innerHTML = html; (parent || stage).append(n); if (z !== undefined) n.style.zIndex = z; return n; };
  const show = (n, o) => { n.style.opacity = String(o); n.style.visibility = o < 0.004 ? "hidden" : "visible"; };
  const place = (n, x, y, s = 1, r = 0, extra = "") => { n.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${s}) ${extra}`; };

  /* ---------- звуки ---------- */
  const CUES = [];
  const cue = (t, type, g = 1) => CUES.push({ t, type, g });

  /* ---------- фон Frutiger Aero ---------- */
  const sky = mk("", null, "", 1); sky.id = "sky";
  const rays = mk("", null, "", 2); rays.id = "rays";
  const clouds = [[40, 300, 620, 220, 0.9], [620, 150, 520, 180, 0.7], [260, 1010, 700, 240, 0.55], [-80, 1290, 560, 190, 0.6]].map(([x, y, w, h, o], i) => { const n = mk("cloud abs", null, "", 3); n.style.width = w + "px"; n.style.height = h + "px"; n.style.left = x + "px"; n.style.top = y + "px"; n.dataset.o = o; n.dataset.i = i; return n; });
  ["hillB", "hillF", "hillG"].forEach((id) => { const n = mk("", null, "", 4); n.id = id; });
  const orbs = [[110, 1480, 190, 205], [980, 360, 140, 170], [-30, 720, 130, 150], [1000, 1320, 150, 190], [170, 420, 90, 175]].map(([x, y, s, hue], i) => {
    const n = mk("orb abs", null, "", 5); n.style.width = n.style.height = s + "px";
    n.style.background = `radial-gradient(circle at 50% 66%,hsl(${hue},95%,66%),hsl(${hue},90%,40%) 70%,hsl(${hue},95%,28%))`;
    n.style.boxShadow = `0 20px 40px rgba(0,50,130,.35),inset 0 -${s * .12}px ${s * .2}px rgba(255,255,255,.4),inset 0 ${s * .04}px ${s * .08}px rgba(255,255,255,.55)`;
    return { n, x, y, s, ph: i * 1.9 };
  });
  const bubbles = Array.from({ length: 18 }, () => { const s = 36 + rnd() * 120; const n = mk("bub abs", null, "", 6); n.style.width = n.style.height = s + "px"; return { n, s, x0: rnd() * W, sp: 60 + rnd() * 110, ph: rnd() * 2400, wob: 0.6 + rnd(), amp: 16 + rnd() * 44 }; });

  /* ---------- заставка (загрузка в стиле XP) ---------- */
  const boot = mk("", null, "", 40); boot.id = "boot";
  const bar = mk("", null, "", 41); bar.id = "bar";
  const blocks = Array.from({ length: 4 }, () => { const i = document.createElement("i"); bar.append(i); return i; });
  const barLabel = mk("", null, "ЗАГРУЗКА…", 41); barLabel.id = "barlabel";
  const hero = mk("", null, `<img src="${A}zhidao-dragon-logo.png"><div class="t">ZHIDAO <i>Protocol</i></div><div class="s">приложение для твоей поездки</div>`, 42); hero.id = "hero";
  for (let i = 0; i < 9; i++) cue(0.45 + i * 0.19, "tick", 0.5);

  /* ---------- телефон ---------- */
  const SHOTS = ["aero-schedule", "aero-rating", "aero-games", "aero-cases", "aero-collection", "xp-campus-map", "xp-story"];
  const phone = mk("", null, "", 20); phone.id = "phone";
  const screen = mk("", phone); screen.id = "screen";
  const imgs = {}; SHOTS.forEach((k) => { const im = document.createElement("img"); im.src = `${C}${k}.png`; screen.append(im); imgs[k] = im; });
  mk("", phone).id = "gloss";
  const fx = mk("", phone); fx.id = "fx"; const beam = mk("", fx); beam.id = "beam";
  /* какой экран и когда: [с, до, снимок] */
  const SEG = [[3.0, 10.5, "aero-schedule"], [10.5, 13.4, "aero-rating"], [13.4, 19.2, "aero-games"], [19.2, 22.4, "aero-cases"], [22.4, 25.4, "aero-collection"], [25.4, 27.9, "xp-campus-map"], [27.9, 30.6, "xp-story"]];
  /* поза телефона: [с, x, y, масштаб, поворот, разворот по Y] */
  const POSE = [[3.0, 0, 1150, 1, 9, 0], [4.0, 0, 0, 1, 0, 0], [8.0, 0, 0, 1, 0, -7], [10.3, 0, 0, 1, 0, -7], [10.9, 0, 0, 1, 1, 6], [13.0, 0, 0, 1, 1, 6], [13.9, 170, 10, .84, 0, -4], [18.8, 170, 10, .84, 0, -4], [19.7, 0, 0, 1, -1, 7], [24.8, 0, 0, 1, -1, 7], [25.7, 0, 0, 1, 0, -6], [30.0, 0, 0, 1, 0, -6], [30.9, -1250, 90, 1, -16, -24]];
  const pose = (t) => { let i = 0; while (i < POSE.length - 1 && t >= POSE[i + 1][0]) i++; const a = POSE[i], b = POSE[Math.min(i + 1, POSE.length - 1)]; const k = a === b ? 0 : eIO(pr(t, a[0], b[0])); return [1, 2, 3, 4, 5].map((j) => lerp(a[j], b[j], k)); };
  [3.3, 10.45, 13.3, 19.15, 22.35, 25.35, 27.85].forEach((t, i) => cue(t, "whoosh", i === 0 ? 1 : 0.55));

  /* ---------- заголовки сцен ---------- */
  const HEAD = [[3.6, 8.2, 1, "Что это?"], [8.3, 13.4, 2, "Сегодня и REP"], [13.5, 19.2, 3, "Ивенты"], [19.3, 25.2, 4, "Кейсы"], [25.3, 30.4, 5, "Карта и Архив"], [30.8, 35.3, 6, "Как начать"]].map(([a, b, n, text]) => ({ a, b, n, n2: mk("h abs", null, `<span class="n">${n}</span>${text}`, 30) }));

  /* ---------- подписи в окнах XP ---------- */
  const xpWin = (title, body, y, z = 31) => { const n = mk("xp abs", null, `<div class="tb"><b>${title}</b><u>_</u><u>▢</u><u class="x">×</u></div><div class="bd">${body}</div>`, z); n.style.top = y + "px"; n.style.left = "70px"; return n; };
  const CAP = [
    [4.1, 8.2, "ZHIDAO Protocol", "Игра внутри твоей поездки на Хайнань: <em>3–18 января 2027</em>."],
    [8.9, 10.5, "Сегодня", "Что идёт <em>сейчас</em> и что будет дальше — на одном экране."],
    [10.9, 13.4, "REP и ★", "<em>REP</em> — рейтинг сезона. <em>★</em> — валюта: её тратят в магазине."],
    [14.0, 19.2, "Ивенты", "Игры на всех: заходи по <em>коду комнаты</em> и играй вместе."],
    [19.8, 22.4, "Кейсы", "Сканируй кейс — <em>собирай импланты</em>."],
    [22.8, 25.4, "Коллекция", "Дубли можно <em>обменять</em> или улучшить в Мастерской."],
    [25.9, 27.9, "Карта кампуса", "Где идёт игра — <em>на карте</em> настоящего кампуса."],
    [28.3, 30.6, "Архив", "Каждый день — <em>новый файл</em>. Собери послание Марка Альбертовича."],
  ].map(([a, b, title, body]) => ({ a, b, n: xpWin(title, body, 1600) }));
  CAP.forEach((c) => cue(c.a + 0.08, "pop", 0.8));

  /* ---------- фишки: сцена 1 (разделы) и сцена 3 (игры) ---------- */
  const chip = (text, hue, parent) => { const n = mk("chip abs", null, `<span>${text}</span>`, 32); n.style.background = `linear-gradient(180deg,hsl(${hue},95%,62%),hsl(${hue},90%,38%))`; return n; };
  const CH1 = [["Ивенты", 205, 30, 640, -7, 5.0], ["Кейсы", 140, 800, 900, 6, 5.8], ["REP", 28, 40, 1180, -5, 6.6]].map(([text, hue, x, y, r, a]) => ({ n: chip(text, hue), x, y, r, a, b: 8.0 }));
  const CH3 = [["Рынок Контрабанды", 205, 14.6], ["Шпион", 148, 15.2], ["Протокол 60", 28, 15.8], ["Тайный агент", 285, 16.4], ["Зомби-протокол", 350, 17.0]].map(([text, hue, a], i) => ({ n: chip(text, hue), x: 24, y: 560 + i * 200, r: i % 2 ? 4 : -4, a, b: 18.9 }));
  [...CH1, ...CH3].forEach((c) => cue(c.a + 0.05, "pop", 0.9));

  /* ---------- жёлтые подсказки XP ---------- */
  const bal = (text, x, y, dir, a, b) => { const n = mk("bal abs " + dir, null, text, 33); return { n, x, y, a, b }; };
  const BAL = [
    bal("Что идёт сейчас и что дальше", 540, 560, "u", 9.0, 10.4),
    bal("REP — рейтинг сезона", 420, 590, "u", 11.1, 13.2),
    bal("★ — твои монеты", 730, 410, "u", 11.9, 13.2),
    bal("Сканируй — получай импланты", 540, 940, "d", 20.0, 21.9),
    bal("Дубли — на обмен или в улучшение", 560, 600, "d", 23.0, 25.0),
    bal("Два оформления: Аква и Луна", 540, 430, "u", 25.6, 27.6),
    bal("Файл дня: по слову — к посланию", 540, 700, "d", 28.5, 30.4),
  ];
  BAL.forEach((b) => cue(b.a + 0.05, "pop", 1));

  /* ---------- курсор и клик ---------- */
  const cur = mk("", null, `<svg width="70" height="100" viewBox="0 0 70 100"><path d="M6 4 L6 78 L26 60 L40 92 L54 86 L40 55 L66 55 Z" fill="#fff" stroke="#101a3a" stroke-width="5" stroke-linejoin="round"/></svg>`, 60); cur.id = "cur";
  const ring = mk("abs", null, "", 59); ring.id = "ring";
  const flash = mk("", null, "", 70); flash.id = "flash";
  /* сцена 4: клик по «Сканировать» (координаты на экране сцены), сцена 7: клик по «Играть» */
  const SCAN = [540, 1090];
  cue(21.35, "click", 1); cue(21.45, "scan", 1);
  cue(23.0, "tick", 0.4);

  /* ---------- мастер «Как начать» ---------- */
  const STEPS = ["Войди в свой аккаунт", "Загляни в «Сегодня»", "Играй, копи REP и ★", "Трать ★ в магазине"];
  const wiz = xpWin("Мастер начала работы", `<div class="wz">Добро пожаловать! Четыре шага до игры:</div><ul class="wiz">${STEPS.map((s) => `<li><span class="cb"><svg width="46" height="52" viewBox="0 0 46 52"><path d="M6 28 L18 42 L40 8" fill="none" stroke="#1f9a1f" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span>${s}</span></li>`).join("")}</ul><div class="wbtn"><b>&lt; Назад</b><b class="d">Далее &gt;</b><b>Отмена</b></div>`, 560, 31);
  const ticks = [...wiz.querySelectorAll(".cb svg")];
  const TICK_T = [31.9, 32.9, 33.9, 34.7];
  TICK_T.forEach((t) => cue(t, "ding", 0.9)); cue(30.9, "pop", 0.8);

  /* ---------- финал ---------- */
  const go = mk("go abs", null, "Играть", 34); go.style.left = "260px"; go.style.top = "1180px";
  const outroText = mk("abs", null, `<div style="font:800 56px/1.15 ZS;color:#fff;text-shadow:0 0 24px rgba(20,120,230,.9),0 5px 0 rgba(0,70,160,.5)">Хайнань · 3–18 января 2027</div>`, 34); outroText.style.left = "0"; outroText.style.width = "1080px"; outroText.style.textAlign = "center"; outroText.style.top = "1040px";
  cue(2.35, "chime", 1); cue(36.75, "click", 1); cue(36.85, "tada", 1);
  [4.6, 9.7, 16.0, 26.3, 33.2].forEach((t) => cue(t, "bubble", 0.35));

  /* ---------- seek ---------- */
  const heroPose = (t) => {
    if (t < 2.6) return { x: 0, y: 360, s: 1, o: 1 };
    const k = eIO(pr(t, 2.7, 3.6));
    if (t < 3.7) return { x: 0, y: lerp(360, 20, k), s: lerp(1, 0.52, k), o: 1 - pr(t, 3.3, 3.8) };
    if (t >= 35.3) { const q = eBack(pr(t, 35.4, 36.2)); return { x: 0, y: lerp(560, 330, q), s: lerp(0.5, 1.12, q), o: pr(t, 35.4, 35.8) }; }
    return { x: 0, y: 20, s: 0.52, o: 0 };
  };
  const winPose = (n, t, a, b) => { const i = eBack(pr(t, a, a + 0.42)), o = Math.min(pr(t, a, a + 0.18), 1 - pr(t, b - 0.28, b)); show(n, o); place(n, 0, (1 - i) * 90, lerp(0.9, 1, i)); n.style.transformOrigin = "50% 100%"; };

  function seek(t) {
    /* небо и декор */
    const sk = pr(t, 2.2, 2.9);
    show(sky, sk); show(rays, sk * 0.9); rays.style.transform = `rotate(${t * 2.2}deg)`;
    clouds.forEach((c) => { show(c, sk * +c.dataset.o); c.style.transform = `translateX(${Math.sin(t * 0.25 + +c.dataset.i * 1.7) * 40}px)`; });
    ["hillB", "hillF", "hillG"].forEach((id) => show(document.getElementById(id), sk));
    orbs.forEach((o) => { show(o.n, sk * 0.95); place(o.n, o.x, o.y + Math.sin(t * 0.9 + o.ph) * 16); });
    bubbles.forEach((b) => { show(b.n, sk * 0.85); const y = H + b.s - ((t * b.sp + b.ph) % (H + 2 * b.s)); place(b.n, b.x0 + Math.sin(t * b.wob + b.ph) * b.amp, y); });
    /* загрузка */
    const bootO = t < 2.35 ? 1 : 0;
    show(boot, bootO); show(bar, t < 2.35 && t > 0.3 ? 1 : 0); show(barLabel, t < 2.35 && t > 0.3 ? 1 : 0);
    blocks.forEach((b, i) => { const x = ((t * 330 - i * 28) % 420) - 40; b.style.left = x + "px"; });
    const hp = heroPose(t);
    show(hero, t < 0.2 ? 0 : hp.o * (t < 0.5 ? pr(t, 0.2, 0.6) : 1)); hero.querySelector(".s").style.opacity = t >= 35.3 ? "0" : "1"; place(hero, hp.x, hp.y, hp.s, 0, ""); hero.style.transformOrigin = "540px 0px";
    /* телефон */
    const [px, py, ps, pr_, pry] = pose(t);
    place(phone, px, py + Math.sin(t * 1.3) * 7, ps, pr_, `perspective(1800px) rotateY(${pry}deg)`);
    phone.style.visibility = t > 3.0 && t < 31.1 ? "visible" : "hidden";
    SHOTS.forEach((k) => { const s = SEG.find((g) => g[2] === k); let o = 0, dx = 0; if (s) { const i = Math.min(pr(t, s[0], s[0] + 0.35), 1 - pr(t, s[1] - 0.05, s[1] + 0.3)); o = clamp(i); dx = (1 - pr(t, s[0], s[0] + 0.45)) * 70; } imgs[k].style.opacity = String(o); imgs[k].style.transform = `translateX(${dx}px)`; });
    /* заголовки */
    HEAD.forEach((h) => { const i = pr(t, h.a, h.a + 0.45), o = Math.min(i, 1 - pr(t, h.b - 0.3, h.b)); show(h.n2, o); h.n2.style.transform = `translateY(${70 + (1 - eO(i)) * 80 - (pr(t, h.b - 0.3, h.b)) * 50}px)`; });
    /* окна-подписи */
    CAP.forEach((c) => winPose(c.n, t, c.a, c.b));
    /* фишки */
    [...CH1, ...CH3].forEach((c) => { const i = eBack(pr(t, c.a, c.a + 0.45)), o = Math.min(pr(t, c.a, c.a + 0.15), 1 - pr(t, c.b - 0.3, c.b)); const left = c.x < 500 ? -1 : 1; show(c.n, o); place(c.n, c.x + (1 - i) * left * 500, c.y, lerp(0.7, 1, i), c.r + (1 - i) * left * -10); });
    /* подсказки */
    BAL.forEach((b) => { const i = eBack(pr(t, b.a, b.a + 0.4)), o = Math.min(pr(t, b.a, b.a + 0.14), 1 - pr(t, b.b - 0.3, b.b)); show(b.n, o); const w = b.n.offsetWidth || 400, h = b.n.offsetHeight || 80; place(b.n, b.x - w / 2, b.y - h / 2 + Math.sin(t * 2.2 + b.a) * 4, lerp(0.6, 1, i)); });
    /* сканирование */
    const scanP = pr(t, 21.45, 22.3);
    beam.style.transform = `translateY(${lerp(-150, 1300, eIO(scanP))}px)`; beam.style.opacity = scanP > 0 && scanP < 1 ? "1" : "0";
    /* курсор: клик по «Сканировать» и по «Играть» */
    let cx = -200, cy = -200, co = 0, press = 0, rt = -1, rx = 0, ry = 0;
    if (t > 20.0 && t < 22.0) { const k = eIO(pr(t, 20.0, 21.3)); cx = lerp(900, SCAN[0], k); cy = lerp(1500, SCAN[1], k); co = Math.min(pr(t, 20.0, 20.3), 1 - pr(t, 21.7, 22.0)); if (t > 21.35 && t < 21.55) press = 1; rt = t - 21.35; rx = SCAN[0]; ry = SCAN[1]; }
    if (t > 35.9 && t < 37.6) { const gx = 540, gy = 1240; const k = eIO(pr(t, 35.9, 36.7)); cx = lerp(880, gx, k); cy = lerp(1650, gy, k); co = Math.min(pr(t, 35.9, 36.2), 1 - pr(t, 37.3, 37.6)); if (t > 36.75 && t < 36.95) press = 1; rt = t - 36.75; rx = gx; ry = gy; }
    show(cur, co); place(cur, cx - 6, cy - 4, press ? 0.88 : 1);
    const rp = rt >= 0 && rt < 0.6 ? rt / 0.6 : -1; show(ring, rp >= 0 ? 1 - rp : 0); place(ring, rx - 75, ry - 75, rp >= 0 ? 0.3 + rp * 1.5 : 1);
    /* мастер */
    winPose(wiz, t, 30.9, 35.2);
    ticks.forEach((tk, i) => { const k = pr(t, TICK_T[i], TICK_T[i] + 0.25); tk.style.opacity = String(k); tk.style.transform = `scale(${lerp(1.5, 1, eO(k))})`; });
    /* финал */
    const gi = eBack(pr(t, 35.9, 36.5)); show(go, pr(t, 35.9, 36.2)); place(go, 0, (1 - gi) * 120, (press && t > 36.75 ? 0.95 : 1));
    show(outroText, pr(t, 35.9, 36.4)); place(outroText, 0, 0);
    /* вспышки: после загрузки и на клике «Играть» */
    const f = Math.max(1 - Math.abs(t - 2.28) / 0.5, 0) * 1 + (t > 36.85 ? 0.9 * (1 - pr(t, 36.85, 37.5)) : 0);
    show(flash, clamp(f));
  }
  window.seek = seek; window.CUES = CUES; window.DUR = DUR;
  window.ready = Promise.all([document.fonts.ready, ...Object.values(imgs).map((im) => (im.complete ? 1 : new Promise((r) => (im.onload = r)))), new Promise((r) => { const l = new Image(); l.onload = r; l.src = `${A}zhidao-dragon-logo.png`; })]);
})();
