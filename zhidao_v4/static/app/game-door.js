/* Единый «вход в игру»: баннер состояния, одна фраза, три факта, «как это работает».
   Возвращает узлы; кнопку действия добавляет вызывающий код (она зависит от игры). */
(function () {
  "use strict";

  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }

  function banner(state, title, sub) {
    const box = node("div", `door-state is-${state === "open" ? "open" : "closed"}`);
    box.setAttribute("role", "status");
    const dot = node("span", "door-dot");
    dot.setAttribute("aria-hidden", "true");
    dot.textContent = state === "open" ? "✓" : "⏳";
    const text = node("span", "door-state-text");
    text.append(node("b", null, title));
    if (sub) text.append(node("small", null, sub));
    box.append(dot, text);
    return box;
  }

  // opts: { state, title, sub, pitch, facts[], steps[], prizes[{stars,rep}], note }
  function build(opts) {
    const parts = [banner(opts.state, opts.title, opts.sub)];
    if (opts.pitch) parts.push(node("p", "door-pitch", opts.pitch));
    if (opts.facts && opts.facts.length) {
      const row = node("ul", "door-facts");
      opts.facts.forEach((text) => row.append(node("li", null, text)));
      parts.push(row);
    }
    if (opts.steps && opts.steps.length) {
      const card = node("section", "door-how");
      card.append(node("h3", null, "Как это работает"));
      const list = node("ol", "door-steps");
      opts.steps.forEach((text) => list.append(node("li", null, text)));
      card.append(list);
      if (opts.prizes && opts.prizes.length) {
        const prizes = node("ul", "door-prizes");
        prizes.setAttribute("aria-label", "Призы");
        opts.prizes.forEach((p, i) => {
          const li = node("li", `is-place-${i + 1}`);
          li.append(node("b", null, `${i + 1} место`), node("span", null, `${p.stars}★ · ${p.rep} REP`));
          prizes.append(li);
        });
        card.append(prizes);
      }
      if (opts.note) card.append(node("p", "door-note", opts.note));
      parts.push(card);
    }
    return parts;
  }

  window.ZhidaoGameDoor = { build, banner, node };
})();
