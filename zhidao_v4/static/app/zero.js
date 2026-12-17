"use strict";

/* PROJECT ZERO: экран «Сигнал 00» (ZERO_*.md, ZERO_CODEX_BRIEF.md).

   Что здесь, а что на сервере. Сервер (zero.py) решает всё: допуск и метку, какие события открыты, итог
   голосований, решён ли ключ, какие печати выданы, пора ли показывать BLACKOUT и какой он. Здесь только
   показ и нажатия: answer / solve / hint / ghost. Ни один ответ, итог или причина сбоя не вычисляются в
   браузере, и ни одна строка сервера не попадает в разметку как HTML (всё через textContent).

   Прототип Codex (design/zhidao-os/zero/) дал сюжетную раскладку и контуры значков; внешний вид здесь
   переработан: HUD-кольцо, сканирующий вывод строк, переходы-«глитчи» между панелями, печати, которые
   «ставятся» на лист. Все анимации гаснут при prefers-reduced-motion и при выключенных эффектах. */

(function () {
  const $ = (id) => document.getElementById(id);
  const root = $("zeroRoot");
  if (!root) return;

  const REFRESH_MS = 60000;
  const SEEN_KEY = "zhidao.zero.seen";
  const BLACKOUT_KEY = "zhidao.zero.blackout";
  const QUIET_SCREENS = ["schedule", "rating", "cases", "more"];   // посреди игры ничего не всплывает
  const GHOST_TABS = { schedule: "today", rating: "rep", games: "games", cases: "cases", more: "more" };
  const SVG = "http://www.w3.org/2000/svg";
  const Kit = window.ZhidaoKit;

  let session = window.ZhidaoSession || null;
  let data = null;
  let loadedAt = 0;
  let loading = null;
  let tab = "msg";
  let busy = false;
  let audio = null;
  let timer = null;
  let blackoutOn = false;
  const fresh = new Set();         // уже показанные пузыри: появляются «сканом» один раз
  const answered = {};             // только что полученные ответы героя (reply), пока сервер не обновил вид
  const flash = {};                // ошибки по событию

  const signedIn = () => Boolean(session && session.mode === "authenticated");
  const screen = () => document.documentElement.dataset.currentScreen;
  const motionOn = () => !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    && (!window.ZhidaoMotion || window.ZhidaoMotion.enabled());

  function h(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // --- значки (контуры из прототипа, рисуются через DOM) ----------------------------------------

  const PATHS = {
    ring: "M86 40A37 37 0 1 0 84 65 M79 43A30 30 0 1 0 78 61 M88 47h-16 M92 56H77",
    dragon: "M28 81Q68 73 43 55L20 62 11 48 32 32 20 14 46 24 71 9 64 30 88 32 75 43Q97 86 28 81ZM35 40l9-2M60 53Q74 63 61 71",
    palace: "M10 41Q35 38 50 14Q65 38 90 41H10M18 51H82M25 52V78M75 52V78M14 80H86M41 78V61H59V78M50 14V7",
    code: "M33 27L10 50 33 73M67 27L90 50 67 73M59 15L41 85",
    tiger: "M17 42Q4 7 34 24H66Q96 7 83 42Q89 73 50 88Q11 73 17 42ZM50 25V47M39 32H61M26 48L37 54M74 48L63 54M42 63H58L50 70Z M50 70L37 75M50 70L63 75",
    butterfly: "M50 52C-7 -29 3 61 29 57C1 85 41 96 50 58C59 96 99 85 71 57C97 61 107 -29 50 52ZM50 52L42 29M50 52L58 29",
    robot: "M22 28H78Q90 28 90 50T78 76H22Q10 76 10 50T22 28ZM50 28V13H55M33 46v8M67 46v8M42 62Q50 68 58 62",
    system: "M50 9L89 50 50 91 11 50ZM50 33V55M50 69v1",
    disc: "M50 9A41 41 0 1 0 51 9ZM50 39A11 11 0 1 0 51 39ZM22 47Q23 30 42 23M78 53Q77 70 58 77",
    file: "M22 10H60L79 29V90H22ZM60 10V30H79M35 48H66M35 62H55",
    check: "M17 50L41 74 83 24",
    lock: "M26 46H74V88H26ZM36 46V32A14 14 0 0 1 64 32V46M50 62V72",
  };
  const MARKS = [
    "M30 84L41 35H59L70 84ZM34 34V22L50 10 66 22V34ZM15 84H85M11 24H22M78 24H89",
    "M39 81Q-17 33 33 24Q50 6 67 24Q117 33 61 81ZM33 25L45 71M67 25L55 71M50 20V70",
    "M9 75Q21 13 68 24Q88 28 87 46Q64 35 57 55T90 75ZM22 65Q36 37 50 40",
    "M31 85Q55 72 51 34M12 45Q17 17 51 34Q71 9 91 40Q65 29 51 34Q79 34 72 59Q60 41 51 34Q32 41 27 59Q24 36 51 34Q41 10 25 14M13 85H78",
    "M50 9L61 37 91 40 68 60 76 90 50 72 24 90 32 60 9 40 39 37Z",
    "M50 30V86M50 10A10 10 0 1 0 51 10ZM29 40H71M14 56Q50 117 86 56M14 56V69M86 56V69",
    "M9 62H91L75 81H25ZM50 10V54H14ZM60 26L83 54H60Z",
    "M8 50Q39 7 72 45L91 29V71L72 55Q39 93 8 50ZM30 45V48",
    "M50 26A24 24 0 1 0 51 26ZM50 7V16M50 84V93M7 50H16M84 50H93M20 20L26 26M74 74L80 80M20 80L26 74M74 26L80 20",
    "M12 49A38 38 0 0 1 88 49ZM27 49Q25 73 17 80M45 49V85M62 49Q75 72 62 85M79 49L88 76",
  ];
  const SENDER_ICON = { zero: "ring", xiaozhi: "robot", mu: "dragon", architect: "palace", asya: "butterfly",
                        tianhao: "tiger", system: "system" };

  function icon(key, cls) {
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", `zr-icon${cls ? ` ${cls}` : ""}`);
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("d", typeof key === "number" ? MARKS[(key - 1 + 10) % 10] : (PATHS[key] || PATHS.system));
    svg.append(path);
    return svg;
  }

  function ringHero() {
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 200 200");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "zr-ring");
    const parts = [["zr-ring-a", 84], ["zr-ring-b", 70], ["zr-ring-c", 56]];
    for (const [cls, r] of parts) {
      const c = document.createElementNS(SVG, "circle");
      c.setAttribute("cx", "100"); c.setAttribute("cy", "100"); c.setAttribute("r", String(r));
      c.setAttribute("class", cls);
      svg.append(c);
    }
    const core = document.createElementNS(SVG, "circle");
    core.setAttribute("cx", "100"); core.setAttribute("cy", "100"); core.setAttribute("r", "9");
    core.setAttribute("class", "zr-ring-core");
    svg.append(core);
    return svg;
  }

  // --- сеть ------------------------------------------------------------------------------------

  async function api(path, options = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    const init = { method: options.method || "GET", headers: { Accept: "application/json" },
                   credentials: "same-origin", cache: "no-store", signal: controller.signal };
    if (init.method === "POST") {
      const cookie = document.cookie.split("; ").find((v) => v.startsWith("zhidao_v4_csrf="));
      init.headers["X-CSRF-Token"] = cookie ? decodeURIComponent(cookie.slice(cookie.indexOf("=") + 1)) : "";
      init.headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(options.body || {});
    }
    try {
      const response = await fetch(path, init);
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 401) window.dispatchEvent(new Event("zhidao:session-expired"));
        const error = new Error(typeof body.detail === "string" ? body.detail : "Запрос отклонён.");
        error.status = response.status;
        throw error;
      }
      return body;
    } catch (error) {
      if (error.name === "AbortError") throw new Error("Сервер не ответил. Проверьте связь.");
      if (error instanceof TypeError) throw new Error("Нет связи с сервером.");
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  function refresh(force) {
    if (!signedIn()) { data = null; renderAll(); return Promise.resolve(); }
    if (!force && data && Date.now() - loadedAt < REFRESH_MS) return Promise.resolve();
    if (!loading) {
      loading = api("/api/v4/zero")
        .then((body) => { data = body.season_id && !body.staff ? body : null; loadedAt = Date.now(); renderAll(); })
        .catch(() => { /* следующий заход подтянет */ })
        .finally(() => { loading = null; });
    }
    return loading;
  }

  // --- вспомогательное ----------------------------------------------------------------------------

  const readSet = (key) => { try { return new Set(JSON.parse(localStorage.getItem(key) || "[]")); } catch { return new Set(); } };
  const writeSet = (key, set) => { try { localStorage.setItem(key, JSON.stringify([...set])); } catch { /* приватный режим */ } };
  const senderName = (code) => (data && data.senders && data.senders[code]) || "";
  const openEvents = () => (data ? data.events.filter((e) => !e.closed && e.options.length && e.my_option == null) : []);

  function scan(el, key) {
    if (!motionOn() || fresh.has(key)) return el;
    fresh.add(key);
    el.classList.add("zr-scan");
    return el;
  }

  function phraseBlock(m) {
    const box = h("div", "zr-phrase");
    if (m.zh) box.append(h("strong", "zr-zh", m.zh));
    if (m.pinyin) box.append(h("small", "zr-pinyin", m.pinyin));
    if (m.ru) box.append(h("span", "zr-ru", m.ru));
    if (m.tail) box.append(h("span", "zr-tail", m.tail));
    return box;
  }

  function bubble(senderCode, message, key, extra) {
    const box = h("div", `zr-bubble from-${senderCode}`);
    const head = h("div", "zr-bubble-head");
    head.append(icon(SENDER_ICON[senderCode] || "system"), h("b", "", senderName(senderCode) || "—"));
    box.append(head, phraseBlock(message));
    if (extra) box.append(extra);
    return scan(box, key);
  }

  function selfBubble(label, gloss) {
    const box = h("div", "zr-bubble from-me");
    box.append(h("b", "zr-me-label", "Ты"), h("span", "zr-me-text", label));
    if (gloss) box.append(h("small", "zr-pinyin", gloss));
    return box;
  }

  const RESULT_RU = {
    neutral: "Итог не набрался: нейтрально", mixed: "Мнения разошлись", quarantine: "Копия в карантине",
    saved: "Копия сохранена", destroyed: "Копия уничтожена", architect: "Передано Архитектору",
    none: "Общей фразы пока нет", mu: "Сторона МЮ", zero: "Сторона ZERO", control: "CONTROL",
  };

  function resultChip(e) {
    const option = e.options.find((o) => o.code === e.result);
    return h("p", "zr-result", `Итог смены: ${option ? option.label_ru : (RESULT_RU[e.result] || "подведён")}`);
  }

  // --- панели ---------------------------------------------------------------------------------------

  function playerCard(e) {
    const card = h("div", "zr-player");
    const play = h("button", "zr-play");
    play.type = "button";
    play.append(icon("disc", "zr-play-disc"), h("span", "", "Послушать до конца · 0:09"));
    const bar = h("progress", "zr-progress");
    bar.max = 9; bar.value = 0;
    bar.setAttribute("aria-label", "Ход воспроизведения");
    play.addEventListener("click", () => {
      if (!audio) {
        audio = new Audio("./assets/zero/track00.mp3");
        audio.addEventListener("timeupdate", () => { bar.value = audio.currentTime; });
        audio.addEventListener("ended", () => { card.classList.remove("is-playing"); send(e.code, "listened"); });
      }
      if (audio.paused) { audio.play().then(() => card.classList.add("is-playing")).catch(() => {}); }
      else { audio.pause(); card.classList.remove("is-playing"); }
    });
    card.append(play, bar);
    return card;
  }

  async function send(code, option) {
    if (busy) return;
    busy = true;
    delete flash[code];
    try {
      const body = await api("/api/v4/zero/answer", { method: "POST", body: { event: code, option } });
      if (body.reply || body.reply_ru) answered[code] = body;
      await refresh(true);
    } catch (error) {
      flash[code] = error.message;
      if (error.status === 409) await refresh(true); else renderAll();
    } finally {
      busy = false;
    }
  }

  function optionButton(e, o) {
    const btn = h("button", `zr-option${e.my_option === o.code ? " is-mine" : ""}`);
    btn.type = "button";
    btn.append(h("b", "", o.label_ru));
    if (o.gloss_ru) btn.append(h("span", "zr-gloss", o.gloss_ru));
    if (o.pinyin) btn.append(h("small", "zr-pinyin", o.pinyin));
    btn.addEventListener("click", () => send(e.code, o.code));
    return btn;
  }

  function thread(e) {
    const box = h("article", `zr-thread kind-${e.kind}${e.closed ? " is-closed" : ""}`);
    box.dataset.event = e.code;
    const title = h("h3", "zr-thread-title");
    title.append(h("span", "zr-day", `ДЕНЬ ${String(e.day).padStart(2, "0")}`), document.createTextNode(` ${e.title_ru}`));
    box.append(title);
    if (e.intro) box.append(bubble(e.intro.sender, e.intro, `i:${e.code}`));
    if (e.code === "d1_track" && !e.closed) box.append(playerCard(e));
    if (e.note_ru && !e.closed) box.append(h("p", "zr-note", e.note_ru));
    const mine = e.options.find((o) => o.code === e.my_option);
    const fresh_ = answered[e.code];
    if (mine) {
      box.append(selfBubble(mine.label_ru, mine.pinyin || mine.gloss_ru));
      const reply = (fresh_ && fresh_.reply) || e.reply;
      const replyRu = (fresh_ && fresh_.reply_ru) || e.reply_ru;
      if (reply) box.append(bubble(e.intro ? e.intro.sender : "zero", reply, `r:${e.code}:${mine.code}`));
      else if (replyRu) box.append(bubble(e.intro ? e.intro.sender : "xiaozhi", { ru: replyRu }, `r:${e.code}:${mine.code}`));
    }
    if (e.summary && Object.keys(e.summary).length) {
      const list = h("ul", "zr-summary");
      for (const [code, pct] of Object.entries(e.summary)) {
        const o = e.options.find((x) => x.code === code);
        const li = h("li");
        li.append(h("span", "", `${o ? o.label_ru : code}  ${pct}%`));
        const bar = h("i", "zr-bar");
        bar.style.setProperty("--w", `${pct}%`);
        li.append(bar);
        list.append(li);
      }
      box.append(list);
    }
    if (!e.closed && e.options.length) {
      const opts = h("div", "zr-options");
      e.options.forEach((o) => opts.append(optionButton(e, o)));
      box.append(opts);
      if (e.kind === "vote" && !mine) box.append(h("p", "zr-hint", "До закрытия голосования ответ можно изменить."));
    }
    if (e.result) box.append(resultChip(e));
    if (e.closed && !e.result && !mine) box.append(h("p", "zr-hint", "Этот выбор закрыт."));
    if (flash[e.code]) { const err = h("p", "zr-error", flash[e.code]); err.setAttribute("role", "alert"); box.append(err); }
    return box;
  }

  function finaleCard(f) {
    const box = h("article", "zr-finale");
    const t = f.texts;
    box.append(h("p", "zr-finale-tag", "ПОСЛЕДНИЙ ПРОТОКОЛ"), h("h2", "zr-finale-title", t.title));
    box.append(bubble(t.ending.sender, t.ending, "fin"));
    box.append(h("p", "zr-note", t.ending.cost_ru));
    for (const m of f.modifiers) {
      const mod = t.modifiers[m];
      const row = h("p", "zr-mod");
      row.append(h("b", "", mod.title), document.createTextNode(` · ${mod.ru}`));
      box.append(row);
    }
    box.append(h("p", "zr-finale-tag", "ТВОЙ ЭПИЛОГ"));
    const epilogue = f.epilogue;
    const ep = h("div", "zr-bubble from-system");
    ep.append(h("b", "zr-me-label", epilogue.speaker_ru), h("span", "zr-ru", epilogue.text_ru));
    box.append(scan(ep, "epi"));
    const counts = Object.entries(f.counts);
    if (counts.length) {
      const list = h("ul", "zr-counts");
      for (const [key, n] of counts) { const li = h("li"); li.append(h("b", "", String(n)), document.createTextNode(` ${f.count_names_ru[key]}`)); list.append(li); }
      box.append(h("p", "zr-finale-tag", "ИТОГИ СМЕНЫ"), list);
    }
    const ac = f.after_credits, text = t.after_credits;
    const scene = h("div", "zr-credits");
    scene.append(h("p", "zr-finale-tag", "ПОСЛЕ ТИТРОВ"));
    const part = text[ac.version];
    scene.append(h("b", "", part.sender_ru), phraseBlock(part));
    if (part.sign) scene.append(h("p", "zr-sign", part.sign));
    if (ac.version === "A" && ac.teaser) scene.append(phraseBlock(part.teaser));
    if (ac.genesis) scene.append(h("p", "zr-sign", `${text.genesis.sign} ${text.genesis.ru}`));
    box.append(scene);
    return box;
  }

  function panelMessages() {
    const wrap = h("div", "zr-stack");
    if (data.finale) wrap.append(finaleCard(data.finale));
    if (data.letter && data.day >= 2) {
      const box = h("article", "zr-thread zr-letter");
      const title = h("h3", "zr-thread-title");
      title.append(h("span", "zr-day", "ДОПУСК"), document.createTextNode(` ${data.faction.name_ru}`));
      box.append(title, bubble(data.letter.sender, data.letter, "letter"));
      box.append(h("p", "zr-hint", "Допуск видишь только ты. Его не нужно показывать другим."));
      wrap.append(box);
    }
    if (data.echoes && data.echoes.length) {
      const box = h("article", "zr-thread");
      const title = h("h3", "zr-thread-title");
      title.append(h("span", "zr-day", "ОТГОЛОСКИ"));
      box.append(title);
      data.echoes.forEach((m, i) => {
        const code = Object.keys(data.senders).find((k) => data.senders[k] === m.speaker_ru) || "system";
        box.append(bubble(code, { ru: m.text_ru }, `e:${i}`));
      });
      wrap.append(box);
    }
    const events = [...data.events].sort((a, b) => b.day - a.day);
    const live = events.filter((e) => !e.closed && e.options.length);
    const done = events.filter((e) => e.closed || !e.options.length);
    live.forEach((e) => wrap.append(thread(e)));
    if (!live.length && !data.finale) wrap.append(h("p", "zr-empty", "Новых сообщений нет. Загляни позже."));
    if (done.length) {
      const old = h("details", "zr-old");
      old.append(h("summary", "", `Прошлые сообщения (${done.length})`));
      done.forEach((e) => old.append(thread(e)));
      wrap.append(old);
    }
    return wrap;
  }

  function puzzleCard(code, p) {
    const box = h("article", `zr-thread zr-puzzle${p.solved ? " is-solved" : ""}`);
    const title = h("h3", "zr-thread-title");
    title.append(h("span", "zr-day", `МЕТКА ${String(p.label).padStart(2, "0")}`),
                 document.createTextNode(code === "d3_key" ? " Две из трёх" : " Три фрагмента"));
    box.append(title);
    const mark = h("div", "zr-mark");
    mark.append(icon(p.label), h("span", "", "Найди того, у кого такой же значок"));
    box.append(mark, h("p", "zr-note", p.find_hint_ru));
    const slots = h("div", "zr-slots");
    p.blocks.forEach((b) => {
      const slot = h("div", `zr-slot${b ? "" : " is-hidden"}`);
      if (!b) { slot.append(icon("lock"), h("small", "", "спрятано")); }
      else slot.append(phraseBlock(b));
      slots.append(slot);
    });
    box.append(slots);
    if (p.solved) {
      box.append(h("p", "zr-result", code === "d3_key" ? "我们在这里 · Мы здесь. Знак собран." : "История собрана."));
      return box;
    }
    const msg = h("p", "zr-hint", "");
    msg.setAttribute("aria-live", "polite");
    const hintBtn = h("button", "zr-ghost", "Подсказка Сяочжи");
    hintBtn.type = "button";
    hintBtn.addEventListener("click", async () => {
      try {
        const body = await api(`/api/v4/zero/puzzles/${code}/hint`, { method: "POST" });
        const b = body.block || {};
        msg.textContent = `Сяочжи: ${[b.zh, b.pinyin, b.ru].filter(Boolean).join(" · ")}`;
      } catch (error) { msg.textContent = error.message; }
    });
    if (p.solve_by) { box.append(msg, hintBtn); return box; }
    const label = h("label", "zr-label", "Введи всю фразу");
    const input = h("input", "zr-input");
    input.type = "text"; input.autocomplete = "off"; input.maxLength = 60;
    input.placeholder = "Пиньинь или иероглифы";
    input.id = `zeroPhrase-${code}`;
    label.htmlFor = input.id;
    const go = h("button", "zr-primary", "Проверить");
    go.type = "button";
    const submit = async () => {
      const phrase = input.value.trim();
      if (!phrase) return;
      go.disabled = true;
      try {
        const body = await api(`/api/v4/zero/puzzles/${code}/solve`, { method: "POST", body: { phrase } });
        if (body.solved) { root.classList.add("is-solved"); await refresh(true); }
        else { msg.textContent = "Пока не совпало. Проверь порядок слов."; box.classList.add("is-wrong"); setTimeout(() => box.classList.remove("is-wrong"), 600); }
      } catch (error) { msg.textContent = error.message; }
      go.disabled = false;
    };
    go.addEventListener("click", submit);
    input.addEventListener("keydown", (ev) => { if (ev.key === "Enter" && !ev.isComposing) submit(); });
    box.append(label, input, go, msg, hintBtn);
    return box;
  }

  const FILES = [["ZERO_001.LOG", false], ["ARCHITECT_MEMO.TXT", false], ["HAINAN_04.DAT", false], ["禁止访问.SYS", true]];

  function panelFiles() {
    const wrap = h("div", "zr-stack");
    for (const [code, p] of Object.entries(data.puzzles || {})) wrap.append(puzzleCard(code, p));
    if (data.keys_solved) wrap.append(h("p", "zr-note", `Ключей собрано всей сменой: ${data.keys_solved}`));
    for (const [code, doc] of Object.entries(data.documents || {})) {
      const box = h("article", "zr-thread");
      const title = h("h3", "zr-thread-title");
      title.append(h("span", "zr-day", "ДОКУМЕНТ"), document.createTextNode(doc.mine === "red" ? " Красный" : " Синий"));
      box.append(title);
      for (const [colour, item] of Object.entries(doc.items)) {
        const part = h("div", `zr-doc is-${colour}`);
        part.append(h("small", "", item.source_ru), phraseBlock(item));
        box.append(part);
      }
      if (Object.keys(doc.items).length < 2) box.append(h("p", "zr-hint", "Второй документ у другого цвета. Найди того, у кого он."));
      wrap.append(box);
    }
    if (data.voices) {
      const box = h("article", "zr-thread");
      const title = h("h3", "zr-thread-title");
      title.append(h("span", "zr-day", "ПЯТЬ ГОЛОСОВ"), document.createTextNode(" Тебе пришли два"));
      box.append(title);
      data.voices.forEach((v) => box.append(bubble(v.code, { zh: v.zh, pinyin: v.pinyin, ru: v.text_ru }, `v:${v.code}`)));
      box.append(h("p", "zr-hint", "Остальные три голоса есть у других. Спроси, что они слышали."));
      wrap.append(box);
    }
    if (data.ghosts) {
      const g = data.ghosts, found = Object.entries(g.found);
      const box = h("article", "zr-thread");
      const title = h("h3", "zr-thread-title");
      title.append(h("span", "zr-day", "ПРИЗРАКИ"), document.createTextNode(` Найдено ${found.length} из ${g.total}`));
      box.append(title, h("p", "zr-ghost-phrase", found.length ? found.map(([, w]) => w).join(" · ") : "…"));
      if (g.complete_count) box.append(h("p", "zr-note", `Фразу собрали: ${g.complete_count}`));
      wrap.append(box);
    }
    const list = h("div", "zr-files");
    for (const [name, zh] of FILES) {
      const f = h("div", "zr-file is-locked");
      f.append(icon("lock"), h("b", "", name), h("small", "", zh ? "jìnzhǐ fǎngwèn · доступ запрещён" : "доступ закрыт"));
      list.append(f);
    }
    wrap.append(h("p", "zr-sub", "РАССЛЕДОВАНИЕ"), list);
    return wrap;
  }

  function panelDossier() {
    const wrap = h("div", "zr-stack");
    const role = h("article", "zr-thread");
    const title = h("h3", "zr-thread-title");
    title.append(h("span", "zr-day", "ДОПУСК"));
    const head = h("div", "zr-role");
    head.append(icon(data.faction.icon), h("b", "", data.faction.name_ru));
    role.append(title, head);
    wrap.append(role);
    const time = h("article", "zr-thread");
    const tt = h("h3", "zr-thread-title");
    tt.append(h("span", "zr-day", "ХРОНОЛОГИЯ"));
    time.append(tt);
    const list = h("ol", "zr-timeline");
    const items = [];
    data.events.filter((e) => e.my_option != null).forEach((e) => {
      const o = e.options.find((x) => x.code === e.my_option);
      items.push([e.day, `${e.title_ru}${o ? `: ${o.label_ru}` : ""}`]);
    });
    if (data.blackout) items.push([12, `BLACKOUT · ${data.blackout.texts.cause.title}`]);
    for (const [code, value] of Object.entries(data.decisions || {})) items.push([code === "asya_anchor" ? 14 : 16, `Решение героя: ${value}`]);
    items.sort((a, b) => a[0] - b[0]).forEach(([d, text]) => {
      const li = h("li");
      li.append(h("small", "", `ДЕНЬ ${String(d).padStart(2, "0")}`), h("span", "", text));
      list.append(li);
    });
    if (!items.length) list.append(h("li", "zr-empty", "Хронология появится после первых ответов."));
    time.append(list);
    wrap.append(time);
    if (data.experiment04) {
      const doc = h("article", "zr-thread zr-secret");
      doc.append(h("p", "zr-finale-tag", "ZHIDAO CORPORATION · EXPERIMENT № 04"),
        h("p", "zr-ru", "Объект исследования: как ZERO учится принимать решения, глядя на людей. Вы — его жюри и учителя. Статус: эксперимент продолжается."),
        h("p", "zr-hint", "Это вымышленный документ. В реальности никакого исследования нет."));
      wrap.append(doc);
    }
    if (data.blackout && data.blackout.open) {
      const again = h("button", "zr-ghost", "Повторить запись BLACKOUT");
      again.type = "button";
      again.addEventListener("click", () => showBlackout(true));
      wrap.append(again);
    }
    return wrap;
  }

  const STAMP_ICON = { signal00: "disc", first_contact: "robot", key_done: "ring", voice_counted: "check",
                       discrepancy: "code", own_path: "butterfly" };

  function panelStamps() {
    const wrap = h("div", "zr-stack");
    if (!data.stamps.length) { wrap.append(h("p", "zr-empty", "Сигналов пока нет.")); return wrap; }
    const grid = h("div", "zr-stamps");
    data.stamps.forEach((s, i) => {
      const st = h("div", "zr-stamp");
      st.append(icon(STAMP_ICON[s.code] || "check"), h("span", "", s.name_ru));
      st.style.setProperty("--i", String(i));
      grid.append(st);
    });
    wrap.append(grid);
    return wrap;
  }

  // --- сборка экрана -------------------------------------------------------------------------------

  const TABS = [["msg", "Сообщения"], ["files", "Расследование"], ["dossier", "Досье"], ["stamps", "Печати"]];
  const PANELS = { msg: panelMessages, files: panelFiles, dossier: panelDossier, stamps: panelStamps };

  function glitchLevel() {
    if (!data) return 0;
    return data.day >= 12 ? 3 : data.day >= 8 ? 2 : data.day >= 4 ? 1 : 0;
  }

  function renderTabs() {
    const bar = $("zeroTabs");
    bar.replaceChildren();
    TABS.forEach(([code, label], i) => {
      const b = h("button", `zr-tab${code === tab ? " is-active" : ""}`);
      b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", code === tab ? "true" : "false");
      b.append(h("span", "", label));
      if (code === "msg") { const n = openEvents().length; if (n) { b.append(h("em", "", String(n))); b.setAttribute("aria-label", `Сообщения, новых: ${n}`); } }
      b.addEventListener("click", () => switchTab(code));
      bar.append(b);
      if (code === tab) bar.style.setProperty("--tab", String(i));
    });
    bar.append(h("i", "zr-tab-mark"));
  }

  function switchTab(code) {
    if (code === tab) return;
    tab = code;
    renderTabs();
    paintPanel(true);
  }

  function paintPanel(animate) {
    const panel = $("zeroPanel");
    if (!data) { panel.replaceChildren(h("p", "zr-empty", signedIn() ? "Сигнала пока нет." : "Войди, чтобы принять сигнал.")); return; }
    const next = PANELS[tab]();
    if (animate && motionOn()) {
      panel.classList.remove("zr-glitch-in"); void panel.offsetWidth; panel.classList.add("zr-glitch-in");
    }
    panel.replaceChildren(next);
    if (Kit && Kit.enter && motionOn() && animate) Kit.enter(next.children, "rise", { spring: "pop", step: 45, max: 360 });
  }

  function renderHud() {
    $("zeroDay").textContent = data ? `ДЕНЬ ${String(data.day).padStart(2, "0")}` : "ДЕНЬ --";
    const fac = $("zeroFaction");
    fac.replaceChildren();
    if (data) fac.append(icon(data.faction.icon), h("span", "", data.faction.name_ru));
    const level = glitchLevel();
    root.dataset.glitch = String(level);
    const meter = $("zeroMeter");
    meter.replaceChildren();
    for (let i = 0; i < 3; i++) meter.append(h("i", i < level ? "on" : ""));
  }

  function renderCard() {
    const card = $("homeZero");
    if (!card) return;
    card.hidden = !data;
    if (!data) return;
    const n = openEvents().length;
    $("homeZeroSub").textContent = n ? `Новых сообщений: ${n}` : "Новых сообщений нет";
    card.classList.toggle("has-new", n > 0);
    const hot = $("homeZeroBadge");
    hot.hidden = !n;
    hot.textContent = String(n);
  }

  function renderAll() {
    renderCard();
    renderHud();
    renderTabs();
    if (screen() === "zero") paintPanel(false);
    maybeNotify();
    maybeBlackout();
    paintGhost();
  }

  // --- уведомление и призраки ------------------------------------------------------------------------

  function maybeNotify() {
    const box = $("zeroNotice");
    if (!box) return;
    if (blackoutOn) { box.hidden = true; return; }
    const seen = readSet(SEEN_KEY);
    const fresh_ = data && QUIET_SCREENS.includes(screen()) ? openEvents().find((e) => !seen.has(e.code)) : null;
    if (!fresh_) { if (!box.dataset.keep) box.hidden = true; return; }
    seen.add(fresh_.code);
    writeSet(SEEN_KEY, seen);
    const sender = fresh_.intro ? senderName(fresh_.intro.sender) : "ZERO";
    box.replaceChildren();
    const open = h("button", "zr-notice-open");
    open.type = "button";
    open.append(icon(SENDER_ICON[fresh_.intro ? fresh_.intro.sender : "zero"] || "ring"),
                h("span", "", `НОВОЕ СООБЩЕНИЕ · ${sender}`), h("b", "", fresh_.title_ru));
    open.addEventListener("click", () => { box.hidden = true; const go = document.querySelector('[data-open-screen="zero"]'); if (go) go.click(); });
    const close = h("button", "zr-notice-x", "×");
    close.type = "button"; close.setAttribute("aria-label", "Свернуть");
    close.addEventListener("click", () => { box.hidden = true; });
    box.append(open, close);
    box.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { box.hidden = true; }, 12000);
  }

  function paintGhost() {
    let ghost = $("zeroGhost");
    const tabCode = GHOST_TABS[screen()];
    const g = data && data.ghosts;
    const show = g && g.active && tabCode && g.pending.includes(tabCode);
    if (!show) { if (ghost) ghost.hidden = true; return; }
    if (!ghost) {
      ghost = h("button", "zr-ghostwin");
      ghost.id = "zeroGhost"; ghost.type = "button";
      ghost.setAttribute("aria-label", "Полупрозрачное окно");
      ghost.append(icon("ring"));
      document.body.append(ghost);
    }
    ghost.hidden = false;
    ghost.onclick = async () => {
      try {
        const body = await api("/api/v4/zero/ghosts", { method: "POST", body: { tab: tabCode } });
        ghost.replaceChildren(h("b", "", body.word));
        ghost.classList.add("is-word");
        setTimeout(() => refresh(true), 1400);
      } catch { /* призрак исчезнет сам */ }
    };
  }

  // --- BLACKOUT ---------------------------------------------------------------------------------------------

  function maybeBlackout() {
    if (!data || !data.blackout || !data.blackout.open || blackoutOn) return;
    if (!["schedule", "zero"].includes(screen())) return;
    const seen = readSet(BLACKOUT_KEY);
    if (seen.has(data.blackout.cause)) return;
    showBlackout(false);
  }

  function showBlackout(replay) {
    const box = $("zeroBlackout");
    const t = data.blackout.texts;
    blackoutOn = true;
    if (!replay) { const seen = readSet(BLACKOUT_KEY); seen.add(data.blackout.cause); writeSet(BLACKOUT_KEY, seen); }
    box.className = `zr-blackout tone-${t.cause.tone}`;
    box.replaceChildren();
    const dock = document.querySelector(".app-dock");
    box.style.setProperty("--dock", `${dock ? dock.offsetHeight : 90}px`);
    const head = h("div", "zr-bo-head");
    head.append(icon(SENDER_ICON[t.cause.sender] || "ring", "zr-bo-icon"), h("p", "zr-finale-tag", "BLACKOUT"), h("h2", "", t.cause.title));
    const lines = h("div", "zr-bo-lines");
    lines.append(bubble("system", { ru: t.common_ru }, "bo1"), bubble("xiaozhi", { ru: t.xiaozhi_ru }, "bo2"),
                 bubble(t.cause.sender, t.cause, "bo3"));
    const counts = Object.entries(data.blackout_counts || {});
    const names = { copy_saved: "Копий сохранено", phrase_known: "Фраз сопоставлено", key_passed: "Ключей передано" };
    if (counts.length) {
      const list = h("ul", "zr-counts");
      counts.forEach(([k, n]) => { const li = h("li"); li.append(h("b", "", String(n)), document.createTextNode(` ${names[k] || k}`)); list.append(li); });
      lines.append(list);
    }
    const bar = h("i", "zr-bo-bar");
    bar.style.setProperty("--sec", `${t.seconds}s`);
    const skip = h("button", "zr-primary", "Продолжить");
    skip.type = "button"; skip.disabled = true;
    const close = () => { clearTimeout(done); clearTimeout(unlock); box.hidden = true; blackoutOn = false; };
    skip.addEventListener("click", close);
    const unlock = setTimeout(() => { skip.disabled = false; }, motionOn() ? 8000 : 0);
    const done = setTimeout(close, t.seconds * 1000);
    box.append(head, lines, bar, h("p", "zr-hint", "Расписание, объявления и вожатые остаются внизу."), skip);
    box.hidden = false;
  }

  // --- подключение -------------------------------------------------------------------------------------------

  window.addEventListener("zhidao:auth", (event) => {
    session = event.detail; data = null; loadedAt = 0; refresh(true);
  });
  window.addEventListener("zhidao:screen", (event) => {
    if (event.detail !== "zero" && audio) { audio.pause(); }
    if (event.detail === "zero") { renderTabs(); paintPanel(true); }
    refresh(event.detail === "zero" || event.detail === "schedule").then(() => { maybeNotify(); maybeBlackout(); paintGhost(); });
    paintGhost();
  });
  setInterval(() => { if (!document.hidden) refresh(true); }, REFRESH_MS);
  const hero = $("zeroRing");
  if (hero) hero.append(ringHero());
  const homeIcon = $("homeZeroIcon");
  if (homeIcon) homeIcon.append(icon("ring"));
  if (signedIn()) refresh(true);
}());
