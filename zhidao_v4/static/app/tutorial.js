"use strict";

/* Тренировка с ботами для игр за столом.

   Играют в настоящие экраны игры (games.js + game-spy.js …): тренер здесь
   подменяет сервер. Пока тренировка идёт, games.js вместо сети спрашивает
   handle(); тот отдаёт «ответ сервера» той же формы, что games_api.py.
   Ничего не уходит на сервер: ни ★, ни REP, ни записей в базе.

   Подсказки — отдельная панель над столом (coach). Она не часть игры и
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

  /* ---- панель подсказок ------------------------------------------------- */

  let coach = null;

  function mountCoach() {
    const room = document.getElementById("gameRoom");
    coach = node("aside", "tutor-coach");
    coach.setAttribute("role", "region");
    coach.setAttribute("aria-label", "Подсказка тренировки");
    room.querySelector(".case-titlebar").after(coach);
    room.dataset.tutorial = "1";
  }

  function drawCoach() {
    if (!coach) return;
    const info = scenarios[T.game].coach(T.s, T);
    coach.replaceChildren();
    const head = node("div", "tutor-head");
    head.append(node("span", "tutor-badge", "ТРЕНИРОВКА"), node("span", "tutor-step", `Шаг ${info.step} из ${info.total}`));
    const dots = node("span", "tutor-dots");
    dots.setAttribute("aria-hidden", "true");
    for (let i = 1; i <= info.total; i += 1) dots.append(node("i", i < info.step ? "is-done" : i === info.step ? "is-now" : ""));
    head.append(dots);
    coach.append(head, node("p", "tutor-text", info.text));
    (info.talk || []).forEach(([who, line]) => {
      const row = node("p", "tutor-talk");
      row.append(node("b", null, `${who}: `), document.createTextNode(`«${line}»`));
      coach.append(row);
    });
    if (info.buttons && info.buttons.length) {
      const row = node("div", "tutor-choices");
      info.buttons.forEach((b) => {
        const el = node("button", "btn btn-primary tutor-choice", b.label);
        el.type = "button";
        el.disabled = Boolean(b.disabled);
        el.addEventListener("click", () => { scenarios[T.game].coachAct(T.s, b.id, T); changed(); poke(); });
        row.append(el);
      });
      coach.append(row);
    }
    const foot = node("div", "tutor-foot");
    foot.append(node("small", null, "★ и REP не меняются, на сервер ничего не уходит"));
    const quit = node("button", "btn btn-secondary tutor-quit", info.done ? "Закончить тренировку" : "Выйти");
    quit.type = "button";
    quit.addEventListener("click", stop);
    foot.append(quit);
    coach.append(foot);
    coach.dataset.stage = info.stage;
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
    coach?.remove();
    coach = null;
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
