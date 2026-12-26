"use strict";

/* Косметика на экране: обои, рамка профиля и звуки.

   Что надето, знает сервер; магазин (shop.js) присылает событие
   «zhidao:cosmetics», а этот файл только применяет: ставит data-wallpaper на
   <html>, data-frame на аватары и выбирает набор звуков.

   Звуки синтезируются WebAudio — ни одной чужой записи. Без купленного
   набора приложение молчит; с набором звук можно выключить в «Ещё → Звуки»,
   выбор хранится на этом устройстве. */

(function () {
  const MUTE_KEY = "zhidao.v4.sounds.muted";
  const NAMES = { snd_xiaozhi: "Голос Сяочжи", snd_flute: "Бамбуковая флейта", snd_chime: "Музыка ветра", snd_finale: "Фанфары", snd_modem: "Модем", snd_arcade: "Аркада", snd_crystal: "Кристалл" };

  // Каждое событие — короткая мелодия: [частота, длительность, форма волны].
  const PACKS = {
    snd_xiaozhi: {
      open:[[660,.06,"triangle"],[990,.06,"triangle"],[1320,.12,"triangle"]],
      rare:[[520,.06,"triangle"],[780,.06,"triangle"],[1040,.06,"triangle"],[1560,.06,"triangle"],[2080,.22,"sine"]],
      buy:[[990,.05,"triangle"],[1480,.12,"sine"]],
      win:[[880,.08,"triangle"],[1175,.08,"triangle"],[880,.06,"triangle"],[1760,.26,"sine"]],
      join:[[780,.06,"triangle"],[1175,.1,"sine"]],
      tick:[[1320,.03,"triangle"]],
    },
    snd_flute: {
      open: [[392, 0.09, "sine"], [440, 0.09, "sine"], [523, 0.18, "sine"]],
      rare: [[392, 0.09, "sine"], [523, 0.09, "sine"], [587, 0.09, "sine"], [784, 0.18, "sine"]],
      buy: [[523, 0.09, "sine"], [784, 0.18, "sine"]],
      win: [[392, 0.09, "sine"], [440, 0.09, "sine"], [523, 0.09, "sine"], [784, 0.09, "sine"], [587, 0.18, "sine"]],
      join: [[587, 0.09, "sine"], [440, 0.18, "sine"]],
      tick: [[392, 0.04, "sine"]],
    },
    snd_chime: {
      open: [[1175, 0.09, "sine"], [1760, 0.09, "sine"], [1319, 0.18, "sine"]],
      rare: [[1175, 0.09, "sine"], [1319, 0.09, "sine"], [2349, 0.09, "sine"], [1976, 0.18, "sine"]],
      buy: [[1319, 0.09, "sine"], [1976, 0.18, "sine"]],
      win: [[1175, 0.09, "sine"], [1760, 0.09, "sine"], [1319, 0.09, "sine"], [1976, 0.09, "sine"], [2349, 0.18, "sine"]],
      join: [[2349, 0.09, "sine"], [1760, 0.18, "sine"]],
      tick: [[1175, 0.04, "sine"]],
    },
    snd_finale: {
      open: [[523, 0.09, "triangle"], [659, 0.09, "triangle"], [784, 0.18, "triangle"]],
      rare: [[523, 0.09, "triangle"], [784, 0.09, "triangle"], [1047, 0.09, "triangle"], [1319, 0.18, "triangle"]],
      buy: [[784, 0.09, "triangle"], [1319, 0.18, "triangle"]],
      win: [[523, 0.09, "triangle"], [659, 0.09, "triangle"], [784, 0.09, "triangle"], [1319, 0.09, "triangle"], [1047, 0.18, "triangle"]],
      join: [[1047, 0.09, "triangle"], [659, 0.18, "triangle"]],
      tick: [[523, 0.04, "triangle"]],
    },
    snd_modem: {
      open: [[1180, 0.05, "square"], [1760, 0.05, "square"], [980, 0.09, "sawtooth"]],
      rare: [[880, 0.06, "square"], [1320, 0.06, "square"], [1760, 0.06, "square"], [2640, 0.14, "sawtooth"]],
      buy: [[2100, 0.04, "square"], [0, 0.03], [2100, 0.04, "square"]],
      win: [[660, 0.08, "sawtooth"], [990, 0.08, "sawtooth"], [1320, 0.16, "square"]],
      join: [[440, 0.05, "square"], [0, 0.05], [440, 0.05, "square"]],
      tick: [[1500, 0.03, "square"]],
    },
    snd_arcade: {
      open: [[523, 0.06, "square"], [659, 0.06, "square"], [784, 0.1, "square"]],
      rare: [[523, 0.05, "square"], [659, 0.05, "square"], [784, 0.05, "square"], [1047, 0.18, "square"]],
      buy: [[988, 0.05, "square"], [1319, 0.1, "square"]],
      win: [[784, 0.08, "square"], [784, 0.08, "square"], [1047, 0.2, "square"]],
      join: [[392, 0.05, "square"], [523, 0.08, "square"]],
      tick: [[1047, 0.03, "square"]],
    },
    snd_crystal: {
      open: [[1568, 0.12, "sine"], [2093, 0.2, "sine"]],
      rare: [[1319, 0.1, "sine"], [1760, 0.1, "sine"], [2349, 0.1, "sine"], [3136, 0.3, "sine"]],
      buy: [[2637, 0.14, "sine"]],
      win: [[1047, 0.12, "triangle"], [1568, 0.12, "triangle"], [2093, 0.28, "sine"]],
      join: [[1760, 0.08, "sine"], [2349, 0.12, "sine"]],
      tick: [[2637, 0.04, "sine"]],
    },
  };

  let pack = null;
  let audio = null;
  let muted = false;
  try { muted = localStorage.getItem(MUTE_KEY) === "1"; } catch (_) { /* хранилище недоступно — звук включён */ }

  function melody(notes) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      let at = audio.currentTime + 0.01;
      for (const [frequency, duration, wave] of notes) {
        if (frequency > 0) {
          const osc = audio.createOscillator();
          const gain = audio.createGain();
          osc.type = wave || "sine";
          osc.frequency.value = frequency;
          gain.gain.setValueAtTime(0.0001, at);
          gain.gain.exponentialRampToValueAtTime(0.12, at + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
          osc.connect(gain).connect(audio.destination);
          osc.start(at);
          osc.stop(at + duration + 0.02);
        }
        at += duration;
      }
    } catch (_) {
      // В некоторых WebView звук запрещён до жеста пользователя — просто молчим.
    }
  }

  function drawSoundSetting() {
    document.querySelectorAll("[data-sound-toggle]").forEach((button) => {
      const label = button.querySelector("[data-sound-value]");
      if (!pack) {
        label.textContent = "Нет набора";
        button.setAttribute("aria-pressed", "false");
      } else {
        label.textContent = muted ? `${NAMES[pack]} · выкл.` : NAMES[pack];
        button.setAttribute("aria-pressed", String(!muted));
      }
    });
    // Выпадающий список в окне свойств профиля (Луна-Аква). Набор выбирают,
    // надевая его в магазине, здесь — только включить или выключить.
    document.querySelectorAll("[data-sound-select]").forEach((select) => {
      const choices = pack ? [["on", NAMES[pack]], ["off", "Выключены"]] : [["", "Нет набора"]];
      select.replaceChildren(...choices.map(([value, text]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = text;
        return option;
      }));
      select.value = pack ? (muted ? "off" : "on") : "";
      select.disabled = !pack;
    });
    document.querySelectorAll("[data-sound-hint]").forEach((hint) => { hint.hidden = Boolean(pack); });
  }

  document.addEventListener("change", (event) => {
    const select = event.target.closest("[data-sound-select]");
    if (!select || !pack) return;
    muted = select.value === "off";
    try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch (_) { /* выбор живёт до перезагрузки */ }
    drawSoundSetting();
    if (!muted) window.ZhidaoSounds.play("buy");
  });

  window.ZhidaoSounds = {
    // Купленный набор звучит сам (открытие, победа, вход в комнату); звуки
    // игр (game-shell.js) не дублируют его там, где он уже есть.
    hasPack: () => Boolean(pack) && !muted,
    play(event) {
      if (window.osSoundCue19) {
        const key = document.documentElement.dataset.gameFull;
        if (!muted && !document.hidden && document.querySelector('.game-sound-toggle[data-on="1"]') && ['market','capture'].includes(key))
          window.osSoundCue19(event, key);
        return;
      }
      if (muted || !pack || !PACKS[pack][event]) return;
      melody(PACKS[pack][event]);
    },
    preview(code, event = "rare") {
      if (PACKS[code] && PACKS[code][event]) melody(PACKS[code][event]);
    },
  };

  /* Лицо игрока — инициалы на стеклянном шарике. Раньше аватар был пустым
     белым шаром, и шесть шаров за столом «Шпиона» или на подиуме ничем не
     отличались. Буквы — из того же имени, что стоит рядом, цвет — от имени
     же: один человек всегда одного цвета. Ничего не выдумано, фото нет. */
  const hueOf = (text) => {
    let hash = 0;
    for (const ch of String(text || "")) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
    return hash % 360;
  };
  window.ZhidaoAvatar = Object.freeze({
    paint(el, name, key) {
      if (!el) return el;
      const words = String(name || "").trim().split(/[\s\-]+/).filter(Boolean);
      const letters = words.slice(0, 2).map((w) => Array.from(w)[0]).join("").toUpperCase();
      if (!letters) return el;
      el.dataset.initials = letters;
      el.style.setProperty("--avatar-hue", String(hueOf(key ?? name)));
      return el;
    },
  });

  function apply(equipped) {
    const root = document.documentElement;
    if (equipped && equipped.wallpaper) root.dataset.wallpaper = equipped.wallpaper;
    else delete root.dataset.wallpaper;
    document.querySelectorAll(".profile-avatar").forEach((avatar) => {
      if (equipped && equipped.frame) avatar.dataset.frame = equipped.frame;
      else delete avatar.dataset.frame;
    });
    pack = equipped && equipped.sounds && PACKS[equipped.sounds] ? equipped.sounds : null;
    drawSoundSetting();
  }

  window.addEventListener("zhidao:cosmetics", (event) => apply(event.detail || {}));
  window.addEventListener("zhidao:auth", (event) => {
    if (!event.detail || event.detail.mode !== "authenticated") apply({});
  });

  document.querySelectorAll("[data-sound-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!pack) {
        if (typeof window.showToast === "function") window.showToast("Наборы звуков продаются на витрине магазина.");
        return;
      }
      muted = !muted;
      try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch (_) { /* выбор живёт до перезагрузки */ }
      drawSoundSetting();
      if (!muted) window.ZhidaoSounds.play("buy");
    });
  });
  drawSoundSetting();
}());
