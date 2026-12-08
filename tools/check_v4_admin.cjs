"use strict";

/* Живая проверка админки (index.html, admin.js, aero-grade.css) под оператором.

     python -m tools.preview_v4_cases --port 8784
     node tools/check_v4_admin.cjs [outdir] [http://127.0.0.1:8784]

   Шесть разделов в порядке Сводка, Участники, Попытки, Дневник, Экономика, Сезоны; погашенных
   плиток нет; каждая плитка открывает свою панель; сетка в два ряда, содержимое панели начинается
   выше 560 px; нет горизонтальной прокрутки, кнопок ниже 44 px и ошибок страницы
   (светлая, тёмная, оформление XP; 390 и 320 px). Кадры — в outdir (по умолчанию .codex-tmp/admin-qa). */

const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const OUT = path.resolve(process.argv[2] || path.join(__dirname, "..", ".codex-tmp", "admin-qa"));
const BASE = (process.argv[3] || "http://127.0.0.1:8784").replace(/\/$/, "");
const failures = [];
const check = (ok, what, extra) => { if (!ok) failures.push(extra === undefined ? what : `${what}: ${JSON.stringify(extra)}`); };
const TABS = ["overview", "roster", "grants", "diary", "economy", "seasons"];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const problems = [];
  for (const [theme, width, design] of [["light", 390, "aero"], ["dark", 390, "aero"], ["light", 320, "aero"], ["light", 390, "xp"]]) {
    const ctx = await browser.newContext({ viewport: { width, height: 844 }, colorScheme: theme });
    await ctx.addInitScript((t) => { localStorage.setItem("zhidao.v4.theme", t); sessionStorage.setItem("zhidao.v4.intro-seen", "1"); }, theme);
    const page = await ctx.newPage();
    page.on("pageerror", (e) => problems.push(`pageerror ${e.message}`));
    page.on("console", (m) => { if (/Content Security|Refused to/.test(m.text())) problems.push(m.text().slice(0, 140)); });
    await page.goto(`${BASE}/app/${design === "xp" ? "?design=xp" : ""}`);
    await page.fill('[data-field="username"]', "case.operator");
    await page.fill('[data-field="password"]', "preview-only-passphrase");
    await page.click('form[data-step="local"] button[type=submit]');
    await page.waitForSelector('[data-target="more"]', { state: "visible", timeout: 8000 });
    await page.waitForTimeout(1200);
    await page.evaluate(() => document.querySelectorAll(".terminal-footer").forEach((n) => n.style.setProperty("display", "none", "important")));
    await page.evaluate(() => window.showScreen("admin"));
    await page.waitForTimeout(1300);
    const tag = `${design}/${theme}/${width}`;
    const s = await page.evaluate(() => {
      const btns = [...document.querySelectorAll(".admin-nav-btn")];
      const rows = new Set(btns.map((b) => Math.round(b.getBoundingClientRect().top)));
      return {
        tabs: btns.map((b) => b.dataset.tab || null),
        standby: document.querySelectorAll(".admin-nav-btn.is-standby, .admin-nav-btn[data-toast]").length,
        rows: rows.size,
        panelTop: Math.round(document.querySelector('[data-tab-panel="admin:overview"]').getBoundingClientRect().top),
        overflow: document.documentElement.scrollWidth > innerWidth,
        small: [...document.querySelectorAll('[data-screen="admin"] button')].filter((b) => b.offsetParent && (b.getBoundingClientRect().height < 43.5 || b.getBoundingClientRect().width < 43.5)).map((b) => (b.className || b.textContent).toString().slice(0, 30)),
      };
    });
    check(JSON.stringify(s.tabs) === JSON.stringify(TABS), `${tag}: разделы и порядок`, s.tabs);
    check(s.standby === 0, `${tag}: погашенных плиток нет`, s.standby);
    check(s.rows === 2, `${tag}: плитки в два ряда`, s.rows);
    check(s.panelTop < 560, `${tag}: панель начинается выше 560 px`, s.panelTop);
    check(!s.overflow, `${tag}: нет горизонтальной прокрутки`);
    check(s.small.length === 0, `${tag}: кнопки не ниже 44 px`, s.small);
    for (const t of TABS) {
      await page.evaluate((x) => document.querySelector(`.admin-nav-btn[data-tab="${x}"]`).click(), t);
      await page.waitForTimeout(350);
      const shown = await page.evaluate(() => [...document.querySelectorAll("[data-tab-panel^='admin:']")].filter((p) => !p.hidden).map((p) => p.dataset.tabPanel));
      check(shown.length === 1 && shown[0] === `admin:${t}`, `${tag}: плитка «${t}» открывает свою панель`, shown);
    }
    await page.evaluate(() => document.querySelector('.admin-nav-btn[data-tab="overview"]').click());
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, `admin-${design}-${theme}-${width}.png`) });
    await ctx.close();
  }
  check(problems.length === 0, "ошибки страницы или CSP", problems.slice(0, 5));
  await browser.close();
  if (failures.length) { console.error(`Не прошло (${failures.length}):\n- ${failures.join("\n- ")}`); process.exit(1); }
  console.log(`Админка: все проверки прошли. Кадры — ${OUT}`);
})().catch((err) => { console.error(err); process.exit(1); });
