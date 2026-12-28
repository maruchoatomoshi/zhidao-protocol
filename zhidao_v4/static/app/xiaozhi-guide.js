"use strict";

/* Знакомство с ZHIDAO OS: Сяочжи по шагам показывает рабочий стол. Один раз на ребёнка на этом телефоне;
   повторить можно из «Личного пропуска». В разметку OS добавлены только теги подключения. */
(function () {
  const KEY = "zhidao.guide.v1";
  const STEPS = [
    { mood: "happy", text: "Привет! Я Сяочжи. Это твой телефон на всю поездку. Покажу за минуту, где что.", zh: "你好！", pinyin: "nǐ hǎo" },
    { at: "#icons", mood: "calm", text: "Это твои программы. Нажми на значок, и он откроется." },
    { at: "#hub", mood: "calm", text: "Кнопка «Меню». Здесь всё остальное." },
    { at: "#pay", mood: "happy", text: "Твои звёзды. На них покупают вещи в магазине." },
    { at: "#ring", mood: "wow", text: "Колокольчик! Сюда приходят новости от вожатых. Не пропусти сбор." },
    { at: "#now", mood: "calm", text: "А тут видно, что сегодня по плану." },
    { at: "#icons [data-zero]", mood: "think", text: "«Сигнал 00». Там кто-то пишет… Я сам не понимаю кто. Заглянешь?" },
    { at: "#pilot", mood: "happy", text: "Забудешь что-то — нажми на своё имя и позови меня снова.", zh: "加油！", pinyin: "jiāyóu" },
  ];
  const $ = (s) => document.querySelector(s);
  let box = null, bot = null, spot = null, bubble = null, steps = [], i = 0;

  const who = () => { const n = $("#name19"); return n ? n.textContent.trim() : ""; };
  const seen = () => { try { return localStorage.getItem(`${KEY}:${who()}`) === "1"; } catch (e) { return true; } };
  const remember = () => { try { localStorage.setItem(`${KEY}:${who()}`, "1"); } catch (e) { /* приватный режим */ } };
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
    steps = STEPS.filter((s) => !s.at || shown($(s.at)));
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
    if (!ready()) { calm = 0; return; }
    if (seen()) return;
    calm += 1;
    if (calm >= 6 && !box) start();          // даём столу дорисоваться (ярлыки, «Сигнал 00»)
  }, 700);
  window.addEventListener("pagehide", () => clearInterval(timer));
  window.XiaozhiGuide = { start, close };
}());
