"use strict";

/* Свои точки на карте и карта вожатых (бэкенд — zhidao_v4/places.py).

   Ребёнок ставит точку там, где стоит: «Только мне» видит он один,
   «Предложить всем» уходит вожатому, и всем видна только одобренная (со значком ✓).
   Вожатый в режиме «Карта вожатых» (map-modes.js, data-map-mode="staff") видит очередь
   предложений, свои места по категориям (Еда · Интересные места · Магазины) и открывает
   их детям. Прятать кнопки — не защита: права и лимит проверяет сервер.
   Слой рисуется поверх карты, как метки (campus-marks.js); проекцию отдаёт ZhidaoCampus. */

(function () {
  const $ = (id) => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const CATEGORY_LABEL = { food: "Еда", sight: "Интересные места", shop: "Магазины" };
  const CATEGORY_ICON = { food: "🍜", sight: "⭐", shop: "🥤" };
  const STATE_LABEL = {
    private: "Только вам", pending: "Ждёт вожатого", approved: "Одобрено вожатым",
    rejected: "Отклонена", staff: "Только персонал",
  };

  let session = window.ZhidaoSession || null;
  let data = null;
  let ui = null;
  let scale = 1;
  let selected = null;
  let busy = false;
  let filter = "all";
  let composerOpen = false;
  let pick = { share: false, title: "", icon: "🦎", category: "food", note: "", where: "here", tapped: null, picking: false };

  const mode = () => (window.ZhidaoMapMode ? window.ZhidaoMapMode.get() : "map");
  const onScreen = () => document.documentElement.dataset.currentScreen === "campus-map";
  const signedIn = () => Boolean(session && session.mode === "authenticated");

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }

  async function api(path, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    const init = { method: options.method || "GET", headers: { Accept: "application/json" }, credentials: "same-origin", cache: "no-store", signal: controller.signal };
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
        throw new Error(typeof body.detail === "string" ? body.detail : "Запрос отклонён.");
      }
      return body;
    } catch (error) {
      if (error.name === "AbortError") throw new Error("Сервер не ответил. Проверьте связь.");
      if (error instanceof TypeError) throw new Error("Нет связи с сервером.");
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  function position() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) { reject(new Error("GPS недоступен на этом устройстве.")); return; }
      navigator.geolocation.getCurrentPosition((pos) => resolve(pos.coords),
        (err) => reject(new Error(err.code === err.PERMISSION_DENIED ? "Доступ к геопозиции закрыт." : "Не удалось определить позицию.")),
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 });
    });
  }

  /* — какие точки рисуем в каком режиме — */
  function visible() {
    if (!data) return [];
    const m = mode();
    // Выбранное тапом место, пока оно не сохранено, — пунктирная заготовка.
    const draft = m === "staff" && composerOpen && pick.tapped
      ? [{ id: -1, kind: "staff", state: "pending", title: pick.title || "Новое место", icon: pick.icon, coordinates: [pick.tapped.lon, pick.tapped.lat] }] : [];
    if (m === "capture") return [];
    if (m === "staff") {
      return data.places.filter((p) => (p.kind === "staff" && (filter === "all" || p.category === filter)) || (p.kind === "kid" && p.state === "pending")).concat(draft);
    }
    return data.places.filter((p) => p.mine || p.state === "approved");
  }

  /* — слой на карте — */
  function unitsPerPixel() {
    if (!ui || !ui.svg) return 1;
    const rect = ui.svg.getBoundingClientRect();
    return rect.width ? ui.svg.viewBox.baseVal.width / rect.width : 1.5;
  }

  function resize() {
    if (!ui || !ui.layer) return;
    const k = unitsPerPixel() / scale;
    ui.layer.querySelectorAll(".campus-place").forEach((g) => {
      g.querySelector(".campus-place-disc").setAttribute("r", (14 * k).toFixed(2));
      g.querySelector(".campus-place-disc").setAttribute("stroke-width", (2.5 * k).toFixed(2));
      const glyph = g.querySelector(".campus-place-glyph");
      glyph.setAttribute("font-size", (15 * k).toFixed(2));
      glyph.setAttribute("y", (5.4 * k).toFixed(2));
      const tick = g.querySelector(".campus-place-tick");
      if (tick) {
        tick.setAttribute("cx", (10 * k).toFixed(2)); tick.setAttribute("cy", (-10 * k).toFixed(2)); tick.setAttribute("r", (6 * k).toFixed(2));
        const t = g.querySelector(".campus-place-tick-mark");
        t.setAttribute("font-size", (8 * k).toFixed(2)); t.setAttribute("x", (10 * k).toFixed(2)); t.setAttribute("y", (-7.2 * k).toFixed(2));
      }
    });
  }

  function draw() {
    if (!ui || !ui.layer) return;
    ui.layer.querySelector(".campus-places")?.remove();
    const list = visible();
    if (!list.length || !window.ZhidaoCampus) return;
    const group = document.createElementNS(NS, "g");
    group.setAttribute("class", "campus-places");
    for (const place of list) {
      const at = window.ZhidaoCampus.project(place.coordinates[0], place.coordinates[1]);
      if (!at) continue;
      const item = document.createElementNS(NS, "g");
      item.setAttribute("class", `campus-place is-${place.state} is-${place.kind}${place.id === selected ? " is-selected" : ""}`);
      item.setAttribute("transform", `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`);
      item.setAttribute("tabindex", "0");
      item.setAttribute("role", "button");
      item.setAttribute("aria-label", `${place.title}. ${STATE_LABEL[place.state] || ""}`);
      item.dataset.placeId = String(place.id);
      const disc = document.createElementNS(NS, "circle");
      disc.setAttribute("class", "campus-place-disc");
      const glyph = document.createElementNS(NS, "text");
      glyph.setAttribute("class", "campus-place-glyph");
      glyph.setAttribute("text-anchor", "middle");
      glyph.textContent = place.icon;
      item.append(disc, glyph);
      if (place.approved || (place.kind === "staff" && place.state === "approved")) {
        const tick = document.createElementNS(NS, "circle");
        tick.setAttribute("class", "campus-place-tick");
        const mark = document.createElementNS(NS, "text");
        mark.setAttribute("class", "campus-place-tick-mark");
        mark.setAttribute("text-anchor", "middle");
        mark.textContent = "✓";
        item.append(tick, mark);
      }
      group.append(item);
    }
    if (ui.me && ui.me.parentNode === ui.layer) ui.layer.insertBefore(group, ui.me);
    else ui.layer.append(group);
    resize();
  }

  /* — загрузка — */
  async function refresh() {
    if (!signedIn() || !onScreen()) { drawToolbar(); return; }
    try { data = await api("/api/v4/campus/places"); } catch (error) { data = null; }
    drawToolbar();
    draw();
    drawQueue();
    if (selected != null) showCard(selected);
  }

  function drawToolbar() {
    const open = $("campusPlaceOpen");
    if (!open) return;
    const m = mode();
    const can = Boolean(data && data.season_id && (data.quota || data.can_moderate));
    open.hidden = !(signedIn() && can && m !== "capture");
    open.textContent = m === "staff" ? "📍 Добавить место" : "📍 Точка";
    const chips = $("placeFilters");
    chips.hidden = m !== "staff" || !signedIn();
    if (!chips.hidden && !chips.childElementCount) {
      [["all", "Все"], ["food", CATEGORY_LABEL.food], ["sight", CATEGORY_LABEL.sight], ["shop", CATEGORY_LABEL.shop]].forEach(([code, label]) => {
        const chip = node("button", "place-chip", label);
        chip.type = "button";
        chip.dataset.filter = code;
        chip.addEventListener("click", () => { filter = code; drawToolbar(); draw(); drawQueue(); });
        chips.append(chip);
      });
    }
    chips.querySelectorAll(".place-chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === filter)));
  }

  /* — карточка точки — */
  function button(text, kind, handler) {
    const b = node("button", `btn ${kind}`, text);
    b.type = "button";
    b.addEventListener("click", handler);
    return b;
  }

  async function act(path, body, okText) {
    if (busy) return;
    busy = true;
    try {
      await api(path, { method: "POST", body });
      if (okText) window.showToast?.(okText);
      await refresh();
    } catch (error) {
      window.showToast?.(error.message);
    } finally {
      busy = false;
    }
  }

  function showCard(id) {
    const card = $("placeCard");
    const place = data && data.places.find((p) => p.id === id);
    if (!place) { card.hidden = true; selected = null; draw(); return; }
    selected = id;
    const staffMode = mode() === "staff" && data.can_moderate;
    const tag = node("span", `place-tag is-${place.state}`, place.state === "approved" && place.kind === "staff" ? "Открыто детям" : STATE_LABEL[place.state]);
    const title = node("h3", "place-title", `${place.icon} ${place.title}`);
    const lines = [];
    if (place.kind === "staff") lines.push(node("p", "place-meta", [CATEGORY_LABEL[place.category], place.note].filter(Boolean).join(" · ")));
    if (place.author && staffMode) lines.push(node("p", "place-meta", `Предложил: ${place.author}`));
    if (place.reason) lines.push(node("p", "place-reason", place.reason));
    const actions = node("div", "place-actions");
    const close = button("Закрыть", "btn-secondary", () => { selected = null; card.hidden = true; draw(); });
    if (staffMode && place.kind === "kid" && place.state === "pending") {
      actions.append(button("Одобрить", "btn-primary", () => act(`/api/v4/campus/places/${id}/approve`, {}, "Точка одобрена — её увидят все")));
      const reasons = node("div", "place-reasons");
      const SHORT = { off_topic: "Не по теме", wrong_place: "Неточное место", duplicate: "Уже есть рядом", rename: "Переименуй" };
      Object.keys(data.reasons || {}).forEach((code) => {
        reasons.append(button(SHORT[code] || code, "btn-secondary", () => act(`/api/v4/campus/places/${id}/reject`, { reason: code }, "Отклонено")));
      });
      lines.push(node("p", "place-meta", "Отклонить — ребёнок увидит причину:"), reasons);
    } else if (staffMode && place.kind === "kid" && place.state === "approved") {
      actions.append(button("Снять с карты", "btn-secondary", () => act(`/api/v4/campus/places/${id}/reject`, { reason: "off_topic" }, "Снято")));
    } else if (staffMode && place.kind === "staff") {
      const opened = place.state === "approved";
      actions.append(button(opened ? "Скрыть от детей" : "Открыть детям", "btn-primary", () => act(`/api/v4/campus/places/${id}/open`, { opened: !opened }, opened ? "Скрыто" : "Теперь видно детям")),
        button("Удалить", "btn-secondary", () => act(`/api/v4/campus/places/${id}/remove`, {}, "Удалено")));
    } else if (place.mine) {
      if (place.state === "private" || place.state === "rejected") {
        actions.append(button("Предложить всем", "btn-primary", () => act(`/api/v4/campus/places/${id}/share`, {}, "Отправлено вожатому")));
        actions.append(button("Переименовать", "btn-secondary", () => {
          const next = window.prompt("Новое название (до 24 символов)", place.title);
          if (next) act(`/api/v4/campus/places/${id}/rename`, { title: next }, "Переименовано");
        }));
      } else if (place.state === "pending") {
        actions.append(button("Отозвать", "btn-secondary", () => act(`/api/v4/campus/places/${id}/withdraw`, {}, "Теперь видите только вы")));
      }
      actions.append(button("Удалить", "btn-secondary", () => act(`/api/v4/campus/places/${id}/delete`, {}, "Удалено")));
    }
    actions.append(close);
    card.replaceChildren(tag, title, ...lines, actions);
    card.hidden = false;
    draw();
  }

  /* — очередь предложений (вожатый) — */
  function drawQueue() {
    const box = $("placeQueue");
    if (!box) return;
    const show = mode() === "staff" && data && data.can_moderate;
    box.hidden = !show;
    if (!show) return;
    const pending = data.places.filter((p) => p.kind === "kid" && p.state === "pending");
    const head = node("h3", "place-queue-title", pending.length ? `Предложения · ${pending.length}` : "Предложений нет");
    const rows = pending.map((p) => {
      const row = node("button", "place-queue-row");
      row.type = "button";
      row.append(node("b", null, `${p.icon} ${p.title}`), node("small", null, p.author || ""));
      row.addEventListener("click", () => {
        showCard(p.id);
      });
      return row;
    });
    box.replaceChildren(head, ...rows);
  }

  /* — форма новой точки — */
  function drawComposer() {
    const box = $("placeComposer");
    const staff = mode() === "staff";
    const quota = data && data.quota;
    box.replaceChildren();
    box.append(node("span", "place-label", staff ? "Новое место вожатых" : "Новая точка"));
    if (!staff) {
      const seg = node("div", "place-seg");
      [[false, "Только мне"], [true, "Предложить всем"]].forEach(([value, label]) => {
        const b = node("button", "place-seg-btn", label);
        b.type = "button";
        b.setAttribute("aria-pressed", String(pick.share === value));
        b.addEventListener("click", () => { pick.share = value; drawComposer(); });
        seg.append(b);
      });
      box.append(seg);
    } else {
      const row = node("div", "place-chips");
      Object.entries(CATEGORY_LABEL).forEach(([code, label]) => {
        const b = node("button", "place-chip", label);
        b.type = "button";
        b.setAttribute("aria-pressed", String(pick.category === code));
        b.addEventListener("click", () => { pick.category = code; pick.icon = CATEGORY_ICON[code]; drawComposer(); });
        row.append(b);
      });
      box.append(row);
    }
    const input = node("input", "place-input");
    input.type = "text";
    input.maxLength = staff ? 40 : 24;
    input.placeholder = staff ? "Название места" : "Название (до 24 символов)";
    input.value = pick.title;
    input.setAttribute("aria-label", "Название");
    input.addEventListener("input", () => { pick.title = input.value; submit.disabled = busy || pick.title.trim().length < 2; });
    box.append(input);
    const icons = node("div", "place-icons");
    (data.icons || []).forEach((icon) => {
      const b = node("button", "place-icon", icon);
      b.type = "button";
      b.setAttribute("aria-pressed", String(pick.icon === icon));
      b.setAttribute("aria-label", `Иконка ${icon}`);
      b.addEventListener("click", () => { pick.icon = icon; drawComposer(); });
      icons.append(b);
    });
    box.append(icons);
    if (staff) {
      const seg = node("div", "place-seg");
      [["here", "Где я стою"], ["tap", "Указать на карте"]].forEach(([value, label]) => {
        const b = node("button", "place-seg-btn", label);
        b.type = "button";
        b.setAttribute("aria-pressed", String(pick.where === value));
        b.addEventListener("click", () => { pick.where = value; if (value === "here") { pick.tapped = null; pick.picking = false; window.ZhidaoCampus?.pick(null); } drawComposer(); });
        seg.append(b);
      });
      box.append(seg);
      if (pick.where === "tap") {
        const row = node("div", "place-actions");
        row.append(button(pick.picking ? "Тапните по карте…" : pick.tapped ? "Выбрать заново" : "Выбрать на карте", "btn-secondary", startPicking));
        box.append(row, node("p", "place-meta", pick.tapped
          ? "Место выбрано. Позиция по тапу приблизительная — карта пока не сверена на местности."
          : "Нажмите кнопку и тапните по карте там, где место. Подойдите и поставьте по GPS, если нужна точность."));
      }
      const note = node("input", "place-input");
      note.type = "text"; note.maxLength = 200; note.placeholder = "Заметка (часы работы, что рядом)";
      note.value = pick.note;
      note.setAttribute("aria-label", "Заметка");
      note.addEventListener("input", () => { pick.note = note.value; });
      box.append(note);
    }
    const hint = staff ? "Место увидят только вожатые, пока вы не откроете его детям."
      : pick.share ? "Название увидит вожатый. Одобрит — точка появится у всех со значком ✓, без вашего имени."
        : "Эту точку видите только вы — как закладку.";
    box.append(node("p", "place-meta", hint));
    if (!staff && quota) box.append(node("p", "place-meta", quota.left ? `Сегодня осталось ${quota.left} из ${quota.limit} точек.` : "Сегодня точки закончились. Завтра можно снова."));
    box.append(node("p", "case-message place-note"));
    const submit = button(staff && pick.where === "tap" ? "Добавить место" : "Поставить там, где я стою", "btn-primary", createHere);
    submit.disabled = busy || pick.title.trim().length < 2 || (!staff && quota && !quota.left) || (staff && pick.where === "tap" && !pick.tapped);
    const cancel = button("Отмена", "btn-secondary", () => {
      composerOpen = false; box.hidden = true; pick.picking = false; pick.tapped = null;
      window.ZhidaoCampus?.pick(null); draw();
    });
    const actions = node("div", "place-actions");
    actions.append(submit, cancel);
    box.append(actions);
  }

  const note = (text) => { const n = $("placeComposer").querySelector(".place-note"); if (n) n.textContent = text || ""; };

  function startPicking() {
    if (!window.ZhidaoCampus || !window.ZhidaoCampus.pick) return;
    pick.picking = true;
    drawComposer();
    window.ZhidaoCampus.pick((at) => {
      pick.picking = false;
      pick.tapped = at;
      drawComposer();
      draw();
    });
    $("campusCanvas")?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  async function createHere() {
    if (busy) return;
    busy = true;
    const staff = mode() === "staff";
    note("Ищем вас…");
    try {
      const tapped = staff && pick.where === "tap" ? pick.tapped : null;
      const coords = tapped ? { latitude: tapped.lat, longitude: tapped.lon, accuracy: 0 } : await position();
      const base = { lat: coords.latitude, lon: coords.longitude, accuracy_m: coords.accuracy, title: pick.title.trim(), icon: pick.icon };
      const made = staff
        ? await api("/api/v4/campus/places/staff", { method: "POST", body: { ...base, category: pick.category, note: pick.note.trim() || null } })
        : await api("/api/v4/campus/places", { method: "POST", body: { ...base, share: pick.share } });
      pick.title = ""; pick.note = ""; pick.tapped = null; pick.picking = false;
      composerOpen = false;
      $("placeComposer").hidden = true;
      window.showToast?.(staff ? "Место добавлено" : pick.share ? "Отправлено вожатому" : "Точка поставлена — её видите только вы");
      await refresh();
      showCard(made.id);
    } catch (error) {
      note(error.message);
    } finally {
      busy = false;
      if (composerOpen) drawComposer();
    }
  }

  function openComposer() {
    if (!data) return;
    const staff = mode() === "staff";
    pick.icon = staff ? CATEGORY_ICON[pick.category] : (data.icons && data.icons.includes(pick.icon) ? pick.icon : data.icons[0]);
    composerOpen = true;
    drawComposer();
    $("placeComposer").hidden = false;
    $("placeComposer").scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  window.addEventListener("zhidao:campus-drawn", (event) => { ui = event.detail; draw(); });
  window.addEventListener("zhidao:campus-view", (event) => { if (event.detail !== scale) { scale = event.detail; resize(); } });
  window.addEventListener("zhidao:campus-place", (event) => showCard(event.detail));
  window.addEventListener("zhidao:map-mode", () => {
    selected = null; composerOpen = false; pick.tapped = null; pick.picking = false; pick.where = "here";
    window.ZhidaoCampus?.pick(null);
    $("placeCard").hidden = true; $("placeComposer").hidden = true;
    drawToolbar(); draw(); drawQueue();
    if (onScreen()) refresh();
  });
  window.addEventListener("zhidao:auth", (event) => {
    session = event.detail; data = null; selected = null;
    $("placeCard").hidden = true; $("placeComposer").hidden = true;
    if (onScreen()) refresh(); else drawToolbar();
  });
  window.addEventListener("zhidao:screen", (event) => { if (event.detail === "campus-map") refresh(); });
  window.addEventListener("resize", resize);
  $("campusPlaceOpen")?.addEventListener("click", openComposer);
}());
