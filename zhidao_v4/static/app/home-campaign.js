"use strict";

/* Кампания поездки на «Сегодня» (V4_CAMPAIGN.md): полоса актов, Дом и три
   приказа штаба. Всё считает сервер (GET /api/v4/campaign): выдаёт приказы в
   07:00, сам видит выполненное по следам игр и платит за три приказа. Здесь —
   только показ и переход к игре, которая закрывает приказ. Без имён: у Домов
   только счёт и «сегодня внесли N из M». */

(function () {
  const $ = (id) => document.getElementById(id);
  const REFRESH_MS = 60000;
  const TIMEOUT_MS = 15000;
  const box = $("homeCampaign");
  if (!box) return;

  let session = window.ZhidaoSession || null;
  let timer = null;
  let last = "";
  const shownNews = new Set();

  const signedIn = () => Boolean(session && session.mode === "authenticated");
  const onHome = () => document.documentElement.dataset.currentScreen === "schedule";

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }

  function flag(house, extra = "") {
    const el = node("span", `hq-flag${extra}`);
    el.style.setProperty("--faction", house ? house.color : "#8a9aa6");
    el.dataset.crest = house ? house.code : "none";
    el.setAttribute("aria-hidden", "true");
    return el;
  }

  const plural = (n, one, few, many) => {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    return b === 1 ? one : many;
  };

  function strip(c) {
    const wrap = node("div", "cmp-strip");
    const head = node("div", "cmp-strip-head");
    head.append(node("b", "cmp-act", c.act ? `Акт ${c.act.number} · ${c.act.name_ru}` : (c.over ? "Поездка окончена" : "Скоро в путь")));
    let tail = `день ${Math.max(c.day, 0)} из ${c.days_total}`;
    if (c.started && !c.over) tail += c.days_to_finale > 0 ? ` · до финала ${c.days_to_finale} ${plural(c.days_to_finale, "день", "дня", "дней")}` : " · сегодня финал";
    head.append(node("span", "cmp-day", tail));
    wrap.append(head);
    const acts = node("div", "cmp-acts");
    acts.setAttribute("role", "img");
    acts.setAttribute("aria-label", `Кампания: день ${c.day} из ${c.days_total}`);
    c.acts.forEach((a) => {
      const col = node("div", `cmp-act-col${c.act && c.act.code === a.code ? " is-now" : ""}`);
      const cells = node("div", "cmp-cells");
      for (let d = a.first_day; d <= a.last_day; d += 1) {
        cells.append(node("i", d < c.day ? "is-past" : d === c.day ? "is-today" : null));
      }
      col.append(cells, node("span", null, `${a.number} · ${a.name_ru}`));
      acts.append(col);
    });
    wrap.append(acts);
    if (c.evening) wrap.append(node("p", "cmp-evening", `Вечером: ${c.evening}`));
    if (c.goal) {
      const goal = node("div", "cmp-goal");
      goal.append(node("span", null, `Общая цель смены: ${c.goal.done} из ${c.goal.target} приказов`));
      const bar = node("span", "cmp-bar");
      const fill = node("i");
      fill.style.setProperty("--fill", `${Math.min(100, Math.round((c.goal.done / Math.max(1, c.goal.target)) * 100))}%`);
      bar.append(fill);
      goal.append(bar);
      wrap.append(goal);
    }
    return wrap;
  }

  function houseCard(data) {
    const card = node("section", "cmp-card");
    const mine = data.houses.find((h) => h.code === data.house);
    const head = node("div", "cmp-ribbon");
    const lead = data.houses[0];
    let sub = "";
    if (mine && lead) {
      if (mine.code === lead.code) {
        const second = data.houses[1];
        const gap = second ? mine.points - second.points : 0;
        sub = !second ? "лидируете" : gap > 0 ? `лидируете на ${gap}` : "делите первое место";
      } else sub = `отстаёте на ${lead.points - mine.points}`;
    }
    head.append(node("b", null, mine ? `Ваш Дом · ${mine.ru}` : "Дома поездки"), node("span", null, sub));
    card.append(head);
    const list = node("ol", "cmp-houses");
    data.houses.forEach((h, i) => {
      const li = node("li", h.code === data.house ? "is-mine" : null);
      li.style.setProperty("--faction", h.color);
      const name = node("span", "cmp-house-name");
      name.append(flag(h, " is-mini"), node("b", null, h.ru));
      li.append(node("span", "cmp-place", String(i + 1)), name, node("span", "cmp-in", `сегодня ${h.today_in} из ${h.members}`),
        node("b", "cmp-points", String(h.points)));
      list.append(li);
    });
    card.append(list);
    if (data.house_order) {
      const o = data.house_order;
      const box2 = node("div", "cmp-house-order");
      const row = node("div", "cmp-house-order-row");
      row.append(node("b", null, `Приказ Дома: ${o.text_ru}`), node("span", null, `${o.progress}/${o.target}`));
      const bar = node("span", "cmp-bar");
      const fill = node("i");
      fill.style.setProperty("--fill", `${Math.round((o.progress / Math.max(1, o.target)) * 100)}%`);
      if (mine) fill.style.setProperty("--faction", mine.color);
      bar.append(fill);
      box2.append(row, bar);
      card.append(box2);
    }
    return card;
  }

  function ordersCard(o) {
    const card = node("section", "cmp-card");
    const head = node("div", "cmp-ribbon");
    const fire = node("span", "cmp-streak", `серия ${o.streak.days} ${plural(o.streak.days, "день", "дня", "дней")}`);
    head.append(node("b", null, "Приказы штаба"), fire);
    card.append(head);
    if (o.skip_day) {
      card.append(node("p", "cmp-note", "Сегодня день без приказов: серия не прервётся."));
      return card;
    }
    const list = node("ul", "cmp-orders");
    o.list.forEach((item) => {
      const li = node("li", item.done ? "is-done" : null);
      const tick = node("span", "cmp-tick");
      tick.setAttribute("aria-hidden", "true");
      const text = node("div", "cmp-order-text");
      text.append(node("span", "cmp-bucket", item.bucket), node("b", null, item.text_ru), node("span", "cmp-hint", item.hint_ru));
      li.append(tick, text);
      if (!item.done) {
        const go = node("button", "cmp-go", "Перейти");
        go.type = "button";
        go.setAttribute("aria-label", `Перейти: ${item.text_ru}`);
        go.addEventListener("click", () => window.showScreen?.(item.screen));
        li.append(go);
      } else li.setAttribute("aria-label", `Выполнено: ${item.text_ru}`);
      list.append(li);
    });
    card.append(list);
    const done = o.list.filter((x) => x.done).length;
    const left = o.list.length - done;
    const next = o.milestones.find((m) => m.days > o.streak.days);
    let foot = left ? `Все три приказа — +${o.reward_stars}★ и очки Дому · осталось ${left}` : `Все приказы выполнены: +${o.reward_stars}★ получены`;
    if (next) { const n = next.days - o.streak.days; foot += ` · ещё ${n} ${plural(n, "день", "дня", "дней")} серии — ${next.name_ru}`; }
    card.append(node("p", "cmp-note", foot));
    if (o.contribution) card.append(node("p", "cmp-note", `Ваш вклад в Дом: ${o.contribution}`));
    return card;
  }

  function toast(news) {
    news.forEach((n) => {
      const key = JSON.stringify(n);
      if (shownNews.has(key)) return;
      shownNews.add(key);
      const text = n.kind === "orders" ? `Приказы дня выполнены: +${n.stars}★` : `Серия ${n.days} ${plural(n.days, "день", "дня", "дней")}: ${n.name_ru}!`;
      if (typeof window.showToast === "function") window.showToast(text);
    });
  }

  function render(data) {
    if (!data || !data.season_id || !data.houses || !data.houses.length) {
      box.hidden = true;
      box.replaceChildren();
      last = "";
      return;
    }
    const signature = JSON.stringify([data.campaign, data.houses, data.house_order, data.orders]);
    if (data.news && data.news.length) toast(data.news);
    if (signature === last) return;
    last = signature;
    const parts = [];
    if (data.campaign) parts.push(strip(data.campaign));
    parts.push(houseCard(data));
    if (data.orders) parts.push(ordersCard(data.orders));
    box.replaceChildren(...parts);
    box.hidden = false;
  }

  async function refresh() {
    clearTimeout(timer);
    if (!signedIn()) { render(null); return; }
    if (document.hidden || !onHome()) return;
    const account = session?.account?.id;
    const controller = new AbortController();
    const abort = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch("/api/v4/campaign", { credentials: "same-origin", cache: "no-store",
        headers: { Accept: "application/json" }, signal: controller.signal });
      if (account !== session?.account?.id) return;
      if (response.ok) render(await response.json());
      else if (response.status === 401) window.dispatchEvent(new Event("zhidao:session-expired"));
    } catch (_) {
      /* кампания подождёт следующей минуты */
    } finally {
      clearTimeout(abort);
      if (signedIn() && !document.hidden && onHome()) timer = setTimeout(refresh, REFRESH_MS);
    }
  }

  window.addEventListener("zhidao:auth", (event) => { session = event.detail; last = ""; render(null); refresh(); });
  window.addEventListener("zhidao:screen", (event) => { if (event.detail === "schedule") refresh(); else clearTimeout(timer); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) clearTimeout(timer); else refresh(); });
  window.addEventListener("online", refresh);
  refresh();
}());
