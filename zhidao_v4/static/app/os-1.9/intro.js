"use strict";

/* Заставка при запуске — пара к intro.css и intro-schedule.js.

   Две сцены (решение пользователя 2026-12-07, расписание — в
   intro-schedule.js):
   - «stamp» («В · Штамп»): маршрут на бумаге, пин у 18°19′N, штамп 到了!
     с ударом, затем логотип;
   - «boot» («Б · Загрузка»): терминал, блочный индикатор, экран
     схлопывается в точку, логотип собирается пикселями, приложение
     раскрывается кругом.

   Подключается в <head> обычным (не defer) скриптом: решение «играть или
   нет» принимается до первой отрисовки, иначе приложение мелькнуло бы под
   заставкой. Решение — атрибут data-intro на <html> (inline-стили запрещены
   политикой безопасности; атрибуты и CSSOM — нет, поэтому разметка сцен
   строится здесь, а геометрия ставится через element.style):

   - "stamp" | "boot" — показать эту сцену: один раз за запуск
     (sessionStorage), только при включённых анимациях и без системного
     ограничения движения;
   - нет атрибута — заставки нет, приложение открывается сразу.

   Предпросмотр: ?intro=stamp или ?intro=boot играет нужную сцену в любой
   день и не запоминает «уже видел»; ?introSpeed=0.3 замедляет её втрое.

   Сцена ждёт, пока загрузятся логотип и шрифты (не дольше LOAD_LIMIT_MS):
   если сеть медленная, заставка тихо уступает приложению, а не держит его.
   Касание или клавиша пропускают. В конце логотип улетает туда, где он
   виден в приложении: в шапку или на экран входа. Хореография каждой
   сцены записана временем в миллисекундах от старта — читается сверху вниз.
   Звуки сцен — intro-sound.js (синтез, молчат без разрешения браузера).
   Всё это только косметика: ни запроса, ни решения за сервер. */

(function () {
  const SEEN_KEY = "zhidao.os.intro-seen";
  const LOAD_LIMIT_MS = 1500;
  const root = document.documentElement;
  const Kit = window.ZhidaoKit;
  const Schedule = window.ZhidaoIntroSchedule;
  const Sound = window.ZhidaoIntroSound;
  const query = new URLSearchParams(location.search);
  const forced = Schedule && Schedule.SCENES.includes(query.get("intro")) ? query.get("intro") : "";
  const K = 1 / (Math.min(Math.max(parseFloat(query.get("introSpeed")) || 1, 0.1), 1));

  function shouldPlay() {
    try {
      if (!forced && !document.currentScript?.hasAttribute('data-replay') && sessionStorage.getItem(SEEN_KEY)) return false;
      if (localStorage.getItem("zhidao.v4.motion") === "off") return false;
    } catch (err) {
      /* Хранилище недоступно — показать можно, запомнить нельзя. */
    }
    return !matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  if (!shouldPlay()) {
    const drop = () => document.getElementById("appIntro")?.remove();
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", drop, { once: true });
    else drop();
    return;
  }
  const sceneName = forced || (Schedule ? Schedule.pick(Date.now()) : "stamp");
  root.dataset.intro = sceneName;
  if (!forced) { try { sessionStorage.setItem(SEEN_KEY, "1"); } catch (err) { /* см. выше */ } }

  // Логотип начинает грузиться сразу, ещё до разбора <body>, — и только
  // когда заставка действительно будет играть.
  const preload = document.createElement("link");
  preload.rel = "preload"; preload.as = "image"; preload.type = "image/webp"; preload.href = "./assets/intro/logo.webp";
  document.head.append(preload);

  /* ——— пружины: motion-kit.js, а без него — близкая кубическая кривая ——— */
  function spr(stiffness, damping) {
    if (Kit && Kit.spring) { const s = Kit.spring({ stiffness, damping }); return { easing: s.easing, ms: s.duration }; }
    return { easing: "cubic-bezier(.34, 1.56, .64, 1)", ms: 520 };
  }

  /* ——— обвязка анимаций одного запуска ——— */
  let anims = [], timers = [], raf = 0;
  function an(node, keyframes, { sp, d, delay = 0, ease, fill = "backwards" } = {}) {
    let dur = d, easing = ease || "ease-out";
    if (sp) { const s = spr(sp[0], sp[1]); dur = d || s.ms; easing = ease || s.easing; }
    const a = node.animate(keyframes, { duration: dur * K, delay: delay * K, easing, fill });
    anims.push(a);
    return a;
  }
  const at = (ms, fn) => timers.push(setTimeout(fn, ms * K));
  function cancelAll() { anims.forEach((a) => a.cancel()); anims = []; timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); }
  const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  function visible(el) {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > innerHeight) return null;
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return hit && (hit === el || el.contains(hit) || hit.closest(".app-intro")) ? r : null;
  }
  // Куда лететь: логотип на экране входа, пока он открыт, иначе — в шапке.
  function target() {
    const gate = document.getElementById("authGate");
    const onGate = gate && !gate.hidden && getComputedStyle(gate).display !== "none";
    return visible(onGate ? gate.querySelector(".auth-logo") : document.querySelector("#hub img"));
  }

  function start() {
    const intro = document.getElementById("appIntro");
    if (!intro) { delete root.dataset.intro; return; }
    const W = intro.clientWidth, H = intro.clientHeight;
    const S = Math.min(W * 0.78, H * 0.46, 340), LY = H * 0.42;
    intro.style.setProperty("--ai-s", S + "px");
    intro.style.setProperty("--ai-ly", LY + "px");
    const bg = add("ai-bg ai-bg-" + sceneName, intro);
    const stage = add("ai-stage", intro);
    let done = false, leaving = false, scene = null;
    // Звук сцены (intro-sound.js): молчит, если выключен или не разрешён браузером.
    const voice = Sound ? Sound.session({ scene: sceneName, k: K }) : null;

    function add(cls, parent, tag = "div", html = "") {
      const n = document.createElement(tag);
      n.className = cls;
      if (html) n.innerHTML = html;
      parent.append(n);
      return n;
    }
    function logo() {
      const box = add("ai-logo", stage);
      const final = new Image();
      final.src = "./assets/intro/logo.webp"; final.alt = ""; final.className = "ai-final"; final.decoding = "async";
      box.append(final);
      const sheen = add("ai-sheen", box);
      return { box, final, sheen };
    }
    function hello(tone, zh, py) {
      const h = add("ai-hello ai-tone-" + tone, stage);
      h.style.top = `${LY + S / 2 + 22}px`;
      const row = add("ai-zh", h);
      row.lang = "zh-Hans";
      [...zh].forEach((c) => { add("", row, "span").textContent = c; });
      add("ai-py", h).textContent = py;
      return h;
    }
    function helloIn(h, delay) {
      [...h.querySelectorAll(".ai-zh span")].forEach((s, i) => {
        an(s, [{ opacity: 0, transform: `translateY(26px) scale(.6) rotate(${i ? 9 : -9}deg)` }, { opacity: 1, transform: "none" }], { sp: [320, 17], delay: delay + i * 90, fill: "both" });
      });
      an(h.querySelector(".ai-py"), [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { d: 360, delay: delay + 260, fill: "both" });
    }
    const sheen = (p, delay) => an(p.sheen, [{ backgroundPosition: "130% 0" }, { backgroundPosition: "-30% 0" }], { d: 700, delay, ease: "cubic-bezier(.4,0,.2,1)" });
    const swap = (p, delay) => an(p.final, [{ opacity: 0 }, { opacity: 1 }], { d: 140, delay, ease: "linear" });

    /* ——— В · Штамп ——— */
    function sceneStamp() {
      const NS = "http://www.w3.org/2000/svg";
      add("ai-grid", bg);
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "ai-route"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("aria-hidden", "true");
      stage.append(svg);
      const d = `M -20 ${H * .94} C ${W * .32} ${H * .87}, ${W * .02} ${H * .73}, ${W * .3} ${H * .67} C ${W * .62} ${H * .6}, ${W * .96} ${H * .6}, ${W * .84} ${H * .5} C ${W * .74} ${H * .43}, ${W * .6} ${LY + 90}, ${W * .5} ${LY}`;
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", d); path.setAttribute("pathLength", "1"); path.setAttribute("class", "ai-route-line");
      const mask = document.createElementNS(NS, "mask");
      mask.id = "ai-route-mask"; mask.setAttribute("maskUnits", "userSpaceOnUse");
      mask.setAttribute("x", -60); mask.setAttribute("y", 0); mask.setAttribute("width", W + 120); mask.setAttribute("height", H);
      const reveal = document.createElementNS(NS, "path");
      reveal.setAttribute("d", d); reveal.setAttribute("pathLength", "1"); reveal.setAttribute("class", "ai-route-reveal");
      mask.append(reveal); svg.append(mask, path);
      path.setAttribute("mask", "url(#ai-route-mask)");
      an(svg, [{ opacity: 1 }, { opacity: 1 }], { d: 1, fill: "both" });
      an(reveal, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { d: 780, delay: 120, ease: "cubic-bezier(.45,.05,.3,1)", fill: "both" });
      an(svg, [{ opacity: 1 }, { opacity: 0 }], { d: 300, delay: 1250, fill: "forwards" });

      // Координата катится вверх: 00°00′N → 18°19′N.
      const co = add("ai-coord", stage);
      const num = document.createTextNode("00°00′N");
      co.append(num);
      add("", co, "small").textContent = "КУРС · 航线";
      const t0 = performance.now() + 120 * K, dur = 780 * K, pad = (n) => String(n).padStart(2, "0");
      const tick = (now) => {
        const q = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - Math.pow(1 - q, 3);
        num.nodeValue = `${pad(Math.round(18 * e))}°${pad(Math.round(19 * e))}′N`;
        if (q < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      an(co, [{ opacity: 0, translate: "0 8px" }, { opacity: 1, translate: "0 0" }], { d: 300, delay: 60, fill: "both" });
      an(co, [{ opacity: 1 }, { opacity: 0 }], { d: 260, delay: 1250, fill: "forwards" });

      // Пин падает в точку прибытия.
      const pin = add("ai-pin", stage, "div", `<svg viewBox="0 0 34 44" width="34" height="44" aria-hidden="true"><defs><radialGradient id="ai-pin-grad" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#bff3ff"/><stop offset=".55" stop-color="#087ee8"/><stop offset="1" stop-color="#0754ae"/></radialGradient></defs><path d="M17 43 C 6 29 2 23 2 16 A15 15 0 0 1 32 16 C 32 23 28 29 17 43Z" fill="url(#ai-pin-grad)" stroke="#fff" stroke-width="2"/><circle cx="17" cy="16" r="5.5" fill="#fff"/></svg>`);
      an(pin, [{ opacity: 0, transform: "translateY(-70px) scale(1.15,.9)" }, { opacity: 1, transform: "none" }], { sp: [380, 15], delay: 760, fill: "both" });
      an(pin, [{ opacity: 1 }, { opacity: 0 }], { d: 120, delay: 920, fill: "forwards" });
      [0, 140].forEach((o) => { const r = add("ai-ring", stage); an(r, [{ opacity: .6, transform: "scale(.4)" }, { opacity: 0, transform: "scale(4.2)" }], { d: 700, delay: 800 + o, ease: "ease-out", fill: "forwards" }); });

      // Штамп: замах — удар — отдача.
      const st = add("ai-stamp", stage, "div", `<svg viewBox="0 0 200 200" width="100%" height="100%" aria-hidden="true"><defs>
        <filter id="ai-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2 1.8" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>
        <path id="ai-arc-top" d="M 24 100 a 76 76 0 1 1 152 0"/><path id="ai-arc-bottom" d="M 14 100 a 86 86 0 0 0 172 0"/></defs>
        <g filter="url(#ai-rough)" fill="currentColor" stroke="currentColor">
          <circle cx="100" cy="100" r="94" fill="none" stroke-width="5"/><circle cx="100" cy="100" r="67" fill="none" stroke-width="2"/>
          <text font-family="Courier New,monospace" font-weight="700" font-size="14.5" letter-spacing="4.2" stroke="none"><textPath href="#ai-arc-top" startOffset="50%" text-anchor="middle">ZHIDAO PROTOCOL</textPath></text>
          <text font-family="Courier New,monospace" font-weight="700" font-size="13.5" letter-spacing="3.2" stroke="none" dominant-baseline="hanging"><textPath href="#ai-arc-bottom" startOffset="50%" text-anchor="middle">HAINAN · 海南 ·</textPath></text>
          <text x="100" y="120" text-anchor="middle" lang="zh-Hans" font-family="PingFang SC,Noto Sans SC,Microsoft YaHei,sans-serif" font-weight="700" font-size="46" stroke="none">到了!</text>
          <path d="M58 132 H142" stroke-width="2" fill="none"/>
          <text x="100" y="150" text-anchor="middle" font-family="Trebuchet MS,sans-serif" font-weight="700" font-size="13" letter-spacing="3" stroke="none">ПРИБЫЛИ</text>
        </g>
        <text x="100" y="72" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="12" letter-spacing="3" fill="currentColor">dào le</text></svg>`);
      an(st, [{ opacity: 0, transform: "scale(2.4) rotate(-14deg)", filter: "blur(6px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { sp: [900, 38], delay: 1000, fill: "both" });
      an(st, [{ opacity: 1 }, { opacity: 0, transform: "scale(1.1)", filter: "blur(3px)" }], { d: 260, delay: 1450, fill: "forwards" });
      const ink = add("ai-ink", stage);
      an(ink, [{ opacity: .6, transform: "scale(.96)" }, { opacity: 0, transform: "scale(1.45)" }], { d: 520, delay: 1110, ease: "ease-out", fill: "forwards" });
      const F = rng(9);
      for (let i = 0; i < 9; i++) {
        const f = add("ai-fleck", stage), ang = F() * 6.283, r0 = S * .48, r1 = S * (.58 + F() * .22), sz = 3 + F() * 5;
        f.style.left = `${W / 2}px`; f.style.top = `${LY}px`; f.style.width = f.style.height = `${sz}px`; f.style.margin = `${-sz / 2}px`;
        an(f, [{ opacity: .9, translate: `${Math.cos(ang) * r0}px ${Math.sin(ang) * r0}px` }, { opacity: 0, translate: `${Math.cos(ang) * r1}px ${Math.sin(ang) * r1}px` }], { d: 420, delay: 1110, ease: "ease-out", fill: "forwards" });
      }
      // Удар: экран вздрагивает, телефон — тоже (где вибрация разрешена).
      an(stage, [{ translate: "0 0" }, { translate: "-3px 3px" }, { translate: "3px -2px" }, { translate: "-2px 1px" }, { translate: "0 0" }], { d: 170, delay: 1110, ease: "linear", fill: "none" });
      at(1110, () => { try { if (!Kit || Kit.on()) navigator.vibrate && navigator.vibrate(18); } catch (err) { /* без вибрации */ } });

      const p = logo();
      an(p.box, [{ opacity: 0, transform: "scale(.55)" }, { opacity: 1, transform: "none" }], { sp: [300, 17], delay: 1500 });
      sheen(p, 1750);
      const h = hello("sky", "欢迎", "huānyíng · Добро пожаловать");
      helloIn(h, 1650);
      return { logo: p.box, leaveAt: 2250, fade: [h], iris: false };
    }

    /* ——— Б · Загрузка ——— */
    function sceneBoot() {
      const crt = add("ai-crt", stage);
      const lines = [["hd", "ZHIDAO PROTOCOL  v4 // HAINAN", 0], ["", "> поиск сети .......... <em>ок</em>", 220], ["", "> загрузка сезона ..... <em>ок</em>", 440], ["", "> <u>你好</u>, путешественник", 660]];
      const lns = lines.map(([c, t]) => {
        const n = add("ai-ln " + c, crt, "span", t);
        const u = n.querySelector("u"); if (u) u.lang = "zh-Hans";
        return n;
      });
      const prog = add("ai-prog", crt);
      for (let i = 0; i < 16; i++) add("", prog, "i");
      an(crt, [{ opacity: 1 }, { opacity: 1 }], { d: 1, fill: "both" });
      // Экран схлопывается в линию, затем в точку.
      an(crt, [{ transform: "scaleY(1)", filter: "brightness(1)" }, { transform: "scale(1.02,.012)", filter: "brightness(3)", offset: .7 }, { transform: "scale(0,.012)", filter: "brightness(6)" }], { d: 340, delay: 1250, ease: "cubic-bezier(.6,0,.9,.5)", fill: "both" });
      lns.forEach((l, i) => {
        const n = [...l.textContent].length;
        an(l, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { d: 16 * n + 90, delay: 80 + lines[i][2], ease: `steps(${n},end)`, fill: "both" });
      });
      [...prog.children].forEach((b, i) => an(b, [{ opacity: 0, transform: "scaleY(.2)" }, { opacity: 1, transform: "none" }], { d: 90, delay: 700 + i * 32, ease: "steps(2,end)", fill: "both" }));
      const dot = add("ai-dot", stage);
      an(dot, [{ opacity: 0, transform: "scale(.02)" }, { opacity: 1, transform: "scale(.28)", offset: .3 }, { opacity: 0, transform: "scale(1.15)" }], { d: 520, delay: 1480, fill: "both" });
      // Логотип из пикселей — волной от центра.
      const N = 6, tiles = add("ai-tiles", stage), R = rng(3);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const t = add("", tiles, "i");
        t.style.backgroundPosition = `${x / (N - 1) * 100}% ${y / (N - 1) * 100}%`;
        const dist = Math.hypot(x - (N - 1) / 2, y - (N - 1) / 2) / ((N - 1) * .7071), dl = 1540 + dist * 230 + R() * 70;
        an(t, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "none" }], { sp: [330, 17], delay: dl, fill: "both" });
        an(t, [{ opacity: 0 }, { opacity: 1, offset: .5 }, { opacity: .4, offset: .62 }, { opacity: 1 }], { d: 220, delay: dl, ease: "steps(4,end)", fill: "both" });
      }
      const p = logo();
      swap(p, 1850); sheen(p, 1900);
      an(tiles, [{ opacity: 1 }, { opacity: 0 }], { d: 1, delay: 2000, fill: "forwards" });
      an(dot, [{ opacity: 0 }, { opacity: 0 }], { d: 1, delay: 2000, fill: "forwards" });
      const h = hello("dark", "你好", "nǐ hǎo, путешественник");
      helloIn(h, 1800);
      return { logo: p.box, leaveAt: 2400, fade: [h], iris: true };
    }

    /* ——— уход: логотип летит на своё место, сцена растворяется ——— */
    function finish() {
      if (done) return;
      done = true;
      if (voice) voice.end();
      cancelAll();
      intro.remove();
      delete root.dataset.intro;
    }

    // Круглое «окно» из заставки в приложение. Радиус — зарегистрированное
    // свойство (иначе градиент не анимируется); где регистрации нет —
    // обычное растворение.
    let irisReady = false;
    try {
      if (window.CSS && CSS.registerProperty) {
        CSS.registerProperty({ name: "--ai-r", syntax: "<length>", inherits: false, initialValue: "0px" });
        irisReady = true;
      }
    } catch (err) { irisReady = Boolean(window.CSS && CSS.registerProperty); }

    function leave(fast) {
      if (done || leaving || !scene) return;
      leaving = true;
      if (voice) { if (fast) voice.stop(); else voice.leave(); }
      timers.forEach(clearTimeout); timers = [];
      if (fast) { anims.forEach((a) => a.cancel()); anims = []; cancelAnimationFrame(raf); }
      intro.classList.add("is-leaving");
      const box = scene.logo, from = box.getBoundingClientRect(), to = !fast && target();
      const glide = spr(190, 22), duration = fast ? 260 : Math.min(glide.ms, 900);
      let flight;
      if (to) {
        const dx = to.left + to.width / 2 - (from.left + from.width / 2);
        const dy = to.top + to.height / 2 - (from.top + from.height / 2);
        const k = to.width / from.width;
        flight = box.animate([{ transform: "none" }, { transform: `translate(${dx}px, ${dy}px) scale(${k})` }], { duration: duration * K, easing: glide.easing, fill: "forwards" });
        box.animate([{ opacity: 1 }, { opacity: 1, offset: .75 }, { opacity: 0 }], { duration: duration * K, fill: "forwards" });
      } else {
        flight = box.animate([{ transform: "none", opacity: 1 }, { transform: "scale(.86)", opacity: 0 }], { duration: (fast ? 260 : 560) * K, easing: "cubic-bezier(.4, 0, 1, 1)", fill: "forwards" });
      }
      scene.fade.forEach((n) => n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220 * K, fill: "forwards" }));
      const cx = from.left + from.width / 2, cy = from.top + from.height / 2;
      if (scene.iris && irisReady) {
        bg.classList.add("ai-iris");
        bg.style.setProperty("--ai-cx", cx + "px"); bg.style.setProperty("--ai-cy", cy + "px");
        bg.animate([{ "--ai-r": "0px" }, { "--ai-r": Math.hypot(W, H) + "px" }], { duration: (fast ? 300 : 760) * K, delay: (fast ? 0 : 60) * K, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" });
      } else {
        bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: (fast ? 200 : 360) * K, delay: (fast ? 0 : 120) * K, fill: "forwards" });
      }
      flight.finished.then(finish, finish);
      setTimeout(finish, ((fast ? 300 : 900) + 500) * K);   // страховка, если анимация не отчиталась
    }

    function run() {
      if (done || intro.classList.contains("is-running")) return;
      intro.classList.add("is-running");
      if (voice) voice.play();
      scene = sceneName === "boot" ? sceneBoot() : sceneStamp();
      at(scene.leaveAt, () => leave(false));
    }

    // Касание до готовности сцены — просто без заставки; после — быстрый уход.
    const skip = () => { if (scene) leave(true); else finish(); };
    intro.addEventListener("pointerdown", skip);
    addEventListener("keydown", skip, { once: true });

    // Ждём логотип и шрифты сцены: заставка с недогруженным логотипом или
    // с мигающим шрифтом хуже, чем её отсутствие. Сцену строим заранее, а
    // играть начинаем, когда всё готово, — иначе первые кадры были бы пустыми.
    const probe = new Image();
    probe.src = "./assets/intro/logo.webp";
    const wanted = sceneName === "boot"
      ? ['400 15px "Courier New"', '700 15px "Courier New"', '400 13px "Trebuchet MS"']
      : ['700 15px "Courier New"', '700 13px "Trebuchet MS"'];
    const fontReady = document.fonts && document.fonts.load
      ? Promise.all(wanted.map((f) => document.fonts.load(f, "ZHIDAO поиск сети ПРИБЫЛИ ок").catch(() => null)))
      : Promise.resolve();
    const ready = Promise.all([(probe.decode ? probe.decode() : Promise.resolve()).catch(() => null), fontReady]);
    const limit = new Promise((resolve) => setTimeout(() => resolve("late"), LOAD_LIMIT_MS));
    Promise.race([ready.then(() => "ok"), limit]).then((result) => {
      if (done) return;
      if (result === "ok") run();
      else { scene = { logo: stage, fade: [] }; leave(true); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
