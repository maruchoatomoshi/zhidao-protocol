"use strict";

/* Живая проверка хаба «Ещё» (index.html, more-hub.css, story.js).

     python -m tools.preview_v4_cases --port 8784
     node tools/check_v4_more_hub.cjs [outdir] [http://127.0.0.1:8784]

   /api/v4/story подменяется: «файл ждёт ответа» и «файла нет». Проверяется:
   все плитки на месте и ведут по своим адресам, имя участника подставлено,
   подпись и точка Архива, NEW! гаснет после открытия раздела, нет ошибок
   страницы и CSP, нет горизонтальной прокрутки и мелких кнопок (светлая,
   тёмная тема; 390 и 320 px). Кадры — в outdir (по умолчанию .codex-tmp/more-qa). */

const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const OUT = path.resolve(process.argv[2] || path.join(__dirname, "..", ".codex-tmp", "more-qa"));
const BASE = (process.argv[3] || "http://127.0.0.1:8784").replace(/\/$/, "");
const failures = [];
const check = (ok, what, extra) => { if (!ok) failures.push(extra === undefined ? what : `${what}: ${JSON.stringify(extra)}`); };
const fragment = (n, state, extra = {}) => ({ number: n, code: `f${n}`, surface: "icq", title: `Файл ${n}`, state, ...extra });
const story = (pending) => {
  const fragments = [fragment(1, "solved", { word: "раз", body: ["x"], question: "q" })];
  if (pending) fragments.push(fragment(2, "open", { body: ["x"], question: "q", hint: "h" }));
  return { season_id: 1, season_status: "active", title: "А", day: fragments.length, released: fragments.length, total: 10, fragments, message: ["раз", ...Array(9).fill(null)], complete: false };
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const problems = [];
  for (const [theme, width] of [["light", 390], ["dark", 390], ["light", 320]]) for (const pending of [true, false]) {
    const ctx = await browser.newContext({ viewport: { width, height: 844 }, colorScheme: theme });
    await ctx.addInitScript((t) => { localStorage.setItem("zhidao.v4.theme", t); sessionStorage.setItem("zhidao.v4.intro-seen", "1"); }, theme);
    const page = await ctx.newPage();
    page.on("pageerror", (e) => problems.push(`pageerror ${e.message}`));
    page.on("console", (m) => { if (/Content Security|Refused to/.test(m.text())) problems.push(m.text().slice(0, 140)); });
    await page.route("**/api/v4/story", (r) => r.fulfill({ json: story(pending) }));
    await page.goto(`${BASE}/app/`);
    await page.fill('[data-field="username"]', "case.student");
    await page.fill('[data-field="password"]', "preview-only-passphrase");
    await page.click('form[data-step="local"] button[type=submit]');
    await page.waitForSelector('[data-target="more"]', { state: "visible", timeout: 8000 });
    await page.waitForTimeout(800);
    await page.evaluate(() => document.querySelector('[data-target="more"]').click());
    await page.waitForTimeout(1300);
    const tag = `${theme}/${width}/${pending ? "файл" : "без файла"}`;
    const s = await page.evaluate(() => ({
      name: document.querySelector(".more-me strong")?.textContent || "",
      tiles: [...document.querySelectorAll(".more-tile:not([hidden]) .more-name")].map((n) => n.firstChild.textContent.trim()),
      sub: document.getElementById("storyArchiveSub")?.textContent || "", dot: getComputedStyle(document.querySelector("#storyArchiveTile .more-dot")).display,
      overflow: document.documentElement.scrollWidth > innerWidth,
      small: [...document.querySelectorAll('[data-screen="more"] button')].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 44).map((b) => b.textContent.trim().slice(0, 20)),
    }));
    check(s.name === "Участник · тест", `${tag}: имя в строке профиля`, s.name);
    check(JSON.stringify(s.tiles) === JSON.stringify(["Коллекция", "Обмен", "Мастерская", "Антивирус", "Встречи", "Архив", "Магазин", "Карта", "Макет"]), `${tag}: плитки и порядок`, s.tiles);
    check(pending ? (s.sub === "Файл ждёт ответа" && s.dot === "block") : (s.sub !== "Файл ждёт ответа" && s.dot === "none"), `${tag}: подпись и точка Архива`, s);
    check(!s.overflow, `${tag}: нет горизонтальной прокрутки`);
    check(s.small.length === 0, `${tag}: кнопки не ниже 44 px`, s.small);
    await page.screenshot({ path: path.join(OUT, `more-${theme}-${width}-${pending ? "file" : "nofile"}.png`), fullPage: true });
    if (theme === "light" && width === 390 && pending) {
      const went = [];
      for (const target of ["collection", "trade", "workshop", "antivirus", "meet", "shop", "campus-map", "campus-model", "profile"]) {
        await page.evaluate(() => document.querySelector('[data-target="more"]').click());
        await page.waitForTimeout(250);
        await page.evaluate((t) => document.querySelector(`.more-me[data-open-screen="${t}"], .more-tile[data-open-screen="${t}"]`).click(), target);
        await page.waitForTimeout(300);
        went.push(await page.evaluate(() => document.documentElement.dataset.currentScreen));
      }
      check(went.join() === "collection,trade,workshop,antivirus,meet,shop,campus-map,campus-model,profile", "плитки ведут на свои экраны", went);
      await page.evaluate(() => document.querySelector('[data-target="more"]').click());
      await page.waitForTimeout(400);
      check(await page.evaluate(() => document.querySelectorAll(".more-tile .new-badge").length) === 0, "NEW! гаснет после открытия разделов");
    }
    await ctx.close();
  }
  check(problems.length === 0, "ошибки страницы или CSP", problems.slice(0, 5));
  await browser.close();
  if (failures.length) { console.error(`Не прошло (${failures.length}):\n- ${failures.join("\n- ")}`); process.exit(1); }
  console.log(`Хаб «Ещё»: все проверки прошли. Кадры — ${OUT}`);
})().catch((err) => { console.error(err); process.exit(1); });
