"use strict";

/* Внутри Telegram: развернуть на весь экран и не закрываться свайпом вниз (иначе игры закрываются случайно).
   Входа через Telegram здесь нет — только эти просьбы к клиенту. Имена событий — как в официальном
   telegram-web-app.js. В обычном браузере и в MAX моста нет, и файл ничего не делает. */
(function () {
  const bridge = window.TelegramWebviewProxy, desktop = window.external;
  const send = bridge ? (type, data) => bridge.postEvent(type, JSON.stringify(data))
    : desktop && "notify" in desktop ? (type, data) => desktop.notify(JSON.stringify({ eventType: type, eventData: data }))
    : null;
  if (!send) return;
  try {
    send("web_app_ready", "");
    send("web_app_expand", "");
    send("web_app_setup_swipe_behavior", { allow_vertical_swipe: false });
  } catch (error) { /* старый клиент: приложение работает и без этого */ }
}());
