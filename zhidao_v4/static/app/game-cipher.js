"use strict";

/* Шифровальщики — экран партии (V4_GAMES.md §4.10). Каркас комнаты, опрос и
   подтверждения — в games.js.

   Подсказка звучит голосом за столом, а в приложение капитан вводит только
   число. Поля для текста здесь нет намеренно: всё, что видят другие дети,
   собирается из готовых кусков, и модерировать нечего.

   Цвет закрытой карточки приходит с сервера только капитану. Рисуем мы то,
   что пришло; если цвета нет в ответе, его нет и на экране. */

(function () {
  const TEAMS = ["blue", "red"];
  const TEAM = { blue: "Синие", red: "Красные" };
  const TEAM_TO = { blue: "К синим", red: "К красным" };
  const TEAM_ZH = { blue: "蓝队", red: "红队" };
  const KEY_NAMES = { blue: "синяя", red: "красная", neutral: "пустая", virus: "вирус" };
  const MODE_NAMES = { translated: "С переводом", pinyin: "С пиньинем", hanzi: "Иероглифы" };
  const PHASES = { lobby: "ЛОББИ", clue: "ПОДСКАЗКА", guess: "ОТГАДЫВАНИЕ", over: "ИТОГ" };

  const inGame = (game) => game.phase === "clue" || game.phase === "guess";

  function phaseKey(game) {
    return `${game.round || 0}:${game.phase || "lobby"}:${game.turn ? game.turn.team : ""}`;
  }

  function phaseName(game) {
    return PHASES[game.phase || "lobby"];
  }

  function teamOf(game, id) {
    return TEAMS.find((team) => game.teams[team].members.includes(id)) || null;
  }

  function drawTeams(c) {
    const { node, button, game } = c;
    const grid = node("div", "cipher-teams");
    for (const team of TEAMS) {
      const info = game.teams[team];
      const box = node("div", `cipher-team is-${team}`);
      const head = node("div", "cipher-team-head");
      head.append(node("b", null, TEAM[team]), node("span", null, TEAM_ZH[team]));
      box.append(head);
      const list = node("ul", "cipher-team-list");
      if (!info.members.length) list.append(node("li", "is-empty", "пока никого"));
      for (const id of info.members) {
        const item = node("li", null, c.nameOf(id));
        if (id === info.captain) item.append(node("small", null, "капитан"));
        list.append(item);
      }
      box.append(list);
      if (game.you.team !== team) {
        box.append(button("btn btn-secondary", TEAM_TO[team], () => c.act("team", { team })));
      } else if (!game.you.captain) {
        box.append(button("btn btn-secondary", "Стать капитаном", () => c.act("captain")));
      }
      grid.append(box);
    }
    return grid;
  }

  function drawLobby(c) {
    const { node, button, room, game } = c;
    const wrap = node("div", "spy-actions");
    wrap.append(c.codePlate());
    if (room.is_host) {
      wrap.append(node("span", "spy-label", "Что видят отгадчики"));
      wrap.append(c.segmented(Object.entries(MODE_NAMES), room.settings.mode, (mode) => c.settings({ mode })));
    } else {
      wrap.append(node("p", "spy-lead", `Режим: ${MODE_NAMES[room.settings.mode].toLowerCase()}. Партию запускает ведущий.`));
    }
    wrap.append(node("p", "spy-hint", "Капитан всегда видит слово целиком: подсказку он даёт по-русски. Режим меняет только то, что видят отгадчики."));
    wrap.append(drawTeams(c));
    if (game.unassigned.length) {
      wrap.append(node("p", "spy-hint", `Без команды: ${game.unassigned.map((id) => c.nameOf(id)).join(", ")}. При старте рассадим поровну.`));
    }
    const count = c.view.players.length;
    if (room.is_host) {
      const row = node("div", "spy-vote-buttons game-actionbar");
      row.append(button("btn btn-secondary", "Перемешать", () => c.act("shuffle")));
      const start = button("btn btn-primary", game.phase === "over" ? "Новая партия" : "Начать партию", () => c.act("start"));
      start.disabled = count < room.min_players;
      row.append(start);
      wrap.append(row);
    }
    if (count < room.min_players) {
      wrap.append(node("p", "spy-progress", `За столом ${count}, нужно минимум ${room.min_players}`));
    }
    return wrap;
  }

  /* Сцена партии живёт между опросами. Игровой стол — один набор узлов:
     карточки, счёт, лента подсказки создаются при первой отрисовке раунда
     и дальше только меняют классы, поэтому переворот карточки и вспышка
     счёта доигрываются, а не обрываются перерисовкой (games.js держит
     узлы на месте). Новый раунд — новая сцена. */
  let stage = null;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  };
  const full = () => document.documentElement.dataset.motion === "full"
    && !matchMedia("(prefers-reduced-motion: reduce)").matches;

  function buildStage(c) {
    const game = c.game;
    const st = { id: `${c.room.code}:${game.round}`, c, game, cards: [], seen: new Set(), flip: new Set(), live: false };
    st.root = el("section", "cs-stage");
    st.root.setAttribute("aria-label", "Партия Шифровальщиков");
    st.scores = el("div", "cs-scores");
    st.panels = {};
    for (const team of TEAMS) {
      const panel = el("div", `cs-panel is-${team}`);
      panel.append(el("span", "cs-panel-name", TEAM[team]), el("b", "cs-panel-num", "0"), el("span", "cs-panel-zh", TEAM_ZH[team]));
      st.panels[team] = panel;
      st.scores.append(panel);
    }
    st.poster = el("div", "cs-poster");
    st.armed = el("div", "cs-armed");
    st.board = el("div", "cs-board");
    st.board.setAttribute("role", "group");
    st.board.setAttribute("aria-label", "Поле слов");
    game.board.forEach((card) => {
      const btn = el("button", "cs-card");
      btn.type = "button";
      const inner = el("span", "cs-in");
      const front = el("span", "cs-face cs-front");
      const back = el("span", "cs-face cs-back");
      for (const face of [front, back]) {
        face.append(el("b", null, card.word.zh));
        if (card.word.pinyin) face.append(el("small", null, card.word.pinyin));
        if (card.word.ru) face.append(el("small", "cs-ru", card.word.ru));
      }
      inner.append(front, back);
      btn.append(inner);
      btn.addEventListener("click", () => {
        const now = st.game.board[card.index];
        if (!st.canOpen || now.revealed) return;
        st.c.confirmTwice(`card:${card.index}`, `открыть ${now.word.zh}`, () => st.c.act("guess", { index: card.index }));
      });
      st.cards.push(btn);
      st.board.append(btn);
    });
    st.last = el("p", "cs-last");
    st.root.append(st.scores, st.poster, st.armed, st.board, st.last);
    // Раунд, начатый до загрузки страницы, показываем уже открытым, без переворотов.
    game.board.forEach((card) => { if (card.revealed) st.seen.add(card.index); });
    return st;
  }

  function popNumber(num) {
    if (!full()) return;
    num.classList.remove("pop-a", "pop-b");
    void num.offsetWidth;
    num.classList.add(num.dataset.parity === "a" ? "pop-b" : "pop-a");
    num.dataset.parity = num.dataset.parity === "a" ? "b" : "a";
  }

  function fx(st, card) {
    // Что произошло при открытии: своя — искра, чужая/пустая — встряска, вирус — удар по всему столу.
    const mine = st.game.turn && card.key === st.game.turn.team;
    const btn = st.cards[card.index];
    const kind = card.key === "virus" ? "virus" : mine ? "hit" : "miss";
    btn.classList.add(`fx-${kind}`);
    if (kind === "virus") st.board.classList.add("is-virus");
    setTimeout(() => { btn.classList.remove(`fx-${kind}`); st.board.classList.remove("is-virus"); }, 1100);
  }

  function updateStage(c) {
    const game = c.game;
    if (!stage || stage.id !== `${c.room.code}:${game.round}`) stage = buildStage(c);
    const st = stage;
    st.c = c;
    const prev = st.game;
    st.game = game;
    const turn = game.turn;
    const guessing = game.phase === "guess" && game.you.team === turn.team && !game.you.captain;
    st.canOpen = guessing;
    st.root.dataset.phase = game.phase;
    if (turn) st.root.dataset.turn = turn.team;
    else delete st.root.dataset.turn;
    for (const team of TEAMS) {
      const panel = st.panels[team];
      const num = panel.querySelector(".cs-panel-num");
      const value = String(game.remaining[team]);
      if (num.textContent !== value) {
        const had = num.textContent !== "0" || st.live;
        num.textContent = value;
        if (st.live || had) popNumber(num);
      }
      const active = Boolean(turn) && turn.team === team && game.phase !== "over";
      panel.classList.toggle("is-turn", active);
      panel.setAttribute("aria-label", `${TEAM[team]}: осталось слов ${game.remaining[team]}${active ? ", сейчас их ход" : ""}`);
    }
    game.board.forEach((card) => {
      const btn = st.cards[card.index];
      const wasOpen = btn.classList.contains("is-flipped");
      btn.classList.toggle("is-flipped", card.revealed);
      if (card.revealed && !wasOpen && !st.seen.has(card.index)) {
        st.seen.add(card.index);
        if (full()) fx(st, card);
      }
      for (const key of ["blue", "red", "neutral", "virus"]) btn.classList.toggle(`is-${key}`, card.key === key);
      btn.classList.toggle("is-hint", Boolean(card.key) && !card.revealed);
      const openable = st.canOpen && !card.revealed;
      btn.classList.toggle("is-openable", openable);
      btn.setAttribute("aria-disabled", String(!openable));
      btn.tabIndex = openable ? 0 : -1;
      btn.classList.toggle("is-armed", openable && c.armed() === `card:${card.index}`);
      btn.setAttribute("aria-label", [card.word.zh, card.word.pinyin, card.word.ru,
        card.key ? KEY_NAMES[card.key] : null, card.revealed ? "открыта" : null].filter(Boolean).join(", "));
    });
    st.live = true;
    const banner = c.armedBanner("card:");
    st.armed.replaceChildren(...(banner ? [banner] : []));
    if (game.last) {
      st.last.hidden = false;
      st.last.textContent = `Последней открыта: ${game.board[game.last.index].word.zh} — ${KEY_NAMES[game.last.key]}`;
    } else {
      st.last.hidden = true;
    }
    if (game.phase === "over" && prev.phase !== "over" && !document.hidden) splash(c);
    return st;
  }

  function drawPoster(c, st) {
    const { node, button, game, local } = c;
    const turn = game.turn;
    const mine = game.you.team === turn.team;
    const out = [];
    st.poster.className = `cs-poster is-${turn.team}`;
    const lead = el("p", "cs-poster-line");
    if (game.phase === "clue") {
      if (mine && game.you.captain) {
        lead.textContent = "Ваш ход, капитан. Скажите команде вслух одно слово и число, потом отметьте это число здесь.";
        const grid = el("div", "cs-count");
        for (let n = 1; n <= 9; n += 1) {
          const b = button("cs-count-btn", String(n), () => { local.count = n; c.redraw(); });
          b.setAttribute("aria-pressed", String(local.count === n));
          grid.append(b);
        }
        st.poster.replaceChildren(lead, grid);
        const send = button("btn btn-primary", local.count ? `Подсказка на ${local.count}` : "Выберите число",
          () => c.act("clue", { count: local.count }));
        send.disabled = !local.count;
        out.push(c.bar(send));
      } else {
        lead.textContent = `Ход: ${TEAM[turn.team]}. Капитан придумывает подсказку.`;
        const kids = [lead];
        if (mine) kids.push(el("p", "cs-poster-sub", "Слушайте капитана: он скажет вслух одно слово и число. Слово связывает ваши карточки, число — сколько их"));
        st.poster.replaceChildren(...kids);
      }
    } else {
      const head = el("div", "cs-clue");
      head.append(el("span", "cs-clue-label", `Ход: ${TEAM[turn.team]}`), el("b", "cs-clue-num", String(turn.clue)),
        el("span", "cs-clue-left", `попыток осталось ${turn.guesses_left}`));
      const kids = [head];
      const n = turn.clue;
      if (mine && !game.you.captain) {
        kids.push(el("p", "cs-poster-sub",
          `Найдите ${n} карточ${n === 1 ? "ку" : n < 5 ? "ки" : "ек"} к слову капитана. Своя — открывайте дальше, чужая или нейтральная — ход переходит, вирус — поражение. Коснитесь карточки дважды, чтобы открыть её.`));
        if (turn.guesses_made >= 1) out.push(c.bar(button("btn btn-secondary", "Закончить ход", () => c.act("end-turn"))));
      } else if (mine) {
        kids.push(el("p", "cs-poster-sub", "Капитан молчит, пока команда отгадывает."));
      }
      st.poster.replaceChildren(...kids);
    }
    return out;
  }

  function drawResultPoster(c, st) {
    const { game } = c;
    const result = game.result;
    st.poster.className = `cs-poster is-result${result.winner ? ` is-${result.winner}` : ""}`;
    let title = "В команде осталось меньше двух человек — партия не засчитана";
    if (result.reason === "virus") title = `Открыт вирус. Победа: ${TEAM[result.winner].toLowerCase()}`;
    if (result.reason === "all_found") title = `${TEAM[result.winner]} нашли все свои слова`;
    const kids = [el("span", "cs-clue-label", `Партия ${game.round}`), el("h3", "cs-result-title", title)];
    const entries = Object.entries(result.points || {});
    if (entries.length) {
      const list = el("ul", "cs-points");
      for (const [id, amount] of entries) list.append(el("li", null, `+${amount} ${c.nameOf(id)}`));
      kids.push(list);
    } else {
      kids.push(el("p", "cs-poster-sub", "Очков никто не получил."));
    }
    kids.push(el("p", "cs-poster-sub", "Раскладка открыта ниже: посмотрите, какие слова были чьими."));
    st.poster.replaceChildren(...kids);
  }

  /* Финал партии — свой, поверх окна: плашка с именем победителя, у
     вируса — красная вспышка. Лежит в body, потому что у тела игры при
     смене фазы работает собственный сдвиг, а он сломал бы fixed-слой. */
  function splash(c) {
    const game = c.game;
    const result = game.result;
    if (!result || !full()) return;
    document.querySelectorAll(".cs-splash").forEach((n) => n.remove());
    const virus = result.reason === "virus";
    const winner = result.winner;
    const mine = winner && game.you.team === winner;
    const box = el("div", `cs-splash${winner ? ` is-${winner}` : ""}${virus ? " is-virus" : ""}`);
    box.setAttribute("role", "status");
    const card = el("div", "cs-splash-card");
    card.append(el("b", "cs-splash-title", virus ? "ВИРУС!" : winner ? (mine ? "Победа!" : `Победили ${TEAM[winner].toLowerCase()}`) : "Партия окончена"));
    card.append(el("span", "cs-splash-sub", winner ? `${TEAM[winner]} · ${TEAM_ZH[winner]}` : "Очки не начислены"));
    box.append(card);
    if (winner) {
      for (let i = 0; i < 28; i += 1) {
        const bit = el("i", "cs-bit");
        bit.style.setProperty("--x", `${Math.round((Math.random() - 0.5) * 340)}px`);
        bit.style.setProperty("--y", `${Math.round(-120 - Math.random() * 260)}px`);
        bit.style.setProperty("--r", `${Math.round((Math.random() - 0.5) * 720)}deg`);
        bit.style.setProperty("--d", `${Math.round(Math.random() * 260)}ms`);
        bit.dataset.t = String(i % 3);
        box.append(bit);
      }
    }
    const close = () => box.remove();
    document.body.append(box);
    setTimeout(close, 2800);
  }

  function draw(c) {
    const game = c.game;
    if (!game.board) {
      stage = null;
      return [drawLobby(c), c.playersList({ tags: tagsFor(game) })];
    }
    const st = updateStage(c);
    const parts = [st.root];
    if (inGame(game)) {
      for (const bar of drawPoster(c, st)) parts.push(bar);
    } else {
      if (game.result) drawResultPoster(c, st);
      else st.poster.replaceChildren();
      parts.push(drawLobby(c));
    }
    parts.push(c.playersList({ tags: tagsFor(game) }));
    return parts;
  }

  const tagsFor = (game) => (p) => {
    const team = teamOf(game, p.account_id);
    if (!team) return [];
    return [game.teams[team].captain === p.account_id ? `${TEAM[team]}, капитан` : TEAM[team]];
  };

  const finished = (game) => Boolean(game.result);

  /* Звук и вибрация: партия началась; ход перешёл к твоей команде и
     действовать тебе — капитану подсказывать, отгадчикам открывать. */
  function cue(prev, next) {
    if (!inGame(next)) return null;
    if (!inGame(prev)) return { name: "start", title: "Партия!", sub: `Первыми ходят ${TEAM[(next.turn || {}).team] || ""}`.trim() };
    const a = prev.turn || {};
    const b = next.turn || {};
    if (a.team === b.team && prev.phase === next.phase) return null;
    const you = next.you || {};
    if (you.team !== b.team) return null;
    if (next.phase === "clue" && you.captain) return { name: "turn", title: "Ваш ход, капитан", sub: "Одно слово и число — вслух" };
    if (next.phase === "guess" && !you.captain) return { name: "turn", title: "Отгадывайте!", sub: `Подсказка на ${b.clue}` };
    return null;
  }
  window.ZhidaoGames.register("cipher", { phaseKey, phaseName, draw, finished, cue, ownFinale: true });
}());
