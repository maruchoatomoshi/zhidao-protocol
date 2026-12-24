"use strict";

// Итоги поездки слайдами: по одному крупному числу на экран. Все цифры считает
// сервер (pulse.py, GET /api/v4/seasons/{id}/recap).

window.Recap19 = (() => {
  const dialog = document.createElement("dialog");
  dialog.id = "recap19";
  dialog.setAttribute("aria-label", "Итоги поездки");
  document.body.append(dialog);
  dialog.addEventListener("click", (event) => event.stopPropagation());
  let slides = [], step = 0, ticket = 0;
  dialog.addEventListener("close", () => { ticket += 1; });

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function button(className, text, action) {
    const b = node("button", className, text);
    b.type = "button";
    b.addEventListener("click", action);
    return b;
  }
  const plural = (n, one, few, many) =>
    n % 10 === 1 && n % 100 !== 11 ? one : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? few : many;

  // [надзаголовок, крупно, подпись, мелкая строка] — пустые разделы пропускаем.
  function build(d) {
    const list = [["海南 · ИТОГИ", d.name, "это была твоя поездка", "Листай дальше"]];
    list.push(["ЗВЁЗДЫ", `${d.earned} ★`, "заработано за поездку", d.spent ? `Из них потрачено: ${d.spent} ★` : "И ни одна не потрачена!"]);
    if (d.capsules) list.push(["КАПСУЛЫ", String(d.capsules), plural(d.capsules, "капсула открыта", "капсулы открыто", "капсул открыто"),
      d.best ? `Лучшая находка: ${d.best}` : ""]);
    if (d.games) list.push(["ИГРЫ", String(d.games), plural(d.games, "игра сыграна", "игры сыграно", "игр сыграно"),
      d.favorite ? `Любимая: ${d.favorite}` : ""]);
    if (d.diary_days) list.push(["ДНЕВНИК", String(d.diary_top), plural(d.diary_top, "день на три звезды", "дня на три звезды", "дней на три звезды"),
      `Всего оценок: ${d.diary_days}`]);
    list.push(["РЕЙТИНГ", `${d.rep} REP`, "набрано за смену", d.place ? `${d.place}-е место в общем рейтинге` : ""]);
    list.push(["再见！", "До встречи!", "Спасибо, что эта поездка была с тобой.", d.season]);
    return list;
  }

  function paint() {
    const [kicker, big, label, small] = slides[step];
    const bar = node("div", "r19-bar");
    slides.forEach((_, i) => bar.append(node("i", i <= step ? "on" : "")));
    const close = button("r19-close", "×", () => dialog.close());
    close.setAttribute("aria-label", "Закрыть");
    const card = node("div", "r19-card");
    card.setAttribute("aria-live", "polite");
    card.append(node("small", "", kicker), node("strong", big.length > 9 ? "long" : "", big), node("b", "", label), node("span", "", small));
    const foot = node("div", "r19-foot");
    const back = button("r19-back", "‹ Назад", () => { step -= 1; paint(); });
    back.disabled = step === 0;
    foot.append(back, step < slides.length - 1
      ? button("r19-next", "Дальше ›", () => { step += 1; paint(); })
      : button("r19-next", "Закрыть", () => dialog.close()));
    dialog.dataset.tone = String(step % 4);
    dialog.replaceChildren(bar, close, card, foot);
    foot.lastChild.focus();
  }

  async function open(context) {
    const mine = ++ticket;
    if (!dialog.open) dialog.showModal();
    dialog.replaceChildren(node("p", "r19-wait", "Считаем…"), button("r19-close", "×", () => dialog.close()));
    try {
      const data = await context.load();
      if (mine !== ticket) return;
      slides = build(data);
      step = 0;
      paint();
    } catch (error) {
      if (mine !== ticket) return;
      dialog.querySelector(".r19-wait").textContent = error?.detail || "Нет связи. Попробуй позже.";
    }
  }
  function close() {
    if (dialog.open) dialog.close();
  }

  return { open, close };
})();
