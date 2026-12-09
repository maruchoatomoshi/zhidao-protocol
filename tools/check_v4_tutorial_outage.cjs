"use strict";

/* Живой проход тренировки «Сбой системы» против preview:
     python -m tools.preview_v4_cases --port 8784
     node tools/check_v4_tutorial_outage.cjs [http://127.0.0.1:8784] [папка для скринов]
   Техник: неверный провод (ошибка), верный, счётчик; затем эксперт: кнопки
   подсказки. Проверяет стадии тренера и что после выхода панель убрана. */
const { chromium } = require("playwright");
const BASE = (process.argv[2] || "http://127.0.0.1:8784").replace(/\/$/, "");
const OUT = process.argv[3] || "";
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => sessionStorage.setItem("zhidao.v4.intro-seen", "1"));
  const p = await ctx.newPage(); const errs = [];
  p.on("pageerror", e => errs.push(e.message));
  await p.goto(`${BASE}/app/`);
  await p.fill('[data-field="username"]', "case.student"); await p.fill('[data-field="password"]', "preview-only-passphrase");
  await p.click('form[data-step="local"] button[type=submit]');
  await p.waitForSelector('[data-target="more"]', { state: "visible" }); await p.waitForTimeout(800);
  await p.evaluate(() => window.showScreen("games")); await p.waitForTimeout(400);
  await p.click('.catalog-tile[data-key="table"]'); await p.waitForTimeout(800);
  const seen = [];
  const stage = async () => { const v = await p.evaluate(() => document.querySelector(".tutor-coach")?.dataset.stage); if (seen[seen.length - 1] !== v) seen.push(v); return v; };
  const shot = async (n) => { if (OUT) await p.screenshot({ path: `${OUT}/${n}.png` }); };
  await p.click('[data-tutorial="outage"]'); await p.waitForTimeout(900); await stage(); await shot("t1");
  await p.click("#gameRoomBody >> text=Начать раунд"); await p.waitForTimeout(1500); await stage(); await shot("t2");
  const wire = (i) => p.locator(".out-wire").nth(i);
  await wire(0).click(); await wire(0).click(); await p.waitForTimeout(900); await stage(); await shot("t3");   // неверный
  await wire(1).click(); await wire(1).click(); await p.waitForTimeout(900); await stage(); await shot("t4");   // верный
  await p.fill(".out-nf input", "45"); await p.click(".out-nf >> text=Ввести"); await p.waitForTimeout(1800); await stage(); await shot("t5");
  await p.click("#gameRoomBody >> text=Следующий раунд"); await p.waitForTimeout(1500); await stage(); await shot("e1");
  await p.click(".tutor-choice >> text=Первый"); await p.waitForTimeout(900); await stage(); await shot("e2");   // неверный
  await p.click(".tutor-choice >> text=Третий"); await p.waitForTimeout(1800); await stage(); await shot("e3");
  await p.click(".tutor-quit"); await p.waitForTimeout(600);
  const left = await p.evaluate(() => Boolean(document.querySelector(".tutor-coach")));
  console.log("stages:", seen.join(" > "));
  console.log("coach removed:", !left, "errors:", errs);
  const want = ["lobby", "T-wires", "T-wires-miss", "T-number", "T-win", "E-wires", "E-miss", "E-win"];
  const ok = want.every((w) => seen.includes(w)) && !left && !errs.length;
  console.log(ok ? "OK" : "FAIL");
  await b.close();
  process.exit(ok ? 0 : 1);
})();
