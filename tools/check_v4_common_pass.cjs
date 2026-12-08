"use strict";

/* Живая проверка «сквозного» прохода: на каждом экране приложения
   (common-pass.css и размеры шрифтов во всех стилях).

     python -m tools.preview_v4_cases --port 8784
     node tools/check_v4_common_pass.cjs [http://127.0.0.1:8784] [xp]

   Для каждого экрана (data-screen), светлая и тёмная темы, 390 и 320 px:
   ни одной кнопки, ссылки, вкладки или summary меньше 44 px по высоте и ширине
   (поле ввода внутри подписи 44 px не считается), ни одного видимого текста
   мельче 11 px, нет горизонтальной прокрутки и ошибок страницы, а каждая
   «Как играть?» (data-game-guide) — единая кнопка .guide-btn с кружком
   .guide-q. */

const { chromium } = require("playwright");

const BASE = (process.argv[2] || "http://127.0.0.1:8784").replace(/\/$/, "");
const DESIGN = process.argv[3] === "xp" ? "xp" : "aero";   // второй аргумент: xp — оформление XP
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
    const names = await page.evaluate(() => [...document.querySelectorAll("[data-screen]")].map((s) => s.dataset.screen));
    for (const name of names) {
      await page.evaluate((n) => window.showScreen(n), name);
      await page.waitForTimeout(1000);   // пока идёт вход экрана, размеры чуть меньше из-за масштаба анимации
      const r = await page.evaluate((n) => {
        const s = document.querySelector(`[data-screen="${n}"]`);
        if (!s || s.hidden || !s.offsetParent) return null;
        const small = [], tiny = new Set(), guides = [];
        s.querySelectorAll("button, a, summary, select, [role=button]").forEach((e) => {
          if (!e.offsetParent) return;
          const b = e.getBoundingClientRect();
          if (b.width < 1) return;
          if (b.height < 43.5 || b.width < 43.5) small.push(`${(e.className || e.tagName).toString().slice(0, 28)} ${Math.round(b.width)}x${Math.round(b.height)}`);
          if (e.dataset.gameGuide) guides.push({ ok: e.classList.contains("guide-btn") && Boolean(e.querySelector(".guide-q")) });
        });
        const walker = document.createTreeWalker(s, NodeFilter.SHOW_TEXT);
        for (let t = walker.nextNode(); t; t = walker.nextNode()) {
          if (!t.textContent.trim() || !t.parentElement.offsetParent) continue;
          const size = parseFloat(getComputedStyle(t.parentElement).fontSize);
          if (size < 11) tiny.add(`${(t.parentElement.className || t.parentElement.tagName).toString().slice(0, 28)} ${size}px`);
        }
        return { small, tiny: [...tiny], guides, overflow: document.documentElement.scrollWidth > innerWidth };
      }, name);
      if (!r) continue;
      const tag = `${theme}/${width}/${name}`;
      check(r.small.length === 0, `${tag}: цели меньше 44 px`, r.small);
      check(r.tiny.length === 0, `${tag}: текст мельче 11 px`, r.tiny);
      check(r.guides.every((g) => g.ok), `${tag}: «Как играть?» — единая кнопка`);
      check(!r.overflow, `${tag}: прокрутка вбок`);
    }
    check(errors.length === 0, `${theme}/${width}: ошибки страницы`, errors.slice(0, 3));
    await ctx.close();
  }
  await browser.close();
  if (failures.length) { console.error("ПРОВАЛ:\n- " + failures.join("\n- ")); process.exit(1); }
  console.log("Сквозной проход: все экраны прошли проверки.");
})();
