"use strict";

/* Финал поездки на «Сегодня» (V4_CAMPAIGN.md §3): аукцион Марка Альбертовича с закрытыми
   ставками и итоги поездки. Всё решает сервер (GET /api/v4/campaign/finale,
   PUT /api/v4/campaign/auction/bid): он замораживает звёзды, подводит итоги и
   выдаёт призы. Здесь — показ лотов, ставка и окно «Поездка окончена». */

(function () {
  const $ = (id) => document.getElementById(id);
  const REFRESH_MS = 60000;
  const TIMEOUT_MS = 15000;
  const box = $("homeFinale");
  if (!box) return;

  let session = window.ZhidaoSession || null;
  let timer = null;
  let data = null;
  let note = "";
  let busy = false;
  let armed = false;
  let drafts = {};
  const HOUSES = { azure: ["Лазурные", "#2b8cff"], crimson: ["Алые", "#ff4a5a"], gold: ["Золотые", "#f0a800"] };

  const signedIn = () => Boolean(session && session.mode === "authenticated");
  const onHome = () => document.documentElement.dataset.currentScreen === "schedule";
  const seenKey = () => `zhidao.v4.finale-seen.${session?.account?.id || 0}`;

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }

  function flag(code) {
    const el = node("span", "hq-flag is-mini");
    el.style.setProperty("--faction", (HOUSES[code] || [])[1] || "#8a9aa6");
    el.dataset.crest = code || "none";
    el.setAttribute("aria-hidden", "true");
    return el;
  }

  const plural = (n, one, few, many) => {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    return b === 1 ? one : many;
  };

  const when = (iso) => new Intl.DateTimeFormat("ru", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Shanghai" })
    .format(new Date(String(iso).replace(/\.(\d{3})\d*Z$/, ".$1Z")));

  async function call(path, options = {}) {
    const controller = new AbortController();
    const abort = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const init = { method: options.method || "GET", credentials: "same-origin", cache: "no-store",
      headers: { Accept: "application/json" }, signal: controller.signal };
    if (init.method !== "GET") {
      const cookie = document.cookie.split("; ").find((v) => v.startsWith("zhidao_v4_csrf="));
      init.headers["X-CSRF-Token"] = cookie ? decodeURIComponent(cookie.slice(cookie.indexOf("=") + 1)) : "";
      init.headers["Content-Type"] = "application/json";
      if (options.body) init.body = JSON.stringify(options.body);
    }
    try {
      const response = await fetch(path, init);
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 401) window.dispatchEvent(new Event("zhidao:session-expired"));
        throw new Error(typeof body.detail === "string" ? body.detail : "Запрос отклонён.");
      }
      return body;
    } catch (error) {
      if (error.name === "AbortError") throw new Error("Сервер не ответил. Проверьте связь.");
      if (error instanceof TypeError) throw new Error("Нет связи с сервером.");
      throw error;
    } finally {
      clearTimeout(abort);
    }
  }

  // --- аукцион ---------------------------------------------------------------------------------

  function lotRow(lot, d) {
    const row = node("li", `fin-lot${lot.my_bid ? " has-bid" : ""}`);
    const text = node("div", "fin-lot-text");
    const kind = { frame: "рамка", scans: "кейсы", real: "в жизни" }[lot.kind] || "";
    text.append(node("small", null, `${kind} · ${lot.copies} ${plural(lot.copies, "приз", "приза", "призов")}`), node("b", null, lot.name_ru), node("span", null, lot.note_ru));
    row.append(text);
    if (d.state === "open" && d.can_bid) {
      const form = node("form", "fin-bid");
      const input = node("input");
      input.type = "number";
      input.inputMode = "numeric";
      input.min = String(d.min_bid);
      input.max = String(d.bid_cap);
      input.step = "5";
      input.placeholder = `${d.min_bid}–${d.bid_cap}`;
      input.value = drafts[lot.code] != null ? drafts[lot.code] : (lot.my_bid || "");
      input.setAttribute("aria-label", `Ставка на «${lot.name_ru}», звёзд`);
      input.addEventListener("input", () => { drafts[lot.code] = input.value; });
      const go = node("button", "fin-btn", lot.my_bid ? "Изменить" : "Поставить");
      go.type = "submit";
      go.disabled = busy;
      form.append(input, go);
      if (lot.my_bid) {
        const drop = node("button", "fin-btn is-ghost", "Снять");
        drop.type = "button";
        drop.disabled = busy;
        drop.addEventListener("click", () => bid(lot.code, 0));
        form.append(drop);
      }
      form.addEventListener("submit", (event) => { event.preventDefault(); bid(lot.code, Number(input.value) || 0); });
      row.append(form);
      if (lot.my_bid) row.append(node("p", "fin-mine", `Ваша ставка: ${lot.my_bid}★ — заморожено до итогов`));
    } else if (lot.my_bid) {
      row.append(node("p", "fin-mine", `Ваша ставка: ${lot.my_bid}★`));
    }
    if (d.can_bid === false && lot.bidders != null) row.append(node("p", "fin-mine", `Ставок: ${lot.bidders}`));
    return row;
  }

  function auctionCard(d) {
    const card = node("section", "fin-card");
    const head = node("div", "fin-head");
    head.append(node("b", null, "Аукцион Марка Альбертовича"));
    head.append(node("span", null, d.state === "open" ? `закроется ${when(d.closes_at)}` : d.state === "before" ? `ставки с ${when(d.opens_at)}` : "закрыт"));
    card.append(head);
    if (d.state !== "closed") {
      const intro = d.state === "before"
        ? "Копите ★: на финале Марк Альбертович разыграет эти призы. Ставки закрытые, так что цену соперников никто не узнает."
        : "Ставки закрытые: цену соперников никто не видит. Побеждают самые большие ставки; если не выиграли — звёзды вернутся.";
      card.append(node("p", "fin-note", intro));
      if (d.can_bid) card.append(node("p", "fin-wallet", `У вас ${d.stars}★${d.held ? ` · в ставках заморожено ${d.held}★` : ""}`));
    }
    const list = node("ul", "fin-lots");
    d.lots.forEach((lot) => list.append(lotRow(lot, d)));
    card.append(list);
    if (note) card.append(node("p", "fin-msg", note));
    if (d.can_bid === false && d.state === "open") card.append(staffClose());
    return card;
  }

  function staffClose() {
    const b = node("button", "fin-btn", armed ? "Точно закрыть и подвести итоги?" : "Закрыть аукцион сейчас (вожатый)");
    b.type = "button";
    b.disabled = busy;
    b.addEventListener("click", () => {
      if (!armed) { armed = true; render(); return; }
      armed = false;
      closeNow();
    });
    return b;
  }

  // --- итоги -----------------------------------------------------------------------------------

  function resultsCard(d) {
    const card = node("section", "fin-card");
    const head = node("div", "fin-head");
    head.append(node("b", null, "Итоги аукциона"), node("span", null, "закрыт"));
    card.append(head);
    const list = node("ul", "fin-lots");
    d.lots.forEach((lot) => {
      const res = d.results.lots.find((l) => l.code === lot.code);
      const row = node("li", "fin-lot");
      const text = node("div", "fin-lot-text");
      text.append(node("b", null, lot.name_ru));
      row.append(text);
      const winners = node("ul", "fin-winners");
      if (!res || !res.winners.length) winners.append(node("li", null, "Никто не поставил"));
      (res ? res.winners : []).forEach((w) => {
        const li = node("li");
        li.append(flag(w.house), node("span", null, `${w.name} · ${w.amount}★`));
        winners.append(li);
      });
      row.append(winners);
      if (d.me && d.me.won.includes(lot.code)) row.append(node("p", "fin-mine", "Это ваш приз!"));
      list.append(row);
    });
    card.append(list);
    return card;
  }

  function endCard(d) {
    const me = d.me;
    const card = node("section", "fin-card fin-end");
    const flagBox = node("div", "fin-end-banner");
    flagBox.append(node("span", "fin-end-flag"));
    const body = node("div", "fin-end-body");
    body.append(node("p", "fin-kicker", "Финал · ZHIDAO"), node("b", "fin-title", "Поездка окончена"));
    if (me && me.house) {
      const name = (HOUSES[me.house] || ["Ваш Дом"])[0];
      body.append(node("p", "fin-story", `${name} — ${me.house_place}-й Дом по очкам: ${me.house_points}.${me.cup ? ` Кубок поездки — ваш!` : ""}`));
      const facts = node("ul", "fin-facts");
      [`Серия приказов: ${me.best_streak} ${plural(me.best_streak, "день", "дня", "дней")}`,
        `Приказов выполнено: ${me.orders_done}`,
        `Партий за столом: ${me.games_played}`].forEach((t) => facts.append(node("li", null, t)));
      body.append(facts);
    } else {
      body.append(node("p", "fin-story", "Спасибо, что были с нами. Итоги Домов — ниже."));
    }
    const close = node("button", "fin-btn", "Закрыть");
    close.type = "button";
    close.addEventListener("click", () => {
      try { localStorage.setItem(seenKey(), "1"); } catch (_) { /* не страшно */ }
      render();
    });
    body.append(close);
    card.append(flagBox, body);
    return card;
  }

  function cupCard(d) {
    const houses = d.results.cup.houses;
    const card = node("section", "fin-card fin-cup");
    const head = node("div", "fin-head");
    head.append(node("b", null, d.cup.name_ru));
    card.append(head);
    const line = node("p", "fin-cup-line");
    if (!houses.length) line.append("Победителя нет: очков никто не набрал.");
    houses.forEach((code) => { line.append(flag(code), ` ${(HOUSES[code] || [code])[0]} · ${d.results.cup.points[code]} очков   `); });
    card.append(line, node("p", "fin-note", "Все участники победившего Дома получили рамку «Кубок поездки»."));
    return card;
  }

  // --- общий ход -------------------------------------------------------------------------------

  function render() {
    if (!data || !data.state || !data.lots) {
      box.hidden = true;
      box.replaceChildren();
      return;
    }
    const parts = [];
    let seen = false;
    try { seen = localStorage.getItem(seenKey()) === "1"; } catch (_) { /* без памяти покажем снова */ }
    if (data.state === "closed" && data.results) {
      if (!seen) parts.push(endCard(data));
      parts.push(cupCard(data), resultsCard(data));
    } else {
      parts.push(auctionCard(data));
    }
    const focused = document.activeElement && box.contains(document.activeElement) && document.activeElement.tagName === "INPUT";
    const focusLot = focused ? [...box.querySelectorAll("input")].indexOf(document.activeElement) : -1;
    box.replaceChildren(...parts);
    box.hidden = false;
    if (focusLot >= 0) box.querySelectorAll("input")[focusLot]?.focus();
  }

  async function bid(lot, amount) {
    if (busy) return;
    busy = true;
    note = "";
    render();
    try {
      data = await call("/api/v4/campaign/auction/bid", { method: "PUT", body: { lot, amount } });
      delete drafts[lot];
      note = amount ? "Ставка принята. Звёзды заморожены до итогов." : "Ставка снята, звёзды вернулись.";
      window.showToast?.(note);
    } catch (error) {
      note = error.message;
    } finally {
      busy = false;
      render();
    }
  }

  async function closeNow() {
    if (busy) return;
    busy = true;
    render();
    try {
      data = await call("/api/v4/campaign/auction/close", { method: "POST" });
      note = "";
    } catch (error) {
      note = error.message;
    } finally {
      busy = false;
      render();
    }
  }

  async function refresh() {
    clearTimeout(timer);
    if (!signedIn()) { data = null; render(); return; }
    if (document.hidden || !onHome()) return;
    const account = session?.account?.id;
    try {
      const body = await call("/api/v4/campaign/finale");
      if (account !== session?.account?.id) return;
      if (!busy) { data = body; render(); }
    } catch (_) {
      /* финал подождёт следующей минуты */
    } finally {
      if (signedIn() && !document.hidden && onHome()) timer = setTimeout(refresh, REFRESH_MS);
    }
  }

  window.addEventListener("zhidao:auth", (event) => { session = event.detail; data = null; drafts = {}; render(); refresh(); });
  window.addEventListener("zhidao:screen", (event) => { if (event.detail === "schedule") refresh(); else clearTimeout(timer); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) clearTimeout(timer); else refresh(); });
  window.addEventListener("online", refresh);
  refresh();
}());
