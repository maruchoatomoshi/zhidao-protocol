"use strict";

/* Сценарий тренировки «Контрабанда»: раунд 1 — вы купец (Лиса на таможне),
   раунд 2 — вы таможенник и решаете судьбу сумок Лисы, Дракона и Панды.
   Деньги и очки здесь учебные; правила досмотра и счёта повторяют smuggle.py
   без ролей и событий. Формы view — как в smuggle.py. */

(function () {
  const TU = window.ZhidaoTutorial;
  const { YOU, addPoints } = TU.helpers;
  const LISA = 2, DRAGON = 3, PANDA = 4;
  const ORDER = [YOU, LISA, DRAGON, PANDA];
  let catalog = null;

  const good = (code) => catalog.goods.find((g) => g.code === code);
  const card = (code) => { const g = good(code); return { code, zh: g.zh, pinyin: g.pinyin, ru: g.ru, legal: g.legal, value: g.value, penalty: g.penalty, weight: g.weight }; };
  const seen = (code) => { const g = good(code); return { zh: g.zh, pinyin: g.pinyin, ru: g.ru }; };
  const key = (id) => String(id);

  function pay(s, from, to, amount) {
    const paid = Math.max(0, Math.min(amount, s.money[from]));
    s.money[from] -= paid;
    s.money[to] += paid;
    return paid;
  }

  const toStall = (s, pid, code) => { s.stall[pid].push(code); };

  function decidePass(s, pid) {
    const bag = s.bags[pid];
    const paid = pay(s, pid, s.officer, bag.bribe);
    bag.cards.forEach((code) => toStall(s, pid, code));
    s.decisions[pid] = { kind: "pass", count: bag.cards.length, bribe: paid };
  }

  function decideJudge(s, pid, marks) {
    const bag = s.bags[pid];
    const mismatched = bag.cards.map((code, i) => (code !== bag.declared ? i : -1)).filter((i) => i >= 0);
    const d = { kind: "inspect", count: bag.cards.length, honest: !mismatched.length, confiscated: [], fine: 0, officer_paid: 0, slipped: 0 };
    if (!mismatched.length) {
      d.officer_paid = pay(s, s.officer, pid, bag.cards.reduce((sum, code) => sum + good(code).penalty, 0));
      bag.cards.forEach((code) => toStall(s, pid, code));
    } else {
      let fine = 0, falseMarks = 0;
      bag.cards.forEach((code, i) => {
        if (mismatched.includes(i) && marks.includes(i)) { d.confiscated.push(code); fine += good(code).penalty; }
        else {
          if (mismatched.includes(i)) d.slipped += 1;
          else if (marks.includes(i)) falseMarks += good(code).penalty;
          toStall(s, pid, code);
        }
      });
      d.fine = pay(s, pid, s.officer, fine);
      d.officer_paid = pay(s, s.officer, pid, falseMarks);
    }
    s.decisions[pid] = d;
    return d;
  }

  function fresh() {
    return {
      round: 0, rounds: 2, phase: "lobby", stage: "lobby", officer: LISA, hand: [], bags: {}, decisions: {}, opened: [],
      money: Object.fromEntries(ORDER.map((id) => [id, catalog.start_money])),
      stall: Object.fromEntries(ORDER.map((id) => [id, []])),
      last: null, result: null, lastMark: null,
    };
  }

  function startRound1(s) {
    Object.assign(s, fresh(), { round: 1, phase: "pack", stage: "M-pack" });
    s.hand = ["tea", "tea", "pearl", "coconut", "mango", "coconut"];
    s.bags = {
      [DRAGON]: { declared: "mango", cards: ["mango", "mango"], bribe: 1 },
      [PANDA]: { declared: "tea", cards: ["tea", "disc"], bribe: 0 },
    };
  }

  // Лиса: берёт взятку от 2 元 и пропускает, иначе вскрывает и метит по-честному.
  function lisaInspects(s) {
    s.phase = "inspect";
    for (const pid of [DRAGON, PANDA, YOU]) {
      const bag = s.bags[pid];
      const wrong = bag.cards.map((code, i) => (code !== bag.declared ? i : -1)).filter((i) => i >= 0);
      if (bag.bribe >= 2 || pid === DRAGON) decidePass(s, pid);
      else decideJudge(s, pid, wrong);
    }
    const d = s.decisions[YOU];
    s.stage = d.kind === "pass" ? "M-pass" : d.honest ? "M-honest" : "M-caught";
  }

  function startRound2(s) {
    s.last = {
      round: 1, officer: LISA, event: "calm",
      declared: Object.fromEntries(Object.entries(s.bags).map(([pid, b]) => [pid, { declared: b.declared, count: b.cards.length }])),
      decisions: s.decisions,
    };
    s.round = 2; s.officer = YOU; s.phase = "inspect"; s.stage = "O-open"; s.decisions = {}; s.opened = []; s.hand = [];
    s.bags = {
      [LISA]: { declared: "coconut", cards: ["coconut", "coconut"], bribe: 0 },
      [DRAGON]: { declared: "tea", cards: ["tea", "pearl", "tea"], bribe: 2 },
      [PANDA]: { declared: "mango", cards: ["mango", "phone"], bribe: 0 },
    };
  }

  function scores(s) {
    const bonus = catalog.bonuses;
    const legal = catalog.goods.filter((g) => g.legal).map((g) => g.code);
    const counts = Object.fromEntries(ORDER.map((id) => [id, Object.fromEntries(legal.map((c) => [c, s.stall[id].filter((x) => x === c).length]))]));
    const table = {};
    ORDER.forEach((id) => {
      const sets = Math.min(...legal.map((c) => counts[id][c]));
      table[id] = { money: s.money[id], goods: s.stall[id].reduce((sum, c) => sum + good(c).value, 0), king: 0, sets: sets * bonus.set,
        contraband: s.stall[id].filter((c) => !good(c).legal).length };
    });
    legal.forEach((c) => {
      const values = [...new Set(ORDER.map((id) => counts[id][c]).filter((n) => n > 0))].sort((a, b) => b - a);
      if (!values.length) return;
      const kings = ORDER.filter((id) => counts[id][c] === values[0]);
      kings.forEach((id) => { table[id].king += bonus.king; });
      if (kings.length === 1 && values.length > 1) ORDER.filter((id) => counts[id][c] === values[1]).forEach((id) => { table[id].king += bonus.queen; });
    });
    Object.values(table).forEach((row) => { row.total = row.money + row.goods + row.king + row.sets; });
    return table;
  }

  function finish(s) {
    const table = scores(s);
    const top = Math.max(...Object.values(table).map((r) => r.total));
    const winners = ORDER.filter((id) => table[id].total === top);
    s.phase = "over"; s.stage = "over";
    s.result = { reason: "done", winners, scores: table, prizes: {} };
    addPoints(Object.fromEntries(winners.map((id) => [id, 1])));
  }

  const scenario = {
    minPlayers: 3,
    settings: { mode: "translated" },
    playing: (s) => s.phase === "pack" || s.phase === "inspect",

    async init() {
      catalog = await fetch("./assets/games/smuggle.json", { cache: "force-cache" }).then((r) => r.json());
      return fresh();
    },

    act(s, action, body) {
      if (action === "start") {
        if (s.phase === "pack" || s.phase === "inspect") throw new Error("Партия уже идёт.");
        startRound1(s);
        return;
      }
      if (action === "pack") {
        if (s.phase !== "pack" || s.bags[YOU]) throw new Error("Сумка уже на таможне.");
        const cards = (body.cards || []).map(Number);
        if (!cards.length || cards.length > catalog.max_bag || new Set(cards).size !== cards.length) throw new Error("От 1 до 5 разных товаров.");
        if (!good(body.declared) || !good(body.declared).legal) throw new Error("Заявить можно только разрешённый товар.");
        const bribe = Number(body.bribe) || 0;
        if (bribe < 0 || bribe > s.money[YOU]) throw new Error("Столько юаней у вас нет.");
        s.bags[YOU] = { declared: body.declared, cards: cards.map((i) => s.hand[i]), bribe };
        s.hand = s.hand.filter((_, i) => !cards.includes(i));
        lisaInspects(s);
        return;
      }
      if (action === "unpack") throw new Error("В тренировке сумку не разбирают — просто соберите заново до отправки.");
      if (s.phase !== "inspect" || s.officer !== YOU) throw new Error("Сейчас таможенник — Лиса.");
      const pid = Number(body.merchant);
      if (!s.bags[pid] || s.decisions[pid]) throw new Error("По этой сумке уже решено.");
      if (action === "open") { s.opened.push(pid); s.stage = "O-marks"; return; }
      if (action === "pass") { decidePass(s, pid); }
      else if (action === "judge") {
        if (!s.opened.includes(pid)) throw new Error("Сначала вскройте сумку.");
        const d = decideJudge(s, pid, (body.marks || []).map(Number));
        s.lastMark = d.honest ? "honest" : d.confiscated.length && !d.slipped && !d.officer_paid ? "caught" : "mixed";
      } else throw new Error("В тренировке это действие недоступно.");
      s.opened = s.opened.filter((x) => x !== pid);
      const left = Object.keys(s.bags).filter((id) => !s.decisions[id]).length;
      s.stage = left ? (action === "pass" ? "O-pass" : `O-${s.lastMark}`) : "O-done";
    },

    coachAct(s, id) {
      if (id === "next" && s.round === 1 && s.phase === "inspect") startRound2(s);
      else if (id === "finish" && s.stage === "O-done") finish(s);
    },

    view(s) {
      const body = { phase: s.phase === "lobby" ? null : s.phase, game: 1, mode: "translated", round: s.round, rounds: s.rounds };
      if (!s.round) return body;
      Object.assign(body, { officer: s.officer, event: "calm", tare: 0, order: ORDER });
      body.table = {};
      ORDER.forEach((id) => {
        const legal = {};
        s.stall[id].filter((c) => good(c).legal).forEach((c) => { legal[c] = (legal[c] || 0) + 1; });
        body.table[id] = { money: s.money[id], legal, hidden: s.stall[id].filter((c) => !good(c).legal).length };
      });
      if (s.last) body.last_round = s.last;
      if (s.phase === "over") { body.result = s.result; return body; }
      body.bags = Object.fromEntries(Object.entries(s.bags).map(([pid, b]) => [pid, { declared: b.declared, count: b.cards.length }]));
      body.waiting = s.phase === "pack" ? [YOU].filter((id) => id !== s.officer && !s.bags[id]) : [];
      body.decisions = s.decisions;
      body.opened = s.opened;
      const you = { hand: s.hand.map(card), role: "", role_used: false, officer: s.officer === YOU };
      if (s.bags[YOU]) you.bag = { cards: s.bags[YOU].cards.map(card), declared: s.bags[YOU].declared, bribe: s.bags[YOU].bribe, hack: false, compartment: false };
      if (s.officer === YOU && s.phase === "inspect") {
        you.bribes = Object.fromEntries(Object.entries(s.bags).map(([pid, b]) => [pid, b.bribe]));
        you.manifest = Object.fromEntries(Object.entries(s.bags).map(([pid, b]) => [pid, {
          weight: b.cards.reduce((sum, c) => sum + good(c).weight, 0), expected: b.cards.length * good(b.declared).weight }]));
        you.inspecting = Object.fromEntries(s.opened.map((pid) => [pid, s.bags[pid].cards.map(seen)]));
        you.peek = {}; you.double = [];
      }
      body.you = you;
      return body;
    },

    coach(s) {
      const total = 6;
      const T = {
        lobby: [1, "Контрабанда — торг и блеф. Купцы тайно собирают сумки и вслух заявляют один разрешённый товар, таможенник пропускает за взятку или вскрывает. Сначала вы купец, потом таможенник. Нажмите «Начать партию»."],
        "M-pack": [2, "Вы купец, на таможне Лиса. Коснитесь кубиков, чтобы положить их в сумку, выберите, что заявляете вслух, и положите монеты во взятку. Попробуйте блеф: чай и жемчуг весят одинаково (по 1 кг) — весы не заметят подмену. Заявите чай. Лиса берёт взятку от 2 元 и пропускает сумку, а без взятки вскроет."],
        "M-pass": [3, "Лиса взяла взятку и пропустила сумку без досмотра: товар лёг на ваш прилавок, юани ушли таможне. Рискованно, но сработало. Нажмите «Дальше» — теперь вы таможенник."],
        "M-honest": [3, "Лиса вскрыла сумку, а там всё честно: за зря потревоженного купца таможня платит штраф. Честная сумка безопасна. Нажмите «Дальше» — теперь вы таможенник."],
        "M-caught": [3, "Лиса вскрыла сумку и нашла контрабанду: товар конфискован, вы заплатили штраф. Взятка от 2 元 могла бы её остановить. Нажмите «Дальше» — теперь вы таможенник."],
        "O-open": [4, "Вы таможенник: перед вами очередь сумок. У каждой — накладная: вес по заявлению и вес на весах. Если веса разошлись — подозрительно, но вес сошёлся ещё не значит, что сумка честная. Можно «Пропустить» (взятка ваша) или «Вскрыть»."],
        "O-marks": [5, "Сумка открыта. Отметьте карты, которые НЕ совпадают с заявленным, и вынесите решение. Не отметите контрабанду — она проскользнёт, отметите честный товар — таможня заплатит купцу штраф."],
        "O-pass": [5, "Сумка пропущена, взятка ваша. Решите остальные."],
        "O-honest": [5, "Честная сумка: купцу платит таможня. Решите остальные."],
        "O-caught": [5, "Поймали: контрабанда конфискована, штраф ваш. Решите остальные."],
        "O-mixed": [5, "Решение вынесено, но не идеально: что-то проскользнуло или вы отметили лишнее. Решите остальные."],
        "O-done": [6, "Все сумки решены. Нажмите «Итоги партии», чтобы посмотреть пьедестал."],
        over: [6, "Вот и вся партия: в настоящей игре раундов столько, сколько за столом игроков, а у каждого ещё есть тайная роль. Зовите друзей: «Создать комнату» на карточке игры."],
      };
      const [step, text] = T[s.stage];
      const talk = s.stage === "M-pack" ? [["Лиса", "Ну что у вас там? Показывайте"]] : s.stage === "O-open" ? [["Дракон", "У меня чай. Только чай, честное слово"]] : [];
      const buttons = (s.stage.startsWith("M-") && s.stage !== "M-pack") ? [{ label: "Дальше: вы таможенник", id: "next" }]
        : s.stage === "O-done" ? [{ label: "Итоги партии", id: "finish" }] : [];
      const primary = () => [...document.querySelectorAll("#gameRoomBody .btn-primary")].find((b) => b.offsetParent)?.textContent || "";
      const pack = () => (/Выберите товары/.test(primary()) ? ".smuggle-card.is-legal" : /×\s*…/.test(primary()) ? ".sm-chip" : ".btn-primary");
      const target = {
        lobby: { text: "Начать партию" },
        "M-pack": pack,
        "O-open": [".sm-queue button, .sm-belt button", "#gameRoomBody .btn-primary"],
      }[s.stage] || null;
      return { step, total, text, talk, buttons, target, stage: s.stage, done: s.stage === "over" };
    },
  };

  TU.register("smuggle", scenario);
})();
