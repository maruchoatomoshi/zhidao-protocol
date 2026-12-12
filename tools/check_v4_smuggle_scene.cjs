"use strict";

// Только с локальным tools.preview_v4_cases. Состояния комнаты поданы на вход
// реальному аниматору, транзакции и выдачу снимков проверяет test_v4_smuggle.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN });
  try {
    const ctx = await browser.newContext({viewport: {width: 320, height: 568}, isMobile: true, hasTouch: true});
    await ctx.addInitScript(() => sessionStorage.setItem("zhidao.v4.intro-seen", "1"));
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.setDefaultTimeout(6000);
    await page.goto("http://127.0.0.1:8784/app/?design=xp");
    await page.fill('[data-field="username"]', "case.student");
    await page.fill('[data-field="password"]', "preview-only-passphrase");
    await page.click('form[data-step="local"] button[type=submit]');
    await page.waitForSelector('[data-target="more"]');
    await page.evaluate(() => window.showScreen("shop"));
    await page.waitForSelector('.header-balance .hit-counter b');
    assert(await page.evaluate(() => {
      const box = s => document.querySelector(s).getBoundingClientRect();
      const balance = box(".header-balance");
      return balance.width > 0 && box(".app-brand strong").right <= balance.left &&
        balance.right <= box(".profile-fab").left && document.documentElement.scrollWidth === innerWidth;
    }), "Баланс должен быть виден в магазине при 320 px");
    await page.evaluate(() => window.showScreen("games"));
    await page.click('.catalog-tile[data-key="table"]');
    await page.evaluate(() => {
      document.documentElement.dataset.motion = "full";
      const goods = { mango: { zh: "芒果", ru: "манго" }, pearl: { zh: "珍珠", ru: "жемчуг" } };
      const declared = { declared: "mango", count: 3 };
      const table = {1: {money: 40}, 2: {money: 25}, 3: {money: 28}, 4: {money: 27}};
      const decisions = {
        2: {sequence: 3, kind: "pass", bribe: 5, merchant_after: 25, officer_after: 40},
        4: {sequence: 2, kind: "pass", bribe: 3, merchant_after: 27, officer_after: 35},
        3: {sequence: 1, kind: "pass", bribe: 2, merchant_after: 28, officer_after: 32},
      };
      window.replay = (mode) => {
        window.ZhidaoSmuggleFx.reset();
        const run = game => window.ZhidaoSmuggleFx.run({
          room: {code: "0000"}, you: mode === "spectator" ? 4 : 1, game,
          nameOf: id => ["", "Маша", "Ваня", "Саша", "Катя"][id],
        }, {good: code => goods[code]});
        const first = {game: 1, round: 1, phase: "inspect", officer: 1, table, decisions: {}, bags: {2: declared}};
        if (mode === "officer") first.you = {manifest: {2: {weight: 4, expected: 6}}};
        run(first);
        if (mode === "batch") {
          run({...first, round: 2, phase: "pack", officer: 2, bags: {},
            last_round: {round: 1, officer: 1, decisions, declared: {2: declared, 3: declared, 4: declared}}});
        } else {
          run({...first, decisions: {2: {kind: "inspect", honest: false, confiscated: ["pearl"], fine: 5}}});
        }
      };
    });
    const play = mode => page.evaluate(m => window.replay(m), mode);
    const skip = page.locator(".s3-skip");
    await play("batch");
    for (const [merchant, officer] of [["Саша", 30], ["Катя", 32], ["Ваня", 35]]) {
      await page.waitForFunction(name => document.querySelector(".s3-chip small")?.textContent === name, merchant);
      const labels = await page.locator(".s3-chip").allTextContents();
      assert.deepEqual(labels, [merchant + " 30 元", "Маша " + officer + " 元"]);
      await page.keyboard.press("Shift+Tab");
      assert(await skip.evaluate(el => document.activeElement === el));
      await skip.click();
    }
    await skip.waitFor({state: "detached"});
    for (const mode of ["officer", "spectator"]) {
      await play(mode);
      await page.waitForFunction(() => document.querySelector(".s3-cap")?.textContent.startsWith("Весы"));
      const caption = await page.locator(".s3-cap").innerText();
      if (mode === "officer") assert.match(caption, /4 кг, по заявлению 6/);
      else assert.doesNotMatch(caption, /[0-9]/);
      await page.keyboard.press("Escape");
      await skip.waitFor({state: "detached"});
    }
    await play("batch");
    await page.emulateMedia({reducedMotion: "reduce"});
    await skip.waitFor({state: "detached"});
    assert.equal(await page.evaluate(() => window.ZhidaoSmuggleScene.busy()), false);
    await page.emulateMedia({reducedMotion: "no-preference"});
    await play("batch");
    await page.evaluate(() => window.showScreen("schedule"));
    await skip.waitFor({state: "detached"});
    assert.equal(await page.evaluate(() => window.ZhidaoSmuggleScene.busy()), false);
    assert.deepEqual(errors, []);
    console.log("Контрабанда: очередь, баланс, весы, фокус, остановка и XP 320 — OK");
  } finally { await browser.close(); }
})();
