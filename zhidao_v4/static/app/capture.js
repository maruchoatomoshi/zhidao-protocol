"use strict";

/* Захват кампуса (V4_GAMES.md §4.12).

   Три фракции воюют за настоящие точки кампуса. У точки нажимают «Захватить»,
   телефон отдаёт позицию, сервер проверяет, что человек рядом и окно открыто,
   и присылает китайское слово с тремя переводами. Правильный ответ захватывает
   ничью точку, укрепляет свою или пробивает чужую.

   Этап 3: способности складчиной фракции (щит, туман, двойные очки, разведка),
   лидер дня и итоги войны с кубком.

   Всё решает сервер (zhidao_v4/capture.py): чья точка, какой ход, верен ли
   ответ, сколько очков, когда включилась способность. Правильный вариант сюда
   не приходит. Этот файл рисует слой поверх карты, табло фракций и карточку
   точки; геометрию карты не трогает — проекцию отдаёт window.ZhidaoCampus. */

(function () {
  const $ = (id) => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const REFRESH_MS = 30000;
  const SIZE = 0.8;          // ромб 10 единиц → примерно 11 px на экране
  const NEUTRAL = "#8a9aa6";
  const ACTIONS = { capture: "Захватить", reinforce: "Укрепить", attack: "Пробить защиту" };
  const RESULTS = {
    capture: "Флаг поднят — точка ваша!",
    reinforce: "Оборона усилена",
    attack: "Брешь в обороне — ещё удар!",
    flip: "Точка перешла к вам!",
    shielded: "Щит выдержал — атака отбита",
  };
  const ABILITY = {
    shield: { icon: "🛡", name: "Щит", note: "Пока щит стоит, чужие не пробьют точку" },
    fog: { icon: "🌫", name: "Туман", note: "Соперники не видят, насколько крепки ваши точки" },
    double: { icon: "×2", name: "Двойные очки", note: "Точка приносит вдвое больше очков войны" },
    scout: { icon: "🔍", name: "Разведка", note: "Покажет, сколько атак было у точки сегодня" },
  };

  let session = window.ZhidaoSession || null;
  let state = null;
  let ui = null;
  let scale = 1;
  let selected = null;
  let busy = false;
  let question = null;
  let noteText = "";
  let hudNote = "";
  let armed = null;
  let poll = null;
  let ticker = null;
  let refreshVersion = 0;
  let fix = null;              // последняя известная позиция человека (только если GPS уже разрешён)
  let tab = null;              // что открыто под картой: score | duels | pool | staff
  let windowDraft = null;      // время окна, которое вожатый ещё не сохранил
  let staffShown = false;      // вожатому панель открывается сама один раз
  let duelBusy = false;        // идёт вызов или дуэль — она должна быть на виду
  let feed = [];               // «только что на карте»: без имён, только фракции и точки
  const dispatches = [];       // донесения, которые ещё не показаны
  let dispatchTimer = null;
  const flashing = new Set();  // точки, сменившиеся с прошлого снимка: вспышка на карте
  const cooldownUntil = new Map();
  const poolKeys = new Map();

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }

  function button(className, text, onClick) {
    const b = node("button", className, text);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  function svg(tag, attrs) {
    const n = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    return n;
  }

  const signedIn = () => Boolean(session && session.mode === "authenticated");
  const onMap = () => document.documentElement.dataset.currentScreen === "campus-map";
  const faction = (code) => (state && state.factions.find((f) => f.code === code)) || null;
  const clock = (iso) => String(iso || "").slice(11, 16);
  const timeOf = (iso) => Date.parse(String(iso).replace(/\.(\d{3})\d*Z$/, ".$1Z"));
  const minutesLeft = (iso) => Math.max(1, Math.ceil((timeOf(iso) - Date.now()) / 60000));
  const cooldownLeft = (code) => Math.max(0, Math.ceil(((cooldownUntil.get(code) || 0) - Date.now()) / 1000));
  // Герб фракции: форма, а не только цвет (ромб, треугольник, круг) — читается и при дальтонизме.
  function flag(f, extra = "") {
    const el = node("span", `hq-flag${extra}`);
    el.style.setProperty("--faction", f ? f.color : NEUTRAL);
    el.dataset.crest = f ? f.code : "none";
    el.setAttribute("aria-hidden", "true");
    return el;
  }

  function hqChip(label, value) {
    const el = node("span", "hq-chip");
    if (label) el.append(node("small", null, label));
    el.append(node("b", null, value));
    return el;
  }

  function windowShort() {
    if (state.war.finished) return "война окончена";
    if (!state.enabled) return "выключен";
    if (state.window.open) {
      const left = minutesLeft(state.window.closes_at);
      return left >= 60 ? `ещё ${Math.floor(left / 60)} ч ${left % 60} мин` : `ещё ${left} мин`;
    }
    return state.window.opens_at ? `с ${clock(state.window.opens_at)}` : "закрыт";
  }

  // Цепочка провинций, как список областей в стратегиях: по шестиугольнику на точку,
  // цвет — владелец, ромб внутри — ваша фракция. Серым — ничьи.
  function provChain() {
    const strip = node("span", "hq-chain");
    const counts = {};
    state.points.forEach((p) => {
      const owner = faction(p.owner);
      const mine = Boolean(owner && state.you && state.you.faction === owner.code);
      const hex = node("i", `hq-hex${mine ? " is-mine" : ""}${owner ? "" : " is-free"}`);
      if (owner) hex.style.setProperty("--faction", owner.color);
      hex.title = p.name_ru || "";
      strip.append(hex);
      const key = owner ? owner.ru : "ничьи";
      counts[key] = (counts[key] || 0) + 1;
    });
    strip.setAttribute("role", "img");
    strip.setAttribute("aria-label", `Точки на карте: ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(", ")}`);
    return strip;
  }

  // Ближайшие к точке соседи — для листа провинции.
  function nearbyPoints(p, count) {
    if (!p.coordinates) return [];
    const from = { lon: p.coordinates[0], lat: p.coordinates[1] };
    return state.points
      .filter((x) => x.code !== p.code && x.coordinates)
      .map((x) => ({ x, d: metersBetween(from, { lon: x.coordinates[0], lat: x.coordinates[1] }) }))
      .sort((m, n) => m.d - n.d)
      .slice(0, count)
      .map((m) => m.x);
  }

  const newKey = () => `pool-${window.crypto && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`}`;

  // Живой отсчёт: меняется только цифра, кнопки рядом не пересоздаются.
  function countdown(untilMs, suffix = " с") {
    const span = node("span", "capture-countdown");
    span.dataset.until = String(untilMs);
    span.dataset.suffix = suffix;
    span.textContent = `${Math.max(0, Math.ceil((untilMs - Date.now()) / 1000))}${suffix}`;
    return span;
  }

  async function api(path, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    const init = {
      method: options.method || "GET",
      headers: { Accept: "application/json" },
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
    };
    if (init.method === "POST") {
      const cookie = document.cookie.split("; ").find((v) => v.startsWith("zhidao_v4_csrf="));
      init.headers["X-CSRF-Token"] = cookie ? decodeURIComponent(cookie.slice(cookie.indexOf("=") + 1)) : "";
      init.headers["Content-Type"] = "application/json";
      if (options.key) init.headers["X-Idempotency-Key"] = options.key;
      init.body = JSON.stringify(options.body || {});
    }
    try {
      const response = await fetch(path, init);
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 401) window.dispatchEvent(new Event("zhidao:session-expired"));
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
      clearTimeout(timer);
    }
  }

  function position() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("GPS недоступен на этом устройстве."));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve(pos.coords),
        (err) => reject(new Error(err.code === err.PERMISSION_DENIED ? "Доступ к геопозиции закрыт." : "Не удалось определить позицию.")),
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
    });
  }

  // --- расстояние до точки ---------------------------------------------------------------------
  // Позицию не просим: если GPS уже разрешён, берём её тихо, иначе подсказываем кнопку «Где я».
  function metersBetween(a, b) {
    const rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * 6371000 * Math.asin(Math.sqrt(h));
  }
  function compassWord(from, to) {
    const rad = Math.PI / 180;
    const y = Math.sin((to.lon - from.lon) * rad) * Math.cos(to.lat * rad);
    const x = Math.cos(from.lat * rad) * Math.sin(to.lat * rad) - Math.sin(from.lat * rad) * Math.cos(to.lat * rad) * Math.cos((to.lon - from.lon) * rad);
    const deg = (Math.atan2(y, x) / rad + 360) % 360;
    return ["на север", "на северо-восток", "на восток", "на юго-восток", "на юг", "на юго-запад", "на запад", "на северо-запад"][Math.round(deg / 45) % 8];
  }
  async function refreshFix() {
    if (!navigator.geolocation || !navigator.permissions) return;
    try {
      const status = await navigator.permissions.query({ name: "geolocation" });
      if (status.state !== "granted") return;
      await new Promise((resolve) => navigator.geolocation.getCurrentPosition((pos) => {
        fix = { lon: pos.coords.longitude, lat: pos.coords.latitude, accuracy: pos.coords.accuracy };
        resolve();
      }, resolve, { enableHighAccuracy: true, maximumAge: 15000, timeout: 8000 }));
    } catch (_) { /* без подсказки расстояния играть можно */ }
  }
  function distanceText(p) {
    if (!p.coordinates || !fix) return { text: "Нажмите «Где я» на карте — подскажу, сколько идти до точки", near: false };
    const target = { lon: p.coordinates[0], lat: p.coordinates[1] };
    const meters = Math.round(metersBetween(fix, target));
    const radius = state ? state.radius_m : 70;
    if (meters <= radius) return { text: `Вы на месте: до точки ${meters} м — в бой!`, near: true };
    return { text: `До точки ${meters} м — идите ${compassWord(fix, target)}`, near: false };
  }

  // --- слой на карте -------------------------------------------------------------------

  function unitsPerPixel() {
    if (!ui || !ui.svg) return 1;
    const rect = ui.svg.getBoundingClientRect();
    return rect.width ? ui.svg.viewBox.baseVal.width / rect.width : 1.5;
  }

  function resize() {
    if (!ui || !ui.layer) return;
    const k = (unitsPerPixel() / scale) * SIZE;
    ui.layer.querySelectorAll(".capture-shape").forEach((shape) => shape.setAttribute("transform", `scale(${k.toFixed(3)})`));
  }

  // Штриховка боя рисуется одним <pattern> в <defs> самой карты и переиспользуется
  // всеми зонами -- не заводим свою на каждую точку.
  function ensureContestPattern() {
    if (!ui || !ui.svg || ui.svg.querySelector("#capture-contest-hatch")) return;
    let defs = ui.svg.querySelector("defs");
    if (!defs) {
      defs = svg("defs", {});
      ui.svg.insertBefore(defs, ui.svg.firstChild);
    }
    const pattern = svg("pattern", {
      id: "capture-contest-hatch", width: "6", height: "6",
      patternTransform: "rotate(45)", patternUnits: "userSpaceOnUse",
    });
    pattern.append(svg("rect", { width: "6", height: "6", fill: "#ff4a3d", "fill-opacity": ".18" }));
    pattern.append(svg("rect", { width: "3", height: "6", fill: "#ff4a3d", "fill-opacity": ".55" }));
    defs.append(pattern);
  }

  // Территория фракции — штриховка её цвета, как на штабных картах: лёгкая подложка
  // и диагональные линии. Один <pattern> на фракцию в <defs> карты.
  function ensureHatches() {
    if (!ui || !ui.svg) return;
    let defs = ui.svg.querySelector("defs");
    if (!defs) {
      defs = svg("defs", {});
      ui.svg.insertBefore(defs, ui.svg.firstChild);
    }
    const list = (state && state.factions) || [];
    for (const f of list) {
      const id = `capture-hatch-${f.code}`;
      if (defs.querySelector(`#${id}`)) continue;
      const pattern = svg("pattern", { id, width: "9", height: "9", patternTransform: "rotate(-35)", patternUnits: "userSpaceOnUse" });
      pattern.append(svg("rect", { width: "9", height: "9", fill: f.color, "fill-opacity": ".17" }));
      pattern.append(svg("rect", { width: "2.4", height: "9", fill: f.color, "fill-opacity": ".5" }));
      defs.append(pattern);
    }
  }

  // --- кварталы по дорогам (основной способ, решение пользователя 2026-09-27) ----------
  //
  // Кампус разрезан настоящими дорогами из campus.geojson на кварталы, квартал
  // принадлежит точке, чей объект ближе (tools/capture_zones.py, файл
  // assets/campus/capture-zones.json — генерируется, руками не правится).
  // Граница идёт по дороге, а не сквозь здание. Пока файл не загрузился или
  // его нет — работает прежнее деление ниже.
  let blockZones = null;
  fetch("./assets/campus/capture-zones.json", { cache: "no-cache" })
    .then((response) => (response.ok ? response.json() : null))
    .then((data) => {
      if (data && data.zones) {
        blockZones = data.zones;
        draw();
      }
    })
    .catch(() => { /* остаётся деление по Вороному */ });

  // --- запасное разбиение всей карты между точками (взвешенная диаграмма Вороного) ------
  //
  // Игроки просили не пятно вокруг здания, а настоящую границу: карта делится
  // между всеми точками захвата целиком, без дыр и нахлёстов, граница одной
  // упирается ровно в границу соседней. Это степенная (Лагеррова) диаграмма
  // Вороного, отсечённая по контуру подготовленного сектора (та же граница,
  // которой уже проверяют "вы на территории кампуса" в campus-map.js) --
  // ничего не выдумываем, просто честно делим настоящую площадь между
  // настоящими точками. Вес у "Общий учебный корпус" больше остальных --
  // её участок нарочно крупнее (решение пользователя 2026-09-17).
  const ZONE_WEIGHTS = { teaching: 46000 };

  // Sutherland-Hodgman: оставляет часть poly по одну сторону прямой,
  // заданной точкой (px,py) и внешней нормалью (nx,ny).
  function clipHalfPlane(poly, px, py, nx, ny) {
    if (!poly.length) return poly;
    const out = [];
    const side = (pt) => (pt.x - px) * nx + (pt.y - py) * ny;
    for (let i = 0; i < poly.length; i += 1) {
      const cur = poly[i];
      const prev = poly[(i + poly.length - 1) % poly.length];
      const curSide = side(cur);
      const prevSide = side(prev);
      if (curSide >= 0) {
        if (prevSide < 0) {
          const t = prevSide / (prevSide - curSide);
          out.push({ x: prev.x + (cur.x - prev.x) * t, y: prev.y + (cur.y - prev.y) * t });
        }
        out.push(cur);
      } else if (prevSide >= 0) {
        const t = prevSide / (prevSide - curSide);
        out.push({ x: prev.x + (cur.x - prev.x) * t, y: prev.y + (cur.y - prev.y) * t });
      }
    }
    return out;
  }

  // Граница между взвешенными точками -- та же прямая, что у обычного
  // серединного перпендикуляра, но сдвинутая к более лёгкой точке на
  // (wSite-wOther)/(2|PQ|) вдоль (other-site): тяжелее точка -- дальше от
  // неё уезжает граница, больше её участок. Нормаль (site-other) указывает
  // на саму site -- её и оставляем при отсечке половиной плоскости.
  function voronoiCell(site, others, boundary) {
    let poly = boundary;
    for (const other of others) {
      if (other === site) continue;
      const dx = other.x - site.x;
      const dy = other.y - site.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 1e-6) continue;
      const nx = -dx / dist;
      const ny = -dy / dist;
      const shift = ((site.w || 0) - (other.w || 0)) / (2 * dist);
      const mx = (site.x + other.x) / 2 - shift * nx;
      const my = (site.y + other.y) / 2 - shift * ny;
      poly = clipHalfPlane(poly, mx, my, nx, ny);
      if (!poly.length) break;
    }
    return poly;
  }

  // Участки зоны — список многоугольников, у каждого внешний контур и дыры.
  function computeZones(points) {
    if (blockZones) {
      const cells = new Map();
      const project = ([lon, lat]) => window.ZhidaoCampus.project(lon, lat);
      for (const p of points) {
        const polys = blockZones[p.code];
        if (!polys) continue;
        cells.set(p.code, polys.map((rings) => rings.map((ring) => ring.map(project).filter(Boolean))));
      }
      return cells;
    }
    return new Map([...voronoiZones(points)].map(([code, pts]) => [code, [[pts]]]));
  }

  function voronoiZones(points) {
    const cells = new Map();
    const boundaryRing = window.ZhidaoCampus.boundary();
    if (!boundaryRing) return cells;
    const boundary = boundaryRing.map(([lon, lat]) => window.ZhidaoCampus.project(lon, lat)).filter(Boolean);
    if (boundary.length < 3) return cells;
    const sites = [];
    for (const p of points) {
      if (!p.coordinates) continue;
      const at = window.ZhidaoCampus.project(p.coordinates[0], p.coordinates[1]);
      if (at) sites.push({ code: p.code, x: at.x, y: at.y, w: ZONE_WEIGHTS[p.code] || 0 });
    }
    for (const site of sites) cells.set(site.code, voronoiCell(site, sites, boundary));
    return cells;
  }

  const HEX = (r) => `M0 ${-r} L${(r * 0.866).toFixed(1)} ${-r / 2} L${(r * 0.866).toFixed(1)} ${r / 2} L0 ${r} L${(-r * 0.866).toFixed(1)} ${r / 2} L${(-r * 0.866).toFixed(1)} ${-r / 2}Z`;
  // Герб внутри плиты — та же форма, что у флажка фракции в штабе (hq-flag).
  const CREST = {
    azure: "M0 -7 L7 0 L0 7 L-7 0Z",
    crimson: "M0 -7 L8 6 L-8 6Z",
    gold: "M0 -7 A7 7 0 1 1 0 7 A7 7 0 1 1 0 -7Z",
    none: "M-4 -1 H4 V1 H-4Z",
  };

  function drawZone(polys, p, owner, mine, contested) {
    const rings = (polys || []).flat().filter((ring) => ring.length >= 3);
    if (!rings.length) return null;
    const classes = ["capture-zone"];
    if (!p.confirmed) classes.push("is-draft");
    if (mine) classes.push("is-mine");
    if (contested) classes.push("is-contested");
    if (flashing.has(p.code)) classes.push("is-flash");
    const d = rings.map((ring) => `M${ring.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join("L")}Z`).join("");
    const zone = svg("path", { class: classes.join(" "), d, "fill-rule": "evenodd" });
    zone.dataset.point = p.code;
    if (owner) zone.dataset.faction = owner.code;
    zone.style.setProperty("--faction", owner ? owner.color : NEUTRAL);
    return zone;
  }

  // Название объекта с точкой Захвата уходит под её знак: знак стоит в
  // середине объекта — ровно там, где подпись. Сдвиг в em, поэтому
  // переживает зум (подписи держат размер на экране, campus-map.js).
  function lowerLabels(points) {
    for (const p of points) {
      if (!p.coordinates || !p.feature) continue;
      ui.layer.querySelectorAll(`.campus-label[data-feature~="${CSS.escape(p.feature)}"]`).forEach((label) => {
        const first = label.querySelector("tspan");
        if (first && !label.classList.contains("is-under-point")) {
          label.classList.add("is-under-point");
          first.setAttribute("dy", "3em");
        }
      });
    }
  }

  function draw() {
    if (!ui || !ui.layer) return;
    ui.layer.querySelector(".capture-points")?.remove();
    ui.layer.querySelector(".capture-zones")?.remove();
    if (!state || !state.points.length || !window.ZhidaoCampus) return;
    ensureContestPattern();
    ensureHatches();
    lowerLabels(state.points);
    const zoneCells = computeZones(state.points);
    const zones = svg("g", { class: "capture-zones" });
    const group = svg("g", { class: "capture-points" });
    for (const p of state.points) {
      if (!p.coordinates) continue;
      const at = window.ZhidaoCampus.project(p.coordinates[0], p.coordinates[1]);
      if (!at) continue;
      const owner = faction(p.owner);
      const mine = Boolean(owner && state.you && state.you.faction === owner.code);
      const contested = Boolean(question && question.code === p.code);
      const zone = drawZone(zoneCells.get(p.code), p, owner, mine, contested);
      if (zone) zones.append(zone);
      const classes = ["capture-point"];
      if (!p.confirmed) classes.push("is-draft");
      if (mine) classes.push("is-mine");
      if (p.shield_until) classes.push("is-shielded");
      if (p.double_until) classes.push("is-double");
      if (p.code === selected) classes.push("is-selected");
      if (contested) classes.push("is-contested");
      if (flashing.has(p.code)) classes.push("is-flash");
      const item = svg("g", {
        class: classes.join(" "),
        transform: `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`,
        tabindex: "0",
        role: "button",
        "aria-label": `${p.name_ru || "Точка"}: ${owner ? `${owner.ru}, защита ${p.hidden ? "скрыта" : p.level}` : p.confirmed ? "ничья" : "не подтверждена"}`,
      });
      item.dataset.point = p.code;
      item.style.setProperty("--faction", owner ? owner.color : NEUTRAL);
      const shape = svg("g", { class: "capture-shape" });
      shape.append(svg("circle", { class: "capture-hit", r: "30" }));
      if (flashing.has(p.code)) shape.append(svg("circle", { class: "capture-wave", r: "15" }));
      shape.append(svg("circle", { class: "capture-glow", r: "21" }));
      if (p.shield_until) shape.append(svg("path", { class: "capture-ring", d: HEX(19) }));
      shape.append(svg("path", { class: "capture-core", d: HEX(15) }));
      if (owner) shape.append(svg("path", { class: "capture-crest", d: CREST[owner.code] || CREST.azure }));
      else shape.append(svg("path", { class: "capture-crest is-empty", d: CREST.none }));
      if (p.owner) {
        const max = Math.max(1, Number(p.max_level) || 3);
        const row = svg("g", { class: "capture-pips", transform: `translate(${(-(max - 1) * 5).toFixed(1)} 21)` });
        for (let i = 0; i < max; i += 1) {
          row.append(svg("rect", { class: `capture-pip${!p.hidden && i < p.level ? " is-on" : ""}`, x: String(i * 10 - 3.5), y: "-2.5", width: "7", height: "4.5" }));
        }
        shape.append(row);
        if (p.hidden) {
          const q = svg("text", { class: "capture-level", y: "4.4", "text-anchor": "middle" });
          q.textContent = "?";
          shape.append(q);
        }
      }
      item.append(shape);
      group.append(item);
    }
    const before = ui.layer.querySelector(".campus-marks") || (ui.me && ui.me.parentNode === ui.layer ? ui.me : null);
    if (before) {
      ui.layer.insertBefore(zones, before);
      ui.layer.insertBefore(group, before);
    } else {
      ui.layer.append(zones);
      ui.layer.append(group);
    }
    resize();
  }

  // --- способности ---------------------------------------------------------------------------

  function abilityBlock(ability, target) {
    const spec = state.abilities[ability];
    const info = ABILITY[ability];
    const pointName = target ? (state.points.find((x) => x.code === target) || {}).name_ru || "" : "";
    const box = node("div", "dc");
    const head = node("div", "dc-h");
    const text = node("span", "dc-t");
    text.append(node("b", null, `${info.name}${pointName ? ` · ${pointName}` : ""}`), node("small", null, info.note));
    const effect = state.effects.find((e) => e.ability === ability && (e.target || null) === (target || null));
    const cost = node("span", "dc-cost", effect ? `${spec.minutes} мин` : `${spec.price}★`);
    if (!effect) cost.append(node("small", null, `${spec.minutes} мин`));
    head.append(node("span", "dc-hex", info.icon), text, cost);
    box.append(head);
    if (effect) {
      box.classList.add("is-on");
      const left = minutesLeft(effect.until);
      const track = node("span", "dc-track");
      const bar = node("i");
      bar.style.width = `${Math.max(4, Math.min(100, Math.round((left / spec.minutes) * 100)))}%`;
      track.append(bar);
      const timer = node("div", "dc-timer");
      timer.append(node("span", null, `ещё ${left} мин`), track);
      box.append(timer);
      return box;
    }
    const pool = state.pools.find((p) => p.ability === ability && (p.target || null) === (target || null));
    const collected = pool ? pool.collected : 0;
    const remaining = spec.price - collected;
    const segs = node("div", "dc-seg");
    segs.setAttribute("role", "img");
    segs.setAttribute("aria-label", `Собрано ${collected} из ${spec.price} звёзд`);
    for (let i = 0; i < spec.price; i += 1) segs.append(node("i", i < collected ? "is-full" : null));
    box.append(segs);
    const row = node("div", "dc-pool");
    const got = node("span");
    got.append(node("b", null, String(collected)), ` из ${spec.price}★ собрано`);
    row.append(got, node("span", null, `осталось ${remaining}★`));
    box.append(row);
    const open = state.enabled && state.window.open && !state.war.finished;
    const chips = node("div", "dc-chips");
    [...new Set([1, 5, remaining].filter((n) => n > 0 && n <= remaining))].forEach((amount) => {
      const chip = button(`dc-chip${amount === remaining ? " is-top" : ""}`, amount === remaining ? `Весь остаток ${amount}★` : `+${amount}★`,
        () => contribute(ability, target, amount));
      chip.disabled = busy || !open;
      chips.append(chip);
    });
    box.append(chips);
    const house = state.house;
    if (pool && pool.contributors && house) {
      box.append(node("p", "dc-who", `вложили ${pool.contributors} из ${house.members} в Доме`));
    } else if (!pool) {
      box.append(node("p", "dc-who", "вы будете первым"));
    }
    if (!open) box.append(node("p", "dc-who", "Копилку можно пополнять, пока идут бои"));
    return box;
  }

  async function contribute(ability, target, amount) {
    if (busy) return;
    const slot = `${ability}:${target || ""}:${amount}`;
    const key = poolKeys.get(slot) || newKey();
    poolKeys.set(slot, key);
    busy = true;
    rerender();
    try {
      const result = await api("/api/v4/capture/pool", { method: "POST", key, body: { ability, target: target || undefined, amount } });
      poolKeys.delete(slot);
      const text = result.activated
        ? `${ABILITY[ability].icon} ${ABILITY[ability].name} включён!`
        : `Вклад принят: ${result.paid}★ · в копилке ${result.collected} из ${result.price}★`;
      window.showToast?.(text);
      if (result.activated && window.ZhidaoSounds) window.ZhidaoSounds.play("rare");
      if (target) noteText = text;
      else hudNote = text;
      await refresh();
    } catch (error) {
      if (error.status) poolKeys.delete(slot);
      const text = error.status || !poolKeys.has(slot) ? error.message : "Нет связи. Нажмите ещё раз — звёзды не спишутся дважды.";
      if (target) noteText = text;
      else hudNote = text;
    } finally {
      busy = false;
      rerender();
    }
  }

  // --- табло -----------------------------------------------------------------------------

  function staffButton(kind, label, confirmLabel, action) {
    const b = button("btn btn-secondary", armed === kind ? confirmLabel : label, () => {
      if (armed !== kind) {
        armed = kind;
        drawHud();
        return;
      }
      armed = null;
      action();
    });
    b.disabled = busy;
    return b;
  }

  // Итоги войны: победитель, подиум, личный вклад и награда.
  function warResults(ranked, mine) {
    const last = state.wars.find((w) => w.number === state.war.number) || state.wars[state.wars.length - 1];
    const winners = last ? last.winners.map((code) => faction(code)).filter(Boolean) : [];
    const box = node("section", "wr");
    const win = node("div", "wr-win");
    win.append(node("span", "wr-cup", "🏆"), node("b", "wr-h", `Война №${state.war.number} окончена`));
    const names = node("div", "wr-names");
    if (winners.length) {
      winners.forEach((w, i) => {
        if (i) names.append(node("span", "wr-and", "и"));
        names.append(flag(w), node("span", null, w.ru));
      });
    } else names.append(node("span", null, "Победителя нет"));
    win.append(names);
    if (winners.length) win.append(node("small", null, `победили · ${winners[0].score} очков`));
    box.append(win);

    const podium = node("div", "wr-podium");
    const order = ranked.length === 3 ? [1, 0, 2] : ranked.map((_, i) => i);
    order.forEach((index) => {
      const f = ranked[index];
      const col = node("div", `wr-col${index === 0 ? " is-first" : ""}${mine && mine.code === f.code ? " is-mine" : ""}`);
      col.style.setProperty("--faction", f.color);
      col.append(node("span", "wr-place", String(index + 1)), flag(f), node("b", null, f.ru),
        node("span", "wr-pt", String(f.score)), node("small", null, `${f.points} ${f.points === 1 ? "точка" : f.points >= 2 && f.points <= 4 ? "точки" : "точек"}`));
      podium.append(col);
    });
    box.append(podium);

    if (state.mine && mine) {
      const stats = node("div", "wr-stats");
      const stat = (value, label) => {
        const c = node("div");
        c.append(node("b", null, value), node("small", null, label));
        stats.append(c);
      };
      stat(String(state.mine.takes), "точек взято");
      stat(String(state.mine.duels_won), "дуэлей выиграно");
      stat(`${state.mine.pool_stars}★`, "в решения Дома");
      box.append(node("span", "capture-label", "Ваш вклад в войну"), stats);
      if (last && last.winners.includes(mine.code)) {
        const rew = node("div", "wr-reward");
        const text = node("div");
        text.append(node("b", null, "Рамка «Кубок Дома»"), node("small", null, "выдана всем участникам победившего Дома — она уже в «Коллекции»"));
        rew.append(node("span", "wr-frame", "🏆"), text);
        box.append(rew);
      }
    }
    const cups = state.wars.filter((w) => w.number !== state.war.number);
    if (cups.length) {
      const row = node("p", "wr-cups", cups.map((w) => `🏆 №${w.number}: ${w.winners.map((c) => faction(c)?.ru || c).join(", ") || "ничья"}`).join(" · "));
      box.append(row);
    }
    return box;
  }

  const shanghaiDay = (date) => date.toLocaleDateString("ru-RU", { timeZone: "Asia/Shanghai" });

  // Окно боёв вожатый задаёт сам: расписание занятий узнаётся на месте.
  function windowForm() {
    const [start, end] = state.windows[0] || ["13:00", "18:00"];
    const form = node("form", "capture-window");
    const field = (label, value) => {
      const wrap = node("label");
      const input = document.createElement("input");
      input.type = "time";
      input.required = true;
      input.value = value;
      wrap.append(node("span", null, label), input);
      return [wrap, input];
    };
    const [fromWrap, from] = field("Бои с", windowDraft ? windowDraft[0] : start);
    const [toWrap, to] = field("до", windowDraft ? windowDraft[1] : end);
    const keep = () => { windowDraft = [from.value, to.value]; };
    from.addEventListener("input", keep);
    to.addEventListener("input", keep);
    const save = node("button", "btn btn-secondary", "Сохранить время");
    save.type = "submit";
    save.disabled = busy;
    form.append(fromWrap, toWrap, save);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const body = { start: from.value, end: to.value };
      document.activeElement?.blur();
      staffAction("/api/v4/capture/window", `Окно боёв: ${body.start}–${body.end} по китайскому времени`, body);
    });
    return form;
  }

  // Одна строка «что делать сейчас» над картой.
  function hintText() {
    const unconfirmed = state.points.filter((p) => !p.confirmed).length;
    if (state.war.finished) return "Война окончена. Итоги — в разделе «Счёт».";
    if (state.can_manage && unconfirmed) return `Не подтверждено точек: ${unconfirmed}. Встаньте у объекта, нажмите на его серый значок и подтвердите.`;
    if (!state.enabled) return state.can_manage ? "Захват выключен. Включить — в разделе «Вожатому»." : "Захват пока выключен. Его включит вожатый.";
    if (!state.window.open) {
      if (!state.window.opens_at) return "Бои на сегодня закончены.";
      const [start] = state.windows[0] || [];
      const tomorrow = shanghaiDay(new Date(state.window.opens_at)) !== shanghaiDay(new Date());
      return tomorrow ? `Бои на сегодня закончены. Завтра с ${start}.` : `Бои начнутся в ${clock(state.window.opens_at)}. Пока можно копить ★.`;
    }
    if (!state.points.some((p) => p.confirmed)) return "Точки ещё не открыты. Вожатый подтверждает их на месте.";
    return "Подойдите к точке и нажмите на неё.";
  }

  function drawNow(mine) {
    const box = $("captureNow");
    const who = node("div", "capture-now-who");
    const chips = node("span", "hq-chips");
    if (mine) chips.append(hqChip("Точки", `${mine.points}/${state.points.length}`));
    chips.append(hqChip("Окно", windowShort()));
    who.append(flag(mine), node("b", null, mine ? mine.ru : "Штаб"), chips);
    box.classList.toggle("is-open", Boolean(state.enabled && state.window.open && !state.war.finished));
    box.replaceChildren(who, node("p", "capture-now-hint", hintText()));
    box.hidden = false;
  }

  function drawTabs(tabs) {
    const bar = $("captureTabs");
    bar.replaceChildren(...tabs.map(([key, label]) => {
      const b = button(`btn btn-secondary capture-tab${tab === key ? " is-on" : ""}`, label, () => setTab(tab === key ? null : key));
      b.dataset.tab = key;
      b.setAttribute("aria-pressed", String(tab === key));
      return b;
    }));
  }

  function setTab(next) {
    tab = next;
    drawHud();
  }

  // Счёт: мои цифры, таблица Домов, донесения и кубки.
  function scoreParts(mine) {
    const parts = [];
    if (mine) {
      const res = node("div", "hq-res");
      const cell = (icon, value, label) => {
        const c = node("div");
        c.append(node("span", "hq-ic", icon), node("b", null, String(value)), node("small", null, label));
        res.append(c);
      };
      cell("★", state.stars == null ? "—" : state.stars, "звёзды");
      cell("▣", `${mine.points}/${state.points.length}`, "точки");
      cell("⚑", mine.score, "очки войны");
      cell("▲", `+${mine.today}`, "сегодня");
      parts.push(res);
    }
    parts.push(provChain());

    // Сводка фронта, как таблица держав: очки, точки, очки за сегодня, доля от лидера.
    const ranked = [...state.factions].sort((a, b) => b.score - a.score);
    const top = Math.max(1, ranked[0] ? ranked[0].score : 1);
    const board = node("div", "capture-board hq-tbl");
    ranked.forEach((f, index) => {
      const row = node("div", `hq-r${mine && mine.code === f.code ? " is-mine" : ""}`);
      row.style.setProperty("--faction", f.color);
      const mid = node("div", "hq-r-mid");
      const meter = node("span", "hq-meter");
      const fill = node("i");
      fill.style.width = `${Math.round((f.score / top) * 100)}%`;
      meter.append(fill);
      mid.append(node("b", null, f.ru), node("small", null, `точек: ${f.points} · сегодня +${f.today}`), meter);
      row.append(flag(f), mid, node("span", "hq-pt", String(f.score)), node("span", "hq-rank", `#${index + 1}`));
      board.append(row);
    });
    if (state.war.finished) {
      parts.push(warResults(ranked, mine), node("p", "capture-meta hq-next", state.can_manage ? "Новую войну начинает вожатый — в разделе «Вожатому»" : "Новую войну объявит вожатый"));
    } else {
      const reward = state.daily_reward;
      parts.push(board, node("p", "capture-meta", `Лидер дня: +${reward.stars}★ и +${reward.rep} REP каждому, кто сегодня участвовал`));
    }
    if (feed.length) {
      const list = node("ul", "capture-feed");
      list.setAttribute("aria-label", "Только что на карте");
      feed.forEach((item) => {
        const li = node("li", null, item.text);
        li.style.setProperty("--faction", item.color);
        list.append(li);
      });
      parts.push(node("span", "capture-label hq-front", "Донесения штаба"), list);
    }
    const cups = state.wars.filter((w) => !state.war.finished || w.number !== state.war.number);
    if (cups.length && !state.war.finished) {
      parts.push(node("p", "capture-meta", cups.map((w) => `🏆 №${w.number}: ${w.winners.map((c) => faction(c)?.ru || c).join(", ") || "ничья"}`).join(" · ")));
    }
    return parts;
  }

  // Копилка Дома: способности складчиной.
  function poolParts(mine) {
    const board = node("div", "hq-decisions");
    const bar = node("div", "dc-bar");
    bar.append(node("span", "dc-title", "Решения Дома"), flag(mine));
    board.append(bar);
    const wal = node("div", "dc-wal");
    const cellOf = (label, value) => {
      const c = node("div");
      c.append(node("small", null, label), node("b", null, `★ ${value}`));
      return c;
    };
    wal.append(cellOf("у вас", state.stars == null ? "—" : state.stars), cellOf("Дом вложил сегодня", state.house ? state.house.stars_today : 0));
    board.append(wal);
    state.effects.filter((e) => !(e.ability === "fog" && !e.target)).forEach((e) => board.append(abilityBlock(e.ability, e.target)));
    state.pools.filter((pl) => !state.effects.some((e) => e.ability === pl.ability && (e.target || null) === (pl.target || null)) && !(pl.ability === "fog" && !pl.target))
      .forEach((pl) => board.append(abilityBlock(pl.ability, pl.target)));
    board.append(abilityBlock("fog", null));
    return [board];
  }

  function staffParts() {
    const actions = node("div", "capture-actions");
    if (state.war.finished) {
      actions.append(staffButton("new", "Начать новую войну", "Точно начать заново?", () => staffAction("/api/v4/capture/new-war", "Новая война: карта ничья. Включите захват, когда будете готовы")));
    } else {
      actions.append(staffButton("switch", state.enabled ? "Выключить захват" : "Включить захват",
        state.enabled ? "Точно выключить?" : "Точно включить?",
        () => staffAction("/api/v4/capture/switch", state.enabled ? "Захват выключен, очки замерли" : "Захват включён", { enabled: !state.enabled })));
      actions.append(staffButton("finish", "Подвести итоги", "Точно завершить войну?", () => staffAction("/api/v4/capture/finish", "Итоги подведены — победитель получил кубок")));
    }
    const unconfirmed = state.points.filter((p) => !p.confirmed).length;
    return [actions, windowForm(), node("p", "capture-meta", "Время китайское. Набранные очки при смене не пересчитываются."),
      node("p", "capture-meta", unconfirmed ? `Не подтверждено точек: ${unconfirmed}` : "Все точки подтверждены")];
  }

  function drawHud() {
    const hud = $("captureHud");
    const wrap = $("mapGame");
    const screen = document.querySelector('[data-screen="campus-map"]');
    if (!state || !state.season_id || (!state.you && !state.can_manage)) {
      hud.hidden = true;
      $("captureNow").hidden = true;
      if (wrap) wrap.hidden = true;
      return;
    }
    const mine = state.you && faction(state.you.faction);
    if (state.can_manage && !staffShown && (!state.enabled || state.points.some((p) => !p.confirmed))) {
      staffShown = true;
      if (!tab) tab = "staff";
    }
    const tabs = [["score", "🏆 Счёт"]];
    if (state.you) tabs.push(["duels", "⚔ Дуэли"]);
    if (mine && !state.war.finished) tabs.push(["pool", "★ Копилка"]);
    if (state.can_manage) tabs.push(["staff", "Вожатому"]);
    if (tab && !tabs.some(([key]) => key === tab)) tab = null;

    drawNow(mine);
    drawTabs(tabs);
    // Пока вожатый вводит время, панель не перерисовываем: иначе закроется выбор часов.
    if (tab === "staff" && !wrap.hidden && !hud.hidden && document.activeElement?.tagName === "INPUT" && hud.contains(document.activeElement)) return;
    if (screen) screen.dataset.captureTab = tab || "";
    const parts = tab === "score" ? scoreParts(mine) : tab === "pool" ? poolParts(mine) : tab === "staff" ? staffParts() : [];
    if (hudNote) parts.push(node("p", "case-message capture-hud-note", hudNote));
    hud.replaceChildren(...parts);
    hud.hidden = !parts.length;
    wrap.hidden = false;
  }

  async function staffAction(path, success, body) {
    if (busy) return;
    busy = true;
    drawHud();
    try {
      await api(path, { method: "POST", body });
      windowDraft = null;
      hudNote = success;
      window.showToast?.(success);
      await refresh();
    } catch (error) {
      hudNote = error.message;
    } finally {
      busy = false;
      drawHud();
    }
  }

  // --- карточка точки ---------------------------------------------------------------------

  function drawQuestion() {
    const box = node("div", "capture-question");
    const label = node("span", "capture-label", `${ACTIONS[question.action] || "Ход"} · `);
    label.append(countdown(question.deadline));
    const drain = node("span", "capture-drain");
    drain.setAttribute("aria-hidden", "true");
    drain.style.setProperty("--dur", `${Math.max(1, Math.round((question.deadline - Date.now()) / 1000))}s`);
    box.append(label, drain, node("b", "capture-hanzi", question.zh), node("p", "capture-pinyin", question.pinyin),
      node("p", "capture-meta", "Что это значит?"));
    const options = node("div", "capture-options");
    question.options.forEach((text, index) => {
      const b = button("btn btn-secondary", text, () => sendAnswer(index));
      b.disabled = busy;
      options.append(b);
    });
    box.append(options);
    return box;
  }

  function showCard(code) {
    const card = $("capturePointCard");
    const p = state && state.points.find((x) => x.code === code);
    if (!p) {
      card.hidden = true;
      selected = null;
      return;
    }
    const fresh = selected !== code;
    if (fresh) noteText = "";
    selected = code;
    // Новая точка: карта к верхнему краю, чтобы лист снизу её не закрывал.
    if (fresh) document.querySelector(".campus-map")?.scrollIntoView({ block: "start", behavior: "auto" });
    // Каждый вызов идёт сразу после того, как question мог смениться (начали
    // бой, ответили, истекло время) -- перерисовываем зоны, чтобы штриховка
    // боя на карте не отставала от карточки точки.
    draw();
    ui?.layer?.querySelectorAll(".capture-point").forEach((g) => g.classList.toggle("is-selected", g.dataset.point === code));
    const owner = faction(p.owner);
    const mine = Boolean(owner && state.you && state.you.faction === owner.code);
    card.style.setProperty("--faction", owner ? owner.color : NEUTRAL);
    const close = button("capture-sheet-close", "×", () => {
      selected = null;
      question = null;
      card.hidden = true;
      document.querySelector('[data-screen="campus-map"]')?.classList.remove("has-capture-sheet");
      draw();
    });
    close.setAttribute("aria-label", "Закрыть карточку точки");
    // Шапка провинции: герб владельца, название, кто держит.
    const head = node("div", "capture-sheet-head hq-province");
    const names = node("div", "hq-province-names");
    const titleLine = node("b", "capture-title", p.name_ru || "Точка кампуса");
    if (p.name_zh) titleLine.append(" ", node("span", "capture-zh", p.name_zh));
    names.append(titleLine, node("span", "capture-owner", !p.confirmed ? "не подтверждена" : owner ? `Владеют ${owner.ru} · ${owner.zh}` : "Свободная точка — поднимите флаг первыми"));
    head.append(flag(owner, " is-big"), names);
    const parts = [close, head];
    if (p.confirmed) {
      const mods = node("div", "hq-mods");
      const mod = (icon, text) => {
        const m = node("span", "hq-mod");
        m.append(node("span", null, icon), text);
        mods.append(m);
      };
      if (p.shield_until) mod(ABILITY.shield.icon, `Щит ${minutesLeft(p.shield_until)} мин`);
      if (p.double_until) mod(ABILITY.double.icon, `Очки ×2 · ${minutesLeft(p.double_until)} мин`);
      if (p.scouted) mod(ABILITY.scout.icon, "Разведка");
      if (mods.childElementCount) parts.push(mods);
      if (state.you && !question) {
        const where = distanceText(p);
        parts.push(node("p", `capture-distance${where.near ? " is-near" : ""}`, where.text));
      }
      // Статы провинции строками, как подсказка провинции в стратегиях.
      const stats = node("dl", "hq-stats");
      const stat = (label, value, cls = "") => {
        const row = node("div", `hq-stat${cls}`);
        row.append(node("dt", null, label));
        if (value instanceof Node) {
          const dd = node("dd");
          dd.append(value);
          row.append(dd);
        } else row.append(node("dd", null, value));
        stats.append(row);
      };
      if (owner) {
        if (p.hidden) stat("Защита", "скрыта туманом");
        else {
          const bar = node("span", "hq-def");
          bar.setAttribute("role", "img");
          bar.setAttribute("aria-label", `Защита ${p.level} из ${p.max_level}`);
          for (let i = 0; i < p.max_level; i += 1) bar.append(node("i", i < p.level ? "is-on" : null));
          stat("Защита", bar);
        }
      }
      if (p.scouted) stat("Разведка: ходов сегодня", String(p.scouted.moves_today));
      if (stats.childElementCount) parts.push(stats);
      const near = nearbyPoints(p, 3);
      if (near.length) {
        const row = node("div", "hq-near");
        row.append(node("small", null, "Рядом:"));
        near.forEach((x) => {
          const chip = node("span", "hq-near-chip");
          chip.append(flag(faction(x.owner), " is-mini"), x.name_ru || "");
          row.append(chip);
        });
        parts.push(row);
      }
    }

    if (question && question.code === code) {
      parts.push(drawQuestion());
    } else {
      const actions = node("div", "capture-actions");
      if (p.confirmed && state.you) {
        const wait = cooldownLeft(code);
        let reason = null;
        if (state.war.finished) reason = "Война окончена — ждём новую";
        else if (!state.enabled) reason = "Захват выключен вожатым";
        else if (!state.window.open) reason = state.window.opens_at ? `Следующее окно боёв — в ${clock(state.window.opens_at)}` : "Окно боёв закрыто";
        else if (!p.action) reason = "Точка вашего Дома укреплена до предела";
        else if (p.action === "attack" && p.shield_until) reason = "Точка под щитом";
        else if (wait) {
          reason = node("p", "capture-meta", "Точка ждёт вас через ");
          reason.append(countdown(cooldownUntil.get(code)));
        }
        const go = button("btn btn-primary", ACTIONS[p.action] || "Ход недоступен", () => startChallenge(p));
        go.disabled = busy || Boolean(reason);
        actions.append(go);
        if (!state.war.finished && state.enabled && state.window.open) {
          actions.append(button("btn btn-secondary", "⚔ Дуэль за точку",
            () => window.dispatchEvent(new CustomEvent("zhidao:duel-offer", { detail: p.code }))));
        }
        if (reason instanceof Node) parts.push(reason);
        else if (reason || p.beacon || !state.you) parts.push(node("p", "capture-meta", reason || (p.beacon
          ? `Отсканируйте метку на табличке у точки (до ${state.radius_m} м) и ответьте на вопрос`
          : `Встаньте у точки (до ${state.radius_m} м) и ответьте на вопрос`)));
      }
      if (state.can_manage) {
        actions.append(button("btn btn-secondary", p.confirmed ? "Уточнить точку здесь" : "Подтвердить точку здесь", () => confirmPoint(p)));
      }
      if (actions.childElementCount) parts.push(actions);
      if (p.confirmed && state.you && !state.war.finished) {
        const abilities = node("div", "capture-abilities");
        if (mine) abilities.append(abilityBlock("shield", code), abilityBlock("double", code));
        else if (p.owner) abilities.append(abilityBlock("scout", code));
        if (abilities.childElementCount) {
          const fold = node("details", "capture-fold");
          fold.append(node("summary", null, "Решения Дома · складчина"), abilities);
          parts.push(fold);
        }
      }
    }
    parts.push(node("p", "case-message capture-note", noteText));
    card.replaceChildren(...parts);
    card.classList.toggle("is-question", Boolean(question && question.code === code));
    card.hidden = false;
    document.querySelector('[data-screen="campus-map"]')?.classList.add("has-capture-sheet");
    refreshFix().then(() => {
      const line = card.querySelector(".capture-distance");
      if (!line || selected !== code) return;
      const where = distanceText(p);
      line.textContent = where.text;
      line.classList.toggle("is-near", where.near);
    });
  }

  function rerender() {
    drawHud();
    if (selected) showCard(selected);
  }

  function setNote(text) {
    noteText = text || "";
    const note = $("capturePointCard").querySelector(".capture-note");
    if (note) note.textContent = noteText;
  }

  async function startChallenge(p) {
    if (busy) return;
    busy = true;
    showCard(p.code);
    setNote("Ищем вас…");
    try {
      const coords = await position();
      const place = { lat: coords.latitude, lon: coords.longitude, accuracy_m: coords.accuracy };
      // На точке висит метка — ход только со сканом таблички (beacon.js).
      const send = (extra) => api(`/api/v4/capture/points/${p.code}/challenge`, { method: "POST", body: { ...place, ...extra } });
      const result = window.ZhidaoBeacon
        ? await window.ZhidaoBeacon.withScan(send, { known: Boolean(p.beacon), pointName: p.name_ru })
        : await send({});
      question = { code: p.code, action: result.action, ...result.question, deadline: Date.now() + result.seconds * 1000 };
      noteText = "";
      window.ZhidaoCampus?.reload();   // ход у точки открывает туман
    } catch (error) {
      if (!error.cancelled) noteText = error.message;
      if (error.status === 429 || error.status === 409) refresh();
    } finally {
      busy = false;
      drawHud();   // кнопки под картой рисовались, пока шёл запрос, — вернуть им жизнь
      showCard(p.code);
    }
  }

  async function sendAnswer(choice) {
    if (busy || !question) return;
    busy = true;
    const code = question.code;
    try {
      const result = await api(`/api/v4/capture/points/${code}/answer`, { method: "POST", body: { choice } });
      question = null;
      cooldownUntil.set(code, Date.now() + (result.point.cooldown_seconds || 0) * 1000);
      if (result.correct) {
        noteText = RESULTS[result.action] || "Ход засчитан";
        window.showToast?.(noteText);
        if (window.ZhidaoSounds && result.action !== "shielded") window.ZhidaoSounds.play("rare");
      } else {
        noteText = "Неверно. Точка подождёт вас пару минут";
      }
      await refresh();
    } catch (error) {
      question = null;
      noteText = error.message;
    } finally {
      busy = false;
      drawHud();
      showCard(code);
    }
  }

  async function confirmPoint(p) {
    if (busy) return;
    busy = true;
    setNote("Ищем вас… для подтверждения нужна точность до 30 м");
    try {
      const coords = await position();
      const result = await api(`/api/v4/capture/points/${p.code}/confirm`, {
        method: "POST", body: { lat: coords.latitude, lon: coords.longitude, accuracy_m: coords.accuracy },
      });
      noteText = `Точка подтверждена · ${result.offset_m} м от объекта на карте`;
      await refresh();
    } catch (error) {
      noteText = error.message;
    } finally {
      busy = false;
      drawHud();
      showCard(p.code);
    }
  }

  // --- данные и часы ---------------------------------------------------------------------------

  // Донесение на экране: самое важное из пришедших (ваша потеря, ваш захват), остальные
  // остаются в ленте штаба. Тап ведёт к точке; само уходит через 6 секунд.
  function showDispatches() {
    if (!dispatches.length) return;
    const list = dispatches.splice(0).sort((a, b) => b.weight - a.weight);
    if (!onMap()) return;
    const top = list[0];
    let box = document.getElementById("captureDispatch");
    if (!box) {
      box = node("button", "capture-dispatch");
      box.id = "captureDispatch";
      box.type = "button";
      box.setAttribute("role", "status");
      box.hidden = true;
      box.addEventListener("click", () => {
        box.hidden = true;
        if (box.dataset.point) showCard(box.dataset.point);
      });
      document.body.append(box);
    }
    box.dataset.point = top.code;
    box.className = `capture-dispatch is-${top.tone}`;
    box.style.setProperty("--faction", top.faction ? top.faction.color : NEUTRAL);
    const more = list.length > 1 ? ` · ещё ${list.length - 1}` : "";
    const time = new Date().toTimeString().slice(0, 5);
    const body = node("span", "capture-dispatch-body");
    body.append(node("small", null, `Донесение · ${time}${more}`), node("b", null, top.text), node("span", null, top.note));
    box.replaceChildren(flag(top.faction, " is-big"), body);
    box.hidden = false;
    // перезапуск входной анимации, если донесение уже висело
    box.classList.remove("is-in");
    void box.offsetWidth;
    box.classList.add("is-in");
    clearTimeout(dispatchTimer);
    dispatchTimer = setTimeout(() => { box.hidden = true; }, 6000);
  }

  // Что изменилось на карте с прошлого снимка. Без имён людей: сервер их и не хранит.
  function noteChanges(before, after) {
    if (!before || !after || !after.points || before.war.number !== after.war.number) return;
    const old = new Map(before.points.map((p) => [p.code, p]));
    const fresh = [];
    for (const p of after.points) {
      const was = old.get(p.code);
      if (!was || p.hidden || was.hidden) continue;
      if (was.owner === p.owner && was.level === p.level) continue;
      const now = faction(p.owner), prev = after.factions.find((f) => f.code === was.owner);
      const name = p.name_ru || "точка";
      const me = after.you && after.you.faction;
      let text, kind;
      if (!p.owner) { text = `${prev ? prev.ru : "Соперники"} потеряли «${name}»`; kind = "lost"; }
      else if (!was.owner) { text = `${now.ru} захватили «${name}»`; kind = "capture"; }
      else if (was.owner !== p.owner) { text = `${now.ru} перехватили «${name}»`; kind = "flip"; }
      else if (p.level > was.level) { text = `${now.ru} укрепили «${name}» до ${p.level}`; kind = "reinforce"; }
      else { text = `У «${name}» защита ${p.level}: ${now.ru} под ударом`; kind = "attack"; }
      const item = { text, color: now ? now.color : NEUTRAL, at: Date.now() };
      fresh.push(item);
      flashing.add(p.code);
      // Донесение на экран — только о том, что меняет карту (не об укреплении чужой точки).
      if (kind === "capture" || kind === "flip" || kind === "lost" || (kind === "attack" && now && now.code === me)) {
        const lostByMe = Boolean(me && was.owner === me && p.owner !== me);
        const gainedByMe = Boolean(me && p.owner === me && was.owner !== me);
        dispatches.push({
          code: p.code, name, kind, text, faction: now || prev || null,
          tone: lostByMe ? "bad" : gainedByMe ? "good" : kind === "attack" ? "bad" : "flat",
          note: lostByMe ? "Вы потеряли точку — отбейте её!" : gainedByMe ? "Точка теперь ваша" : kind === "attack" ? "Защиту вашей точки пробили" : "Карта меняется",
          weight: lostByMe ? 3 : gainedByMe ? 2 : kind === "attack" ? 2 : 1,
        });
      }
    }
    if (!fresh.length) return;
    feed = [...fresh, ...feed].slice(0, 5);
    showDispatches();
    setTimeout(() => { flashing.clear(); document.querySelectorAll(".capture-zone.is-flash, .capture-point.is-flash").forEach((el) => el.classList.remove("is-flash")); }, 2800);
  }

  async function refresh() {
    const version = ++refreshVersion;
    if (!signedIn()) {
      state = null;
    } else {
      try {
        const response = await api("/api/v4/capture");
        if (version !== refreshVersion) return;
        noteChanges(state, response);
        state = response;
      } catch (_) {
        // Не продлеваем cooldown из прежнего снимка при каждой ошибке связи.
        return;
      }
    }
    (state && state.points ? state.points : []).forEach((p) => {
      if (p.cooldown_seconds) cooldownUntil.set(p.code, Date.now() + p.cooldown_seconds * 1000);
    });
    draw();
    drawHud();
    if (selected) showCard(selected);
    // Панели дуэлей (capture-duel.js) нужны фракции, окно и точки.
    window.dispatchEvent(new CustomEvent("zhidao:capture-state", { detail: state }));
  }

  function tick() {
    if (question && Date.now() >= question.deadline) {
      question = null;
      noteText = "Время на ответ вышло";
      if (selected) showCard(selected);
      return;
    }
    let expired = false;
    document.querySelectorAll("#capturePointCard .capture-countdown").forEach((span) => {
      const left = Math.ceil((Number(span.dataset.until) - Date.now()) / 1000);
      span.textContent = `${Math.max(0, left)}${span.dataset.suffix}`;
      if (left <= 0) expired = true;
    });
    if (expired && !question && !busy && selected) showCard(selected);
  }

  function start() {
    if (document.hidden) return;
    tick();
    refresh();
    if (!poll) poll = setInterval(() => { if (!busy && !question) refresh(); }, REFRESH_MS);
    if (!ticker) ticker = setInterval(tick, 1000);
  }

  function stop() {
    clearInterval(poll);
    clearInterval(ticker);
    poll = null;
    ticker = null;
  }

  // --- подключение -------------------------------------------------------------------------------

  window.addEventListener("zhidao:campus-drawn", (event) => {
    ui = event.detail;
    draw();
  });
  window.addEventListener("zhidao:campus-view", (event) => {
    if (event.detail === scale) return;
    scale = event.detail;
    resize();
  });
  window.addEventListener("zhidao:capture-point", (event) => showCard(event.detail));
  window.addEventListener("zhidao:capture-refresh", () => refresh());
  // Дуэль за точку: лист точки не должен закрывать код вызова под картой.
  window.addEventListener("zhidao:duel-offer", () => {
    selected = null;
    question = null;
    $("capturePointCard").hidden = true;
    document.querySelector('[data-screen="campus-map"]')?.classList.remove("has-capture-sheet");
    setTab("duels");
    draw();
  });
  window.addEventListener("zhidao:duel-state", (event) => {
    const active = Boolean(event.detail);
    if (active && !duelBusy) setTab("duels");
    duelBusy = active;
  });
  window.addEventListener("zhidao:auth", (event) => {
    refreshVersion++;
    session = event.detail;
    state = null;
    selected = null;
    question = null;
    armed = null;
    hudNote = "";
    tab = null;
    windowDraft = null;
    staffShown = false;
    duelBusy = false;
    cooldownUntil.clear();
    poolKeys.clear();
    $("capturePointCard").hidden = true;
    document.querySelector('[data-screen="campus-map"]')?.classList.remove("has-capture-sheet");
    if (onMap()) start();
    else drawHud();
  });
  window.addEventListener("zhidao:screen", (event) => {
    if (event.detail === "campus-map") start();
    else stop();
  });
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else if (onMap()) start();
  });
  window.addEventListener("online", () => {
    if (!document.hidden && onMap() && !busy && !question) refresh();
  });
  // Вожатый установил или перевыпустил метку (beacon-admin.js) — точки поменялись.
  window.addEventListener("zhidao:beacons-changed", () => refresh());
}());
