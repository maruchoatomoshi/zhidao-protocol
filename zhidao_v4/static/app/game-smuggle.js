"use strict";

/* Контрабанда — экран партии (V4_GAMES.md §4.12). Каркас комнаты, опрос и
   подтверждения — в games.js.

   Порт Хайнаня, таможня BlueJoy. Купец тайно собирает сумку и заявляет один
   разрешённый товар, таможенник пропускает или открывает. Открытую сумку
   сервер проверяет сам. Торг идёт голосом за столом.

   Переделано 2026-12-27 после пробной игры («слишком много текста, непонятно,
   как выиграть»): на экране один шаг за раз, сверху — что принесёт победу.

   Чужая рука, содержимое сумок и провезённая запрещёнка приходят с сервера
   только тем, кому положены. Названия товаров — из assets/games/smuggle.json. */

(function () {
  const PHASES = { lobby: "ЛОББИ", pack: "СБОРКА СУМОК", inspect: "ДОСМОТР", over: "ИТОГ" };
  // Числа по-китайски перед счётным словом: «два» здесь — 两, а не 二.
  const NUMBERS = { 1: ["一", ""], 2: ["两", "liǎng"], 3: ["三", "sān"], 4: ["四", "sì"], 5: ["五", "wǔ"] };
  const RULES = [
    ["🎒", "Купцы прячут товар в сумку и говорят, что там. Можно врать!"],
    ["👮", "Таможенник (все по очереди) решает: поверить или открыть."],
    ["🏆", "Победит тот, у кого в конце больше\u00a0💰\u00a0+\u00a0📦"],
  ];
  let catalog = null;

  const inRound = (game) => game.phase === "pack" || game.phase === "inspect";
  const phaseKey = (game) => `${game.game || 0}:${game.round || 0}:${game.phase || "lobby"}`;
  const phaseName = (game) => PHASES[game.phase || "lobby"];
  const good = (code) => (catalog ? catalog.goods.find((g) => g.code === code) : null);
  const form = (n) => (n % 10 === 1 && n % 100 !== 11 ? 0 : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 1 : 2);

  /* Что купец говорит вслух: «我带两个芒果». */
  function phrase(code, n) {
    const g = good(code);
    if (!g || !g.counter || !NUMBERS[n]) return null;
    const [num, numPinyin] = NUMBERS[n];
    return {
      zh: `我带${num}${g.counter.zh}${g.zh}`,
      pinyin: `wǒ dài ${n === 1 ? g.counter.one : `${numPinyin} ${g.counter.pinyin}`} ${g.pinyin}`,
      ru: `${n} ${g.ru_count[form(n)]}`,
    };
  }

  function cubeCode(card) {
    return card.code || "unknown";
  }

  function cube(c, card, extra) {
    const el = c.node("span", `sm-cube g-${cubeCode(card)}${extra ? ` ${extra}` : ""}`);
    el.setAttribute("aria-hidden", "true");
    const face = c.node("i", "l", card.zh ? card.zh.slice(0, 2) : "?");
    el.append(c.node("i", "t"), face, c.node("i", "r"));
    return el;
  }

  function cardEl(c, card, picked, onClick) {
    const classes = ["smuggle-card", "sm-slot", card.legal ? "is-legal" : "is-contraband"];
    if (picked) classes.push("is-picked");
    const el = c.node("button", classes.join(" "));
    el.type = "button";
    el.setAttribute("aria-pressed", String(picked));
    el.addEventListener("click", onClick);
    el.setAttribute("aria-label", `${card.zh} ${card.ru}, цена ${card.value}${card.legal ? "" : ", запрещено"}`);
    el.append(cube(c, card), c.node("b", null, card.zh), c.node("small", null, card.pinyin),
      c.node("small", "smuggle-ru", card.ru), c.node("span", "smuggle-price", `📦 ${card.value}`));
    if (!card.legal) el.append(c.node("em", "sm-ban", "запрещено"));
    return el;
  }

  const stampPassed = (d) => d.kind === "pass" || Boolean(d.honest);

  function stampEl(c, d) {
    const passed = stampPassed(d);
    return c.node("div", `smuggle-stamp ${passed ? "is-pass" : "is-caught"}`, passed ? "ПРОПУЩЕНО" : "ЗАДЕРЖАНО");
  }

  /* Чем кончился досмотр — глазами купца. */
  function merchantLine(d) {
    if (d.kind === "pass") return `Вас пропустили, товар ваш${d.bribe ? `. Взятка −${d.bribe} 💰` : ""}`;
    if (d.honest) return `Открыли, а всё честно! Таможня платит вам +${d.officer_paid} 💰`;
    return `Поймали! Штраф −${d.fine} 💰, лишнее отобрали`;
  }

  /* ...и глазами таможенника. */
  function officerLine(name, d) {
    if (d.kind === "pass") return `${name}: пропущено${d.bribe ? `, вам +${d.bribe} 💰` : ""}`;
    if (d.honest) return `${name}: всё было честно, с вас ${d.officer_paid} 💰`;
    return `${name}: обман! Вам +${d.fine} 💰`;
  }

  // --- лобби и итоги ---------------------------------------------------------------------

  function drawLobby(c) {
    const { node, button, room, game } = c;
    const wrap = node("div", "spy-actions");
    const stars = room.prize_stars ?? 10;
    const about = () => [c.codePlate(), c.rules(RULES),
      node("p", "spy-hint", stars ? `Победитель партии от 4 игроков получает ${stars}★` : "Эта партия без награды ★")];
    if (game.phase === "over") {
      // Партия сыграна: правила спрятаны под одну строку.
      const details = node("details", "spy-places");
      details.open = Boolean(c.local.setupOpen);
      details.addEventListener("toggle", () => { c.local.setupOpen = details.open; });
      details.append(node("summary", null, `Правила и код ${room.code}`), ...about());
      wrap.append(details);
    } else {
      wrap.append(...about());
    }
    const count = c.view.players.length;
    if (room.is_host) {
      const start = button("btn btn-primary", game.phase === "over" ? "Новая партия" : "Начать партию", () => c.act("start"));
      start.disabled = count < room.min_players;
      wrap.append(c.bar(start));
    } else {
      wrap.append(node("p", "spy-lead", "Партию запускает ведущий."));
    }
    if (count < room.min_players) wrap.append(node("p", "spy-progress", `За столом ${count}, нужно минимум ${room.min_players}`));
    return wrap;
  }

  // Человечек-палочник на пьедестале.
  function stick(c) {
    const el = c.node("span", "sm-stick");
    el.setAttribute("aria-hidden", "true");
    return el;
  }

  // Пьедестал: трое лучших, порядок 2-1-3, высота ступени по очкам. Картинка:
  // точные очки и разбор -- в списке ниже.
  function podium(c, ranked, result) {
    const { node } = c;
    const box = node("div", "sm-podium");
    box.setAttribute("aria-hidden", "true");
    const top = ranked.slice(0, 3);
    const max = Math.max(1, ...top.map(([, s]) => s.total));
    const order = top.length === 3 ? [1, 0, 2] : top.map((_, i) => i);
    order.forEach((place) => {
      const [pid, s] = top[place];
      const winner = result.winners.some((id) => String(id) === String(pid));
      const col = node("div", `sm-place is-${place + 1}${winner ? " is-winner" : ""}`);
      const who = node("div", "sm-who");
      if (winner) who.append(node("i", "sm-crown", "♛"));
      who.append(stick(c), node("b", null, c.nameOf(pid)), node("em", null, `${s.total}`));
      const step = node("div", "sm-step", String(place + 1));
      step.style.setProperty("--h", `${44 + Math.round(76 * Math.max(0, s.total) / max)}px`);
      col.append(who, step);
      box.append(col);
    });
    return box;
  }

  function drawResult(c) {
    const { node, game } = c;
    const result = game.result;
    const box = node("div", "spy-reveal smuggle-result");
    box.append(node("span", "spy-label", `Партия ${game.game}`));
    if (result.reason !== "done") {
      box.append(node("h3", null, "За столом осталось меньше трёх — партия не засчитана"));
      return box;
    }
    box.append(node("h3", null, `Победа: ${result.winners.map((id) => c.nameOf(id)).join(", ")}`));
    const ranked = Object.entries(result.scores).sort((a, b) => b[1].total - a[1].total);
    box.append(podium(c, ranked, result));
    const list = node("ol", "smuggle-scores");
    ranked.forEach(([pid, s]) => {
      const item = node("li");
      const title = node("b", null, `${c.nameOf(pid)} — `);
      const total = node("em", "smuggle-total", String(s.total));
      total.dataset.total = String(s.total);
      title.append(total);
      if (result.winners.includes(Number(pid)) || result.winners.includes(pid)) item.classList.add("is-winner");
      item.append(title, node("small", null, `💰 ${s.money} + 📦 ${s.goods}`));
      if (result.prizes[pid] === "granted") item.append(node("span", "smuggle-prize", "+" + (result.stars ?? 10) + "★"));
      else if (result.prizes[pid] === "limited") item.append(node("span", "spy-hint", "приз сегодня уже был"));
      else if (result.prizes[pid] === "weekly") item.append(node("span", "spy-hint", "уже три приза за неделю"));
      list.append(item);
    });
    box.append(list);
    return box;
  }

  // --- раунд ---------------------------------------------------------------------------------

  /* Кто вы и сколько набрано. Всё, что решает победу, — в двух плашках. */
  function drawHud(c) {
    const { node, game } = c;
    const you = game.you;
    const box = node("div", "sm-hud");
    box.dataset.pid = String(c.you);
    const role = !you ? `таможенник: ${c.nameOf(game.officer)}` : you.officer ? "вы таможенник" : "вы купец";
    box.append(node("span", "sm-round", `Раунд ${game.round} из ${game.rounds} · ${role}`));
    const mine = game.table[String(c.you)];
    if (mine) {
      const money = node("span", "smuggle-money", `💰 ${mine.money}`);
      money.dataset.money = String(mine.money);
      money.setAttribute("aria-label", `Юани: ${mine.money}`);
      const worth = node("span", "sm-worth", `📦 ${game.worth}`);
      worth.setAttribute("aria-label", `Товары на прилавке: ${game.worth}`);
      box.append(money, worth);
    }
    return box;
  }

  function steps(c, now) {
    const box = c.node("div", "sm-steps");
    box.setAttribute("aria-hidden", "true");
    for (let i = 1; i <= 2; i += 1) box.append(c.node("i", i <= now ? "on" : ""));
    return box;
  }

  /* Что случилось с вашей сумкой в прошлом раунде — одной строкой. */
  function lastLine(c) {
    const d = c.game.last_round && c.game.last_round.decisions[String(c.you)];
    return d ? c.node("p", `sm-last ${d.kind === "inspect" && !d.honest ? "is-bad" : "is-good"}`, `Прошлый раунд: ${merchantLine(d)}`) : null;
  }

  function drawSent(c) {
    const { node, button, game, local } = c;
    const you = game.you;
    const sent = node("div", "sm-sent");
    const kase = node("div", "sm-case is-sent");
    const tray = node("div", "sm-tray");
    you.bag.cards.forEach((card) => { const cell = node("div", "sm-cell"); cell.append(cube(c, card)); tray.append(cell); });
    kase.append(tray);
    sent.append(kase);
    const say = phrase(you.bag.declared, you.bag.cards.length);
    const decision = game.decisions[String(c.you)];
    if (decision) {
      sent.append(stampEl(c, decision), node("h3", null, merchantLine(decision)));
    } else if (game.phase === "pack") {
      const total = Math.max(1, game.order.length - 1);
      const here = Math.max(0, total - game.waiting.length);
      const prog = node("div", "sm-prog");
      prog.setAttribute("aria-hidden", "true");
      for (let i = 0; i < total; i += 1) prog.append(node("i", i < here ? "on" : ""));
      sent.append(node("h3", null, "Сумка поехала к таможеннику"), node("p", "spy-progress", `Ждём остальных: ${here} из ${total}`), prog);
    } else {
      sent.append(node("h3", null, `${c.nameOf(game.officer)} решает…`), node("p", "spy-progress", "Смотрите таможеннику в глаза"));
    }
    if (say && !decision) {
      sent.append(node("p", "spy-hint", `Вы сказали: ${say.zh} — ${say.ru}${you.bag.bribe ? ` · взятка ${you.bag.bribe} 💰` : ""}`));
    }
    const box = node("div", "spy-actions sm-pack");
    box.append(sent);
    if (game.phase === "pack") {
      box.append(button("btn btn-secondary", "Разобрать сумку", () => {
        local.pick = [];
        local.step = 1;
        c.act("unpack");
      }));
    }
    return box;
  }

  // Шаг 1: что кладём в сумку. Последним в списке — панель с кнопкой.
  function drawCards(c) {
    const { node, button, game, local } = c;
    const limit = catalog ? catalog.max_bag : 5;
    const shelf = node("div", "smuggle-hand sm-shelf");
    game.you.hand.forEach((card, index) => {
      const picked = local.pick.includes(index);
      shelf.append(cardEl(c, card, picked, () => {
        if (picked) local.pick = local.pick.filter((i) => i !== index);
        else if (local.pick.length < limit) local.pick = [...local.pick, index];
        c.redraw();
      }));
    });
    const next = button("btn btn-primary", local.pick.length ? `Дальше · в сумке ${local.pick.length}` : "Выберите товары",
      () => { local.step = 2; c.redraw(); });
    next.disabled = !local.pick.length;
    return [steps(c, 1), node("h3", "sm-title", "1. Что везёте?"), shelf,
      node("p", "spy-hint", "Запрещённое стоит дорого, но за него штраф, если поймают"), c.bar(next)];
  }

  // Шаг 2: что говорим таможне и сколько кладём в конверт.
  function drawClaim(c) {
    const { node, button, game, local } = c;
    const cards = local.pick.map((index) => game.you.hand[index]);
    const items = [steps(c, 2), node("h3", "sm-title", "2. Что скажете таможне?")];
    const chips = node("div", "sm-chips");
    (catalog ? catalog.goods.filter((g) => g.legal) : []).forEach((g) => {
      const chip = button("sm-chip", "", () => { local.declared = g.code; c.redraw(); });
      chip.setAttribute("aria-pressed", String(local.declared === g.code));
      chip.append(node("b", null, g.zh), node("small", null, g.ru));
      if (local.declared === g.code) chip.classList.add("is-on");
      chips.append(chip);
    });
    items.push(chips);
    const say = local.declared ? phrase(local.declared, cards.length) : null;
    if (say) {
      const box = node("div", "sm-sayit");
      box.append(node("small", null, "Скажите вслух:"), node("b", null, say.zh), node("small", null, `${say.pinyin} · «я везу ${say.ru}»`));
      const diff = cards.reduce((sum, card) => sum + card.weight, 0) - cards.length * good(local.declared).weight;
      items.push(box, node("p", `smuggle-verdict ${diff ? "is-bad" : "is-ok"}`,
        diff ? `⚠ Весы покажут: сумка ${diff > 0 ? "тяжелее" : "легче"} на ${Math.abs(diff)} кг` : "✓ Весы ничего не заметят"));
    }
    const money = game.table[String(c.you)].money;
    const options = catalog ? catalog.bribe_options : [0];
    if (!options.includes(local.bribe) || local.bribe > money) local.bribe = 0;
    const row = node("div", "sm-bribes");
    options.forEach((sum) => {
      const item = button(`sm-chip${local.bribe === sum ? " is-on" : ""}`, sum ? `${sum} 💰` : "без взятки",
        () => { local.bribe = sum; c.redraw(); });
      item.setAttribute("aria-pressed", String(local.bribe === sum));
      item.disabled = sum > money;
      row.append(item);
    });
    items.push(node("span", "spy-label", "Взятка таможеннику"), row);
    const two = node("div", "sm-two");
    const send = button("btn btn-primary", "Отдать сумку",
      () => c.act("pack", { cards: local.pick, declared: local.declared, bribe: local.bribe }));
    send.disabled = !say;
    two.append(button("btn btn-secondary", "Назад", () => { local.step = 1; c.redraw(); }), send);
    items.push(c.bar(two));
    return items;
  }

  function drawPack(c) {
    const { game, local } = c;
    if (game.you.bag) return [drawSent(c)];
    local.pick = local.pick || [];
    const items = local.step === 2 && local.pick.length ? drawClaim(c) : drawCards(c);
    const bar = items.pop();
    const wrap = c.node("div", "spy-actions sm-pack");
    wrap.append(...[lastLine(c), ...items].filter(Boolean));
    return [wrap, bar];
  }

  // Досмотр: по одной сумке, два решения.
  function drawInspect(c) {
    const { node, button, game } = c;
    const you = game.you;
    const wrap = node("div", "spy-actions sm-inspect");
    if (game.phase === "pack") {
      const waiting = game.waiting.map((id) => c.nameOf(id)).join(", ");
      wrap.append(node("h3", "sm-title", "Вы на таможне"),
        node("p", "spy-lead", "Купцы собирают сумки. Потом по каждой решите: поверить или открыть."),
        node("p", "spy-progress", `Ждём: ${waiting || "все готовы"}`));
      return wrap;
    }
    const pids = Object.keys(game.bags);
    const left = pids.filter((pid) => !game.decisions[pid]);
    const done = pids.filter((pid) => game.decisions[pid]);
    if (done.length) {
      const pid = done[done.length - 1];
      const d = game.decisions[pid];
      wrap.append(node("p", `sm-last ${d.honest ? "is-bad" : "is-good"}`, officerLine(c.nameOf(pid), d)));
    }
    if (!left.length) return wrap;
    const pid = left[0];
    const bag = game.bags[pid];
    const manifest = you.manifest[pid];
    const bribe = you.bribes[pid] || 0;
    const declared = good(bag.declared) || { zh: bag.declared };
    const say = phrase(bag.declared, bag.count);
    const box = node("div", "smuggle-bag sm-xray is-scanning");
    box.dataset.pid = pid;
    box.append(node("span", "sm-count", `Сумка ${done.length + 1} из ${pids.length}`), cube(c, { code: bag.declared, zh: declared.zh }),
      node("p", "sm-says", `${c.nameOf(pid)} говорит:`), node("b", "sm-claim", say ? `«Везу ${say.ru}»` : `${bag.count} × ${declared.zh}`));
    if (say) box.append(node("small", "sm-claim-zh", `${say.zh} · ${say.pinyin}`));
    const diff = manifest.weight - manifest.expected;
    box.append(node("p", `smuggle-verdict ${diff ? "is-bad" : "is-ok"}`,
      diff ? `⚖ Вес не сходится: ${diff > 0 ? "тяжелее" : "легче"} на ${Math.abs(diff)} кг` : "⚖ Вес сходится"));
    if (bribe) box.append(node("p", "sm-envelope", `✉ В конверте ${bribe} 💰`));
    wrap.append(box);

    // Решение в два касания: первое взводит кнопку, второе — выполняет.
    const decide = (action, className, title, sub) => {
      const key = `smuggle:${action}:${pid}`;
      const item = button(`btn sm-decide ${className}${c.armed() === key ? " is-armed" : ""}`, "",
        () => c.confirmTwice(key, title, () => c.act(action, { merchant: Number(pid) })));
      item.append(node("b", null, c.armed() === key ? "Нажмите ещё раз" : title), node("small", null, sub));
      return item;
    };
    const penalty = bag.count * (declared.penalty || 0);
    wrap.append(
      decide("pass", "is-pass", bribe ? `Пропустить · взять ${bribe} 💰` : "Пропустить", "Поверить на слово"),
      decide("open", "is-open", "Открыть сумку", `Врёт — платит вам. Не врёт — платите вы ${penalty} 💰`));
    return wrap;
  }

  function draw(c) {
    const game = c.game;
    const parts = [];
    if (inRound(game)) {
      parts.push(drawHud(c), c.goal("🏆 Победит тот, у кого в конце больше\u00a0💰\u00a0+\u00a0📦"));
      if (!game.you) parts.push(c.node("p", "spy-progress", "Партия уже идёт — вы смотрите со стороны"));
      else if (game.you.officer) parts.push(drawInspect(c));
      else parts.push(...drawPack(c));
    } else {
      if (game.result) parts.push(drawResult(c));
      parts.push(drawLobby(c), c.playersList());
    }
    // После вставки узлов: анимацию считаем по разнице с прошлым состоянием.
    if (window.ZhidaoSmuggleFx) requestAnimationFrame(() => window.ZhidaoSmuggleFx.run(c, { good }));
    return parts;
  }

  const finished = (game) => Boolean(game.result);
  // Звук и вибрация: новый раунд; сумки собраны — таможеннику пора досматривать.
  const cue = (prev, next) => {
    if (!inRound(next)) return null;
    // Удар штампа слышен всем за столом: чьё-то решение только что вынесено.
    if (inRound(prev) && prev.game === next.game && prev.round === next.round) {
      const before = prev.decisions || {};
      const fresh = Object.entries(next.decisions || {}).filter(([id]) => !before[id]);
      if (fresh.length) return { name: fresh.some(([, d]) => !stampPassed(d)) ? "stamp-hard" : "stamp" };
    }
    if (!inRound(prev) || prev.round !== next.round || prev.game !== next.game) {
      const officer = next.you && next.you.officer;
      return { name: "start", title: `Раунд ${next.round} из ${next.rounds}`, sub: officer ? "Вы на таможне" : "Собирайте сумку" };
    }
    if (next.phase === "inspect" && prev.phase !== "inspect" && next.you && next.you.officer) {
      return { name: "turn", title: "Досмотр!", sub: "Пропустить или открыть" };
    }
    return null;
  };
  const renderer = { phaseKey, phaseName, draw, finished, cue };
  window.ZhidaoGames.register("smuggle", renderer);
  fetch("./assets/games/smuggle.json", { cache: "no-cache" })
    .then((response) => (response.ok ? response.json() : null))
    .then((data) => {
      if (!data) return;
      catalog = data;
      window.ZhidaoGames.register("smuggle", renderer);   // перерисовать с названиями товаров
    })
    .catch(() => { /* без справочника покажем коды — партия всё равно играется */ });
}());
