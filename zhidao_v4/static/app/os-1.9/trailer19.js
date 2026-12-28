"use strict";

// Трейлер приложения (video/trailer.mp4, собран в tools/promo_video/trailer):
// участнику предлагается один раз после первого входа, потом — из «Всех программ».
// Со звуком ролик начинается только по нажатию: иначе телефон его не запустит.

window.Trailer19 = (() => {
  const VIDEO = "video/trailer.mp4?v=f9a914a3", POSTER = "video/trailer.jpg?v=abc2c8e6";
  const dialog = document.createElement("dialog");
  dialog.id = "trailer19";
  dialog.setAttribute("aria-label", "Трейлер ZHIDAO");
  document.body.append(dialog);
  dialog.addEventListener("click", (event) => event.stopPropagation());
  let release = null, done = null, pending = null;

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function button(className, text, action) {
    const b = node("button", className, text);
    b.type = "button";
    b.addEventListener("click", action);
    return b;
  }
  const key = (account) => "zhidao.trailer19." + account;
  const seen = (account) => { try { return localStorage.getItem(key(account)) === "1"; } catch { return true; } };
  // Плеер «Музыка» на время ролика замолкает.
  const hush = (on) => window.dispatchEvent(new CustomEvent("hush19", { detail: on }));

  function cleanup() {
    dialog.querySelector("video")?.pause();
    dialog.replaceChildren();
    release?.();
    release = null;
    hush(false);
  }
  // Закрыл или досмотрел — больше само не открывается.
  function finish(watched) {
    cleanup();
    if (dialog.open) dialog.close();
    const resolve = done;
    done = pending = null;
    resolve?.(watched);
  }
  dialog.addEventListener("cancel", (event) => { event.preventDefault(); finish(true); });
  dialog.addEventListener("close", () => { if (!dialog.open && done) finish(true); });

  function show() {
    const video = node("video");
    video.src = VIDEO;
    video.poster = POSTER;
    video.preload = "none";
    video.playsInline = true;
    const status = node("p", "t19-status");
    status.setAttribute("aria-live", "polite");
    const skip = button("t19-skip", "Пропустить", () => finish(true));
    const play = button("t19-play", "▶ Смотреть трейлер", () => {
      play.hidden = true;
      video.controls = true;
      video.muted = Boolean(window.Sound19 && !window.Sound19.volume("manual"));
      status.textContent = "Загружаем…";
      video.play().catch(() => { play.hidden = false; status.textContent = "Не запустилось. Нажми ещё раз."; });
    });
    video.addEventListener("playing", () => { status.textContent = ""; });
    video.addEventListener("waiting", () => { status.textContent = "Загружаем…"; });
    video.addEventListener("error", () => { play.hidden = true; status.textContent = "Ролик не загрузился. Проверь связь."; skip.textContent = "Дальше"; });
    video.addEventListener("ended", () => { skip.textContent = "Дальше"; skip.classList.add("on"); });
    const frame = node("div", "t19-frame");
    frame.append(video, play);
    dialog.replaceChildren(frame, status, skip);
    release = window.Sound19?.media(video, "manual") || null;
    hush(true);
    if (!dialog.open) dialog.showModal();
    play.focus();
  }

  // Заставка идёт поверх всего: ждём, пока она уйдёт.
  const afterIntro = () => new Promise((resolve) => {
    const look = () => document.getElementById("appIntro") ? setTimeout(look, 300) : resolve();
    look();
  });
  // Участнику после первого входа. Обещание исполняется, когда окно закрыто
  // (или сразу, если ролик уже предлагали): за ним идут отсчёт и знакомство.
  function offer(account) {
    if (seen(account)) return Promise.resolve(false);
    if (pending?.account === account) return pending.promise;
    let cancelled = false;
    const promise = afterIntro().then(() => cancelled ? false : new Promise((resolve) => {
      done = (watched) => {
        if (watched) { try { localStorage.setItem(key(account), "1"); } catch {} }
        resolve(watched);
      };
      show();
    }));
    pending = { account, promise, cancel: () => { cancelled = true; } };
    return promise;
  }
  function open() {
    if (!dialog.open) show();
  }
  // Выход из аккаунта: окно убирается, а просмотр не засчитывается.
  function close() {
    pending?.cancel();
    finish(false);
  }

  return { offer, open, close };
})();
