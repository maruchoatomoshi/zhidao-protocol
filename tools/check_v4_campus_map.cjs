"use strict";

/* Живая проверка экрана «Карта кампуса» (index.html, campus-map-pass.css, campus-map.js, capture.js).

     python -m tools.preview_v4_cases --port 8784
     node tools/check_v4_campus_map.cjs [outdir] [http://127.0.0.1:8784]

   Захват берётся из preview-сервера (живая война). Проверяется: карта
   начинается выше 340 px; «назад», «?», «Где я», «+/−», «Метка» и закрытие
   карточки не ниже 44 px; «Где я» и «+/−» лежат на карте; Захват свёрнут в
   одну строку со счётом и раскрывается; тап по объекту наезжает на него и открывает карточку
   поверх карты, тап по пустому месту её закрывает; «+» меняет масштаб;
   подпись библиотеки без «?»; нет горизонтальной прокрутки, ошибок страницы
   и CSP (светлая, тёмная; 390 и 320 px). Кадры — в outdir (по умолчанию
   .codex-tmp/map-qa). */

const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const OUT = path.resolve(process.argv[2] || path.join(__dirname, "..", ".codex-tmp", "map-qa"));
const BASE = (process.argv[3] || "http://127.0.0.1:8784").replace(/\/$/, "");
const failures = [];
const check = (ok, what, extra) => { if (!ok) failures.push(extra === undefined ? what : `${what}: ${JSON.stringify(extra)}`); };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const problems = [];
  for (const [theme, width] of [["light", 390], ["dark", 390], ["light", 320]]) {
    const ctx = await browser.newContext({ viewport: { width, height: 844 }, colorScheme: theme });
    await ctx.addInitScript((t) => { localStorage.setItem("zhidao.v4.theme", t); sessionStorage.setItem("zhidao.v4.intro-seen", "1"); }, theme);
    const page = await ctx.newPage();
    page.on("pageerror", (e) => problems.push(`pageerror ${e.message}`));
    page.on("console", (m) => { if (/Content Security|Refused to/.test(m.text())) problems.push(m.text().slice(0, 140)); });
    await page.goto(`${BASE}/app/`);
    await page.fill('[data-field="username"]', "case.student");
    await page.fill('[data-field="password"]', "preview-only-passphrase");
    await page.click('form[data-step="local"] button[type=submit]');
    await page.waitForSelector('[data-target="more"]', { state: "visible", timeout: 8000 });
    await page.waitForTimeout(600);
    await page.evaluate(() => document.querySelector('[data-target="more"]').click());
    await page.waitForTimeout(300);
    await page.evaluate(() => document.querySelector('.more-tile[data-open-screen="campus-map"]').click());
    await page.waitForSelector("#campusCanvas svg", { timeout: 8000 });
    await page.waitForTimeout(1500);
    const tag = `${theme}/${width}`;
    const box = async (sel) => page.evaluate((s) => { const n = document.querySelector(s); if (!n || !n.offsetParent) return null; const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, sel);
    const mapBox = await box(".campus-map");
    check(mapBox && mapBox.y < 340, `${tag}: карта начинается выше 340 px (под шапкой приложения)`, mapBox);
    for (const sel of ['[data-screen="campus-map"] .map-back', '[data-screen="campus-map"] .map-help', "#campusLocate", "#campusReset", "#campusZoomIn", "#campusZoomOut", "#campusBeaconScan", "#mapGameToggle"]) {
      const b = await box(sel);
      check(b && b.h >= 44 - 0.5 && b.w >= 44 - 0.5, `${tag}: ${sel} не меньше 44 px`, b);
    }
    for (const sel of ["#campusLocate", "#campusReset", "#campusZoomIn", "#campusZoomOut"]) {
      const b = await box(sel);
      check(b && mapBox && b.x >= mapBox.x && b.y >= mapBox.y && b.x + b.w <= mapBox.x + mapBox.w + 1 && b.y + b.h <= mapBox.y + mapBox.h + 1, `${tag}: ${sel} лежит на карте`);
    }
    const g = await page.evaluate(() => ({
      shown: !document.getElementById("mapGame").hidden, score: document.getElementById("mapGameScore").textContent,
      bodyH: document.getElementById("mapGameBody").getBoundingClientRect().height, expanded: document.getElementById("mapGameToggle").getAttribute("aria-expanded"),
      lib: [...document.querySelectorAll(".campus-label-group")].map((n) => n.textContent),
    }));
    check(g.shown && /Лазурные \d+/.test(g.score) && g.bodyH < 2 && g.expanded === "false", `${tag}: Захват свёрнут со счётом`, g);
    check(g.lib.some((t) => /Библиотека/.test(t)) && !g.lib.some((t) => /Библиотека\s*\?/.test(t)), `${tag}: библиотека без «?»`, g.lib);
    await page.click("#mapGameToggle");
    await page.waitForTimeout(700);
    check(await page.evaluate(() => document.getElementById("mapGameBody").getBoundingClientRect().height) > 40, `${tag}: Захват раскрывается`);
    await page.click("#mapGameToggle");
    await page.waitForTimeout(600);
    // тап по объекту → карточка поверх карты
    const target = await page.evaluate(() => {
      const n = [...document.querySelectorAll('.campus-feat[data-interactive="true"]')].find((x) => { const r = x.getBoundingClientRect(), m = document.querySelector(".campus-map").getBoundingClientRect(); return r.width > 18 && r.x > m.x + 20 && r.right < m.right - 20 && r.y > m.y + 20 && r.y < m.y + m.height * 0.5; });
      if (!n) return null; const r = n.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    });
    check(Boolean(target), `${tag}: есть объект для тапа`);
    if (target) {
      await page.mouse.click(target.x, target.y);
      await page.waitForTimeout(700);
      const card = await box("#campusInfo");
      check(card && mapBox && card.y >= mapBox.y && card.y + card.h <= mapBox.y + mapBox.h + 1, `${tag}: карточка точки поверх карты`, card);
      const sel = await page.evaluate(() => { const n = document.querySelector(".campus-feat.is-selected"); if (!n) return null; const r = n.getBoundingClientRect(), m = document.querySelector(".campus-map").getBoundingClientRect(); return { cx: (r.x + r.width / 2 - m.x) / m.width, cy: (r.y + r.height / 2 - m.y) / m.height }; });
      check(sel && Math.abs(sel.cx - 0.5) < 0.12 && sel.cy > 0.15 && sel.cy < 0.45, `${tag}: выбранный объект наехал в верхнюю треть карты`, sel);
      const close = await box("#campusInfoClose");
      check(close && close.h >= 43.5 && close.w >= 43.5, `${tag}: закрытие карточки не меньше 44 px`, close);
      await page.screenshot({ path: path.join(OUT, `map-${theme}-${width}-card.png`), fullPage: true });
      await page.mouse.click(mapBox.x + 6, mapBox.y + mapBox.h * 0.3);
      await page.waitForTimeout(400);
      check(await box("#campusInfo") === null, `${tag}: тап по пустому месту закрывает карточку`);
    }
    const before = await page.evaluate(() => document.querySelector("#campusCanvas svg g")?.getAttribute("transform") || document.querySelector("#campusCanvas svg").innerHTML.length);
    await page.click("#campusZoomIn");
    await page.waitForTimeout(300);
    const after = await page.evaluate(() => document.querySelector("#campusCanvas svg g")?.getAttribute("transform") || document.querySelector("#campusCanvas svg").innerHTML.length);
    await page.click("#campusReset");
    const transform = () => page.locator("#campusCanvas svg g[transform]").first().getAttribute("transform");
    check(await transform() === "translate(0 0) scale(1)", `${tag}: возврат к обзору`);
    for (let i = 0; i < 3; i++) {
      await page.mouse.move(mapBox.x + mapBox.w / 2, mapBox.y + mapBox.h * 0.65);
      await page.mouse.down();
      await page.mouse.move(mapBox.x + mapBox.w / 2, mapBox.y + mapBox.h * 0.1, { steps: 5 });
      await page.mouse.up();
    }
    const dy = await page.evaluate(() => {
      const svg = document.querySelector("#campusCanvas svg");
      const layer = svg.querySelector("g[transform]");
      return layer.transform.baseVal.getItem(0).matrix.f / svg.viewBox.baseVal.height;
    });
    check(dy < 0 && dy >= -0.14, `${tag}: карта не уходит за экран`, dy);
    await page.click("#campusReset");
    check(await transform() === "translate(0 0) scale(1)", `${tag}: сброс сдвига`);
    check(before !== after, `${tag}: «+» меняет масштаб`, { before, after });
    check(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${tag}: нет горизонтальной прокрутки`);
    await page.screenshot({ path: path.join(OUT, `map-${theme}-${width}.png`), fullPage: true });
    await ctx.close();
  }
  await browser.close();
  failures.push(...problems);
  if (failures.length) { console.error("ПРОВАЛ:\n- " + failures.join("\n- ")); process.exit(1); }
  console.log(`«Карта кампуса»: все проверки прошли, кадры в ${OUT}`);
})();
