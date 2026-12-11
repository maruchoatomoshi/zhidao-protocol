"use strict";

/* Сценарий тренировки «Шифровальщики»: партия за отгадчика (Лиса — капитан),
   затем партия за капитана (Лиса отгадывает). Поле маленькое по числу «своих»
   слов, чтобы партия шла 2–3 минуты. Формы view и правила — как в cipher.py. */

(function () {
  const TU = window.ZhidaoTutorial;
  const { YOU, addPoints } = TU.helpers;
  let words = [];

  // Раскладки: свои слова синих/красных, вирус; остальное — пустые карточки.
  const BOARDS = {
    A: { blue: ["水", "火"], red: ["猫", "狗"], virus: "鬼",
      neutral: ["书", "桌子", "钥匙", "伞", "帽子", "鞋", "车", "苹果", "米饭", "盒子", "椅子", "门", "窗户", "床", "笔", "纸", "灯", "球", "钱", "药"] },
    B: { blue: ["猫", "狗", "鱼"], red: ["苹果", "香蕉", "椰子"], virus: "刀",
      neutral: ["书", "桌子", "钥匙", "伞", "帽子", "鞋", "车", "米饭", "椅子", "门", "窗户", "床", "笔", "纸", "灯", "球", "钱", "药"] },
  };

  function makeBoard(lesson) {
    const b = BOARDS[lesson];
    const cards = [
      ...b.blue.map((w) => ({ word: w, key: "blue" })), ...b.red.map((w) => ({ word: w, key: "red" })),
      { word: b.virus, key: "virus" }, ...b.neutral.map((w) => ({ word: w, key: "neutral" })),
    ];
    // Одна и та же «перемешка» каждый раз: сценарий должен быть повторяемым.
    let seed = lesson === "A" ? 7 : 11;
    for (let i = cards.length - 1; i > 0; i -= 1) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const j = seed % (i + 1);
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    return cards.map((c) => ({ ...c, revealed: false }));
  }

  const remaining = (s, team) => s.board.filter((c) => c.key === team && !c.revealed).length;
  const word = (zh) => { const w = words.find((x) => x.zh === zh); return { zh: w.zh, pinyin: w.pinyin, ru: w.ru }; };

  function startRound(s) {
    s.round += 1;
    s.board = makeBoard(s.lesson);
    s.last = null;
    s.result = null;
    s.misses = 0;
    s.turn = "blue";
    s.captain = s.lesson === "B";                      // в уроке B вы капитан
    s.teams = {
      blue: { members: [YOU, 2], captain: s.captain ? YOU : 2 },
      red: { members: [3, 4], captain: 3 },
    };
    if (s.captain) {
      s.phase = "clue"; s.clue = null; s.guessesLeft = 0; s.guessesMade = 0;
    } else {
      blueClue(s);
    }
    s.stage = s.captain ? "B-clue" : "A-guess";
  }

  function blueClue(s) {
    s.phase = "guess"; s.clue = remaining(s, "blue"); s.guessesLeft = s.clue + 1; s.guessesMade = 0;
  }

  function finish(s, winner, reason) {
    s.phase = "over";
    const points = {};
    if (winner) s.teams[winner].members.forEach((id) => { points[id] = 1; });
    s.result = { winner, reason, points };
    addPoints(points);
  }

  function open(s, index, team) {
    const card = s.board[index];
    card.revealed = true;
    s.guessesMade += 1;
    s.guessesLeft -= 1;
    s.last = { index, team, key: card.key };
    return card;
  }

  /* Красные (боты) открывают одно своё слово; ход возвращается синим. */
  function redTurn(s) {
    const idx = s.board.findIndex((c) => c.key === "red" && !c.revealed);
    if (idx >= 0) open(s, idx, "red");
    if (remaining(s, "red") === 0) { finish(s, "red", "all_found"); return; }
    s.turn = "blue";
    if (s.captain) { s.phase = "clue"; s.clue = null; s.guessesLeft = 0; s.guessesMade = 0; }
    else blueClue(s);
  }

  function setStageA(s, after) {
    if (s.phase === "over") {
      s.stage = s.result.reason === "virus" ? "A-virus" : s.result.winner === "blue" ? "A-win" : "A-lose";
      if (s.stage === "A-win") s.lesson = "B";
    } else if (after === "pass") s.stage = "A-miss";
    else if (after === "hit") s.stage = "A-hit";
  }

  const scenario = {
    minPlayers: 4,
    settings: { mode: "translated" },
    playing: (s) => s.phase === "clue" || s.phase === "guess",

    async init() {
      words = (await fetch("./assets/games/cipher.json", { cache: "force-cache" }).then((r) => r.json())).words;
      return { round: 0, phase: "lobby", lesson: "A", stage: "lobby", board: null, turn: "blue", teams: {
        blue: { members: [YOU, 2], captain: 2 }, red: { members: [3, 4], captain: 3 } }, captain: false, done: false };
    },

    act(s, action, body) {
      if (action === "team" || action === "captain" || action === "shuffle") {
        throw new Error("В тренировке команды уже собраны: вы в синей.");
      }
      if (action === "start") {
        if (s.phase !== "lobby" && s.phase !== "over") throw new Error("Партия уже идёт.");
        startRound(s);
        return;
      }
      if (action === "guess") {
        if (s.phase !== "guess" || s.captain) throw new Error("Сейчас не время отгадывать.");
        const card = s.board[Number(body.index)];
        if (!card || card.revealed) throw new Error("Эта карточка уже открыта.");
        open(s, Number(body.index), "blue");
        if (card.key === "virus") { finish(s, "red", "virus"); }
        else if (card.key === "blue" && remaining(s, "blue") === 0) { finish(s, "blue", "all_found"); }
        else if (card.key !== "blue" || s.guessesLeft <= 0) { s.turn = "red"; redTurn(s); s.misses += 1; setStageA(s, "pass"); return; }
        else { setStageA(s, "hit"); return; }
        setStageA(s);
        return;
      }
      if (action === "end-turn") {
        if (s.phase !== "guess" || s.guessesMade < 1) throw new Error("Сначала хотя бы одна попытка.");
        s.turn = "red"; redTurn(s); s.misses += 1; setStageA(s, "pass");
        return;
      }
      if (action === "clue") {
        if (s.phase !== "clue" || !s.captain) throw new Error("Подсказку даёт капитан.");
        const n = Number(body.count);
        s.log = [...(s.log || []), { team: "blue", count: n }];
        // Лиса открывает n слов подряд, пока они синие.
        let opened = 0;
        for (const card of s.board) {
          if (opened >= n) break;
          if (card.key === "blue" && !card.revealed) { s.phase = "guess"; s.clue = n; s.guessesLeft = n + 1; open(s, s.board.indexOf(card), "blue"); opened += 1; }
        }
        if (remaining(s, "blue") === 0) { finish(s, "blue", "all_found"); s.stage = "B-win"; s.done = true; return; }
        s.turn = "red"; redTurn(s);
        s.stage = s.phase === "over" ? "B-lose" : "B-again";
        return;
      }
      throw new Error("В тренировке это действие недоступно.");
    },

    view(s) {
      const body = {
        phase: s.phase === "lobby" ? null : s.phase, round: s.round || null,
        teams: s.teams, unassigned: [], you: { team: "blue", captain: s.captain },
      };
      if (s.board) {
        const over = s.phase === "over";
        const sees = over || (s.captain && (s.phase === "clue" || s.phase === "guess"));
        body.board = s.board.map((c, index) => {
          const item = { index, word: word(c.word), revealed: c.revealed };
          if (c.revealed || sees) item.key = c.key;
          return item;
        });
        body.remaining = { blue: remaining(s, "blue"), red: remaining(s, "red") };
        body.turn = { team: s.turn, first: "blue", clue: s.clue, guesses_left: s.guessesLeft, guesses_made: s.guessesMade };
        body.log = s.log || [];
        body.last = s.last;
      }
      if (s.phase === "over") body.result = { winner: s.result.winner, reason: s.result.reason, points: s.result.points };
      return body;
    },

    coach(s) {
      const total = 6;
      const T = {
        lobby: [1, "Две команды: синие и красные. В каждой есть капитан — он знает ответы — и отгадчики. Вы отгадчик синих, ваш капитан — Лиса. Нажмите «Начать партию»."],
        "A-guess": [2, "Лиса видит, какие слова синие, и вслух говорит слово и число. В приложении вы видите только число: «подсказка на 2». Найдите две синие карточки к её слову. Коснитесь карточки дважды, чтобы открыть."],
        "A-hit": [3, "Верно: своя карточка — ход продолжается. Откройте вторую. Если не уверены, можно «Закончить ход», но ошибка передаёт ход красным."],
        "A-miss": [3, "Мимо: чужая или пустая карточка передаёт ход. Красные открыли своё слово, и снова ходят синие: Лиса повторяет подсказку. Найдите оставшиеся синие слова."],
        "A-win": [4, "Синие нашли все слова — победа! Каждому по очку вечера. Заметьте: открой вы вирус — проиграли бы сразу. Теперь сыграйте капитаном: «Новая партия»."],
        "A-virus": [4, "Это вирус — моментальное поражение синих. В настоящей игре капитан знает, где он. Нажмите «Новая партия» и попробуйте ещё раз."],
        "A-lose": [4, "Красные нашли свои слова первыми. Бывает! «Новая партия» — ещё раз."],
        "B-clue": [5, "Теперь вы капитан синих и видите цвета карточек. Синие: кошка, собака, рыба. Придумайте одно слово ко всем трём («животные»), скажите его вслух, затем нажмите число 3 и «Подсказка на 3». Красные и вирус (нож) называть нельзя."],
        "B-again": [5, "Лиса открыла не все слова, красные тоже сходили. Подумайте, какие синие остались, и дайте новую подсказку."],
        "B-win": [6, "Лиса нашла все три слова — победа! Вы сыграли за отгадчика и за капитана: это вся игра. Зовите друзей: «Создать комнату» на карточке игры."],
        "B-lose": [6, "Красные успели первыми. Закончите тренировку и сыграйте снова, когда захотите."],
      };
      const [step, text] = T[s.stage];
      const talk = s.stage === "A-guess" ? [["Лиса", "Стихии. Два"]] : s.stage === "A-miss" ? [["Лиса", `Стихии. ${remaining(s, "blue")}`]] : [];
      const again = { text: "Новая партия" };
      const cards = (words) => words.map((w) => ({ text: w, sel: ".cs-card.is-openable" }));
      const target = {
        lobby: { text: "Начать партию" },
        "A-guess": cards(["水", "火"]), "A-hit": cards(["水", "火"]), "A-miss": cards(["水", "火"]),
        "A-win": again, "A-virus": again, "A-lose": again,
        "B-clue": [{ text: "Подсказка на" }, { text: "3", exact: true }],
      }[s.stage] || null;
      return { step, total, text, talk, target, stage: s.stage, done: s.stage === "B-win" || s.stage === "B-lose" };
    },
  };

  TU.register("cipher", scenario);
})();
