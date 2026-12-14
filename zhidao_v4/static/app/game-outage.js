"use strict";

/* Сбой системы — экран партии (V4_GAMES.md §4.11). Каркас комнаты, опрос и
   подтверждения — в games.js.

   У техника на экране модули, у экспертов — инструкция. Что кому рисовать,
   решает не этот файл, а ответ сервера: у техника в нём нет инструкции, у
   экспертов нет модулей. Здесь только отрисовка того, что пришло.
   Табло и стойка модулей — в outage-stage.js; итог (победа, «синий экран»)
   рисует сама игра (ownFinale), а не общий оверлей. */

(function () {
  const PHASES = { lobby: "ЛОББИ", defuse: "СБОЙ", over: "ИТОГ" };
  const DIFFICULTY = [["easy", "Лёгкий"], ["normal", "Обычный"], ["hard", "Сложный"]];
  const DIFFICULTY_HINT = { easy: "2 модуля · 5 минут", normal: "3 модуля · 5 минут", hard: "4 модуля · 4 минуты" };
  const TYPE_NAMES = { wires: "Провода", keypad: "Замок", compass: "Навигация", number: "Счётчик" };
  const ARROWS = { up: "↑", down: "↓", left: "←", right: "→" };
  const REASONS = {
    defused: "Система восстановлена",
    strikes: "Три ошибки — система легла",
    time: "Время вышло — система легла",
    technician_left: "Техник вышел — раунд не засчитан",
    too_few: "За столом меньше двух человек — раунд не засчитан",
  };

  function phaseKey(game) { return `${game.round || 0}:${game.phase || "lobby"}`; }
  function phaseName(game) { return PHASES[game.phase || "lobby"]; }
  function sync(c) { if (c.game.phase === "defuse") c.setTimer("outage", c.game.seconds_left); }

  // --- инструкция экспертов ----------------------------------------------------------

  // Раздел инструкции гаснет, когда все модули этого вида уже починены.
  function manualSection(c, title, open) {
    const details = c.node("details", "spy-places outage-manual");
    const type = Object.keys(TYPE_NAMES).find((key) => TYPE_NAMES[key] === title);
    const mine = (c.game.summary || []).filter((m) => m.type === type);
    if (mine.length && mine.every((m) => m.solved)) details.classList.add("is-done");
    details.open = open;
    details.append(c.node("summary", null, title));
    return details;
  }

  function glossary(c, rows) {
    const { node } = c;
    const table = node("div", "outage-glossary");
    for (const row of rows) {
      const cell = node("div", "outage-gloss");
      cell.append(node("b", null, row.zh), node("small", null, row.pinyin), node("span", null, row.ru));
      table.append(cell);
    }
    return table;
  }

  function drawManual(c) {
    const { node, game } = c;
    const wrap = node("div", "spy-actions");
    const manual = game.manual || {};
    if (manual.wires) {
      const s = manualSection(c, "Провода", true);
      s.append(node("p", "outage-manual-intro", manual.wires.intro), glossary(c, manual.wires.colors));
      for (const [count, rules] of Object.entries(manual.wires.rules)) {
        s.append(node("b", "outage-rule-head", `${count} ${Number(count) >= 5 ? "проводов" : "провода"}`));
        const list = node("ol", "outage-rules");
        rules.forEach((rule) => list.append(node("li", null, rule)));
        s.append(list);
      }
      wrap.append(s);
    }
    if (manual.keypad) {
      const s = manualSection(c, "Замок", true);
      s.append(node("p", "outage-manual-intro", manual.keypad.intro));
      const columns = node("div", "outage-columns");
      manual.keypad.columns.forEach((column, i) => {
        const col = node("div", "outage-column");
        col.append(node("span", "spy-label", String.fromCharCode(1040 + i)));
        column.forEach((cell) => {
          const item = node("div", "outage-column-cell");
          item.append(node("b", null, cell.zh), node("small", null, cell.pinyin));
          item.title = cell.ru;
          col.append(item);
        });
        columns.append(col);
      });
      s.append(columns);
      wrap.append(s);
    }
    if (manual.compass) {
      const s = manualSection(c, "Навигация", true);
      s.append(node("p", "outage-manual-intro", manual.compass.intro));
      s.append(glossary(c, manual.compass.table.map((row) => ({ zh: row.zh, pinyin: row.pinyin, ru: `${ARROWS[row.direction]} ${row.ru}` }))));
      wrap.append(s);
    }
    if (manual.number) {
      const s = manualSection(c, "Счётчик", true);
      s.append(node("p", "outage-manual-intro", manual.number.intro));
      s.append(glossary(c, manual.number.digits.map((row) => ({ zh: row.zh, pinyin: row.pinyin, ru: String(row.value) }))));
      wrap.append(s);
    }
    return wrap;
  }

  // --- лобби и итог -------------------------------------------------------------------

  function drawLobby(c) {
    const { node, button, room, game } = c;
    const wrap = node("div", "spy-actions");
    wrap.append(c.codePlate());
    if (room.is_host) {
      wrap.append(node("span", "spy-label", "Сложность"));
      wrap.append(c.segmented(DIFFICULTY, room.settings.difficulty, (difficulty) => c.settings({ difficulty })));
    }
    wrap.append(node("p", "spy-hint", `${DIFFICULTY.find(([v]) => v === room.settings.difficulty)[1]}: ${DIFFICULTY_HINT[room.settings.difficulty]}, три ошибки — сбой.`));
    wrap.append(node("p", "spy-lead", "Техник видит модули, но не знает, как их чинить. У остальных — инструкция. Держите телефоны так, чтобы техник не видел ваш экран, а вы — его."));
    if (room.is_host) {
      wrap.append(node("p", "spy-hint", "Коснитесь игрока ниже, чтобы сделать его техником. Не выберете — техник сменится по кругу."));
      const start = button("btn btn-primary", game.phase === "over" ? "Следующий раунд" : "Начать раунд", () => c.act("start"));
      start.disabled = c.view.players.length < room.min_players;
      wrap.append(c.bar(start));
    }
    if (c.view.players.length < room.min_players) {
      wrap.append(node("p", "spy-progress", `За столом ${c.view.players.length}, нужно минимум ${room.min_players}`));
    }
    return wrap;
  }

  // --- итог: победа, «синий экран» или нейтральная плашка ------------------------------

  const LOSE_TITLES = { strikes: "Три ошибки", time: "Время вышло" };
  const LOSE_CODES = { strikes: "TOO_MANY_STRIKES", time: "TIME_IS_UP" };
  const HANZI = "电脑系统修复成功重启";
  let finCache = { key: "", node: null };

  function finalePoints(c, result) {
    const entries = Object.entries(result.points || {});
    if (!entries.length) return null;
    const list = c.node("ul", "out-pts");
    for (const [id, amount] of entries) list.append(c.node("li", null, `+${amount} ${c.nameOf(id)}`));
    return list;
  }

  function winFinale(c, result) {
    const { node, game } = c;
    const box = node("div", "out-fin is-win");
    for (let i = 0; i < 12; i += 1) {
      const zh = node("span", "out-hz", HANZI[i % HANZI.length]);
      zh.setAttribute("aria-hidden", "true");
      zh.style.setProperty("--x", `${6 + (i * 29) % 88}%`);
      zh.style.setProperty("--t", `${5 + (i % 4)}s`);
      zh.style.setProperty("--d", `${-(i * 0.7)}s`);
      box.append(zh);
    }
    const wave = node("div", "out-wave");
    wave.setAttribute("aria-hidden", "true");
    [0, 0.5].forEach((d) => { const ring = node("b"); ring.style.setProperty("--d", `${d}s`); wave.append(ring); });
    [0, 0.15, 0.3].forEach((d) => { const lamp = node("i"); lamp.style.setProperty("--d", `${d}s`); wave.append(lamp); });
    box.append(wave, node("h3", null, REASONS.defused), node("div", "out-stamp", "SYSTEM OK"),
      node("p", "spy-lead", `Техник: ${c.nameOf(game.technician)} · ошибок ${game.strikes} из ${game.max_strikes}`));
    const pts = finalePoints(c, result);
    if (pts) box.append(pts);
    return box;
  }

  function loseFinale(c, result) {
    const { node, game } = c;
    const box = node("div", "out-fin is-lose");
    const sad = node("div", "out-sad", ":(");
    sad.setAttribute("aria-hidden", "true");
    const boot = node("div", "out-reboot");
    boot.append(node("span", null, "ПЕРЕЗАПУСК…"), node("i"));
    box.append(sad, node("h3", null, LOSE_TITLES[result.reason]),
      node("p", null, "Раунд не удался. Модули и ответы открыты ниже."),
      node("p", "out-code", `СБОЙ_СИСТЕМЫ: ${LOSE_CODES[result.reason]}`),
      node("p", "out-code", `Техник: ${c.nameOf(game.technician)} · ошибок ${game.strikes} из ${game.max_strikes}`), boot);
    const pts = finalePoints(c, result);
    if (pts) box.append(pts);
    return box;
  }

  function neutralFinale(c, result) {
    const { node, game } = c;
    const box = node("div", "out-fin is-void");
    box.append(node("h3", null, REASONS[result.reason] || "Раунд окончен"),
      node("p", "spy-lead", `Техник: ${c.nameOf(game.technician)}`));
    return box;
  }

  function drawResult(c) {
    const { game } = c;
    const result = game.result;
    const key = `${game.round}:${result.reason}`;
    // Один и тот же узел, пока итог тот же: анимации не стартуют заново от опроса.
    if (finCache.key !== key || !finCache.node) {
      const make = result.reason === "defused" ? winFinale : LOSE_TITLES[result.reason] ? loseFinale : neutralFinale;
      finCache = { key, node: make(c, result) };
    }
    return finCache.node;
  }


  // --- 3D-станция техника ------------------------------------------------------------
  // Страница станции (outage-station.html) рисует модули из ответа сервера и
  // отдаёт нажатия сюда. Ответов у неё нет. Фрейм создаётся один раз и остаётся
  // на месте между опросами (reconcile не пересаживает узел), иначе он
  // перезагружался бы. Без WebGL 2 остаётся прежняя стойка.
  const station = { frame: null, c: null, ready: false };
  const hasWebgl2 = (() => {
    try { return Boolean(document.createElement("canvas").getContext("webgl2")); } catch { return false; }
  })();

  function stationSend(message) {
    if (station.frame && station.frame.contentWindow) station.frame.contentWindow.postMessage({ zhidao: "station", ...message }, location.origin);
  }

  function stationPush() {
    if (station.ready && station.c) stationSend({ type: "view", game: station.c.game });
  }

  function onStationMessage(event) {
    const data = event.data;
    if (event.origin !== location.origin || !data || data.zhidao !== "station") return;
    if (!station.frame || event.source !== station.frame.contentWindow) return;
    if (data.type === "ready") { station.ready = true; stationPush(); }
    if (data.type === "act" && station.c) {
      Promise.resolve(station.c.act(data.action, data.body)).finally(() => stationSend({ type: "ack" }));
    }
  }

  function stationNode(c) {
    station.c = c;
    if (!station.frame) {
      const frame = document.createElement("iframe");
      frame.className = "out-station";
      frame.title = "Станция BlueJoy: модули системы";
      frame.src = "./outage-station.html?v=1efc79429b";
      frame.allow = "fullscreen";
      window.addEventListener("message", onStationMessage);
      station.frame = frame;
      station.ready = false;
    }
    stationPush();
    return station.frame;
  }

  function stationDrop() {
    if (station.frame) window.removeEventListener("message", onStationMessage);
    station.frame = null;
    station.ready = false;
    station.c = null;
  }

  // --- инструкция экспертов в оформлении демо OS --------------------------------------
  const guide = { frame: null, c: null, ready: false };

  function guidePush() {
    if (guide.ready && guide.c && guide.frame.contentWindow) {
      guide.frame.contentWindow.postMessage({ zhidao: "manual", type: "manual", manual: guide.c.game.manual || {} }, location.origin);
    }
  }

  function onGuideMessage(event) {
    const data = event.data;
    if (event.origin !== location.origin || !data || data.zhidao !== "manual") return;
    if (!guide.frame || event.source !== guide.frame.contentWindow) return;
    if (data.type === "ready") { guide.ready = true; guidePush(); }
  }

  function guideNode(c) {
    guide.c = c;
    if (!guide.frame) {
      const frame = document.createElement("iframe");
      frame.className = "out-guide";
      frame.title = "Инструкция экспертов";
      frame.src = "./outage-manual.html?v=08705305f9";
      window.addEventListener("message", onGuideMessage);
      guide.frame = frame;
      guide.ready = false;
    }
    guidePush();
    return guide.frame;
  }

  function guideDrop() {
    if (guide.frame) window.removeEventListener("message", onGuideMessage);
    guide.frame = null;
    guide.ready = false;
    guide.c = null;
  }

  function draw(c) {
    const { game, room } = c;
    const stage = window.ZhidaoOutageStage;
    const parts = [];
    if (game.phase === "defuse") {
      if (game.you_technician) {
        guideDrop();
        if (hasWebgl2) { stage.draw(c, { rack: false }); parts.push(stationNode(c)); } // табло у станции своё
        else { parts.push(...stage.draw(c, { rack: true })); stationDrop(); }
        parts.splice(hasWebgl2 ? 0 : 1, 0, c.banner("Вы техник. Описывайте экспертам, что видите на модулях, и делайте, что они скажут."));
      } else {
        stationDrop();
        parts.push(...stage.draw(c, { rack: false }));
        parts.push(c.banner(`Техник: ${c.nameOf(game.technician)}. Модулей вы не видите — спрашивайте, что на них, и ищите ответ в инструкции.`));
        parts.push(guideNode(c));
      }
    } else {
      if (game.phase === "over" && game.result) {
        parts.push(drawResult(c));
        if (game.modules) parts.push(...stage.draw(c, { rack: true }));
      } else stage.drop();
      stationDrop();
      guideDrop();
      parts.push(drawLobby(c));
    }
    const selecting = game.phase !== "defuse" && room.is_host;
    parts.push(c.playersList({
      selectable: () => selecting,
      onPick: (p) => c.act("technician", { account_id: p.account_id }),
      tags: (p) => {
        if (game.phase === "defuse") return p.account_id === game.technician ? ["техник"] : ["эксперт"];
        return p.account_id === game.technician_choice ? ["следующий техник"] : [];
      },
    }));
    return parts;
  }

  const finished = (game) => Boolean(game.result);
  // Звук и вибрация: отсчёт пошёл; новая ошибка — тревога всему столу.
  function cue(prev, next) {
    if (next.phase !== "defuse") return null;
    if (prev.phase !== "defuse") {
      return next.you_technician
        ? { name: "start", title: "Вы техник", sub: "Рассказывайте, что видите" }
        : { name: "start", title: "Сбой!", sub: "Эксперты — к инструкции" };
    }
    if ((next.strikes || 0) > (prev.strikes || 0)) {
      return { name: "alert", title: "Ошибка!", sub: `${next.strikes} из ${next.max_strikes}` };
    }
    return null;
  }
  window.ZhidaoGames.register("outage", { phaseKey, phaseName, sync, draw, finished, cue, ownFinale: true });
}());
