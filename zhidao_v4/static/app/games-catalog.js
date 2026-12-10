"use strict";

/* Каталог «Ивентов».

   Дизайн-проход 2026-09-14: вместо ленты из девяти окон — плитки с обложками:
   касание открывает одно окно игры, «Все игры» возвращает к плиткам. Окна и их
   скрипты не меняются. Каталог прячет чужие окна своим атрибутом
   data-catalog-hidden, а атрибут hidden окон по-прежнему ведут их собственные
   скрипты (например, games.js переключает стол и комнату). Кто сидит в комнате
   настольной игры, тому окно стола открывается само.

   Решение пользователя 2026-09-15: сверху — то, во что можно играть прямо
   сейчас (крупные плитки со значком состояния), ниже — игры по коду комнаты,
   ещё ниже и бледнее — то, что откроется позже. Состояния — тот же снимок
   GET /api/v4/today, что у главной, раз в минуту и только пока открыт каталог.

   Дизайн-проход 2026-12-07 (решение пользователя): над плитками — главный
   блок. Идёт игра — крупная карточка с обложкой; ничего не идёт — «Сейчас
   тихо» с кольцом-таймером до ближайшего события по расписанию. Ниже то, что
   стартует по часам («Дальше сегодня», со временем слева), и отдельно то, что
   запускает вожатый («Позже»). Плитки и их открытие прежние. Время рынка
   приходит строкой «09:00» без пояса — считаем его по Хайнаню (UTC+8). */

(function () {
  const screen = document.querySelector('[data-screen="games"]');
  const catalog = document.getElementById("gamesCatalog");
  const back = document.getElementById("gamesBack");
  const room = document.getElementById("gameRoom");
  if (!screen || !catalog || !back) return;
  const REFRESH_MS = 60000;

  const GAMES = [
    { key: "royale", title: "Протокол 60", zh: "大逃杀", cover: "cover-royale", note: "вся смена · ведёт вожатый" },
    { key: "market", title: "Рынок Контрабанды", zh: "黑市", cover: "cover-market", note: "обмен с 09:00 до 21:00" },
    { key: "agent", title: "Тайный агент", zh: "特工", cover: "cover-agent", note: "весь день · тайная цель" },
    { key: "sabotage", title: "Саботаж", zh: "破坏", cover: "cover-sabotage", note: "кампус · 30 минут · запускает вожатый" },
    { key: "capture", title: "Захват кампуса", zh: "占领", cover: "cover-capture", note: "фракции · нужен GPS" },
    { key: "table", title: "Игры за столом", zh: "游戏", cover: "cover-spy", note: "Шпион, Шифровальщики, Сбой системы, Контрабанда" },
  ];
  const GROUPS = [
    { key: "live", title: "Идёт сейчас", zh: "进行中" },
    { key: "soon", title: "Дальше сегодня", zh: "" },
    { key: "room", title: "По коду комнаты", zh: "房间" },
    { key: "later", title: "Позже", zh: "稍后" },
  ];
  // Какая игра становится главным блоком, если идёт несколько сразу.
  const PRIORITY = ["royale", "sabotage", "capture", "market", "agent"];
  const RING_MS = 3 * 3600 * 1000;       // кольцо полное, когда до события три часа и больше
  const RING_LEN = 264;                  // длина окружности r=42
  const HAINAN_MS = 8 * 3600 * 1000;

  let session = window.ZhidaoSession || null;
  let open = null;
  let timer = null;
  const signedIn = () => Boolean(session && session.mode === "authenticated");
  const onGames = () => document.documentElement.dataset.currentScreen === "games";
  const inRoom = () => Boolean(room && !room.hidden);
  const hhmm = (iso) => (iso ? String(iso).slice(11, 16) : "");

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }

  const hero = node("section", "ev-hero");
  hero.hidden = true;
  hero.setAttribute("aria-live", "polite");
  catalog.append(hero);

  const groups = {};
  GROUPS.forEach((group) => {
    const section = node("section", `catalog-group is-${group.key}`);
    const heading = node("h2", "catalog-heading", group.title);
    if (group.zh) {
      const zh = node("span", null, group.zh);
      zh.lang = "zh";
      zh.setAttribute("aria-hidden", "true");
      heading.append(zh);
    }
    const grid = node("div", "catalog-grid");
    section.append(heading, grid);
    catalog.append(section);
    groups[group.key] = { section, grid };
  });

  const tiles = new Map();
  GAMES.forEach((game) => {
    const tile = node("button", "catalog-tile");
    tile.type = "button";
    tile.dataset.key = game.key;
    const img = node("img");
    img.src = `./assets/games/${game.cover}.webp`;
    img.alt = "";
    img.width = 960;
    img.height = 360;
    img.loading = "lazy";
    img.decoding = "async";
    const title = node("b", null, game.title);
    const zh = node("span", null, game.zh);
    zh.lang = "zh";
    zh.setAttribute("aria-hidden", "true");
    title.append(zh);
    const note = node("small", null, game.note);
    const order = node("small", "catalog-order");
    order.hidden = true;
    const text = node("span", "catalog-tile-text");
    text.append(title, note, order);
    const badge = node("span", "catalog-badge");
    badge.hidden = true;
    const time = node("time", "catalog-time");
    tile.append(time, img, text, badge);
    tile.addEventListener("click", () => show(game.key));
    tiles.set(game.key, { game, tile, note, badge, time, order });
  });

  function place({ key, group, badgeText, badgeKind, noteText, time }) {
    const entry = tiles.get(key);
    entry.badge.hidden = !badgeText;
    entry.badge.textContent = badgeText || "";
    entry.badge.className = `catalog-badge${badgeKind ? ` is-${badgeKind}` : ""}`;
    entry.note.textContent = noteText || entry.game.note;
    entry.time.textContent = time || "";
    groups[group].grid.append(entry.tile);
  }

  /* ——— приказы штаба: отметка на плитке игры, в которой есть невыполненный приказ ——— */
  // Какие игры каталога закрывают приказ этого вида (см. campaign.json, «orders»).
  const ORDER_GAME = { table: "table", market: "market", capture: "capture", duel: "capture", mark: "capture" };
  let orderTags = new Map();
  function applyOrders(data) {
    const tags = new Map();
    const mine = data && data.orders;
    if (mine && !mine.skip_day) {
      (mine.list || []).forEach((item) => {
        const key = ORDER_GAME[item.kind];
        if (key && !item.done) tags.set(key, `Приказ дня: ${item.text_ru}`);
      });
    }
    const house = data && data.house_order;
    if (house && house.progress < house.target && ORDER_GAME[house.kind] && !tags.has(ORDER_GAME[house.kind])) {
      tags.set(ORDER_GAME[house.kind], `Приказ Дома: ${house.text_ru} (${house.progress}/${house.target})`);
    }
    const changed = JSON.stringify([...tags]) !== JSON.stringify([...orderTags]);
    orderTags = tags;
    paintOrders();
    if (changed && lastItems) classify(lastItems.items, lastItems.signed);
  }
  function paintOrders() {
    tiles.forEach((entry, key) => {
      const text = orderTags.get(key);
      entry.order.hidden = !text;
      entry.order.textContent = text ? `⚑ ${text}` : "";
    });
  }

  /* ——— главный блок ——— */
  let heroSig = "";
  let tickTimer = null;
  let nextAt = 0;
  let entered = false;
  const Kit = window.ZhidaoKit;
  const SVG = "http://www.w3.org/2000/svg";

  function countdown(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    if (h) return [`${h} ч`, `${String(m).padStart(2, "0")} мин`];
    return [`${m} мин`, `${String(sec).padStart(2, "0")} с`];
  }
  // «09:00» по Хайнаню → момент в миллисекундах (сегодняшний день по Хайнаню).
  function hainanAt(hhmm) {
    if (!/^\d{2}:\d{2}$/.test(hhmm || "")) return 0;
    const day = new Date(Date.now() + HAINAN_MS).toISOString().slice(0, 10);
    const at = Date.parse(`${day}T${hhmm}:00+08:00`);
    return Number.isNaN(at) ? 0 : at;
  }

  function stopTick() { clearInterval(tickTimer); tickTimer = null; }
  function tick() {
    const ring = hero.querySelector(".ev-ring");
    if (!ring || !nextAt) return;
    const left = nextAt - Date.now();
    const [main, sub] = countdown(left);
    ring.querySelector(".ev-ring-main").textContent = left > 0 ? main : "0 мин";
    ring.querySelector(".ev-ring-sub").textContent = left > 0 ? sub : "";
    ring.querySelector(".ev-ring-arc").style.strokeDashoffset = String(RING_LEN * Math.min(1, Math.max(0, left / RING_MS)));
  }
  function startTick() {
    stopTick();
    tick();
    tickTimer = setInterval(() => { if (document.hidden || !onGames()) return; tick(); if (nextAt && nextAt - Date.now() < -2000) { stopTick(); refresh(); } }, 1000);
  }

  function ring() {
    const box = node("div", "ev-ring");
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 96 96");
    svg.setAttribute("aria-hidden", "true");
    const defs = document.createElementNS(SVG, "defs");
    const grad = document.createElementNS(SVG, "linearGradient");
    grad.id = "evRingGrad"; grad.setAttribute("x1", "0"); grad.setAttribute("y1", "0"); grad.setAttribute("x2", "1"); grad.setAttribute("y2", "1");
    [["0", "#0ccbd0"], ["1", "#087ee8"]].forEach(([offset, color]) => {
      const stop = document.createElementNS(SVG, "stop");
      stop.setAttribute("offset", offset); stop.setAttribute("stop-color", color);
      grad.append(stop);
    });
    defs.append(grad);
    const track = document.createElementNS(SVG, "circle");
    const arc = document.createElementNS(SVG, "circle");
    [track, arc].forEach((c) => { c.setAttribute("cx", "48"); c.setAttribute("cy", "48"); c.setAttribute("r", "42"); });
    track.setAttribute("class", "ev-ring-track");
    arc.setAttribute("class", "ev-ring-arc");
    svg.append(defs, track, arc);
    const label = node("b", "ev-ring-label");
    label.append(node("span", "ev-ring-main"), node("small", "ev-ring-sub"));
    box.append(svg, label);
    return box;
  }

  function drawHero(liveEntry, nextEntry, signed) {
    if (!signed) { hero.hidden = true; heroSig = ""; stopTick(); return; }
    hero.hidden = false;
    const sig = liveEntry ? `live:${liveEntry.key}:${liveEntry.badgeText}:${liveEntry.noteText}:${orderTags.get(liveEntry.key) || ""}` : `quiet:${nextEntry ? nextEntry.key + nextEntry.at : "none"}`;
    if (sig === heroSig) return;
    heroSig = sig;
    stopTick();
    nextAt = 0;
    if (liveEntry) {
      const game = tiles.get(liveEntry.key).game;
      const card = node("button", "ev-hero-live");
      card.type = "button";
      const img = node("img");
      img.src = `./assets/games/${game.cover}.webp`; img.alt = ""; img.width = 960; img.height = 360; img.decoding = "async";
      const text = node("span", "ev-hero-text");
      const pulse = node("span", "ev-pulse");
      pulse.append(node("i"), document.createTextNode(liveEntry.badgeText || "ИДЁТ"));
      const title = node("b", null, game.title);
      const zh = node("span", null, game.zh); zh.lang = "zh"; zh.setAttribute("aria-hidden", "true");
      title.append(zh);
      text.append(pulse, title, node("small", null, liveEntry.noteText || game.note));
      if (orderTags.has(liveEntry.key)) text.append(node("small", "catalog-order", `⚑ ${orderTags.get(liveEntry.key)}`));
      text.append(node("span", "ev-go", liveEntry.key === "agent" ? "Открыть ›" : "Войти в игру ›"));
      card.append(img, text);
      card.addEventListener("click", () => show(liveEntry.key));
      hero.replaceChildren(card);
      return;
    }
    const wrap = node("div", "ev-hero-quiet");
    const text = node("div", "ev-hero-text");
    text.append(node("span", "ev-kicker", "Сейчас"), node("h2", null, "Сейчас тихо"));
    if (nextEntry) {
      const next = tiles.get(nextEntry.key).game;
      const p = node("p");
      p.append("Следующее — ", node("b", null, next.title), ` в ${nextEntry.time}.`);
      text.append(p);
      wrap.append(ring(), text);
      nextAt = nextEntry.at;
    } else {
      text.append(node("p", null, "По расписанию больше ничего. Остальные игры запускает вожатый — загляните сюда позже."));
      wrap.append(text);
    }
    hero.replaceChildren(wrap);
    if (nextAt) startTick();
  }

  let lastItems = null;
  function classify(items, signed = false) {
    lastItems = { items, signed };
    const by = Object.fromEntries((items || []).map((item) => [item.key, item]));
    const entries = [];
    const add = (key, group, badgeText, badgeKind, noteText, time, at) => entries.push({ key, group, badgeText, badgeKind, noteText, time, at });
    GAMES.forEach(({ key }) => {
      const item = by[key];
      if (key === "table") {
        add(key, "room", inRoom() ? "В КОМНАТЕ" : "", "lobby");
      } else if (["royale", "sabotage"].includes(key) && item) {
        if (item.state === "lobby") {
          add(key, "live", key === "royale" && item.players ? `ЛОББИ · ${item.players}` : "ЛОББИ", "lobby", "вожатый открыл лобби");
        } else {
          add(key, "live", "ИДЁТ", "lobby", key === "royale" ? `в игре осталось ${item.alive}` : "игра уже началась");
        }
      } else if (key === "market" && item) {
        if (item.state === "open") add(key, "live", "ОТКРЫТ", "open", item.joined ? `ты на рынке · до ${item.close}` : `торгуют до ${item.close}`);
        else add(key, "soon", "", "", `торговля до ${item.close}`, item.open, hainanAt(item.open));
      } else if (key === "agent" && item) {
        add(key, "live", "СМЕНА", "open", item.has_mission ? "у тебя миссия на сегодня" : "смена агентов идёт");
      } else if (key === "capture" && item) {
        if (item.state === "open") add(key, "live", "ОКНО ОТКРЫТО", "open", `захват до ${hhmm(item.until)}`);
        else if (item.until) add(key, "soon", "", "", "окно захвата · нужен GPS", hhmm(item.until), Date.parse(item.until) || 0);
        else add(key, "later", "", "", "окон сегодня больше нет");
      } else {
        add(key, "later");
      }
    });
    // Главный блок забирает самую важную из идущих игр, остальные остаются плитками.
    const liveEntries = entries.filter((e) => e.group === "live").sort((x, y) => PRIORITY.indexOf(x.key) - PRIORITY.indexOf(y.key));
    const heroEntry = signed ? liveEntries[0] || null : null;
    const dated = entries.filter((e) => e.group === "soon" && e.at && e.at > Date.now()).sort((x, y) => x.at - y.at);
    entries.filter((e) => e !== heroEntry).forEach(place);
    if (heroEntry) tiles.get(heroEntry.key).tile.remove();
    drawHero(heroEntry, dated[0] || null, signed);
    GROUPS.forEach((group) => { groups[group.key].section.hidden = groups[group.key].grid.childElementCount === 0; });
    if (!entered && signed && onGames() && open === null) {
      entered = true;
      const parts = [hero, ...GROUPS.map((g) => groups[g.key].section)].filter((n) => !n.hidden);
      if (Kit && Kit.enter) Kit.enter(parts, "rise", { spring: "pop", step: 60 });
    }
  }

  function render() {
    catalog.hidden = open !== null;
    back.hidden = open === null;
    screen.querySelectorAll("[data-catalog]").forEach((win) => {
      if (open !== null && win.dataset.catalog === open) win.removeAttribute("data-catalog-hidden");
      else win.setAttribute("data-catalog-hidden", "");
    });
    const table = tiles.get("table");
    table.badge.hidden = !inRoom();
    table.badge.textContent = inRoom() ? "В КОМНАТЕ" : "";
    // Открытая игра занимает весь экран (game-shell.js); каталог — нет.
    window.dispatchEvent(new CustomEvent("zhidao:game-open", { detail: onGames() ? open : null }));
  }

  function show(key) {
    open = key;
    render();
    window.scrollTo({ top: 0 });
    back.querySelector("button")?.focus({ preventScroll: true });
  }

  async function refresh() {
    clearTimeout(timer);
    if (!onGames() || document.hidden) return;
    if (!signedIn()) { classify([], false); applyOrders(null); return; }
    const account = session?.account?.id;
    try {
      const response = await fetch("/api/v4/today", { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } });
      if (account !== session?.account?.id) return;
      if (response.ok) classify((await response.json()).items, true);
      else if (response.status === 401) window.dispatchEvent(new Event("zhidao:session-expired"));
      // Приказы — украшение: если не пришли, каталог остаётся как был.
      fetch("/api/v4/campaign", { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } })
        .then((reply) => (reply.ok ? reply.json() : null))
        .then((data) => { if (account === session?.account?.id) applyOrders(data); })
        .catch(() => {});
    } catch (_) {
      /* плитки остаются на прежних местах */
    } finally {
      if (signedIn() && onGames() && !document.hidden) timer = setTimeout(refresh, REFRESH_MS);
    }
  }

  back.querySelector("[data-catalog-back]")?.addEventListener("click", () => {
    const was = open;
    open = null;
    render();
    catalog.querySelector(`.catalog-tile[data-key="${was}"]`)?.focus({ preventScroll: true });
  });

  // Вход в комнату (или выход из неё) замечаем по атрибуту hidden окна комнаты.
  if (room) {
    new MutationObserver(() => {
      if (inRoom() && open === null) show("table");
      else render();
    }).observe(room, { attributes: true, attributeFilter: ["hidden"] });
  }

  window.addEventListener("zhidao:screen", (event) => {
    if (event.detail !== "games") { clearTimeout(timer); stopTick(); return; }
    entered = false;
    heroSig = "";
    open = inRoom() ? "table" : null;
    render();
    refresh();
  });
  window.addEventListener("zhidao:auth", (event) => {
    session = event.detail;
    classify([], false);
    refresh();
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });

  // Главная («Сейчас», «Что нового») открывает игру сразу: showScreen уже сбросил каталог.
  window.ZhidaoCatalog = Object.freeze({
    open(key) {
      if (GAMES.some((game) => game.key === key)) show(key);
    },
  });

  classify([], false);
  render();
}());
