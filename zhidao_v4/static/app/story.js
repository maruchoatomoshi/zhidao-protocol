"use strict";

/* Скрытые файлы (V4_GAMES.md §4.4).

   Фрагмент дня появляется в одном из мест интерфейса нулевых: сообщение от
   незнакомого контакта в нижней строке, файл в Корзине, окно ошибки на
   главной, битый ярлык, «Свойства» в профиле, сигнал на карте. Какой фрагмент
   открыт, разгадан ли он и какое слово он дал, решает сервер (story.py); ответы
   сюда не приходят, их сверяет только он.

   «Архив» появляется после первой разгадки: там собирается сообщение
   Марка Альбертовича и лежат все открытые файлы — на случай, если окно закрыли. */

(function () {
  const $ = (id) => document.getElementById(id);
  const REFRESH_MS = 60000;
  const WATCHED = ["schedule", "more", "profile", "campus-map", "story"];
  let session = window.ZhidaoSession || null;
  let data = null;
  let loadedAt = 0;
  let loading = null;
  let dialog = null;
  let busy = false;
  const shownErrors = new Set();
  const Kit = window.ZhidaoKit;
  let prevWords = null;        // какие слова были собраны при прошлой отрисовке: новое «расшифровывается»
  let arcEnter = false;        // при открытии экрана карточки въезжают каскадом, при обновлении — нет
  let arcTick = null;
  let nextAt = 0;
  const HAINAN_MS = 8 * 3600 * 1000;   // сезон-день Хайнаня начинается в 07:00 (shop.catalogue refresh_hour)

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }

  const signedIn = () => Boolean(session && session.mode === "authenticated");
  const screen = () => document.documentElement.dataset.currentScreen;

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

  function refresh(force) {
    if (!signedIn()) {
      data = null;
      render();
      return Promise.resolve();
    }
    if (!force && data && Date.now() - loadedAt < REFRESH_MS) {
      render();
      return Promise.resolve();
    }
    if (!loading) {
      loading = api("/api/v4/story")
        .then((body) => { data = body.season_id ? body : null; loadedAt = Date.now(); render(); })
        .catch(() => { /* история подождёт следующего захода */ })
        .finally(() => { loading = null; });
    }
    return loading;
  }

  const current = () => (data ? data.fragments.find((f) => f.state === "open") : null);
  const waitingPlace = () => (data ? data.fragments.find((f) => f.state === "locked_place") : null);
  const placeName = (f) => (f.place ? `${f.place.name_ru || "место кампуса"}${f.place.name_zh ? ` ${f.place.name_zh}` : ""}` : "");

  // --- поверхности -----------------------------------------------------------------------

  function render() {
    const open = current();
    const surface = open ? open.surface : null;
    $("storyBinTile").hidden = surface !== "recycle_bin";
    $("storyLinkTile").hidden = surface !== "broken_shortcut";
    $("storyProperties").hidden = surface !== "properties";
    $("storyArchiveTile").hidden = !(data && data.fragments.some((f) => f.state === "solved"));
    // На плитке в «Ещё» видно, ждёт ли файл ответа (зелёная точка и подпись).
    $("storyArchiveTile").classList.toggle("has-file", Boolean(open));
    $("storyArchiveSub").textContent = open ? "Файл ждёт ответа" : "все файлы и послание";
    renderFooter(surface === "icq" ? open : null);
    renderPlace(surface === "place" ? open : waitingPlace());
    if (surface === "error_window" && screen() === "schedule") popError(open);
    if (screen() === "story") renderArchive();
  }

  function renderFooter(fragment) {
    let link = $("storyMessageLink");
    if (!fragment) {
      link?.remove();
      return;
    }
    if (!link) {
      link = node("button", "story-message-link");
      link.id = "storyMessageLink";
      link.type = "button";
      link.addEventListener("click", () => openFragment(current()));
      document.querySelector(".terminal-footer")?.append(link);
    }
    link.textContent = `✉ 1 новое сообщение · ${fragment.sender || "неизвестный"}`;
  }

  function renderPlace(fragment) {
    const card = $("storyPlaceCard");
    if (!fragment) {
      card.hidden = true;
      return;
    }
    const open = fragment.state === "open";
    const parts = [
      node("span", "story-place-label", open ? "Сигнал найден" : "Слабый сигнал"),
      node("b", null, placeName(fragment)),
      node("p", null, open ? "Файл на этом месте открыт — его можно прочитать"
        : "Когда группа откроет это место на карте, файл станет доступен"),
    ];
    if (open) {
      const button = node("button", "btn btn-primary", "Открыть файл");
      button.type = "button";
      button.addEventListener("click", () => openFragment(fragment));
      parts.push(button);
    }
    card.replaceChildren(...parts);
    card.hidden = false;
  }

  function popError(fragment) {
    if (shownErrors.has(fragment.code) || document.querySelector(".story-error")) return;
    shownErrors.add(fragment.code);
    const box = node("div", "story-error");
    box.setAttribute("role", "alertdialog");
    box.setAttribute("aria-label", fragment.title);
    const bar = node("div", "story-error-bar");
    bar.append(node("b", null, fragment.title));
    const body = node("div", "story-error-body");
    body.append(node("span", "story-error-icon", "!"), node("p", null, (fragment.body || [])[0] || "Неизвестная ошибка."));
    const actions = node("div", "story-error-actions");
    const more = node("button", "btn btn-primary", "Подробнее");
    more.type = "button";
    more.addEventListener("click", () => { box.remove(); openFragment(fragment); });
    const ok = node("button", "btn btn-secondary", "ОК");
    ok.type = "button";
    ok.addEventListener("click", () => box.remove());
    actions.append(more, ok);
    box.append(bar, body, actions);
    document.body.append(box);
  }

  // --- окно фрагмента -------------------------------------------------------------------

  function ensureDialog() {
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.className = "story-dialog";
    dialog.setAttribute("aria-labelledby", "storyDialogTitle");
    document.body.append(dialog);
    return dialog;
  }

  function openFragment(fragment) {
    if (!fragment) return;
    const d = ensureDialog();
    d.dataset.surface = fragment.surface;
    drawDialog(fragment);
    if (!d.open) d.showModal();
  }

  function drawDialog(fragment, wrong = false) {
    const bar = node("div", "story-titlebar");
    const title = node("h2", null, fragment.title);
    title.id = "storyDialogTitle";
    const close = node("button", null, "×");
    close.type = "button";
    close.setAttribute("aria-label", "Закрыть");
    close.addEventListener("click", () => dialog.close());
    bar.append(title, close);

    const body = node("div", "story-dialog-body");
    if (fragment.sender) body.append(node("p", "story-sender", `От: ${fragment.sender}`));
    (fragment.body || []).forEach((line) => body.append(node("p", "story-line", line)));
    if (fragment.state === "solved") {
      body.append(node("p", "story-question", fragment.question), node("p", "story-found", `Найдено слово: «${fragment.word}»`));
    } else {
      body.append(node("p", "story-question", fragment.question));
      const form = node("form", `story-form${wrong ? " is-wrong" : ""}`);
      const input = node("input");
      input.type = "text";
      input.maxLength = 80;
      input.autocomplete = "off";
      input.setAttribute("aria-label", "Ответ");
      const submit = node("button", "btn btn-primary", "Ответить");
      submit.type = "submit";
      form.append(input, submit);
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        send(fragment, input.value);
      });
      body.append(form);
      const hint = node("details", "story-hint");
      hint.append(node("summary", null, "Подсказка"), node("p", null, fragment.hint || "Подсказки нет."));
      body.append(hint);
      if (wrong) body.append(node("p", "story-wrong", "Ошибка. Проверьте и попробуйте ещё раз"));
    }
    body.append(node("p", "case-message story-note"));
    dialog.replaceChildren(bar, body);
    if (wrong) dialog.querySelector("input")?.focus();
  }

  async function send(fragment, text) {
    if (busy || !text.trim()) return;
    busy = true;
    try {
      const result = await api(`/api/v4/story/${fragment.code}/answer`, { method: "POST", body: { answer: text } });
      if (!result.correct) {
        drawDialog(fragment, true);
        return;
      }
      if (window.ZhidaoSounds) window.ZhidaoSounds.play("rare");
      window.showToast?.(`Найдено слово: «${result.word}»`);
      await refresh(true);
      const solved = data && data.fragments.find((f) => f.code === fragment.code);
      if (solved && dialog.open) drawDialog(solved);
      if (result.complete && typeof window.showScreen === "function") {
        dialog.close();
        window.showScreen("story");
      }
    } catch (error) {
      const note = dialog.querySelector(".story-note");
      if (note) note.textContent = error.message;
    } finally {
      busy = false;
    }
  }

  // --- архив -------------------------------------------------------------------------------

  function stateText(fragment) {
    if (fragment.state === "solved") return `Слово: «${fragment.word}»`;
    if (fragment.state === "open") return "Ждёт ответа";
    if (fragment.state === "locked_place") return `Откройте на карте: ${placeName(fragment)}`;
    return "Сначала разгадайте предыдущий файл";
  }

  // Следующий файл выходит в 07:00 по Хайнаню: считаем от часов телефона, это подсказка, не правило.
  function nextRelease() {
    const day = new Date(Date.now() + HAINAN_MS).toISOString().slice(0, 10);
    let at = Date.parse(`${day}T07:00:00+08:00`);
    if (at <= Date.now()) at += 86400000;
    return at;
  }
  function countdown(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
    return h ? `${h} ч ${String(m).padStart(2, "0")} мин` : `${m} мин ${String(s % 60).padStart(2, "0")} с`;
  }
  function stopArcTick() { clearInterval(arcTick); arcTick = null; }
  function arcTickOnce() {
    const out = document.getElementById("storyCountdown");
    if (out && nextAt) out.textContent = countdown(nextAt - Date.now());
  }

  // Найденное слово «расшифровывается»: символы проявляются слева направо.
  function scramble(target, text) {
    if (!(Kit && Kit.on && Kit.on())) { target.textContent = text; return; }
    const glyphs = "▒░#@%&01";
    const started = performance.now();
    const step = (now) => {
      const q = Math.min(1, (now - started) / 700);
      target.textContent = [...text].map((ch, i) => (i / text.length < q ? ch : glyphs[(Math.random() * glyphs.length) | 0])).join("");
      if (q < 1 && target.isConnected) requestAnimationFrame(step); else target.textContent = text;
    };
    requestAnimationFrame(step);
  }

  function flyStars(from) {
    const target = document.querySelector("[data-case-stars]");
    if (!(Kit && Kit.on && Kit.on()) || !from || !target) return;
    const a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
    for (let i = 0; i < 8; i++) {
      const star = node("span", "arc-star", "★");
      document.body.append(star);
      const x0 = a.left + 20 + Math.random() * Math.max(10, a.width - 40), y0 = a.top + a.height / 2;
      const anim = star.animate([
        { transform: `translate(${x0}px, ${y0}px) scale(.6)`, opacity: 0 },
        { transform: `translate(${x0 + (Math.random() - 0.5) * 90}px, ${y0 - 50 - Math.random() * 50}px) scale(1.2)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${b.left + b.width / 2}px, ${b.top + b.height / 2}px) scale(.5)`, opacity: 0.9 },
      ], { duration: 1100, delay: i * 70, easing: "cubic-bezier(.5, 0, .3, 1)", fill: "both" });
      const drop = () => star.remove();
      anim.finished.then(drop, drop);
    }
  }

  function renderToday() {
    const card = $("storyToday");
    const body = $("storyTodayBody");
    stopArcTick();
    nextAt = 0;
    if (!data || data.complete) { card.hidden = true; return; }
    const open = current();
    const place = waitingPlace();
    const waiting = data.released < data.total;
    const parts = [];
    if (open) {
      parts.push(node("h3", null, open.title), node("p", null, "Файл ждёт ответа."));
      const button = node("button", "btn btn-primary", "Открыть файл ›");
      button.type = "button";
      button.addEventListener("click", () => openFragment(open));
      parts.push(button);
    } else if (place) {
      parts.push(node("h3", null, place.title), node("p", null, `Этот файл лежит на карте: ${placeName(place)}. Когда группа откроет место, файл станет доступен.`));
      const button = node("button", "btn btn-secondary", "Открыть карту ›");
      button.type = "button";
      button.addEventListener("click", () => { if (typeof window.showScreen === "function") window.showScreen("campus-map"); });
      parts.push(button);
    } else {
      parts.push(node("h3", null, "Все открытые файлы разгаданы"), node("p", null, "Новый файл появится завтра."));
    }
    if (waiting) {
      nextAt = nextRelease();
      const row = node("div", "arc-countdown");
      const time = node("b", null, "—");
      time.id = "storyCountdown";
      row.append(time, node("small", null, "до следующего файла · 07:00"));
      parts.push(row);
    }
    body.replaceChildren(...parts);
    card.hidden = false;
    if (nextAt) { arcTickOnce(); arcTick = setInterval(() => { if (!document.hidden && screen() === "story") arcTickOnce(); }, 1000); }
  }

  function renderArchive() {
    const message = $("storyMessage");
    const list = $("storyList");
    const finale = $("storyFinale");
    const meter = $("storyMeter");
    const caption = $("storyCaption");
    if (!data) {
      message.textContent = signedIn() ? "Архив пуст" : "Войдите, чтобы открыть архив";
      list.replaceChildren();
      finale.hidden = true;
      meter.replaceChildren();
      caption.textContent = "";
      $("storyToday").hidden = true;
      stopArcTick();
      $("storyProgress").textContent = "—";
      return;
    }
    const found = data.message.filter(Boolean).length;
    const fresh = prevWords ? data.message.map((word, i) => Boolean(word) && !prevWords[i]) : [];
    prevWords = data.message.slice();
    message.replaceChildren(...data.message.map((word, i) => {
      const span = node("span", word ? "story-word is-found" : "story-word", word || "____");
      if (fresh[i]) { span.classList.add("is-new"); scramble(span, word); }
      return span;
    }));
    meter.replaceChildren(...data.message.map((word) => node("i", word ? "on" : "")));
    caption.replaceChildren(node("span", null, `${found} / ${data.total} слов`), node("span", null, data.complete ? "сообщение собрано" : "расшифровка…"));
    $("storyProgress").textContent = `${found} / ${data.total}`;
    renderToday();

    const rows = data.fragments.map((fragment) => {
      const row = node("li", `arc-file is-${fragment.state}`);
      const dot = node("span", "arc-node", fragment.state === "solved" ? "✓" : String(fragment.number).padStart(2, "0"));
      dot.setAttribute("aria-hidden", "true");
      const info = node("div", "arc-file-info");
      info.append(node("b", null, `${String(fragment.number).padStart(2, "0")} · ${fragment.title}`), node("small", fragment.state === "solved" ? "is-word" : "", stateText(fragment)));
      row.append(dot, info);
      if (fragment.state === "open" || fragment.state === "solved") {
        const button = node("button", `btn ${fragment.state === "open" ? "btn-primary" : "btn-secondary"}`, fragment.state === "open" ? "Открыть" : "Перечитать");
        button.type = "button";
        button.addEventListener("click", () => openFragment(fragment));
        row.append(button);
      }
      return row;
    });
    // Ещё не вышедшие дни: названий нет (это спойлер), только место в очереди.
    for (let n = data.released + 1; n <= data.total; n++) {
      const row = node("li", "arc-file is-locked");
      const dot = node("span", "arc-node", String(n).padStart(2, "0"));
      dot.setAttribute("aria-hidden", "true");
      const info = node("div", "arc-file-info");
      info.append(node("b", null, `${String(n).padStart(2, "0")} · скрытый файл`), node("small", null, n === data.released + 1 ? "откроется в 07:00" : `день ${n}`));
      row.append(dot, info);
      rows.push(row);
    }
    const ol = node("ol", "arc-files");
    ol.append(...rows);
    list.replaceChildren(ol);
    finale.hidden = !data.complete;
    if (data.complete) {
      const portrait = node("img", "story-architect");
      portrait.src = "./assets/story/architect.webp";
      portrait.alt = "Марк Альбертович";
      finale.replaceChildren(portrait, ...(data.epilogue || []).map((line) => node("p", "story-epilogue", line)),
        node("p", "story-signature", data.signature || ""));
      const reward = data.reward;
      if (reward && reward.received) {
        const badge = node("p", "story-reward", `Награда всем участникам: рамка «${reward.name_ru}» и ${reward.stars}★`);
        finale.append(badge);
        if (arcEnter) flyStars(badge);
      }
    }
    if (arcEnter && Kit && Kit.enter) {
      arcEnter = false;
      Kit.enter([...document.querySelectorAll('[data-screen="story"] .case-window')].filter((n) => !n.hidden), "rise", { spring: "pop", step: 70 });
      Kit.enter(list.querySelectorAll(".arc-file"), "rise", { spring: "pop", step: 35, delay: 180, max: 420 });
    }
  }

  // --- подключение -----------------------------------------------------------------------

  window.addEventListener("zhidao:auth", (event) => {
    session = event.detail;
    data = null;
    prevWords = null;
    loadedAt = 0;
    refresh(true);
  });
  window.addEventListener("zhidao:screen", (event) => {
    if (!WATCHED.includes(event.detail)) return;
    if (event.detail === "story") { arcEnter = true; renderArchive(); } else stopArcTick();
    refresh(false);
  });
  ["storyBinTile", "storyLinkTile", "storyProperties"].forEach((id) => {
    $(id).addEventListener("click", () => openFragment(current()));
  });
}());
