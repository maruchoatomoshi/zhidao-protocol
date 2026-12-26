"use strict";

// «Добавить ребёнка»: вводится только имя, логин и цифровой пароль делает сервер,
// готовое сообщение копируется в переписку. Правила — на сервере (roster_api.py).

window.Add19 = (() => {
  const dialog = document.createElement("dialog");
  dialog.id = "add19";
  dialog.setAttribute("aria-label", "Добавить ребёнка");
  document.body.append(dialog);
  dialog.addEventListener("click", (event) => event.stopPropagation());
  let context = null, people = null, made = null, note = "", name = "", busy = false, twin = false, armed = null, ticket = 0;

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
  function message(kid) {
    return `${kid.name.split(" ")[0]}, это твой вход в ZHIDAO — приложение нашей поездки.\n` +
      `Открой: ${location.origin}/app/os-1.9/\nЛогин: ${kid.login}\nПароль: ${kid.password}\nЕсли открываешь внутри MAX и просят код — нажми «Войти по логину».\nНикому не показывай.`;
  }
  // В мини-приложении MAX буфер обмена бывает закрыт — тогда копируем по-старому.
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const box = node("textarea", "a19-hidden");
      box.value = text;
      dialog.append(box);
      box.select();
      let done = false;
      try { done = document.execCommand("copy"); } catch { done = false; }
      box.remove();
      return done;
    }
  }

  async function list() {
    const mine = ticket;
    try {
      const data = await context.list();
      if (mine !== ticket) return;
      people = data.people;
    } catch {
      if (mine !== ticket) return;
      note = "Список не открылся. Проверь связь.";
    }
    paint();
  }

  async function run(call, done) {
    if (busy) return;
    const mine = ticket;
    busy = true;
    note = "";
    armed = null;
    paint();
    try {
      const got = await call();
      if (mine !== ticket) return;
      busy = false;
      done(got);
      list();
    } catch (error) {
      if (mine !== ticket) return;
      busy = false;
      twin = error?.status === 409;
      note = typeof error?.detail === "string" ? error.detail : "Нет связи. Проверьте список ниже, прежде чем повторять.";
      if (!twin) list();
    }
    paint();
    dialog.scrollTop = 0;
  }
  const add = (again) => run(() => context.add(name.trim(), again), (kid) => {
    made = kid;
    name = "";
    twin = false;
  });

  function card() {
    const box = node("div", "a19-card");
    box.append(node("b", "", made.name));
    const text = node("p", "a19-message", message(made));
    const said = node("p", "a19-said");
    said.setAttribute("role", "status");
    const send = button("a19-go", "Скопировать сообщение", async () => {
      said.textContent = await copy(message(made)) ? "Скопировано. Вставьте в переписку с ребёнком." :
        "Не скопировалось: выделите текст выше пальцем.";
    });
    box.append(text, send, said);
    if (navigator.share) box.append(button("a19-blue", "Отправить через…", () => navigator.share({ text: message(made) }).catch(() => {})));
    box.append(node("small", "", "Пароль виден только сейчас. Потерялся — выдайте новый в списке."),
      button("a19-blue", "Следующий ребёнок", () => { made = null; paint(); dialog.querySelector("input")?.focus(); }));
    return box;
  }

  function form() {
    const box = node("form", "a19-form");
    const label = node("label", "", "Имя и фамилия (сначала имя)"), input = node("input");
    input.name = "kid";
    input.required = true;
    input.maxLength = 100;
    input.autocomplete = "off";
    input.autocapitalize = "words";
    input.placeholder = "Саша Иванов";
    input.value = name;
    input.addEventListener("input", () => {
      name = input.value;
      if (twin) { twin = false; note = ""; paint(); dialog.querySelector("input")?.focus(); }
    });
    label.append(input);
    const submit = button("a19-go", busy ? "Создаём…" : "Добавить", () => {});
    submit.type = "submit";
    box.append(label, submit);
    if (twin) box.append(button("a19-blue", "Это тёзка — всё равно добавить", () => add(true)));
    box.addEventListener("submit", (event) => {
      event.preventDefault();
      if (name.trim()) add(false);
    });
    return box;
  }

  function roster() {
    const box = node("div");
    box.append(node("h3", "", people ? `В поездке: ${people.length}` : "Открываем список…"));
    const rows = node("ul");
    for (const person of [...(people || [])].sort((a, b) => a.name.localeCompare(b.name, "ru"))) {
      const row = node("li"), who = node("div");
      who.append(node("strong", "", person.name), node("small", "", person.login + (person.locked ? " · вход заблокирован" : "")));
      const key = person.account_id;
      row.append(who, button("a19-x", armed === key ? "Старый перестанет работать. Точно?" : "Новый пароль", () => {
        if (armed !== key) { armed = key; return paint(); }
        run(() => context.reset(key), (kid) => { made = kid; });
      }));
      rows.append(row);
    }
    box.append(rows);
    return box;
  }

  function paint() {
    const scroll = dialog.scrollTop;
    const head = node("header");
    const close = button("a19-close", "×", () => dialog.close());
    close.disabled = false;
    close.setAttribute("aria-label", "Закрыть");
    head.append(node("small", "", "新同学 · ДОБАВИТЬ РЕБЁНКА"), close);
    const body = node("div", "a19-body");
    body.append(node("p", "a19-season", `Сезон: ${context.season}`));
    if (note) body.append(node("p", "a19-note", note));
    body.append(made ? card() : form(), roster());
    dialog.replaceChildren(head, body);
    dialog.scrollTop = scroll;
  }

  function open(next) {
    context = next;
    ticket += 1;
    people = made = armed = null;
    note = name = "";
    busy = twin = false;
    paint();
    dialog.showModal();
    list();
  }
  // Пароль не остаётся в окне после закрытия.
  dialog.addEventListener("close", () => { ticket += 1; made = null; dialog.replaceChildren(); });

  return { open, close: () => dialog.close() };
})();
