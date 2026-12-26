"use strict";

/* PROJECT ZERO для ZHIDAO OS 1.9: страница во фрейме окна «Сигнал 00» (его открывает zero-bridge.js).

   ZERO, Сяочжи и Система пишут перепиской (пузыри, ответы-«чипы»), а вожатые-персонажи (Михаил Юрьевич, Марк Альбертович, Анастасия Дмитриевна,
   Сунь Тяньхао) говорят как в визуальной новелле: портрет, диалоговое окно, печатающийся текст, меню выбора.

   Сервер (zero.py) решает всё: допуск и метку, какие события открыты, итоги голосований, решён ли ключ,
   какие печати выданы. Здесь только показ и нажатия: answer / solve / hint. Ничего из ответа сервера не попадает
   в разметку как HTML: только textContent. */

(function () {
  const root = document.getElementById("zx");
  const top = document.getElementById("zxTop");
  const viewBox = document.getElementById("zxView");
  const nav = document.getElementById("zxNav");
  const SVG = "http://www.w3.org/2000/svg";
  const REFRESH_MS = 60000;
  const CHAT = ["zero", "xiaozhi", "system"];
  const NOVEL = ["mu", "architect", "asya", "tianhao"];
  const POSES = {
    mu: ["mu-happy", "mu-code", "mu-calm", "mu-angry"],
    tianhao: ["tianhao-think", "tianhao-explain", "tianhao-idea", "tianhao-smile", "tianhao-serious"],
    architect: ["architect-explain", "architect-happy", "architect-surprised", "architect-serious", "architect-worry"],
    asya: ["asya-calm", "asya-smile", "asya-worry"],
  };
  const SENDER_ICON = { zero: "ring", xiaozhi: "robot", system: "system" };

  let data = null;
  let loading = null;
  let tab = "link";
  let view = { kind: "hub" };
  let busy = false;
  let audio = null;
  let osMix;
  try { if (parent!==window && frameElement?.classList.contains('zb-frame')) osMix=parent.Sound19; } catch {}
  const heard=new Set();
  function onceSound(id){
    if (!osMix || document.hidden || !frameElement?.getClientRects().length || heard.has(id)) return;
    heard.add(id);osMix.play(id);
  }
  function listenZero(node, text) {
    osMix?.lineButton?.(node,text,null,()=>audio?.pause(),'zero');
  }
  function listen(node, text, m) {
    osMix?.lineButton?.(node,text,active=>{
      if (xz && motionOn()) xz.bot.mouth?.(active);
    },()=>{
      audio?.pause();
      if (xz && m) xz.bot.mood(moodOf(m),true);
    });
  }
  if(osMix){
    osMix.frame(window);
    const pause=()=>{osMix.stopChannel('voice');audio?.pause();document.querySelectorAll('.zx-play').forEach(el=>{el.textContent='▶';el.closest('.is-playing')?.classList.remove('is-playing')})};
    window.addEventListener('message',e=>{
      if(e.origin===location.origin && e.source===parent && e.data?.type==='os19-pause')pause();
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
    const sync=()=>{if(audio){audio.volume=osMix.volume('voice');audio.muted=!audio.volume;if(!osMix.volume('voice'))pause()}};
    parent.addEventListener('sound19change',sync);
    window.addEventListener('pagehide',()=>{pause();parent.removeEventListener('sound19change',sync)},{once:true});
  }
  let novelTimer = null;
  const seen = new Set();
  const flash = {};
  const answered = {};

  const motionOn = () => !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const tell = (msg) => { try { parent.postMessage({ zhidaoZero: msg }, location.origin); } catch (e) { /* без родителя */ } };

  function h(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // --- значки ----------------------------------------------------------------------------------------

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
  const STAMP_ICON = { signal00: "disc", first_contact: "robot", key_done: "ring", voice_counted: "check",
                       discrepancy: "code", own_path: "butterfly" };

  function icon(key, cls) {
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", `zx-icon${cls ? ` ${cls}` : ""}`);
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("d", typeof key === "number" ? MARKS[(key - 1 + 10) % 10] : (PATHS[key] || PATHS.system));
    svg.append(path);
    return svg;
  }

  // --- сеть ------------------------------------------------------------------------------------------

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

  function refresh() {
    if (!loading) {
      loading = api("/api/v4/zero")
        .then((body) => { data = body.season_id && !body.staff ? body : null; })
        .catch(() => { /* следующий заход подтянет */ })
        .finally(() => { loading = null; });
    }
    return loading.then(() => { tell({ type: "badge", open: openEvents().length }); });
  }

  // --- данные для показа -----------------------------------------------------------------------------

  const nameOf = (code) => (data && data.senders && data.senders[code]) || code;
  const openEvents = () => (data ? data.events.filter((e) => !e.closed && e.options.length && e.my_option == null) : []);
  const pad2 = (n) => String(n).padStart(2, "0");

  // Записи контакта: события, где он пишет, плюс допуск и отголоски.
  function entriesOf(code) {
    const out = [];
    if (data.letter && data.day >= 2 && data.letter.sender === code) {
      out.push({ code: "letter", day: 2, title_ru: "Допуск", intro: data.letter, options: [], closed: true, pseudo: true });
    }
    data.events.forEach((e) => { if (e.intro && e.intro.sender === code) out.push(e); });
    (data.decision_cards || []).forEach((c) => {
      if (c.sender === code) out.push({ code: `card:${c.code}`, day: c.day, title_ru: c.title_ru, intro: { sender: code, ru: c.ru }, options: [], closed: true, pseudo: true });
    });
    (data.echoes || []).forEach((m, i) => {
      const who = Object.keys(data.senders).find((k) => data.senders[k] === m.speaker_ru) || "system";
      if (who === code) out.push({ code: `echo${i}`, day: 16, title_ru: "Отголосок", intro: { sender: code, ru: m.text_ru }, options: [], closed: true, pseudo: true });
    });
    (data.followups || []).forEach((m) => {
      if (m.hero === code) out.push({ code: `echo:${m.code}`, day: m.day, title_ru: "Отклик", intro: { sender: code, ru: m.ru }, options: [], closed: true, pseudo: true });
    });
    return out.sort((a, b) => a.day - b.day || (a.pseudo ? 1 : 0) - (b.pseudo ? 1 : 0));
  }

  function contacts() {
    const list = [];
    [...CHAT, ...NOVEL].forEach((code) => {
      const items = entriesOf(code);
      if (!items.length) return;
      const open = items.filter((e) => !e.closed && e.options.length && e.my_option == null).length;
      const last = items[items.length - 1];
      list.push({ code, items, open, last });
    });
    return list.sort((a, b) => (b.open ? 1 : 0) - (a.open ? 1 : 0) || b.last.day - a.last.day);
  }

  // --- аватар и сообщения ----------------------------------------------------------------------------

  function avatar(code, large) {
    const a = h("span", `zx-ava${large ? " is-lg" : ""}`);
    a.dataset.who = code;
    return a;                   // у контактов чата и героев картинка приходит из CSS (assets/zero/contacts, portraits)
  }

  function lines(el, m) {
    if (m.zh) el.append(h("span", "zx-zh", m.zh));
    if (m.pinyin) el.append(h("span", "zx-pin", m.pinyin));
    if (m.ru) el.append(h("span", "zx-ru", m.ru));
    if (m.tail) el.append(h("span", "zx-tail", m.tail));
  }

  function message(code, m, key, owner) {
    const box = h("div", `zx-msg${code === "zero" ? " is-zero" : ""}`);
    if (owner && code !== owner) box.append(h("span", "zx-label", nameOf(code)));     // голос другого героя в чужой переписке
    const body = h("div", "zx-msg-body");
    lines(body, m);
    box.append(body);
    if ((m.sender || code)==='xiaozhi') listen(body,m.ru,m);
    if ((m.sender || code)==='zero') listenZero(body,[m.ru,m.tail].filter(Boolean).join(' '));
    if (key && seen.has(key) && !motionOn()) box.style.animation = "none";
    return box;
  }

  function mine(label, gloss) {
    const box = h("div", "zx-msg is-out");
    box.append(h("span", "zx-ru", label));
    if (gloss) box.append(h("span", "zx-pin", gloss));
    box.append(h("span", "zx-tick", "✓ отправлено"));
    return box;
  }

  async function send(code, option) {
    if (busy) return;
    busy = true;
    delete flash[code];
    if (view.kind === "novel") view.resume = true;
    try {
      const body = await api("/api/v4/zero/answer", { method: "POST", body: { event: code, option } });
      if(option!=="listened" && frameElement?.getClientRects().length) osMix?.play('decision');
      if (body.reply || body.reply_ru) answered[code] = body;
      await refresh();
    } catch (error) {
      flash[code] = error.message;
      if (error.status === 409) await refresh();
    } finally {
      busy = false;
      paint(false);
    }
  }

  function chip(e, o, i) {
    const b = h("button", `zx-chip${e.my_option === o.code ? " is-mine" : ""}`);
    b.type = "button";
    b.style.setProperty("--i", String(i));
    b.append(h("b", "", o.label_ru));
    if (o.gloss_ru) b.append(h("span", "zx-gl", o.gloss_ru));
    if (o.pinyin) b.append(h("small", "", o.pinyin));
    b.addEventListener("click", () => send(e.code, o.code));
    return b;
  }

  const RESULT_RU = {
    neutral: "Итог не набрался: нейтрально", mixed: "Мнения разошлись", quarantine: "Копия в карантине",
    saved: "Копия сохранена", destroyed: "Копия уничтожена", architect: "Передано Марку Альбертовичу",
    none: "Общей фразы пока нет", mu: "Сторона Михаила Юрьевича", zero: "Сторона ZERO", control: "CONTROL",
  };
  function resultText(e, fallback) {
    if (e.neutral && e.neutral_ru) return e.neutral_ru;
    const o = e.options.find((x) => x.code === e.result);
    return `Итог смены: ${o ? o.label_ru : (RESULT_RU[e.result] || fallback)}`;
  }
  function resultLine(e) {
    return h("p", "zx-result", resultText(e, "подведён"));
  }

  function summaryList(e) {
    const list = h("ul", "zx-summary");
    for (const [code, pct] of Object.entries(e.summary)) {
      const o = e.options.find((x) => x.code === code);
      const li = h("li");
      li.append(h("span", "", `${o ? o.label_ru : code}  ${pct}%`));
      const bar = h("i", "zx-bar");
      bar.style.setProperty("--w", `${pct}%`);
      li.append(bar);
      list.append(li);
    }
    return list;
  }

  function voiceBubble(e) {
    const box = h("div", "zx-msg is-zero");
    const row = h("div", "zx-voice");
    const play = h("button", "zx-play", "▶");
    play.type = "button";
    play.setAttribute("aria-label", "Послушать запись");
    const wave = h("div", "zx-wave");
    for (let i = 0; i < 26; i++) { const b = h("i"); b.style.setProperty("--h", String((i * 7) % 9 + 1)); wave.append(b); }
    row.append(play, wave, h("span", "zx-dur", "0:09"));
    play.addEventListener("click", () => {
      if (!audio) {
        audio = new Audio("./assets/zero/track00.mp3");
        audio.addEventListener("ended", () => { row.classList.remove("is-playing"); play.textContent = "▶"; send(e.code, "listened"); });
      }
      if(osMix){
        const level=osMix.volume('voice');
        if(!level){play.textContent='Звук выключен';return}
        audio.volume=level;audio.muted=false;
      }
      if (audio.paused) { osMix?.stopChannel('voice'); audio.play().then(() => { row.classList.add("is-playing"); play.textContent = "❚❚"; }).catch(() => {}); }
      else { audio.pause(); row.classList.remove("is-playing"); play.textContent = "▶"; }
    });
    box.append(row);
    return box;
  }

  // --- переписка ---------------------------------------------------------------------------------------

  function replyOf(e) {
    const f = answered[e.code];
    return { reply: (f && f.reply) || e.reply, ru: (f && f.reply_ru) || e.reply_ru };
  }

  // Сяочжи в шапке своей переписки: одна фигурка на всё время, чтобы перерисовка не пересоздавала 3D
  let xz = null;
  function xzHead(m) {
    if (!window.Xiaozhi) return null;
    if (!xz) {
      const node = h("div", "zx-xz");
      xz = { node, bot: window.Xiaozhi.mount(node, { mini: true, externalVoice: !!osMix, mood: moodOf(m) }), said: null };
    }
    const said = m ? m.ru || m.zh || "" : "";
    if (said !== xz.said) { xz.bot.mood(moodOf(m), true); if (!osMix && xz.said !== null) xz.bot.talk(1600); xz.said = said; }
    return xz.node;
  }
  const moodOf = (m) => (m && m.mood) || "calm";
  function xzDrop() { if (xz) { xz.bot.destroy(); xz = null; } }

  function chatView(code) {
    const items = entriesOf(code);
    const wrap = h("section", "zx-chat");
    const head = h("div", "zx-chat-head");
    const back = h("button", "zx-back", "‹");
    back.type = "button";
    back.setAttribute("aria-label", "Назад к контактам");
    back.addEventListener("click", () => { view = { kind: "hub" }; paint(true); });
    const who = h("div");
    who.append(h("b", "", nameOf(code)));
    const st = h("small");
    const bars = h("span", "zx-bars");
    bars.append(h("i"), h("i"), h("i"));
    st.append(bars, document.createTextNode(code === "zero" ? "сигнал нестабилен" : "на связи"));
    who.append(st);
    const figure = code === "xiaozhi" && window.Xiaozhi ? h("div", "zx-xz-slot") : null;
    head.append(back, figure || avatar(code, true), who);

    const stream = h("div", "zx-stream");
    let lastDay = 0;
    let lastSaid = null;                                    // последняя реплика Сяочжи задаёт лицо
    const say = (m, key) => {
      const box = message(code, m, key, code);
      if (figure && (!m.sender || m.sender === code)) {
        lastSaid = m;
        if(!osMix) box.addEventListener("click", () => { xz.bot.mood(moodOf(m), true); xz.bot.talk(1200); });   // talk и озвучивает
      }
      return box;
    };
    const live = [];
    items.forEach((e) => {
      if (e.day !== lastDay) { stream.append(h("div", "zx-divider", `ДЕНЬ ${pad2(e.day)}`)); lastDay = e.day; }
      if (e.title_ru && !e.pseudo) stream.append(h("div", "zx-divider", e.title_ru));
      if (e.prelude) {
        stream.append(message(e.prelude.sender, e.prelude, `p:${e.code}`, code));
        if (e.prelude.sender === code) lastSaid = e.prelude;
      }
      if (e.intro) stream.append(say(e.intro, `i:${e.code}`));
      if (e.code === "d1_track" && !e.closed) stream.append(voiceBubble(e));
      if (e.note_ru && !e.closed) stream.append(h("p", "zx-note", e.note_ru));
      const o = e.options.find((x) => x.code === e.my_option);
      if (o) {
        stream.append(mine(o.label_ru, o.pinyin || o.gloss_ru));
        const r = replyOf(e);
        if (r.reply) stream.append(say(r.reply, `r:${e.code}`));
        else if (r.ru) stream.append(say({ ru: r.ru, mood: o.mood }, `r:${e.code}`));
      }
      if (e.summary && Object.keys(e.summary).length) stream.append(summaryList(e));
      if (e.result) stream.append(resultLine(e));
      if (e.result_card) {
        stream.append(message(e.result_card.sender, e.result_card, `c:${e.code}`, code));
        if (e.result_card.sender === code) lastSaid = e.result_card;
      }
      if (!e.closed && e.options.length) live.push(e);
    });

    if (figure) figure.append(xzHead(lastSaid));

    const composer = h("div", "zx-composer");
    live.forEach((e) => {
      if (live.length > 1) composer.append(h("span", "zx-label", e.title_ru));
      e.options.forEach((o, i) => composer.append(chip(e, o, i)));
      if (e.kind === "vote") composer.append(h("p", "zx-hint", "До закрытия голосования ответ можно изменить."));
      if (flash[e.code]) { const err = h("p", "zx-error", flash[e.code]); err.setAttribute("role", "alert"); composer.append(err); }
    });
    if (!live.length) composer.append(h("p", "zx-hint", "Новых сообщений нет. Загляни позже."));
    wrap.append(head, stream, composer);
    requestAnimationFrame(() => { stream.scrollTop = stream.scrollHeight; });
    items.forEach((e) => { seen.add(`i:${e.code}`); seen.add(`r:${e.code}`); });
    return wrap;
  }

  // --- визуальная новелла ------------------------------------------------------------------------------

  function sentences(text) {
    const parts = (text || "").split(/(?<=[.!?…»])\s+/).filter(Boolean);
    const out = [];
    parts.forEach((p) => {
      if (out.length && out[out.length - 1].length < 42) out[out.length - 1] += ` ${p}`; else out.push(p);
    });
    return out;
  }

  function beatsOf(code, e) {
    const beats = [];
    if (e.prelude) beats.push({ who: e.prelude.sender, zh: e.prelude.zh, pinyin: e.prelude.pinyin, ru: e.prelude.ru });
    if (e.intro) {
      const parts = sentences(e.intro.ru);
      if (!parts.length) parts.push("");
      parts.forEach((p, i) => beats.push({ who: code, zh: i === 0 ? e.intro.zh : "", pinyin: i === 0 ? e.intro.pinyin : "", ru: p, tail: i === parts.length - 1 ? e.intro.tail : "" }));
    }
    if (e.note_ru && !e.closed) beats.push({ who: "system", ru: e.note_ru });
    return beats;
  }

  function afterBeats(code, e) {
    const out = [];
    const o = e.options.find((x) => x.code === e.my_option);
    if (o) {
      out.push({ who: "me", ru: o.label_ru, pinyin: o.pinyin || o.gloss_ru });
      const r = replyOf(e);
      if (r.reply) out.push({ who: code, ...r.reply });
      else if (r.ru) sentences(r.ru).forEach((p) => out.push({ who: code, ru: p }));
    }
    if (e.result_card) out.push({ who: e.result_card.sender, ru: e.result_card.ru });
    if (e.result) out.push({ who: "system", ru: resultText(e, "подведён") });
    return out;
  }

  function novelView(code) {
    clearInterval(novelTimer);
    const items = entriesOf(code);
    const real = items.filter((e) => !e.pseudo);
    const current = items.find((e) => !e.closed && e.options.length && e.my_option == null) || real[real.length - 1] || items[items.length - 1];
    const echoes = items.filter((e) => e.pseudo && (e.code.startsWith("echo") || e.code.startsWith("card:")) && e.day >= current.day && e !== current);
    const beats = [...beatsOf(code, current), ...afterBeats(code, current)];
    echoes.forEach((e) => beats.push(...beatsOf(code, e)));
    const pastBeats = [];
    items.filter((e) => e !== current && !echoes.includes(e)).forEach((e) => pastBeats.push({ who: "system", ru: `ДЕНЬ ${pad2(e.day)} · ${e.title_ru}` }, ...beatsOf(code, e), ...afterBeats(code, e)));
    const choosing = !current.closed && current.options.length && current.my_option == null;
    const wrap = h("section", "zx-vn");
    wrap.dataset.who = code;
    const bg = h("div", "zx-vn-bg");
    const stage = h("div", "zx-vn-stage");
    const topbar = h("div", "zx-vn-top");
    const back = h("button", "zx-back", "‹");
    back.type = "button";
    back.setAttribute("aria-label", "Назад к контактам");
    back.addEventListener("click", () => { clearInterval(novelTimer); view = { kind: "hub" }; paint(true); });
    const title = h("span", "zx-vn-title", `ДЕНЬ ${pad2(current.day)} · ${current.title_ru}`);
    const logBtn = h("button", "zx-soft", "Журнал");
    logBtn.type = "button";
    topbar.append(back, title, logBtn);
    const dialog = h("div", "zx-dialog");
    const name = h("div", "zx-name", nameOf(code));
    const line = h("div", "zx-line");
    const next = h("span", "zx-next", "▼");
    next.setAttribute("aria-hidden", "true");
    dialog.append(name, line, next);
    wrap.append(bg, stage, topbar, dialog);

    const introCount = beatsOf(code, current).length;
    let i = view.resume && current.my_option != null ? introCount - 1 : -1;
    view.resume = false;
    let typing = false;
    let pose = 0;

    const showPortrait = (who) => {
      if (who === "me" || who === "system") return;
      stage.replaceChildren();
      const poses = POSES[who];
      if (who === "asya") {                 // голографические крылья: отдельный слой позади, мерцает
        const wings = h("img", "zx-wings");
        wings.alt = "";
        wings.src = "./assets/zero/portraits/asya-wings.webp";
        stage.append(wings);
      }
      const img = h("img", `zx-portrait${poses ? "" : " is-svg"}`);
      img.alt = "";
      img.src = poses ? `./assets/zero/portraits/${poses[pose % poses.length]}.webp` : "./assets/zero/asya.svg";
      stage.append(img);
    };

    const finishLine = (b) => {
      typing = false;
      clearInterval(novelTimer);
      const rest = line.querySelector(".zx-rest");
      if (rest) { rest.classList.remove("zx-rest"); }
      wrap.classList.remove("is-talking");
      next.hidden = false;
    };

    const say = (b) => {
      line.replaceChildren();
      name.textContent = b.who === "me" ? "Ты" : nameOf(b.who);
      line.setAttribute("aria-label", [b.zh, b.pinyin, b.ru, b.tail].filter(Boolean).join(" "));
      if (b.zh) line.append(h("span", "zx-zh", b.zh));
      if (b.pinyin) line.append(h("span", "zx-pin", b.pinyin));
      const ru = h("span", "zx-ru");
      const shown = h("span"), rest = h("span", "zx-rest");
      ru.append(shown, rest);
      line.append(ru);
      if (b.tail) line.append(h("span", "zx-tail", b.tail));
      const text = b.ru || "";
      if (!motionOn() || !text) { shown.textContent = text; return finishLine(b); }
      typing = true; next.hidden = true; wrap.classList.add("is-talking");
      let n = 0;
      rest.textContent = text;
      novelTimer = setInterval(() => {
        n += 2;
        shown.textContent = text.slice(0, n);
        rest.textContent = text.slice(n);
        if (n >= text.length) finishLine(b);
      }, 26);
    };

    const choices = () => {
      if (current.code === 'd15_stand' && !current.closed && current.my_option == null) onceSound('duel');
      const box = h("div", "zx-choices");
      current.options.forEach((o, k) => { const c = chip(current, o, k); box.append(c); });
      wrap.append(box);
    };

    const end = () => {
      dialog.hidden = true;
      next.hidden = true;
      const box = h("div", "zx-vn-end");
      const open = !current.closed && current.options.length;
      if (open && current.my_option != null) {
        const again = h("button", "zx-soft", "Изменить ответ");
        again.type = "button";
        again.addEventListener("click", () => { box.remove(); choices(); });
        box.append(h("p", "", "Ответ принят"), again);
      } else box.append(h("p", "", "Сцена окончена"));
      const leave = h("button", "zx-gold", "К контактам");
      leave.type = "button";
      leave.addEventListener("click", () => { view = { kind: "hub" }; paint(true); });
      box.append(leave);
      if (flash[current.code]) { const err = h("p", "zx-error", flash[current.code]); err.setAttribute("role", "alert"); box.append(err); }
      wrap.append(box);
    };

    const advance = () => {
      if (typing) { finishLine(); return; }
      if (wrap.querySelector(".zx-choices, .zx-vn-end, .zx-log")) return;
      i += 1;
      if (i >= beats.length) { if (choosing && current.my_option == null) { dialog.hidden = true; choices(); } else end(); return; }
      if (i > 0 && beats[i].who === beats[i - 1].who) pose += 1;
      showPortrait(beats[i].who);
      say(beats[i]);
    };
    dialog.addEventListener("click", advance);
    dialog.tabIndex = 0;
    dialog.setAttribute("role", "button");
    dialog.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); advance(); } });

    logBtn.addEventListener("click", () => {
      const log = h("div", "zx-log");
      const bar = h("div", "zx-log-bar");
      const close = h("button", "zx-soft", "Закрыть журнал");
      close.type = "button";
      close.addEventListener("click", () => log.remove());
      bar.append(close);
      const body = h("div", "zx-log-body");
      [...pastBeats, ...beats.slice(0, Math.max(i, 0) + 1)].forEach((b) => {
        const p = h("p");
        p.append(h("b", "", b.who === "me" ? "Ты" : nameOf(b.who)), document.createTextNode([b.zh, b.ru].filter(Boolean).join(" · ")));
        body.append(p);
      });
      if (!body.children.length) body.append(h("p", "", "Журнал пуст."));
      log.append(bar, body);
      wrap.append(log);
    });

    advance();
    seen.add(`n:${current.code}`);
    return wrap;
  }

  // Сцена-воспоминание героя: короткая новелла с кадром, в конце две реакции. Ничего не решает в игре.
  async function reactMemory(code, reaction) {
    if (busy) return;
    busy = true;
    try {
      await api("/api/v4/zero/memory", { method: "POST", body: { code, reaction } });
      await refresh();
    } catch (error) {
      flash[`memory:${code}`] = error.message;
    } finally {
      busy = false;
      paint(false);
    }
  }

  // Страница-комикс: панели (рисунки Codex) открываются по нажатию, реплики-облачка делает код, пиньинь по нажатию на облачко.
  function memoryView(code) {
    clearInterval(novelTimer);
    const m = (data.memories || []).find((x) => x.code === code);
    if (!m) { view = { kind: "hub" }; return hubView(); }
    const wrap = h("section", "zx-comic");
    wrap.dataset.who = m.hero;
    const topbar = h("div", "zx-vn-top");
    const back = h("button", "zx-back", "‹");
    back.type = "button";
    back.setAttribute("aria-label", "Назад к контактам");
    back.addEventListener("click", () => { view = { kind: "hub" }; paint(true); });
    topbar.append(back, h("span", "zx-vn-title", `ДЕНЬ ${pad2(m.day)} · ${m.title_ru}`));
    const page = h("div", "zx-page");
    const panels = m.panels.map((pn, k) => {
      const box = h("div", "zx-panel");
      box.dataset.size = pn.size;
      const frame = h("div", "zx-frame");                        // рисунок отдельно, реплики под ним: лица не перекрываются
      const art = h("img", "zx-panel-art");
      art.alt = "";
      art.src = `./assets/zero/memories/${pn.code}.webp`;
      art.addEventListener("error", () => {                      // рисунка ещё нет: на панели стоит портрет героя
        art.remove();
        box.classList.add("is-missing");
        const who = pn.lines.map((i) => m.lines[i].who).find((w) => POSES[w]);
        if (who) { const face = h("img", "zx-panel-face"); face.alt = ""; face.src = `./assets/zero/portraits/${POSES[who][k % POSES[who].length]}.webp`; frame.prepend(face); }
      });
      frame.append(art);
      if (pn.sfx) frame.append(h("span", "zx-sfx", pn.sfx));
      box.append(frame);
      const talk = h("div", "zx-talk");
      pn.lines.forEach((li, n) => {
        const line = m.lines[li];
        const bub = h("div", `zx-bubble${line.who === "system" ? " is-caption" : ""}${n % 2 ? " is-right" : ""}`);
        bub.dataset.who = line.who;
        if (line.who !== "system") bub.append(h("small", "", nameOf(line.who)));
        if (line.zh) bub.append(h("span", "zx-zh", line.zh));
        let pin = null;
        if (line.pinyin) { pin = h("span", "zx-pin", line.pinyin); pin.hidden = true; bub.append(pin); }
        bub.append(h("span", "zx-ru", line.ru));
        if (pin) {
          bub.tabIndex = 0;
          bub.setAttribute("role", "button");
          bub.setAttribute("aria-label", `${line.zh} ${line.ru}. Нажми, чтобы увидеть пиньинь`);
          const toggle = () => { pin.hidden = !pin.hidden; };
          bub.addEventListener("click", (ev) => { ev.stopPropagation(); toggle(); });
          bub.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); toggle(); } });
        }
        talk.append(bub);
        if(line.who==='xiaozhi') listen(talk,line.ru);
        if(line.who==='zero') listenZero(talk,line.ru);
      });
      box.append(talk);
      return box;
    });
    page.append(...panels);
    const foot = h("div", "zx-comic-foot");
    let shown = m.my_reaction ? panels.length : 0;
    const showFoot = () => {
      foot.replaceChildren();
      if (shown < panels.length) {
        const next = h("button", "zx-gold", shown ? "Дальше ▼" : "Читать");
        next.type = "button";
        next.addEventListener("click", reveal);
        foot.append(next);
      } else if (m.my_reaction) {
        foot.append(h("p", "zx-ru", m.reply_ru || "Сцена окончена"));
        if(m.hero==='xiaozhi' && m.reply_ru) listen(foot,m.reply_ru);
        if(m.hero==='zero' && m.reply_ru) listenZero(foot,m.reply_ru);
        const leave = h("button", "zx-gold", "К контактам");
        leave.type = "button";
        leave.addEventListener("click", () => { view = { kind: "hub" }; paint(true); });
        foot.append(leave);
      } else {
        const box = h("div", "zx-choices");
        m.reactions.forEach((r) => {
          const c = h("button", "zx-chip", r.label_ru);
          c.type = "button";
          c.addEventListener("click", () => reactMemory(m.code, r.code));
          box.append(c);
        });
        foot.append(box);
      }
      const err = flash[`memory:${m.code}`];
      if (err) { const e = h("p", "zx-error", err); e.setAttribute("role", "alert"); foot.append(e); }
    };
    const paintPanels = () => panels.forEach((p, k) => { p.hidden = k >= shown; });
    function reveal() {
      if (shown >= panels.length) return;
      panels[shown].classList.add("is-new");
      shown += 1;
      paintPanels();
      showFoot();
      requestAnimationFrame(() => { panels[shown - 1].scrollIntoView({ block: "nearest", behavior: motionOn() ? "smooth" : "auto" }); });
    }
    paintPanels();
    showFoot();
    wrap.append(topbar, page, foot);
    return wrap;
  }

  // --- панели ------------------------------------------------------------------------------------------

  function finaleCard(f) {
    onceSound('finale');
    const box = h("article", "zx-card");
    box.dataset.ending = f.ending;
    const t = f.texts;
    if (!finaleRing || finaleRing.ending !== f.ending) {
      if (finaleRing && finaleRing.api) finaleRing.api.destroy();
      finaleRing = { ...ring("zx-ring is-finale", { mode: "finale", ending: f.ending }), ending: f.ending };
      if (finaleRing.api) finaleRing.api.play("assemble");
    }
    box.append(h("p", "zx-sub", "ПОСЛЕДНИЙ ПРОТОКОЛ"), finaleRing.host, h("h2", "zx-finale-title", t.title));
    const end = h("div", "zx-msg");
    const body = h("div", "zx-msg-body");
    lines(body, t.ending);
    if(t.ending.sender==='zero') listenZero(body,t.ending.ru);
    end.append(body);
    box.append(end, h("p", "zx-note", t.ending.cost_ru));
    for (const m of f.modifiers) {
      const mod = t.modifiers[m];
      const row = h("p", "zx-note");
      const art = h("img");
      art.src = `./assets/zero/finale/mod-${m}.svg`;
      art.alt = "";
      row.append(art, h("b", "", mod.title), document.createTextNode(` · ${mod.ru}`));
      box.append(row);
    }
    const ep = f.epilogue;
    box.append(h("p", "zx-sub", "ТВОЙ ЭПИЛОГ"), h("p", "zx-label", ep.speaker_ru), h("p", "zx-ru", ep.text_ru));
    if(ep.speaker_ru===nameOf('xiaozhi')) listen(box,ep.text_ru);
    if(ep.speaker_ru===nameOf('zero')) listenZero(box,ep.text_ru);
    const counts = Object.entries(f.counts);
    if (counts.length) {
      const list = h("ul", "zx-counts");
      counts.forEach(([k, n]) => { const li = h("li"); li.append(h("b", "", String(n)), document.createTextNode(` ${f.count_names_ru[k]}`)); list.append(li); });
      box.append(h("p", "zx-sub", "ИТОГИ СМЕНЫ"), list);
    }
    const bye = f.farewell;
    if (bye) {
      const letter = h("div", "zx-farewell");
      letter.append(h("p", "zx-sub", "ПИСЬМО ДЛЯ ТЕБЯ"), h("p", "zx-label", bye.speaker_ru));
      bye.parts.forEach((part) => {
        letter.append(h("p", "zx-ru", part));
        if(bye.hero==='xiaozhi') listen(letter,part);
        if(bye.hero==='zero') listenZero(letter,part);
      });
      const said = h("div", "zx-msg-body");
      lines(said, { zh: bye.zh, pinyin: bye.pinyin, ru: bye.tail });
      letter.append(said);
      if(bye.hero==='xiaozhi') listen(letter,bye.zh);
      if(bye.hero==='zero') listenZero(letter,bye.tail);
      box.append(letter);
    }
    const ac = f.after_credits, part = t.after_credits[ac.version];
    const scene = h("div", "zx-credits");
    scene.append(h("p", "zx-sub", "ПОСЛЕ ТИТРОВ"), h("p", "zx-label", part.sender_ru));
    const b2 = h("div", "zx-msg-body");
    lines(b2, part);
    scene.append(b2);
    if (part.sign) scene.append(h("p", "zx-sign", part.sign));
    if (ac.version === "A" && ac.teaser) { const b3 = h("div", "zx-msg-body"); lines(b3, part.teaser); scene.append(b3); }
    if (ac.genesis) scene.append(h("p", "zx-sign", `${t.after_credits.genesis.sign} ${t.after_credits.genesis.ru}`));
    box.append(scene);
    if(osMix && !heard.has('credits') && window.IntersectionObserver){
      const observer=new IntersectionObserver(entries=>{
        if(entries.some(e=>e.isIntersecting)){
          if(scene.isConnected && !document.hidden) onceSound('credits');
          observer.disconnect();
        }
      });
      observer.observe(scene);
      scene._soundObserver=observer;
    }
    return box;
  }

  // «Пока тебя не было»: закрытые события, где ребёнок не ответил. Тепло и без упрёка: смена справилась без него.
  function missedCard() {
    const missed = data.events.filter((e) => e.closed && e.my_option == null && e.options.length && e.day < data.day)
      .sort((a, b) => b.day - a.day);
    if (!missed.length) return null;
    const box = h("details", "zx-card zx-missed");
    box.append(h("summary", "", `Пока тебя не было · ${missed.length}`));
    box.append(h("p", "zx-hint", "Ничего страшного: смена справилась без тебя. Вот что произошло."));
    const list = h("ul", "zx-summary");
    missed.slice(0, 6).forEach((e) => {
      const outcome = e.result ? resultText(e, "итог подведён").replace(/^Итог смены: /, "") : "этот выбор закрыт";
      const li = h("li");
      li.append(h("b", "", `ДЕНЬ ${pad2(e.day)} · ${e.title_ru}`), document.createTextNode(` — ${outcome}`));
      list.append(li);
    });
    if (missed.length > 6) list.append(h("li", "zx-hint", `…и ещё ${missed.length - 6}`));
    box.append(list);
    return box;
  }

  // Кольца ZeroRing: хаб и финал держат один экземпляр (не сбрасывается при обновлении), печати и значки создаются заново.
  let hubRing = null, finaleRing = null;
  let smallRings = [];
  function ring(cls, options) {
    const host = h("div", cls);
    const api = window.ZeroRing ? window.ZeroRing.mount(host, options) : null;
    return { host, api };
  }
  function smallRing(cls, options, action) {
    const r = ring(cls, options);
    if (r.api) { smallRings.push(r.api); if (action) r.api.play(action); }
    return r.host;
  }
  function hubRingNode() {
    const state = { day: data.day, glitch: glitchLevel() };
    if (!hubRing) onceSound("ring");
    if (!hubRing) hubRing = ring("zx-ring", { mode: "hub", ...state });
    else if (hubRing.api) hubRing.api.update(state);
    return hubRing.host;
  }

  function hubView() {
    const wrap = h("div", "zx-pad");
    if (!data.finale) wrap.append(hubRingNode());
    if (data.finale) wrap.append(finaleCard(data.finale));
    const missed = missedCard();
    if (missed) wrap.append(missed);
    const n = openEvents().length;
    wrap.append(h("p", "zx-sub", n ? `НОВЫХ СООБЩЕНИЙ: ${n}` : "СВЯЗЬ"));
    const list = h("div", "zx-contacts");
    contacts().forEach((c) => {
      const row = h("button", "zx-row");
      row.type = "button";
      const mid = h("div");
      mid.append(h("b", "", nameOf(c.code)));
      const prev = (c.last.intro && c.last.intro.ru) || c.last.title_ru || "";
      mid.append(h("small", "", prev));
      const meta = h("div", "zx-meta");
      meta.append(h("span", "zx-kind", NOVEL.includes(c.code) ? "СЦЕНА" : "ЧАТ"), h("span", "", `ДЕНЬ ${pad2(c.last.day)}`));
      if (c.open) meta.append(h("span", "zx-badge", String(c.open)));
      row.append(avatar(c.code), mid, meta);
      row.addEventListener("click", () => { if (NOVEL.includes(c.code) || c.code==='zero') osMix?.play(c.code);
        view = { kind: NOVEL.includes(c.code) ? "novel" : "chat", code: c.code }; paint(true); });
      list.append(row);
    });
    wrap.append(list);
    if (!list.children.length) wrap.append(h("p", "zx-empty", "Новых сообщений нет. Загляни позже."));
    const mems = data.memories || [];
    if (mems.length) {
      wrap.append(h("p", "zx-sub", "ВОСПОМИНАНИЯ"));
      const box = h("div", "zx-contacts");
      mems.slice().sort((a, b) => b.day - a.day).forEach((m) => {
        const row = h("button", "zx-row");
        row.type = "button";
        const mid = h("div");
        mid.append(h("b", "", m.title_ru), h("small", "", nameOf(m.hero)));
        const meta = h("div", "zx-meta");
        meta.append(h("span", "zx-kind", "ВОСПОМИНАНИЕ"), h("span", "", `ДЕНЬ ${pad2(m.day)}`));
        if (!m.my_reaction) meta.append(h("span", "zx-badge", "!"));
        row.append(avatar(m.hero), mid, meta);
        row.addEventListener("click", () => { view = { kind: "memory", code: m.code }; paint(true); });
        box.append(row);
      });
      wrap.append(box);
    }
    return wrap;
  }

  function puzzleCard(code, p) {
    const box = h("article", `zx-card${p.solved ? " is-solved" : ""}`);
    const t = h("h3");
    t.append(h("span", "zx-day", `МЕТКА ${pad2(p.label)}`), document.createTextNode(code === "d3_key" ? "Две из трёх" : "Три фрагмента"));
    const mark = h("div", "zx-mark");
    if (p.solved) box.append(t);
    else {
      mark.append(icon(p.label), h("span", "", "Найди того, у кого такой же значок"));
      box.append(t, mark, h("p", "zx-note", p.find_hint_ru));
    }
    const slots = h("div", "zx-slots");
    p.blocks.forEach((b) => {
      const s = h("div", `zx-slot${b ? "" : " is-hidden"}`);
      if (!b) { if (p.solved) return; s.append(icon("lock"), h("small", "", "спрятано")); } else lines(s, b);
      slots.append(s);
    });
    box.append(slots);
    if (p.solved) { box.append(h("p", "zx-result", code === "d3_key" ? "我们在这里 · Мы здесь. Знак собран." : "История собрана.")); return box; }
    const msg = h("p", "zx-hint");
    msg.setAttribute("aria-live", "polite");
    const hintBtn = h("button", "zx-soft", "Подсказка Сяочжи");
    hintBtn.type = "button";
    hintBtn.addEventListener("click", async () => {
      try {
        const body = await api(`/api/v4/zero/puzzles/${code}/hint`, { method: "POST" });
        const b = body.block || {};
        msg.textContent = `Сяочжи: ${[b.zh, b.pinyin, b.ru].filter(Boolean).join(" · ")}`;
      } catch (error) { msg.textContent = error.message; }
    });
    if (p.solve_by) { box.append(msg, hintBtn); return box; }
    const label = h("label", "zx-label", "Введи всю фразу");
    const input = h("input", "zx-input");
    input.type = "text"; input.autocomplete = "off"; input.maxLength = 60;
    input.placeholder = "Пиньинь или иероглифы";
    input.id = `zxPhrase-${code}`;
    label.htmlFor = input.id;
    const go = h("button", "zx-gold", "Проверить");
    go.type = "button";
    const submit = async () => {
      const phrase = input.value.trim();
      if (!phrase) return;
      go.disabled = true;
      try {
        const body = await api(`/api/v4/zero/puzzles/${code}/solve`, { method: "POST", body: { phrase } });
        if (body.solved) { if(frameElement?.getClientRects().length) osMix?.play('secret'); await refresh(); paint(false); return; }
        msg.textContent = "Пока не совпало. Проверь порядок слов.";
        box.classList.add("is-wrong");
        setTimeout(() => box.classList.remove("is-wrong"), 600);
      } catch (error) { msg.textContent = error.message; }
      go.disabled = false;
    };
    go.addEventListener("click", submit);
    input.addEventListener("keydown", (ev) => { if (ev.key === "Enter" && !ev.isComposing) submit(); });
    box.append(label, input, go, msg, hintBtn);
    return box;
  }

  const FILES = [["ZERO_001.LOG", false], ["ARCHITECT_MEMO.TXT", false], ["HAINAN_04.DAT", false], ["禁止访问.SYS", true]];

  function filesPanel() {
    const wrap = h("div", "zx-pad");
    for (const [code, p] of Object.entries(data.puzzles || {})) wrap.append(puzzleCard(code, p));
    if (data.keys_solved) wrap.append(h("p", "zx-note", `Ключей собрано всей сменой: ${data.keys_solved}`));
    for (const doc of Object.values(data.documents || {})) {
      const box = h("article", "zx-card");
      const t = h("h3");
      t.append(h("span", "zx-day", "ДОКУМЕНТ"), document.createTextNode(doc.mine === "red" ? "Красный" : "Синий"));
      box.append(t);
      for (const [colour, item] of Object.entries(doc.items)) {
        const part = h("div", `zx-doc is-${colour}`);
        part.append(h("small", "", item.source_ru));
        lines(part, item);
        box.append(part);
      }
      if (Object.keys(doc.items).length < 2) box.append(h("p", "zx-hint", "Второй документ у другого цвета. Найди того, у кого он."));
      wrap.append(box);
    }
    if (data.voices) {
      const box = h("article", "zx-card");
      const t = h("h3");
      t.append(h("span", "zx-day", "ПЯТЬ ГОЛОСОВ"), document.createTextNode("Тебе пришли два"));
      box.append(t);
      data.voices.forEach((v) => { box.append(h("span", "zx-label", nameOf(v.code))); const m = h("div", "zx-msg"); const b = h("div", "zx-msg-body"); lines(b, { zh: v.zh, pinyin: v.pinyin, ru: v.text_ru }); if(v.code==='zero') listenZero(b,v.text_ru); m.append(b); box.append(m); });
      box.append(h("p", "zx-hint", "Остальные три голоса есть у других. Спроси, что они слышали."));
      wrap.append(box);
    }
    if (data.ghosts) {
      const g = data.ghosts, found = Object.entries(g.found);
      const box = h("article", "zx-card");
      const t = h("h3");
      t.append(h("span", "zx-day", "ПРИЗРАКИ"), document.createTextNode(`Найдено ${found.length} из ${g.total}`));
      box.append(t, h("p", "zx-ghostphrase", found.length ? found.map(([, w]) => w).join(" · ") : "…"));
      if (g.complete_count) box.append(h("p", "zx-note", `Фразу собрали: ${g.complete_count}`));
      wrap.append(box);
    }
    const files = h("div", "zx-files");
    FILES.forEach(([name, zh]) => {
      const f = h("div", "zx-file");
      f.append(icon("lock"), h("b", "", name), h("small", "", zh ? "jìnzhǐ fǎngwèn · доступ запрещён" : "доступ закрыт"));
      files.append(f);
    });
    wrap.append(h("p", "zx-sub", "ЗАКРЫТЫЕ ФАЙЛЫ"), files);
    return wrap;
  }

  function dossierPanel() {
    const wrap = h("div", "zx-pad");
    const role = h("article", "zx-card");
    const t = h("h3");
    t.append(h("span", "zx-day", "ДОПУСК"));
    const head = h("div", "zx-role");
    let badge;
    if (window.ZeroRing) badge = smallRing("zx-role-art", { mode: "badge", code: data.faction.code });
    else { badge = h("img"); badge.src = `./assets/zero/factions/${data.faction.code}.svg`; badge.alt = ""; }
    onceSound('agent');
    head.append(badge, h("b", "", data.faction.name_ru));
    role.append(t, head);
    wrap.append(role);
    const time = h("article", "zx-card");
    const tt = h("h3");
    tt.append(h("span", "zx-day", "ХРОНОЛОГИЯ"));
    time.append(tt);
    const list = h("ol", "zx-timeline");
    const items = [];
    data.events.filter((e) => e.my_option != null).forEach((e) => {
      const o = e.options.find((x) => x.code === e.my_option);
      const glue = /[?!.]$/.test(e.title_ru) ? " " : ": ";
      items.push([e.day, `${e.title_ru}${o ? `${glue}${o.label_ru}${o.pinyin ? ` · ${o.pinyin}` : ""}` : ""}`]);
    });
    if (data.blackout && data.blackout.open) items.push([12, `BLACKOUT · ${data.blackout.texts.cause.title}`]);
    const DECISION_RU = { asya_anchor: [14, "Анастасия Дмитриевна и якорь", { restore: "память восстановили", hide: "якорь спрятали" }],
                          tianhao_archive: [16, "Сунь Тяньхао и архив ONE", { publish: "архив опубликовали", keep: "архив сохранили" }] };
    for (const [code, value] of Object.entries(data.decisions || {})) {
      const info = DECISION_RU[code];
      if (info) items.push([info[0], `${info[1]}: ${info[2][value] || value}`]);
    }
    items.sort((a, b) => a[0] - b[0]).forEach(([d, text]) => {
      const li = h("li");
      li.append(h("small", "", `ДЕНЬ ${pad2(d)}`), h("span", "", text));
      list.append(li);
    });
    if (!items.length) list.append(h("li", "zx-hint", "Хронология появится после первых ответов."));
    time.append(list);
    wrap.append(time);
    if (data.experiment04) {

      const doc = h("article", "zx-card zx-secret has-paper");
      doc.append(h("p", "zx-sub", "ZHIDAO CORPORATION · EXPERIMENT № 04"),
        h("p", "zx-ru", "Объект исследования: как ZERO учится принимать решения, глядя на людей. Вы — его жюри и учителя. Статус: эксперимент продолжается."),
        h("p", "zx-hint", "Это вымышленный документ. В реальности никакого исследования нет."));
      wrap.append(doc);
      if(osMix && !heard.has('dossier') && window.IntersectionObserver){
        const observer=new IntersectionObserver(entries=>{
          if(entries.some(e=>e.isIntersecting) && doc.isConnected){
            onceSound('dossier');
            observer.disconnect();
          }
        });
        observer.observe(doc);
        doc._soundObserver=observer;
      }
    }
    if (data.blackout && data.blackout.open) {
      const again = h("button", "zx-soft", "Повторить запись BLACKOUT");
      again.type = "button";
      again.addEventListener("click", () => tell({ type: "replay-blackout" }));
      wrap.append(again);
    }
    return wrap;
  }

  const ART_STAMPS = new Set(["signal00", "first_contact", "key_done", "voice_counted", "discrepancy", "own_path"]);

  function stampsPanel() {
    const wrap = h("div", "zx-pad");
    if (data.stamps.length) onceSound('seal');
    if (!data.stamps.length) { wrap.append(h("p", "zx-empty", "Сигналов пока нет.")); return wrap; }
    const grid = h("div", "zx-stamps");
    data.stamps.forEach((s, i) => {
      const st = h("div", "zx-stamp");
      if (ART_STAMPS.has(s.code) && window.ZeroRing) {
        const first = !seen.has(`stamp:${s.code}`);
        seen.add(`stamp:${s.code}`);
        const slot = smallRing("zx-stamp-art", { mode: "stamp", code: s.code }, first ? "hit" : "");
        slot.setAttribute("role", "img");
        slot.setAttribute("aria-label", s.name_ru);
        st.classList.add("is-art");
        st.append(slot);
      } else if (ART_STAMPS.has(s.code)) {
        const art = h("img");
        art.src = `./assets/zero/stamps/${s.code}.svg`;
        art.alt = s.name_ru;
        st.append(art);
      } else st.append(icon(STAMP_ICON[s.code] || "check"), h("span", "", s.name_ru));
      st.style.setProperty("--i", String(i));
      grid.append(st);
    });
    wrap.append(grid);
    return wrap;
  }

  // --- каркас ------------------------------------------------------------------------------------------

  const TABS = [["link", "Связь"], ["files", "Расследование"], ["dossier", "Досье"], ["stamps", "Печати"]];

  function glitchLevel() {
    return !data ? 0 : data.day >= 12 ? 3 : data.day >= 8 ? 2 : data.day >= 4 ? 1 : 0;
  }

  function paintTop() {
    top.replaceChildren();
    top.append(h("b", "", "СИГНАЛ 00"));
    top.style.setProperty("--prog", data ? `${Math.min(100, Math.round(data.day * 100 / 18))}%` : "0%");
    if (data) {
      top.append(h("small", "", `ДЕНЬ ${pad2(data.day)}`));
      const meter = h("span", "zx-meter");
      const level = glitchLevel();
      for (let i = 0; i < 3; i++) meter.append(h("i", i < level ? "on" : ""));
      top.append(meter);
    }
    const close = h("button", "zx-back", "×");
    close.type = "button";
    close.setAttribute("aria-label", "Закрыть");
    close.addEventListener("click", () => tell({ type: "close" }));
    top.append(close);
  }

  function paintNav() {
    nav.replaceChildren();
    TABS.forEach(([code, label]) => {
      const b = h("button", `zx-tab${code === tab ? " is-active" : ""}`, label);
      b.type = "button";
      b.setAttribute("aria-current", code === tab ? "page" : "false");
      if (code === "link" && data && openEvents().length) b.append(h("em", "", String(openEvents().length)));
      b.addEventListener("click", () => { tab = code; view = { kind: "hub" }; paint(true); });
      nav.append(b);
    });
  }

  function paint(animate) {
    osMix?.stopChannel('voice');
    document.querySelectorAll('.zx-credits,.zx-secret').forEach(el=>el._soundObserver?.disconnect());
    if(tab!=='link'||view.kind==='hub') osMix?.stopChannel('music');
    if(data && root.dataset.glitch && Number(root.dataset.glitch)<glitchLevel() && frameElement?.getClientRects().length)
      osMix?.play('glitch');
    root.dataset.glitch = String(glitchLevel());
    const inScene = tab === "link" && data && view.kind !== "hub";
    root.classList.toggle("is-vn", Boolean(inScene && view.kind === "novel"));
    paintTop();
    paintNav();
    smallRings.forEach((r) => r.destroy());
    smallRings = [];
    if (!(tab === "link" && view.kind === "chat" && view.code === "xiaozhi")) xzDrop();
    let content;
    if (!data) content = h("p", "zx-empty", "Сигнала пока нет. Войди в приложение, чтобы принять его.");
    else if (tab === "files") content = filesPanel();
    else if (tab === "dossier") content = dossierPanel();
    else if (tab === "stamps") content = stampsPanel();
    else if (view.kind === "chat") content = chatView(view.code);
    else if (view.kind === "novel") content = novelView(view.code);
    else if (view.kind === "memory") content = memoryView(view.code);
    else content = hubView();
    const st = viewBox.scrollTop;
    if (animate && motionOn()) { content.classList.add("zx-view-in"); }
    viewBox.replaceChildren(content);
    viewBox.style.overflowY = view.kind === "hub" || view.kind === "memory" || tab !== "link" ? "auto" : "hidden";
    viewBox.style.height = "";
    if (!animate) viewBox.scrollTop = st;
  }

  refresh().then(() => paint(true));
  setInterval(() => { if (!document.hidden && !busy && (tab !== "link" || view.kind === "hub")) refresh().then(() => paint(false)); }, REFRESH_MS);
}());
