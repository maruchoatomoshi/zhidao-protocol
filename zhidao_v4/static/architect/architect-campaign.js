"use strict";
// Панель «Кампания»: сводка утра, день без приказов, аукцион финала (V4_CAMPAIGN.md §5, §7).
// Все права проверяет сервер; здесь только показ и кнопки.

const camp = { staff: null, finale: null, busy: false };

function campNode(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

async function loadCampaign() {
  try {
    const [staff, finale] = await Promise.all([
      api("/api/v4/campaign/staff"),
      api("/api/v4/campaign/finale"),
    ]);
    camp.staff = staff;
    camp.finale = finale;
    renderCampaign();
    loadZeroDirector();
    loadZeroMarks();
  } catch (error) {
    if (error.status === 401) { resetState(); showLogin(); return; }
    showToast(friendlyError(error, "Не удалось загрузить кампанию"), true);
  }
}

function campHead(card, eyebrow, title) {
  card.replaceChildren();
  card.append(campNode("p", "eyebrow", eyebrow), campNode("h3", "", title));
  const summary = card.parentElement.querySelector(":scope > summary");
  if (summary) summary.textContent = title;
}

function renderCampaign() {
  renderCampHouses();
  renderCampQuiet();
  renderCampSkip();
  renderCampAuction();
}

function renderCampHouses() {
  const card = document.getElementById("campHouses");
  campHead(card, "HOUSES", "Счёт Домов");
  const list = campNode("div", "camp-rows");
  (camp.staff?.houses || []).forEach((house, index) => {
    const row = campNode("div", "camp-row");
    row.append(
      campNode("span", "camp-place", String(index + 1)),
      campNode("strong", "", house.ru),
      campNode("span", "camp-muted", `${house.members} чел. · сегодня играют ${house.today_in}`),
      campNode("b", "camp-num", `${house.points}`),
    );
    if (house.raw_points !== undefined && house.raw_points !== house.points) {
      row.append(campNode("small", "camp-muted camp-raw", `сырых ${house.raw_points}`));
    }
    list.append(row);
  });
  card.append(list, campNode("p", "camp-note", "Очки приведены к самому большому составу, чтобы Дом с меньшим числом детей не проигрывал."));
}

function renderCampQuiet() {
  const card = document.getElementById("campQuiet");
  const quiet = camp.staff?.quiet || [];
  campHead(card, "MORNING", `Вчера без приказов (${camp.staff?.day || "—"})`);
  if (!quiet.length) {
    card.append(campNode("p", "camp-note", "Все хоть что-то сделали — подходить не к кому."));
    return;
  }
  const list = campNode("ul", "camp-chips");
  quiet.forEach((name) => list.append(campNode("li", "", name)));
  card.append(list, campNode("p", "camp-note", "Подойдите лично. Детям этот список не виден."));
}

function renderCampSkip() {
  const card = document.getElementById("campSkip");
  campHead(card, "SKIP DAY", "День без приказов");
  card.append(campNode("p", "camp-note", "Поход, дорога, болезнь отряда: серия детей в этот день не рвётся и приказы не выдаются."));
  const form = campNode("form", "camp-form");
  const input = campNode("input");
  input.type = "date";
  input.required = true;
  input.setAttribute("aria-label", "Дата");
  const add = campNode("button", "primary-button camp-btn", "Объявить");
  add.type = "submit";
  form.append(input, add);
  form.addEventListener("submit", (event) => { event.preventDefault(); campSkip(input.value, true); });
  card.append(form);
  const days = camp.staff?.skip_days || [];
  const list = campNode("ul", "camp-chips");
  if (!days.length) list.append(campNode("li", "camp-muted", "Таких дней нет"));
  days.forEach((day) => {
    const chip = campNode("li", "", day);
    const undo = campNode("button", "camp-x", "×");
    undo.type = "button";
    undo.setAttribute("aria-label", `Отменить ${day}`);
    undo.addEventListener("click", () => campSkip(day, false));
    chip.append(undo);
    list.append(chip);
  });
  card.append(list);
}

async function campSkip(day, skip) {
  if (!day || camp.busy) return;
  camp.busy = true;
  try {
    await api("/api/v4/campaign/skip-day", { method: "POST", body: { day, skip } });
    showToast(skip ? "День без приказов объявлен" : "День снова обычный");
    await loadCampaign();
  } catch (error) {
    showToast(friendlyError(error, "Не удалось сохранить"), true);
  } finally {
    camp.busy = false;
  }
}

function campStamp(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("ru-RU", { dateStyle: "medium", timeStyle: "short" });
}

function renderCampAuction() {
  const card = document.getElementById("campAuction");
  const f = camp.finale;
  campHead(card, "FINALE", "Аукцион Марка Альбертовича");
  if (!f || !f.state) {
    card.append(campNode("p", "camp-note", "У сезона нет дат — аукцион не настроен."));
    return;
  }
  const label = { before: "Ставки ещё не открыты", open: "Ставки идут", closed: "Аукцион закрыт" }[f.state] || f.state;
  card.append(campNode("p", "camp-status", label));
  card.append(campNode("p", "camp-note", `Открытие: ${campStamp(f.opens_at)} · закрытие: ${campStamp(f.closes_at)}`));
  const won = Object.fromEntries(((f.results && f.results.lots) || []).map((l) => [l.code, l.winners || []]));
  const list = campNode("div", "camp-rows");
  (f.lots || []).forEach((lot) => {
    const row = campNode("div", "camp-row");
    row.append(
      campNode("strong", "", `${lot.name_ru} ×${lot.copies}`),
      campNode("span", "camp-muted", lot.kind === "real" ? "выдают вожатые" : "выдаётся автоматически"),
    );
    if (f.state === "closed") {
      const names = (won[lot.code] || []).map((w) => `${w.name} (${w.amount}★)`).join(", ");
      row.append(campNode("span", "camp-muted", names ? `Победили: ${names}` : "Никто не ставил"));
    } else {
      row.append(campNode("span", "camp-muted", `ставок: ${lot.bidders ?? 0}`));
    }
    list.append(row);
  });
  card.append(list);
  if (f.state === "closed") {
    if ((f.lots || []).some((lot) => lot.kind === "real")) {
      card.append(campNode("p", "camp-note", "«Живые» лоты выдаёте вы лично — победители перечислены выше."));
    }
    return;
  }
  if (f.state !== "open") return;
  const close = campNode("button", "ghost-button camp-btn camp-danger", "Закрыть аукцион сейчас");
  close.type = "button";
  close.addEventListener("click", async () => {
    if (camp.busy || !window.confirm("Закрыть аукцион сейчас? Итоги подведутся сразу, отменить нельзя.")) return;
    camp.busy = true;
    try {
      await api("/api/v4/campaign/auction/close", { method: "POST" });
      showToast("Аукцион закрыт, призы выданы");
      await loadCampaign();
    } catch (error) {
      showToast(friendlyError(error, "Не удалось закрыть"), true);
    } finally {
      camp.busy = false;
    }
  });
  card.append(close);
}

// --- PROJECT ZERO: режиссёр (решения Анастасии Дмитриевны и Сунь Тяньхао, день, подсказки, подведение голосований) -------------------------
// Решение героя необратимо: его нажимает тот, кто играет Анастасию Дмитриевну или Сунь Тяньхао. Права и сроки проверяет сервер.

const ZERO_VALUE_RU = {
  restore: "Восстановить якорь", hide: "Спрятать якорь", publish: "Опубликовать архив", keep: "Сохранить архив",
  neutral: "нейтрально", mixed: "мнения разошлись",
};
const zero = { data: null, busy: false };

async function loadZeroDirector() {
  const card = document.getElementById("zeroDirector");
  if (!card) return;
  try {
    zero.data = await api("/api/v4/zero/director");
    renderZeroDirector();
  } catch (error) {
    zero.data = null;
    card.hidden = true;     // нет прав режиссёра или у сезона нет сюжета: панель просто не нужна
  }
}

async function zeroCall(path, body, ok) {
  if (zero.busy) return;
  zero.busy = true;
  try {
    await api(`/api/v4/zero/director/${path}`, { method: "POST", body });
    showToast(ok);
  } catch (error) {
    showToast(friendlyError(error, "Не удалось сохранить"), true);
  } finally {
    zero.busy = false;
    await loadZeroDirector();
  }
}

function zeroDecision(d) {
  const box = campNode("div", "camp-row zero-decision");
  box.append(campNode("strong", "", `${d.title_ru} · день ${d.day}`));
  const label = (v) => ZERO_VALUE_RU[v] || v;
  if (d.value) {
    box.append(campNode("span", "camp-status", `Решено: ${label(d.value)}`));
    box.append(campNode("small", "camp-muted", "Решение принято, изменить нельзя."));
    return box;
  }
  box.append(campNode("span", "camp-muted",
    `Совет смены: ${d.advice ? label(d.advice) : "ещё нет"} · срок ${d.deadline_hour}:00, потом сработает «${label(d.default)}»`));
  const row = campNode("div", "camp-form");
  d.values.forEach((value) => {
    const btn = campNode("button", "ghost-button camp-btn", label(value));
    btn.type = "button";
    btn.addEventListener("click", () => {
      if (!window.confirm(`${d.title_ru}: «${label(value)}». Решение необратимо. Принять?`)) return;
      zeroCall("decide", { decision: d.code, value }, "Решение принято");
    });
    row.append(btn);
  });
  box.append(row);
  return box;
}

function renderZeroDirector() {
  const card = document.getElementById("zeroDirector");
  const z = zero.data;
  card.hidden = false;
  card.replaceChildren(campNode("p", "eyebrow", "PROJECT ZERO"), campNode("h3", "", "Режиссёр: решения героев"));
  const players = Object.entries(z.players || {}).map(([k, n]) => `${k}: ${n}`).join(" · ");
  card.append(campNode("p", "camp-note", `День сюжета: ${z.day}${z.forced_day != null ? " (выставлен вручную)" : ""}${players ? ` · игроки — ${players}` : ""}`));
  const decisions = campNode("div", "camp-rows");
  z.decisions.forEach((d) => decisions.append(zeroDecision(d)));
  card.append(decisions);

  if (z.finale) {
    const f = z.finale;
    const mods = f.modifiers.length ? ` + ${f.modifiers.join(", ")}` : "";
    card.append(campNode("p", "camp-note",
      `Финал сейчас: ${f.ending.toUpperCase()}${mods} · сцена после титров: версия ${f.after_credits.version}${f.settled ? "" : " · голосование Альфабосса ещё не подведено, это предположение"}${f.open ? " · финал открыт" : ""}`));
  }
  const form = campNode("form", "camp-form");
  const input = campNode("input");
  input.type = "number"; input.min = "0"; input.max = "18";
  input.placeholder = "день 0–18";
  input.setAttribute("aria-label", "День сюжета");
  const set = campNode("button", "ghost-button camp-btn", "Выставить день");
  set.type = "submit";
  const reset = campNode("button", "ghost-button camp-btn", "Вернуть по календарю");
  reset.type = "button";
  form.append(input, set, reset);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (input.value === "") return;
    zeroCall("day", { day: Number(input.value) }, "День выставлен");
  });
  reset.addEventListener("click", () => zeroCall("day", { day: null }, "День по календарю"));
  card.append(campNode("p", "camp-note", "Ручной день нужен для репетиции: вечерние события и BLACKOUT открываются сразу."), form);

  const hints = campNode("button", "ghost-button camp-btn", z.hints_open ? "Закрыть подсказки Сяочжи" : "Открыть подсказки Сяочжи");
  hints.type = "button";
  hints.addEventListener("click", () => zeroCall("hints", { open: !z.hints_open }, z.hints_open ? "Подсказки закрыты" : "Подсказки открыты"));
  card.append(hints);

  if (z.forced_day != null) {
    card.append(campNode("p", "camp-note camp-danger", "Ручной день включён: календарь стоит, голосования по датам не закрываются и BLACKOUT не наступит. Перед настоящими днями нажмите «Вернуть по календарю»."));
  }
  const open = z.events.filter((e) => !e.closed && (e.kind === "vote" || e.kind === "poll") && e.day <= z.day);
  if (open.length) {
    card.append(campNode("p", "camp-note", "Открытые голосования. «Подвести итог» закрывает голосование раньше срока."));
    const list = campNode("div", "camp-rows");
    open.forEach((e) => {
      const row = campNode("div", "camp-row");
      const counts = Object.entries(e.answered || {}).map(([k, n]) => `${k} ${n}`).join(", ") || "ответов нет";
      const prov = e.provisional ? ` · сейчас: ${ZERO_VALUE_RU[e.provisional.result] || e.provisional.result || "—"}` : "";
      row.append(campNode("strong", "", `${e.code} · день ${e.day}`), campNode("span", "camp-muted", `${counts}${prov}`));
      const btn = campNode("button", "ghost-button camp-btn camp-danger", "Подвести итог");
      btn.type = "button";
      btn.addEventListener("click", () => {
        if (!window.confirm(`Подвести итог голосования ${e.code} сейчас? Отменить нельзя.`)) return;
        zeroCall("resolve", { event: e.code }, "Итог подведён");
      });
      row.append(btn);
      list.append(row);
    });
    card.append(list);
  }
}

// --- PROJECT ZERO: метки и пары для вожатых (ответы детей не показываются, только «сделано / нет») ------------------

const ZERO_FACTION_RU = { agent: "Агент", engineer: "Инженер", netrunner: "Нетраннер", liaison: "Связной", observer: "Наблюдатель" };

async function loadZeroMarks() {
  const card = document.getElementById("zeroMarks");
  if (!card) return;
  try {
    renderZeroMarks(card, await api("/api/v4/zero/marks"));
  } catch (error) {
    card.hidden = true;
  }
}

function renderZeroMarks(card, m) {
  card.hidden = false;
  card.replaceChildren(campNode("p", "eyebrow", "PROJECT ZERO"), campNode("h3", "", "Метки и пары"));
  card.append(campNode("p", "camp-note",
    `Дети с одной меткой должны найти друг друга: у каждого видна не вся история. Ключ собирают с ${m.key_day}-го дня, историю — с ${m.story_day}-го. Ответов детей здесь нет.`));
  const refresh = campNode("button", "ghost-button camp-btn", "Обновить");
  refresh.type = "button";
  refresh.addEventListener("click", loadZeroMarks);
  card.append(refresh);
  const mark = (done) => (done ? "✓" : "—");
  const rows = campNode("div", "camp-rows");
  m.groups.forEach((g) => {
    const row = campNode("div", "camp-row zero-mark");
    row.append(campNode("strong", "", `Метка ${g.label}${g.lonely ? " · пара не набралась" : ""}`));
    g.members.forEach((p) => {
      const line = `${p.name} · ${ZERO_FACTION_RU[p.faction] || p.faction} · часть ${p.part} · цвет ${p.colour === "red" ? "красный" : "синий"}`
        + ` · ключ ${mark(p.key)} · история ${mark(p.story)} · сегодня ${mark(p.today)}`;
      row.append(campNode("span", "camp-muted", line));
    });
    rows.append(row);
  });
  if (!m.groups.length) rows.append(campNode("p", "camp-muted", "Пока никто не открыл «Сигнал 00»."));
  card.append(rows);
  if (m.not_started.length) {
    card.append(campNode("p", "camp-note", `Ещё не открыли «Сигнал 00» (${m.not_started.length}): ${m.not_started.join(", ")}`));
  }
  if (m.silent_today.length) {
    card.append(campNode("p", "camp-note", `Сегодня ничего не отвечали (${m.silent_today.length}): ${m.silent_today.join(", ")}`));
  }
}
