"use strict";

/* Живая проверка главной «Сегодня» (index.html, today-home.css, home-now.js, home-sky.js).

     python -m tools.preview_v4_cases --port 8784
     node tools/check_v4_today_home.cjs [outdir] [http://127.0.0.1:8784]

   /api/v4/today подменяется шестью снимками: тихо, идёт игра, окно захвата
   закрывается, рынок скоро, много повторов в ленте, пусто. Проверяется: остров
   не выше 160 px, «Сейчас» есть в каждом состоянии, кольцо в тихом, кнопка
   «Войти» в игре, лента сложена в ×N и обрезана до 4 строк с «Показать ещё»,
   «Мой день» не пуст и содержит завтрашний файл, нет ошибок страницы и CSP,
   нет горизонтальной прокрутки и кнопок ниже 44 px (светлая и тёмная темы;
   390 и 320 px). Кадры — в outdir (по умолчанию .codex-tmp/today-qa). */

const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const OUT = path.resolve(process.argv[2] || path.join(__dirname, "..", ".codex-tmp", "today-qa"));
const BASE = (process.argv[3] || "http://127.0.0.1:8784").replace(/\/$/, "");
const failures = [];
const check = (ok, what, extra) => { if (!ok) failures.push(extra === undefined ? what : `${what}: ${JSON.stringify(extra)}`); };
const iso = (min) => new Date(Date.now() + min * 60000).toISOString();
const scans = (n) => Array.from({ length: n }, (_, i) => ({ id: 100 + i, kind: "scans", scans: 1, at: iso(-30 - i) }));
const SNAP = {
  quiet: { items: [{ key: "market", state: "before", open: "23:30", close: "23:59" }], feed: scans(1) },
  live: { items: [{ key: "royale", state: "running", alive: 12 }, { key: "market", state: "open", open: "00:00", close: "23:59", joined: false }, { key: "story" }], feed: scans(5) },
  hot: { items: [{ key: "capture", state: "open", until: iso(4) }], feed: scans(2) },
  soon: { items: [{ key: "capture", state: "waiting", until: iso(50) }], feed: [] },
  repeats: { items: [{ key: "agent", has_mission: true }, { key: "story" }], feed: [...scans(6), { id: 300, kind: "diary", rep: 5, stars: 15, at: iso(-90) }, { id: 301, kind: "trade", at: iso(-120) }, { id: 302, kind: "prize", game: "royale", stars: 10, at: iso(-140) }] },
  empty: { items: [], feed: [] },
};
const EXPECT = {
  quiet: { calm: true, feed: 1 }, live: { calm: false, feed: 2, chips: 1 }, hot: { calm: false, hot: true, feed: 1 },
  soon: { calm: true, feed: 0 }, repeats: { calm: false, feed: 4, more: true, mult: "×6" }, empty: { calm: true, feed: 0 },
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const problems = [];
  for (const [theme, width] of [["light", 390], ["dark", 390], ["light", 320]]) for (const key of Object.keys(SNAP)) {
    const ctx = await browser.newContext({ viewport: { width, height: 844 }, colorScheme: theme });
    await ctx.addInitScript((t) => { localStorage.setItem("zhidao.v4.theme", t); sessionStorage.setItem("zhidao.v4.intro-seen", "1"); }, theme);
    const page = await ctx.newPage();
    page.on("pageerror", (e) => problems.push(`pageerror ${e.message}`));
    page.on("console", (m) => { if (/Content Security|Refused to/.test(m.text())) problems.push(m.text().slice(0, 140)); });
    await page.route("**/api/v4/today", (r) => r.fulfill({ json: { season_id: 1, ...SNAP[key] } }));
    await page.goto(`${BASE}/app/`);
    await page.fill('[data-field="username"]', "case.student");
    await page.fill('[data-field="password"]', "preview-only-passphrase");
    await page.click('form[data-step="local"] button[type=submit]');
    await page.waitForSelector("#homeNow:not([hidden])", { timeout: 8000 });
    await page.waitForTimeout(1500);
    const tag = `${theme}/${width}/${key}`;
    const x = EXPECT[key];
    const s = await page.evaluate(() => {
      const $ = (q) => document.querySelector(q);
      return {
        hero: $(".journey-card").getBoundingClientRect().height,
        day: $(".journey-day")?.textContent || "", dayHidden: $(".journey-day")?.hidden,
        calm: Boolean($(".now-calm")), ring: Boolean($(".now-ring-arc")), live: $(".now-row.is-live .now-action")?.textContent || "", hot: Boolean($(".now-row.is-hot")),
        chips: document.querySelectorAll(".now-chip").length,
        rows: document.querySelectorAll(".day-row").length, lastDay: [...document.querySelectorAll(".day-row b")].pop()?.textContent || "", dayEmpty: Boolean($(".day-empty")),
        feed: document.querySelectorAll(".feed-row").length, more: !$("#homeFeedMore").hidden, mult: $(".feed-mult")?.textContent || "", feedEmpty: !$("#homeFeedEmpty").hidden,
        overflow: document.documentElement.scrollWidth > innerWidth,
        small: [...document.querySelectorAll('[data-screen="schedule"] button')].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 44).map((b) => b.className.slice(0, 20)),
      };
    });
    check(s.hero <= 160, `${tag}: остров не выше 160 px`, s.hero);
    check(s.dayHidden || /^(ДЕНЬ \d+ \/ 16|ДО ПОЕЗДКИ \d+ ДН\.)$/.test(s.day), `${tag}: счётчик дня`, s.day);
    check(s.calm === x.calm && (x.calm ? s.ring : s.live !== ""), `${tag}: «Сейчас» — ${x.calm ? "кольцо" : "действие"}`, s);
    check(Boolean(x.hot) === s.hot, `${tag}: красная карточка только при закрытии`, s.hot);
    check(s.chips === (x.chips || 0), `${tag}: чипы других игр`, s.chips);
    check(s.rows >= 1 && !s.dayEmpty && s.lastDay.startsWith("Новый файл дня"), `${tag}: «Мой день» с завтрашним файлом`, s);
    check(s.feed === x.feed || (x.feed === 0 && s.feedEmpty), `${tag}: строк в ленте`, s.feed);
    check(Boolean(x.more) === s.more, `${tag}: «Показать ещё»`, s.more);
    if (x.mult) check(s.mult === x.mult, `${tag}: повторы сложены`, s.mult);
    check(!s.overflow, `${tag}: нет горизонтальной прокрутки`);
    check(s.small.length === 0, `${tag}: кнопки не ниже 44 px`, s.small);
    if (x.more) {
      await page.click("#homeFeedMore");
      await page.waitForTimeout(400);
      check(await page.locator(".feed-row").count() === 5, `${tag}: развернулась до пяти строк`);
    }
    await page.screenshot({ path: path.join(OUT, `${tag.replace(/\//g, "-")}.png`), fullPage: true });
    await ctx.close();
  }
  await browser.close();
  failures.push(...problems);
  if (failures.length) { console.error("ПРОВАЛ:\n- " + failures.join("\n- ")); process.exit(1); }
  console.log(`главная «Сегодня»: все проверки прошли, кадры в ${OUT}`);
})();
