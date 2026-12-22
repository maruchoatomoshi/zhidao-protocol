// Снимки настоящих экранов OS 1.9 для трейлера. Сервер предпросмотра: ZH_URL (временная база).
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs')
const URL = process.env.ZH_URL || 'http://127.0.0.1:8788/app/os-1.9/', OUT = path.join(__dirname, 'captures')
;(async () => {
  fs.mkdirSync(OUT, { recursive: true })
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 })
  await p.goto(URL); await p.waitForTimeout(2000)
  const tidy = () => p.evaluate(() => {
    document.getElementById('appIntro')?.remove(); window.XiaozhiGuide?.close?.()
    document.querySelectorAll('.zb-notice,.zb-toast,.zr-toast').forEach(n => n.remove())
    for (const n of document.querySelectorAll('small,span,b,i')) if (n.textContent.trim() === 'ДЕМО') n.style.visibility = 'hidden'
    const f = document.querySelector('#inner iframe'); f?.contentDocument?.getElementById('appIntro')?.remove()
    f?.contentDocument?.querySelector('.terminal-footer')?.style.setProperty('display', 'none')
  })
  const shot = async (n) => { await tidy(); await p.waitForTimeout(150); await p.screenshot({ path: path.join(OUT, n + '.png') }); console.log('ok', n) }
  await tidy(); await p.fill('#local19 [name=username]', 'case.student'); await p.fill('#local19 [name=password]', 'preview-only-passphrase'); await p.click('#local19 button')
  await p.waitForTimeout(4000); await shot('desk')
  const only = process.argv.slice(2)
  const step = async (n, fn) => { if (only.length && !only.includes(n)) return
    try { await p.goto(URL); await p.waitForTimeout(4200); await tidy(); await fn(); await shot(n) } catch (e) { console.log('FAIL', n, e.message.split('\n')[0]) } }
  const icon = async (sel) => { await p.click(sel, { timeout: 4000 }); await p.waitForTimeout(1800); await tidy() }
  const together = async (k) => { await icon('#icons [data-open="together"]'); await p.click('[data-together="' + k + '"]'); await p.waitForTimeout(2000) }
  await step('together', () => icon('#icons [data-open="together"]'))
  await step('meet', () => together('meet'))
  await step('trade', async () => { await together('trade') })
  await step('workshop', () => together('workshop'))
  await step('virus', () => together('antivirus'))
  await step('archive', () => together('story'))
  await step('shop', () => icon('#icons .short:has-text("Магазин")'))
  await step('cases', () => icon('#icons .short:has-text("Кейсы")'))
  await step('pass', () => icon('#icons .short:has-text("Пропуск")'))
  await step('walls', () => icon('#icons .short:has-text("Обои")'))
  await step('today', () => icon('#icons .short:has-text("Сегодня")'))
  await step('games', async () => { await icon('text=МЕНЮ'); await icon('#sheet [data-open="events"]') })
  await step('zero', async () => { await p.click('text=Сигнал 00'); await p.waitForTimeout(3500) })
  for (const w of ['city', 'reef', 'rocket', 'beach']) await step('wall-' + w, () => p.evaluate((k) => {
    const c = document.createElement('canvas'); c.id = 'trw'; c.width = 1170; c.height = 2532; c.style.cssText = 'position:fixed;inset:0;width:390px;height:844px;z-index:99999'; document.body.append(c)
    window.LiveWalls.make(c)(k, 19.2, 0, 4)
  }, w)).then(() => p.evaluate(() => document.getElementById('trw')?.remove()))
  for (const g of ['royale', 'capture', 'agent', 'table']) await step('game-' + g, async () => { await icon('text=МЕНЮ'); await icon('#sheet [data-open="events"]'); await p.evaluate((k) => { const x = document.createElement('button'); x.dataset.liveGame = k; document.body.append(x); x.click(); x.remove() }, g); await p.waitForTimeout(6000) })
  await b.close()
})()
