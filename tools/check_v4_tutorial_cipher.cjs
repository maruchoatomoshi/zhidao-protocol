"use strict";

/* Живой проход тренировки «Шифровальщики» против preview:
     python -m tools.preview_v4_cases --port 8784
     node tools/check_v4_tutorial_cipher.cjs [http://127.0.0.1:8784]
   Партия за отгадчика (промах, потом победа), партия за капитана (подсказка на 3). */
const { chromium } = require("playwright");
const BASE = (process.argv[2] || "http://127.0.0.1:8784").replace(/\/$/, "");
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 320, height: 568 } });
  await ctx.addInitScript(() => sessionStorage.setItem("zhidao.v4.intro-seen", "1"));
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(`${BASE}/app/`);
  await p.fill('[data-field="username"]', "case.student"); await p.fill('[data-field="password"]', "preview-only-passphrase");
  await p.click('form[data-step="local"] button[type=submit]');
  await p.waitForSelector('[data-target="more"]', { state: "visible" }); await p.waitForTimeout(800);
  await p.evaluate(() => window.showScreen("games")); await p.click('.catalog-tile[data-key="table"]'); await p.waitForTimeout(500);
  const seen = [];
  const stage = async () => { const v = await p.evaluate(() => document.querySelector(".tutor-coach")?.dataset.stage); if (seen[seen.length - 1] !== v) seen.push(v); return v; };
  const open2 = async (zh) => { const c = p.locator(`#gameRoomBody button.cs-card:has(.cs-front b:text-is("${zh}"))`); await c.click(); await p.waitForTimeout(250); await c.click(); await p.waitForTimeout(1500); };
  await p.click('[data-tutorial="cipher"]'); await p.waitForTimeout(900); await stage();
  if (await p.locator("#gameRoom .spy-code-plate").count() || (await p.innerText("#gameRoomTitle")).includes("0000")) errs.push("В тренировке виден код комнаты");
  await p.click("#gameRoomBody >> text=Начать партию"); await p.waitForTimeout(1200); await stage();
  if (await p.locator("#gameRoom").evaluate(el => el.scrollTop > 1)) errs.push("После старта сохранилась прокрутка лобби");
  await p.setViewportSize({ width: 390, height: 844 });
  await open2("书"); await stage();
  await open2("水"); await stage();
  await open2("火"); await stage();
  await p.click("#gameRoomBody >> text=Новая партия"); await p.waitForTimeout(1500); await stage();
  await p.click('#gameRoomBody .cs-count button:text-is("3")'); await p.waitForTimeout(300);
  await p.click("#gameRoomBody >> text=Подсказка на 3"); await p.waitForTimeout(1800); await stage();
  const want = ["lobby","A-guess","A-miss","A-hit","A-win","B-clue","B-win"];
  await b.close();
  if (JSON.stringify(seen) !== JSON.stringify(want) || errs.length) { console.log("ПРОВАЛ", seen, errs); process.exit(1); }
  console.log("тренировка «Шифровальщики»: всё в порядке");
})();
