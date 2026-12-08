"use strict";
/* Съёмка экранов для ролика v3: каждый экран приложения 390x844 (x3) в двух оформлениях.
     python -m tools.preview_v4_cases --port 8784
     node tools/promo_video/v3/capture.cjs [outdir] [http://127.0.0.1:8784]
   Снимки: <outdir>/aero-<экран>.png и xp-<экран>.png. */
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const OUT = path.resolve(process.argv[2] || path.join(__dirname, "..", "captures"));
const BASE = (process.argv[3] || "http://127.0.0.1:8784").replace(/\/$/, "");
const SCREENS = ["schedule", "rating", "games", "cases", "collection", "campus-map", "story", "shop", "more"];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const skin of ["aero", "xp"]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, colorScheme: "light" });
    await ctx.addInitScript(() => { localStorage.setItem("zhidao.v4.theme", "light"); sessionStorage.setItem("zhidao.v4.intro-seen", "1"); });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/app/${skin === "xp" ? "?design=xp" : ""}`);
    await page.fill('[data-field="username"]', "case.student");
    await page.fill('[data-field="password"]', "preview-only-passphrase");
    await page.click('form[data-step="local"] button[type=submit]');
    await page.waitForSelector('[data-target="more"]', { state: "visible", timeout: 8000 });
    await page.waitForTimeout(1500);
    await page.evaluate(() => document.querySelectorAll(".terminal-footer").forEach((n) => n.style.setProperty("display", "none", "important")));
    for (const s of SCREENS) {
      await page.evaluate((n) => window.showScreen(n), s);
      await page.waitForTimeout(s === "campus-map" ? 5000 : 2200);
      await page.screenshot({ path: path.join(OUT, `${skin}-${s}.png`) });
      console.log("снято", skin, s);
    }
    await ctx.close();
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
