/* Трейлер (36 с, 1080x1920): seek(t) -- чистая функция времени. Внутри телефонов -- запись настоящего интерфейса
   (captures/clips, record.cjs); живые обои рисует live-walls.js приложения. Склейки по долям 120 уд/мин.
   CUES -- эффекты для ../v3/audio.py, ритм -- music.py. */
(() => {
  const DUR = 36, C = '/tools/promo_video/trailer/captures/clips/', A = '/zhidao_v4/static/app/assets/'
  const stage = document.getElementById('stage')
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
  const pr = (t, a, b) => clamp((t - a) / (b - a))
  const eO = (x) => 1 - Math.pow(1 - x, 3)
  const eBack = (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2)
  const mk = (cls, parent = stage, html = '') => { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; parent.append(n); return n }
  const show = (n, o) => { n.style.opacity = o; n.style.visibility = o < 0.004 ? 'hidden' : 'visible' }
  const win = (t, a, b, f = 0.2) => Math.min(pr(t, a, a + f), 1 - pr(t, b - f, b))
  const CUES = [], cue = (t, type, g = 1) => CUES.push({ t, type, g })
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  const stars = Array.from({ length: 80 }, () => { const n = mk('star'), r = 2 + rnd() * 5; n.style.width = n.style.height = r + 'px'; return { n, x: rnd() * 1080, y: rnd() * 1920, v: 20 + rnd() * 90, k: rnd() * 6 } })
  const beat = (t) => (t >= 5 && t < 32 ? Math.exp(-((t * 2) % 1) * 6) : 0)

  /* 1. сигнал */
  const rings = [0, 1, 2].map(() => mk('ring'))
  const first = mk('msg', stage, '<small>НОВОЕ СООБЩЕНИЕ · ?</small><span class="zh"></span><span class="ru"></span>'); first.style.top = '1050px'
  const who = mk('big', stage, 'Кто это пишет?'); who.style.top = '300px'
  const ZH = '你能看见我吗？'
  cue(0.3, 'scan', 0.7); for (let i = 0; i < ZH.length; i++) cue(0.8 + i * 0.16, 'tick', 0.6); cue(2.2, 'ding', 0.8); cue(3.4, 'whoosh', 0.8)

  /* 2. имя */
  const logo = mk('logo', stage, `<img src="${A}zhidao-dragon-logo.png" style="width:600px">`); logo.style.top = '390px'
  const name = mk('name', stage, 'ZHIDAO'); name.style.top = '1040px'
  const where = mk('where', stage, 'PROTOCOL · ХАЙНАНЬ 2027'); where.style.top = '1220px'
  const intro = mk('big', stage, 'Приложение<br>твоей поездки'); intro.style.top = '1400px'; intro.style.fontSize = '96px'
  cue(5, 'chime', 1)

  /* 3. телефоны. SCENES: [с, до, клип, с какой секунды клипа, скорость, поза] */
  const SCENES = [
    [8, 10, 'desk', 0.6, 1.25], [10, 14, 'meetA', 0.6, 1.3, 'left'], [10, 14, 'meetB', 0.6, 1.3, 'right'],
    [14, 16.5, 'cases', 7.6, 1.8], [16.5, 18, 'workshop', 2.0, 1.7], [18, 20, 'shelf', 1.3, 2.4],
    [20, 21, 'game-royale', 8.6, 1.8], [21, 22.5, 'game-capture', 8.0, 1.5], [22.5, 23.5, 'game-agent', 8.0, 1.4],
    [23.5, 24.3, 'shop', 6.6, 8], [24.3, 25, 'shop', 16.8, 2], [25, 27, 'pass', 1.5, 2.6],
    [27, 28, '@city'], [28, 29, '@beach'], [29, 30, '@reef'],
    [30, 32.5, 'zero', 2.3, 1.5],
  ].map(([a, b, clip, from, speed, pose], i) => ({ a, b, clip, from, speed, pose, i }))
  for (const s of SCENES) {
    s.el = mk('phone' + (s.pose ? ' half' : ''))
    if (s.clip[0] === '@') { s.canvas = document.createElement('canvas'); s.canvas.width = 672; s.canvas.height = 1487; s.el.append(s.canvas); s.draw = window.LiveWalls.make(s.canvas) }
    else { s.img = new Image(); s.el.append(s.img) }
  }
  const HEAD = [
    [8, 10, 'Всё в телефоне', 'твой рабочий стол на Хайнане'],
    [10, 14, 'Знакомься', 'один показывает код — другой вводит'],
    [14, 16.5, 'Открывай', 'капсулы с призами'],
    [16.5, 18, 'Переплавляй', '4 одинаковых — в новый'],
    [18, 23.5, 'Играйте вместе', 'всей сменой и своей компанией'],
    [23.5, 25, 'Трать звёзды', 'автомат с подарками'],
    [25, 30, 'Сделай своё', 'пропуск, эмблемы и живые обои'],
    [30, 32.5, 'Кто-то ждёт', 'ответишь ему?'],
  ].map(([a, b, title, sub]) => ({ a, b, t: mk('title', stage, title), s: mk('sub', stage, sub) }))
  HEAD.forEach((h) => cue(h.a, 'pop', 0.8))
  const CHIPS = [[12.6, 14, 'Кусочек пазла — обоим!', 215, 1640, -3], [19, 20, '8 игр', 410, 1620, -4], [20.1, 21, 'Китайские слова', 90, 1500, -5], [21.2, 22.5, 'Захват кампуса', 470, 720, 4], [22.6, 23.5, 'Тайный агент', 100, 1520, -4], [31.2, 32.5, 'Можно по-китайски', 270, 620, -3]]
    .map(([a, b, text, x, y, r]) => { const n = mk('chip', stage, text); n.style.left = x + 'px'; n.style.top = y + 'px'; cue(a, 'bubble', 0.7); return { a, b, n, r } })
  const versus = mk('big', stage, '⇄'); versus.style.top = '960px'; versus.style.fontSize = '170px'

  /* 4. финал */
  const last = mk('msg', stage, '<small>СЯОЧЖИ · ПОМОЩНИК</small><span class="ru">В плеере появился трек 00. Его нет в списке, а я ничего не добавлял.<br><br>Это не ты?</span>'); last.style.top = '560px'
  const end = mk('big', stage, 'Узнаешь<br>на Хайнане'); end.style.top = '1210px'
  cue(32.5, 'scan', 0.8); cue(33, 'ding', 0.7); cue(34.5, 'tada', 0.9)
  const flash = mk('', stage); flash.id = 'flash'
  const clips = {}

  const src = (s, t) => { const c = clips[s.clip]; const i = clamp(Math.round((s.from + (t - s.a) * s.speed) * 30), 0, c.n - 1); return C + s.clip + '/f' + String(i).padStart(4, '0') + '.jpg' }
  const phone = (s, t) => {
    const k = t - s.a, enter = eO(pr(k, 0, 0.28)), dir = s.i % 2 ? 1 : -1
    const tilt = Math.sin(t * 1.1 + s.i) * 7, pulse = 1 + beat(t) * 0.008
    let zoom = 1, ox = 50, oy = 50
    if (s.img) for (const tap of clips[s.clip].taps) { const at = s.a + (tap.t - s.from) / s.speed, d = t - at; if (d > -0.15 && d < 0.7) { const z = d < 0 ? (d + 0.15) / 0.15 : Math.exp(-d * 4); zoom = 1 + 0.16 * z; ox = tap.x * 100; oy = tap.y * 100 } }
    const media = s.img || s.canvas
    media.style.transformOrigin = `${ox}% ${oy}%`; media.style.transform = `scale(${zoom * (1 + 0.03 * pr(t, s.a, s.b))})`
    const x = s.pose === 'left' ? -265 : s.pose === 'right' ? 265 : 0, y = s.pose === 'right' ? 90 : 0
    const sc = (s.pose ? 0.72 : 1) * pulse
    s.el.style.transform = `perspective(2200px) translate(${x + dir * 420 * (1 - enter)}px,${y}px) rotateY(${tilt + dir * -38 * (1 - enter)}deg) rotate(${s.pose ? (s.pose === 'left' ? -4 : 4) : Math.sin(t * 0.8) * 1.4}deg) scale(${sc * (0.9 + 0.1 * enter)})`
  }

  window.seek = async (t) => {
    const wait = []
    for (const s of stars) { const boost = t >= 8 && t < 32 ? 2.4 : 1, y = ((s.y - t * s.v * boost) % 1920 + 1920) % 1920; s.n.style.transform = `translate(${s.x}px,${y}px)`; s.n.style.opacity = 0.2 + 0.5 * Math.abs(Math.sin(t * 1.4 + s.k)) }
    document.getElementById('bg').style.filter = `brightness(${1 + beat(t) * 0.18}) hue-rotate(${t >= 18 && t < 23.5 ? 30 : t >= 23.5 && t < 30 ? -22 : 0}deg)`
    rings.forEach((r, i) => { const k = ((t * 0.7 + i / 3) % 1), d = 80 + k * 900; r.style.width = r.style.height = d + 'px'; r.style.transform = `translate(${-d / 2}px,${-d / 2}px)`; show(r, t < 4.9 ? (1 - k) * win(t, 0.1, 4.9) : t > 32.5 ? (1 - k) * 0.35 : 0) })
    const shake = t > 3.3 && t < 4.9 ? Math.sin(t * 90) * 9 * (1 - pr(t, 3.3, 4.2)) : 0
    show(first, win(t, 0.6, 4.9)); first.style.transform = `translateX(${shake}px) scale(${0.85 + 0.15 * eBack(pr(t, 0.6, 1.1))})`
    first.querySelector('.zh').textContent = ZH.slice(0, Math.floor(pr(t, 0.8, 1.9) * ZH.length)) || ' '
    const ru = first.querySelector('.ru'); ru.textContent = 'Привет. Ты меня видишь?'; ru.style.opacity = eO(pr(t, 2.1, 2.5))
    show(who, win(t, 3.4, 4.9, 0.1)); who.style.transform = `translateX(${-shake}px) scale(${2 - eO(pr(t, 3.4, 3.7))})`
    show(logo, win(t, 5, 8)); logo.style.transform = `scale(${2.4 - 1.8 * eO(pr(t, 5, 5.4)) + 0.4 * eBack(pr(t, 5.4, 5.9)) + beat(t) * 0.05})`
    show(name, win(t, 5.4, 8)); name.style.transform = `translateY(${120 * (1 - eBack(pr(t, 5.4, 5.9)))}px)`
    show(where, win(t, 5.9, 8)); show(intro, win(t, 6.5, 8)); intro.style.transform = `scale(${0.6 + 0.4 * eBack(pr(t, 6.5, 7))})`
    for (const s of SCENES) {
      const on = t >= s.a && t < s.b
      show(s.el, on ? 1 : 0)
      if (!on) continue
      phone(s, t)
      if (s.draw) s.draw(s.clip.slice(1), 19.2, 0, t * 2.5)
      else { s.img.src = src(s, t); wait.push(s.img.decode().catch(() => console.error('нет кадра ' + s.img.src))) }
    }
    show(versus, win(t, 10.3, 12.4)); versus.style.transform = `scale(${1 + beat(t) * 0.25})`
    for (const h of HEAD) { const o = win(t, h.a, h.b, 0.1); show(h.t, o); show(h.s, o); h.t.style.transform = `scale(${1.8 - 0.8 * eO(pr(t, h.a, h.a + 0.25)) + beat(t) * 0.02})`; h.s.style.transform = `translateX(${200 * (1 - eO(pr(t, h.a + 0.05, h.a + 0.4)))}px)` }
    for (const c of CHIPS) { show(c.n, win(t, c.a, c.b, 0.08)); c.n.style.transform = `rotate(${c.r}deg) scale(${0.3 + 0.7 * eBack(pr(t, c.a, c.a + 0.3))})` }
    show(last, win(t, 32.6, 34.5, 0.25)); last.style.transform = `scale(${0.85 + 0.15 * eBack(pr(t, 32.6, 33.1))})`
    show(end, pr(t, 34.5, 34.8)); end.style.transform = `scale(${1.9 - 0.9 * eO(pr(t, 34.5, 34.9))})`
    if (t >= 34.5) { show(logo, pr(t, 34.5, 34.9)); logo.style.transform = 'translateY(-90px)'; show(name, pr(t, 34.6, 35)); name.style.transform = 'translateY(-200px)'; show(where, pr(t, 34.8, 35.2)); where.style.transform = 'translateY(400px)' } else where.style.transform = ''
    let f = 0; for (const at of [5, 8, 18, 30, 32.5, 34.5]) f = Math.max(f, 1 - Math.abs(t - at) / 0.14); for (const s of SCENES) if (t >= s.a) f = Math.max(f, 0.35 * (1 - (t - s.a) / 0.1))
    flash.style.opacity = f * 0.85
    await Promise.all(wait)
  }
  window.DUR = DUR; window.CUES = CUES
  window.ready = (async () => {
    for (const n of new Set(SCENES.filter((s) => s.clip[0] !== '@').map((s) => s.clip))) clips[n] = await (await fetch(C + n + '.json')).json()
    for (const s of SCENES) {
      cue(s.a, 'whoosh', 0.35)
      if (s.img) for (const tap of clips[s.clip].taps) { const at = s.a + (tap.t - s.from) / s.speed; if (at > s.a && at < s.b && s.clip !== 'shop') cue(at, 'click', 0.9) }
    }
    await Promise.all([document.fonts.load('700 100px cond', 'ЖA'), document.fonts.load('bold 40px pt', 'ЖA'), ...[...document.images].filter((i) => i.getAttribute('src')).map((i) => i.decode())])
    await window.seek(0)
  })()
})()
