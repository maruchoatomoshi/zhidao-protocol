"use strict";

/* Контрабанда — экран партии (V4_GAMES.md §4.12). Каркас комнаты, опрос и
   подтверждения — в games.js.

   Порт Хайнаня, таможня BlueJoy. Купец тайно собирает сумку и заявляет один
   разрешённый товар, таможенник пропускает или вскрывает. Торг идёт голосом за
   столом: в приложении — только выбор карт, товар из списка и число юаней.

   Чужая рука, содержимое сумок и провезённая запрещёнка приходят с сервера
   только тем, кому положены. В режиме «Иероглифы» во вскрытой сумке у
   таможенника есть только знаки — перевода в ответе сервера нет вовсе.
   Названия товаров, ролей и событий берём из assets/games/smuggle.json. */

(function () {
  const PHASES = { lobby: "ЛОББИ", pack: "СБОРКА СУМОК", inspect: "ДОСМОТР", over: "ИТОГ" };
  const MODES = [["hanzi", "Иероглифы у таможни"], ["translated", "С переводом"]];
  const MODE_NAMES = Object.fromEntries(MODES);
  const MERCHANT_TRICKS = { virtuoso: "compartment", hacker: "hack" };
  let catalog = null;

  const inRound = (game) => game.phase === "pack" || game.phase === "inspect";
  const phaseKey = (game) => `${game.game || 0}:${game.round || 0}:${game.phase || "lobby"}`;
  const phaseName = (game) => PHASES[game.phase || "lobby"];
  const good = (code) => (catalog ? catalog.goods.find((g) => g.code === code) : null);
  const roleOf = (code) => (catalog ? catalog.roles.find((r) => r.code === code) : null);
  const eventOf = (code) => (catalog ? catalog.events.find((e) => e.code === code) : null);
  const goodName = (code) => {
    const g = good(code);
    return g ? `${g.zh} ${g.ru}` : code;
  };

  /* Кубик товара: цвет по коду. Таможеннику в режиме «Иероглифы» код не приходит,
     и красить кубик нельзя -- цвет выдал бы перевод. Там кубик нейтральный. */
  function cubeCode(card) {
    if (card.code) return card.code;
    if (card.ru && catalog) {
      const g = catalog.goods.find((item) => item.zh === card.zh);
      if (g) return g.code;
    }
    return "unknown";
  }

  function cube(c, card, extra) {
    const el = c.node("span", `sm-cube g-${cubeCode(card)}${extra ? ` ${extra}` : ""}`);
    el.setAttribute("aria-hidden", "true");
    const face = c.node("i", "l", card.zh ? card.zh.slice(0, 2) : "?");
    el.append(c.node("i", "t"), face, c.node("i", "r"));
    return el;
  }

  function cardEl(c, card, opts = {}) {
    const classes = ["smuggle-card"];
    if (card.legal === true) classes.push("is-legal");
    if (card.legal === false) classes.push("is-contraband");
    if (opts.picked) classes.push("is-picked");
    if (opts.marked) classes.push("is-marked");
    if (opts.className) classes.push(opts.className);
    const el = c.node(opts.onClick ? "button" : "div", classes.join(" "));
    if (opts.onClick) {
      el.type = "button";
      el.setAttribute("aria-pressed", String(Boolean(opts.picked || opts.marked)));
      el.addEventListener("click", opts.onClick);
    }
    el.setAttribute("aria-label", [card.zh, card.ru].filter(Boolean).join(" "));
    el.append(cube(c, card), c.node("b", null, card.zh));
    if (card.pinyin) el.append(c.node("small", null, card.pinyin));
    if (card.ru) el.append(c.node("small", "smuggle-ru", card.ru));
    if (card.value) el.append(c.node("span", "smuggle-price", `${card.weight ? `${card.weight} кг · ` : ""}${card.value} 元 · штраф ${card.penalty}`));
    return el;
  }

  // --- весы и накладная (слой 2) ---------------------------------------------------------
  // Вес товара берётся из справочника; тару раунда присылает сервер. Сходится вес
  // с заявленным -- это ещё не честная сумка: запрещёнку можно подобрать по весу.
  const weightOf = (code) => {
    const g = good(code);
    return g && g.weight ? g.weight : 0;
  };

  function weightsRef(c) {
    if (!catalog || !catalog.goods.some((g) => g.weight)) return null;
    const details = c.node("details", "smuggle-weights");
    details.append(c.node("summary", null, "Справочник весов"));
    const row = c.node("div", "smuggle-weights-list");
    catalog.goods.forEach((g) => row.append(c.node("span", `smuggle-chip${g.legal ? "" : " is-hidden"}`, `${g.zh} ${g.ru} · ${g.weight} кг`)));
    details.append(row, c.node("p", "spy-hint", "Вес сошёлся — ещё не значит, что сумка честная: запрещёнку можно подобрать по весу."));
    return details;
  }

  function verdictEl(c, weight, expected) {
    const diff = weight - expected;
    return c.node("span", `smuggle-verdict ${diff === 0 ? "is-ok" : "is-bad"}`,
      diff === 0 ? "Вес сходится" : `Расхождение ${diff > 0 ? "+" : ""}${diff} кг`);
  }

  function manifestEl(c, bag, manifest, tare) {
    const box = c.node("div", "smuggle-manifest");
    const unit = weightOf(bag.declared);
    const rows = [
      ["Заявлено", `${bag.count} × ${goodName(bag.declared)}`],
      ["Должно быть", `${bag.count} × ${unit} кг${tare ? ` + тара ${tare}` : ""} = ${manifest.expected} кг`],
      ["Весы показали", `${manifest.weight} кг`],
    ];
    rows.forEach(([label, value]) => box.append(c.node("span", "smuggle-manifest-label", label), c.node("b", null, value)));
    box.append(verdictEl(c, manifest.weight, manifest.expected));
    return box;
  }

  /* Весы: коромысло наклоняется к тому, чего больше. Наклон считает
     только эта функция; плавный переход от прошлого угла — в smuggle-fx.js. */
  function scaleEl(c, weight, expected) {
    const diff = weight - expected;
    const box = c.node("div", `smuggle-scale ${diff === 0 ? "is-ok" : "is-bad"}`);
    box.setAttribute("aria-hidden", "true"); // то же самое сказано словами строкой выше
    const beam = c.node("div", "smuggle-beam");
    beam.dataset.tilt = String(Math.max(-22, Math.min(22, diff * 7)));
    beam.style.setProperty("--tilt", `${beam.dataset.tilt}deg`);
    beam.append(c.node("span", "smuggle-pan is-want", `${expected}`), c.node("span", "smuggle-pan is-got", `${weight}`));
    box.append(beam, c.node("span", "smuggle-pivot"), c.node("span", "smuggle-scale-cap", "слева — по заявлению, справа — показали весы"));
    return box;
  }

  function stampPassed(d) {
    return d.kind === "hacked" || d.kind === "pass" || Boolean(d.honest);
  }

  function stampEl(c, d) {
    const passed = stampPassed(d);
    return c.node("div", `smuggle-stamp ${passed ? "is-pass" : "is-caught"}`, passed ? "ПРОПУЩЕНО" : "ЗАДЕРЖАНО");
  }

  function decisionText(d) {
    if (d.kind === "hacked") return "Сканер взломан — сумка прошла без досмотра";
    if (d.kind === "pass") return d.bribe ? `Пропущено · взятка ${d.bribe} 元` : "Пропущено";
    if (d.honest) return `Вскрыто: всё честно · таможня заплатила ${d.officer_paid} 元`;
    let text = `Вскрыто: конфисковано ${d.confiscated.length ? d.confiscated.map(goodName).join(", ") : "ничего"} · штраф ${d.fine} 元`;
    if (d.officer_paid) text += ` · за ложные отметки таможня заплатила ${d.officer_paid} 元`;
    if (d.slipped) text += ` · проскользнуло: ${d.slipped}`;
    return text;
  }

  // --- лобби и итоги ---------------------------------------------------------------------

  function drawLobby(c) {
    const { node, button, room, game } = c;
    const wrap = node("div", "spy-actions");
    wrap.append(c.codePlate());
    if (room.is_host) {
      wrap.append(node("span", "spy-label", "Что видит таможенник во вскрытой сумке"));
      wrap.append(c.segmented(MODES, room.settings.mode, (mode) => c.settings({ mode })));
    } else {
      wrap.append(node("p", "spy-lead", `Режим: ${(MODE_NAMES[room.settings.mode] || "").toLowerCase()}. Партию запускает ведущий.`));
    }
    wrap.append(node("p", "spy-hint",
      "Купцы тайно собирают сумки и заявляют разрешённый товар. Таможенник пропускает за взятку или вскрывает. Юани — только на эту партию; " + ((room.prize_stars ?? 10) ? "победитель партии от 4 игроков получает " + (room.prize_stars ?? 10) + "★ раз в день" : "партия без награды ★")));
    const count = c.view.players.length;
    if (room.is_host) {
      const start = button("btn btn-primary", game.phase === "over" ? "Новая партия" : "Начать партию", () => c.act("start"));
      start.disabled = count < room.min_players;
      wrap.append(c.bar(start));
    }
    if (count < room.min_players) wrap.append(node("p", "spy-progress", `За столом ${count}, нужно минимум ${room.min_players}`));
    return wrap;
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
      who.append(stick(c, false), node("b", null, c.nameOf(pid)), node("em", null, `${s.total}`));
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
      item.append(title,
        node("small", null, `юани ${s.money} · товары ${s.goods} · короли рынка ${s.king} · наборы ${s.sets} · запрещёнки ${s.contraband}`));
      if (result.prizes[pid] === "granted") item.append(node("span", "smuggle-prize", "+" + (result.stars ?? 10) + "★"));
      else if (result.prizes[pid] === "limited") item.append(node("span", "spy-hint", "приз сегодня уже был"));
      else if (result.prizes[pid] === "weekly") item.append(node("span", "spy-hint", "уже три приза за неделю"));
      list.append(item);
    });
    box.append(list);
    return box;
  }

  // --- раунд ---------------------------------------------------------------------------------

  function drawHeader(c) {
    const { node, game } = c;
    const wrap = node("div", "spy-actions");
    wrap.append(c.banner(`Раунд ${game.round} из ${game.rounds} · таможенник: ${c.nameOf(game.officer)}`));
    const event = eventOf(game.event);
    if (event) {
      const card = node("div", `smuggle-event is-${event.code}`);
      card.append(node("b", null, `${event.zh} ${event.ru}`), node("span", null, event.note_ru));
      wrap.append(card);
    }
    if (game.tare > 0) {
      wrap.append(c.node("p", "smuggle-tare", `⚖ Тара мешка сегодня: +${game.tare} кг к показанию весов`));
    }
    const refs = weightsRef(c);
    if (refs) wrap.append(refs);
    const you = game.you;
    const role = you && roleOf(you.role);
    if (role) {
      wrap.append(node("p", "spy-hint", `Ваша роль: ${role.zh} ${role.ru} — ${role.note_ru}${you.role_used ? " Уже использована." : ""}`));
    }
    return wrap;
  }

  // Человечек-палочник у ларька и у ворот. Таможенник -- в фуражке.
  function stick(c, officer) {
    const el = c.node("span", `sm-stick${officer ? " is-officer" : ""}`);
    el.setAttribute("aria-hidden", "true");
    if (officer) el.append(c.node("i", "sm-cap"));
    return el;
  }

  // Ворота таможни и лента: сумки едут к таможеннику, решённые уезжают с ленты.
  function drawGate(c) {
    const { node, game } = c;
    const box = node("div", "sm-gate");
    const arch = node("div", "sm-arch");
    arch.append(node("i", "sm-led"), stick(c, true), node("span", "sm-plate", `海关 · ${c.nameOf(game.officer)}`));
    const belt = node("div", "sm-belt");
    belt.setAttribute("aria-hidden", "true");
    Object.keys(game.bags || {}).forEach((pid) => {
      if (game.decisions && game.decisions[pid]) return;
      const bag = node("i", `sm-belt-bag${game.opened && game.opened.includes(Number(pid)) ? " is-open" : ""}`, (c.nameOf(pid) || "?").slice(0, 1));
      bag.dataset.pid = String(pid);
      belt.append(bag);
    });
    if (!belt.childElementCount) belt.append(node("span", "sm-belt-empty", "лента пуста"));
    box.append(arch, belt);
    return box;
  }

  function drawTable(c) {
    const { node, game } = c;
    const wrap = node("div", "smuggle-table sm-bazaar");
    for (const id of game.order) {
      const info = game.table[String(id)];
      const seat = node("div", `smuggle-seat${id === game.officer ? " is-officer" : ""}${id === c.you ? " is-me" : ""}`);
      seat.dataset.pid = String(id);
      const head = node("div", "smuggle-seat-head");
      const money = node("span", "smuggle-money", `${info.money} 元`);
      money.dataset.money = String(info.money);
      head.append(stick(c, id === game.officer), node("b", null, c.nameOf(id)), money);
      if (id === game.officer) head.append(node("small", "smuggle-badge", "таможня"));
      seat.append(head);
      // Башня монет: одна монета на каждые 4 юаня, не больше 14 -- это картинка, точная сумма в подписи.
      const tower = node("span", "sm-tower");
      tower.setAttribute("aria-hidden", "true");
      for (let i = 0; i < Math.min(14, Math.round(info.money / 4)); i += 1) tower.append(node("i"));
      const stall = node("div", "smuggle-stall");
      Object.entries(info.legal).forEach(([code, n]) => {
        const g = good(code);
        const chip = node("span", "smuggle-chip sm-heap");
        chip.dataset.code = code;
        chip.dataset.n = String(n);
        chip.append(cube(c, { code, zh: g ? g.zh : code }, "is-mini"), node("em", null, `×${n}`));
        chip.setAttribute("aria-label", `${g ? `${g.zh} ${g.ru}` : code} ×${n}`);
        stall.append(chip);
      });
      if (info.hidden) {
        const hid = node("span", "smuggle-chip sm-heap is-hidden");
        hid.append(cube(c, { zh: "?" }, "is-mini"), node("em", null, `×${info.hidden}`));
        hid.setAttribute("aria-label", `спрятано ×${info.hidden}`);
        stall.append(hid);
      }
      if (!stall.childElementCount) stall.append(node("span", "smuggle-chip is-empty", "прилавок пуст"));
      seat.append(tower, stall);
      const bag = game.bags && game.bags[String(id)];
      if (bag) seat.append(node("p", "spy-hint", `Заявил: ${bag.count} × ${goodName(bag.declared)}`));
      const decision = game.decisions && game.decisions[String(id)];
      if (decision) {
        seat.classList.add("is-decided");
        seat.append(stampEl(c, decision), node("p", "spy-progress", decisionText(decision)));
      }
      wrap.append(seat);
    }
    return wrap;
  }

  // Монеты взятки: гора в кошельке и конверт с «пузырём» по размеру взятки.
  function bribeEl(c, cap) {
    const { node, button, local } = c;
    const box = node("div", "smuggle-bribe sm-bribe");
    const pile = button("sm-pile", "", () => { local.bribe = Math.min(cap, local.bribe + 1); c.redraw(); });
    pile.setAttribute("aria-label", "Положить монету в конверт");
    pile.disabled = local.bribe >= cap;
    for (let i = 0; i < Math.min(10, cap - local.bribe); i += 1) pile.append(node("i", "sm-coin", "元"));
    const env = button("sm-env", "", () => { local.bribe = Math.max(0, local.bribe - 1); c.redraw(); });
    env.setAttribute("aria-label", "Достать монету из конверта");
    env.disabled = local.bribe <= 0;
    const bulge = node("i", "sm-bulge");
    bulge.style.setProperty("--h", `${8 + local.bribe * 5}px`);
    env.append(bulge, node("span", null, local.bribe ? `Взятка ${local.bribe} 元` : "без взятки"));
    box.append(pile, env);
    return box;
  }

  function drawPack(c) {
    const { node, button, game, local } = c;
    const you = game.you;
    const wrap = node("div", "spy-actions sm-pack");
    if (you.bag) {
      // Сумка отдана: чемодан уезжает, ждём остальных купцов.
      const sent = node("div", "sm-sent");
      const kase = node("div", "sm-case is-sent");
      const tray = node("div", "sm-tray");
      you.bag.cards.forEach((card) => { const cell = node("div", "sm-cell"); cell.append(cube(c, card)); tray.append(cell); });
      kase.append(tray);
      const total = Math.max(1, game.order.length - 1);
      const here = Math.max(0, total - game.waiting.length);
      const prog = node("div", "sm-prog");
      prog.setAttribute("aria-hidden", "true");
      for (let i = 0; i < total; i += 1) prog.append(node("i", i < here ? "on" : ""));
      sent.append(kase,
        node("h3", null, game.phase === "pack" ? "Сумка поехала к таможеннику" : "Сумка на таможне"),
        node("p", "spy-progress", game.phase === "pack" ? `Ждём остальных: ${here} из ${total}` : "Смотрите таможеннику в глаза"),
        prog);
      const extras = [you.bag.hack ? "сканер взломан" : null, you.bag.compartment ? "двойное дно" : null].filter(Boolean);
      sent.append(node("p", "spy-hint",
        `Заявлено: ${you.bag.cards.length} × ${goodName(you.bag.declared)} · взятка ${you.bag.bribe} 元${extras.length ? ` · ${extras.join(" · ")}` : ""}`));
      wrap.append(sent);
      if (game.phase === "pack") {
        wrap.append(button("btn btn-secondary", "Разобрать сумку", () => {
          local.pick = [];
          c.act("unpack");
        }));
      }
      return wrap;
    }
    if (game.phase !== "pack") return wrap;
    const limit = game.event === "typhoon" ? (catalog ? catalog.typhoon_bag : 3) : (catalog ? catalog.max_bag : 5);
    local.pick = local.pick || [];
    wrap.append(node("span", "spy-label", "Ваша полка · коснитесь товара — он ляжет в сумку"));
    const shelf = node("div", "smuggle-hand sm-shelf");
    you.hand.forEach((card, index) => {
      const picked = local.pick.includes(index);
      shelf.append(cardEl(c, card, {
        picked,
        className: "sm-slot",
        onClick: () => {
          if (picked) local.pick = local.pick.filter((i) => i !== index);
          else if (local.pick.length < limit) local.pick = [...local.pick, index];
          c.redraw();
        },
      }));
    });
    wrap.append(shelf);

    // Чемодан: лоток на пять ячеек, бирка с заявлением, весы.
    const kase = node("div", "sm-case");
    const tag = node("div", "sm-tag");
    tag.hidden = !(local.pick.length && local.declared);
    if (!tag.hidden) {
      const g = good(local.declared);
      tag.append(`заявлено: ${local.pick.length} × `, node("b", null, g ? g.zh : local.declared));
    }
    kase.append(tag, node("span", "spy-label", `Сумка · ${local.pick.length} из ${limit}`));
    const tray = node("div", "sm-tray");
    for (let slot = 0; slot < limit; slot += 1) {
      const cell = node("div", "sm-cell");
      const index = local.pick[slot];
      if (index != null) {
        const back = button("sm-back", "", () => { local.pick = local.pick.filter((i) => i !== index); c.redraw(); });
        back.setAttribute("aria-label", `Достать из сумки: ${you.hand[index].zh}`);
        back.append(cube(c, you.hand[index]));
        cell.append(back);
      }
      tray.append(cell);
    }
    kase.append(tray);
    wrap.append(kase);

    wrap.append(node("span", "spy-label", "Что заявляете вслух"));
    const legal = catalog ? catalog.goods.filter((g) => g.legal) : [];
    const chips = node("div", "sm-chips");
    legal.forEach((g) => {
      const chip = button("sm-chip", "", () => { local.declared = g.code; c.redraw(); });
      chip.setAttribute("aria-pressed", String(local.declared === g.code));
      chip.append(node("b", null, g.zh), g.ru);
      if (local.declared === g.code) chip.classList.add("is-on");
      chips.append(chip);
    });
    wrap.append(chips);

    const money = game.table[String(c.you)] ? game.table[String(c.you)].money : 0;
    const cap = game.event === "lantern" ? Math.min(money, catalog ? catalog.lantern_bribe : 5) : money;
    local.bribe = Math.min(local.bribe || 0, cap);
    wrap.append(node("span", "spy-label", "Взятка · монеты — в конверт"), bribeEl(c, cap));

    const trick = MERCHANT_TRICKS[you.role];
    if (local.pick.length && local.declared) {
      const tare = game.tare || 0;
      const cards = local.pick.map((index) => you.hand[index]);
      const disguised = local.trick && trick === "compartment" ? cards.findIndex((card) => card.legal === false) : -1;
      const weight = tare + cards.reduce((sum, card, index) => sum + (index === disguised ? weightOf(local.declared) : (card.weight || 0)), 0);
      const expected = tare + cards.length * weightOf(local.declared);
      const preview = node("p", "smuggle-preview");
      preview.append(`⚖ Весы покажут ${weight} кг, по заявлению должно быть ${expected} кг${tare ? ` (тара ${tare})` : ""} `, verdictEl(c, weight, expected));
      kase.append(preview, scaleEl(c, weight, expected));
    }
    if (trick && !you.role_used) {
      const role = roleOf(you.role);
      const toggle = button("btn btn-secondary", `${local.trick ? "✓ " : ""}${role ? role.ru : "Способность роли"}: применить к этой сумке`,
        () => { local.trick = !local.trick; c.redraw(); });
      toggle.setAttribute("aria-pressed", String(Boolean(local.trick)));
      wrap.append(toggle);
    }

    const send = button("btn btn-primary",
      local.pick.length ? `Отдать сумку: ${local.pick.length} × ${local.declared ? goodName(local.declared) : "…"}` : "Выберите товары",
      () => {
        const body = { cards: local.pick, declared: local.declared, bribe: local.bribe };
        if (local.trick && trick) body.trick = trick;
        c.act("pack", body);
      });
    send.disabled = !local.pick.length || !local.declared;
    wrap.append(c.bar(send));
    wrap.append(node("p", "spy-hint", "Число товаров в заявлении всегда честное, а тип — как решите. Торгуйтесь голосом"));
    return wrap;
  }

  function drawInspect(c) {
    const { node, button, game, local } = c;
    const you = game.you;
    const wrap = node("div", "spy-actions sm-inspect");
    if (game.phase === "pack") {
      const waiting = game.waiting.map((id) => c.nameOf(id)).join(", ");
      wrap.append(node("p", "spy-progress", `Вы таможенник. Ждём сумки: ${waiting || "все готовы"}`));
      return wrap;
    }
    const banner = c.armedBanner("smuggle:");
    if (banner) wrap.append(banner);
    local.marks = local.marks || {};
    const pids = Object.keys(game.bags);
    // Выбранная сумка: та, что тронули; иначе первая нерешённая.
    if (!pids.includes(String(local.sel))) local.sel = pids.find((pid) => !game.decisions[pid]) || pids[0];
    const sel = String(local.sel);

    wrap.append(node("span", "spy-label", "Очередь на досмотр · коснитесь сумки"));
    const queue = node("div", "sm-queue");
    pids.forEach((pid) => {
      const bag = game.bags[pid];
      const decision = game.decisions[pid];
      const item = button(`sm-qbag${pid === sel ? " is-sel" : ""}${decision ? " is-done" : ""}`, "", () => { local.sel = pid; c.redraw(); });
      item.setAttribute("aria-pressed", String(pid === sel));
      item.append(node("i", "sm-suit"), node("b", null, c.nameOf(pid)), node("small", null, `${bag.count} × ${(good(bag.declared) || {}).zh || bag.declared}`));
      if (decision) item.append(node("em", `sm-qmark ${stampPassed(decision) ? "is-pass" : "is-caught"}`, stampPassed(decision) ? "ПРОП." : "ЗАД."));
      queue.append(item);
    });
    wrap.append(queue);

    const bag = game.bags[sel];
    const box = node("div", "smuggle-bag sm-xray");
    box.dataset.pid = sel;
    const declared = good(bag.declared) || { code: bag.declared, zh: bag.declared };
    const head = node("div", "smuggle-seat-head sm-decl");
    head.append(cube(c, declared), node("b", null, `${c.nameOf(sel)}: ${bag.count} × ${goodName(bag.declared)}`),
      node("span", "smuggle-money", `взятка ${(you.bribes && you.bribes[sel]) || 0} 元`));
    box.append(head);
    const decision = game.decisions[sel];
    if (decision) {
      box.classList.add("is-decided");
      box.append(stampEl(c, decision), node("p", "spy-progress", decisionText(decision)));
      wrap.append(box);
      return wrap;
    }
    const manifest = you.manifest && you.manifest[sel];
    if (manifest) box.append(manifestEl(c, bag, manifest, game.tare || 0));
    const envelope = node("p", "sm-minienv");
    envelope.append(node("i", "sm-coin", "元"), `взятка ${(you.bribes && you.bribes[sel]) || 0} 元 в конверте`);
    box.append(envelope);
    if (you.double && you.double.includes(Number(sel))) box.append(node("p", "spy-hint", "Инспектор NetWatch: штрафы с этого купца вдвое"));
    const peek = you.peek && you.peek[sel];
    if (peek) box.append(node("p", "spy-hint", `Осведомитель: карта №${peek.index + 1} — ${peek.card.zh}${peek.card.ru ? ` (${peek.card.ru})` : ""}`));
    const opened = you.inspecting && you.inspecting[sel];
    if (opened) {
      const marks = local.marks[sel] || [];
      box.append(node("p", "spy-hint", "Отметьте карты, которые НЕ совпадают с заявленным. Ложная отметка стоит таможне штрафа"));
      const grid = node("div", "smuggle-hand sm-opened");
      opened.forEach((card, index) => grid.append(cardEl(c, card, {
        marked: marks.includes(index),
        className: "sm-oc",
        onClick: () => {
          local.marks[sel] = marks.includes(index) ? marks.filter((i) => i !== index) : [...marks, index];
          c.redraw();
        },
      })));
      box.append(grid);
      box.append(button("btn btn-primary", `Вынести решение · отмечено ${marks.length}`,
        () => c.confirmTwice(`smuggle:judge:${sel}`, `решение по сумке ${c.nameOf(sel)}`,
          () => c.act("judge", { merchant: Number(sel), marks }))));
    } else {
      box.classList.add("is-scanning");
      const row = node("div", "spy-vote-buttons");
      row.append(
        button("btn btn-secondary", "Пропустить", () => c.confirmTwice(`smuggle:pass:${sel}`, `пропустить сумку ${c.nameOf(sel)}`,
          () => c.act("pass", { merchant: Number(sel) }))),
        button("btn btn-primary", "Вскрыть", () => c.act("open", { merchant: Number(sel) })));
      box.append(row);
      if (!you.role_used && you.role === "informant" && !peek) {
        box.append(button("btn btn-secondary", "👁 Подсмотреть одну карту", () => c.act("peek", { merchant: Number(sel) })));
      }
      if (!you.role_used && you.role === "inspector") {
        box.append(button("btn btn-secondary", "×2 штрафы с этого купца", () => c.act("double", { merchant: Number(sel) })));
      }
    }
    wrap.append(box);
    return wrap;
  }

  function drawLastRound(c) {
    const { node, game } = c;
    const last = game.last_round;
    if (!last || !inRound(game)) return null;
    const details = node("details", "spy-places");
    details.append(node("summary", null, `Итоги раунда ${last.round}`));
    for (const [pid, decision] of Object.entries(last.decisions)) {
      const declared = last.declared[pid];
      details.append(node("p", "spy-hint",
        `${c.nameOf(pid)}: ${declared ? `${declared.count} × ${goodName(declared.declared)} — ` : ""}${decisionText(decision)}`));
    }
    return details;
  }

  function draw(c) {
    const game = c.game;
    const parts = [];
    if (inRound(game)) {
      parts.push(drawHeader(c));
      if (game.you) parts.push(game.you.officer ? drawInspect(c) : drawPack(c));
      else parts.push(c.node("p", "spy-progress", "Партия уже идёт — вы смотрите со стороны"));
      parts.push(drawGate(c), drawTable(c), drawLastRound(c));
    } else {
      if (game.result) parts.push(drawResult(c));
      parts.push(drawLobby(c));
    }
    parts.push(c.playersList({ tags: (p) => (inRound(game) && p.account_id === game.officer ? ["таможенник"] : []) }));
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
      return { name: "turn", title: "Досмотр!", sub: "Пропустить или вскрыть" };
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
