"use strict";

const state = {
  csrf: "",
  account: null,
  roles: [],
  seasons: [],
  selectedSeason: null,
  overview: null,
  view: "overview",
  toastTimer: null,
};

const elements = {};

document.addEventListener("DOMContentLoaded", () => {
  collectElements();
  bindEvents();
  bindDirectory();
  restoreSession();
});

function collectElements() {
  const ids = [
    "loginView", "consoleView", "loginForm", "usernameInput", "passwordInput",
    "passwordToggle", "loginButton", "loginError", "logoutButton", "refreshButton",
    "identityInitial", "identityName", "identityRole", "viewKicker", "viewTitle",
    "heroSeasonStatus", "heroSeasonName", "heroSeasonMeta", "activityList", "seasonForm", "seasonCode", "seasonRevision",
    "seasonName", "seasonStart", "seasonEnd", "seasonTimezone", "seasonTheme",
    "seasonStatusBadge", "seasonSaveButton", "seasonSaveState", "previewName",
    "previewDates", "previewTheme", "systemSchema", "systemIdentity", "toast",
    "systemLogoutButton",
  ];
  ids.forEach((id) => { elements[id] = document.getElementById(id); });
}

function bindEvents() {
  elements.loginForm.addEventListener("submit", handleLogin);
  elements.logoutButton.addEventListener("click", handleLogout);
  elements.systemLogoutButton.addEventListener("click", handleLogout);
  elements.refreshButton.addEventListener("click", () => state.view === "accounts" ? loadPeople() : loadConsole(true));
  elements.seasonForm.addEventListener("submit", handleSeasonSave);
  elements.passwordToggle.addEventListener("click", togglePassword);
  [elements.seasonName, elements.seasonStart, elements.seasonEnd, elements.seasonTimezone, elements.seasonTheme]
    .forEach((input) => input.addEventListener("input", handleSeasonDraftInput));
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view));
  });
  document.querySelectorAll("[data-open]").forEach((button) => {
    button.addEventListener("click", () => openSection(button.dataset.open));
  });
  byId("quickCalls").addEventListener("click", () => byId("openCalls").click());
  // Лента дней считает положение только когда видна: докручиваем при раскрытии.
  byId("calendarPanel").addEventListener("toggle", () => {
    const strip = byId("tripDays"), active = strip.querySelector("[aria-pressed=true]");
    if (active) strip.scrollLeft = active.offsetLeft - strip.offsetLeft - 15;
  });
}

// Кнопка на «Обзоре» сразу открывает нужный блок в «Сезонах».
function openSection(id) {
  switchView("season");
  const panel = byId(id);
  panel.open = true;
  panel.scrollIntoView({ block: "start" });
}

async function api(path, options = {}) {
  const method = options.method || "GET";
  const headers = { Accept: "application/json", ...(options.headers || {}) };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (!["GET", "HEAD"].includes(method)) {
    const csrf = state.csrf || readCookie("zhidao_v4_csrf");
    if (csrf) headers["X-CSRF-Token"] = csrf;
    if (options.idempotencyKey) headers["X-Idempotency-Key"] = options.idempotencyKey;
  }
  const response = await fetch(path, {
    method,
    headers,
    cache: "no-store",
    credentials: "same-origin",
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const contentType = response.headers.get("content-type") || "";
  const data = response.status === 204
    ? null
    : contentType.includes("application/json") ? await response.json() : await response.text();
  if (!response.ok) {
    const message = data && typeof data === "object" ? data.detail : data;
    const error = new Error(message || `HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return data;
}

async function restoreSession() {
  state.csrf = readCookie("zhidao_v4_csrf");
  try {
    const me = await api("/api/v4/auth/me");
    acceptIdentity(me);
    if (!hasArchitectAccess()) {
      await api("/api/v4/auth/logout", { method: "POST" });
      resetState();
      throw new Error("Для этой консоли требуется роль Марка Альбертовича");
    }
    showConsole();
    await loadConsole(false);
  } catch (error) {
    showLogin();
  }
}

async function handleLogin(event) {
  event.preventDefault();
  setLoginBusy(true);
  elements.loginError.hidden = true;
  try {
    const result = await api("/api/v4/auth/login", {
      method: "POST",
      body: {
        username: elements.usernameInput.value.trim(),
        password: elements.passwordInput.value,
      },
    });
    state.csrf = result.csrf_token;
    acceptIdentity(result);
    if (!hasArchitectAccess()) {
      await api("/api/v4/auth/logout", { method: "POST" });
      resetState();
      throw new Error("Для этой консоли требуется роль Марка Альбертовича");
    }
    elements.passwordInput.value = "";
    showConsole();
    await loadConsole(false);
  } catch (error) {
    elements.loginError.textContent = friendlyError(error, "Не удалось войти");
    elements.loginError.hidden = false;
  } finally {
    setLoginBusy(false);
  }
}

async function handleLogout() {
  try {
    await api("/api/v4/auth/logout", { method: "POST" });
  } catch (error) {
    if (error.status !== 401) showToast(friendlyError(error, "Ошибка выхода"), true);
  } finally {
    resetState();
    showLogin();
  }
}

function acceptIdentity(payload) {
  state.account = payload.account;
  state.roles = payload.roles || [];
  const name = state.account.display_name || "Марк Альбертович";
  elements.identityName.textContent = name;
  elements.identityInitial.textContent = firstGrapheme(name);
  elements.identityRole.textContent = roleLabel();
  elements.systemIdentity.textContent = name;
}

function hasArchitectAccess() {
  return state.roles.some((role) =>
    role.season_id === null && ["architect", "system_admin"].includes(role.code));
}

function roleLabel() {
  if (state.roles.some((role) => role.code === "architect" && role.season_id === null)) return "Штаб поездки";
  if (state.roles.some((role) => role.code === "system_admin" && role.season_id === null)) return "Системный администратор";
  return "Нет доступа";
}

async function loadConsole(notify) {
  elements.refreshButton.disabled = true;
  try {
    const [seasonPayload, overview] = await Promise.all([
      api("/api/v4/seasons"),
      api("/api/v4/admin/overview"),
    ]);
    state.seasons = seasonPayload.items || [];
    state.overview = overview;
    state.selectedSeason = state.seasons.find(s => s.id === state.selectedSeason?.id)
      || state.seasons.find(s => s.status === "active")
      || state.seasons.find(s => s.code === "hainan-v4")
      || state.seasons[0]
      || null;
    renderConsole();
    if (notify) showToast("Данные синхронизированы");
  } catch (error) {
    if (error.status === 401) {
      resetState();
      showLogin();
      return;
    }
    showToast(friendlyError(error, "Не удалось обновить данные"), true);
  } finally {
    elements.refreshButton.disabled = false;
  }
}

function renderConsole() {
  renderOverview();
  renderSeasonForm();
  renderSystem();
  byId("openCalls").disabled=!state.selectedSeason;
  byId("openCalls").onclick=()=>location.assign("/app/rollcall.html?from=architect&season="+state.selectedSeason.id);
  tripCalendar.update();
  accessPanelView.load();
  treasury.load();
  storePanel.load();
  casePanel.load();
  gamePanel.load();
  readiness.load();
  tripAnalytics.change();
  participantCards.change();
  promotionCenter.change();
  musicPanel.load();
  awardPanel.load();
  noticePanel.load();
  campaignPanel.load();
}

function renderOverview() {
  const season = state.selectedSeason;
  const counts = state.overview?.counts || {};
  byId("accountCount").textContent = counts.accounts ?? "—";
  byId("actualRole").textContent = roleLabel();
  if (season) {
    elements.heroSeasonName.textContent = season.name;
    elements.heroSeasonStatus.textContent = season.status.toUpperCase();
    elements.heroSeasonMeta.textContent = `${formatDateRange(season)} · ${season.timezone}`;
  } else {
    elements.heroSeasonName.textContent = "Сезон не создан";
    elements.heroSeasonMeta.textContent = "Заведите учётную запись Марка Альбертовича";
  }
  renderActivity(state.overview?.recent_activity || []);
}

function renderActivity(items) {
  elements.activityList.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "empty-activity";
    empty.textContent = "Журнал пока пуст";
    elements.activityList.append(empty);
    return;
  }
  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "activity-item";
    const mark = document.createElement("span");
    mark.className = "activity-mark";
    mark.textContent = actionGlyph(item.action);
    const copy = document.createElement("span");
    copy.className = "activity-copy";
    const title = document.createElement("strong");
    title.textContent = actionLabel(item.action);
    const detail = document.createElement("small");
    detail.textContent = item.actor || "Система";
    copy.append(title, detail);
    const time = document.createElement("time");
    time.className = "activity-time";
    time.dateTime = item.occurred_at;
    time.textContent = formatMoment(item.occurred_at);
    row.append(mark, copy, time);
    elements.activityList.append(row);
  });
}

function renderSeasonForm() {
  const season = state.selectedSeason;
  if (!season) return;
  for (const field of elements.seasonForm.elements) field.disabled = season.status !== "draft";
  elements.seasonCode.disabled = elements.seasonRevision.disabled = true;
  elements.seasonCode.value = season.code;
  elements.seasonRevision.value = String(season.revision);
  elements.seasonName.value = season.name;
  elements.seasonStart.value = season.starts_on || "";
  elements.seasonEnd.value = season.ends_on || "";
  setSelectValue(elements.seasonTimezone, season.timezone, "Asia/Shanghai");
  setSelectValue(elements.seasonTheme, season.theme_key, "hainan-aqua");
  elements.seasonStatusBadge.lastChild.textContent = season.status.toUpperCase();
  elements.seasonSaveState.textContent = "Изменений нет";
  updatePreview();
}

function renderSystem() {
  elements.systemSchema.textContent = `v${state.overview?.schema_version ?? "—"}`;
}

function handleSeasonDraftInput() {
  elements.seasonSaveState.textContent = "Есть несохранённые изменения";
  updatePreview();
}

function updatePreview() {
  elements.previewName.textContent = elements.seasonName.value.trim() || "ZHIDAO Hainan";
  elements.previewTheme.textContent = elements.seasonTheme.value || "hainan-aqua";
  const start = elements.seasonStart.value;
  const end = elements.seasonEnd.value;
  elements.previewDates.textContent = start || end
    ? `${start ? formatDate(start) : "…"} — ${end ? formatDate(end) : "…"}`
    : "Даты не заданы";
}

async function handleSeasonSave(event) {
  event.preventDefault();
  const season = state.selectedSeason;
  if (!season) return;
  elements.seasonSaveButton.disabled = true;
  elements.seasonSaveState.textContent = "Сохраняю…";
  try {
    const updated = await api(`/api/v4/seasons/${season.id}`, {
      method: "PATCH",
      idempotencyKey: `architect:season:${season.id}:${crypto.randomUUID()}`,
      body: {
        expected_revision: season.revision,
        name: elements.seasonName.value.trim(),
        starts_on: elements.seasonStart.value || null,
        ends_on: elements.seasonEnd.value || null,
        timezone: elements.seasonTimezone.value,
        theme_key: elements.seasonTheme.value || null,
      },
    });
    state.selectedSeason = updated;
    state.seasons = state.seasons.map((item) => item.id === updated.id ? updated : item);
    renderConsole();
    showToast("Сезон сохранён");
  } catch (error) {
    elements.seasonSaveState.textContent = "Не сохранено";
    if (error.status === 409) await loadConsole(false);
    showToast(friendlyError(error, "Не удалось сохранить сезон"), true);
  } finally {
    elements.seasonSaveButton.disabled = false;
  }
}

function switchView(view) {
  clearDirectory();
  state.view = view;
  if (view === "season" || view === "overview") readiness.load();
  if (view === "accounts") loadPeople();
  if (view === "campaign" && typeof loadCampaign === "function") loadCampaign();
  const titles = {
    overview: ["ZHIDAO / HAINAN", "Панель Марка Альбертовича"],
    accounts: ["ZHIDAO / ДОСТУП", "Аккаунты"],
    season: ["SEASON CONFIG", "Сезоны и календарь"],
    campaign: ["ZHIDAO / КАМПАНИЯ", "Кампания"],
    system: ["SYSTEM STATUS", "Состояние системы"],
  };
  document.querySelectorAll("[data-panel]").forEach((panel) => {
    const active = panel.dataset.panel === view;
    panel.hidden = !active;
    panel.classList.toggle("active", active);
  });
  document.querySelectorAll("nav [data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  elements.viewKicker.textContent = titles[view][0];
  elements.viewTitle.textContent = titles[view][1];
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showConsole() {
  switchView("overview");
  document.body.dataset.surface = "console";
  elements.loginView.hidden = true;
  elements.consoleView.hidden = false;
}

function showLogin() {
  document.body.dataset.surface = "login";
  elements.consoleView.hidden = true;
  elements.loginView.hidden = false;
  elements.usernameInput.focus();
}

function resetState() {
  tripCalendar.clear();
  accessPanelView.clear();
  treasury.clear();
  storePanel.clear();
  casePanel.clear();
  gamePanel.clear();
  readiness.clear();
  tripAnalytics.clear();
  participantCards.clear();
  promotionCenter.clear();
  musicPanel.clear();
  awardPanel.clear();
  noticePanel.clear();
  campaignPanel.clear();
  clearDirectory();
  state.csrf = "";
  state.account = null;
  state.roles = [];
  state.seasons = [];
  state.selectedSeason = null;
  state.overview = null;
}

function setLoginBusy(busy) {
  elements.loginButton.disabled = busy;
  elements.loginButton.firstElementChild.textContent = busy ? "Проверяю контур…" : "Открыть контур";
}

function togglePassword() {
  const reveal = elements.passwordInput.type === "password";
  elements.passwordInput.type = reveal ? "text" : "password";
  elements.passwordToggle.textContent = reveal ? "Скрыть" : "Показать";
  elements.passwordToggle.setAttribute("aria-label", reveal ? "Скрыть пароль" : "Показать пароль");
}

function readCookie(name) {
  const prefix = `${encodeURIComponent(name)}=`;
  const item = document.cookie.split("; ").find((cookie) => cookie.startsWith(prefix));
  return item ? decodeURIComponent(item.slice(prefix.length)) : "";
}

function setSelectValue(select, value, fallback) {
  const desired = value || fallback;
  const exists = Array.from(select.options).some((option) => option.value === desired);
  select.value = exists ? desired : fallback;
}

function firstGrapheme(value) {
  return Array.from(value.trim())[0]?.toUpperCase() || "A";
}

function formatDateRange(season) {
  if (!season.starts_on && !season.ends_on) return "Даты не заданы";
  return `${season.starts_on ? formatDate(season.starts_on) : "…"} — ${season.ends_on ? formatDate(season.ends_on) : "…"}`;
}

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function formatMoment(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(date);
}

function actionLabel(action) {
  const labels = {
    "account.created": "Создан локальный аккаунт",
    "link_code.issued": "Выдан код привязки",
    "role.assigned": "Назначена роль",
    "auth.login_succeeded": "Вход в приложение",
    "auth.login_failed": "Неудачная попытка входа",
    "auth.logout": "Выход",
    "season.pause":"Сезон на паузе", "season.start":"Сезон запущен", "season.close":"Сезон завершён",
    "season.archive":"Сезон в архиве", "season.resume":"Сезон возобновлён",
    "season.save":"Расписание изменено", "season.remove":"Событие удалено",
    "rollcall.start":"Начата перекличка", "rollcall.mark":"Отметка присутствия", "rollcall.close":"Перекличка завершена",
    "staff.grant":"Изменён баланс","quiz.answer":"Пройден квиз",
    "season.availability":"Изменён доступ к функциям",
    "auth.password_reset": "Выдан новый пароль",
    "account.password_changed": "Пароль изменён на сервере",
    "account.renamed": "Имя изменено",
    "season.enrolled": "Участник записан в поездку",
    "code.issued": "Выдан код",
    "diary.rate": "Оценка дневника",
    "case.grant": "Выданы попытки капсул",
    "case.open": "Открыта капсула",
    "shop.buy": "Покупка в магазине",
    "shop.edit": "Изменён магазин",
    "awards.publish": "Опубликованы награды",
    "season.created": "Создан черновик сезона",
    "season.updated": "Обновлена конфигурация сезона",
  };
  return labels[action] || action;
}

function actionGlyph(action) {
  if (action.startsWith("auth.")) return "⌁";
  if (action.startsWith("season.")) return "◎";
  if (action.startsWith("role.")) return "◇";
  return "◈";
}

function friendlyError(error, fallback) {
  if (error.status === 401) return "Неверный логин или пароль";
  if (error.status === 403) return "Недостаточно прав или устарела CSRF-сессия";
  if (error.status === 409) return error.message || "Данные уже изменились. Экран обновлён.";
  if (error.status === 429) return "Слишком много попыток. Подождите минуту.";
  return error.message || fallback;
}

function showToast(message, error = false) {
  clearTimeout(state.toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.toggle("error", error);
  elements.toast.hidden = false;
  state.toastTimer = setTimeout(() => { elements.toast.hidden = true; }, 3400);
}

const byId = id => document.getElementById(id);
let people = [], selected = null, limit = 25, directoryVersion = 0, expiry, searchTimer;
let truncated = false;
// Окно входа: новый пароль или код MAX. Пароль показывается один раз,
// после закрытия окна из страницы стирается.
function openPair(person) {
  selected = person;
  byId("pairTitle").textContent = person.display_name;
  byId("pairLogin").textContent = identity(person);
  byId("pairNotice").textContent = "Новый код отменит предыдущий. Передайте его только владельцу аккаунта.";
  byId("issueCode").hidden = false;
  byId("issueCode").disabled = false;
  byId("pairDialog").showModal();
  byId("closePair").focus();
}
function openPassword(person) {
  selected = person;
  byId("passwordTitle").textContent = person.display_name;
  byId("passwordLogin").textContent = identity(person);
  byId("passwordNotice").textContent = person.login
    ? "Новый пароль отменит старый, и человек выйдет из приложения на всех устройствах."
    : "У этой учётной записи нет входа по логину.";
  byId("passwordCode").textContent = "";
  byId("passwordCode").hidden = true;
  byId("issuePassword").hidden = !person.login;
  byId("issuePassword").disabled = false;
  byId("passwordPair").hidden = person.max_linked;
  byId("passwordDialog").showModal();
  byId("closePassword").focus();
}
function clearPassword() {
  byId("passwordDialog").close();
  for (const id of ["passwordTitle", "passwordLogin", "passwordNotice", "passwordCode"]) byId(id).textContent = "";
  byId("passwordCode").hidden = true;
}
async function issuePassword() {
  const person = selected;
  if (!person || byId("issuePassword").disabled) return;
  byId("issuePassword").disabled = true;
  byId("passwordNotice").textContent = "Меняем пароль…";
  try {
    const data = await api("/api/v4/admin/accounts/" + person.id + "/password", {method:"POST"});
    if (selected !== person || !byId("passwordDialog").open) return;
    byId("issuePassword").hidden = true;
    byId("passwordPair").hidden = true;
    byId("passwordCode").textContent = data.password;
    byId("passwordCode").hidden = false;
    byId("passwordNotice").textContent = "Покажите только владельцу. Закроете окно, и пароль больше не увидеть.";
  } catch (error) {
    if (selected !== person) return;
    if (error.status === 401) { resetState(); showLogin(); return; }
    byId("issuePassword").disabled = false;
    byId("passwordNotice").textContent = error.status && error.status < 500 && error.message
      ? error.message : "Ответ не получен. Нажмите ещё раз.";
  }
}
function clearPair() {
  clearTimeout(expiry);
  selected = null;
  byId("pairDialog").close();
  for (const id of ["pairTitle", "pairLogin", "pairNotice", "pairCode"]) byId(id).textContent = "";
  byId("pairCode").hidden = true;
}
function clearDirectory() {
  directoryVersion++;
  clearTimeout(searchTimer);
  clearPair();
  clearPassword();
  people = [];
  truncated = false;
  byId("lookup").reset();
  byId("people").replaceChildren();
  byId("resultCount").textContent = "";
  byId("morePeople").hidden = true;
}
function bindDirectory() {
  byId("lookup").onsubmit = event => event.preventDefault();
  byId("lookup").onreset = () => queueMicrotask(() => {
    if (state.view === "accounts" && state.account) { limit = 25; if (truncated) loadPeople(); else if (people.length) renderPeople(); }
  });
  byId("person").oninput = () => {
    limit = 25;
    if (!truncated) return renderPeople();
    clearTimeout(searchTimer);
    directoryVersion++;
    byId("people").replaceChildren();
    byId("resultCount").textContent = "Поиск…";
    searchTimer = setTimeout(loadPeople, 300);
  };
  byId("filterMax").onchange = () => { limit = 25; renderPeople(); };
  byId("morePeople").onclick = () => { limit += 25; renderPeople(); };
  byId("closePair").onclick = clearPair;
  byId("pairDialog").oncancel = clearPair;
  byId("closePassword").onclick = clearPassword;
  byId("passwordDialog").oncancel = clearPassword;
  byId("issuePassword").onclick = issuePassword;
  byId("passwordPair").onclick = () => { const person = selected; clearPassword(); openPair(person); };
  byId("issueCode").onclick = issueCode;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && selected) clearPair();
  });
  window.addEventListener("pagehide", clearDirectory);
  window.addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
}
async function loadPeople() {
  const version = ++directoryVersion;
  const term = truncated ? byId("person").value.trim() : "";
  people = [];
  limit = 25;
  byId("morePeople").hidden = true;
  byId("people").replaceChildren();
  byId("resultCount").textContent = "Загружаем аккаунты…";
  try {
    const data = await api("/api/v4/admin/accounts?limit=200&query=" + encodeURIComponent(term));
    if (version !== directoryVersion) return;
    people = data.items;
    truncated = truncated || people.length === 200;
    byId("person").placeholder = truncated ? "Имя с учётом регистра" : "Имя или логин";
    renderPeople();
  } catch (error) {
    if (version !== directoryVersion) return;
    if (error.status === 401) { resetState(); showLogin(); return; }
    byId("resultCount").textContent = "Список недоступен. Нажмите ↻, чтобы повторить.";
  }
}
function identity(person) {
  return person.login || person.public_id;
}
function renderPeople() {
  const term = byId("person").value.trim().toLowerCase();
  const status = byId("filterMax").value;
  const matches = people.filter(p => {
    const group = p.status !== "active" ? "inactive" : p.max_linked ? "linked" : "free";
    return (status === "any" || group === status) &&
      (p.display_name + " " + identity(p)).toLowerCase().includes(term);
  });
  byId("resultCount").textContent = (matches.length ? "Найдено · " + matches.length : "Совпадений нет") +
    (truncated ? " · Поиск по имени на сервере, до 200 результатов" : "");
  byId("morePeople").hidden = limit >= matches.length;
  byId("people").replaceChildren(...matches.slice(0, limit).map(person => {
    const li = document.createElement("li");
    function add(tag, value, parent = li) {
      const node = document.createElement(tag);
      node.textContent = value;
      parent.append(node);
      return node;
    }
    const active = person.status === "active";
    const row = add("button", "");
    row.type = "button";
    row.className = "person";
    row.disabled = !active;
    add("i", firstGrapheme(person.display_name), row);
    const name = add("b", person.display_name, row);
    add("small", identity(person), name);
    const badge = add("span", !active ? "Неактивен" : person.max_linked ? "MAX ✓" : "›", row);
    if (active && person.max_linked) badge.className = "paired";
    row.onclick = () => openPassword(person);
    return li;
  }));
}
async function issueCode() {
  const person = selected;
  if (!person || byId("issueCode").disabled) return;
  byId("issueCode").disabled = true;
  const version = ++directoryVersion;
  byId("pairNotice").textContent = "Запрашиваем код…";
  try {
    const data = await api("/api/v4/admin/accounts/" + person.id + "/link-codes", {method:"POST"});
    if (selected !== person || version !== directoryVersion) return;
    byId("issueCode").hidden = true;
    byId("pairCode").textContent = data.code.slice(0, 4) + " " + data.code.slice(4);
    byId("pairCode").hidden = false;
    byId("pairNotice").textContent = "Код для первого входа через MAX действует " + data.ttl_minutes + " мин. После закрытия код будет скрыт.";
    expiry = setTimeout(clearPair, data.ttl_minutes * 60000);
  } catch (error) {
    if (selected !== person || version !== directoryVersion) return;
    if (error.status === 401) { resetState(); showLogin(); return; }
    byId("pairNotice").textContent = "Код не получен. Закройте окно и обновите список.";
  }
}
