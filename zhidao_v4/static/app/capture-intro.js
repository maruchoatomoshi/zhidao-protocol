"use strict";

/* Вводный экран «Захват кампуса» (Ивенты → Захват): ваш Дом и окна боёв на шкале дня.
   Тексты шагов и правил — в index.html; здесь только то, что зависит от игры: фракция, очки,
   окна. Данные — GET /api/v4/capture (тот же снимок, что у карты). Без сети экран остаётся
   читаемым: две живые плашки просто скрыты. */

(function () {
  const house = document.getElementById("ciHouse");
  const windows = document.getElementById("ciWindows");
  const duels = document.getElementById("ciDuels");
  if (!house || !windows) return;
  const TIMEOUT_MS = 15000;
  let session = window.ZhidaoSession || null;
  let busy = false;

  const signedIn = () => Boolean(session && session.mode === "authenticated");
  const node = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  };
  const minutes = (hhmm) => { const [h, m] = String(hhmm).split(":").map(Number); return h * 60 + (m || 0); };

  function crest(f) {
    const el = node("span", "hq-flag");
    el.style.setProperty("--faction", f.color);
    el.dataset.crest = f.code;
    el.setAttribute("aria-hidden", "true");
    return el;
  }

  function drawHouse(data) {
    const mine = data.you && data.factions.find((f) => f.code === data.you.faction);
    if (!mine) { house.hidden = true; house.replaceChildren(); return; }
    const place = 1 + data.factions.filter((f) => f.score > mine.score).length;
    const left = node("div");
    left.append(node("b", null, mine.ru), node("small", null, `выдан автоматически · ${place}-е место`));
    const pts = node("div", "ci-pt");
    pts.append(node("b", null, String(mine.score)), node("small", null, "очков"));
    house.replaceChildren(node("span", "ci-capline", "Ваш Дом"), crest(mine), left, pts);
    house.hidden = false;
  }

  function drawWindows(data) {
    const list = (data.windows || []).map(([a, b]) => [minutes(a), minutes(b)]);
    if (!list.length) { windows.hidden = true; return; }
    const from = Math.min(...list.map((w) => w[0]));
    const to = Math.max(...list.map((w) => w[1]));
    const pct = (value) => `${Math.max(0, Math.min(100, ((value - from) / (to - from)) * 100))}%`;
    const head = node("div", "ci-wh");
    const open = data.enabled && data.window.open && !(data.war && data.war.finished);
    let status = "окна сегодня закрыты";
    if (data.war && data.war.finished) status = "война окончена";
    else if (!data.enabled) status = "захват выключен вожатым";
    else if (open) status = `● идёт до ${new Date(data.window.closes_at).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Shanghai" })}`;
    else if (data.window.opens_at) status = `следующее окно в ${new Date(data.window.opens_at).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Shanghai" })}`;
    head.append(node("span", "ci-capline", "Окна боёв"), node("span", `ci-status${open ? " is-open" : ""}`, status));
    const line = node("div", "ci-line");
    list.forEach(([a, b], index) => {
      const seg = node("i", index === 0 && open ? "is-now" : null);
      seg.style.setProperty("--from", pct(a));
      seg.style.setProperty("--to", pct(b));
      line.append(seg);
    });
    const parts = new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Shanghai" }).formatToParts(new Date());
    const clock = Number(parts.find((p) => p.type === "hour").value) * 60 + Number(parts.find((p) => p.type === "minute").value);
    if (clock >= from && clock <= to) {
      const mark = node("u");
      mark.style.setProperty("--at", pct(clock));
      line.append(mark);
    }
    const ticks = node("div", "ci-ticks");
    [...new Set(list.flat())].sort((x, y) => x - y).forEach((t) => ticks.append(node("span", null, String(Math.floor(t / 60)))));
    windows.replaceChildren(head, line, ticks, node("p", "ci-note", "Вне окон точки закрыты — можно готовиться и копить ★."));
    windows.hidden = false;
  }

  async function refresh() {
    if (busy || !signedIn()) { house.hidden = true; windows.hidden = true; return; }
    busy = true;
    const account = session && session.account && session.account.id;
    const controller = new AbortController();
    const abort = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch("/api/v4/capture", { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" }, signal: controller.signal });
      if (account !== (session && session.account && session.account.id) || !response.ok) return;
      const data = await response.json();
      if (!data.season_id) return;
      drawHouse(data);
      drawWindows(data);
      if (duels && data.duel_limit) duels.textContent = `${data.duel_limit} дуэлей в день`;
    } catch (_) {
      /* без сети остаются статичные шаги */
    } finally {
      clearTimeout(abort);
      busy = false;
    }
  }

  window.addEventListener("zhidao:game-open", (event) => { if (event.detail === "capture") refresh(); });
  window.addEventListener("zhidao:auth", (event) => { session = event.detail; house.hidden = true; windows.hidden = true; });
}());
