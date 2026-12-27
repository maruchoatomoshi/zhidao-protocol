"use strict";

/* Шпион Протокола — экран партии (V4_GAMES.md §4.9). Каркас комнаты, опрос
   и подтверждения — в games.js; стол — в spy-stage.js.
   Здесь — панель под столом: карточка,
   обвинение, голосование, места, итог. */

(function () {
  const MODE_NAMES = { translated: "С переводом", hanzi: "Только иероглифы" };
  const PHASE_NAMES = {
    lobby: "ЛОББИ",
    discussion: "ОБСУЖДЕНИЕ",
    vote: "ГОЛОСОВАНИЕ",
    final_vote: "ФИНАЛ",
    reveal: "РАСКРЫТИЕ",
  };
  const REASONS = {
    guessed: "Шпион назвал место — и угадал",
    wrong_guess: "Шпион назвал место — и ошибся",
    accused: "Стол поймал шпиона",
    framed: "Стол осудил невиновного",
    final_vote: "Время вышло — стол вычислил шпиона",
    survived: "Время вышло — шпион не раскрыт",
    spy_left: "Шпион вышел из комнаты — раунд не засчитан",
    too_few: "За столом осталось слишком мало людей — раунд не засчитан",
  };

  function phaseKey(game) {
    const round = game.round;
    return round ? `${round.number}:${round.phase}` : "lobby";
  }

  function phaseName(game) {
    return PHASE_NAMES[game.round ? game.round.phase : "lobby"];
  }

  function sync(c) {
    const round = c.game.round;
    if (!round) return;
    if (round.phase === "discussion") c.setTimer("round", round.seconds_left);
    if (round.vote) c.setTimer("vote", round.vote.seconds_left);
    if (round.final_vote) c.setTimer("final", round.final_vote.seconds_left);
  }

  const RULES = [
    ["🕵️", "Все знают, где вы. Кроме шпиона."],
    ["💬", "Спрашивайте по очереди. Отвечайте так, чтобы свои поняли, а шпион не догадался."],
    ["🏆", "Найдите шпиона. Шпиону — угадать место."],
  ];

  function drawSettings(c) {
    const { node, room } = c;
    const { settings } = room;
    const wrap = node("div", "spy-actions");
    if (room.is_host) {
      const box = node("div", "spy-settings");
      box.append(node("span", "spy-label", "Режим"));
      box.append(c.segmented(Object.entries(MODE_NAMES), settings.mode,
        (mode) => c.settings({ mode, minutes: settings.minutes })));
      const label = node("label", "spy-minutes", "Длина раунда");
      const select = document.createElement("select");
      for (let minutes = 5; minutes <= 12; minutes += 1) {
        const option = new Option(`${minutes} минут`, String(minutes));
        option.selected = minutes === settings.minutes;
        select.append(option);
      }
      select.addEventListener("change", () => c.settings({ mode: settings.mode, minutes: Number(select.value) }));
      label.append(select);
      box.append(label);
      wrap.append(box);
    } else {
      wrap.append(node("p", "spy-lead", `${MODE_NAMES[settings.mode]} · ${settings.minutes} минут. Раунд запускает ведущий.`));
    }
    return wrap;
  }

  function drawLobby(c, round) {
    const { node, button, room } = c;
    const wrap = node("div", "spy-actions");
    if (!round) {
      wrap.append(c.codePlate(), c.rules(RULES), drawSettings(c));
    } else {
      // Между раундами правила и настройки не нужны — спрятаны под одну строку.
      const details = node("details", "spy-places");
      details.open = Boolean(c.local.setupOpen);
      details.addEventListener("toggle", () => { c.local.setupOpen = details.open; });
      details.append(node("summary", null, `Настройки и код ${room.code}`), c.codePlate(), drawSettings(c));
      wrap.append(details);
    }
    const count = c.view.players.length;
    if (room.is_host) {
      const start = button("btn btn-primary", round ? "Следующий раунд" : "Начать раунд", () => c.act("start"));
      start.disabled = count < room.min_players;
      wrap.append(c.bar(start));
    }
    if (count < room.min_players) {
      wrap.append(node("p", "spy-progress", `За столом ${count}, нужно минимум ${room.min_players}`));
    }
    return wrap;
  }

  /* Карточка видна, только пока держишь палец: она переворачивается лицом,
     отпустил — закрывается. Пока держишь, опрос не перерисовывает экран —
     иначе карточка захлопнулась бы посреди чтения. */
  function drawCard(c, you) {
    const { node } = c;
    const card = node("button", "spy-card sp-dossier sp-mini");
    card.type = "button";
    const inner = node("span", "sp-dos");
    const cover = node("span", "sp-dos-face sp-dos-cover");
    cover.append(document.createTextNode("Держите палец: где вы?"));
    const face = node("span", `sp-dos-face sp-dos-front${you.spy ? " is-spy" : ""}`);
    face.setAttribute("aria-hidden", "true");
    if (you.spy) {
      face.append(node("b", "spy-verdict", "ВЫ ШПИОН"), node("span", "spy-role", "Угадайте, где все"));
    } else {
      face.append(node("b", "spy-zh", you.location.zh));
      const lines = node("span", "sp-mini-text");
      if (you.location.pinyin) lines.append(node("span", "spy-pinyin", you.location.pinyin));
      if (you.location.ru) lines.append(node("span", "spy-ru", you.location.ru));
      lines.append(node("span", "spy-role", `Вы: ${you.role}`));
      face.append(lines);
    }
    inner.append(cover, face);
    card.append(inner);

    let open = false;
    const show = () => {
      open = true;
      c.setHolding(true);
      face.removeAttribute("aria-hidden");
      cover.setAttribute("aria-hidden", "true");
      card.classList.add("is-open");
    };
    const hide = () => {
      if (!open) return;
      open = false;
      face.setAttribute("aria-hidden", "true");
      cover.removeAttribute("aria-hidden");
      card.classList.remove("is-open");
      c.setHolding(false);
    };
    card.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      if (card.setPointerCapture) card.setPointerCapture(event.pointerId);
      show();
    });
    ["pointerup", "pointercancel", "lostpointercapture", "blur"].forEach((type) => card.addEventListener(type, hide));
    card.addEventListener("keydown", (event) => {
      if ((event.key === " " || event.key === "Enter") && !event.repeat) {
        event.preventDefault();
        show();
      }
    });
    card.addEventListener("keyup", (event) => {
      if (event.key === " " || event.key === "Enter") hide();
    });
    card.addEventListener("contextmenu", (event) => event.preventDefault());
    return card;
  }

  function togglePick(c, kind) {
    c.local.pick = c.local.pick === kind ? null : kind;
    c.local.placesOpen = false;
    c.disarm();
    c.redraw();
  }

  const bubble = (c, lead, text, sub) => {
    const box = c.node("div", "sp-say");
    box.append(c.node("small", null, lead), c.node("b", null, text));
    if (sub) box.append(c.node("small", null, sub));
    return box;
  };

  /* Чей сейчас вопрос. Боты вслух не говорят: их слова приходят с сервера. */
  function drawTurn(c, turn) {
    const { node, button, local } = c;
    const said = c.game.bot_say || {};
    const asker = c.nameOf(turn.asker);
    const target = c.nameOf(turn.target);
    const box = node("div", "spy-actions sp-turn");
    if (turn.asker === c.you) {
      box.append(node("h3", "sp-turn-title", `Спросите вслух: ${target}`));
      const asked = local.asked && local.asked.n === turn.n ? local.asked.i : null;
      turn.questions.forEach((question, i) => {
        const item = button(`sp-question${asked === i ? " is-on" : ""}`, "", () => { local.asked = { n: turn.n, i }; c.redraw(); });
        item.append(node("b", null, question.zh), node("small", null, `${question.pinyin} · ${question.ru}`));
        // Ответ бота — прямо под вопросом: не нужно искать его ниже экрана.
        if (said.answers && asked === i) item.append(node("em", null, `${target}: «${said.answers[i]}»`));
        box.append(item);
      });
    } else if (said.question) {
      box.append(node("h3", "sp-turn-title", turn.target === c.you ? `${asker} спрашивает вас` : `${asker} → ${target}`));
      box.append(bubble(c, said.question.pinyin, said.question.zh, said.question.ru));
      if (said.answer) box.append(bubble(c, `${target} отвечает:`, `«${said.answer}»`));
      else if (turn.target === c.you) box.append(node("p", "spy-hint", "Ответьте вслух, потом нажмите «Ответили»"));
    } else {
      box.append(node("h3", "sp-turn-title", turn.target === c.you ? `${asker} спрашивает вас` : `${asker} → ${target}`));
      box.append(node("p", "spy-hint", turn.target === c.you ? "Отвечайте вслух. Не выдайте место шпиону" : "Слушайте ответ"));
    }
    return box;
  }

  function drawDiscussion(c, round) {
    const { node, button, local } = c;
    if (!round.you) return [node("p", "spy-lead", "Вы подсели между раундами — сыграете в следующем.")];
    const turn = round.turn;
    // Когда спрашиваете вы, место на экране нужно вопросам.
    const asking = Boolean(turn && turn.asker === c.you && !local.pick && !local.placesOpen);
    const items = [asking ? null : c.goal("🕵️ Один из вас не знает, где вы. Найдите его"), drawCard(c, round.you)].filter(Boolean);
    const armed = c.armedBanner("accuse:") || c.armedBanner("place:");
    if (local.pick === "accuse") {
      items.push(c.banner("Нажмите на шпиона за столом. Голосуют все: одно «нет» — и обвинение снято."));
    } else if (local.pick === "guess") {
      items.push(c.banner("Где все? Нажмите на место. Ошибётесь — проиграете."), drawPlaces(c, round));
    } else if (local.placesOpen) {
      items.push(drawPlaces(c, round));
    } else if (turn) {
      items.push(drawTurn(c, turn));
    }
    if (armed) items.push(armed);
    const actions = node("div", "spy-actions game-actionbar sp-actions");
    if (local.pick || local.placesOpen) {
      actions.append(button("btn btn-secondary", "Назад", () => { local.pick = null; local.placesOpen = false; c.disarm(); c.redraw(); }));
    } else {
      if (turn && (turn.asker === c.you || turn.target === c.you)) {
        actions.append(button("btn btn-primary sp-next", "Ответили →", () => c.act("next", { n: turn.n })));
      } else if (turn && c.room.is_host) {
        actions.append(button("btn btn-secondary sp-next", "Дальше →", () => c.act("next", { n: turn.n })));
      }
      actions.append(button("btn btn-secondary", "Места", () => { local.placesOpen = true; c.redraw(); }));
      if (round.can_accuse) actions.append(button("btn btn-secondary sp-accuse", "Обвинить", () => togglePick(c, "accuse")));
      if (round.you.spy) actions.append(button("btn btn-secondary", "Знаю место", () => togglePick(c, "guess")));
    }
    items.push(actions);
    return items;
  }

  function drawVote(c, round) {
    const { node, button } = c;
    const vote = round.vote;
    const items = [];
    items.push(c.banner(vote.target === c.you
      ? `${c.nameOf(vote.accuser)} обвиняет вас. Защищайтесь голосом.`
      : `${c.nameOf(vote.accuser)} обвиняет: ${c.nameOf(vote.target)}`));
    if (vote.can_vote && vote.your_vote == null) {
      const row = node("div", "spy-vote-buttons game-actionbar");
      row.append(
        button("btn btn-primary", "Да, это шпион", () => c.act("vote", { yes: true })),
        button("btn btn-secondary", "Нет", () => c.act("vote", { yes: false })),
      );
      items.push(row);
    } else if (vote.your_vote != null) {
      items.push(node("p", "spy-lead", `Ваш голос: ${vote.your_vote ? "да" : "нет"}.`));
    }
    // Лампы: сколько «да» из нужных. Кто именно как проголосовал, сервер не говорит.
    const lamps = node("div", "sp-lamps");
    lamps.setAttribute("role", "img");
    lamps.setAttribute("aria-label", `За: ${vote.yes} из ${vote.required}`);
    for (let i = 0; i < vote.required; i += 1) lamps.append(node("i", i < vote.yes ? "is-on" : null));
    items.push(lamps);
    const progress = node("p", "spy-progress", `Да: ${vote.yes} из ${vote.required} · `);
    const clock = node("span", null);
    clock.dataset.timer = "vote";
    clock.append(document.createTextNode(c.format(vote.seconds_left)));
    progress.append(clock);
    items.push(progress);
    return items;
  }

  function drawFinal(c, round) {
    const { node } = c;
    const final = round.final_vote;
    const items = [c.banner("Время вышло! Кто шпион? Решает большинство.")];
    const armed = c.armedBanner("final:");
    if (armed) items.push(armed);
    if (round.you && final.your_vote == null) items.push(node("p", "spy-lead", "Нажмите на игрока за столом."));
    else if (final.your_vote != null) items.push(node("p", "spy-lead", `Ваш голос: ${c.nameOf(final.your_vote)}.`));
    items.push(node("p", "spy-progress", `Проголосовали ${final.voted} из ${final.expected}`));
    return items;
  }

  function choosePlayer(c, round, id) {
    if (round.phase === "final_vote") {
      c.confirmTwice(`final:${id}`, `шпион — ${c.nameOf(id)}`,
        () => c.act("final-vote", { target_account_id: id }));
    } else {
      // «обвинение — Имя», а не «обвинить Имя»: склонять имена по падежам
      // код не умеет, и «обвинить Тимур» режет глаз.
      c.confirmTwice(`accuse:${id}`, `обвинение — ${c.nameOf(id)}`, () => {
        c.local.pick = null;
        c.act("accuse", { target_account_id: id });
      });
    }
  }

  /* Выбор игрока касанием за столом, подтверждение вторым касанием. */
  function selection(c, round) {
    const live = Boolean(round) && round.phase !== "reveal";
    const inRound = live ? new Set(round.participants) : new Set();
    const selecting = Boolean(live && round.you && (
      (round.phase === "discussion" && c.local.pick === "accuse") ||
      (round.phase === "final_vote" && round.final_vote.your_vote == null)));
    const prefix = round && round.phase === "final_vote" ? "final:" : "accuse:";
    return { live, inRound, selecting, prefix };
  }

  function drawStage(c, round) {
    const sel = selection(c, round);
    const armed = c.armed();
    return window.ZhidaoSpyStage.draw(c, round, {
      selectable: (id) => sel.selecting && id !== c.you && sel.inRound.has(id),
      armedId: armed && armed.startsWith(sel.prefix) ? Number(armed.slice(sel.prefix.length)) : null,
      onPick: (id) => choosePlayer(c, round, id),
    });
  }

  function drawPlayers(c, round) {
    const inRound = round && round.phase !== "reveal" ? new Set(round.participants) : null;
    return c.playersList({
      tags: (p) => (inRound && !inRound.has(p.account_id) ? ["ждёт следующего раунда"] : []),
    });
  }

  function drawPlaces(c, round) {
    const { node } = c;
    const wrap = node("div", "spy-actions");
    const grid = node("div", "spy-place-grid sp-places");
    const guessing = c.local.pick === "guess" && round.phase === "discussion" && round.you && round.you.spy;
    for (const place of c.game.locations) {
      const cell = node(guessing ? "button" : "div", "spy-place");
      if (guessing) {
        cell.type = "button";
        if (c.armed() === `place:${place.id}`) cell.classList.add("is-armed");
        cell.addEventListener("click", () =>
          c.confirmTwice(`place:${place.id}`, `место — ${place.zh}${place.ru ? ` (${place.ru})` : ""}`, () => {
            c.local.pick = null;
            c.act("guess", { location_id: place.id });
          }));
      }
      cell.append(node("b", null, place.zh));
      if (place.ru) cell.append(node("span", null, place.ru));
      grid.append(cell);
    }
    wrap.append(grid);
    return wrap;
  }

  function drawResult(c, round) {
    const { node } = c;
    const result = round.result;
    const card = node("div", `spy-reveal${result.winner === "spy" ? " is-spy" : ""}`);
    card.append(node("span", "spy-label", `Раунд ${round.number}`), node("h3", null, REASONS[result.reason] || "Раунд окончен"));
    card.append(node("p", "spy-lead", `Шпион: ${c.nameOf(result.spy)}`));
    card.append(node("b", "spy-zh", result.location.zh), node("span", "spy-pinyin", result.location.pinyin),
      node("span", "spy-ru", result.location.ru));
    if (result.guessed) {
      card.append(node("p", "spy-progress", `Шпион назвал: ${result.guessed.zh} · ${result.guessed.ru}`));
    }
    const entries = Object.entries(result.points || {});
    if (entries.length) {
      const list = node("ul", "spy-points");
      for (const [id, amount] of entries) list.append(node("li", null, `+${amount} ${c.nameOf(id)}`));
      card.append(list);
    } else {
      card.append(node("p", "spy-progress", "Очков в этом раунде никто не получил."));
    }
    return card;
  }

  function draw(c) {
    const round = c.game.round;
    const parts = [];
    if (round) parts.push(drawStage(c, round)); else window.ZhidaoSpyStage.drop();
    if (!round || round.phase === "reveal") {
      if (round && round.result) parts.push(drawResult(c, round));
      parts.push(drawLobby(c, round), drawPlayers(c, round));
    } else if (round.phase === "discussion") {
      parts.push(...drawDiscussion(c, round));
    } else if (round.phase === "vote") {
      parts.push(...drawVote(c, round));
    } else if (round.phase === "final_vote") {
      parts.push(...drawFinal(c, round));
    }
    return parts;
  }

  const finished = (game) => Boolean(game.round && game.round.result);

  /* Событие для звука и вибрации (game-shell.js): новый раунд, обвинение
     (если обвиняют тебя — тревога), финальное голосование. */
  function cue(prev, next, you) {
    const a = (prev && prev.round) || {};
    const b = (next && next.round) || {};
    if (!b.phase) return null;
    if (b.phase === a.phase && b.number === a.number) {
      // Очередь вопросов: сигнал тому, кому пора говорить.
      if (b.turn && a.turn && a.turn.n !== b.turn.n && (b.turn.asker === you || b.turn.target === you)) {
        return { name: "turn", title: b.turn.asker === you ? "Ваш вопрос" : "Вас спрашивают", sub: "" };
      }
      return null;
    }
    if (b.phase === "discussion" && a.number !== b.number) {
      return { name: "start", title: `Раунд ${b.number}`, sub: "Держите карточку, чтобы увидеть место" };
    }
    if (b.phase === "vote") {
      return b.vote && b.vote.target === you
        ? { name: "alert", title: "Вас обвиняют!", sub: "Защищайтесь голосом" }
        : { name: "turn", title: "Голосование", sub: "Шпион или нет?" };
    }
    if (b.phase === "final_vote") return { name: "turn", title: "Кто шпион?", sub: "Время вышло — голосует весь стол" };
    return null;
  }
  window.ZhidaoGames.register("spy", { phaseKey, phaseName, sync, draw, finished, cue, ownFinale: true, ownBotSay: true });
}());
