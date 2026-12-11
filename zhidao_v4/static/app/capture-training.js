"use strict";

/* Тренировка «Захват кампуса»: учебная схема из шести точек, захват, укрепление,
   пробой чужой точки и складчина на щит. Всё считается здесь, в браузере: на
   сервер ничего не уходит, ★ и REP не меняются, GPS не просится. Схема —
   условная и НЕ карта кампуса: точки названы буквами и стоят как попало. */

(function () {
  const $ = (id) => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const FACTIONS = {
    azure: { ru: "Лазурные", color: "#2b8cff" },
    crimson: { ru: "Алые", color: "#ff4a5a" },
    gold: { ru: "Золотые", color: "#f0a800" },
  };
  const SPOTS = { A: [60, 50], B: [150, 36], C: [240, 62], D: [86, 150], E: [176, 138], F: [250, 160] };
  const WORDS = [
    ["笔", "bǐ", "ручка", ["игра", "огонь"]], ["网", "wǎng", "сеть", ["черепаха", "дерево"]],
    ["水", "shuǐ", "вода", ["гора", "рука"]], ["书", "shū", "книга", ["дверь", "чай"]],
    ["门", "mén", "дверь", ["лодка", "рыба"]], ["茶", "chá", "чай", ["окно", "мост"]],
  ];
  const STEPS = [
    "Это учебная схема: шесть точек, три фракции. Вы — Лазурные. Коснитесь ничьей серой точки A.",
    "Точку можно взять, только стоя рядом. Нажмите «Подойти» — в настоящей игре это делает ваш GPS (до 70 м от точки).",
    "Теперь «Захватить» и выберите верный перевод иероглифа. Ошибка — точка подождёт вас пару минут.",
    "Точка ваша! Теперь укрепите свою точку C: коснитесь её и ответьте на вопрос. Чем выше защита (до 3), тем труднее её отнять.",
    "Пробейте чужую: коснитесь точки B (Алые, защита 2) и нажмите «Пробить защиту». Каждый верный ответ снимает уровень, с первого она переходит к вам.",
    "Защитите добычу: вложите ★ в щит точки B. Щит копит вся фракция складчиной — когда копилка полна, чужие 30 минут не пробьют точку.",
    "Готово! Вы взяли, укрепили, перехватили и защитили. В игре ещё есть дуэли 1 на 1 с другой фракцией и очки за удержание в окна 10–12 и 15–18.",
  ];
  let T = null;

  const node = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const svg = (tag, attrs) => { const n = document.createElementNS(NS, tag); Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, v)); return n; };
  const btn = (cls, text, fn) => { const b = node("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; };

  function fresh() {
    return {
      step: 0, selected: null, near: false, question: null, note: "", asked: 0, pool: 0, wordIndex: 0,
      points: {
        A: { owner: null, level: 0 }, B: { owner: "crimson", level: 2 }, C: { owner: "azure", level: 1 },
        D: { owner: null, level: 0 }, E: { owner: "gold", level: 1 }, F: { owner: null, level: 0 }, },
      shield: false,
    };
  }

  function ask(action) {
    const w = WORDS[T.wordIndex++ % WORDS.length];
    const correct = T.wordIndex % 3;                 // верный вариант — каждый раз на другом месте
    const options = w[3].slice();
    options.splice(correct, 0, w[2]);
    T.question = { action, zh: w[0], pinyin: w[1], options, answer: correct };
  }

  function answer(index) {
    const q = T.question;
    const p = T.points[T.selected];
    if (index !== q.answer) { T.note = "Неверно. В игре точка подождёт вас 3 минуты — здесь можно сразу попробовать ещё раз."; T.question = null; draw(); return; }
    T.question = null;
    T.note = "";
    if (q.action === "capture") { p.owner = "azure"; p.level = 1; if (T.step === 2) T.step = 3; }
    else if (q.action === "reinforce") { p.level = Math.min(3, p.level + 1); if (T.step === 3 && T.selected === "C") T.step = 4; }
    else if (q.action === "attack") {
      if (p.level <= 1) { p.owner = "azure"; p.level = 1; T.note = "Точка перехвачена!"; if (T.step === 4) T.step = 5; }
      else { p.level -= 1; T.note = "Защита пробита — ещё немного"; }
    }
    draw();
  }

  function pool(amount) {
    T.pool = Math.min(15, T.pool + amount);
    if (T.pool >= 15) { T.shield = true; T.note = "Копилка полна — щит включён на 30 минут!"; if (T.step === 5) T.step = 6; }
    draw();
  }

  function drawMap() {
    const map = svg("svg", { viewBox: "0 0 300 200", class: "ct-map", role: "img", "aria-label": "Учебная схема из шести точек" });
    Object.entries(SPOTS).forEach(([code, [x, y]]) => {
      const p = T.points[code];
      const f = p.owner ? FACTIONS[p.owner] : null;
      const g = svg("g", { class: `capture-point${code === T.selected ? " is-selected" : ""}${p.owner === "azure" ? " is-mine" : ""}${code === "B" && T.shield ? " is-shielded" : ""}`,
        transform: `translate(${x} ${y})`, tabindex: "0", role: "button", "aria-label": `Точка ${code}: ${f ? `${f.ru}, защита ${p.level}` : "ничья"}` });
      g.style.setProperty("--faction", f ? f.color : "#8a9aa6");
      const hex = (r) => `M0 ${-r} L${(r * 0.866).toFixed(1)} ${-r / 2} L${(r * 0.866).toFixed(1)} ${r / 2} L0 ${r} L${(-r * 0.866).toFixed(1)} ${r / 2} L${(-r * 0.866).toFixed(1)} ${-r / 2}Z`;
      const crest = { azure: "M0 -7 L7 0 L0 7 L-7 0Z", crimson: "M0 -7 L8 6 L-8 6Z", gold: "M0 -7 A7 7 0 1 1 0 7 A7 7 0 1 1 0 -7Z" };
      const shape = svg("g", { class: "capture-shape", transform: "scale(1.25)" });
      shape.append(svg("circle", { class: "capture-glow", r: "21" }));
      if (code === "B" && T.shield) shape.append(svg("path", { class: "capture-ring", d: hex(19) }));
      shape.append(svg("path", { class: "capture-core", d: hex(15) }));
      if (p.owner) {
        shape.append(svg("path", { class: "capture-crest", d: crest[p.owner] || crest.azure }));
        const row = svg("g", { class: "capture-pips", transform: "translate(-10 21)" });
        for (let i = 0; i < 3; i += 1) row.append(svg("rect", { class: `capture-pip${i < p.level ? " is-on" : ""}`, x: String(i * 10 - 3.5), y: "-2.5", width: "7", height: "4.5" }));
        shape.append(row);
      } else {
        shape.append(svg("path", { class: "capture-crest is-empty", d: "M-4 -1 H4 V1 H-4Z" }));
        const label = svg("text", { class: "capture-level", y: "29", "text-anchor": "middle" });
        label.textContent = code;
        shape.append(label);
      }
      g.append(shape);
      const select = () => { T.selected = code; T.near = false; T.question = null; T.note = ""; if (T.step === 0 && code === "A") T.step = 1; draw(); };
      g.addEventListener("click", select);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(); } });
      map.append(g);
    });
    return map;
  }

  function drawSheet() {
    const box = node("div", "ct-sheet");
    if (!T.selected) { box.append(node("p", "capture-meta", "Коснитесь точки на схеме.")); return box; }
    const code = T.selected, p = T.points[code];
    const f = p.owner ? FACTIONS[p.owner] : null;
    box.append(node("b", "capture-title", `Точка ${code}`),
      node("p", "capture-owner", f ? `${f.ru} · защита ${"◆".repeat(p.level)}${"◇".repeat(3 - p.level)}` : "Ничья — захватите первыми"));
    if (T.question) {
      const q = node("div", "capture-question");
      q.append(node("span", "capture-drain"), node("b", "capture-hanzi", T.question.zh), node("p", "capture-pinyin", T.question.pinyin), node("p", "capture-meta", "Что это значит?"));
      const options = node("div", "capture-options");
      T.question.options.forEach((text, i) => options.append(btn("btn btn-secondary", text, () => answer(i))));
      q.append(options);
      box.append(q);
      return box;
    }
    const mine = p.owner === "azure";
    const actions = node("div", "capture-actions");
    if (!T.near) {
      box.append(node("p", "capture-distance", "До точки 140 м · идите на север"));
      actions.append(btn("btn btn-primary", "Подойти", () => { T.near = true; if (T.step === 1) T.step = 2; draw(); }));
    } else {
      box.append(node("p", "capture-distance is-near", "Вы на месте: до точки 12 м — в бой!"));
      const label = !p.owner ? "Захватить" : mine ? "Укрепить" : "Пробить защиту";
      const action = !p.owner ? "capture" : mine ? "reinforce" : "attack";
      const go = btn("btn btn-primary", label, () => { ask(action); draw(); });
      go.disabled = (mine && p.level >= 3) || (action === "attack" && code === "B" && T.shield);
      actions.append(go);
    }
    box.append(actions);
    if (code === "B" && T.step >= 5) {
      const ab = node("div", "capture-ability");
      ab.append(node("b", "capture-ability-title", "🛡 Щит · 15★ · 30 мин"), node("small", null, "Копит вся фракция. Чужие не пробьют точку."),
        node("span", "capture-score-value", `${T.pool}/15★`));
      const row = node("div", "capture-actions");
      row.append(btn("btn btn-secondary", "+5★", () => pool(5)), btn("btn btn-secondary", "Весь остаток", () => pool(15 - T.pool)));
      ab.append(row);
      box.append(ab);
    }
    if (T.note) box.append(node("p", "case-message", T.note));
    return box;
  }

  /* Куда сейчас смотреть: подсказка показывает пальцем на нужный шаг, а не пишет «нажмите там-то». */
  function targetFor() {
    const dialog = $("captureTraining");
    const spot = (code) => dialog.querySelector(`g.capture-point[aria-label^="Точка ${code}:"]`);
    const need = (code) => (T.selected === code ? null : spot(code));
    if (T.question) return ".capture-question .capture-options";
    const step = T.step;
    if (step === 0) return spot("A");
    if (step === 1 || step === 2) return [!T.near ? { text: "Подойти" } : { text: "Захватить" }];
    if (step === 3) return need("C") || (!T.near ? { text: "Подойти" } : { text: "Укрепить" });
    if (step === 4) return need("B") || (!T.near ? { text: "Подойти" } : { text: "Пробить защиту" });
    if (step === 5) return need("B") || [{ text: "Весь остаток" }, { text: "+5★" }];
    return { text: "Закончить тренировку" };
  }

  function draw() {
    const body = $("captureTrainingBody");
    if (!body) return;
    const done = T.step >= 6;
    const total = Object.values(T.points).filter((p) => p.owner === "azure").length;
    body.replaceChildren(drawMap(), drawSheet(),
      node("p", "capture-meta", `Ваши точки: ${total} · ★ и REP не меняются, на сервер ничего не уходит`));
    if (done) body.append(btn("btn btn-primary", "Закончить тренировку", close));
    if (window.ZhidaoCoach) {
      const dialog = $("captureTraining");
      window.ZhidaoCoach.show({
        key: `capture:${T.step}:${T.selected || "-"}:${T.near ? 1 : 0}:${T.question ? 1 : 0}`,
        host: dialog, root: dialog, badge: "ТРЕНИРОВКА", portrait: "./assets/guide/julia-explaining.png",
        step: Math.min(T.step + 1, 7), total: 7,
        text: T.question ? "Выберите верный перевод иероглифа. Ошибка — просто ещё раз." : STEPS[T.step],
        target: T.question ? null : targetFor, startCollapsed: Boolean(T.question),
        quit: done ? "" : "Выйти", onQuit: close,
      });
    }
  }

  function open() {
    T = fresh();
    const dialog = $("captureTraining");
    if (!dialog) return;
    draw();
    if (!dialog.open) dialog.showModal();
  }
  function close() { T = null; if (window.ZhidaoCoach) window.ZhidaoCoach.hide(); $("captureTraining")?.close(); }

  $("captureTraining")?.addEventListener("close", () => { T = null; if (window.ZhidaoCoach) window.ZhidaoCoach.hide(); });
  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-capture-train]")) open();
    if (event.target.closest("[data-capture-train-close]")) close();
  });
})();
