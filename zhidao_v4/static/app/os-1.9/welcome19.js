"use strict";

// Ожидание поездки: знакомство с вожатыми (визуальная новелла в стиле первого
// сезона, js/intro-novel.js) и квиз о Хайнане с одной попыткой. Верные ответы и звёзды — только на сервере
// (trip_quiz.py); здесь показ. Оба окна живут в одном диалоге #welcome19.

window.Welcome19 = (() => {
  const WHO = {
    system: { name: "СИСТЕМА", art: "zhidao-dragon-logo-256.png" },
    xiaozhi: { name: "СЯОЧЖИ", art: "../assets/zero/contacts/xiaozhi.svg" },
    architect: { name: "МАРК АЛЬБЕРТОВИЧ", art: "../assets/zero/portraits/architect-" },
    mu: { name: "МИХАИЛ ЮРЬЕВИЧ", art: "../assets/zero/portraits/mu-" },
    asya: { name: "АНАСТАСИЯ ДМИТРИЕВНА", art: "../assets/zero/portraits/asya-" },
    tianhao: { name: "孙天昊 СУНЬ ТЯНЬХАО", art: "../assets/zero/portraits/tianhao-" },
  };
  // [кто, поза, реплика] или { ask: [[кнопка, кто, поза, ответ], ...] }
  const STORY = [
    ["system", "", "Соединение установлено... Добро пожаловать в ZHIDAO Protocol."],
    ["xiaozhi", "", "Привет! Я Сяочжи, помощник. Сейчас на связь выйдут те, кого ты встретишь в поездке."],
    ["architect", "happy", "Здравствуй! Я Марк Альбертович. Этот протокол придумал я."],
    ["architect", "explain", "Здесь будут звёзды, призы, игры и немного тайны. Открыто пока не всё — так и задумано."],
    { ask: [["А что за тайна?", "architect", "serious", "Увидишь на Хайнане. Честно говоря, я и сам знаю не всё."],
      ["Здравствуйте!", "architect", "happy", "Рад, что ты с нами."]] },
    ["system", "", "Узел дисциплины подключён."],
    ["mu", "calm", "А я Михаил Юрьевич. Слежу, чтобы все были на месте и в порядке."],
    ["mu", "code", "Правило простое: позвали — отметься. Не знаешь, куда идти, — спроси."],
    { ask: [["Есть, быть на связи!", "mu", "happy", "Вот это разговор."],
      ["А если я потеряюсь?", "mu", "calm", "Оставайся на месте и позвони вожатому. Мы придём."]] },
    ["system", "", "Узел поддержки подключён."],
    ["asya", "smile", "Я Анастасия Дмитриевна. Если грустно, непонятно или что-то болит — подходи."],
    ["asya", "calm", "Скучать по дому нормально. И говорить об этом тоже."],
    { ask: [["А глупые вопросы можно?", "asya", "smile", "Нужно. Молчать намного хуже."],
      ["Хорошо, запомню.", "asya", "smile", "Договорились."]] },
    ["system", "", "Языковой узел подключён."],
    ["tianhao", "smile", "大家好！Я Сунь Тяньхао. На Хайнане вокруг говорят по-китайски."],
    ["tianhao", "explain", "Начнём с двух слов. 你好 nǐ hǎo — «привет». 谢谢 xièxie — «спасибо»."],
    { ask: [["谢谢!", "tianhao", "smile", "Отлично! 很好 hěn hǎo — очень хорошо."],
      ["А это сложно?", "tianhao", "idea", "Первые слова — нет. Проверим на месте."]] },
    ["system", "", "Все узлы на месте. Считаем дни до отправления."],
    ["xiaozhi", "", "Вот и познакомились! А пока ждём, можно пройти квиз о Хайнане — за верные ответы дают звёзды."],
  ];

  const dialog = document.createElement("dialog");
  dialog.id = "welcome19";
  document.body.append(dialog);
  let after = null, ticket = 0;
  dialog.addEventListener("click", (event) => event.stopPropagation());
  dialog.addEventListener("close", () => {
    ticket += 1;
    const next = after;
    after = null;
    next?.();
  });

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
  function open(label, onclose) {
    ticket += 1;
    after = onclose || null;
    dialog.setAttribute("aria-label", label);
    if (!dialog.open) dialog.showModal();
  }
  // Закрыть без возврата к отсчёту: выход из аккаунта.
  function close() {
    after = null;
    if (dialog.open) dialog.close();
  }

  const seenKey = (user) => `zhidao.welcome19.${user}`;
  function seen(user) {
    try { return localStorage.getItem(seenKey(user)) === "1"; } catch { return false; }
  }

  function novel({ user, quiz }, onclose) {
    open("Знакомство", onclose);
    try { localStorage.setItem(seenKey(user), "1"); } catch {}
    const mine = ticket;
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let step = 0, typing = 0, full = "", speaker = "";
    const stage = node("div", "w19-stage"), art = node("img", "w19-art"), box = node("div", "w19-box"),
      name = node("b", "w19-name"), text = node("p", "w19-text"), typed = node("span"), cursor = node("i", "w19-cursor", "▌"),
      choices = node("div", "w19-choices"), foot = node("div", "w19-foot"), head = node("div", "w19-head");
    art.alt = "";
    cursor.setAttribute("aria-hidden", "true");
    stage.append(art);
    const cross = button("w19-cross", "✕", () => dialog.close());
    cross.setAttribute("aria-label", "Закрыть");
    head.append(name, cross);
    text.append(typed, cursor);
    text.addEventListener("click", () => finish());
    const skip = button("w19-btn", "ПРОПУСТИТЬ БРИФИНГ", () => dialog.close());
    const forward = button("w19-btn primary", "ПРОДОЛЖИТЬ ПОДКЛЮЧЕНИЕ ▸", () => {
      if (typed.textContent !== full) return finish();
      step += 1;
      show();
    });
    foot.append(skip, forward);
    const notices = node("button", "w19-btn");
    notices.type = "button";
    notices.hidden = true;
    notices.dataset.tripNotices = "";
    box.append(head, notices, text, choices, foot);
    dialog.className = "novel";
    dialog.replaceChildren(stage, box);
    window.syncTripInbox?.();

    function finish() {
      clearInterval(typing);
      typed.textContent = full;
    }
    function type(line) {
      clearInterval(typing);
      full = line;
      typed.textContent = "";
      text.setAttribute("aria-label", line);
      if (calm) return finish();
      let i = 0;
      typing = setInterval(() => {
        if (mine !== ticket) return clearInterval(typing);
        typed.textContent = line.slice(0, ++i);
        if (i >= line.length) clearInterval(typing);
      }, 18);
    }
    // Новый собеседник выезжает заново: персонаж справа, окно слева.
    function say(who, pose, line) {
      const hero = WHO[who];
      dialog.dataset.who = who;
      name.textContent = hero.name;
      art.src = pose ? `${hero.art}${pose}.webp` : hero.art;
      if (speaker !== who) {
        speaker = who;
        for (const part of [stage, box]) {
          part.classList.remove("enter");
          void part.offsetWidth;
          part.classList.add("enter");
        }
      }
      type(line);
    }
    function show() {
      const item = STORY[step];
      choices.replaceChildren();
      forward.hidden = false;
      if (!item) return dialog.close();
      if (item.ask) {
        forward.hidden = true;
        for (const [label, who, pose, reply] of item.ask) {
          choices.append(button("w19-btn", label, () => {
            say(who, pose, reply);
            choices.replaceChildren();
            forward.hidden = false;
          }));
        }
        return;
      }
      say(...item);
      if (step === STORY.length - 1) {
        forward.hidden = true;
        skip.textContent = "ПОТОМ";
        choices.append(button("w19-btn primary", "ПРОЙТИ КВИЗ ▸", () => { after = null; quiz(); }));
      }
    }
    show();
  }

  function quiz({ load, send }, onclose) {
    open("Квиз о Хайнане", onclose);
    const mine = ticket;
    dialog.className = "quiz";
    const body = node("div", "w19-quiz");
    dialog.replaceChildren(button("w19-skip", "Закрыть", () => dialog.close()), body);
    body.append(node("p", "w19-note", "Открываем квиз…"));
    const paint = (...nodes) => { body.replaceChildren(...nodes); dialog.scrollTop = 0; };
    const failed = (again, message) => {
      if (mine !== ticket) return;
      paint(node("p", "w19-note", message || "Нет связи. Попробуй ещё раз."), button("w19-next", "Повторить", again));
    };

    function result(data) {
      const done = data.done, list = node("ol", "w19-review");
      for (const item of done.review) {
        const row = node("li", item.right ? "right" : "wrong");
        row.append(node("b", "", item.text),
          node("span", "", item.right ? `✓ ${item.correct}` : `✗ ${item.yours} · верно: ${item.correct}`),
          node("small", "", item.note));
        list.append(row);
      }
      const head = node("div", "w19-score");
      head.append(node("strong", "", `${done.score} из ${done.total}`),
        node("span", "", done.stars ? `+${done.stars} ★ на твой счёт` : "Без звёзд: ты не в списке участников."));
      paint(head, list, button("w19-next", "Готово", () => dialog.close()));
    }

    function play(data) {
      const answers = [], total = data.questions.length;
      function question() {
        const item = data.questions[answers.length], options = node("div", "w19-options");
        item.options.forEach((label, index) => options.append(button("w19-choice", label, () => {
          answers.push(index);
          if (answers.length < total) question(); else confirm();
        })));
        paint(node("small", "w19-count", `Вопрос ${answers.length + 1} из ${total}`), node("h2", "", item.text), options);
      }
      function confirm() {
        const submit = button("w19-next", "Отправить ответы", async () => {
          submit.disabled = true;
          try {
            const done = await send(answers);
            if (mine === ticket) result(done);
          } catch (error) { failed(confirm, error?.detail); }
        });
        paint(node("h2", "", "Всё отвечено!"), node("p", "w19-note", "Попытка одна. Отправляем?"), submit,
          button("w19-choice", "Пройти вопросы заново", () => { answers.length = 0; question(); }));
      }
      paint(node("small", "w19-count", "海南 · КВИЗ О ХАЙНАНЕ"), node("h2", "", `${total} вопросов, одна попытка`),
        node("p", "w19-note", `За каждый верный ответ — ${data.reward} ★. Не знаешь — угадывай, это тоже считается.`),
        button("w19-next", "Начать", question));
    }

    async function start() {
      try {
        const data = await load();
        if (mine !== ticket) return;
        if (data.done) result(data); else play(data);
      } catch (error) { failed(start, error?.detail); }
    }
    start();
  }

  // Одно сообщение тем же «брифингом»: подарочный код и отбой.
  function popup({ label, who, pose = "", nodes = [] }, line) {
    open(label, null);
    const mine = ticket, hero = WHO[who];
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const stage = node("div", "w19-stage enter"), art = node("img", "w19-art"), box = node("div", "w19-box enter"),
      head = node("div", "w19-head"), text = node("p", "w19-text"), typed = node("span"),
      cursor = node("i", "w19-cursor", "▌"), extra = node("div", "w19-choices");
    art.alt = "";
    art.src = pose ? `${hero.art}${pose}.webp` : hero.art;
    stage.append(art);
    const cross = button("w19-cross", "✕", () => dialog.close());
    cross.setAttribute("aria-label", "Закрыть");
    head.append(node("b", "w19-name", hero.name), cross);
    cursor.setAttribute("aria-hidden", "true");
    text.append(typed, cursor);
    extra.append(...nodes);
    box.append(head, text, extra);
    dialog.dataset.who = who;
    dialog.className = "novel";
    dialog.replaceChildren(stage, box);
    let typing = 0;
    function say(words) {
      clearInterval(typing);
      text.setAttribute("aria-label", words);
      if (calm) { typed.textContent = words; return; }
      let i = 0;
      typed.textContent = "";
      typing = setInterval(() => {
        if (mine !== ticket) return clearInterval(typing);
        typed.textContent = words.slice(0, ++i);
        if (i >= words.length) clearInterval(typing);
      }, 18);
    }
    say(line);
    return { say, set: (...next) => extra.replaceChildren(...next), alive: () => mine === ticket && dialog.open };
  }

  return { novel, quiz, popup, seen, close };
})();
