"use strict";

/* Сценарий тренировки «Контрабанда»: раунд 1 — вы купец (Лиса на таможне),
   раунд 2 — вы таможенник и решаете судьбу сумок Лисы, Дракона и Панды.
   Деньги и очки здесь учебные; правила досмотра и счёта повторяют smuggle.py.
   Формы view — как в smuggle.py. */

(function () {
  const TU = window.ZhidaoTutorial;
  const { YOU, addPoints } = TU.helpers;
  const LISA = 2, DRAGON = 3, PANDA = 4;
  const ORDER = [YOU, LISA, DRAGON, PANDA];
  let catalog = null;

  const good = (code) => catalog.goods.find((g) => g.code === code);
  const card = (code) => { const g = good(code); return { code, zh: g.zh, pinyin: g.pinyin, ru: g.ru, legal: g.legal, value: g.value, penalty: g.penalty, weight: g.weight }; };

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

  // Открытая сумка: всё не заявленное конфискуется само, как на сервере.
  function decideOpen(s, pid) {
    const bag = s.bags[pid];
    const wrong = bag.cards.filter((code) => code !== bag.declared);
    const fines = (codes) => codes.reduce((sum, code) => sum + good(code).penalty, 0);
    const d = { kind: "inspect", count: bag.cards.length, honest: !wrong.length, confiscated: wrong, fine: 0, officer_paid: 0 };
    if (wrong.length) d.fine = pay(s, pid, s.officer, fines(wrong));
    else d.officer_paid = pay(s, s.officer, pid, fines(bag.cards));
    bag.cards.filter((code) => code === bag.declared).forEach((code) => toStall(s, pid, code));
    s.decisions[pid] = d;
    return d;
  }

  function fresh() {
    return {
      round: 0, rounds: 2, phase: "lobby", stage: "lobby", officer: LISA, hand: [], bags: {}, decisions: {},
      money: Object.fromEntries(ORDER.map((id) => [id, catalog.start_money])),
      stall: Object.fromEntries(ORDER.map((id) => [id, []])),
      last: null, result: null,
    };
  }

  function startRound1(s) {
    Object.assign(s, fresh(), { round: 1, phase: "pack", stage: "M-pack" });
    s.hand = ["tea", "tea", "pearl", "coconut", "mango", "coconut"];
    s.bags = {
      [DRAGON]: { declared: "mango", cards: ["mango", "mango"], bribe: 2 },
      [PANDA]: { declared: "tea", cards: ["tea", "disc"], bribe: 0 },
    };
  }

  // Лиса: берёт взятку от 2 юаней и пропускает, иначе открывает.
  function lisaInspects(s) {
    s.phase = "inspect";
    for (const pid of [DRAGON, PANDA, YOU]) {
      if (s.bags[pid].bribe >= 2) decidePass(s, pid);
      else decideOpen(s, pid);
    }
    const d = s.decisions[YOU];
    s.stage = d.kind === "pass" ? "M-pass" : d.honest ? "M-honest" : "M-caught";
  }

  function startRound2(s) {
    s.last = {
      round: 1, officer: LISA,
      declared: Object.fromEntries(Object.entries(s.bags).map(([pid, b]) => [pid, { declared: b.declared, count: b.cards.length }])),
      decisions: s.decisions,
    };
    s.round = 2; s.officer = YOU; s.phase = "inspect"; s.stage = "O-open"; s.decisions = {}; s.hand = [];
    s.bags = {
      [LISA]: { declared: "coconut", cards: ["coconut", "coconut"], bribe: 0 },
      [DRAGON]: { declared: "tea", cards: ["tea", "pearl", "tea"], bribe: 2 },
      [PANDA]: { declared: "mango", cards: ["mango", "phone"], bribe: 0 },
    };
  }

  const worth = (s, id) => s.stall[id].reduce((sum, code) => sum + good(code).value, 0);

  function scores(s) {
    return Object.fromEntries(ORDER.map((id) => [id, { money: s.money[id], goods: worth(s, id), total: s.money[id] + worth(s, id),
      contraband: s.stall[id].filter((code) => !good(code).legal).length }]));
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
    settings: {},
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
      if (action === "unpack") throw new Error("В тренировке сумку не разбирают.");
      if (s.phase !== "inspect" || s.officer !== YOU) throw new Error("Сейчас таможенник — Лиса.");
      const pid = Number(body.merchant);
      if (!s.bags[pid] || s.decisions[pid]) throw new Error("По этой сумке уже решено.");
      let outcome = "O-pass";
      if (action === "pass") decidePass(s, pid);
      else if (action === "open") outcome = decideOpen(s, pid).honest ? "O-honest" : "O-caught";
      else throw new Error("В тренировке это действие недоступно.");
      s.stage = Object.keys(s.bags).some((id) => !s.decisions[id]) ? outcome : "O-done";
    },

    coachAct(s, id) {
      if (id === "next" && s.round === 1 && s.phase === "inspect") startRound2(s);
      else if (id === "finish" && s.stage === "O-done") finish(s);
    },

    view(s) {
      const body = { phase: s.phase === "lobby" ? null : s.phase, game: 1, round: s.round, rounds: s.rounds };
      if (!s.round) return body;
      Object.assign(body, { officer: s.officer, order: ORDER, worth: worth(s, YOU) });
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
      const you = { hand: s.hand.map(card), officer: s.officer === YOU };
      if (s.bags[YOU]) you.bag = { cards: s.bags[YOU].cards.map(card), declared: s.bags[YOU].declared, bribe: s.bags[YOU].bribe };
      if (s.officer === YOU && s.phase === "inspect") {
        you.bribes = Object.fromEntries(Object.entries(s.bags).map(([pid, b]) => [pid, b.bribe]));
        you.manifest = Object.fromEntries(Object.entries(s.bags).map(([pid, b]) => [pid, {
          weight: b.cards.reduce((sum, c) => sum + good(c).weight, 0), expected: b.cards.length * good(b.declared).weight }]));
      }
      body.you = you;
      return body;
    },

    coach(s) {
      const total = 5;
      const T = {
        lobby: [1, "Контрабанда — это блеф. Победит тот, у кого в конце больше денег 💰 и товаров 📦. Нажмите «Начать партию»."],
        "M-pack": [2, "Вы купец. Соберите сумку и скажите таможне, что там. Жемчуг весит как чай — можно обмануть. Взятка 2 💰 убедит Лису."],
        "M-pass": [3, "Лиса взяла взятку и не открыла сумку: всё ваше! Теперь таможенником будете вы."],
        "M-honest": [3, "Лиса открыла, а всё честно: она же и платит вам. Теперь таможенником будете вы."],
        "M-caught": [3, "Поймали: лишнее отобрали, вы заплатили штраф. Теперь таможенником будете вы."],
        "O-open": [4, "Вы таможенник. Поверить — «Пропустить», не верите — «Открыть сумку». Смотрите на вес: не сошёлся — точно врёт. Сошёлся — ещё не значит, что честно."],
        "O-pass": [4, "Пропустили. Следующая сумка."],
        "O-honest": [4, "Всё было честно — платите вы. Следующая сумка."],
        "O-caught": [4, "Поймали! Штраф ваш. Следующая сумка."],
        "O-done": [5, "Все сумки решены. Посмотрите итоги."],
        over: [5, "Вот и вся партия. В настоящей игре таможенником побывает каждый. Зовите друзей!"],
      };
      const [step, text] = T[s.stage];
      const talk = s.stage === "O-open" ? [["Лиса", "У меня кокосы. Честное слово!"]] : [];
      const buttons = (s.stage.startsWith("M-") && s.stage !== "M-pack") ? [{ label: "Дальше: вы таможенник", id: "next" }]
        : s.stage === "O-done" ? [{ label: "Итоги партии", id: "finish" }] : [];
      // Пузырь встаёт над полкой или над заявлением и не закрывает то, что ниже нажимать.
      const pack = () => (document.querySelector("#gameRoomBody .sm-chips") ? ".sm-chips" : ".sm-shelf");
      const target = { lobby: { text: "Начать партию" }, "M-pack": pack, "O-open": ".sm-decide" }[s.stage] || null;
      return { step, total, text, talk, buttons, target, prefer: s.stage === "M-pack" ? "above" : "", stage: s.stage, done: s.stage === "over" };
    },
  };

  TU.register("smuggle", scenario);
})();
