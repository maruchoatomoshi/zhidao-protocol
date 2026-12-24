"use strict";

// Ожидание поездки: знакомство с вожатыми (короткая визуальная новелла) и квиз
// о Хайнане с одной попыткой. Верные ответы и звёзды — только на сервере
// (trip_quiz.py); здесь показ. Оба окна живут в одном диалоге #welcome19.

window.Welcome19 = (() => {
  const WHO = {
    xiaozhi: { name: "Сяочжи", art: "../assets/zero/contacts/xiaozhi.svg", tone: "mint" },
    architect: { name: "Марк Альбертович", art: "../assets/zero/portraits/architect-", tone: "gold" },
    mu: { name: "Михаил Юрьевич", art: "../assets/zero/portraits/mu-", tone: "red" },
    asya: { name: "Анастасия Дмитриевна", art: "../assets/zero/portraits/asya-", tone: "rose" },
    tianhao: { name: "Сунь Тяньхао · 孙天昊", art: "../assets/zero/portraits/tianhao-", tone: "jade" },
  };
  // [кто, поза, реплика] или { ask: [[кнопка, кто, поза, ответ], ...] }
  const STORY = [
    ["xiaozhi", "", "Привет! Я Сяочжи, помощник ZHIDAO. Пока идёт отсчёт, познакомлю тебя с теми, кого ты встретишь в поездке."],
    ["architect", "happy", "Здравствуй! Я Марк Альбертович. Это приложение придумал я."],
    ["architect", "explain", "Здесь будут звёзды, призы, игры и немного тайны. Открыто пока не всё — так и задумано."],
    { ask: [["А что за тайна?", "architect", "serious", "Увидишь на Хайнане. Честно говоря, я и сам знаю не всё."],
      ["Здравствуйте!", "architect", "happy", "Рад, что ты с нами."]] },
    ["mu", "calm", "А я Михаил Юрьевич. Слежу, чтобы все были на месте и в порядке."],
    ["mu", "code", "Правило простое: позвали — отметься. Не знаешь, куда идти, — спроси."],
    { ask: [["Есть, быть на связи!", "mu", "happy", "Вот это разговор."],
      ["А если я потеряюсь?", "mu", "calm", "Оставайся на месте и позвони вожатому. Мы придём."]] },
    ["asya", "smile", "Я Анастасия Дмитриевна. Если грустно, непонятно или что-то болит — подходи."],
    ["asya", "calm", "Скучать по дому нормально. И говорить об этом тоже."],
    { ask: [["А глупые вопросы можно?", "asya", "smile", "Нужно. Молчать намного хуже."],
      ["Хорошо, запомню.", "asya", "smile", "Договорились."]] },
    ["tianhao", "smile", "大家好！Я Сунь Тяньхао. На Хайнане вокруг говорят по-китайски."],
    ["tianhao", "explain", "Начнём с двух слов. 你好 nǐ hǎo — «привет». 谢谢 xièxie — «спасибо»."],
    { ask: [["谢谢!", "tianhao", "smile", "Отлично! 很好 hěn hǎo — очень хорошо."],
      ["А это сложно?", "tianhao", "idea", "Первые слова — нет. Проверим на месте."]] },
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
    let step = 0;
    const art = node("img", "w19-art"), name = node("b", "w19-name"), text = node("p", "w19-text"),
      choices = node("div", "w19-choices"), stage = node("div", "w19-stage"), box = node("div", "w19-box");
    art.alt = "";
    stage.append(art);
    box.append(name, text, choices);
    box.setAttribute("aria-live", "polite");
    dialog.className = "novel";
    dialog.replaceChildren(button("w19-skip", "Пропустить", () => dialog.close()), stage, box);

    function say(who, pose, line) {
      const hero = WHO[who];
      box.dataset.tone = hero.tone;
      art.className = `w19-art${who === "xiaozhi" ? " small" : ""}`;
      art.src = who === "xiaozhi" ? hero.art : `${hero.art}${pose}.webp`;
      name.textContent = hero.name;
      text.textContent = line;
    }
    function show() {
      const item = STORY[step];
      choices.replaceChildren();
      if (!item) return dialog.close();
      if (item.ask) {
        for (const [label, who, pose, reply] of item.ask) {
          choices.append(button("w19-choice", label, () => {
            say(who, pose, reply);
            choices.replaceChildren(button("w19-next", "Дальше", forward));
          }));
        }
        return;
      }
      say(...item);
      if (step === STORY.length - 1) {
        choices.append(button("w19-next", "Пройти квиз", () => { after = null; quiz(); }),
          button("w19-choice", "Потом", () => dialog.close()));
      } else {
        choices.append(button("w19-next", "Дальше", forward));
      }
    }
    function forward() { step += 1; show(); }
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

  return { novel, quiz, seen, close };
})();
