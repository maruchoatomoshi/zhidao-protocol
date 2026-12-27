"use strict";

/* Сценарий тренировки «Шпион Протокола»: раунд за агента (обвинение, голос «нет»,
   поимка шпиона), затем раунд за шпиона (угадать место по болтовне ботов).
   Формы view и очки повторяют spy.py. */

(function () {
  const TU = window.ZhidaoTutorial;
  const { YOU, addPoints, poke } = TU.helpers;
  let places = [];
  let questions = [];
  // Двенадцать мест учебного раунда: среди них оба загаданных.
  const SHORTLIST = 12;
  // Кто кого спрашивает в начале раунда и что говорят боты.
  const OPENING = {
    agent: { asker: YOU, target: 4, say: ["Только чемодан, зато огромный.", "Да, всё время что-то объявляют.", "Народу полно, и все спешат."] },
    spy: { asker: 3, target: 4, answer: "Да, и песок в кроссовках." },
  };

  const place = (id, full) => {
    const p = places.find((x) => x.id === id);
    return full ? { id: p.id, zh: p.zh, pinyin: p.pinyin, ru: p.ru } : { id: p.id, zh: p.zh, pinyin: p.pinyin, ru: p.ru };
  };
  const shortlist = () => {
    const need = ["airport", "beach"];
    const rest = places.filter((p) => !need.includes(p.id)).slice(0, SHORTLIST - need.length).map((p) => p.id);
    return places.filter((p) => need.includes(p.id) || rest.includes(p.id));
  };
  // Роли за столом на раскрытии: у агентов — по порядку из spy.json.
  const roleMap = (s) => {
    const roles = places.find((x) => x.id === s.location).roles;
    const out = {};
    [YOU, 2, 3, 4].filter((id) => id !== s.spy).forEach((id, i) => { out[id] = roles[i + 1]; });
    return out;
  };
  const left = (until) => Math.max(0, Math.round((until - Date.now()) / 1000));

  function newRound(s, mode) {
    s.round += 1;
    s.mode = mode;                       // "agent" | "spy"
    s.phase = "discussion";
    s.spy = mode === "agent" ? 2 : YOU;
    s.location = mode === "agent" ? "airport" : "beach";
    s.endsAt = Date.now() + 8 * 60000;
    s.accusers = [];
    s.vote = null;
    s.result = null;
    s.guessed = null;
    s.stage = mode === "agent" ? "card" : "spy";
    s.remaining = 0;
    s.turn = { n: 1, asker: OPENING[mode].asker, target: OPENING[mode].target };
  }

  function finish(s, winner, reason, points) {
    s.phase = "reveal";
    s.vote = null;
    s.result = { winner, reason, points };
    addPoints(points);
  }

  const scenario = {
    minPlayers: 4,
    settings: { mode: "translated", minutes: 8 },
    playing: (s) => s.phase !== "lobby" && s.phase !== "reveal",

    async init() {
      const data = await fetch("./assets/games/spy.json", { cache: "force-cache" }).then((r) => r.json());
      places = data.locations;
      questions = data.questions;
      return { round: 0, phase: "lobby", stage: "lobby", done: false, lesson: "agent" };
    },

    act(s, action, body) {
      if (action === "start") {
        newRound(s, s.lesson);
        return;
      }
      if (action === "next") {
        // Свой вопрос задан и отвечен — Дракон обвиняет Панду: учит голосовать «нет».
        if (s.stage === "ask") {
          s.phase = "vote";
          s.remaining = Math.max(0, (s.endsAt - Date.now()) / 1000);
          s.vote = { accuser: 3, target: 4 };
          s.stage = "vote";
          return;
        }
        const asker = s.turn.target;
        const target = [2, 3, 4, YOU].find((id) => id !== asker && id !== s.turn.asker);
        s.turn = { n: s.turn.n + 1, asker, target };
        return;
      }
      if (action === "accuse") {
        if (s.phase !== "discussion") throw new Error("Обвинить можно только во время обсуждения.");
        s.accusers.push(YOU);
        if (s.spy === 2 && Number(body.target_account_id) === 2) {
          // Все боты голосуют «да» сразу: единогласно — осуждён.
          finish(s, "agents", "accused", { [YOU]: 2, 3: 1, 4: 1 });
          s.stage = "agent-done";
          s.lesson = "spy";
          return;
        }
        throw new Error("В тренировке здесь обвиняем Лису: она отвечала невпопад.");
      }
      if (action === "vote") {
        if (s.phase !== "vote") throw new Error("Сейчас нет голосования.");
        if (!body.yes) {
          s.phase = "discussion";
          s.vote = null;
          s.endsAt = Date.now() + s.remaining * 1000;
          s.stage = "accuse";
        } else {
          finish(s, "spy", "framed", { 2: 4 });
          s.stage = "framed";
        }
        return;
      }
      if (action === "guess") {
        if (s.phase !== "discussion" || s.spy !== YOU) throw new Error("Назвать место может только шпион.");
        s.guessed = body.location_id;
        if (body.location_id === s.location) {
          finish(s, "spy", "guessed", { [YOU]: 4 });
          s.stage = "done";
          s.done = true;
        } else {
          finish(s, "agents", "wrong_guess", { 2: 1, 3: 1, 4: 1 });
          s.stage = "wrong";
        }
        return;
      }
      throw new Error("В тренировке это действие недоступно.");
    },

    view(s, T) {
      const listing = shortlist().map((p) => place(p.id));
      if (s.phase === "lobby") return { locations: listing, round: null };
      const body = { number: s.round, phase: s.phase, participants: [YOU, 2, 3, 4], you: null };
      if (s.spy === YOU) body.you = { spy: true };
      else {
        const p = places.find((x) => x.id === s.location);
        body.you = { spy: false, location: place(s.location), role: p.roles[0] };
      }
      body.can_accuse = s.phase === "discussion" && !s.accusers.includes(YOU);
      let said = null;
      if (s.phase === "discussion") {
        body.seconds_left = left(s.endsAt);
        const first = (s.turn.n - 1) * 3 % questions.length;
        const asked = [0, 1, 2].map((i) => questions[(first + i) % questions.length]);
        body.turn = { n: s.turn.n, asker: s.turn.asker, target: s.turn.target, questions: asked };
        const opening = OPENING[s.mode];
        if (s.turn.asker === YOU) {
          said = { answers: s.turn.n === 1 && opening.say ? opening.say : asked.map((q) => q.answers[0]) };
        } else {
          said = { question: asked[0] };
          if (s.turn.target !== YOU) said.answer = s.turn.n === 1 && opening.answer ? opening.answer : asked[0].answers[1];
        }
      }
      if (s.phase === "vote") {
        body.seconds_left = Math.round(s.remaining);
        body.vote = { accuser: s.vote.accuser, target: s.vote.target, yes: 1, required: 3, your_vote: null, can_vote: true, seconds_left: 60 };
      }
      if (s.phase === "reveal") {
        body.result = {
          winner: s.result.winner, reason: s.result.reason, points: s.result.points, spy: s.spy,
          location: place(s.location, true), guessed: s.guessed ? place(s.guessed, true) : null,
          roles: roleMap(s),
        };
      }
      return said ? { locations: listing, round: body, bot_say: said } : { locations: listing, round: body };
    },

    coach(s) {
      const total = 7;
      const stages = {
        lobby: [1, "Вы создали комнату. Код на экране — его диктуют друзьям, чтобы они сели за стол. Боты уже здесь. Нажмите «Начать раунд»."],
        card: [2, "Все, кроме шпиона, знают место. Прижмите палец к карточке «Где вы?» и держите — увидите своё место и роль. Потом отпустите."],
        ask: [3, "Ваш вопрос. Нажмите на один из трёх и прочитайте вслух — бот ответит. Потом «Ответили →»."],
        vote: [4, "Дракон обвиняет Панду, таймер встал на паузу. Панда уверенно говорил про самолёты — на шпиона не похож. Нажмите «Нет»: одно «нет» снимает обвинение."],
        accuse: [5, "Обвинение снято, игра идёт дальше. Лиса отвечала невпопад — это шпион. Нажмите «Обвинить», потом на Лису за столом и ещё раз — подтвердить."],
        "agent-done": [5, "Шпион пойман! Агентам по 1 очку, вам 2 — как обвинителю. Очки только на этот вечер. Теперь сыграйте шпиона: «Следующий раунд»."],
        framed: [5, "Вы осудили невиновного — шпион выиграл. В настоящей игре так бывает. Нажмите «Следующий раунд» и попробуйте ещё раз."],
        spy: [6, "Теперь вы шпион и места не знаете. Послушайте стол. Поняли, где все, — «Знаю место», выберите его и подтвердите. Ошибётесь — проиграете."],
        wrong: [6, "Не то место — раунд за агентами. Это тренировка, ничего не потеряно. «Следующий раунд» — попробуйте ещё раз."],
        done: [7, "Угадали! Шпион выиграл, 4 очка. Вы сыграли и за агента, и за шпиона — это вся игра. Зовите друзей: «Создать комнату» на карточке игры."],
      };
      const [step, text] = stages[s.stage];
      const talk = s.stage === "spy" || s.stage === "wrong"
        ? [["Панда", "Я забыл крем, а солнце уже печёт"], ["Дракон", "Песок в кроссовках, жуть"], ["Лиса", "Тут можно купить кокос?"]]
        : s.stage === "vote" ? [["Дракон", "Панда слишком тихо отвечает!"]] : [];
      const next = { text: "Следующий раунд" };
      const target = {
        lobby: { text: "Начать раунд" },
        card: ".spy-card",
        ask: ["#gameRoom:has(.sp-question.is-on) .sp-next", ".sp-turn"],
        vote: { text: "Нет", exact: true },
        accuse: [{ text: "Лиса", sel: ".sp-seat.sp-pick, .sp-seat.sp-armed" }, { text: "Обвинить" }],
        "agent-done": next, framed: next, wrong: next,
        spy: [{ text: "Знаю место" }, ".sp-places", ".spy-card"],
      }[s.stage] || null;
      return { step, total, text, talk, target, stage: s.stage, done: s.stage === "done" };
    },
  };

  /* Карточку подержали и отпустили — очередь задать вопрос. */
  document.addEventListener("pointerdown", (event) => {
    if (!TU.active() || !event.target.closest || !event.target.closest("#gameRoom[data-game=spy] .spy-card")) return;
    TU.helpers.holdStarted = true;
  }, true);
  document.addEventListener("pointerup", () => {
    if (!TU.active() || !TU.helpers.holdStarted) return;
    TU.helpers.holdStarted = false;
    const s = TU.state && TU.state();
    if (!s || s.game !== "spy" || s.s.stage !== "card") return;
    setTimeout(() => {
      const cur = TU.state();
      if (!cur || cur.s.stage !== "card") return;
      cur.s.stage = "ask";
      TU.helpers.changed();
      poke();
    }, 900);
  }, true);

  TU.register("spy", scenario);
})();
