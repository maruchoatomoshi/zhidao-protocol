"use strict";

/* Сбой системы — «серверная»: табло и стойка модулей (V4_DESIGN.md).

   Табло и стойка строятся один раз и дальше правятся на месте: так перерезанный
   провод разлетается и вспыхивает искрой один раз, а не заново при каждом
   опросе, а лампы и сегменты шкалы не мигают при перерисовке.

   Секреты не здесь: что видит техник и что эксперты, решает ответ сервера.
   Сцена рисует только то, что пришло (у экспертов — одни лампы состояния). */

(function () {
  const TYPE_NAMES = { wires: "Провода", keypad: "Замок", compass: "Навигация", number: "Счётчик" };
  const WIRE_COLORS = { "红": "red", "蓝": "blue", "黄": "yellow", "白": "white", "黑": "black", "绿": "green" };
  const ARROWS = { up: "↑", down: "↓", left: "←", right: "→" };
  const ARROW_NAMES = { up: "вверх", down: "вниз", left: "влево", right: "вправо" };
  const ORDINALS = ["первый", "второй", "третий", "четвёртый", "пятый", "шестой"];
  const TOTAL_SECONDS = { easy: 300, normal: 300, hard: 240 };
  const SEGMENTS = 24;
  const WARN = 60;
  const CRIT = 30;
  const STATUS = { ok: "ДЕРЖИТСЯ", warn: "НЕСТАБИЛЬНО", crit: "КРИТИЧНО", over: "ИТОГ" };
  const SEGMENT_CLASS = { ok: "on", warn: "w", crit: "c" };

  const S = { c: null, hud: null, rack: null, rackKey: "", mods: [], strikes: null, strikeRound: null, hitTimer: 0 };

  const n = (tag, cls, text) => S.c.node(tag, cls, text);
  const pad = (i) => String(i + 1).padStart(2, "0");
  const room = () => document.getElementById("gameRoom");

  // --- табло -------------------------------------------------------------------

  function buildHud() {
    const root = n("section", "out-hud");
    root.setAttribute("aria-label", "Табло системы");
    const stripe = n("i", "out-stripe");
    stripe.setAttribute("aria-hidden", "true");
    const tag = n("div", "out-tag");
    const status = n("b", null, STATUS.ok);
    tag.append(n("span", null, "СТАТУС"), status);
    const row = n("div", "out-hrow");
    const box = n("div", "out-clockbox");
    const ghost = n("span", "out-ghost", "88:88");
    ghost.setAttribute("aria-hidden", "true");
    const clock = n("div", "out-clock");
    clock.append(document.createTextNode("00:00"), n("small", null, "ДО СБОЯ"));
    box.append(ghost, clock);
    const lamps = n("div", "out-lamps");
    row.append(box, lamps);
    const bar = n("div", "out-tbar");
    bar.setAttribute("aria-hidden", "true");
    const segs = [];
    for (let i = 0; i < SEGMENTS; i += 1) { const seg = n("i"); segs.push(seg); bar.append(seg); }
    const leds = n("div", "out-leds");
    root.append(stripe, tag, row, bar, leds);
    return { root, status, clock, lamps, lampList: [], segs, leds, ledList: [], ledKey: "", lit: -1, level: "", total: 300 };
  }

  function levelOf(left) { return left <= CRIT ? "crit" : left <= WARN ? "warn" : "ok"; }

  // Шкала времени, статус и красная подсветка по краям экрана.
  function applyPressure(left) {
    const h = S.hud;
    const level = levelOf(left);
    const lit = Math.ceil(SEGMENTS * Math.max(0, Math.min(1, left / h.total)));
    if (lit !== h.lit || level !== h.level) {
      h.segs.forEach((seg, i) => { seg.className = i < lit ? SEGMENT_CLASS[level] : ""; });
      h.lit = lit;
    }
    if (level !== h.level) {
      h.level = level;
      h.root.dataset.level = level;
      h.status.textContent = STATUS[level];
      if (level === "ok") room().removeAttribute("data-pressure"); else room().dataset.pressure = level;
    }
  }

  function settleHud(label) {
    const h = S.hud;
    h.level = "over";
    h.lit = 0;
    h.root.dataset.level = "over";
    h.status.textContent = label;
    h.segs.forEach((seg) => { seg.className = ""; });
    room().removeAttribute("data-pressure");
  }

  function updateHud(c) {
    const { game, room: r, format } = c;
    const h = S.hud;
    h.total = TOTAL_SECONDS[r.settings && r.settings.difficulty] || 300;
    if (game.phase === "defuse") {
      h.clock.dataset.timer = "outage";
      h.clock.dataset.total = String(h.total);
      h.clock.firstChild.textContent = format(game.seconds_left || 0);
      applyPressure(game.seconds_left || 0);
    } else {
      delete h.clock.dataset.timer;
      delete h.clock.dataset.total;
      h.clock.firstChild.textContent = "--:--";
      const ok = game.result && game.result.reason === "defused";
      settleHud(ok ? "ВОССТАНОВЛЕНА" : "ИТОГ");
    }
    const max = game.max_strikes || 3;
    if (h.lampList.length !== max) {
      h.lampList = Array.from({ length: max }, () => { const lamp = n("span", "out-lamp", "✕"); lamp.setAttribute("aria-hidden", "true"); return lamp; });
      h.lamps.replaceChildren(...h.lampList);
    }
    h.lamps.setAttribute("aria-label", `Ошибок ${game.strikes || 0} из ${max}`);
    h.lampList.forEach((lamp, i) => lamp.classList.toggle("is-on", i < (game.strikes || 0)));
    const items = game.modules || game.summary || [];
    const key = items.map((m) => m.type).join();
    if (key !== h.ledKey) {
      h.ledKey = key;
      h.ledList = items.map((m) => {
        const led = n("span", "out-led");
        led.append(n("i"), document.createTextNode(TYPE_NAMES[m.type]));
        return led;
      });
      h.leds.replaceChildren(...h.ledList);
    }
    h.ledList.forEach((led, i) => led.classList.toggle("is-ok", Boolean(items[i] && items[i].solved)));
  }

  // Вызывается из games.js каждые 250 мс вместе с таймером.
  function pressure(clock, left) {
    if (!S.hud || !clock.closest(".out-hud")) return;
    applyPressure(left);
  }

  // Ошибка: вспышка по краям и тряска окна, один раз на каждую новую ошибку.
  function hit() {
    const r = room();
    r.classList.remove("out-hit");
    void r.offsetWidth;
    r.classList.add("out-hit");
    clearTimeout(S.hitTimer);
    S.hitTimer = setTimeout(() => r.classList.remove("out-hit"), 800);
  }

  function watchStrikes(game) {
    if (game.phase !== "defuse") { S.strikeRound = null; return; }
    if (S.strikeRound !== game.round) { S.strikeRound = game.round; S.strikes = game.strikes || 0; return; }
    if ((game.strikes || 0) > S.strikes) hit();
    S.strikes = game.strikes || 0;
  }

  // --- стойка ------------------------------------------------------------------

  function shell(module, index) {
    const root = n("section", "out-mod");
    root.dataset.moduleType = module.type;
    const head = n("div", "out-mh");
    const status = n("em");
    head.append(n("i", "out-dot"), n("b", null, `${pad(index)} · ${TYPE_NAMES[module.type]}`), status);
    const slot = n("div", "out-slot");
    root.append(n("i", "out-sweep"), head, slot);
    return { root, status, slot, hint: null };
  }

  function answerText(module) {
    if (module.answer == null || module.answer === false) return "";
    if (module.type === "wires") return `Ответ: ${ORDINALS[module.answer]} провод.`;
    if (module.type === "keypad") return `Ответ: ${module.answer.join(" → ")}`;
    if (module.type === "compass") return `Ответ: ${module.answer.map((d) => ARROWS[d]).join(" ")}`;
    return `Ответ: ${module.answer}`;
  }

  function settle(sh, module) {
    sh.root.classList.toggle("is-solved", Boolean(module.solved));
    sh.status.textContent = module.solved ? "ИСПРАВЛЕН" : "СБОЙ";
    const text = answerText(module);
    if (text && !sh.hint) { sh.hint = n("p", "spy-hint"); sh.root.append(sh.hint); }
    if (sh.hint) { sh.hint.textContent = text; sh.hint.hidden = !text; }
  }

  function buildWires(module, index) {
    const sh = shell(module, index);
    const list = n("div", "out-wires");
    const rows = module.wires.map((wire, i) => {
      const row = n("button", "out-wire");
      row.type = "button";
      if (WIRE_COLORS[wire.zh]) row.dataset.wireColor = WIRE_COLORS[wire.zh];
      const ln = n("span", "out-ln");
      ln.append(n("i", "a"), n("i", "b1"), n("i", "b2"), n("u"));
      row.append(n("span", "out-wire-no", String(i + 1)), ln, n("b", null, wire.zh));
      row.addEventListener("click", () => {
        const c = S.c;
        c.confirmTwice(`cut:${index}:${i}`, `перерезать ${ORDINALS[i]} провод`, () => c.act("cut", { module: index, wire: i }));
      });
      list.append(row);
      return row;
    });
    sh.root.append(list);
    sh.update = (c, m, live) => {
      rows.forEach((row, i) => {
        const wire = m.wires[i];
        row.disabled = !(live && !m.solved && !wire.cut);
        row.classList.toggle("is-cut", Boolean(wire.cut));
        row.classList.toggle("is-armed", c.armed() === `cut:${index}:${i}`);
        row.classList.toggle("is-answer", m.answer === i);
        row.setAttribute("aria-label", `${ORDINALS[i]} провод, ${wire.zh}${wire.cut ? ", перерезан" : ""}`);
      });
      const banner = live ? c.armedBanner(`cut:${index}:`) : null;
      sh.slot.replaceChildren(...(banner ? [banner] : []));
    };
    return sh;
  }

  function buildKeypad(module, index) {
    const sh = shell(module, index);
    const grid = n("div", "out-keys");
    const keys = module.symbols.map((symbol, i) => {
      const key = n("button", "out-key", symbol.zh);
      key.type = "button";
      key.addEventListener("click", () => S.c.act("press", { module: index, symbol: i }));
      grid.append(key);
      return key;
    });
    sh.root.append(grid);
    sh.update = (c, m, live) => {
      keys.forEach((key, i) => {
        key.classList.toggle("is-pressed", Boolean(m.symbols[i].pressed));
        key.disabled = !live || m.solved || Boolean(m.symbols[i].pressed);
      });
    };
    return sh;
  }

  function buildCompass(module, index) {
    const sh = shell(module, index);
    const sequence = n("div", "out-seq");
    const cells = module.sequence.map((zh) => { const cell = n("b", null, zh); sequence.append(cell); return cell; });
    const pad4 = n("div", "out-arrows");
    const arrows = {};
    for (const direction of ["up", "left", "right", "down"]) {
      const arrow = n("button", `out-arrow is-${direction}`, ARROWS[direction]);
      arrow.type = "button";
      arrow.setAttribute("aria-label", ARROW_NAMES[direction]);
      arrow.addEventListener("click", () => S.c.act("direction", { module: index, direction }));
      pad4.append(arrow);
      arrows[direction] = arrow;
    }
    sh.root.append(sequence, pad4);
    sh.update = (c, m, live) => {
      cells.forEach((cell, i) => cell.classList.toggle("is-done", i < m.progress));
      Object.values(arrows).forEach((arrow) => { arrow.disabled = !live || m.solved; });
    };
    return sh;
  }

  function buildNumber(module, index) {
    const sh = shell(module, index);
    sh.root.append(n("b", "out-num", module.zh));
    const form = n("div", "out-nf");
    const input = n("input");
    input.type = "text";
    input.inputMode = "numeric";
    input.maxLength = 3;
    input.placeholder = "00";
    input.setAttribute("aria-label", "Число цифрами");
    input.value = S.c.local[`number${index}`] || "";
    input.addEventListener("input", () => {
      input.value = input.value.replace(/\D/g, "").slice(0, 3);
      S.c.local[`number${index}`] = input.value;
    });
    const submit = n("button", "btn btn-primary", "Ввести");
    submit.type = "button";
    submit.addEventListener("click", () => {
      if (!input.value) return;
      const value = Number(input.value);
      input.value = "";
      S.c.local[`number${index}`] = "";
      S.c.act("number", { module: index, value });
    });
    form.append(input, submit);
    sh.root.append(form);
    sh.update = (c, m, live) => { form.hidden = !live || m.solved; };
    return sh;
  }

  const BUILDERS = { wires: buildWires, keypad: buildKeypad, compass: buildCompass, number: buildNumber };

  function updateRack(c, live) {
    const { game } = c;
    const key = `${game.round}:${game.modules.map((m) => m.type).join()}`;
    if (key !== S.rackKey || !S.rack) {
      S.rackKey = key;
      S.rack = n("div", "out-rack");
      S.mods = game.modules.map((module, index) => BUILDERS[module.type](module, index));
      S.rack.append(...S.mods.map((m) => m.root));
    }
    S.rack.classList.toggle("is-live", live);
    S.mods.forEach((sh, i) => {
      const module = game.modules[i];
      settle(sh, module);
      sh.update(c, module, live);
    });
    return S.rack;
  }

  // --- вход --------------------------------------------------------------------

  /* opts.rack — показывать ли модули (техник и итог); эксперты видят только табло. */
  function draw(c, opts) {
    S.c = c;
    if (!S.hud) S.hud = buildHud();
    watchStrikes(c.game);
    updateHud(c);
    const parts = [S.hud.root];
    if (opts && opts.rack && c.game.modules) parts.push(updateRack(c, c.game.phase === "defuse"));
    return parts;
  }

  function drop() {
    const r = room();
    if (r) { r.removeAttribute("data-pressure"); r.classList.remove("out-hit"); }
    S.strikeRound = null;
    S.rackKey = "";
  }

  window.ZhidaoOutageStage = { draw, drop, pressure };
}());
