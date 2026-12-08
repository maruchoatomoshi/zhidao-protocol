"use strict";

/* Живая проверка «Коллекции» и каталога имплантов
   (index.html, collection-pass.css, case-play.js, implants.js).

     python -m tools.preview_v4_cases --port 8784
     node tools/check_v4_collection.cjs [outdir] [http://127.0.0.1:8784]

   Данные — настоящие, из preview-сервера. Проверяется: шкала «собрано N из 18»
   совпадает с числом имплантов в инвентаре; число карточек .case-owned-item
   равно числу видов; фильтры «Дубли» и «Расходники» режут сетку и возвращаются
   к «Все»; число силуэтов = 18 минус собранное; тап по карточке открывает
   шторку, по силуэту — тоже; каталог открывается на вкладке, где уже что-то есть
   у игрока; вкладки и поиск работают; строки отмечены «у вас ×N»/«нет»;
   кнопки не ниже 44 px; нет горизонтальной прокрутки, ошибок страницы и CSP
   (светлая, тёмная; 390 и 320 px). Кадры — в outdir (по умолчанию
   .codex-tmp/collection-qa). */

const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const OUT = path.resolve(process.argv[2] || path.join(__dirname, "..", ".codex-tmp", "collection-qa"));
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
    await page.evaluate(() => document.querySelector('.more-tile[data-open-screen="collection"]').click());
    await page.waitForSelector(".case-owned-item", { timeout: 8000 });
    await page.waitForTimeout(1200);
    const tag = `${theme}/${width}`;
    const inv = await page.evaluate(async () => (await (await fetch("/api/v4/seasons/1/cases/inventory")).json()).items);
    const cat = await page.evaluate(async () => (await (await fetch("./assets/implants/implants.json")).json()).implants);
    const codes = new Set(cat.map((i) => i.code));
    const haveImplants = inv.filter((i) => codes.has(i.item_code)).length;
    const dups = inv.filter((i) => i.quantity >= 2).length;
    const misc = inv.filter((i) => !codes.has(i.item_code)).length;
    const s = await page.evaluate(() => ({
      progress: document.getElementById("collectionProgress").textContent, cards: document.querySelectorAll(".case-owned-item").length,
      ghosts: document.querySelectorAll(".coll-ghost").length, chips: [...document.querySelectorAll(".coll-chip")].map((b) => b.textContent),
      overflow: document.documentElement.scrollWidth > innerWidth,
      small: [...document.querySelectorAll('[data-screen="collection"] button, [data-screen="collection"] summary')].filter((b) => b.offsetParent && (b.getBoundingClientRect().height < 43.5 || b.getBoundingClientRect().width < 43.5)).map((b) => (b.className || b.tagName).slice(0, 24)),
    }));
    check(s.progress.startsWith(`Собрано ${haveImplants} из ${cat.length}`), `${tag}: шкала «собрано»`, s.progress);
    check(s.cards === inv.length, `${tag}: карточек столько же, сколько видов`, [s.cards, inv.length]);
    check(s.ghosts === cat.length - haveImplants, `${tag}: силуэтов 18 минус собранное`, s.ghosts);
    check(s.chips.length === 4, `${tag}: четыре фильтра`, s.chips);
    check(s.small.length === 0, `${tag}: кнопки не ниже 44 px`, s.small);
    check(!s.overflow, `${tag}: нет горизонтальной прокрутки`);
    await page.screenshot({ path: path.join(OUT, `collection-${theme}-${width}.png`), fullPage: true });
    // фильтры
    for (const [nth, want, name] of [[2, dups, "Дубли"], [4, misc, "Расходники"]]) {
      const disabled = await page.locator(`.coll-chip:nth-child(${nth})`).isDisabled();
      check(disabled === (want === 0), `${tag}: фильтр «${name}» выключен, только если пуст`, { want, disabled });
      if (want) {
        await page.click(`.coll-chip:nth-child(${nth})`);
        await page.waitForTimeout(300);
        check(await page.locator(".case-owned-item").count() === want, `${tag}: фильтр «${name}»`, want);
      }
    }
    await page.click('.coll-chip:nth-child(1)');
    await page.waitForTimeout(300);
    // шторка по карточке имплантa
    const first = page.locator('.case-owned-item[data-item-code^="implant_"]').first();
    if (await first.count()) {
      await first.click();
      await page.waitForSelector("#implantSheet[open]", { timeout: 3000 });
      await page.waitForTimeout(700);
      const sheet = await page.evaluate(() => { const d = document.getElementById("implantSheet"); const r = d.getBoundingClientRect(); return { h: d.querySelector("h2")?.textContent, effect: d.querySelector(".implant-sheet-effect")?.textContent, bottom: Math.round(r.bottom), vh: innerHeight, x: d.querySelector(".implant-sheet-x").getBoundingClientRect().height }; });
      check(sheet.h && /ПОКА НЕ ВКЛЮЧЁН/.test(sheet.effect) && sheet.x >= 43.5 && sheet.bottom <= sheet.vh + 1, `${tag}: шторка предмета`, sheet);
      if (theme === "light" && width === 390) await page.screenshot({ path: path.join(OUT, "sheet.png") });
      await page.keyboard.press("Escape");
      await page.waitForTimeout(200);
    }
    // силуэт
    if (s.ghosts) {
      await page.evaluate(() => document.getElementById("collectionMissing").setAttribute("open", ""));
      await page.locator(".coll-ghost").first().click();
      await page.waitForSelector("#implantSheet[open]", { timeout: 3000 });
      check(/ещё нет/.test(await page.locator("#implantSheet .own-tag").textContent()), `${tag}: у силуэта «ещё нет»`);
      await page.keyboard.press("Escape");
    }
    // каталог
    await page.evaluate(() => document.querySelector('.implant-catalogue-link').click());
    await page.waitForSelector(".imp-row", { timeout: 5000 });
    await page.waitForTimeout(700);
    const order = ["legendary", "upgraded", "rare"];
    const rarityOf = Object.fromEntries(cat.map((i) => [i.code, i.rarity]));
    const expectTab = order.find((r) => inv.some((i) => rarityOf[i.item_code] === r)) || "rare";
    const names = { legendary: "Легендарные", upgraded: "Улучшенные", rare: "Редкие" };
    const c = await page.evaluate(() => ({
      pressed: [...document.querySelectorAll(".imp-tab")].filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.firstChild.textContent),
      rows: document.querySelectorAll(".imp-row").length, owned: document.querySelectorAll(".imp-row.is-owned").length, honest: Boolean(document.querySelector(".imp-honest")),
      overflow: document.documentElement.scrollWidth > innerWidth,
      small: [...document.querySelectorAll('[data-screen="implants"] button')].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 43.5).map((b) => b.className.slice(0, 20)),
    }));
    check(c.pressed.join() === names[expectTab], `${tag}: каталог открылся на «${names[expectTab]}»`, c.pressed);
    check(c.rows === cat.filter((i) => i.rarity === expectTab).length && c.honest, `${tag}: строки вкладки и плашка «справочник»`, c);
    check(c.owned === inv.filter((i) => rarityOf[i.item_code] === expectTab).length, `${tag}: «у вас» совпадает с инвентарём`, c.owned);
    check(c.small.length === 0 && !c.overflow, `${tag}: каталог — кнопки ≥44 px, без прокрутки вбок`, c);
    await page.click('.imp-tab:nth-child(2)');
    await page.waitForTimeout(400);
    check(await page.locator(".imp-row").count() === cat.filter((i) => i.rarity === "upgraded").length, `${tag}: вкладка «Улучшенные»`);
    await page.fill("#implantSearch", "пан");
    await page.waitForTimeout(300);
    check(await page.locator(".imp-row").count() === 1 && (await page.locator(".imp-row").first().textContent()).includes("Панда"), `${tag}: поиск «пан» находит Панду`);
    check(await page.evaluate(() => document.activeElement.id) === "implantSearch", `${tag}: поиск не теряет фокус`);
    await page.fill("#implantSearch", "");
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, `catalogue-${theme}-${width}.png`), fullPage: true });
    // повторный заход снова начинает с вкладки игрока
    await page.evaluate(() => document.querySelector('[data-screen="implants"] .map-back').click());
    await page.waitForTimeout(300);
    await page.evaluate(() => document.querySelector('.implant-catalogue-link').click());
    await page.waitForSelector(".imp-row");
    await page.waitForTimeout(300);
    check((await page.evaluate(() => [...document.querySelectorAll(".imp-tab")].filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.firstChild.textContent).join())) === names[expectTab], `${tag}: повторный заход — снова вкладка игрока`);
    await ctx.close();
  }
  await browser.close();
  failures.push(...problems);
  if (failures.length) { console.error("ПРОВАЛ:\n- " + failures.join("\n- ")); process.exit(1); }
  console.log(`«Коллекция» и каталог: все проверки прошли, кадры в ${OUT}`);
})();
