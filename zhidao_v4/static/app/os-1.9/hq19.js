'use strict'
// «Штаб»: кампания поездки в ZHIDAO OS (V4_CAMPAIGN.md) — приказы дня, Дома,
// серия и аукцион финала. Всё считает сервер, здесь только показ и ставки.
window.mountHq19 = (host, account, tone, go) => {
  const node = (tag, cls, text) => {
    const n = document.createElement(tag)
    if (cls) n.className = cls
    if (text != null) n.textContent = text
    return n
  }
  const button = (cls, text, onClick, off) => {
    const b = node('button', cls, text)
    b.type = 'button'
    b.disabled = Boolean(off)
    b.onclick = () => { tone?.(); onClick() }
    return b
  }
  const plural = (n, one, few, many) => {
    const a = Math.abs(n) % 100, b = a % 10
    if (a > 10 && a < 20) return many
    if (b > 1 && b < 5) return few
    return b === 1 ? one : many
  }
  const bar = (part, whole, color) => {
    const box = node('span', 'hq-bar'), fill = node('i')
    fill.style.setProperty('--fill', Math.min(100, Math.round(100 * part / Math.max(1, whole))) + '%')
    if (color) fill.style.setProperty('--house', color)
    box.append(fill)
    return box
  }
  const when = iso => new Intl.DateTimeFormat('ru', {day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Shanghai'})
    .format(new Date(String(iso).replace(/\.(\d{3})\d*Z$/, '.$1Z')))
  const HOUSES = {azure: ['Лазурные', '#2b8cff'], crimson: ['Алые', '#ff4a5a'], gold: ['Золотые', '#f0a800']}
  const dot = color => {
    const d = node('i', 'hq-dot')
    d.style.setProperty('--house', color || '#8a9aa6')
    return d
  }

  const root = node('section')
  root.id = 'social19'
  root.dataset.screen = 'hq'
  const header = node('header', 'st-line'), icon = node('img')
  icon.src = '../assets/icons/desktop-megaphone.svg'
  icon.alt = ''
  header.append(icon, node('h2', null, 'Штаб'), node('span', 'st-chip', '指挥部'))
  const note = node('p', 'st-message'), content = node('div')
  note.setAttribute('role', 'status')
  root.append(header, note, content)
  host.replaceChildren(root)

  let data = null, finale = null, disposed = false, busy = false, armed = false, timer = 0
  const drafts = {}
  const alive = () => !disposed && root.isConnected
  const pane = (...parts) => {
    const a = node('article', 'st-pane')
    a.append(...parts.filter(Boolean))
    return a
  }
  const head = (title, side) => {
    const row = node('div', 'st-line')
    row.append(node('h2', null, title), ...(side ? [node('span', 'st-chip', side)] : []))
    return row
  }

  function campaignPane(c) {
    const title = c.act ? `Акт ${c.act.number} · ${c.act.name_ru}` : c.over ? 'Поездка окончена' : 'Скоро в путь'
    let tail = `День ${Math.min(Math.max(c.day, 0), c.days_total)} из ${c.days_total}`
    if (c.started && !c.over) tail += c.days_to_finale > 0 ? ` · до финала ${c.days_to_finale} ${plural(c.days_to_finale, 'день', 'дня', 'дней')}` : ' · сегодня финал'
    const days = node('div', 'hq-days')
    days.setAttribute('role', 'img')
    days.setAttribute('aria-label', `День ${c.day} из ${c.days_total}`)
    for (let d = 1; d <= c.days_total; d += 1) days.append(node('i', d < c.day ? 'past' : d === c.day ? 'today' : null))
    const goal = c.goal && node('div', 'hq-goal')
    if (goal) goal.append(node('small', null, `Общая цель смены: ${c.goal.done} из ${c.goal.target} приказов`), bar(c.goal.done, c.goal.target))
    return pane(head(title), node('small', null, tail), days, c.evening && node('p', 'hq-evening', `Вечером: ${c.evening}`), goal)
  }

  function ordersPane(o) {
    const days = o.streak.days
    const box = pane(head('Приказы на сегодня', `серия ${days} ${plural(days, 'день', 'дня', 'дней')}`))
    if (o.skip_day) {
      box.append(node('p', null, 'Сегодня день без приказов: серия не прервётся.'))
      return box
    }
    const list = node('ul', 'hq-orders')
    for (const item of o.list) {
      const row = node('li', item.done ? 'done' : null), text = node('div')
      row.setAttribute('aria-label', (item.done ? 'Выполнено: ' : '') + item.text_ru)
      text.append(node('small', 'hq-kind', item.bucket), node('b', null, item.text_ru), node('small', null, item.hint_ru))
      row.append(node('span', 'hq-tick', item.done ? '✓' : ''), text)
      if (!item.done) row.append(button('st-blue', 'Перейти', () => go(item.screen)))
      list.append(row)
    }
    const left = o.list.filter(x => !x.done).length
    const next = o.milestones.find(m => m.days > days)
    let foot = left ? `Выполни все три: +${o.reward_stars}★ и очки Дому. Осталось ${left}.` : `Все приказы выполнены: +${o.reward_stars}★ получены.`
    if (next) foot += ` Ещё ${next.days - days} ${plural(next.days - days, 'день', 'дня', 'дней')} серии — ${next.name_ru}.`
    box.append(list, node('small', null, foot))
    if (o.contribution) box.append(node('small', null, `Твой вклад в Дом: ${o.contribution}`))
    return box
  }

  function housesPane(d) {
    const mine = d.houses.find(h => h.code === d.house)
    const box = pane(head(mine ? `Твой Дом · ${mine.ru}` : 'Дома поездки'))
    const list = node('ol', 'hq-houses')
    d.houses.forEach(h => {
      const row = node('li', h.code === d.house ? 'mine' : null), name = node('div')
      name.append(node('b', null, h.ru), node('small', null, `сегодня участвуют ${h.today_in} из ${h.members}`))
      row.append(dot(h.color), name, node('strong', null, String(h.points)))
      list.append(row)
    })
    box.append(list)
    if (d.house_order) {
      const o = d.house_order, goal = node('div', 'hq-goal')
      goal.append(node('small', null, `Приказ Дома: ${o.text_ru} — ${o.progress} из ${o.target}`), bar(o.progress, o.target, mine?.color))
      box.append(goal)
    }
    return box
  }

  async function act(run, done) {
    if (busy) return
    busy = true
    note.textContent = ''
    render()
    try {
      finale = await run()
      note.textContent = done
    } catch (e) {
      note.textContent = typeof e.detail === 'string' ? e.detail : 'Нет ответа от сервера. Проверь связь.'
    }
    busy = false
    if (alive()) { render(); note.scrollIntoView?.({block: 'nearest'}) }
  }

  function lotRow(lot, f) {
    const row = node('li'), kind = {frame: 'рамка', scans: 'капсулы', real: 'в жизни'}[lot.kind] || ''
    row.append(node('small', 'hq-kind', `${kind} · ${lot.copies} ${plural(lot.copies, 'приз', 'приза', 'призов')}`), node('b', null, lot.name_ru), node('small', null, lot.note_ru))
    if (f.results) {
      const winners = f.results.lots.find(x => x.code === lot.code)?.winners || []
      row.append(node('small', 'hq-win', winners.length ? winners.map(w => `${w.name} · ${w.amount}★`).join(', ') : 'Никто не поставил'))
      if (f.me?.won.includes(lot.code)) row.append(node('b', 'hq-win', 'Это твой приз!'))
      return row
    }
    if (f.state === 'open' && f.can_bid) {
      const form = node('form', 'hq-bid'), input = node('input')
      input.type = 'number'
      input.inputMode = 'numeric'
      input.min = f.min_bid
      input.max = f.bid_cap
      input.placeholder = `${f.min_bid}–${f.bid_cap}`
      input.value = drafts[lot.code] ?? lot.my_bid ?? ''
      input.setAttribute('aria-label', `Ставка на «${lot.name_ru}», звёзд`)
      input.oninput = () => { drafts[lot.code] = input.value }
      const send = node('button', 'gold', lot.my_bid ? 'Изменить' : 'Поставить')
      send.type = 'submit'
      send.disabled = busy
      form.append(input, send)
      form.onsubmit = e => {
        e.preventDefault()
        delete drafts[lot.code]
        act(() => account.hq.bid(lot.code, Number(input.value) || 0), 'Ставка принята. Звёзды заморожены до итогов.')
      }
      row.append(form)
      if (lot.my_bid) {
        row.append(node('small', 'hq-win', `Твоя ставка: ${lot.my_bid}★`),
          button('st-blue', 'Снять ставку', () => act(() => account.hq.bid(lot.code, 0), 'Ставка снята, звёзды вернулись.'), busy))
      }
    } else if (lot.my_bid) {
      row.append(node('small', 'hq-win', `Твоя ставка: ${lot.my_bid}★`))
    }
    if (f.can_bid === false && lot.bidders != null) row.append(node('small', null, `Ставок: ${lot.bidders}`))
    return row
  }

  function finalePane(f) {
    const closed = f.state === 'closed'
    const side = f.state === 'before' ? `ставки с ${when(f.opens_at)}` : f.state === 'open' ? `до ${when(f.closes_at)}` : 'закрыт'
    const box = pane(head(closed ? 'Итоги аукциона' : 'Аукцион финала'), node('small', null, side))
    if (f.results) {
      const houses = f.results.cup.houses
      box.append(node('p', 'hq-evening', houses.length
        ? `${f.cup.name_ru}: ${houses.map(c => `${HOUSES[c]?.[0] || c} (${f.results.cup.points[c]})`).join(', ')}`
        : `${f.cup.name_ru}: победителя нет, очков никто не набрал.`))
      if (f.me?.house) box.append(node('p', null, `Твой Дом — ${f.me.house_place}-й по очкам.${f.me.cup ? ' Кубок поездки ваш!' : ''} Лучшая серия: ${f.me.best_streak}, приказов выполнено: ${f.me.orders_done}.`))
    } else {
      box.append(node('p', null, f.state === 'before'
        ? 'Копи ★: на финале разыграют эти призы. Ставки закрытые, чужую цену никто не узнает.'
        : 'Ставки закрытые. Побеждают самые большие; если не выиграешь, звёзды вернутся.'))
      if (f.can_bid) box.append(node('small', null, `У тебя ${f.stars}★${f.held ? ` · в ставках ${f.held}★` : ''}`))
    }
    const list = node('ul', 'hq-lots')
    f.lots.forEach(lot => list.append(lotRow(lot, f)))
    box.append(list)
    if (f.can_bid === false && f.state === 'open') {
      box.append(button('st-blue', armed ? 'Точно закрыть и подвести итоги?' : 'Закрыть аукцион сейчас (вожатый)', () => {
        if (!armed) { armed = true; render(); return }
        armed = false
        act(() => account.hq.close(), 'Аукцион закрыт.')
      }, busy))
    }
    return box
  }

  function render() {
    if (!alive()) return
    if (!data?.season_id || !data.houses?.length) {
      content.replaceChildren(pane(node('p', null, 'Штаб откроется, когда начнётся сезон поездки.')))
      return
    }
    const parts = []
    // Во время и после аукциона он важнее приказов — поднимаем наверх.
    const auction = finale?.lots && finalePane(finale)
    const early = finale?.state === 'before'
    if (auction && !early) parts.push(auction)
    if (data.campaign) parts.push(campaignPane(data.campaign))
    if (data.orders) parts.push(ordersPane(data.orders))
    parts.push(housesPane(data))
    if (auction && early) parts.push(auction)
    const top = root.scrollTop
    content.replaceChildren(...parts)
    root.scrollTop = top
  }

  async function refresh() {
    clearTimeout(timer)
    if (!alive()) return
    if (!document.hidden && !busy && !root.querySelector('input:focus')) {
      try {
        const [c, f] = await Promise.all([account.hq.view(), account.hq.finale()])
        if (!alive()) return
        data = c
        finale = f
        window.hqNews19?.(c.news)
        note.textContent = note.textContent.startsWith('Нет ответа') ? '' : note.textContent
        render()
      } catch {
        if (alive()) note.textContent = 'Нет ответа от сервера. Проверь связь.'
      }
    }
    if (alive()) timer = setTimeout(refresh, 60000)
  }

  content.append(pane(node('p', null, 'Связываемся со штабом…')))
  refresh()
  return () => { disposed = true; clearTimeout(timer) }
}
