"use strict";

/* Знакомство с ZHIDAO OS: Сяочжи по шагам показывает рабочий стол. Их два: пока сезон не начался (на значках
   замки) и когда всё открыто. Каждое показывается само один раз на ребёнка на этом телефоне;
   повторить можно из «Личного пропуска». В разметку OS добавлены только теги подключения. */
(function () {
  const hello = { zh: "你好！", pinyin: "nǐ hǎo" }, bye = { zh: "加油！", pinyin: "jiāyóu" };
  const icon = (key) => `#icons [data-open="${key}"]`;
  const BEFORE = [
    { mood: "happy", text: "Здравствуйте! Я Сяочжи. Это ваш телефон на всю поездку. Сезон ещё не начался, поэтому покажу то, что уже работает.", ...hello },
    { at: icon("profile"), mood: "calm", text: "«Пропуск» — ваша карточка участника. Здесь номер комнаты и соседи. Переверните карточку: на обороте разговорник с китайскими фразами." },
    { at: icon("profile"), mood: "calm", text: "Там же «Мой паспорт» — в него будут ставиться печати поездки. А внизу — вход в аккаунт и выход из него." },
    { at: "#ring", mood: "wow", text: "Колокольчик. Сюда приходят объявления вожатых: сборы, переносы, важные новости. Заглядывайте каждый день." },
    { at: icon("mart"), mood: "think", text: "Видите замок? Этот раздел пока закрыт. Нажмите на любой замок — покажу, сколько осталось ждать." },
    { at: "#icons", mood: "happy", text: "Когда сезон начнётся, откроются игры, капсулы, магазин, музыка, обои, расписание и «Вместе». Замки пропадут сами, делать ничего не нужно." },
    { at: "#prefs", mood: "calm", text: "«Система»: звук телефона и сведения о приложении. Мешает звук — убавьте здесь." },
    { at: "#windows", mood: "calm", text: "«Окна» показывают, что у вас открыто. Отсюда можно вернуться к нужному окну или закрыть всё." },
    { mood: "think", text: "Логин и пароль сохраните в скриншоте: приложение иногда просит их снова. Потерялись — подойдите к вожатому, он даст новый пароль." },
    { at: "#pilot", mood: "happy", text: "Чтобы позвать меня снова, нажмите на своё имя и выберите «Знакомство с Сяочжи». До встречи на старте!", ...bye },
  ];
  const OPEN = [
    { mood: "wow", text: "Всё открылось! Я Сяочжи. Пройдёмся по столу ещё раз: теперь здесь есть чем заняться.", ...hello },
    { at: icon("profile"), mood: "calm", text: "«Пропуск»: ваша карточка, комната, паспорт с печатями, награды сезона и «Китайский на сегодня»." },
    { at: icon("day"), mood: "calm", text: "«Сегодня» — расписание дня: где и во сколько вы нужны. Проверяйте утром." },
    { at: "#now", mood: "calm", text: "А здесь коротко видно, что дальше по плану." },
    { at: "#ring", mood: "wow", text: "Колокольчик: объявления вожатых и ваши новости. Не пропустите сбор." },
    { at: "#pay", mood: "happy", text: "Ваши звёзды. Их получают за участие и тратят в магазине." },
    { at: icon("cases"), mood: "wow", text: "«Капсулы». Отметились на перекличке — получили попытку. Откройте капсулу и посмотрите, что внутри." },
    { at: icon("mart"), mood: "happy", text: "«Магазин»: рамки, украшения и вещи за звёзды. Купленное надевается на пропуск." },
    { at: icon("together"), mood: "happy", text: "«Вместе» — то, что делают не в одиночку: встречи, обмен вещами, карта, архив и дневник." },
    { at: "#icons [data-together=\"hq\"]", mood: "think", text: "«Штаб» — общие дела и соревнования всей поездки. Загляните, когда вожатые дадут задание." },
    { at: icon("stereo"), mood: "happy", text: "«Музыка» — плеер. В дороге и в комнате — в наушниках, чтобы не мешать соседям." },
    { at: "#icons [data-climate=\"open\"]", mood: "calm", text: "«Обои»: выберите вид за окном, время суток и погоду на рабочем столе." },
    { at: "#icons [data-zero]", mood: "think", text: "«Сигнал 00». Там кто-то пишет… Я сам не понимаю кто. Заглянете?" },
    { at: "#hub", mood: "calm", text: "«Меню» — все программы: игры и ивенты, рейтинг, ваши вещи, стирка, трейлер и коды." },
    { at: "#prefs", mood: "calm", text: "«Система»: звук, мелодии и оформление. «Окна» слева вернут вас к открытому." },
    { at: "#pilot", mood: "happy", text: "Забудете что-то — нажмите на своё имя и позовите меня снова. Хорошей поездки!", ...bye },
  ];
  const locked = () => document.body.classList.contains("locked19");
  const key = () => (locked() ? "zhidao.guide.before.v1" : "zhidao.guide.v2");
  const $ = (s) => document.querySelector(s);
  let box = null, bot = null, spot = null, bubble = null, steps = [], i = 0, shownKey = "";

  const who = () => { const n = $("#name19"); return n ? n.textContent.trim() : ""; };
  const seen = () => { try { return localStorage.getItem(`${key()}:${who()}`) === "1"; } catch (e) { return true; } };
  const remember = () => { try { localStorage.setItem(`${shownKey}:${who()}`, "1"); } catch (e) { /* приватный режим */ } };
  const ready = () => { const d = $("#device"); return Boolean(d && !d.hidden && !d.inert && who() && !$("#appIntro") && !$("#departure19[open], #welcome19[open], #laundry19[open], #gift19[open], #recap19[open], #trailer19[open]") && $("#icons") && $("#icons").children.length && !$("#sheet:not([hidden]), #app:not([hidden])")); };
  const shown = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4; };

  function h(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function close() {
    remember();
    if (bot) bot.destroy();
    if (box) box.remove();
    box = bot = null;
  }

  function place() {
    if (!box) return;
    const step = steps[i];
    const dev = $("#device").getBoundingClientRect();
    const target = step.at && $(step.at);
    if (target && shown(target)) {
      const r = target.getBoundingClientRect(), pad = 6;
      spot.style.left = `${r.left - dev.left - pad}px`;
      spot.style.top = `${r.top - dev.top - pad}px`;
      spot.style.width = `${r.width + pad * 2}px`;
      spot.style.height = `${r.height + pad * 2}px`;
      box.classList.add("has-spot");
      box.classList.toggle("is-top", r.top - dev.top + r.height / 2 > dev.height / 2);   // карточка с другой стороны от цели
    } else {
      box.classList.remove("has-spot", "is-top");
    }
  }

  function show() {
    const step = steps[i];
    bubble.replaceChildren(h("p", "xg-text", step.text));
    if (step.zh) bubble.append(h("p", "xg-zh", `${step.zh} ${step.pinyin}`));
    box.querySelector(".xg-count").textContent = `${i + 1} из ${steps.length}`;
    box.querySelector(".xg-next").textContent = i === steps.length - 1 ? "Поехали!" : "Дальше";
    box.querySelector(".xg-back").hidden = i === 0;
    bot.mood(step.mood, true);
    bot.talk(1500);
    place();
  }

  function start() {
    const dev = $("#device");
    if (box || !dev || !window.Xiaozhi) return;
    shownKey = key();
    steps = (locked() ? BEFORE : OPEN).filter((s) => !s.at || shown($(s.at)));
    i = 0;
    box = h("div", "xg");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Знакомство с приложением");
    spot = h("i", "xg-spot");
    const card = h("div", "xg-card");
    const stage = h("div", "xg-bot");
    bubble = h("div", "xg-bubble");
    bubble.setAttribute("aria-live", "polite");
    const row = h("div", "xg-row");
    const skip = h("button", "xg-skip", "Пропустить"), back = h("button", "xg-back", "Назад"), next = h("button", "xg-next");
    skip.type = back.type = next.type = "button";
    skip.addEventListener("click", close);
    back.addEventListener("click", () => { i = Math.max(0, i - 1); show(); });
    next.addEventListener("click", () => { if (i === steps.length - 1) close(); else { i += 1; show(); } });
    row.append(skip, h("span", "xg-count"), back, next);
    card.append(stage, bubble, row);
    box.append(spot, card);
    dev.append(box);
    bot = window.Xiaozhi.mount(stage, { mood: "happy" });
    show();
    next.focus();
  }

  function replayButton() {
    const pass = $("#passport19"), anchor = $("#refresh19");
    if (!pass || !anchor || $("#guide19")) return;
    const b = h("button", "", "Знакомство с Сяочжи");
    b.id = "guide19";
    b.type = "button";
    b.addEventListener("click", () => { pass.close(); setTimeout(start, 200); });
    anchor.before(b);
  }

  window.addEventListener("resize", place);
  replayButton();
  let calm = 0;
  const timer = setInterval(() => {
    // На столе вожатого значки другие: само не выскакивает, только по кнопке.
    if (!ready() || document.documentElement.dataset.desk19 === "staff") { calm = 0; return; }
    if (seen()) return;
    calm += 1;
    if (calm >= 6 && !box) start();          // даём столу дорисоваться (ярлыки, «Сигнал 00»)
  }, 700);
  window.addEventListener("pagehide", () => clearInterval(timer));
  window.XiaozhiGuide = { start, close };
}());
