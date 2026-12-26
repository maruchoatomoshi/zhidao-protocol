"use strict";

// «Досье»: что участник успел за смену. Все цифры считает сервер (pulse.py,
// GET /api/v4/seasons/{id}/dossier) -- те же, что в итогах поездки.

window.Dossier19 = (() => {
  const dialog = document.createElement("dialog");
  dialog.id = "dossier19";
  dialog.setAttribute("aria-label", "Досье");
  document.body.append(dialog);
  dialog.addEventListener("click", (event) => event.stopPropagation());
  let ticket = 0;
  dialog.addEventListener("close", () => { ticket += 1; dialog.replaceChildren(); });

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  const plural = (n, one, few, many) =>
    n % 10 === 1 && n % 100 !== 11 ? one : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? few : many;
  const moving = () => window.ZhidaoMotion ? window.ZhidaoMotion.enabled()
    : !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Число набегает от нуля: видно, что это накоплено.
  function count(target, value) {
    target.textContent = String(value);
    if (!moving() || value < 2) return;
    const start = performance.now();
    const step = (now) => {
      if (!target.isConnected) return;
      const p = Math.min(1, (now - start) / 700);
      target.textContent = String(Math.round(value * (1 - (1 - p) ** 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    target.textContent = "0";
    requestAnimationFrame(step);
  }

  // [значок, цвет, число, подпись под числом, строка-подсказка]
  function tiles(d) {
    return [
      ["星", "gold", d.earned, `${plural(d.earned, "звезда", "звезды", "звёзд")} заработано`,
        d.spent ? `потрачено: ${d.spent} ★` : d.earned ? "пока не тратил(а)" : "за дневник, игры и приказы"],
      ["游", "blue", d.games, plural(d.games, "игра сыграна", "игры сыграно", "игр сыграно"),
        d.favorite ? `любимая: ${d.favorite}` : "первая ждёт на «Ивентах»"],
      ["宝", "violet", d.capsules, plural(d.capsules, "капсула открыта", "капсулы открыто", "капсул открыто"),
        d.best ? `лучшая находка: ${d.best}` : d.capsules ? "удача ещё впереди" : "пока ни одной"],
      ["记", "green", d.diary_days, `${plural(d.diary_days, "день", "дня", "дней")} дневника с оценкой`,
        d.diary_days ? `на три звезды: ${d.diary_top}` : "оценку ставит вожатый"],
    ];
  }

  function frame(name, body) {
    const head = node("header");
    const title = node("div");
    const zh = node("small", "", "档案 · ДОСЬЕ");
    title.append(zh, node("h2", "", name));
    const close = node("button", "d19-close", "×");
    close.type = "button";
    close.setAttribute("aria-label", "Закрыть досье");
    close.addEventListener("click", () => dialog.close());
    head.append(title, close);
    dialog.replaceChildren(head, body);
  }

  function show(name, data) {
    const body = node("div", "d19-body");
    body.append(node("p", "d19-season", data.season));
    const grid = node("ul", "d19-grid");
    const running = [];
    tiles(data).forEach(([zh, tone, value, label, hint]) => {
      const item = node("li", `d19-tile d19-${tone}`);
      const mark = node("i", "d19-mark", zh);
      mark.lang = "zh-Hans";
      mark.setAttribute("aria-hidden", "true");
      const big = node("b");
      item.append(mark, big, node("span", "", label), node("small", "", hint));
      running.push([big, value]);
      grid.append(item);
    });
    body.append(grid, node("p", "d19-note", "Считается с первого дня смены и видно только тебе."));
    frame(name, body);
    running.forEach(([big, value]) => count(big, value));
  }

  async function open(context) {
    const mine = ++ticket;
    if (!dialog.open) dialog.showModal();
    frame(context.name, node("p", "d19-wait", "Считаем…"));
    try {
      const data = await context.load();
      if (mine === ticket) show(context.name, data);
    } catch (error) {
      if (mine !== ticket) return;
      const box = node("div", "d19-wait");
      const again = node("button", "d19-again", "Ещё раз");
      again.type = "button";
      again.addEventListener("click", () => open(context));
      box.append(node("p", "", error?.detail || "Нет связи. Попробуй позже."), again);
      frame(context.name, box);
    }
  }
  function close() {
    if (dialog.open) dialog.close();
  }

  return { open, close };
})();
