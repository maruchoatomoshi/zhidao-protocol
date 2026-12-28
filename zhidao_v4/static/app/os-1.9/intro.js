"use strict";

/* Заставка ZHIDAO OS 1.9 — в духе включения Windows 7 (просьба пользователя
   2026-12-28). Чёрный экран, четыре огонька слетаются в центр, вспышка —
   логотип, потом голубое сияние с «欢迎 / Добро пожаловать» и рабочий стол.

   Главное правило: картинка идёт по часам музыки. Каждый кадр — чистая
   функция времени t (секунды от начала мелодии), а t берётся у самого звука
   (session.play() в sound19.js). Подтормозил телефон — кадр пропустится, но
   вспышка всё равно придётся на свою ноту. Нет звука (выключен, канал музыки
   на нуле, браузер не разрешил без касания) — те же тайминги по таймеру.

   NOTES — удары нот в audio19/boot.mp3, измерены по записи. Поменяли мелодию —
   надо перемерить и поправить здесь.

   Показ — один раз за запуск (sessionStorage), касание или клавиша пропускают,
   при выключенных анимациях и «уменьшить движение» заставки нет. Атрибут
   data-intro на <html> ставится до первой отрисовки, чтобы приложение не
   мелькнуло. ?intro=1 играет заставку всегда, ?introAt=2.2 замораживает кадр. */

(function () {
  //        четыре огонька          вспышка     «欢迎»      рабочий стол открыт
  const NOTES = {
    boot:  { lights: [0.65, 1.00, 1.40, 1.70], merge: 2.15, hello: 2.50, end: 4.0 },
    dawn:  { lights: [0.55, 1.25, 1.65, 2.07], merge: 2.47, hello: 2.95, end: 4.6 },
    prism: { lights: [0.20, 0.45, 0.75, 1.00], merge: 1.25, hello: 2.50, end: 4.0 },
  };
  const COLORS = [[255, 92, 70], [70, 226, 130], [255, 200, 60], [60, 176, 255]];
  const SEEN_KEY = "zhidao.os.intro-seen", LOAD_LIMIT_MS = 2000, OUT = 0.75;
  const root = document.documentElement, query = new URLSearchParams(location.search);
  const forced = query.has("intro"), frozen = parseFloat(query.get("introAt"));
  const replay = document.currentScript?.hasAttribute("data-replay");

  function shouldPlay() {
    try {
      if (!forced && !replay && sessionStorage.getItem(SEEN_KEY)) return false;
      if (localStorage.getItem("zhidao.v4.motion") === "off") return false;
    } catch (err) { /* Хранилище недоступно — показать можно, запомнить нельзя. */ }
    return !matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  if (!shouldPlay()) {
    const drop = () => document.getElementById("appIntro")?.remove();
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", drop, { once: true });
    else drop();
    return;
  }
  root.dataset.intro = "lights";
  if (!forced) { try { sessionStorage.setItem(SEEN_KEY, "1"); } catch (err) { /* см. выше */ } }
  const picture = new Image();
  picture.src = "./assets/intro/logo.webp"; picture.alt = "";

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ramp = (t, a, b) => clamp((t - a) / (b - a));
  const soft = (q) => q * q * (3 - 2 * q);
  const out = (q) => 1 - Math.pow(1 - q, 3);
  const back = (q) => 1 + 2.2 * Math.pow(q - 1, 3) + 1.2 * Math.pow(q - 1, 2);

  function glow(rgb) {
    const c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = c.height = 128;
    const f = g.createRadialGradient(64, 64, 0, 64, 64, 64), [r, gr, b] = rgb;
    f.addColorStop(0, "#fff"); f.addColorStop(.1, "rgba(255,255,255,.95)");
    f.addColorStop(.22, `rgba(${r},${gr},${b},.75)`); f.addColorStop(.5, `rgba(${r},${gr},${b},.2)`);
    f.addColorStop(1, `rgba(${r},${gr},${b},0)`);
    g.fillStyle = f; g.fillRect(0, 0, 128, 128);
    return c;
  }

  function start() {
    const intro = document.getElementById("appIntro");
    if (!intro) { delete root.dataset.intro; return; }
    const add = (cls, parent, tag = "div", text = "") => {
      const n = document.createElement(tag);
      n.className = cls; n.textContent = text; parent.append(n);
      return n;
    };
    const night = add("ai-night", intro), sky = add("ai-sky", intro);
    const canvas = add("ai-canvas", intro, "canvas"), g = canvas.getContext("2d");
    const starting = add("ai-starting", intro);
    add("", starting, "b", "Запуск ZHIDAO");
    add("", starting, "span", "海南 · Хайнань 2027").lang = "zh-Hans";
    const logo = add("ai-logo", intro);
    logo.append(picture);
    const sheen = add("ai-sheen", logo);
    const hello = add("ai-hello", intro);
    add("ai-zh", hello, "div", "欢迎").lang = "zh-Hans";
    const line = add("ai-line", hello), ring = add("ai-ring", line, "i");
    add("", line, "span", "Добро пожаловать");

    let W, H, S, X, Y;
    function measure() {
      const k = Math.min(devicePixelRatio || 1, 2);
      W = intro.clientWidth; H = intro.clientHeight;
      S = Math.min(W * .62, H * .38, 300); X = W / 2; Y = H * .42;
      canvas.width = W * k; canvas.height = H * k;
      g.setTransform(k, 0, 0, k, 0, 0);
      intro.style.setProperty("--ai-s", S + "px");
      intro.style.setProperty("--ai-y", Y + "px");
    }
    measure();
    addEventListener("resize", measure);

    const session = window.ZhidaoIntroSound?.session?.() || null;
    const cue = NOTES[session?.theme] || NOTES.boot;
    const sprites = COLORS.map(glow), white = glow([190, 235, 255]);
    const dot = (img, x, y, r, a) => {
      if (a <= 0 || r <= 0) return;
      g.globalAlpha = Math.min(1, a);
      g.drawImage(img, x - r, y - r, r * 2, r * 2);
    };

    // Огонёк влетает из-за края, кружит с остальными и по спирали падает в центр.
    function spot(i, t) {
      const born = cue.lights[i] - .45, far = Math.hypot(W, H) * .56, orbit = S * .52;
      const fly = out(ramp(t, born, cue.lights[i] + .12)), fall = ramp(t, cue.lights[3], cue.merge);
      const r = (far + (orbit - far) * fly) * (1 - fall * fall * fall);
      const a = i * Math.PI / 2 - 2.5 + 2.1 * t + 5.5 * fall * fall;
      return [X + Math.cos(a) * r, Y + Math.sin(a) * r * .82 + Math.sin(t * 3 + i * 2) * S * .03 * (1 - fall)];
    }

    function lights(t) {
      for (let i = 0; i < 4; i++) {
        const note = cue.lights[i];
        if (t < note - .45) continue;
        const shown = ramp(t, note - .45, note - .1), gone = 1 - ramp(t, cue.merge, cue.merge + .12);
        const beat = t < note ? 0 : Math.exp(-(t - note) * 5);
        for (let n = 36; n > 0; n--) {
          const [x, y] = spot(i, t - n * .007);
          dot(sprites[i], x, y, S * .1 * (1 - n / 44), .11 * (1 - n / 37) * shown * gone);
        }
        const [x, y] = spot(i, t);
        dot(sprites[i], x, y, S * (.15 + .3 * beat), (.6 + .4 * beat) * shown * gone);
      }
    }

    // Сияние: широкие мягкие лучи, как на экране приветствия.
    function beams(t, a) {
      for (let i = 0; i < 4; i++) {
        const y = H * (.3 + i * .16), sway = Math.sin(t * .9 + i * 1.7) * H * .05;
        g.globalAlpha = a * (.1 + .035 * i);
        g.beginPath();
        g.moveTo(-20, y + H * .16 + sway);
        g.bezierCurveTo(W * .3, y - H * .1, W * .65, y + H * .2 - sway, W + 20, y - H * .16);
        g.lineTo(W + 20, y - H * .02);
        g.bezierCurveTo(W * .7, y + H * .26 - sway, W * .3, y + H * .02, -20, y + H * .2 + sway);
        g.fillStyle = i % 2 ? "#7fe9ff" : "#d9fbff";
        g.fill();
      }
    }

    function draw(t) {
      const { merge, hello: hi, end } = cue, leave = soft(ramp(t, end - OUT, end));
      const bloom = ramp(t, merge, hi + .35), day = soft(ramp(t, merge + .05, hi + .25));
      night.style.opacity = 1 - leave;
      sky.style.opacity = day * (1 - leave);
      starting.style.opacity = soft(ramp(t, 0, .4)) * (1 - ramp(t, merge - .15, merge + .1));
      canvas.style.opacity = 1 - leave;

      g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = "lighter";
      if (day > 0) beams(t, day);
      if (t < merge + .15) lights(t);
      if (t >= merge) {
        const age = t - merge, hit = Math.exp(-age * 4.5);
        dot(white, X, Y, S * (.7 + 2.4 * out(clamp(age / .5))), hit);
        const breath = .5 + .5 * Math.sin((t - hi) * 2.6);
        sprites.forEach((s, i) => {   // четыре цвета остаются ореолом за логотипом
          const a = i * Math.PI / 2 - .8 + age * .35, r = S * .3 * out(clamp(age / .6));
          dot(s, X + Math.cos(a) * r, Y + Math.sin(a) * r, S * .72, (.2 + .07 * breath) * bloom * (1 - .45 * day));
        });
        g.globalAlpha = hit * .8;
        g.lineWidth = 2.5; g.strokeStyle = "#c9f6ff";
        g.beginPath(); g.arc(X, Y, S * (.4 + 1.5 * out(clamp(age / .8))), 0, 7); g.stroke();
      }

      const born = ramp(t, merge - .03, merge + .42);
      logo.style.opacity = clamp(born * 4) * (1 - leave);
      logo.style.transform = `scale(${(born ? .7 + .3 * back(born) : .7) + .1 * leave})`;
      logo.style.filter = t > merge && t < merge + .7 ? `brightness(${1 + 2.2 * Math.exp(-(t - merge) * 7)})` : "";
      sheen.style.backgroundPosition = `${130 - 160 * soft(ramp(t, hi, hi + .7))}% 0`;
      const h = out(ramp(t, hi - .04, hi + .4));
      hello.style.opacity = h * (1 - ramp(leave, 0, .7));
      hello.style.transform = `translateY(${18 * (1 - h)}px)`;
      ring.style.transform = `rotate(${Math.round(t * 330)}deg)`;
      if (leave > 0) intro.classList.add("is-leaving");
    }

    let done = false, raf = 0, clock = null, from = 0, begun = false;
    function finish() {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      removeEventListener("resize", measure);
      removeEventListener("keydown", skip);
      intro.remove();
      if (root.dataset.intro) delete root.dataset.intro;
    }
    function skip() {
      if (done) return;
      session?.stop();
      done = true; cancelAnimationFrame(raf);
      removeEventListener("keydown", skip);
      intro.classList.add("is-leaving");
      const fade = intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" });
      const drop = () => { done = false; finish(); };
      fade.finished.then(drop, drop);
    }
    function frame(now) {
      if (done) return;
      let t = (now - from) / 1000;
      const heard = clock?.();
      // Звук — ведущий: расхождение больше кадра сразу выбираем.
      if (heard != null && Math.abs(heard - t) > .02) { from = now - heard * 1000; t = heard; }
      if (t >= cue.end) return finish();
      draw(Math.max(0, t));
      raf = requestAnimationFrame(frame);
    }
    async function run() {
      if (done || begun) return;
      begun = true;
      if (Number.isFinite(frozen)) return draw(frozen);
      clock = await session?.play() || null;
      if (done) return;
      from = performance.now();
      raf = requestAnimationFrame(frame);
      setTimeout(finish, cue.end * 1000 + 2500);   // страховка: заставка не должна запереть приложение
    }

    intro.addEventListener("pointerdown", skip);
    addEventListener("keydown", skip);
    draw(0);
    // Сначала загрузка картинки и мелодии, потом старт — вместе. Не успели за
    // две секунды: без мелодии играем молча, без логотипа уступаем приложению.
    const wait = (p) => Promise.race([Promise.resolve(p).then(() => true, () => false), new Promise((r) => setTimeout(r, LOAD_LIMIT_MS, false))]);
    Promise.all([wait(picture.decode()), wait(session?.ready())]).then(([seen]) => seen ? run() : skip());
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
