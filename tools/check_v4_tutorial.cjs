"use strict";

/* Живой проход тренировки «Шпион Протокола» против preview:
     python -m tools.preview_v4_cases --port 8784
     node tools/check_v4_tutorial.cjs [http://127.0.0.1:8784]
   Играет раунд за агента и раунд за шпиона по подсказкам тренера, проверяет
   стадии подсказок и что после выхода панель убрана. */
const { chromium } = require("playwright");
const BASE = (process.argv[2] || "http://127.0.0.1:8784").replace(/\/$/, "");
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
  const stage = async () => { const v = await p.evaluate(() => window.ZhidaoTutorial.state()?.s.stage); if (seen[seen.length - 1] !== v) seen.push(v); return v; };
  const shot = async () => {};
  await p.click('[data-tutorial="spy"]'); await p.waitForTimeout(900); await stage(); await shot("1");
  await p.click("#gameRoomBody >> text=Начать раунд"); await p.waitForTimeout(1200); await stage();
  const card = p.locator(".spy-card"); const box = await card.boundingBox();
  await p.mouse.move(box.x + 50, box.y + 30); await p.mouse.down(); await p.waitForTimeout(500); await shot("2"); await p.mouse.up();
  await p.waitForTimeout(2500); await stage();
  // Свой вопрос: выбрать, увидеть ответ бота, передать ход.
  await p.click(".sp-question >> nth=1"); await p.waitForTimeout(700); await shot("2b");
  await p.click("#gameRoomBody .sp-next"); await p.waitForTimeout(2500); await stage(); await shot("3");
  await p.click("#gameRoomBody >> text=Нет"); await p.waitForTimeout(2500); await stage();
  // Выбор шпиона — касанием за столом, дважды.
  await p.click("#gameRoomBody >> text=Обвинить"); await p.click('.sp-seat:has-text("Лиса")', { force: true }); await p.waitForTimeout(300);
  await p.click('.sp-seat:has-text("Лиса")', { force: true }); await p.waitForTimeout(2500); await stage(); await shot("4");
  await p.click("#gameRoomBody >> text=Следующий раунд"); await p.waitForTimeout(1500); await stage();
  await p.click("#gameRoomBody >> text=Знаю место"); await p.waitForTimeout(300);
  await p.click('.spy-place:has-text("Пляж")'); await p.waitForTimeout(300); await p.click('.spy-place:has-text("Пляж")'); await p.waitForTimeout(2500);
  await stage(); await shot("5");
  await p.click(".zc-quit"); await p.waitForTimeout(800);
  if (await p.evaluate(() => Boolean(document.querySelector(".zc")) || document.getElementById("gameIntro").hidden)) errs.push("панель осталась после выхода");
  const want = ["lobby","card","ask","vote","accuse","agent-done","spy","done"];
  const ok = JSON.stringify(seen) === JSON.stringify(want) && errs.length === 0;
  await b.close();
  if (!ok) { console.log("ПРОВАЛ", seen, errs); process.exit(1); }
  console.log("тренировка «Шпион»: всё в порядке");
})();
