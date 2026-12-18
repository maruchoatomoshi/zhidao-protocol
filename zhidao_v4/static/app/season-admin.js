"use strict";

/* Параметры сезона и календарь поездки в админке приложения.

   То же, что делает вкладка «Сезон» консоли Архитектора, в оформлении
   приложения. Права живут на сервере: менять параметры и расписание вправе
   только Архитектор и системный администратор, и сервер ответит 403 любому
   другому. Здесь отказ называется своим именем, а не прячется. */

(function () {
  const $ = (id) => document.getElementById(id);
  const STATUS_RU = { draft: "Черновик", active: "В поездке", paused: "На паузе", closed: "Завершён", archived: "Архив" };
  const ACTION_RU = { start: "Запустить", pause: "Приостановить", resume: "Возобновить", close: "Завершить", archive: "В архив" };
  const ACTION_ASK = {
    start: "Участникам откроются расписание и сезонные активности.",
    pause: "Расписание скроется. Таймеры уже начатых игр продолжат отсчёт.",
    resume: "Сезонные активности и расписание снова станут доступны.",
    close: "Вернуться к активному сезону не получится. Балансы сохранятся без переноса.",
    archive: "Сезон останется доступен для просмотра.",
  };
  const PHASE_ACTIONS = {
    draft: ["start"], active: ["pause", "close"], paused: ["resume", "close"], closed: ["archive"], archived: [],
  };
  const KIND_RU = { tour: "Экскурсия", lesson: "Занятие", meal: "Питание", free: "Свободное время", other: "Другое" };

  const state = { seasons: [], season: null, calendar: null, day: null, editing: null, busy: false };

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }

  async function api(path, options = {}) {
    const method = options.method || "GET";
    const headers = { Accept: "application/json" };
    if (method !== "GET") {
      const cookie = document.cookie.split("; ").find((v) => v.startsWith("zhidao_v4_csrf="));
      headers["X-CSRF-Token"] = cookie ? decodeURIComponent(cookie.slice(cookie.indexOf("=") + 1)) : "";
      headers["Content-Type"] = "application/json";
      if (options.key) headers["X-Idempotency-Key"] = options.key;
    }
    const response = await fetch(path, {
      method, headers, credentials: "same-origin", cache: "no-store",
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(typeof data.detail === "string" ? data.detail : "Запрос отклонён.");
      error.status = response.status;
      throw error;
    }
    return data;
  }

  function explain(error) {
    if (error.status === 403) return "Недостаточно прав: менять сезон может Архитектор или системный администратор.";
    if (error.status === 401) return "Сессия истекла. Войдите заново.";
    if (error.status === 409) return `${error.message} Данные обновлены, повторите.`;
    if (error.status === 422) return "Проверьте поля формы.";
    return error.message || "Нет связи с сервером.";
  }

  function newKey(prefix) {
    const rnd = window.crypto && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    return `${prefix}-${rnd}`;
  }

  function dateText(day) {
    return new Date(`${day}T12:00:00Z`).toLocaleDateString("ru-RU", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  }

  function setSelect(select, value, fallback) {
    const wanted = value || fallback;
    if (![...select.options].some((o) => o.value === wanted)) select.add(new Option(wanted, wanted));
    select.value = wanted;
  }

  // --- параметры сезона ------------------------------------------------------

  function renderSeason() {
    const season = state.season;
    $("adminSeasonCard").hidden = !season;
    $("adminCalendarCard").hidden = !season;
    if (!season) return;
    const phase = state.calendar ? state.calendar.phase : season.status;
    const draft = season.status === "draft";
    $("adminSeasonBadge").textContent = (STATUS_RU[phase] || phase).toUpperCase();
    $("adminSeasonCode").value = season.code;
    $("adminSeasonName").value = season.name;
    $("adminSeasonStart").value = season.starts_on || "";
    $("adminSeasonEnd").value = season.ends_on || "";
    setSelect($("adminSeasonZone"), season.timezone, "Asia/Shanghai");
    setSelect($("adminSeasonTheme"), season.theme_key, "hainan-aqua");
    $("adminSeasonFields").disabled = !draft;
    $("adminSeasonSave").disabled = !draft;
    $("adminSeasonCode").disabled = true;
    $("adminSeasonNote").textContent = draft
      ? "Даты и оформление можно менять, пока сезон в черновике или на паузе."
      : "Сезон уже запущен: параметры закрыты. Чтобы изменить даты, приостановите сезон.";
    $("adminSeasonStatus").textContent = "";
    const actions = $("adminSeasonActions");
    actions.replaceChildren();
    for (const action of PHASE_ACTIONS[phase] || []) {
      const button = node("button", "btn btn-secondary", ACTION_RU[action]);
      button.type = "button";
      button.disabled = action === "start" && !(season.starts_on && season.ends_on);
      button.addEventListener("click", () => runAction(action));
      actions.append(button);
    }
  }

  async function saveSeason(event) {
    event.preventDefault();
    const season = state.season;
    if (!season || state.busy) return;
    state.busy = true;
    $("adminSeasonSave").disabled = true;
    $("adminSeasonStatus").textContent = "Сохраняю…";
    try {
      await api(`/api/v4/seasons/${season.id}`, {
        method: "PATCH", key: newKey(`app:season:${season.id}`),
        body: {
          expected_revision: season.revision,
          name: $("adminSeasonName").value.trim(),
          starts_on: $("adminSeasonStart").value || null,
          ends_on: $("adminSeasonEnd").value || null,
          timezone: $("adminSeasonZone").value,
          theme_key: $("adminSeasonTheme").value || null,
        },
      });
      await reload(season.id);
      $("adminSeasonStatus").textContent = "Сохранено.";
    } catch (error) {
      $("adminSeasonStatus").textContent = explain(error);
      if (error.status === 409) await reload(season.id).catch(() => {});
    } finally {
      state.busy = false;
      $("adminSeasonSave").disabled = !(state.season && state.season.status === "draft");
    }
  }

  async function runAction(action) {
    const season = state.season;
    if (!season || !state.calendar || state.busy) return;
    if (!window.confirm(`${ACTION_RU[action]} сезон «${season.name}»? ${ACTION_ASK[action]}`)) return;
    state.busy = true;
    try {
      await api(`/api/v4/admin/calendar/${season.id}`, {
        method: "POST", body: { action, revision: state.calendar.revision },
      });
      await reload(season.id);
      $("adminSeasonStatus").textContent = `Готово: ${ACTION_RU[action].toLowerCase()}.`;
    } catch (error) {
      $("adminSeasonStatus").textContent = explain(error);
      await reload(season.id).catch(() => {});
    } finally {
      state.busy = false;
    }
  }

  // --- календарь ---------------------------------------------------------------

  function renderCalendar() {
    const season = state.season;
    const cal = state.calendar;
    const days = $("adminCalendarDays");
    const list = $("adminCalendarList");
    days.replaceChildren();
    list.replaceChildren();
    $("adminEventNew").disabled = true;
    $("adminEventForm").hidden = true;
    if (!season || !cal) {
      $("adminCalendarNote").textContent = state.calendarError || "Загрузка…";
      return;
    }
    $("adminCalendarZone").textContent = cal.timezone;
    if (!season.starts_on || !season.ends_on) {
      $("adminCalendarNote").textContent = "Укажите даты поездки в параметрах выше и сохраните их.";
      return;
    }
    const total = 1 + (Date.parse(season.ends_on) - Date.parse(season.starts_on)) / 86400000;
    const delta = (Date.parse(season.starts_on) - Date.parse(cal.today)) / 86400000;
    $("adminCalendarNote").textContent = ["closed", "archived"].includes(cal.phase) ? STATUS_RU[cal.phase]
      : delta > 0 ? `До начала: ${delta} дн.` : -delta < total ? `День ${1 - delta} из ${total}` : "Даты поездки прошли.";
    const open = !["closed", "archived"].includes(cal.phase);
    $("adminEventNew").disabled = !open;
    if (!state.day || state.day < season.starts_on || state.day > season.ends_on) {
      state.day = cal.today >= season.starts_on && cal.today <= season.ends_on ? cal.today : season.starts_on;
    }
    const counts = new Map();
    for (const e of cal.events) counts.set(e.day, (counts.get(e.day) || 0) + 1);
    if (total > 90) {
      const picker = node("input");
      picker.type = "date"; picker.min = season.starts_on; picker.max = season.ends_on; picker.value = state.day;
      picker.setAttribute("aria-label", "День");
      picker.addEventListener("change", () => { if (picker.value && picker.validity.valid) { state.day = picker.value; renderCalendar(); } });
      days.append(picker);
    } else {
      for (let i = 0; i < total; i += 1) {
        const day = new Date(Date.parse(season.starts_on) + 86400000 * i).toISOString().slice(0, 10);
        const button = node("button", "btn btn-secondary admin-day", dateText(day) + (counts.has(day) ? ` · ${counts.get(day)}` : ""));
        button.type = "button";
        button.setAttribute("aria-pressed", String(day === state.day));
        button.addEventListener("click", () => { state.day = day; renderCalendar(); });
        days.append(button);
      }
      const active = days.querySelector('[aria-pressed="true"]');
      if (active) days.scrollLeft = active.offsetLeft - days.offsetLeft - 12;
    }
    const events = cal.events.filter((e) => e.day === state.day);
    if (!events.length) list.append(node("p", "case-message", "На этот день пока ничего не запланировано."));
    for (const e of events) {
      const row = node("div", "admin-event-row");
      row.append(node("b", null, `${e.start} – ${e.end}`), node("span", null, e.title));
      const group = e.group ? (cal.groups.find((g) => g.id === e.group) || {}).name || "Архивный отряд" : "Все отряды";
      row.append(node("small", null, [KIND_RU[e.kind], group, e.place].filter(Boolean).join(" · ")));
      if (open) {
        const edit = node("button", "btn btn-secondary", "Изменить");
        edit.type = "button";
        edit.addEventListener("click", () => openForm(e));
        const remove = node("button", "btn btn-secondary", "Удалить");
        remove.type = "button";
        remove.addEventListener("click", () => removeEvent(e));
        const buttons = node("div", "admin-event-buttons");
        buttons.append(edit, remove);
        row.append(buttons);
      }
      list.append(row);
    }
  }

  function openForm(event) {
    const cal = state.calendar;
    const season = state.season;
    state.editing = event || null;
    $("adminEventTitle").value = event ? event.title : "";
    $("adminEventDay").min = season.starts_on; $("adminEventDay").max = season.ends_on;
    $("adminEventDay").value = event ? event.day : state.day;
    $("adminEventFrom").value = event ? event.start : "09:00";
    $("adminEventTo").value = event ? event.end : "10:00";
    $("adminEventKind").value = event ? event.kind : "tour";
    $("adminEventPlace").value = event ? event.place || "" : "";
    const group = $("adminEventGroup");
    group.replaceChildren(new Option("Все отряды", ""), ...cal.groups.map((g) => new Option(g.name, g.id)));
    group.value = event && event.group ? String(event.group) : "";
    if (group.selectedIndex < 0 && event) group.add(new Option("Архивный отряд", event.group, true, true));
    $("adminEventStatus").textContent = "";
    $("adminEventForm").hidden = false;
    $("adminEventTitle").focus();
  }

  async function calendarCall(body, okText) {
    const season = state.season;
    if (state.busy) return;
    state.busy = true;
    try {
      await api(`/api/v4/admin/calendar/${season.id}`, { method: "POST", body: { ...body, revision: state.calendar.revision } });
      await reload(season.id);
      $("adminCalendarNote").textContent = okText;
    } catch (error) {
      $("adminEventStatus").textContent = explain(error);
      $("adminCalendarNote").textContent = explain(error);
      if (error.status === 409) await reload(season.id).catch(() => {});
    } finally {
      state.busy = false;
    }
  }

  function saveEvent(event) {
    event.preventDefault();
    const v = (id) => $(id).value.trim();
    const body = {
      action: "save", event_id: state.editing ? state.editing.id : undefined,
      event: { day: v("adminEventDay"), start: v("adminEventFrom"), end: v("adminEventTo"), kind: v("adminEventKind"),
        place: v("adminEventPlace"), group: Number(v("adminEventGroup")) || null, title: v("adminEventTitle") },
    };
    state.day = body.event.day;
    calendarCall(body, "Событие сохранено.");
  }

  function removeEvent(event) {
    if (!window.confirm(`Удалить событие «${event.title}»? Оно исчезнет из расписания.`)) return;
    calendarCall({ action: "remove", event_id: event.id }, "Событие удалено.");
  }

  // --- загрузка ----------------------------------------------------------------

  async function reload(id) {
    const payload = await api("/api/v4/seasons");
    state.seasons = payload.items || [];
    state.season = state.seasons.find((s) => s.id === id) || null;
    state.calendar = null;
    state.calendarError = "";
    renderSeason();
    renderCalendar();
    if (!state.season) return;
    try {
      state.calendar = await api(`/api/v4/admin/calendar/${state.season.id}`);
    } catch (error) {
      state.calendarError = error.status === 403
        ? "Расписание видит только Архитектор или системный администратор." : "Не удалось загрузить расписание.";
    }
    renderSeason();
    renderCalendar();
  }

  window.addEventListener("zhidao:admin-season-pick", (event) => { state.day = null; reload(event.detail).catch(() => {}); });
  window.addEventListener("zhidao:admin-seasons", (event) => {
    const items = event.detail || [];
    if (state.season && items.some((s) => s.id === state.season.id)) return;
    const first = items.find((s) => s.status === "active") || items[0];
    if (first) reload(first.id).catch(() => {});
  });

  $("adminSeasonForm").addEventListener("submit", saveSeason);
  $("adminEventForm").addEventListener("submit", saveEvent);
  $("adminEventNew").addEventListener("click", () => openForm(null));
  $("adminEventCancel").addEventListener("click", () => { $("adminEventForm").hidden = true; });
})();
