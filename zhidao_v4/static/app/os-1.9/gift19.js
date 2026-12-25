"use strict";

// Подарочный код и отбой — всплывающие сообщения «брифингом» (welcome19.js);
// у вожатого — окно запуска кода. Правила и начисление — на сервере (gift.py).

window.Gift19 = (() => {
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
  const done = () => button("w19-btn primary", "ЗАКРЫТЬ", () => window.Welcome19.close());

  // Участник: ввести услышанный код.
  function ask(context, gift) {
    const form = node("form", "g19-enter"), input = node("input"), take = node("button", "w19-btn primary", "ЗАБРАТЬ ★");
    input.name = "code";
    input.required = true;
    input.maxLength = 40;
    input.autocomplete = "off";
    input.setAttribute("aria-label", "Код");
    input.placeholder = "КОД";
    take.type = "submit";
    form.append(input, take);
    const view = window.Welcome19.popup({ label: "Подарочный код", who: "mu", pose: "code", nodes: gift && gift.claimed ? [done()] : [form] },
      !gift ? "Сейчас активного кода нет. Знаешь код — вводи, проверю." :
        gift.claimed ? "Этот код у тебя уже есть. Жди следующий." :
          `Стоп. Код активен: ${gift.reward} ★, осталось наград — ${gift.left}. Кто слышал — вводи. Быстро!`);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      take.disabled = true;
      try {
        const result = await context.claim(input.value);
        if (!view.alive()) return;
        if (!result.replayed) window.Sound19?.play(result.stars===1?'star':'stars');
        view.say(`Принято! +${result.stars} ★ на твой счёт.`);
        view.set(done());
      } catch (error) {
        if (!view.alive()) return;
        take.disabled = false;
        view.say(error?.detail || "Нет связи. Попробуй ещё раз.");
      }
    });
  }

  async function enter(context) {
    let gift = null;
    try { gift = (await context.load()).active; } catch {}
    ask(context, gift);
  }

  const NIGHT = [
    "Так-так, кто это не спит? Телефон под подушку — звёзды до утра никуда не денутся.",
    "Уже отбой. Завтра большой день, а выспавшимся в нём везёт больше.",
    "Я всё вижу: экран светится. Спокойной ночи!",
    "Рейтинг подождёт, магазин тоже. Глазам пора отдыхать.",
  ];
  function curfew() {
    window.Welcome19.popup({ label: "Отбой", who: "asya", pose: "calm",
      nodes: [button("w19-btn primary", "СПОКОЙНОЙ НОЧИ", () => window.Welcome19.close())] },
    NIGHT[Math.floor(Math.random() * NIGHT.length)]);
  }

  // Запас капсул полон: следующая попытка сгорела бы молча.
  function full() {
    window.Welcome19.popup({ label: "Запас капсул полон", who: "xiaozhi", nodes: [
      button("w19-btn primary", "ОТКРЫТЬ КАПСУЛЫ", () => { window.Welcome19.close(); window.openPanel?.("cases"); }),
      button("w19-btn", "ПОТОМ", () => window.Welcome19.close())] },
    "Внимание: запас капсул полон, 7 из 7. Открой хотя бы одну — иначе новые попытки пропадут.");
  }

  // Сезон завершён: раздел закрыт, но итоги и рейтинг остались.
  function over(name, recap) {
    const bye = button("w19-btn" + (recap ? "" : " primary"), "ПОНЯТНО", () => window.Welcome19.close());
    window.Welcome19.popup({ label: "Поездка завершена", who: "xiaozhi", nodes: recap
      ? [button("w19-btn primary", "МОИ ИТОГИ", () => { window.Welcome19.close(); recap(); }), bye] : [bye] },
    (name ? "Раздел «" + name + "» закрыт: п" : "П") + "оездка завершена. Рейтинг и пропуск остались на месте.");
  }

  // ── Окно вожатого ──
  const dialog = document.createElement("dialog");
  dialog.id = "gift19";
  dialog.setAttribute("aria-label", "Подарочный код");
  document.body.append(dialog);
  dialog.addEventListener("click", (event) => event.stopPropagation());
  let context = null, data = null, note = "", busy = false, ticket = 0, timer = 0;
  const draft = { reward: "10", places: "10", minutes: "10", code: "" };

  async function act(call, said) {
    if (busy) return;
    const mine = ticket;
    busy = true;
    note = "";
    try {
      const next = await call();
      if (mine !== ticket) return;
      data = next;
      note = said || "";
    } catch (error) {
      if (mine !== ticket) return;
      note = error?.detail || "Нет связи. Попробуйте ещё раз.";
    }
    busy = false;
    paint();
  }

  function form() {
    const box = node("form", "l19-form");
    box.append(node("b", "", "Новый код"));
    for (const [name, label, type, max] of [["reward", "Звёзд каждому", "number", "50"], ["places", "Сколько детей успеют", "number", "200"],
      ["minutes", "Минут действует", "number", "180"], ["code", "Свой код (можно пусто)", "text", ""]]) {
      const row = node("label", "", label), input = node("input");
      input.type = type;
      input.name = name;
      if (type === "number") { input.min = "1"; input.max = max; input.required = true; } else input.maxLength = 20;
      input.value = draft[name];
      input.addEventListener("input", () => { draft[name] = input.value; });
      row.append(input);
      box.append(row);
    }
    const submit = node("button", "l19-go", "Запустить код");
    submit.type = "submit";
    box.append(submit);
    box.addEventListener("submit", (event) => {
      event.preventDefault();
      act(() => context.start({ reward: Number(draft.reward), places: Number(draft.places),
        minutes: Number(draft.minutes), code: draft.code }), "Код запущен. Объявите его вслух.");
      draft.code = "";
    });
    return box;
  }

  function paint() {
    const head = node("header"), close = button("l19-close", "×", () => dialog.close());
    close.setAttribute("aria-label", "Закрыть");
    head.append(node("small", "", "礼物 · ПОДАРОЧНЫЙ КОД"), close);
    const body = node("div", "l19-body");
    if (note) body.append(node("p", "l19-note said", note));
    if (!data) body.append(node("p", "l19-note", note ? "" : "Открываем…"));
    else {
      const now = data.active;
      if (now) {
        const card = node("div", "g19-now");
        card.append(node("small", "", "Объявите вслух"), node("strong", "", now.code),
          node("span", "", `${now.reward} ★ · забрали ${now.taken} из ${now.places} · осталось ${Math.ceil(now.seconds_left / 60)} мин`),
          button("l19-x", "Остановить", () => act(() => context.stop(), "Код остановлен.")));
        body.append(card);
      }
      if (!now) body.append(form());          // второй код поверх первого обрывал бы первый
      if (data.history.length) {
        const list = node("ul");
        for (const item of data.history) {
          const row = node("li");
          row.append(node("div", "l19-slot", `${item.code} · ${item.reward} ★ · забрали ${item.taken} из ${item.places}`));
          list.append(row);
        }
        body.append(node("h3", "", "Прошлые коды"), list);
      }
    }
    const focused = dialog.contains(document.activeElement) && document.activeElement.name;
    dialog.replaceChildren(head, body);
    if (focused) dialog.querySelector(`[name="${focused}"]`)?.focus();
  }

  function panel(next) {
    ticket += 1;
    context = next;
    data = null;
    note = "";
    busy = false;
    if (!dialog.open) dialog.showModal();
    paint();
    act(() => context.load());
    clearInterval(timer);
    // Пока код идёт, вожатый видит, сколько уже забрали.
    timer = setInterval(() => {
      if (!dialog.open) return clearInterval(timer);
      if (data?.active && !document.hidden && !dialog.contains(document.activeElement?.closest?.("form"))) act(() => context.load());
    }, 5000);
  }
  dialog.addEventListener("close", () => { ticket += 1; clearInterval(timer); });
  function close() {
    if (dialog.open) dialog.close();
  }

  return { enter, ask, curfew, full, over, panel, close };
})();
