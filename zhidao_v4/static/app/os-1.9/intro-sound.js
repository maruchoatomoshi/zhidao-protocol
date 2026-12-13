"use strict";

/* Звуки заставки — пара к intro.js. У каждой сцены свой звук.

   Синтез WebAudio, ни одной записи. Это отдельный голос заставки, не набор
   из магазина (cosmetics.js, ZhidaoSounds): заставка идёт до входа и до
   того, как известно, что на игроке надето.

   - «stamp»: бумага и чернила — карандаш по маршруту, тиканье счётчика
     координат, падение пина, глухой удар штампа, колокольчики логотипа;
   - «boot»: терминал — набор строк, ступенчатый индикатор, выключение
     экрана, пинг, арпеджио плиток, аккорд логотипа, «раскрытие» кругом.

   Правила тишины: звук молчит, если игрок его выключил (тот же флаг, что
   в «Ещё → Звуки»), вкладка скрыта, нет WebAudio или браузер не разрешил
   звук без касания (так бывает при первом запуске: тогда сцена просто
   беззвучна — ничего не ждём и не играем с опозданием). ?introSound=off
   выключает звук при предпросмотре. Громкость небольшая, поверх ставится
   компрессор: заставка не должна пугать в тихом классе.

   Время каждого голоса записано в миллисекундах от старта сцены — это те
   же метки, что в intro.js; сдвинули кадр там — сдвиньте звук здесь. */

(function (root) {
  const MUTE_KEY = "zhidao.v4.sounds.muted";
  const MASTER = 0.6;

  const keys = (start, n) => Array.from({ length: n }, (_, i) => [start + i * 40, "key", { i }]);
  const steps = (n, start, gap, name, extra) => Array.from({ length: n }, (_, i) => [start + i * gap, name, { i, ...(extra ? extra(i) : {}) }]);

  // [мс от старта, голос, параметры]
  const CUES = {
    stamp: [
      [120, "scratch"],
      ...steps(15, 120, 52, "count"),
      [780, "drop"], [900, "land"],
      [1110, "thud"],
      [1500, "bell", { f: 659, g: 0.2 }], [1650, "bell", { f: 988, g: 0.15 }],
      [1750, "sheen"],
    ],
    boot: [
      ...keys(80, 12), ...keys(300, 12), ...keys(520, 12), ...keys(740, 12),
      ...steps(16, 700, 32, "bar"),
      [1250, "crt"], [1480, "ping"],
      ...[1047, 1319, 1568, 1760, 2093, 2637].map((f, i) => [1540 + i * 55, "pluck", { f }]),
      [1800, "hi"], [1850, "chord"],
    ],
  };
  // Звук ухода сцены (логотип летит на место): стартует в момент leave().
  const LEAVE = { stamp: "swish", boot: "open" };

  const env = (g, t, peak, attack, dur) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  };

  /* ——— голоса: два кирпичика — тон и шум ——— */
  function tone(E, t, { type = "sine", f0, f1, dur, gain, attack = 0.004 }) {
    const o = E.ctx.createOscillator(), g = E.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, gain, attack, dur);
    o.connect(g).connect(E.out);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function noise(E, t, { type = "bandpass", f0, f1, q = 1, dur, gain, attack = 0.01 }) {
    const s = E.ctx.createBufferSource(), f = E.ctx.createBiquadFilter(), g = E.ctx.createGain();
    s.buffer = E.noise; s.loop = true;
    f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, gain, attack, dur);
    s.connect(f).connect(g).connect(E.out);
    s.start(t, (t * 7.31) % 0.5); s.stop(t + dur + 0.03);
  }
  const bell = (E, t, f, g, dur = 0.7) => [[1, 1], [2.76, 0.32], [5.4, 0.1]].forEach(([m, a]) => tone(E, t, { f0: f * m, dur: dur / (m > 1 ? 1.6 * m / 2 : 1), gain: g * a }));

  const VOICES = {
    // — Штамп —
    scratch: (E, t) => noise(E, t, { f0: 1800, f1: 3600, q: 1.2, dur: 0.78, gain: 0.05, attack: 0.12 }),
    count: (E, t, p) => { tone(E, t, { f0: 900 + p.i * 60, dur: 0.02, gain: 0.05 }); noise(E, t, { type: "highpass", f0: 4200, dur: 0.014, gain: 0.06, attack: 0.002 }); },
    drop: (E, t) => tone(E, t, { f0: 520, f1: 140, dur: 0.16, gain: 0.2 }),
    land: (E, t) => tone(E, t, { f0: 180, f1: 90, dur: 0.09, gain: 0.18 }),
    thud: (E, t) => {
      tone(E, t, { f0: 110, f1: 40, dur: 0.34, gain: 0.55, attack: 0.003 });
      noise(E, t, { type: "lowpass", f0: 600, dur: 0.12, gain: 0.3, attack: 0.002 });
      noise(E, t, { f0: 3000, q: 0.9, dur: 0.06, gain: 0.1, attack: 0.002 });
    },
    bell: (E, t, p) => bell(E, t, p.f, p.g),
    sheen: (E, t) => noise(E, t, { f0: 2500, f1: 6000, q: 2, dur: 0.7, gain: 0.04, attack: 0.2 }),
    swish: (E, t) => noise(E, t, { f0: 800, f1: 300, q: 0.8, dur: 0.35, gain: 0.08, attack: 0.04 }),
    // — Загрузка —
    key: (E, t, p) => tone(E, t, { type: "square", f0: 2200 + ((p.i * 7919) % 5) * 180, dur: 0.012, gain: 0.04, attack: 0.002 }),
    bar: (E, t, p) => tone(E, t, { type: "triangle", f0: 500 + p.i * 55, dur: 0.024, gain: 0.07, attack: 0.003 }),
    crt: (E, t) => {
      tone(E, t, { type: "sawtooth", f0: 900, f1: 50, dur: 0.34, gain: 0.14, attack: 0.01 });
      noise(E, t, { type: "highpass", f0: 3000, dur: 0.1, gain: 0.08, attack: 0.002 });
    },
    ping: (E, t) => tone(E, t, { f0: 3136, dur: 0.25, gain: 0.12, attack: 0.002 }),
    pluck: (E, t, p) => tone(E, t, { type: "triangle", f0: p.f, dur: 0.12, gain: 0.08, attack: 0.003 }),
    hi: (E, t) => tone(E, t, { f0: 400, f1: 800, dur: 0.09, gain: 0.08 }),
    chord: (E, t) => [523, 659, 784, 1047].forEach((f, i) => bell(E, t + i * 0.012, f, 0.1, 0.9)),
    open: (E, t) => {
      noise(E, t, { f0: 300, f1: 2400, q: 0.8, dur: 0.6, gain: 0.12, attack: 0.15 });
      tone(E, t, { f0: 220, f1: 880, dur: 0.6, gain: 0.06, attack: 0.1 });
    },
  };

  function noiseBuffer(ctx) {
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), data = buf.getChannelData(0);
    let seed = 12345;
    for (let i = 0; i < data.length; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; data[i] = seed / 2147483648 - 1; }
    return buf;
  }

  // Расставляет голоса сцены на часах аудио: t0 — момент старта сцены,
  // k — замедление предпросмотра. Что уже прошло — пропускает.
  function schedule(ctx, out, scene, { t0 = ctx.currentTime, k = 1 } = {}) {
    const E = { ctx, out, noise: noiseBuffer(ctx) }, now = ctx.currentTime;
    (CUES[scene] || []).forEach(([ms, name, params]) => {
      const t = t0 + ms * k / 1000;
      if (t >= now - 0.005 && VOICES[name]) VOICES[name](E, Math.max(t, now), params || {});
    });
    return E;
  }

  /* ——— один запуск заставки ——— */
  function session({ scene, k = 1 }) {
    try {
      if (new URLSearchParams(location.search).get("introSound") === "off") return null;
      if (localStorage.getItem(MUTE_KEY) === "1") return null;
    } catch (err) { /* без хранилища звук включён */ }
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC || root.document.hidden) return null;
    let ctx;
    try { ctx = new AC(); } catch (err) { return null; }
    const master = ctx.createGain(), comp = ctx.createDynamicsCompressor();
    master.gain.value = MASTER;
    master.connect(comp); comp.connect(ctx.destination);
    let live = true, E = null, startedAt = 0, closing = 0;
    const running = () => live && ctx.state === "running";
    const close = (wait) => { clearTimeout(closing); closing = setTimeout(() => { try { ctx.close(); } catch (err) { /* уже закрыт */ } }, wait); };

    return {
      play() {
        startedAt = performance.now();
        const go = () => {
          if (!running()) return;
          E = schedule(ctx, master, scene, { t0: ctx.currentTime - (performance.now() - startedAt) / 1000, k });
        };
        if (ctx.state === "running") go();
        else { try { ctx.resume().then(go, () => {}); } catch (err) { /* молчим */ } }
      },
      leave() {
        if (!running() || !LEAVE[scene]) return;
        VOICES[LEAVE[scene]]({ ctx, out: master, noise: (E && E.noise) || noiseBuffer(ctx) }, ctx.currentTime + 0.01, {});
      },
      // Пропуск касанием: звук гаснет за 80 мс, без щелчка.
      stop() {
        if (!live) return;
        live = false;
        try { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.08); } catch (err) { /* уже закрыт */ }
        close(250);
      },
      // Сцена доиграла: даём хвосту (колокольчик, «раскрытие») договорить.
      end() { if (live) { live = false; close(1500); } },
    };
  }

  const api = { CUES, LEAVE, VOICES: Object.keys(VOICES), schedule, session, MASTER };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.ZhidaoIntroSound = api;
}(typeof window !== "undefined" ? window : null));
