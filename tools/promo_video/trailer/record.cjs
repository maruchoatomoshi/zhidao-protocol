// Запись живого интерфейса OS 1.9: касания настоящие, кадры -- CDP screencast (780x1688, 30 к/с после выравнивания).
// Нужен свежий сервер предпросмотра (встреча и переплавка меняют базу). Аргументы: имена клипов (без них -- все).
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs')
const URL = process.env.ZH_URL || 'http://127.0.0.1:8788/app/os-1.9/', OUT = path.join(__dirname, 'captures', 'clips')
const W = (ms) => new Promise((r) => setTimeout(r, ms))
const INIT = () => {
  // Трейлер в самом трейлере не показываем.
  const get = Storage.prototype.getItem
  Storage.prototype.getItem = function (k) { return /^zhidao\.(trailer19|guide)\./.test(k) ? '1' : get.call(this, k) }
  addEventListener('pointerdown', (e) => {
    const d = document.createElement('div'), s = d.style
    Object.assign(s, { position: 'fixed', left: e.clientX - 28 + 'px', top: e.clientY - 28 + 'px', width: '56px', height: '56px', borderRadius: '50%', border: '3px solid #fff', background: '#ffffff55', boxShadow: '0 0 18px #6fe8ff', pointerEvents: 'none', zIndex: 2147483647 })
    ;(document.querySelector('dialog[open]') || document.body).append(d)
    d.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 420, easing: 'ease-out' }).onfinish = () => d.remove()
  }, true)
  setInterval(() => {
    document.querySelectorAll('.zb-notice,.zb-toast,.zr-toast,#virusAlert19,.terminal-footer').forEach((n) => n.style.setProperty('display', 'none', 'important'))
    for (const n of document.querySelectorAll('small,span,b,i')) if (n.textContent.trim() === 'ДЕМО') n.style.visibility = 'hidden'
  }, 150)
}
;(async () => {
  fs.mkdirSync(OUT, { recursive: true })
  const b = await chromium.launch({ args: ['--force-device-scale-factor=2', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const open = async (user) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: false, timezoneId: 'Asia/Shanghai' })
    await c.clock.install({ time: new Date('2027-01-05T06:10:00Z') })   // те же часы, что у стенда
    await c.addInitScript(INIT); const p = await c.newPage()
    await p.goto(URL); await W(1800); await p.evaluate(() => document.getElementById('appIntro')?.remove())
    await p.fill('#local19 [name=username]', user); await p.fill('#local19 [name=password]', 'preview-only-passphrase'); await p.click('#local19 button'); await W(3800)
    await p.evaluate(() => { document.getElementById('appIntro')?.remove(); window.XiaozhiGuide?.close?.() })
    return { c, p }
  }
  const film = async (p, name) => {
    const s = await p.context().newCDPSession(p), frames = [], taps = []
    s.on('Page.screencastFrame', (f) => { frames.push({ t: f.metadata.timestamp, d: f.data }); s.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
    const t0 = Date.now() / 1000
    await s.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 780, maxHeight: 1688 })
    const tap = async (sel, wait = 900, root = p) => {
      try { const el = (typeof sel === 'string' ? root.locator(sel) : sel).first(); await el.waitFor({ timeout: 5000 }); const r = await el.boundingBox()
        taps.push({ t: Date.now() / 1000 - t0, x: (r.x + r.width / 2) / 390, y: (r.y + r.height / 2) / 844 }); await el.click({ timeout: 5000, force: true }) }
      catch (e) { console.log(name, 'нет касания', String(sel), e.message.split('\n')[0]) }
      await W(wait)
    }
    const stop = async () => {
      await s.send('Page.stopScreencast'); const end = Date.now() / 1000 - t0, dir = path.join(OUT, name)
      fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir)
      const n = Math.floor(end * 30); let j = 0
      for (let i = 0; i < n && frames.length; i++) { while (j + 1 < frames.length && frames[j + 1].t - t0 <= i / 30) j++; fs.writeFileSync(path.join(dir, `f${String(i).padStart(4, '0')}.jpg`), frames[j].d, 'base64') }
      fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify({ n, taps }))
      console.log('клип', name, (n / 30).toFixed(1) + ' с', 'кадров от браузера', frames.length, 'касаний', taps.length)
    }
    return { tap, stop }
  }
  const only = process.argv.slice(2)
  const clip = async (name, fn, user = 'case.student') => {
    if (only.length && !only.includes(name)) return
    const { c, p } = await open(user)
    try { const f = await film(p, name); await fn(p, f.tap); await f.stop() } catch (e) { console.log('FAIL', name, e.message.split('\n')[0]) }
    await c.close()
  }
  const icon = (t) => `#icons .short:has-text("${t}")`
  await clip('desk', async (p, tap) => { await W(700); await tap('#icons [data-open="together"]', 1100); await tap('#sheet #close', 500); await tap('text=МЕНЮ', 1200); await tap('#sheet [data-open="events"]', 1500) })
  if (!only.length || only.includes('meet')) {
    const a = await open('case.student'), o = await open('bot.one')
    for (const x of [a, o]) { await x.p.click('#icons [data-open="together"]'); await W(500); await x.p.click('[data-together="meet"]'); await W(1800) }
    const fa = await film(a.p, 'meetA'), fb = await film(o.p, 'meetB')
    await W(500); await fa.tap('#mShow', 1200)
    const code = await a.p.$$eval('#codePanel19 .cpCells b', (x) => x.map((e) => e.textContent).join(''))
    await fb.tap('#mEnter', 700)
    for (const d of code) await fb.tap(`#codePanel19 [data-key="${d}"]`, 90)
    await W(4200); await fa.stop(); await fb.stop(); await a.c.close(); await o.c.close()
  }
  await clip('cases', async (p, tap) => { await tap(icon('Капсулы'), 2500); const f = p.frameLocator('#inner iframe'); await tap(f.locator('#go'), 9000) })
  await clip('workshop', async (p, tap) => { await tap('#icons [data-open="together"]', 700); await tap('[data-together="workshop"]', 1300); await tap('#social19 button:enabled:has-text("Переплавить")', 700); await tap('#social19 button:has-text("Подтвердить")', 2500) })
  await clip('shelf', async (p, tap) => { await tap('text=МЕНЮ', 700); await tap('#sheet [data-open="events"]', 1600); for (let i = 0; i < 5; i++) await tap('#sheet [aria-label*="ледующ"], #sheet button:has-text("›"):not(:has-text("Играть"))', 750) })
  for (const g of ['royale', 'capture', 'agent', 'table']) await clip('game-' + g, async (p, tap) => {
    await tap('text=МЕНЮ', 500); await tap('#sheet [data-open="events"]', 900)
    await p.evaluate((k) => { const x = document.createElement('button'); x.dataset.liveGame = k; document.body.append(x); x.click(); x.remove() }, g); await W(5000)
    const f = p.frameLocator('#inner iframe')
    if (g === 'royale') { await tap(f.locator('button:has-text("Тренировка")'), 2500); const tr = p.frames().find((x) => x.url().includes('royale-training')); if (tr) { await tap(tr.locator('button:has-text("змея"), button:visible >> nth=2'), 1600); await tap(tr.locator('button:visible >> nth=3'), 1200) } else console.log('нет кадра тренировки', p.frames().map((x) => x.url().slice(-30))) }
    if (g === 'capture') { await f.locator('body').evaluate((n) => { let i = 0; const s = () => { for (const e of n.ownerDocument.querySelectorAll('*')) if (e.scrollHeight > e.clientHeight + 50) e.scrollTop += 5; if (i++ < 150) requestAnimationFrame(s) }; s() }); await W(3000) }
    if (g === 'agent') await W(3500)
    if (g === 'table') await W(2500)
  })
  await clip('shop', async (p, tap) => {
    await tap(icon('Магазин'), 2200); await tap('button:has-text("К автомату")', 3000)
    let f; for (const x of p.frames()) if (await x.locator('#fit').count()) f = x
    for (let i = 0; i < 4; i++) await tap(f.locator('#next'), 900); await tap(f.locator('#look'), 3000) })
  await clip('pass', async (p, tap) => { await tap(icon('Пропуск'), 1800); await tap('#turn', 1500); await tap('#turn', 900); for (const n of [1, 2, 3]) await tap(`[data-symbol="${n}"]`, 800) })
  await clip('zero', async (p, tap) => { await tap('text=Сигнал 00', 2200); const z = p.frameLocator('iframe[src*="zero"]'); await tap(z.locator('.zx-row'), 3500); await tap(z.locator('.zx-chip, .zx-choices button'), 4500) })
  await b.close()
})()
