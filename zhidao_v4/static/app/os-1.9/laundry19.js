"use strict";

// Стирка: участник занимает место на время, которое задал вожатый; вожатый там
// же добавляет и убирает время и видит, кто записан. Все правила — на сервере
// (laundry.py).

window.Laundry19 = (() => {
  const dialog = document.createElement("dialog");
  dialog.id = "laundry19";
  dialog.setAttribute("aria-label", "Стирка");
  document.body.append(dialog);
  dialog.addEventListener("click", (event) => event.stopPropagation());
  let context = null, data = null, note = "", busy = false, armed = null, ticket = 0, draft = null;

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function button(className, text, action) {
    const b = node("button", className, text);
    b.type = "button";
    b.disabled = busy;
    b.addEventListener("click", action);
    return b;
  }
  function dayName(day) {
    if (day === data.today) return "Сегодня";
    return new Date(`${day}T00:00:00`).toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" });
  }

  async function act(call, done) {
    if (busy) return;
    const mine = ticket;
    busy = true;
    note = "";
    armed = null;
    paint();
    try {
      const next = await call();
      if (mine !== ticket) return;
      data = next;
      note = done || "";
    } catch (error) {
      if (mine !== ticket) return;
      note = error?.detail || "Нет связи. Попробуй ещё раз.";
    }
    busy = false;
    paint();
  }

  // Форма вожатого: то, что набрано, не пропадает при перерисовке.
  function form() {
    const first = data.first && data.first > data.today ? data.first : data.today;
    draft = draft || { day: first, time: "19:00", places: "2", days: "1" };
    const box = node("form", "l19-form");
    box.append(node("b", "", "Добавить время"));
    for (const [name, label, type, extra] of [["day", "День", "date", { min: data.today, max: data.last || "" }],
      ["time", "Время", "time", {}], ["places", "Машин (мест)", "number", { min: "1", max: "20" }],
      ["days", "Дней подряд", "number", { min: "1", max: "31" }]]) {
      const row = node("label", "", label), input = node("input");
      input.type = type;
      input.name = name;
      input.required = true;
      for (const [key, value] of Object.entries(extra)) if (value) input[key] = value;
      input.value = draft[name];
      input.addEventListener("input", () => { draft[name] = input.value; });
      row.append(input);
      box.append(row);
    }
    const submit = button("l19-go", "Добавить", () => {});
    submit.type = "submit";
    box.append(submit);
    box.addEventListener("submit", (event) => {
      event.preventDefault();
      act(() => context.add({ day: draft.day, time: draft.time, places: Number(draft.places), days: Number(draft.days) }),
        "Время добавлено.");
    });
    return box;
  }

  function slotRow(slot, staff, booked) {
    const row = node("li", slot.mine ? "mine" : ""), free = slot.places - slot.taken;
    const head = node("div", "l19-slot");
    head.append(node("strong", "", slot.starts),
      node("span", "", staff ? `занято ${slot.taken} из ${slot.places}` :
        slot.mine ? "твоё место" : free > 0 ? `свободно ${free} из ${slot.places}` : "мест нет"));
    row.append(head);
    if (staff) {
      for (const who of slot.names) {
        const line = node("div", "l19-who", who.name);
        line.append(button("l19-x", armed === `who${slot.id}-${who.id}` ? "Точно снять?" : "Снять", () => {
          if (armed !== `who${slot.id}-${who.id}`) { armed = `who${slot.id}-${who.id}`; return paint(); }
          act(() => context.cancel(slot.id, who.id), "Запись снята.");
        }));
        row.append(line);
      }
      row.append(button("l19-x", armed === `slot${slot.id}` ? "Точно удалить время?" : "Удалить время", () => {
        if (armed !== `slot${slot.id}`) { armed = `slot${slot.id}`; return paint(); }
        act(() => context.remove(slot.id), "Время удалено.");
      }));
    } else if (slot.mine) {
      row.append(button("l19-cancel", "Отменить запись", () => act(() => context.cancel(slot.id), "Запись отменена.")));
    } else if (free > 0 && !booked && data.open) {
      row.append(button("l19-go", "Записаться", () => act(() => context.book(slot.id), "Готово, место за тобой.")));
    }
    return row;
  }

  function paint() {
    const scroll = dialog.scrollTop;
    const head = node("header");
    const close = button("l19-close", "×", () => dialog.close());
    close.disabled = false;
    close.setAttribute("aria-label", "Закрыть");
    head.append(node("small", "", "洗衣 · СТИРКА"), close);
    const body = node("div", "l19-body");
    if (!data) {
      body.append(node("p", "l19-note", note || "Открываем…"));
      if (note) body.append(button("l19-go", "Повторить", () => load()));
    } else {
      const staff = data.manage && !context.asParticipant;
      const booked = data.slots.some((slot) => slot.mine && !slot.past);
      body.append(node("p", "l19-note", staff ? "Время задаёте вы. Дети видят только свободные места." :
        !data.open ? "Запись откроется, когда начнётся поездка." :
          booked ? "У тебя есть запись. Отмени её, если хочешь выбрать другое время." :
            "Выбери время. Записаться можно только на одно, пока оно не прошло."));
      if (note) body.append(node("p", "l19-note said", note));
      if (staff) body.append(form());
      const shown = data.slots.filter((slot) => staff || !slot.past);
      if (!shown.length) body.append(node("p", "l19-note", staff ? "Время ещё не добавлено." : "Вожатый ещё не назначил время стирки."));
      let day = null, list = null;
      for (const slot of shown) {
        if (slot.day !== day) {
          day = slot.day;
          list = node("ul");
          body.append(node("h3", "", dayName(day)), list);
        }
        list.append(slotRow(slot, staff, booked));
      }
    }
    dialog.replaceChildren(head, body);
    dialog.scrollTop = scroll;
  }

  function load() {
    note = "";
    act(() => context.load());
  }

  function open(next) {
    ticket += 1;
    context = next;
    data = null;
    draft = null;
    busy = false;
    armed = null;
    note = "";
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    load();
  }
  function close() {
    ticket += 1;
    if (dialog.open) dialog.close();
  }

  return { open, close };
})();
