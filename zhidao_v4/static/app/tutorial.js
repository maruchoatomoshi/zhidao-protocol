"use strict";

/* Тренировка с ботами для игр за столом.

   Играют в настоящие экраны игры (games.js + game-spy.js …): тренер здесь
   подменяет сервер. Пока тренировка идёт, games.js вместо сети спрашивает
   handle(); тот отдаёт «ответ сервера» той же формы, что games_api.py.
   Ничего не уходит на сервер: ни ★, ни REP, ни записей в базе.

   Подсказки — пузырь у нужной кнопки (coach-marks.js). Он не часть игры и
   исчезает вместе с тренировкой. Сценарий игры регистрируется через
   ZhidaoTutorial.register(game, scenario). */

(function () {
  const YOU = 1;
  const BOTS = [{ id: 2, name: "Лиса" }, { id: 3, name: "Дракон" }, { id: 4, name: "Панда" }];
  const CODE = "0000";
  const scenarios = {};
  let T = null;   // { game, rev, scores, s: состояние сценария }

  const node = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  };

  function players() {
    return [{ id: YOU, name: "Вы" }, ...BOTS].map((p, i) => ({
      account_id: p.id, display_name: p.name, seat: i, score: T.scores[p.id] || 0, present: true, frame: null,
    }));
  }

  function addPoints(points) {
    Object.entries(points).forEach(([id, n]) => { T.scores[id] = (T.scores[id] || 0) + n; });
  }

  function envelope() {
    const sc = scenarios[T.game];
    return {
      room: {
        code: CODE, game: T.game, status: sc.playing(T.s) ? "playing" : "lobby", revision: T.rev,
        host_account_id: YOU, is_host: true, settings: T.settings, joinable: false,
        min_players: sc.minPlayers, max_players: 8,
      },
      you: YOU,
      players: players(),
      game: sc.view(T.s, T),
      switches: {},
    };
  }

  /* ---- подсказка-пузырь -------------------------------------------------
     Пузырь (coach-marks.js) стоит рядом с настоящей кнопкой, на которую надо
     нажать, и сам переезжает, когда экран меняется. Сценарий в coach() отдаёт
     text и, по возможности, target — подпись кнопки или селектор. */

  let mounted = false;

  function mountCoach() {
    document.getElementById("gameRoom").dataset.tutorial = "1";
    mounted = true;
  }

  function drawCoach() {
    if (!mounted || !window.ZhidaoCoach) return;
    const info = scenarios[T.game].coach(T.s, T);
    const buttons = (info.buttons || []).map((b) => ({
      label: b.label, disabled: b.disabled,
      onClick: () => { scenarios[T.game].coachAct(T.s, b.id, T); changed(); poke(); },
    }));
    window.ZhidaoCoach.show({
      key: `${T.game}:${info.stage}`,
      badge: "ТРЕНИРОВКА", portrait: "./assets/guide/julia-explaining.png",
      step: info.step, total: info.total,
      text: info.text, talk: info.talk, buttons,
      target: info.target || null, prefer: info.prefer,
      root: document.getElementById("gameRoom"),
      note: "★ и REP не меняются",
      quit: info.done ? "Закончить" : "Выйти",
      onQuit: stop,
    });
  }

  function changed() {
    T.rev += 1;
    drawCoach();
  }

  /* ---- подмена сервера --------------------------------------------------- */

  function active() { return Boolean(T); }

  function handle(path, method, body) {
    if (!T) return Promise.reject(new Error("Тренировка закончилась."));
    const sc = scenarios[T.game];
    const rest = path.replace("/api/v4/games/rooms", "").replace(/^\/current$/, "").replace(new RegExp(`^/${CODE}`), "");
    try {
      if (method === "POST") {
        if (rest === "/leave") { stop(); return Promise.resolve({ room: null, switches: {} }); }
        if (rest === "/settings") { T.settings = { ...T.settings, ...(body || {}) }; changed(); return Promise.resolve(envelope()); }
        const action = rest.replace(new RegExp(`^/${T.game}/`), "");
        sc.act(T.s, action, body || {}, T);
        changed();
      }
    } catch (error) {
      return Promise.reject(error);
    }
    return Promise.resolve(envelope());
  }

  async function start(game) {
    const sc = scenarios[game];
    if (!sc || !window.ZhidaoGames || !window.ZhidaoGames.enterTutorial) return;
    T = { game, rev: 1, scores: {}, settings: { ...sc.settings }, s: null };
    T.s = await sc.init(T);
    mountCoach();
    drawCoach();
    window.ZhidaoGames.enterTutorial(envelope());
  }

  function stop() {
    if (!T) return;
    T = null;
    mounted = false;
    if (window.ZhidaoCoach) window.ZhidaoCoach.hide();
    const room = document.getElementById("gameRoom");
    if (room) delete room.dataset.tutorial;
    window.ZhidaoGames.leaveTutorial();
  }

  function poke() { window.ZhidaoGames.poke(); }

  window.ZhidaoTutorial = {
    active, handle, start, stop,
    state: () => T,
    has: (game) => Boolean(scenarios[game]),
    register(game, scenario) { scenarios[game] = scenario; },
    helpers: { YOU, BOTS, addPoints, poke, changed: () => changed(), node },
  };

  document.addEventListener("click", (event) => {
    const el = event.target.closest("[data-tutorial]");
    if (el && el.dataset.tutorial) start(el.dataset.tutorial);
  });
})();
