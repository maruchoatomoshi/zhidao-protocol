"use strict";

/* Живая проверка «входа в игру» (Протокол 60, Рынок, Игры за столом):
     python -m tools.preview_v4_cases --port 8784
     node tools/check_v4_game_door.cjs [http://127.0.0.1:8784] [xp]
   Светлая/тёмная, 390 и 320 px: на входе есть баннер состояния, нет текста мельче 11 px,
   кнопки не ниже 44 px, нет горизонтальной прокрутки и ошибок страницы. */

const { chromium } = require("playwright");
const BASE = (process.argv[2] || "http://127.0.0.1:8784").replace(/\/$/, "");
const DESIGN = process.argv[3] === "xp" ? "xp" : "aero";
const failures = [];
const check = (ok, what, extra) => { if (!ok) failures.push(extra === undefined ? what : `${what}: ${JSON.stringify(extra)}`); };

(async () => {
  const browser = await chromium.launch();
  for (const [theme, width] of [["light", 390], ["dark", 390], ["light", 320]]) {
    const ctx = await browser.newContext({ viewport: { width, height: 844 }, colorScheme: theme });
    await ctx.addInitScript((t) => { localStorage.setItem("zhidao.v4.theme", t); sessionStorage.setItem("zhidao.v4.intro-seen", "1"); }, theme);
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${BASE}/app/${DESIGN === "xp" ? "?design=xp" : ""}`);
    await page.fill('[data-field="username"]', "case.student");
    await page.fill('[data-field="password"]', "preview-only-passphrase");
    await page.click('form[data-step="local"] button[type=submit]');
    await page.waitForSelector('[data-target="more"]', { state: "visible", timeout: 8000 });
    await page.waitForTimeout(800);
    for (const key of ["royale", "market", "table"]) {
      const tag = `${theme} ${width} ${key}`;
      await page.evaluate(() => window.showScreen("games"));
      await page.waitForTimeout(500);
      await page.click(`.catalog-tile[data-key="${key}"]`, { timeout: 4000 });
      await page.waitForTimeout(1500);
      const r = await page.evaluate(() => {
        const vis = (e) => e.offsetParent !== null;
        const doors = [...document.querySelectorAll(".door-state")].filter(vis);
        const small = [...document.querySelectorAll(".door-state *, .door-how *, .door-facts *, .door-pitch")]
          .filter((e) => vis(e) && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 11).length;
        const smallBtn = [...document.querySelectorAll(".door-cta .btn")].filter((b) => vis(b) && b.getBoundingClientRect().height < 44).length;
        return { doors: doors.length, small, smallBtn, hscroll: document.documentElement.scrollWidth > innerWidth + 1 };
      });
      check(r.doors >= 1, `${tag}: нет баннера состояния`, r);
      check(r.small === 0, `${tag}: мелкий текст`, r);
      check(r.smallBtn === 0, `${tag}: кнопка ниже 44px`, r);
      check(!r.hscroll, `${tag}: горизонтальная прокрутка`);
      if (width === 390 && theme === "light") await page.screenshot({ path: `/tmp/door-${key}.png` });
    }
    check(errors.length === 0, `${theme} ${width}: ошибки страницы`, errors);
    await ctx.close();
  }
  await browser.close();
  if (failures.length) { console.log("ПРОВАЛ:\n" + failures.join("\n")); process.exit(1); }
  console.log("вход в игру: всё в порядке");
})();
