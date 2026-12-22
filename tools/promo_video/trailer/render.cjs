"use strict";
/* Рендер трейлера: HTML (index.html + timeline.js) -> кадры 1080x1920 -> MP4 (звук подмешивает audio.py + ffmpeg).
     node tools/promo_video/trailer/render.cjs --keys 1,3,5     контрольные кадры в <out>/keys
     node tools/promo_video/trailer/render.cjs --frames <out>   все кадры JPEG в <out>/frames (--part i/n для параллели)
   Сервер статики поднимается из корня репозитория. */
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright");
const root = path.resolve(__dirname, "..", "..", "..");
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const out = path.resolve(arg("--out", path.join(root, "tools", "promo_video", "trailer", "out")));
const FPS = 30;
const MIME = { ".json": "application/json", ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = path.join(root, rel === "/" ? "tools/promo_video/trailer/index.html" : rel);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" }); fs.createReadStream(file).pipe(res);
});
(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const browser = await chromium.launch({ args: ["--force-color-profile=srgb", "--hide-scrollbars", "--font-render-hinting=none"] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => console.error("pageerror:", e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "networkidle" });
  await page.evaluate(() => window.ready);
  fs.mkdirSync(out, { recursive: true });
  if (process.argv.includes("--cues")) { fs.writeFileSync(path.join(out, "cues.json"), JSON.stringify({ dur: await page.evaluate(() => window.DUR), cues: await page.evaluate(() => window.CUES) }, null, 1)); console.log("cues.json"); }
  const keys = arg("--keys");
  if (keys) {
    fs.mkdirSync(path.join(out, "keys"), { recursive: true });
    for (const t of keys.split(",").map(Number)) { await page.evaluate((x) => window.seek(x), t); await page.screenshot({ path: path.join(out, "keys", `t${String(Math.round(t * 100)).padStart(5, "0")}.png`) }); }
  }
  if (process.argv.includes("--frames")) {
    const dur = await page.evaluate(() => window.DUR), total = Math.round(dur * FPS);
    const [pi, pn] = (arg("--part", "0/1")).split("/").map(Number);
    fs.mkdirSync(path.join(out, "frames"), { recursive: true });
    for (let i = pi; i < total; i += pn) { await page.evaluate((x) => window.seek(x), i / FPS); await page.screenshot({ path: path.join(out, "frames", `f${String(i).padStart(5, "0")}.jpg`), type: "jpeg", quality: 93 }); if (i % 60 === pi) console.log("кадр", i, "/", total); }
  }
  await browser.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
