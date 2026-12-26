"use strict";

/* PROJECT ZERO: мост между рабочим столом ZHIDAO OS 1.9 и страницей «Сигнал 00» (zero-os.html).

   В сборку OS добавлены только две строки (этот скрипт и zero-bridge.css), всё остальное живёт здесь, поэтому
   пересборка OS стирает не больше двух тегов. Мост: ярлык «Сигнал 00» с красным числом на рабочем столе;
   окно со страницей во фрейме над рабочим столом (нижняя полоса OS остаётся доступной); всплывающее уведомление
   о новом сообщении; BLACKOUT во весь стол. Решает сервер (GET /api/v4/zero): мост только показывает.
   Всё через textContent, ни одного inline-стиля в разметке. */

(function () {
  const REFRESH_MS = 60000;
  const SEEN_KEY = "zhidao.zero.seen";
  const BLACKOUT_KEY = "zhidao.zero.blackout";
  let data = null;
  let frame = null;
  let win = null;
  let blackoutBox = null;
  let blackoutOn = false;
  let noticeTimer = null;
  let notice = null;

  const motionOn = () => !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const device = () => document.getElementById("device");
  const gameOpen = () => { const a = document.getElementById("app"); return Boolean(a && !a.hidden); };
  const visible = () => { const d = device(); return Boolean(d && !d.hidden && !d.hasAttribute("inert")); };
  const openEvents = () => (data ? data.events.filter((e) => !e.closed && e.options.length && e.my_option == null) : []);
  // Отметки «уже показано» хранятся отдельно для каждого ребёнка: на одном телефоне могут играть двое.
  const who = () => { const n = document.getElementById("name19"); return n ? n.textContent.trim() : ""; };
  const readSet = (key) => { try { return new Set(JSON.parse(localStorage.getItem(`${key}:${who()}`) || "[]")); } catch (e) { return new Set(); } };
  const writeSet = (key, set) => { try { localStorage.setItem(`${key}:${who()}`, JSON.stringify([...set])); } catch (e) { /* приватный режим */ } };

  function h(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  async function load() {
    try {
      const r = await fetch("/api/v4/zero", { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } });
      if (!r.ok) { data = null; return; }
      const body = await r.json();
      data = body.season_id && !body.staff ? body : null;
    } catch (e) { /* связи нет: оставляем прежнее */ }
  }

  // --- ярлык на рабочем столе -------------------------------------------------------------------------

  function ensureIcon() {
    const icons = document.getElementById("icons");
    if (!icons) return;
    let btn = icons.querySelector("[data-zero]");
    if (!data) { if (btn) btn.remove(); return; }
    if (!btn) {
      btn = h("button", "short zb-icon");
      btn.type = "button";
      btn.dataset.zero = "1";
      const img = h("img");
      img.src = "../assets/zero/zero-icon.svg";
      img.alt = "";
      btn.append(img, h("span", "", "Сигнал 00"), h("i", "zb-badge"));
      btn.addEventListener("click", openWindow);
      icons.append(btn);
    }
    const n = openEvents().length + (data.finale && !readSet(SEEN_KEY).has("finale") ? 1 : 0);
    const badge = btn.querySelector(".zb-badge");
    badge.textContent = n ? String(n) : "";
    badge.hidden = !n;
    btn.setAttribute("aria-label", n ? `Сигнал 00, новых сообщений: ${n}` : "Сигнал 00");
    btn.classList.toggle("has-new", n > 0);
  }

  // --- окно со страницей --------------------------------------------------------------------------------

  function openWindow() {
    const dev = device();
    if (!dev) return;
    hideNotice();
    if (data && data.finale) { const seen = readSet(SEEN_KEY); seen.add("finale"); writeSet(SEEN_KEY, seen); }
    if (!win) {
      win = h("div", "zb-win");
      win.setAttribute("role", "dialog");
      win.setAttribute("aria-label", "Сигнал 00");
      frame = h("iframe", "zb-frame");
      frame.title = "Сигнал 00";
      frame.src = "../zero-os.html";
      win.append(frame);
      dev.append(win);
    }
    const foot = dev.querySelector("footer");
    win.style.setProperty("--zb-foot", `${foot ? foot.offsetHeight : 56}px`);
    if(win.hidden) window.Sound19?.play('glitch');
    win.hidden = false;
    win.classList.remove("is-in");
    void win.offsetWidth;
    if (motionOn()) win.classList.add("is-in");
  }

  function closeWindow() {
    if (win) win.hidden = true;
    if(window.Sound19){
      window.Sound19.scene();
      frame?.contentWindow?.postMessage({type:'os19-pause'}, location.origin);
    }
    load().then(sync);
  }

  window.addEventListener("message", (event) => {
    if (event.origin !== location.origin || !frame || event.source !== frame.contentWindow) return;
    const m = event.data && event.data.zhidaoZero;
    if (!m || typeof m !== "object") return;
    if (m.type === "close") closeWindow();
    else if (m.type === "badge") load().then(ensureIcon);
    else if (m.type === "replay-blackout") { if (data && data.blackout) showBlackout(true); }
  });

  // --- уведомление ---------------------------------------------------------------------------------------

  function hideNotice() { if (notice) notice.hidden = true; clearTimeout(noticeTimer); }

  function maybeNotify() {
    const dev = device();
    const sheet = document.getElementById("sheet");           // открытое окно OS не заслоняем уведомлением
    if (!data || !dev || !visible() || gameOpen() || (sheet && !sheet.hidden) || blackoutOn || (win && !win.hidden)) return;
    if (notice && !notice.hidden) return;            // не сменять одно уведомление другим, пока оно висит
    const seen = readSet(SEEN_KEY);
    let fresh = openEvents().find((e) => !seen.has(e.code));
    if (!fresh && data.finale && !seen.has("finale")) fresh = { code: "finale", title_ru: "Последний протокол", intro: null };
    if (!fresh) return;
    seen.add(fresh.code);
    writeSet(SEEN_KEY, seen);
    if (!notice) {
      notice = h("button", "zb-notice");
      notice.type = "button";
      notice.addEventListener("click", openWindow);
      dev.append(notice);
    }
    const who = fresh.intro && data.senders[fresh.intro.sender] ? data.senders[fresh.intro.sender] : "ZERO";
    const foot = dev.querySelector("footer");
    notice.style.setProperty("--zb-foot", `${foot ? foot.offsetHeight : 56}px`);
    notice.replaceChildren(h("small", "", `НОВОЕ СООБЩЕНИЕ · ${who}`), h("b", "", fresh.title_ru));
    notice.hidden = false;
    window.Sound19?.play('notify');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(hideNotice, 12000);
  }

  // --- BLACKOUT -----------------------------------------------------------------------------------------------

  function maybeBlackout() {
    if (!data || !data.blackout || !data.blackout.open || blackoutOn) return;
    if (!visible() || gameOpen()) return;
    const seen = readSet(BLACKOUT_KEY);
    if (seen.has(data.blackout.cause)) return;
    showBlackout(false);
  }

  function showBlackout(replay) {
    const dev = device();
    if (!dev || blackoutOn) return;
    const t = data.blackout.texts;
    blackoutOn = true;
    hideNotice();
    if (!replay) { const seen = readSet(BLACKOUT_KEY); seen.add(data.blackout.cause); writeSet(BLACKOUT_KEY, seen); }
    if (!blackoutBox) { blackoutBox = h("div", "zb-blackout"); blackoutBox.setAttribute("role", "alertdialog"); blackoutBox.setAttribute("aria-label", "BLACKOUT"); dev.append(blackoutBox); }
    const box = blackoutBox;
    box.className = `zb-blackout tone-${t.cause.tone}`;
    box.replaceChildren();
    const foot = dev.querySelector("footer");
    box.style.setProperty("--zb-foot", `${foot ? foot.offsetHeight : 56}px`);
    box.append(h("p", "zb-tag", "BLACKOUT"), h("h2", "", t.cause.title));
    const lines = h("div", "zb-lines");
    const add = (who, text) => { const p = h("p"); p.append(h("b", "", who), document.createTextNode(text)); lines.append(p); };
    add(data.senders.system || "Система", t.common_ru);
    add(data.senders.xiaozhi || "Сяочжи", t.xiaozhi_ru);
    window.Sound19?.lineButton?.(lines.lastElementChild,t.xiaozhi_ru);
    add(data.senders[t.cause.sender] || "", [t.cause.zh, t.cause.ru].filter(Boolean).join(" · "));
    if(t.cause.sender==='zero') window.Sound19?.lineButton?.(lines.lastElementChild,t.cause.ru,null,null,'zero');
    const counts = Object.entries(data.blackout_counts || {});
    const names = { copy_saved: "Копий сохранено", phrase_known: "Фраз сопоставлено", key_passed: "Ключей передано" };
    if (counts.length) {
      const list = h("ul", "zb-counts");
      counts.forEach(([k, n]) => { const li = h("li"); li.append(h("b", "", String(n)), document.createTextNode(` ${names[k] || k}`)); list.append(li); });
      lines.append(list);
    }
    const bar = h("i", "zb-bar");
    bar.style.setProperty("--sec", `${t.seconds}s`);
    const skip = h("button", "zb-go", "Продолжить");
    skip.type = "button";
    skip.disabled = true;
    // Объёмный разрыв кольца позади текста: break -> calm -> return. Без ZeroRing остаётся картинка из CSS.
    let ringApi = null;
    const timers = [];
    if (window.ZeroRing) {
      const slot = h("div", "zb-ring");
      box.prepend(slot);
      ringApi = window.ZeroRing.mount(slot, { mode: "blackout", cause: data.blackout.cause });
      ringApi.play("break");
      timers.push(setTimeout(() => ringApi.play("calm"), 1300),
        setTimeout(() => ringApi.play("return"), Math.max(2000, t.seconds * 1000 - 1700)));
    }
    const mix=window.Sound19;
    const cue=({c1_zero:'blackout1',c2_purge:'blackout2',c3_protect:'blackout3',c4_plan:'blackout4'})[data.blackout.cause];
    const close = () => { mix?.stopChannel('voice');if(cue)mix?.stop(cue);mix?.stop('restore');clearTimeout(done); clearTimeout(unlock); timers.forEach(clearTimeout); if (ringApi) ringApi.destroy(); box.hidden = true; blackoutOn = false; };
    skip.addEventListener("click", close);
    const unlock = setTimeout(() => { skip.disabled = false; }, motionOn() ? 8000 : 0);
    const done = setTimeout(close, t.seconds * 1000);
    box.append(lines, bar, h("p", "zb-hint", "Расписание, объявления и вожатые остаются внизу."), skip);
    box.hidden = false;
    if(mix&&cue){
      mix.scene();
      mix.play(cue);
      timers.push(setTimeout(()=>{mix.stop(cue);mix.play('restore')},Math.max(2000,t.seconds*1000-1700)));
    }
  }

  // --- окна-призраки (день 6) -------------------------------------------------------------------------------
  // Серверу нужны пять «разделов» (today, rep, games, cases, more); в OS их роль играют места: «Сегодня», «Пропуск»,
  // игра, «Кейсы», «Магазин». Окно появляется поверх открытого места, пока слово не найдено. Нажал: сервер отдаёт слово.

  const GHOST_PLACE = { day: "today", profile: "rep", cases: "cases", mart: "more" };
  let ghostEl = null;
  let ghostTimer = null;

  const csrf = () => {
    const c = document.cookie.split("; ").find((v) => v.startsWith("zhidao_v4_csrf="));
    return c ? decodeURIComponent(c.slice(c.indexOf("=") + 1)) : "";
  };

  function hideGhost() { clearTimeout(ghostTimer); if (ghostEl) ghostEl.hidden = true; }

  const GHOST_ART = { today: "today", rep: "profile", cases: "cases", more: "mart", games: "games" };     // вкладка сервера → иллюстрация окна

  function maybeGhost(tab) {
    const g = data && data.ghosts;
    if (!g || !g.active || !g.pending.includes(tab) || !visible() || blackoutOn || (win && !win.hidden)) return;
    const dev = device();
    if (!ghostEl) { ghostEl = h("button", "zb-ghost"); ghostEl.type = "button"; ghostEl.setAttribute("aria-label", "Полупрозрачное окно"); }
    const host = document.querySelector("dialog[open]") || dev;        // «Пропуск» — модальный dialog, выше него видно только его детей
    if (ghostEl.parentNode !== host) host.append(ghostEl);
    ghostEl.className = "zb-ghost";
    ghostEl.replaceChildren(h("i", "zb-ghost-bar"), h("span", "zb-ghost-ring"), h("small", "", "…"));
    ghostEl.dataset.spot = String(Math.floor(Math.random() * 3));
    const place = GHOST_ART[tab];
    if (place) ghostEl.dataset.place = place; else delete ghostEl.dataset.place;
    ghostEl.hidden = false;
    window.Sound19?.play('ghost');
    ghostEl.onclick = async () => {
      ghostEl.onclick = null;
      try {
        const r = await fetch("/api/v4/zero/ghosts", { method: "POST", credentials: "same-origin", cache: "no-store",
          headers: { Accept: "application/json", "Content-Type": "application/json", "X-CSRF-Token": csrf() }, body: JSON.stringify({ tab }) });
        const body = await r.json();
        if (!r.ok) throw new Error("no");
        ghostEl.classList.add("is-word");
        ghostEl.replaceChildren(h("b", "", body.word));
        clearTimeout(ghostTimer);
        ghostTimer = setTimeout(() => { hideGhost(); load().then(sync); }, 2200);
      } catch (e) { hideGhost(); }
    };
    clearTimeout(ghostTimer);
    ghostTimer = setTimeout(hideGhost, 9000);
  }

  let placeAt = 0;
  document.addEventListener("click", (event) => {
    const menu = event.target.closest && event.target.closest("#hub, #windows, #prefs");
    if (menu && win && !win.hidden) win.hidden = true;        // меню OS открывается под окном: уступаем ему место
    const t = event.target.closest && event.target.closest("[data-open]");
    const tab = t && GHOST_PLACE[t.dataset.open];
    if (!tab) return;
    hideGhost();
    placeAt = Date.now();
    setTimeout(() => maybeGhost(tab), 1500);
  }, true);

  function watchGame() {
    const app = document.getElementById("app");
    if (!app) return;
    new MutationObserver(() => {
      if (app.hidden) { hideGhost(); return; }
      if (Date.now() - placeAt < 4000) return;        // «Кейсы» и «Магазин» тоже открываются в #app, но у них свой призрак
      setTimeout(() => { if (!app.hidden) maybeGhost("games"); }, 1800);
    }).observe(app, { attributes: true, attributeFilter: ["hidden"] });
  }

  // --- общий цикл ---------------------------------------------------------------------------------------------

  function sync() {
    ensureIcon();
    maybeBlackout();
    maybeNotify();
  }

  function start() {
    watchGame();
    const icons = document.getElementById("icons");
    if (icons) new MutationObserver(() => { if (data && !icons.querySelector("[data-zero]")) ensureIcon(); }).observe(icons, { childList: true });
    load().then(sync);
    setInterval(() => { if (!document.hidden) load().then(sync); }, REFRESH_MS);
    // Рабочий стол открывается после входа и заставки, а закрытие игры возвращает на него: без сети проверяем, не пора ли показать.
    // Страница открывается раньше входа: как только стол показан, спрашиваем сервер сразу, а не через минуту.
    let shownBefore = false;
    setInterval(() => {
      if (document.hidden) return;
      const shown = visible();
      if (shown && !shownBefore && !data) load().then(sync);
      else if (data) sync();
      shownBefore = shown;
    }, 2000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
}());
