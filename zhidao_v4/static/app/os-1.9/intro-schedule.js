"use strict";

/* Какая заставка играет сегодня — пара к intro.js.

   Решение пользователя 2026-12-07: поездка 3–18 января 2027. Первые семь
   дней — «В · Штамп» (3–9 января), следующие — «Б · Загрузка» (с 10
   января, восемь дней по 17-е; 18 января, день отъезда, остаётся за «Б»).
   До начала поездки и при любой ошибке играет «Штамп».

   Решение принимается на устройстве, без запроса к серверу: заставка
   стоит до входа, когда сезона ещё не знают. Поэтому даты — здесь, а не в
   сезоне. Сдвинется поездка — правится только SCHEDULE.

   День считается как у витрины и дневника: по времени Хайнаня (UTC+8) и
   с началом в 07:00. Часы телефона и его часовой пояс значения не имеют:
   берётся только мгновение времени, а не «местная дата» устройства.

   Файл грузится в <head> до intro.js (без defer) и не ходит в сеть. В Node
   его тоже можно подключить (tests/test_app_intro.py). */

(function (root) {
  const SCENES = ["stamp", "boot"];
  const DEFAULT_SCENE = "stamp";
  // from — первый сезон-день сцены (включительно), по порядку возрастания.
  const SCHEDULE = [
    { from: "2027-01-03", scene: "stamp" },
    { from: "2027-01-10", scene: "boot" },
  ];
  const UTC_OFFSET_H = 8;   // Хайнань, Asia/Shanghai: летнего времени нет
  const DAY_START_H = 7;    // сезон-день начинается в 07:00

  // Сезон-день мгновения в виде «ГГГГ-ММ-ДД». Время Хайнаня минус 7 часов —
  // это UTC плюс 1 час, откуда и берётся календарная дата.
  function seasonDay(nowMs) {
    const shifted = new Date(nowMs + (UTC_OFFSET_H - DAY_START_H) * 3600000);
    return shifted.toISOString().slice(0, 10);
  }

  function pick(nowMs) {
    try {
      const day = seasonDay(nowMs);
      let scene = DEFAULT_SCENE;
      for (const entry of SCHEDULE) if (day >= entry.from) scene = entry.scene;
      return SCENES.includes(scene) ? scene : DEFAULT_SCENE;
    } catch (err) {
      return DEFAULT_SCENE;
    }
  }

  const api = Object.freeze({ pick, seasonDay, SCENES, SCHEDULE, DEFAULT_SCENE });
  root.ZhidaoIntroSchedule = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
