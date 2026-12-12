"use strict";

/* Главная: баннер «Окно в Хайнань» следит за временем на острове.

   Часы Хайнаня -- это пояс Asia/Shanghai (UTC+8, без перехода на летнее время),
   не пояс телефона: человек в Москве или в самолёте видит тот день, который
   сейчас за окном кампуса. Ещё в баннере — счётчик дня поездки (3–18 января 2027). Меняются только оформление (небо: утро, день, вечер,
   ночь), приветствие в заголовке и строка «координаты · время». Данных с сервера
   нет, ничего не выдумано. */

(function () {
  const card = document.querySelector(".journey-card");
  const title = document.getElementById("scheduleTitle");
  if (!card) return;
  const index = card.querySelector(".journey-index span");
  const COORDS = index ? index.textContent.trim() : "";

  const sky = document.createElement("span");
  sky.className = "journey-sky";
  sky.setAttribute("aria-hidden", "true");
  card.prepend(sky);

  // Поездка 3–18 января 2027 (16 дней) — день считается по дате на Хайнане.
  const TRIP_START = Date.UTC(2027, 0, 3), TRIP_DAYS = 16;
  const dayChip = document.createElement("span");
  dayChip.className = "journey-day";
  if (index) index.after(dayChip);

  const HELLO = { dawn: "Доброе утро", day: "Добрый день", evening: "Добрый вечер", night: "Доброй ночи" };

  function hainanTime() {
    try {
      const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Shanghai", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      return { h: Number(parts.find((p) => p.type === "hour").value) % 24, m: Number(parts.find((p) => p.type === "minute").value) };
    } catch (_) {
      const shifted = new Date(Date.now() + (new Date().getTimezoneOffset() + 480) * 60000);
      return { h: shifted.getHours(), m: shifted.getMinutes() };
    }
  }

  const phaseOf = (h, m) => {
    const t = h + m / 60;
    if (t >= 5 && t < 8) return "dawn";
    if (t >= 8 && t < 17) return "day";
    if (t >= 17 && t < 19.5) return "evening";
    return "night";
  };

  function paintDay() {
    const hainan = new Date(Date.now() + 8 * 3600 * 1000);
    const today = Date.UTC(hainan.getUTCFullYear(), hainan.getUTCMonth(), hainan.getUTCDate());
    const n = Math.round((today - TRIP_START) / 86400000) + 1;
    dayChip.hidden = n > TRIP_DAYS;
    dayChip.textContent = n < 1 ? `ДО ПОЕЗДКИ ${1 - n} ДН.` : `ДЕНЬ ${n} / ${TRIP_DAYS}`;
  }

  let lastPhase = "";
  function paint() {
    const { h, m } = hainanTime();
    const phase = phaseOf(h, m);
    if (phase !== lastPhase) {
      lastPhase = phase;
      card.dataset.phase = phase;
      if (title) {
        const br = document.createElement("br");
        title.replaceChildren(document.createTextNode(`${HELLO[phase]},`), br, document.createTextNode("путешественник"));
      }
    }
    paintDay();
    if (index) {
      const coords = document.createElement("span");
      coords.className = "journey-coords";
      coords.textContent = `${COORDS} · `;
      index.replaceChildren(coords, `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} 海南`);
    }
  }

  paint();
  setInterval(paint, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) paint(); });
})();
