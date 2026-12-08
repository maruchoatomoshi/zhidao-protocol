"use strict";

/* Главная без дублей (решение пользователя 2026-09-15). Главная показывает
   только то, что меняется и касается человека лично; списки игр живут в
   «Ивентах», попытки — в «Кейсах».

   - «Сейчас» — одна крупная карточка с самым срочным из снимка GET
     /api/v4/today; остальные открытые игры — чипами под ней. Нет срочного —
     спокойная карточка с кольцом до ближайшего события (дизайн-проход
     2026-12-08).
   - «Мой день» — лента по часам Хайнаня из тех же окон игр и файла дня.
     Расписания вожатых в данных нет, поэтому его здесь нет и не выдумано.
   - «Что нового» — строки журнала, которые с человеком сделали другие или
     игра, с прошлого входа. Что уже видено, помнит это устройство: номер
     последней показанной записи запоминается, когда человек уходит с главной.

   Данные — один лёгкий снимок раз в минуту и только пока открыта главная.
   Имён, ролей и целей сервер сюда не присылает. */

(function () {
  const screen = document.querySelector('[data-screen="schedule"]');
  const card = document.getElementById("homeNow");
  const list = document.getElementById("homeNowList");
  const feedCard = document.getElementById("homeFeed");
  const feedList = document.getElementById("homeFeedList");
  const feedEmpty = document.getElementById("homeFeedEmpty");
  const feedMore = document.getElementById("homeFeedMore");
  const dayList = document.getElementById("homeDay");
  if (!screen || !card || !list || !feedCard || !feedList || !feedEmpty || !feedMore || !dayList) return;
  const REFRESH_MS = 60000;
  let session = window.ZhidaoSession || null;
  let timer = null;
  let signature = "";
  let shownUpTo = 0;
  let lastData = null;
  let expanded = false;
  let enterPending = true;
  let tickTimer = null;
  const Kit = window.ZhidaoKit;
  const FEED_SHOWN = 4;
  const HAINAN_MS = 8 * 3600 * 1000;
  const RING_MS = 3 * 3600 * 1000;       // кольцо полное, когда до события три часа и больше
  const RING_LEN = 157;                  // окружность r=25
  const ICON = { royale: "nav-rating.png", zombie: "desktop-spy.svg", sabotage: "desktop-forge.svg", capture: "nav-schedule.png", agent: "nav-cases.png", market: "nav-shop.png" };

  const signedIn = () => Boolean(session && session.mode === "authenticated");
  const onHome = () => document.documentElement.dataset.currentScreen === "schedule";
  const hhmm = (iso) => (iso ? String(iso).slice(11, 16) : "");
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch (_) { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (_) { /* только до перезагрузки */ } },
  };
  const seenKey = () => `zhidao.v4.feed.seen.${session?.account?.id}`;

  const LINES = {
    royale: (i) => (i.state === "lobby"
      ? { title: "Протокол 60 · лобби открыто", note: i.players ? `Заходите — в лобби уже ${i.players}` : "Лобби ждёт первых игроков", action: "Войти" }
      : { title: "Протокол 60 идёт", note: `В игре осталось ${i.alive}`, action: "Смотреть" }),
    zombie: (i) => (i.state === "lobby"
      ? { title: "Зомби-протокол · лобби открыто", note: "Раунд скоро начнётся", action: "Войти" }
      : { title: "Зомби-протокол идёт", note: "Раунд уже начался", action: "Открыть" }),
    sabotage: (i) => (i.state === "lobby"
      ? { title: "Саботаж · лобби открыто", note: "Игра скоро начнётся", action: "Войти" }
      : { title: "Саботаж идёт", note: "Игра на кампусе уже началась", action: "Открыть" }),
    capture: (i) => ({ title: "Захват кампуса · окно открыто", note: `До ${hhmm(i.until)}`, action: "Карта" }),
    agent: () => ({ title: "Тайный агент", note: "У вас есть миссия на сегодня", action: "Открыть" }),
    market: (i) => ({ title: "Рынок Контрабанды открыт", note: `Торгуют до ${i.close}`, action: "На рынок" }),
  };

  /* Самое срочное — одно. Лобби раньше идущей игры: в лобби ещё можно успеть. */
  const URGENT = [
    (i) => i.key === "royale" && i.state === "lobby",
    (i) => (i.key === "zombie" || i.key === "sabotage") && i.state === "lobby",
    (i) => ["royale", "zombie", "sabotage"].includes(i.key) && i.state === "running",
    (i) => i.key === "capture" && i.state === "open",
    (i) => i.key === "agent" && i.has_mission,
    (i) => i.key === "market" && i.state === "open" && !i.joined,
  ];

  const GAME = { royale: "Протокол 60", zombie: "Зомби-протокол", sabotage: "Саботаж", smuggle: "Контрабанда", market: "Рынок Контрабанды" };
  const CATALOG = { royale: "royale", zombie: "zombie", sabotage: "sabotage", smuggle: "table", market: "market" };

  function reward(f) {
    const signed = (n) => (n > 0 ? `+${n}` : String(n));
    const parts = [];
    if (f.rep) parts.push(`${signed(f.rep)} REP`);
    if (f.stars) parts.push(`${signed(f.stars)}★`);
    return parts.join(" · ");
  }

  const FEED = {
    diary: (f) => ({ title: "Вожатый оценил дневник", note: reward(f) || "Оценка обновлена", icon: "nav-rating.png", go: () => window.showScreen?.("rating") }),
    prize: (f) => ({ title: `Приз: ${GAME[f.game] || "игра"}`, note: reward(f), icon: "desktop-spy.svg", go: () => { window.showScreen?.("games"); window.ZhidaoCatalog?.open(CATALOG[f.game]); } }),
    trade: () => ({ title: "Обмен состоялся", note: "Предмет уже в коллекции", icon: "nav-cases.png", go: () => window.showScreen?.("collection") }),
    story: (f) => ({ title: "Награда за скрытые файлы", note: reward(f), icon: "desktop-archive.svg", go: () => window.showScreen?.("story") }),
    scans: (f) => ({ title: "Вожатый выдал попытки кейса", note: `+${f.scans} к попыткам`, icon: "nav-cases.png", go: () => window.showScreen?.("cases") }),
  };

  function when(iso) {
    const moment = new Date(iso);
    if (Number.isNaN(moment.getTime())) return "";
    const today = new Date().toDateString() === moment.toDateString();
    return today
      ? moment.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })
      : moment.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" });
  }

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }

  function go(key) {
    if (key === "capture") { window.showScreen?.("campus-map"); return; }
    window.showScreen?.("games");
    window.ZhidaoCatalog?.open(key);
  }

  /* — часы Хайнаня — */
  const hainanDay = (ms = Date.now()) => new Date(ms + HAINAN_MS).toISOString().slice(0, 10);
  const hainanAt = (hm, day = hainanDay()) => {
    if (!/^\d{2}:\d{2}$/.test(hm || "")) return 0;
    const at = Date.parse(`${day}T${hm}:00+08:00`);
    return Number.isNaN(at) ? 0 : at;
  };
  const clock = (ms) => new Date(ms + HAINAN_MS).toISOString().slice(11, 16);
  function left(ms) {
    const min = Math.max(1, Math.round(ms / 60000));
    const h = Math.floor(min / 60), m = min % 60;
    return h ? `${h} ч${m ? ` ${m} мин` : ""}` : `${m} мин`;
  }
  // Файл дня выходит в 07:00 по Хайнаню — граница игрового дня (V4_DECISIONS).
  function nextRelease(now = Date.now()) {
    const today = hainanAt("07:00");
    return today > now ? today : hainanAt("07:00", hainanDay(now + 24 * 3600 * 1000));
  }

  /* Ближайшее событие, о котором сервер уже знает. */
  function nextEvent(items, now) {
    const found = [{ at: nextRelease(now), name: "Новый файл дня" }];
    const market = items.find((i) => i.key === "market" && i.state === "before");
    if (market && hainanAt(market.open) > now) found.push({ at: hainanAt(market.open), name: "Рынок" });
    const capture = items.find((i) => i.key === "capture" && i.state === "waiting");
    if (capture && Date.parse(capture.until) > now) found.push({ at: Date.parse(capture.until), name: "Захват кампуса" });
    return found.sort((x, y) => x.at - y.at)[0];
  }

  const SVG = "http://www.w3.org/2000/svg";
  function ring(at, now) {
    const wrap = node("span", "now-ring");
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 60 60");
    svg.setAttribute("aria-hidden", "true");
    const mk = (cls) => {
      const c = document.createElementNS(SVG, "circle");
      c.setAttribute("class", cls); c.setAttribute("cx", "30"); c.setAttribute("cy", "30"); c.setAttribute("r", "25");
      return c;
    };
    const arc = mk("now-ring-arc");
    arc.style.strokeDashoffset = String(RING_LEN * Math.min(1, Math.max(0, (at - now) / RING_MS)));
    svg.append(mk("now-ring-bg"), arc);
    wrap.append(svg, node("span", "now-ring-time", clock(at)));
    return wrap;
  }

  function actionRow(item, now) {
    const line = LINES[item.key](item);
    const closing = item.key === "capture" && Date.parse(item.until) - now < 10 * 60000;
    const hot = closing && Date.parse(item.until) > now;
    const button = node("button", `now-row is-${item.key} is-live${hot ? " is-hot" : ""}`);
    button.type = "button";
    const icon = node("span", "now-ic");
    const img = node("img");
    img.src = `./assets/icons/${ICON[item.key]}`;
    img.alt = "";
    icon.append(img);
    const text = node("span", "now-text");
    text.append(node("b", null, line.title), node("small", null, hot ? `Закрывается через ${left(Date.parse(item.until) - now)}` : line.note));
    const action = node("span", "now-action", hot ? "Успеть" : line.action);
    action.setAttribute("aria-hidden", "true");
    button.append(icon, text, action);
    button.addEventListener("click", () => go(item.key));
    const row = node("li");
    row.append(button);
    return row;
  }

  function drawNow(data) {
    const items = (data && data.items) || [];
    const now = Date.now();
    const urgent = URGENT.map((test) => items.find(test)).filter(Boolean).filter((i, n, all) => all.indexOf(i) === n && LINES[i.key]);
    screen.dataset.calm = String(!urgent.length);
    card.hidden = false;
    const rows = [];
    if (urgent.length) {
      rows.push(actionRow(urgent[0], now));
      const rest = urgent.slice(1);
      if (rest.length) {
        const chips = node("li", "now-chips");
        rest.forEach((i) => {
          const chip = node("button", "now-chip");
          chip.type = "button";
          const img = node("img");
          img.src = `./assets/icons/${ICON[i.key]}`;
          img.alt = "";
          chip.append(img, node("span", null, LINES[i.key](i).title.replace(/ · .*$/, "")));
          chip.addEventListener("click", () => go(i.key));
          chips.append(chip);
        });
        rows.push(chips);
      }
    } else {
      const next = nextEvent(items, now);
      const calm = node("li", "now-calm");
      const text = node("span", "now-text");
      text.append(node("b", null, "Сейчас тихо"), node("small", null, `Дальше: ${next.name} в ${clock(next.at)} · через ${left(next.at - now)}`));
      calm.append(ring(next.at, now), text);
      rows.push(calm);
    }
    list.replaceChildren(...rows);
  }

  /* — «Мой день»: окна игр и файл дня по часам Хайнаня — */
  function drawDay(data) {
    const items = (data && data.items) || [];
    const now = Date.now();
    const by = Object.fromEntries(items.map((i) => [i.key, i]));
    const past = [], current = [], future = [];
    const entry = (state, at, title, note, label) => ({ state, at, title, note, label: label || (at ? clock(at) : "") });
    const release = hainanAt("07:00");
    if (by.story) past.push(entry("past", release, "Файл дня вышел", "Ждёт твоего ответа в Архиве"));
    const m = by.market;
    if (m && m.state === "closed") past.push(entry("past", hainanAt(m.open), "Рынок", m.joined ? "Закрылся · ты успел" : "Закрылся"));
    if (m && m.state === "open") current.push(entry("now", hainanAt(m.open), "Рынок открыт", `Торгуют до ${m.close}`));
    if (m && m.state === "before") future.push(entry("later", hainanAt(m.open), "Рынок", `Торговля до ${m.close}`));
    ["royale", "zombie", "sabotage"].forEach((key) => {
      const i = by[key];
      if (!i) return;
      const line = LINES[key](i);
      current.push(entry("now", 0, line.title.replace(/ · .*$/, ""), i.state === "lobby" ? "Лобби открыто" : "Идёт сейчас", "сейчас"));
    });
    const c = by.capture;
    if (c && c.state === "open") current.push(entry("now", 0, "Окно захвата", `До ${hhmm(c.until)}`, "сейчас"));
    if (c && c.state === "waiting" && Date.parse(c.until) > now) future.push(entry("later", Date.parse(c.until), "Захват кампуса", "Откроется окно захвата"));
    if (by.agent && by.agent.has_mission) current.push(entry("now", 0, "Миссия агента", "Есть миссия на сегодня", "сегодня"));
    const tomorrow = nextRelease(now);
    future.push(entry("later", tomorrow, "Новый файл дня", tomorrow - now < 24 * 3600 * 1000 && hainanDay(tomorrow) !== hainanDay(now) ? "Придёт утром · завтра" : "Придёт утром"));
    past.sort((x, y) => x.at - y.at);
    future.sort((x, y) => x.at - y.at);
    if (future.length) future[0].state = "next";
    const rows = [...past, ...current, ...future].map((e) => {
      const li = node("li", `day-row is-${e.state}`);
      const text = node("span", "day-text");
      const title = node("b", null, e.title);
      if (e.state === "now") title.append(node("span", "day-tag", "СЕЙЧАС"));
      if (e.state === "next") title.append(node("span", "day-tag is-next", "ДАЛЬШЕ"));
      text.append(title, node("small", null, e.note));
      li.append(node("time", null, e.label), node("span", "day-dot"), text);
      return li;
    });
    dayList.replaceChildren(...rows);
  }

  function feedRow(line, time, fresh, count) {
    const button = node("button", "feed-row");
    button.type = "button";
    const icon = node("img", "feed-icon");
    icon.src = `./assets/icons/${line.icon}`;
    icon.alt = "";
    const text = node("span", "feed-text");
    const title = node("b", null, line.title);
    if (count > 1) title.append(node("span", "feed-mult", `×${count}`));
    text.append(title);
    if (line.note) text.append(node("small", null, line.note));
    button.append(icon, text, node("span", "feed-time", time));
    if (fresh) {
      const badge = node("b", "feed-new", "NEW!");
      badge.setAttribute("aria-hidden", "true");
      button.append(badge);
    }
    button.addEventListener("click", line.go);
    const row = node("li");
    row.append(button);
    return row;
  }

  /* Одинаковые записи подряд («вожатый выдал попытки» пять раз) — одна строка с ×N. */
  function groupFeed(entries) {
    const groups = [];
    entries.forEach((f) => {
      const last = groups[groups.length - 1];
      if (last && last.kind === f.kind && last.game === f.game) {
        last.count += 1;
        last.scans += f.scans || 0;
        last.rep += f.rep || 0;
        last.stars += f.stars || 0;
      } else groups.push({ ...f, count: 1, scans: f.scans || 0, rep: f.rep || 0, stars: f.stars || 0 });
    });
    return groups;
  }

  function drawFeed(data) {
    feedCard.hidden = !data.season_id;
    const stored = Number(store.get(seenKey()));
    const seen = Number.isFinite(stored) ? stored : 0;
    const entries = (data.feed || []).filter((f) => FEED[f.kind] && f.id > seen);
    shownUpTo = Math.max(seen, ...(data.feed || []).map((f) => f.id));
    const rows = groupFeed(entries).map((g) => feedRow(FEED[g.kind](g), when(g.at), false, g.count));
    // Открытый скрытый файл — не запись журнала, а состояние: висит, пока его не разгадали.
    if ((data.items || []).some((i) => i.key === "story")) {
      rows.unshift(feedRow({ title: "Открылся скрытый файл", note: "Разгадайте — откроется слово Архитектора", icon: "desktop-archive.svg",
        go: () => window.showScreen?.("story") }, "", true, 1));
    }
    feedList.replaceChildren(...(expanded ? rows : rows.slice(0, FEED_SHOWN)));
    feedEmpty.hidden = rows.length > 0;
    feedMore.hidden = rows.length <= FEED_SHOWN;
    feedMore.textContent = expanded ? "Свернуть" : `Показать ещё ${rows.length - FEED_SHOWN}`;
  }

  function remember() {
    if (signedIn() && shownUpTo) store.set(seenKey(), String(shownUpTo));
  }

  function draw(data) {
    drawNow(data || {});
    drawDay(data || {});
    drawFeed(data || {});
    if (enterPending && Kit && Kit.enter) {
      enterPending = false;
      const parts = [...list.children, ...dayList.children, ...feedList.children];
      Kit.enter(parts, "rise", { spring: "pop", step: 45 });
    }
  }

  function render(data) {
    const next = JSON.stringify(data);
    if (next === signature) return;
    signature = next;
    lastData = data;
    draw(data);
  }

  function reset() {
    signature = "";
    shownUpTo = 0;
    lastData = null;
    expanded = false;
    card.hidden = true;
    feedCard.hidden = true;
    dayList.replaceChildren(node("li", "day-empty", "Расписание дня появится после входа."));
    screen.dataset.calm = "true";
  }

  // Часы идут и без новых данных: «через 2 ч» и кольцо обновляются раз в полминуты.
  function startTick() {
    clearInterval(tickTimer);
    tickTimer = setInterval(() => {
      if (!lastData || document.hidden || !onHome()) return;
      drawNow(lastData);
      drawDay(lastData);
    }, 30000);
  }

  feedMore.addEventListener("click", () => {
    expanded = !expanded;
    if (lastData) drawFeed(lastData);
    if (expanded && Kit && Kit.enter) Kit.enter([...feedList.children].slice(FEED_SHOWN), "rise", { spring: "pop", step: 50 });
  });

  async function refresh() {
    clearTimeout(timer);
    if (!signedIn()) { reset(); return; }
    if (document.hidden || !onHome()) return;
    const account = session?.account?.id;
    try {
      const response = await fetch("/api/v4/today", { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } });
      if (account !== session?.account?.id) return;
      if (response.ok) render(await response.json());
      else if (response.status === 401) window.dispatchEvent(new Event("zhidao:session-expired"));
    } catch (_) {
      /* карточки подождут следующей минуты */
    } finally {
      if (signedIn() && !document.hidden && onHome()) timer = setTimeout(refresh, REFRESH_MS);
    }
  }

  window.addEventListener("zhidao:auth", (event) => {
    remember();
    session = event.detail;
    reset();
    refresh();
  });
  window.addEventListener("zhidao:screen", (event) => {
    if (event.detail === "schedule") { enterPending = true; refresh(); }
    else { clearTimeout(timer); remember(); signature = ""; expanded = false; }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { clearTimeout(timer); remember(); }
    else refresh();
  });
  window.addEventListener("online", refresh);
  reset();
  startTick();
  refresh();
}());
