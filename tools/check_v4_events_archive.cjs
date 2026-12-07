"use strict";

/* Живая проверка «Ивентов» и «Архива» (games-catalog.js, story.js, events-archive.css).

   Нужен локальный сервер с тестовой базой (одноразовые учётки, база стирается
   при остановке):

     python -m tools.preview_v4_cases --port 8784
     node tools/check_v4_events_archive.cjs [outdir] [http://127.0.0.1:8784]

   Ответы /api/v4/today и /api/v4/story подменяются, чтобы проверить каждое
   состояние: «тихо», идёт игра, пусто, архив на 1-й / 4-й день и финал.
   Проверяется: нужные блоки на месте, нет ошибок страницы и CSP, нет
   горизонтальной прокрутки на 390 и 320 px, слова послания видны (контраст
   терминала в светлой теме). Кадры — в outdir (по умолчанию .codex-tmp/ea-qa).
   Код возврата 1, если что-то не так. */

const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const OUT = path.resolve(process.argv[2] || path.join(__dirname, "..", ".codex-tmp", "ea-qa"));
const BASE = (process.argv[3] || "http://127.0.0.1:8784").replace(/\/$/, "");
const failures = [];
const check = (ok, what, extra) => { if (!ok) failures.push(extra === undefined ? what : `${what}: ${JSON.stringify(extra)}`); };

const now = Date.now();
const hainan = (ms) => new Date(ms + 8 * 3600e3).toISOString();
const TODAY = {
  quiet: { items: [{ key: "market", state: "before", open: hainan(now + 72 * 60e3).slice(11, 16), close: "21:00", joined: false }, { key: "capture", state: "waiting", until: hainan(now + 3 * 3600e3).slice(0, 19) + "+08:00" }], feed: [] },
  live: { items: [{ key: "royale", state: "running", alive: 31 }, { key: "market", state: "open", open: "09:00", close: "21:00", joined: true }], feed: [] },
  empty: { items: [], feed: [] },
};
const TITLES = ["Файл один", "Файл два", "Файл три", "Файл четыре", "Файл пять", "Файл шесть", "Файл семь", "Файл восемь", "Файл девять", "Файл десять"];
const WORDS = ["раз", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять", "десять"];
function story(kind) {
  const solved = { d1: 1, d4: 3, fin: 10 }[kind], released = { d1: 2, d4: 4, fin: 10 }[kind];
  const fragments = Array.from({ length: released }, (_, i) => {
    const state = i < solved ? "solved" : i === solved ? "open" : "locked_previous";
    const f = { number: i + 1, code: `f${i + 1}`, surface: "icq", title: TITLES[i], state };
    if (state === "solved") Object.assign(f, { word: WORDS[i], body: ["x"], question: "q" });
    if (state === "open") Object.assign(f, { body: ["x"], question: "q", hint: "h" });
    return f;
  });
  const body = { season_id: 1, season_status: "active", title: "Архив", day: released, released, total: 10, fragments, message: WORDS.map((w, i) => (i < solved ? w : null)), complete: kind === "fin" };
  if (kind === "fin") Object.assign(body, { epilogue: ["Эпилог."], signature: "— подпись", reward: { stars: 20, frame: "fr", name_ru: "Рамка", received: true } });
  return body;
}

async function open(browser, { theme = "light", width = 390, today, story: storyBody, problems }) {
  const ctx = await browser.newContext({ viewport: { width, height: 844 }, colorScheme: theme });
  await ctx.addInitScript((t) => { localStorage.setItem("zhidao.v4.theme", t); sessionStorage.setItem("zhidao.v4.intro-seen", "1"); }, theme);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => problems.push(`pageerror ${e.message}`));
  page.on("console", (m) => { if (/Content Security|Refused to/.test(m.text())) problems.push(m.text().slice(0, 140)); });
  await page.route("**/api/v4/today", (r) => r.fulfill({ json: { season_id: 1, ...today } }));
  await page.route("**/api/v4/story", (r) => r.fulfill({ json: storyBody }));
  await page.goto(`${BASE}/app/`);
  await page.fill('[data-field="username"]', "case.student");
  await page.fill('[data-field="password"]', "preview-only-passphrase");
  await page.click('form[data-step="local"] button[type=submit]');
  await page.waitForSelector('[data-target="games"]', { state: "visible", timeout: 8000 });
  await page.waitForTimeout(800);
  return { ctx, page };
}
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const problems = [];

  for (const theme of ["light", "dark"]) for (const width of [390, 320]) {
    // Ивенты: тихо — кольцо и время; идёт игра — карточка с кнопкой; пусто — без таймера.
    for (const kind of ["quiet", "live", "empty"]) {
      const { ctx, page } = await open(browser, { theme, width, today: TODAY[kind], story: story("d4"), problems });
      await page.evaluate(() => document.querySelector('[data-target="games"]').click());
      await page.waitForSelector(".ev-hero:not([hidden])", { timeout: 5000 });
      await page.waitForTimeout(900);
      const s = await page.evaluate(() => ({
        ring: Boolean(document.querySelector(".ev-ring")), live: Boolean(document.querySelector(".ev-hero-live")),
        ringText: document.querySelector(".ev-ring-main")?.textContent || "", soon: document.querySelectorAll(".catalog-group.is-soon:not([hidden]) .catalog-tile").length,
        times: [...document.querySelectorAll(".catalog-group.is-soon .catalog-time")].map((n) => n.textContent).filter(Boolean),
      }));
      check(kind !== "quiet" || (s.ring && /\d/.test(s.ringText) && !s.live), `ивенты/${kind}/${theme}/${width}: кольцо с временем`, s);
      check(kind !== "live" || (s.live && !s.ring), `ивенты/${kind}/${theme}/${width}: карточка идущей игры`, s);
      check(kind !== "empty" || (!s.ring && !s.live), `ивенты/${kind}/${theme}/${width}: без кольца и карточки`, s);
      check(kind !== "quiet" || s.times.length >= 1, `ивенты/quiet/${theme}/${width}: время в «Дальше сегодня»`, s);
      check(await noOverflow(page), `ивенты/${kind}/${theme}/${width}: нет горизонтальной прокрутки`);
      if (width === 390) await page.screenshot({ path: path.join(OUT, `events-${kind}-${theme}.png`), fullPage: true });
      await ctx.close();
    }
    // Архив: слова видны, лента и «Файл дня» на месте, у финала нет «Файла дня».
    for (const kind of ["d1", "d4", "fin"]) {
      const { ctx, page } = await open(browser, { theme, width, today: TODAY.empty, story: story(kind), problems });
      await page.evaluate(() => window.showScreen("story"));
      await page.waitForSelector("#storyMessage .story-word", { timeout: 5000 });
      await page.waitForTimeout(1500);
      const s = await page.evaluate(() => {
        const words = [...document.querySelectorAll("#storyMessage .story-word.is-found")];
        const probe = words[0];
        const bg = probe ? getComputedStyle(probe.closest(".story-body")).backgroundImage : "";
        return {
          found: words.length, meter: document.querySelectorAll("#storyMeter i.on").length, rows: document.querySelectorAll(".arc-file").length,
          todayHidden: document.getElementById("storyToday").hidden, countdown: document.getElementById("storyCountdown")?.textContent || "",
          darkTerminal: /gradient/.test(bg), wordColor: probe ? getComputedStyle(probe).color : "",
        };
      });
      const solved = { d1: 1, d4: 3, fin: 10 }[kind];
      check(s.found === solved && s.meter === solved, `архив/${kind}/${theme}/${width}: слова и полоса`, s);
      check(s.rows === 10, `архив/${kind}/${theme}/${width}: десять строк ленты`, s);
      check(s.darkTerminal, `архив/${kind}/${theme}/${width}: терминал тёмный`, s);
      check(kind === "fin" ? s.todayHidden : (!s.todayHidden && /\d/.test(s.countdown) || kind === "fin"), `архив/${kind}/${theme}/${width}: «Файл дня»`, s);
      check(await noOverflow(page), `архив/${kind}/${theme}/${width}: нет горизонтальной прокрутки`);
      if (width === 390) await page.screenshot({ path: path.join(OUT, `archive-${kind}-${theme}.png`), fullPage: true });
      await ctx.close();
    }
  }
  check(problems.length === 0, "ошибки страницы или CSP", problems.slice(0, 5));
  await browser.close();
  if (failures.length) { console.error(`Не прошло (${failures.length}):\n- ${failures.join("\n- ")}`); process.exit(1); }
  console.log(`Ивенты и Архив: все проверки прошли. Кадры — ${OUT}`);
})().catch((err) => { console.error(err); process.exit(1); });
