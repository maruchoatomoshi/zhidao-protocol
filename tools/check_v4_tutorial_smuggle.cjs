"use strict";

/* Живой проход тренировки «Контрабанда» против preview:
     python -m tools.preview_v4_cases --port 8784
     node tools/check_v4_tutorial_smuggle.cjs [http://127.0.0.1:8784] [папка для скринов]
   Купец: блеф с чаем и жемчугом + взятка 2; таможенник: пропустить, открыть,
   открыть; итоги и пьедестал. */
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
  const stage = async () => { const v = await p.evaluate(() => window.ZhidaoTutorial.state()?.s.stage); if (seen[seen.length - 1] !== v) seen.push(v); return v; };
  const shot = async (n) => { if (OUT) await p.screenshot({ path: `${OUT}/${n}.png` }); };
  // Ролик таможни закрывает экран: жмём «Пропустить», пока он не уйдёт.
  const skip = async () => {
    for (let i = 0; i < 12; i += 1) {
      const film = p.locator("iframe.s3-film.s3-on, .filmskip").locator("visible=true");
      if (!await film.count()) return;
      await p.locator(".filmskip").locator("visible=true").first().click({ timeout: 700 }).catch(() => {});
      await p.frameLocator("iframe.s3-film").locator("button.skip").click({ timeout: 700 }).catch(() => {});
      await p.waitForTimeout(400);
    }
  };
  await p.click('[data-tutorial="smuggle"]'); await p.waitForTimeout(1000); await stage(); await shot("s1");
  await p.click("#gameRoomBody >> text=Начать партию"); await p.waitForTimeout(1500); await stage(); await shot("s2");
  // чай, чай, жемчуг -> блеф; в руке: tea, tea, pearl, ...
  const slots = p.locator(".sm-slot");
  await slots.nth(0).click(); await slots.nth(2).click();
  await p.click("#gameRoomBody .game-actionbar .btn-primary");
  await p.click(".sm-chips .sm-chip >> text=茶叶"); await p.click(".sm-bribes .sm-chip >> text=2 💰");
  await p.waitForTimeout(400); await shot("s3");
  await p.click('#gameRoomBody button:has-text("Отдать сумку")'); await p.waitForTimeout(1500); await skip(); await stage(); await shot("s4");
  await p.click(".zc-btn >> text=Дальше"); await p.waitForTimeout(1500); await skip(); await stage(); await shot("s5");
  // Решение в два касания: первое взводит кнопку, второе выполняет.
  for (const [i, action] of [".is-pass", ".is-open", ".is-open"].entries()) {
    await p.click(`.sm-decide${action}`); await p.waitForTimeout(300);
    await p.click(`.sm-decide${action}`); await p.waitForTimeout(1500); await skip(); await stage(); await shot(`s${6 + i}`);
  }
  await p.click(".zc-btn >> text=Итоги"); await p.waitForTimeout(2500); await stage(); await shot("s9");
  await p.click(".zc-quit"); await p.waitForTimeout(600);
  const left = await p.evaluate(() => Boolean(document.querySelector(".zc")));
  console.log("stages:", seen.join(" > "));
  console.log("coach removed:", !left, "errors:", errs);
  const want = ["lobby", "M-pack", "M-pass", "O-open", "O-done", "over"];
  const ok = want.every((w) => seen.includes(w)) && !left && !errs.length;
  console.log(ok ? "OK" : "FAIL");
  await b.close();
  process.exit(ok ? 0 : 1);
})();
