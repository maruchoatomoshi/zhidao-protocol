"use strict";

/* Дуэли Захвата кампуса (V4_GAMES.md §4.12, этап 2).

   Двое из разных фракций рядом: один жмёт «Вызвать» и показывает код, второй
   вводит его. Вид дуэли выбирает сервер: китайский поединок, реакция или
   攻守巧. Победа даёт фракции очки, а дуэль у точки — ход на этой точке.

   Всё решает сервер (zhidao_v4/duels.py): вопросы, время, чей раунд, итог.
   Правильные ответы и ход соперника в текущем раунде сюда не приходят.
   Панель живёт на экране карты рядом с табло Захвата (capture.js); оттуда же
   приходят фракции, окно и просьба «дуэль за эту точку». */

(function () {
  const $ = (id) => document.getElementById(id);
  const POLL_MS = 1500;
  const KINDS = { quiz: "Китайский поединок", reaction: "Реакция", tactics: "攻 · 守 · 巧" };
  const HELP = {
    quiz: "Пять слов. Больше верных ответов — победа; при равенстве выигрывает тот, кто быстрее",
    reaction: "Найдите иероглиф по переводу. Чем быстрее верный ответ, тем больше очков",
    tactics: "Каждый раунд — тайный ход: 攻 бьёт 巧, 巧 бьёт 守, 守 бьёт 攻. Побеждает тот, кто выиграет два раунда",
  };
  const MOVES = [["attack", "攻", "Атака"], ["defend", "守", "Защита"], ["trick", "巧", "Хитрость"]];
  const MOVE_TEXT = Object.fromEntries(MOVES.map(([code, zh, ru]) => [code, `${zh} ${ru}`]));
  const POINT_TEXT = { capture: "точка захвачена", reinforce: "точка укреплена", attack: "защита точки пробита", flip: "точка перехвачена" };

  let session = window.ZhidaoSession || null;
  let cap = null;
  let data = null;
  let busy = false;
  let poll = null;
  let ticker = null;
  let code = "";
  let note = "";
  let leaveArmed = false;
  let offerDeadline = 0;
  let wasActive = false;
  const dismissed = new Set();

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }

  function button(className, text, onClick) {
    const b = node("button", className, text);
    b.type = "button";
    b.disabled = busy;
    b.addEventListener("click", onClick);
    return b;
  }

  const signedIn = () => Boolean(session && session.mode === "authenticated");
  const onMap = () => document.documentElement.dataset.currentScreen === "campus-map";
  const faction = (c) => (cap && cap.factions.find((f) => f.code === c)) || null;
  const timeOf = (iso) => Date.parse(String(iso).replace(/\.(\d{3})\d*Z$/, ".$1Z"));

  function chip(factionCode, text) {
    const f = faction(factionCode);
    const span = node("b", "capture-you", text);
    span.style.setProperty("--faction", f ? f.color : "#8a9aa6");
    return span;
  }

  function flag(code) {
    const f = node("span", "hq-flag is-mini");
    f.dataset.crest = code || "none";
    const color = faction(code);
    if (color) f.style.setProperty("--faction", color.color);
    return f;
  }

  function side(duel, who) {
    const info = duel[who];
    const f = faction(info.faction);
    const box = node("div", `duel-side is-${who}`);
    if (f) box.style.setProperty("--faction", f.color);
    box.append(flag(info.faction), node("b", "duel-name", who === "you" ? "Вы" : info.name || "Соперник"),
      node("small", "duel-house", f ? f.ru : ""));
    return box;
  }

  function track(label, done, total, who) {
    const row = node("div", `duel-track is-${who}`);
    row.setAttribute("role", "img");
    row.setAttribute("aria-label", `${label}: ${done} из ${total}`);
    for (let i = 0; i < total; i += 1) row.append(node("i", i < done ? "is-on" : null));
    return row;
  }

  function versus(duel, you, rival, total, caption) {
    const box = node("div", "duel-vs");
    const mid = node("div", "duel-mid");
    mid.append(node("b", null, "VS"));
    if (duel.point) mid.append(node("small", null, duel.point.name_ru || duel.point.code));
    box.append(side(duel, "you"), mid, side(duel, "rival"));
    const tracks = node("div", "duel-tracks");
    const mine = track("Вы", you, total, "you");
    const theirs = track("Соперник", rival, total, "rival");
    [[mine, duel.you], [theirs, duel.rival]].forEach(([row, info]) => {
      const f = faction(info.faction);
      if (f) row.style.setProperty("--faction", f.color);
    });
    tracks.append(mine, node("span", "duel-caption", caption), theirs);
    return [box, tracks];
  }

  function countdown(deadlineMs) {
    const span = node("span", "capture-duel-left");
    span.dataset.deadline = String(deadlineMs);
    span.textContent = `${Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000))} с`;
    return span;
  }

  async function api(path, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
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

  // --- экраны панели -----------------------------------------------------------------------

  function drawIdle() {
    const parts = [node("span", "capture-label", "⚔ Дуэли · 对决")];
    let reason = "";
    if (!cap.enabled) reason = "Захват выключен вожатым — дуэли тоже";
    else if (!cap.window.open) reason = "Дуэли идут в дневные окна Захвата";
    else if (data && data.duels_left === 0) reason = "Дуэли на сегодня закончились";
    const bonus = data && data.bonus ? data.bonus : 3;
    parts.push(node("p", "capture-meta",
      `Вызовите бойца другого Дома: победа даёт вашему Дому ${bonus} очка. А дуэль за точку решает, чей флаг над ней`));
    if (data && data.duels_left != null) parts.push(node("p", "capture-meta", `Сегодня осталось дуэлей: ${data.duels_left}`));
    if (reason) {
      parts.push(node("p", "capture-meta", reason));
      return parts;
    }
    const actions = node("div", "capture-actions");
    actions.append(button("btn btn-primary", "Вызвать на дуэль", () => makeOffer(null)));
    parts.push(actions);

    const form = node("form", "capture-duel-join");
    const input = node("input");
    input.type = "text";
    input.inputMode = "numeric";
    input.autocomplete = "off";
    input.maxLength = 6;
    input.placeholder = "000000";
    input.value = code;
    input.setAttribute("aria-label", "Код дуэли");
    input.addEventListener("input", () => { code = input.value.replace(/\D/g, "").slice(0, 6); input.value = code; });
    const accept = node("button", "btn btn-secondary", "Принять вызов");
    accept.type = "submit";
    accept.disabled = busy;
    form.append(input, accept);
    form.addEventListener("submit", (event) => { event.preventDefault(); joinDuel(); });
    parts.push(form);
    return parts;
  }

  function drawOffer(offer) {
    const parts = [node("span", "capture-label", "⚔ Ваш вызов")];
    parts.push(node("b", "capture-duel-code", `${offer.code.slice(0, 3)} ${offer.code.slice(3)}`));
    const line = node("p", "capture-meta", "Назовите код сопернику из другого Дома — он сгорит через ");
    line.append(countdown(offerDeadline));
    parts.push(line);
    if (offer.point) {
      const p = cap && cap.points.find((x) => x.code === offer.point);
      parts.push(node("p", "capture-owner", `Дуэль за точку: ${p ? p.name_ru : offer.point}`));
    }
    const actions = node("div", "capture-actions");
    actions.append(button("btn btn-secondary", "Отменить вызов", leaveDuel));
    parts.push(actions);
    return parts;
  }

  function drawHead(duel) {
    const parts = [node("span", "capture-label", `⚔ ${KINDS[duel.kind]}`)];
    if (duel.sheet) {
      const sh = duel.sheet;
      parts.push(...versus(duel, sh.answered, sh.rival_answered, sh.total, `ответы · ${Math.min(sh.answered + 1, sh.total)}/${sh.total}`));
    } else {
      const t = duel.tactics;
      parts.push(...versus(duel, t.wins.you, t.wins.rival, t.needed || 2, `раунд ${t.round}`));
    }
    return parts;
  }

  function drawSheet(duel) {
    const s = duel.sheet;
    const parts = [node("p", "capture-meta", HELP[duel.kind])];
    const status = node("p", "capture-meta is-open duel-timer", s.current ? "Осталось " : "Вы ответили на все · ");
    status.append(countdown(timeOf(s.deadline)));
    parts.push(status);
    if (!s.current) {
      parts.push(node("p", "capture-meta", "Ждём соперника…"));
      return parts;
    }
    const box = node("div", "capture-question");
    if (s.current.prompt.zh) {
      box.append(node("b", "capture-hanzi", s.current.prompt.zh), node("p", "capture-pinyin", s.current.prompt.pinyin));
    } else {
      box.append(node("b", "capture-duel-word", s.current.prompt.ru), node("p", "capture-meta", "Найдите иероглиф"));
    }
    const options = node("div", `capture-options${duel.kind === "reaction" ? " is-hanzi" : ""}`);
    s.current.options.forEach((text, index) => options.append(button("btn btn-secondary", text, () => sendAnswer(index))));
    box.append(options);
    parts.push(box);
    return parts;
  }

  function drawTactics(duel) {
    const t = duel.tactics;
    const parts = [node("p", "capture-meta", HELP.tactics)];
    const status = node("p", "capture-meta is-open duel-timer", "На ход ");
    status.append(countdown(timeOf(t.round_deadline)));
    parts.push(status);
    if (t.last) {
      const tone = t.last.winner === "tie" ? "tie" : t.last.winner === "you" ? "you" : "rival";
      const verdict = { tie: "ничья", you: "раунд ваш", rival: "раунд соперника" }[tone];
      const clash = node("div", `duel-clash is-${tone}`);
      const mv = (m) => (m ? MOVE_TEXT[m] : "—");
      clash.append(node("span", null, `Вы · ${mv(t.last.you)}`), node("b", null, verdict), node("span", null, `${mv(t.last.rival)} · соперник`));
      parts.push(clash);
    }
    if (t.your_move) {
      parts.push(node("p", "capture-owner", `Ваш ход: ${MOVE_TEXT[t.your_move]}`),
        node("p", "capture-meta", t.rival_moved ? "Соперник тоже сходил…" : "Ждём ход соперника…"));
      return parts;
    }
    const moves = node("div", "capture-duel-moves");
    MOVES.forEach(([move, zh, ru]) => {
      const b = button("btn btn-secondary capture-duel-move", "", () => sendMove(move));
      b.dataset.move = move;
      b.append(node("b", null, zh), node("small", null, ru));
      moves.append(b);
    });
    parts.push(moves);
    if (t.rival_moved) parts.push(node("p", "capture-meta", "Соперник уже сходил"));
    return parts;
  }

  function drawActive(duel) {
    const parts = [...drawHead(duel), ...(duel.sheet ? drawSheet(duel) : drawTactics(duel))];
    const actions = node("div", "capture-actions");
    actions.append(button("btn btn-secondary", leaveArmed ? "Точно сдаться?" : "Сдаться", () => {
      if (!leaveArmed) {
        leaveArmed = true;
        render();
        return;
      }
      leaveDuel();
    }));
    parts.push(actions);
    return parts;
  }

  function drawResult(duel) {
    const ev = window.ZhidaoCaptureEvents.describe(duel, cap && cap.factions);
    const box = node("article", `capture-event is-${ev.tone}`);
    const winner = faction(ev.tone === "lose" ? duel.rival && duel.rival.faction : duel.you && duel.you.faction);
    if (winner) box.style.setProperty("--faction", winner.color);
    const banner = node("div", "capture-event-banner");
    banner.append(node("span", "capture-event-flag"));
    const body = node("div", "capture-event-body");
    body.append(node("p", "capture-event-kicker", ev.kicker), node("b", "capture-event-title", ev.title), node("p", "capture-event-story", ev.story));
    if (ev.effects.length) {
      const list = node("ul", "capture-event-effects");
      ev.effects.forEach((e) => list.append(node("li", `is-${e.tone}`, e.text)));
      body.append(list);
    }
    const actions = node("div", "capture-actions");
    const label = { win: "Славная победа!", lose: "Принято. Реванш!", draw: "Продолжим", cancelled: "Понятно" }[ev.tone] || "Закрыть";
    actions.append(button("btn btn-primary", label, () => { dismissed.add(duel.id); render(); }));
    body.append(actions);
    box.append(banner, body);
    return [box];
  }

  function render() {
    const box = $("captureDuel");
    if (!signedIn() || !cap || !cap.you) {
      box.hidden = true;
      return;
    }
    const duel = data && data.duel;
    const offer = data && data.offer;
    let parts;
    if (duel && duel.status === "active") parts = drawActive(duel);
    else if (duel && !dismissed.has(duel.id)) parts = drawResult(duel);
    else if (offer) parts = drawOffer(offer);
    else parts = drawIdle();
    window.dispatchEvent(new CustomEvent("zhidao:duel-state", { detail: Boolean(offer || (duel && (duel.status === "active" || !dismissed.has(duel.id)))) }));
    const focused = document.activeElement && box.contains(document.activeElement) && document.activeElement.tagName === "INPUT";
    box.replaceChildren(...parts, node("p", "case-message capture-duel-note", note));
    box.hidden = false;
    if (focused) box.querySelector("input")?.focus();
  }

  // --- запросы ---------------------------------------------------------------------------------

  function accept(body) {
    const active = Boolean(body.duel && body.duel.status === "active");
    if (wasActive && !active && body.duel) {
      window.dispatchEvent(new Event("zhidao:capture-refresh"));
      if (body.duel.result && body.duel.result.result === "win" && window.ZhidaoSounds) window.ZhidaoSounds.play("rare");
    }
    if (active && !(data && data.duel && data.duel.id === body.duel.id)) leaveArmed = false;
    wasActive = active;
    if (body.offer && !(data && data.offer && data.offer.code === body.offer.code)) {
      offerDeadline = Date.now() + body.offer.expires_in * 1000;
    }
    data = body;
    if (active || body.offer) startPoll();
    else stopPoll();
    render();
  }

  async function refresh() {
    if (!signedIn()) {
      data = null;
      render();
      return;
    }
    try {
      accept(await api("/api/v4/capture/duel"));
    } catch (_) {
      /* панель подождёт следующего опроса */
    }
  }

  async function run(action) {
    if (busy) return;
    busy = true;
    note = "";
    render();
    try {
      await action();
    } catch (error) {
      note = error.message;
      if (error.status === 404 || error.status === 409) await refresh();
    } finally {
      busy = false;
      render();
    }
  }

  function makeOffer(point) {
    return run(async () => {
      const body = {};
      if (point) {
        note = "Ищем вас…";
        render();
        const coords = await position();
        Object.assign(body, { point, lat: coords.latitude, lon: coords.longitude, accuracy_m: coords.accuracy });
      }
      // Дуэль за точку с меткой — со сканом таблички (beacon.js, по ответу 428).
      const send = (extra) => api("/api/v4/capture/duels/offer", { method: "POST", body: { ...body, ...extra } });
      const offer = point && window.ZhidaoBeacon ? await window.ZhidaoBeacon.withScan(send) : await send({});
      note = "";
      offerDeadline = Date.now() + offer.expires_in * 1000;
      accept({ ...(data || {}), duel: null, offer });
      $("captureDuel").scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  function joinDuel() {
    if (code.length !== 6) {
      note = "Введите шесть цифр кода";
      render();
      return undefined;
    }
    return run(async () => {
      accept(await api("/api/v4/capture/duels/join", { method: "POST", body: { code } }));
      code = "";
    });
  }

  const sendAnswer = (choice) => run(async () => accept(await api("/api/v4/capture/duel/answer", { method: "POST", body: { choice } })));
  const sendMove = (move) => run(async () => accept(await api("/api/v4/capture/duel/move", { method: "POST", body: { move } })));
  const leaveDuel = () => run(async () => {
    leaveArmed = false;
    accept(await api("/api/v4/capture/duel/leave", { method: "POST" }));
  });

  // --- часы --------------------------------------------------------------------------------------

  function tickCountdowns() {
    let expired = false;
    document.querySelectorAll("#captureDuel .capture-duel-left").forEach((span) => {
      const left = Math.ceil((Number(span.dataset.deadline) - Date.now()) / 1000);
      span.textContent = `${Math.max(0, left)} с`;
      if (left <= 0) expired = true;
    });
    if (expired && data && data.offer && !data.duel && Date.now() > offerDeadline) {
      data = { ...data, offer: null };
      stopPoll();
      render();
    }
  }

  function startPoll() {
    if (!poll) poll = setInterval(() => { if (!busy) refresh(); }, POLL_MS);
    if (!ticker) ticker = setInterval(tickCountdowns, 500);
  }

  function stopPoll() {
    clearInterval(poll);
    poll = null;
  }

  // --- подключение -----------------------------------------------------------------------------

  window.addEventListener("zhidao:capture-state", (event) => {
    const first = !cap;
    cap = event.detail;
    if (first) refresh();
    else render();
  });
  window.addEventListener("zhidao:duel-offer", (event) => makeOffer(event.detail));
  window.addEventListener("zhidao:auth", (event) => {
    session = event.detail;
    cap = null;
    data = null;
    wasActive = false;
    dismissed.clear();
    stopPoll();
    render();
  });
  window.addEventListener("zhidao:screen", (event) => {
    if (event.detail === "campus-map") refresh();
    else stopPoll();
  });
}());
