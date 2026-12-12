"use strict";

/* Три режима одного экрана: «Карта кампуса», «Захват» и «Карта вожатых».

   Движок карты один (проекция, жесты, туман), поэтому экран один, но человек
   видит их как две разные вещи: на карте места нет зон, ромбов и табло Захвата,
   а в Захвате нет меток-посланий. Режим — атрибут data-map-mode на экране;
   его ставит вход (кнопка с data-map-mode или ZhidaoMapMode.set), а при уходе
   с экрана он сбрасывается на «карту». Всё остальное — CSS (map-modes.css). */

(function () {
  const SCREEN = "campus-map";
  const TEXT = {
    map: { title: "Карта кампуса", sub: "положение не сверено на местности" },
    capture: { title: "Захват кампуса", sub: "抢占 · три фракции за настоящие точки" },
    staff: { title: "Карта вожатых", sub: "только для персонала · еда, интересные места, магазины" },
  };
  let mode = "map";
  let announced = "map";

  function screen() { return document.querySelector(`[data-screen="${SCREEN}"]`); }

  function apply() {
    const root = screen();
    if (!root) return;
    root.dataset.mapMode = mode;
    const title = document.getElementById("campusMapTitle");
    if (title) title.textContent = TEXT[mode].title;
    const sub = root.querySelector(".map-screen-head .screen-sub");
    if (sub) {
      sub.classList.toggle("map-unverified", mode === "map");
      sub.replaceChildren();
      if (mode === "map") {
        const dot = document.createElement("i");
        dot.setAttribute("aria-hidden", "true");
        sub.append(dot, document.createTextNode(` ${TEXT.map.sub}`));
      } else {
        sub.textContent = TEXT[mode].sub;
      }
    }
    // В Захвате табло сразу раскрыто: это главное, зачем человек пришёл.
    document.getElementById("mapGame")?.classList.toggle("is-open", mode === "capture");
    document.getElementById("mapGameToggle")?.setAttribute("aria-expanded", String(mode === "capture"));
    if (announced !== mode) {
      announced = mode;
      window.dispatchEvent(new CustomEvent("zhidao:map-mode", { detail: mode }));
    }
  }

  function set(next) {
    mode = TEXT[next] ? next : "map";
    apply();
  }

  // Вход идёт раньше обработчика showScreen, поэтому режим уже выставлен, когда экран открывается.
  document.addEventListener("click", (event) => {
    const entry = event.target.closest ? event.target.closest("button[data-map-mode], a[data-map-mode]") : null;
    if (entry) set(entry.dataset.mapMode);
  }, true);

  window.addEventListener("zhidao:screen", (event) => {
    if (event.detail !== SCREEN) set("map");
    else apply();
  });

  apply();
  window.ZhidaoMapMode = { set, get: () => mode };
}());
