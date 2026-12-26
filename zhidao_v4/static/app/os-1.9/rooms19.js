"use strict";

// Комнаты: вожатый отмечает детей галочками, пишет номер и селит. Правила и
// проверки — на сервере (dorm.py); ребёнок видит свою комнату в пропуске.

window.Rooms19 = (() => {
  const dialog = document.createElement("dialog");
  dialog.id = "rooms19";
  dialog.setAttribute("aria-label", "Комнаты");
  document.body.append(dialog);
  dialog.addEventListener("click", (event) => event.stopPropagation());
  let context = null, data = null, note = "", busy = false, ticket = 0, room = "", picked = new Set();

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

  async function act(call, done) {
    if (busy) return;
    const mine = ticket;
    busy = true;
    note = "";
    paint();
    try {
      const next = await call();
      if (mine !== ticket) return;
      data = next;
      const waiting = new Set(data.loose.map((one) => one.id));
      picked = new Set([...picked].filter((id) => waiting.has(id)));
      if (done) { note = done; room = ""; }
    } catch (error) {
      if (mine !== ticket) return;
      note = error?.detail || "Нет связи. Попробуйте ещё раз.";
    }
    busy = false;
    paint();
  }

  function people(n) {
    const tail = n % 10, teen = n % 100 > 10 && n % 100 < 20;
    return `${n} ${!teen && tail === 1 ? "человек" : !teen && tail > 1 && tail < 5 ? "человека" : "человек"}`;
  }

  // Подпись кнопки зависит от галочек и номера; список при этом не перерисовываем.
  function form() {
    const box = node("form", "r19-form"), list = node("div", "r19-loose");
    box.append(node("b", "", `Без комнаты · ${data.loose.length}`));
    const go = button("r19-go", "", () => {});
    go.type = "submit";
    const label = () => {
      go.textContent = picked.size ? `Поселить · ${picked.size}` : "Отметьте детей";
      go.disabled = busy || !picked.size || !room.trim();
    };
    for (const one of data.loose) {
      const row = node("label"), tick = node("input"), who = node("span", "", one.name);
      tick.type = "checkbox";
      tick.checked = picked.has(one.id);
      tick.addEventListener("change", () => { picked[tick.checked ? "add" : "delete"](one.id); label(); });
      if (one.squad) who.append(node("small", "", one.squad));
      row.append(tick, who);
      list.append(row);
    }
    const input = node("input", "r19-room");
    input.value = room;
    input.maxLength = 12;
    input.placeholder = "№ комнаты";
    input.autocomplete = "off";
    input.setAttribute("aria-label", "Номер комнаты");
    input.addEventListener("input", () => { room = input.value; label(); });
    label();
    box.append(list, input, go);
    box.addEventListener("submit", (event) => {
      event.preventDefault();
      const ids = [...picked], where = room.replace(/№/g, "").trim();
      act(() => context.place(ids, where), `Комната ${where}: заселили, ${people(ids.length)}.`);
    });
    return box;
  }

  function roomCard(one) {
    const card = node("li"), head = node("div", "r19-head");
    head.append(node("strong", "", one.room), node("span", "", people(one.people.length)));
    if (data.open && data.loose.length) {
      head.append(button("r19-more", "＋ Сюда", () => { room = one.room; note = ""; paint(); dialog.scrollTop = 0; }));
    }
    card.append(head);
    for (const who of one.people) {
      const line = node("div", "r19-who"), name = node("span", "", who.name);
      if (who.squad) name.append(node("small", "", who.squad));
      line.append(name);
      if (data.open) {
        const out = button("r19-out", "Убрать", () => act(() => context.place([who.id], null), `${who.name} снова без комнаты.`));
        out.setAttribute("aria-label", `Убрать из комнаты ${one.room}: ${who.name}`);
        line.append(out);
      }
      card.append(line);
    }
    return card;
  }

  function paint() {
    const scroll = dialog.scrollTop, inner = dialog.querySelector(".r19-loose")?.scrollTop || 0;
    const head = node("header"), close = button("r19-close", "×", () => dialog.close());
    close.disabled = false;
    close.setAttribute("aria-label", "Закрыть");
    head.append(node("small", "", "宿舍 · КОМНАТЫ"), close);
    const body = node("div", "r19-body");
    if (!data) {
      body.append(node("p", "r19-note", note || "Открываем…"));
      if (note) body.append(button("r19-go", "Повторить", () => load()));
    } else {
      body.append(node("p", "r19-note", !data.open ? "Поездка закрыта: комнаты больше не меняются." :
        data.live ? "Дети сразу видят свою комнату и соседей в пропуске. Чужие комнаты им не видны." :
          "Дети увидят комнаты, когда поездка начнётся. Пока можно спокойно переставлять."));
      if (note) body.append(node("p", "r19-note said", note));
      if (data.open && data.loose.length) body.append(form());
      if (data.rooms.length) {
        const list = node("ul");
        list.append(...data.rooms.map(roomCard));
        body.append(node("h3", "", `Комнат занято · ${data.rooms.length}`), list);
      } else if (!data.loose.length) body.append(node("p", "r19-note", "В поездке пока нет детей."));
    }
    dialog.replaceChildren(head, body);
    dialog.scrollTop = scroll;
    const loose = dialog.querySelector(".r19-loose");
    if (loose) loose.scrollTop = inner;
  }

  function load() { act(() => context.load()); }

  function open(next) {
    ticket += 1;
    context = next;
    data = null;
    busy = false;
    note = room = "";
    picked = new Set();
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
