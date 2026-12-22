'use strict'
// Общая панель кода ZHIDAO OS: «Мой код» и «Ввести код» (макет design/code-panel).
// Панель не знает, что за коды: сервер ей дают снаружи.
//   offer()      -> {code, expires_in}
//   poll(code)   -> {done: результат} | {expired: true} | null (ждём дальше)
//   accept(code) -> результат
// create() is an explicit alternative to timed offers, e.g. a table room.
// done(результат) вызывается после закрытия панели. Возвращает функцию закрытия.
window.openCode19 = function (host, o) {
  const length = o.length || 6, tabs = o.tabs || ['Мой код', 'Ввести код']
  const dialog = document.createElement('dialog')
  dialog.id = 'codePanel19'
  dialog.setAttribute('aria-label', o.title)
  dialog.innerHTML = `
    <div class="cpHead"><h2></h2><button type="button" class="cpClose" aria-label="Закрыть">×</button></div>
    <div class="cpTabs"><button type="button" data-tab="offer"></button><button type="button" data-tab="enter"></button></div>
    <p class="cpHint"></p>
    <div class="cpCells" role="status"></div>
    <div class="cpRing"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="100" transform="rotate(-90 50 50)"/></svg><b></b><small>сек</small></div>
    <p class="cpError" role="alert" hidden></p>
    <p class="cpWait"></p>
    <button type="button" class="cpAgain"></button>
    <div class="cpKeys">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k => k === '' ? '<span></span>' :
      `<button type="button" data-key="${k}"${k === '⌫' ? ' aria-label="Стереть"' : ''}>${k}</button>`).join('')}</div>`
  host.append(dialog)
  const $ = s => dialog.querySelector(s)
  const cells = $('.cpCells'), error = $('.cpError'), again = $('.cpAgain')
  let tab, typed = '', code = '', ends = 0, ttl = 1, next = 0, timer, busy = false, turn = 0, stale = false
  $('h2').textContent = o.title
  dialog.querySelectorAll('[data-tab]').forEach((b, i) => { b.textContent = tabs[i] })

  function draw() {
    const value = tab === 'offer' ? code : typed
    cells.replaceChildren(...Array.from({length}, (_, i) => {
      const b = document.createElement('b')
      b.textContent = value[i] || ''
      if (tab === 'enter' && i === value.length) b.className = 'cur'
      return b
    }))
    cells.setAttribute('aria-label', value ? 'Код: ' + value.split('').join(' ') : 'Код пока пуст')
  }
  function fail(text) {
    error.textContent = text || ''
    error.hidden = !text
  }
  function quiet() {
    clearInterval(timer)
    code = ''
    turn++
  }
  function expire(text) {
    quiet()
    draw()
    $('.cpRing').hidden = true
    $('.cpWait').hidden = true
    fail(text)
    again.textContent = 'Новый код'
    again.hidden = false
  }
  async function tick() {
    if (!dialog.isConnected) return quiet()
    const now = performance.now(), left = Math.max(0, Math.ceil((ends - now) / 1000)), mine = turn
    $('.cpRing b').textContent = left
    $('.cpRing circle:last-child').setAttribute('stroke-dashoffset', 100 - 100 * left / ttl)
    if (document.hidden || busy || (left && now < next)) return
    busy = true
    next = now + 1500
    try {
      const status = await o.poll(code)
      if (mine !== turn) return
      if (status?.done) return finish(status.done)
      if (status?.expired || !left) expire('Код истёк.')
      else fail('')
    } catch (e) {
      if (mine !== turn) return
      if (!left || e.status) expire(e.message)
      else fail(e.message)
    } finally { busy = false }
  }
  async function offer() {
    quiet()
    const mine = turn
    draw()
    fail('')
    again.hidden = true
    try {
      const result = await o.offer()
      if (mine !== turn || !dialog.isConnected) return
      code = String(result.code)
      ttl = result.expires_in
      ends = performance.now() + ttl * 1000
      next = performance.now() + 1500
      draw()
      $('.cpRing').hidden = false
      $('.cpWait').hidden = !o.waitText
      timer = setInterval(tick, 250)
      tick()
    } catch (e) {
      if (mine === turn) expire(e.message)
    }
  }
  function show(name) {
    if (name === tab || (busy && o.create)) return
    quiet()
    tab = name
    typed = ''
    stale = false
    dialog.dataset.tab = name
    dialog.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === name))
    $('.cpHint').textContent = name === 'offer' ? o.offerHint : 'Наберите ' + length + (length < 5 ? ' цифры' : ' цифр') + ' с телефона друга'
    const create = name === 'offer' && !!o.create
    cells.hidden = create
    $('.cpKeys').hidden = name === 'offer'
    $('.cpRing').hidden = $('.cpWait').hidden = again.hidden = true
    fail('')
    draw()
    if (create) {
      again.textContent = o.createLabel || 'Создать комнату'
      again.hidden = false
      again.onclick = () => send(o.create)
    } else if (name === 'offer') offer()
  }
  async function send(create) {
    if (busy) return
    const mine = turn
    busy = true
    dialog.classList.add('cpBusy')
    try {
      const result = await (create ? create() : o.accept(typed))
      if (mine === turn && dialog.isConnected) finish(result)
    } catch (e) {
      if (mine !== turn) return
      stale = true
      fail(e.message)
    } finally {
      busy = false
      dialog.classList.remove('cpBusy')
    }
  }
  function press(key) {
    if (tab !== 'enter' || busy) return
    // После ошибки первая же клавиша начинает код заново.
    if (stale) { typed = ''; stale = false }
    fail('')
    if (key === '⌫') typed = typed.slice(0, -1)
    else if (typed.length < length) typed += key
    else return
    draw()
    if (typed.length === length) send()
  }
  let closed = false
  function close(completed = false) {
    if (closed) return
    closed = true
    quiet()
    if (dialog.open) dialog.close()
    dialog.remove()
    if (completed !== true) o.dismiss?.()
  }
  function finish(result) {
    close(true)
    o.done(result)
  }

  dialog.querySelectorAll('[data-key]').forEach(b => { b.onclick = () => press(b.dataset.key) })
  dialog.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => show(b.dataset.tab) })
  $('.cpClose').onclick = close
  again.onclick = offer
  $('.cpWait').textContent = o.waitText || ''
  dialog.addEventListener('cancel', e => { e.preventDefault(); close() })
  dialog.addEventListener('keydown', e => {
    if (/^\d$/.test(e.key)) press(e.key)
    else if (e.key === 'Backspace') { e.preventDefault(); press('⌫') }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() }
  })
  dialog.showModal()
  show(o.tab || 'offer')
  return close
}
