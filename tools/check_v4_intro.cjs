"use strict";

/* Браузерная проверка заставки (intro.js, intro.css, intro-schedule.js).

   Бэкенд не нужен: приложение отдаётся статикой с теми же заголовками CSP,
   что и в zhidao_v4/api.py (style-src 'self'), — нарушение CSP заставкой
   считается ошибкой. Playwright берётся из окружения (bundled Node runtime).

     node tools/check_v4_intro.cjs [outdir]

   Проверяется: обе сцены в обеих темах доигрывают и убирают себя без ошибок;
   расписание по сезон-дням (подмена Date.now) выбирает «Штамп» 3–9 января
   и «Загрузку» с 10-го; уважаются «уменьшить движение» и выключенные
   анимации; один показ за сессию; пропуск касанием; сцена помещается на
   320×568 и 1280×800; звук (отрисовка сцен, тишина без разрешения и при
   выключении). В outdir (по умолчанию .codex-tmp/intro-qa) пишутся
   кадры в замедлении. Код возврата 1, если что-то не так. */

const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..", "zhidao_v4", "static", "app");
const OUT = path.resolve(process.argv[2] || path.join(__dirname, "..", ".codex-tmp", "intro-qa"));
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json" };
const CSP = "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'";

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  const file = path.join(ROOT, url === "/app/" ? "/index.html" : url.replace(/^\/app/, ""));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; return res.end(); }
  res.setHeader("Content-Type", MIME[path.extname(file)] || "application/octet-stream");
  res.setHeader("Content-Security-Policy", CSP);
  fs.createReadStream(file).pipe(res);
});

const failures = [];
const check = (ok, what, extra) => { if (!ok) failures.push(extra === undefined ? what : `${what}: ${JSON.stringify(extra)}`); };
const state = (page) => page.evaluate(() => ({ element: Boolean(document.getElementById("appIntro")), attr: document.documentElement.dataset.intro || null }));
const gone = (page, timeout = 9000) => page.waitForFunction(() => !document.getElementById("appIntro"), null, { timeout });
const running = (page) => page.waitForFunction(() => document.getElementById("appIntro")?.classList.contains("is-running"), null, { timeout: 4000 });

async function open(browser, { width = 390, height = 844, theme = "light", reducedMotion = "no-preference", fakeNow = "", motion = "" } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme, reducedMotion });
  await context.addInitScript(({ theme, fakeNow, motion }) => {
    try { localStorage.setItem("zhidao.v4.theme", theme); if (motion) localStorage.setItem("zhidao.v4.motion", motion); } catch (err) { /* без хранилища */ }
    if (fakeNow) { const real = Date.now.bind(Date), shift = Date.parse(fakeNow) - real(); Date.now = () => real() + shift; }
  }, { theme, fakeNow, motion });
  const page = await context.newPage();
  const problems = [];
  page.on("pageerror", (err) => problems.push(`pageerror ${err.message}`));
  page.on("console", (msg) => { const text = msg.text(); if (/Content Security|Refused to/.test(text)) problems.push(text.slice(0, 160)); });
  return { context, page, problems };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}/app/`;
  const browser = await chromium.launch();

  // 1. Обе сцены, обе темы: играют, доходят до конца, не нарушают CSP.
  for (const scene of ["stamp", "boot"]) for (const theme of ["light", "dark"]) {
    const { context, page, problems } = await open(browser, { theme });
    await page.goto(`${base}?intro=${scene}&introSpeed=0.3`);
    await running(page);
    const shots = [600, 1500, 2400, 3300];
    const t0 = Date.now();
    for (const ms of shots) { await page.waitForTimeout(Math.max(0, ms / 0.3 - (Date.now() - t0))); await page.screenshot({ path: path.join(OUT, `${scene}-${theme}-${ms}.png`) }); }
    await gone(page);
    check(problems.length === 0, `${scene}/${theme}: ошибки страницы или CSP`, problems);
    check((await state(page)).attr === null, `${scene}/${theme}: data-intro снят`);
    await context.close();
  }

  // 2. Расписание: сезон-день по времени Хайнаня с началом в 07:00.
  const days = [
    ["2026-12-07T12:00:00+08:00", "stamp"], ["2027-01-03T07:01:00+08:00", "stamp"], ["2027-01-09T23:30:00+08:00", "stamp"],
    ["2027-01-10T06:59:00+08:00", "stamp"], ["2027-01-10T07:01:00+08:00", "boot"], ["2027-01-17T12:00:00+08:00", "boot"], ["2027-01-18T12:00:00+08:00", "boot"],
  ];
  for (const [iso, expected] of days) {
    const { context, page } = await open(browser, { fakeNow: iso });
    await page.goto(base);
    const attr = await page.waitForFunction(() => document.documentElement.dataset.intro || null, null, { timeout: 3000 }).then((h) => h.jsonValue()).catch(() => "нет");
    check(attr === expected, `расписание ${iso}`, { got: attr, expected });
    await context.close();
  }

  // 3. Уважает «уменьшить движение» и выключенные анимации.
  for (const [label, options] of [["reduced-motion", { reducedMotion: "reduce" }], ["анимации выключены", { motion: "off" }]]) {
    const { context, page } = await open(browser, options);
    await page.goto(base); await page.waitForTimeout(400);
    const s = await state(page);
    check(!s.element && s.attr === null, `${label}: заставки нет`, s);
    await context.close();
  }

  // 4. Один показ за сессию и пропуск касанием.
  {
    const { context, page } = await open(browser);
    await page.goto(base); await gone(page);
    await page.reload(); await page.waitForTimeout(400);
    check(!(await state(page)).element, "второй запуск в той же сессии без заставки");
    const second = await context.newPage();
    await second.goto(`${base}?intro=boot`); await running(second); await second.waitForTimeout(700);
    const t = Date.now(); await second.mouse.click(200, 400); await gone(second, 4000);
    const skip = Date.now() - t;
    check(skip < 700, "пропуск касанием укладывается в 0,7 с", skip);
    await context.close();
  }

  // 5. Узкий и широкий экран: логотип и приветствие в кадре, без горизонтальной прокрутки.
  for (const [width, height] of [[320, 568], [1280, 800]]) {
    const { context, page } = await open(browser, { width, height });
    await page.goto(`${base}?intro=stamp`); await running(page); await page.waitForTimeout(1900);
    const fit = await page.evaluate(() => {
      const logo = document.querySelector(".ai-logo").getBoundingClientRect(), hello = document.querySelector(".ai-hello").getBoundingClientRect();
      return { left: logo.left, right: logo.right, top: logo.top, helloBottom: hello.bottom, vw: innerWidth, vh: innerHeight, overflow: document.documentElement.scrollWidth > innerWidth };
    });
    check(fit.left >= 0 && fit.right <= fit.vw && fit.top >= 0 && fit.helloBottom <= fit.vh && !fit.overflow, `${width}×${height}: сцена в кадре`, fit);
    await context.close();
  }

  // 6. Звук. Отрисовка каждой сцены в OfflineAudioContext: не тихо, не клиппит,
  //    есть удар штампа на 1110 мс; без разрешения браузера заставка беззвучна
  //    и не падает; ?introSound=off и флаг «выключено» — тишина.
  {
    const { context, page } = await open(browser);
    await page.goto(`${base}?intro=stamp&introSound=off`);
    for (const scene of ["stamp", "boot"]) {
      const r = await page.evaluate(async (scene) => {
        const rate = 44100, off = new OfflineAudioContext(1, rate * 3.4, rate);
        const out = off.createGain(); out.gain.value = window.ZhidaoIntroSound.MASTER; out.connect(off.destination);
        window.ZhidaoIntroSound.schedule(off, out, scene, { t0: 0.05, k: 1 });
        const data = (await off.startRendering()).getChannelData(0);
        let peak = 0, sum = 0; const win = rate * 0.05, rms = [];
        for (let i = 0; i < data.length; i += win) { let e = 0; for (let j = i; j < Math.min(i + win, data.length); j++) { const v = data[j]; e += v * v; peak = Math.max(peak, Math.abs(v)); } rms.push(Math.sqrt(e / win)); sum += e; }
        const loud = (ms) => rms[Math.floor((ms / 1000 + 0.05) / 0.05)] || 0;
        return { peak, nan: data.some((v) => Number.isNaN(v)), loudAt: [0, 400, 1110, 1600, 3300].map(loud), total: Math.sqrt(sum / data.length) };
      }, scene);
      check(!r.nan && r.peak > 0.05 && r.peak < 0.99, `звук ${scene}: пик в разумных пределах`, r);
      check(r.loudAt[1] > 0.0005, `звук ${scene}: слышно в середине сцены`, r);
      check(r.loudAt[4] < 0.002, `звук ${scene}: к концу затихает`, r);
      if (scene === "stamp") check(r.loudAt[2] > r.loudAt[1] * 1.5, "звук штампа: удар громче подготовки", r);
    }
    await context.close();

    // Без разрешения браузера (suspended) — тишина, ошибок нет; с разрешением — голоса ставятся.
    for (const [label, args, expectAudible] of [["без разрешения", [], false], ["с разрешением", ["--autoplay-policy=no-user-gesture-required"], true]]) {
      const b2 = await chromium.launch({ args });
      const c = await b2.newContext({ viewport: { width: 390, height: 844 } });
      const p = await c.newPage(); const errs = [];
      p.on("pageerror", (e) => errs.push(e.message));
      await p.addInitScript(() => {
        const Real = window.AudioContext; window.__voices = 0; window.__states = [];
        window.AudioContext = function () { const x = new Real(); window.__states.push(x.state); const o = x.createOscillator.bind(x); x.createOscillator = () => { window.__voices++; return o(); }; return x; };
      });
      await p.goto(`${base}?intro=boot`); await running(p); await p.waitForTimeout(1500);
      const got = await p.evaluate(() => ({ voices: window.__voices, states: window.__states }));
      check(errs.length === 0, `звук ${label}: без ошибок`, errs);
      check(expectAudible ? got.voices > 20 : got.voices === 0, `звук ${label}: голоса ${expectAudible ? "ставятся" : "не ставятся"}`, got);
      await b2.close();
    }
    // Выключено в «Ещё → Звуки» — тишина.
    const b3 = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
    const c3 = await b3.newContext({ viewport: { width: 390, height: 844 } });
    await c3.addInitScript(() => { localStorage.setItem("zhidao.v4.sounds.muted", "1"); window.__ctx = 0; const R = window.AudioContext; window.AudioContext = function () { window.__ctx++; return new R(); }; });
    const p3 = await c3.newPage(); await p3.goto(`${base}?intro=stamp`); await running(p3); await p3.waitForTimeout(600);
    check((await p3.evaluate(() => window.__ctx)) === 0, "звук: флаг «выключено» не создаёт аудио вовсе");
    await b3.close();
  }

  await browser.close();
  server.close();
  if (failures.length) { console.error(`Не прошло (${failures.length}):\n- ${failures.join("\n- ")}`); process.exit(1); }
  console.log(`Заставка: все проверки прошли. Кадры — ${OUT}`);
})().catch((err) => { console.error(err); server.close(); process.exit(1); });
