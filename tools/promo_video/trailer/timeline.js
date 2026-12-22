/* Трейлер (36 с, 1080x1920): seek(t) -- чистая функция времени. Экраны -- настоящие снимки OS 1.9 (captures/),
   живые обои рисует сам live-walls.js приложения. CUES -- звуки для ../v3/audio.py. */
(() => {
  const DUR = 36, C = '/tools/promo_video/trailer/captures/', A = '/zhidao_v4/static/app/assets/'
  const stage = document.getElementById('stage')
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
  const pr = (t, a, b) => clamp((t - a) / (b - a))
  const eO = (x) => 1 - Math.pow(1 - x, 3)
  const eBack = (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2)
  const mk = (cls, parent = stage, html = '') => { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; parent.append(n); return n }
  const show = (n, o) => { n.style.opacity = o; n.style.visibility = o < 0.004 ? 'hidden' : 'visible' }
  const win = (t, a, b, f = 0.25) => Math.min(pr(t, a, a + f), 1 - pr(t, b - f, b))
  const CUES = [], cue = (t, type, g = 1) => CUES.push({ t, type, g })

  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  const stars = Array.from({ length: 70 }, () => { const n = mk('star'), r = 2 + rnd() * 5; n.style.width = n.style.height = r + 'px'; return { n, x: rnd() * 1080, y: rnd() * 1920, v: 12 + rnd() * 50, k: rnd() * 6 } })

  /* 1. сигнал */
  const rings = [0, 1, 2].map(() => mk('ring'))
  const first = mk('msg', stage, '<small>НОВОЕ СООБЩЕНИЕ · ?</small><span class="zh"></span><span class="ru"></span>')
  first.style.top = '1050px'
  const who = mk('big', stage, 'Кто это пишет?'); who.style.top = '300px'
  const ZH = '你能看见我吗？', RU = 'Привет. Ты меня видишь?'
  cue(0.4, 'scan', 0.7); for (let i = 0; i < ZH.length; i++) cue(1.0 + i * 0.16, 'tick', 0.55); cue(2.4, 'ding', 0.8); cue(3.5, 'whoosh', 0.8); cue(4.9, 'whoosh', 1)

  /* 2. имя */
  const logo = mk('logo', stage, `<img src="${A}zhidao-dragon-logo.png" style="width:600px">`); logo.style.top = '390px'
  const name = mk('name', stage, 'ZHIDAO'); name.style.top = '1040px'
  const where = mk('where', stage, 'PROTOCOL · ХАЙНАНЬ 2027'); where.style.top = '1220px'
  const intro = mk('big', stage, 'Приложение<br>твоей поездки'); intro.style.top = '1400px'; intro.style.fontSize = '96px'
  cue(5.15, 'chime', 1)

  /* 3-7. телефон */
  const phone = mk('phone')
  /* [с какой секунды, снимок или обои] */
  const SHOTS = [[8, 'desk'], [11.5, 'meet'], [15, 'cases'], [16.5, 'trade'], [18, 'workshop'], [19.5, 'games'], [21, 'game-royale'], [22.2, 'game-capture'], [23.4, 'game-agent'], [24.6, 'shop'], [26.2, 'pass'], [27.4, '@city'], [28.4, '@reef'], [29.4, 'zero']]
  const layers = SHOTS.map(([at, name]) => {
    if (name[0] === '@') { const c = document.createElement('canvas'); c.width = 672; c.height = 1487; phone.append(c); return { at, n: c, draw: window.LiveWalls.make(c), scene: name.slice(1) } }
    const img = new Image(); img.src = C + name + '.png'; phone.append(img); return { at, n: img }
  })
  SHOTS.slice(1).forEach(([at]) => cue(at, 'whoosh', 0.4))
  const HEAD = [
    [8, 11.5, 'Всё в телефоне', 'твой рабочий стол на Хайнане'],
    [11.5, 15, 'Знакомься', 'встреча с другом открывает кусочек картинки'],
    [15, 19.5, 'Собирай и меняйся', 'кейсы · обмен · мастерская'],
    [19.5, 24.6, 'Играйте вместе', 'всей сменой и своей компанией'],
    [24.6, 29.4, 'Сделай своё', 'магазин · карточка · живые обои'],
    [29.4, 32.2, 'И кто-то ждёт', 'сообщения приходят каждый день'],
  ].map(([a, b, title, sub]) => ({ a, b, t: mk('title', stage, title), s: mk('sub', stage, sub) }))
  HEAD.forEach((h) => cue(h.a + 0.1, 'pop', 0.8))
  const CHIPS = [[13.2, 15, 'Кусочек твой!', 330, 1060, -4], [15.3, 16.4, 'Открывай', 90, 1500, -5], [16.7, 17.9, 'Меняйся', 640, 620, 5], [18.3, 19.4, 'Переплавляй', 590, 1420, 4], [19.9, 21, '9 игр на полке', 250, 1560, -3], [21.2, 22.2, 'Китайские слова', 80, 1420, -4], [22.4, 23.4, 'Захват кампуса', 440, 640, 4], [23.6, 24.6, 'Тайный агент', 100, 1500, -4], [25.0, 26.2, 'За звёзды ★', 560, 560, 4], [30.4, 32.2, 'Ответишь?', 360, 1330, -3]]
    .map(([a, b, text, x, y, r]) => { const n = mk('chip', stage, text); n.style.left = x + 'px'; n.style.top = y + 'px'; cue(a, 'bubble', 0.7); return { a, b, n, r } })

  /* 8-9. финал */
  const last = mk('msg', stage, '<small>СЯОЧЖИ · ПОМОЩНИК</small><span class="ru">В плеере появился трек 00. Его нет в списке, а я ничего не добавлял.<br><br>Это не ты?</span>'); last.style.top = '560px'
  const end = mk('big', stage, 'Узнаешь<br>на Хайнане'); end.style.top = '1210px'
  cue(32.2, 'scan', 0.8); cue(32.7, 'ding', 0.7); cue(34.2, 'tada', 0.9)
  const flash = mk('', stage); flash.id = 'flash'

  window.seek = (t) => {
    for (const s of stars) { const y = ((s.y - t * s.v) % 1920 + 1920) % 1920; s.n.style.transform = `translate(${s.x}px,${y}px)`; s.n.style.opacity = 0.25 + 0.5 * Math.abs(Math.sin(t * 1.4 + s.k)) }
    /* сигнал */
    rings.forEach((r, i) => { const k = ((t * 0.55 + i / 3) % 1), d = 80 + k * 900; r.style.width = r.style.height = d + 'px'; r.style.transform = `translate(${-d / 2}px,${-d / 2}px)`; show(r, t < 4.9 ? (1 - k) * win(t, 0.2, 4.9) : t > 32.2 ? (1 - k) * 0.35 : 0) })
    show(first, win(t, 0.8, 4.9)); first.style.transform = `scale(${0.85 + 0.15 * eBack(pr(t, 0.8, 1.3))})`
    first.querySelector('.zh').textContent = ZH.slice(0, Math.floor(pr(t, 1.0, 2.1) * ZH.length)) || ' '
    first.querySelector('.ru').textContent = RU
    first.querySelector('.ru').style.opacity = eO(pr(t, 2.3, 2.8))
    show(who, win(t, 3.5, 4.9))
    /* имя */
    show(logo, win(t, 5, 8)); logo.style.transform = `scale(${0.6 + 0.4 * eBack(pr(t, 5, 5.8)) + 0.04 * pr(t, 5.8, 8)})`
    show(name, win(t, 5.5, 8)); name.style.transform = `translateY(${60 * (1 - eO(pr(t, 5.5, 6.1)))}px)`
    show(where, win(t, 5.9, 8)); show(intro, win(t, 6.4, 8))
    /* телефон */
    show(phone, win(t, 8, 32.2, 0.3))
    let cur = 0; while (cur < SHOTS.length - 1 && t >= SHOTS[cur + 1][0]) cur++
    const enter = eBack(pr(t, 8, 8.9)), tilt = Math.sin(t * 0.7) * 1.2
    const bump = 1 - eO(pr(t, SHOTS[cur][0], SHOTS[cur][0] + 0.45))
    phone.style.transform = `translateY(${(1 - enter) * 1300}px) rotate(${tilt}deg) scale(${1 + bump * 0.025})`
    layers.forEach((l, i) => {
      const on = i === cur ? 1 : i === cur - 1 && t < SHOTS[cur][0] + 0.25 ? 1 : 0
      show(l.n, i === cur ? (cur ? pr(t, l.at, l.at + 0.22) : 1) : on)
      if (on && l.draw) l.draw(l.scene, 19.2, 0, t)
      else if (on) { const z = 1 + 0.035 * pr(t, l.at, l.at + 3); l.n.style.transformOrigin = '50% 40%'; l.n.style.transform = `scale(${z})` }
    })
    for (const h of HEAD) { const o = win(t, h.a, h.b, 0.2); show(h.t, o); show(h.s, o); h.t.style.transform = `scale(${0.8 + 0.2 * eBack(pr(t, h.a, h.a + 0.45))})`; h.s.style.transform = `translateY(${24 * (1 - eO(pr(t, h.a + 0.1, h.a + 0.5)))}px)` }
    for (const c of CHIPS) { show(c.n, win(t, c.a, c.b, 0.12)); c.n.style.transform = `rotate(${c.r}deg) scale(${0.4 + 0.6 * eBack(pr(t, c.a, c.a + 0.35))})` }
    /* финал */
    show(last, win(t, 32.3, 34.4, 0.3)); last.style.transform = `scale(${0.85 + 0.15 * eBack(pr(t, 32.3, 32.8))})`
    show(end, pr(t, 34.3, 34.7)); end.style.transform = `scale(${0.7 + 0.3 * eBack(pr(t, 34.3, 35))})`
    if (t >= 34.3) { show(logo, pr(t, 34.3, 34.8)); logo.style.transform = 'translateY(-90px)'; show(name, pr(t, 34.4, 34.9)); name.style.transform = 'translateY(-200px)'; show(where, pr(t, 34.6, 35.1)); where.style.transform = 'translateY(400px)' } else where.style.transform = ''
    flash.style.opacity = Math.max(0, 1 - Math.abs(t - 5) / 0.22, 1 - Math.abs(t - 8) / 0.18, 1 - Math.abs(t - 32.2) / 0.18) * 0.9
  }
  window.DUR = DUR; window.CUES = CUES
  window.ready = Promise.all([document.fonts.load('700 100px cond', 'ЖA'), document.fonts.load('bold 40px pt', 'ЖA'), ...[...document.images].map((i) => i.decode().catch(() => console.error('нет картинки ' + i.src)))]).then(() => window.seek(0))
})()
