"use strict";

/* 3D-сцены OS 1.9 для «Рынка», «Саботажа» и «Захвата кампуса»: окно, загрузка,
   камера и касания. Сами сцены -- stage19-<игра>.js, модели -- stage19-kit.js.

   Подключается только внутри окна игры, которое открывает OS 1.9 (signed.js,
   openLiveFrame). Своих запросов об игре не делает: берёт последний ответ,
   который получила сама игра (window.ZhidaoGameData, событие
   zhidao:game-data), поэтому сцена и экран под ней не расходятся.

   Нет WebGL -- остаётся обычная картинка игры. */

(function () {
  if (window.ZhidaoHero19) return;
  window.ZhidaoHero19 = true;

  const root = document.documentElement;
  const GAMES = {
    market: { window: "marketWindow", scene: "os-1.9/stage19-market.js?v=7146391e" },
    sabotage: { window: "sabotageWindow", scene: "os-1.9/stage19-sabotage.js?v=d57acc4b" },
    // Вводный экран «Захвата» сам данные не повторяет -- просим его обновиться.
    capture: { window: "captureIntro", scene: "os-1.9/stage19-capture.js?v=839428d0", again: () => window.ZhidaoCaptureIntro?.refresh() },
  };
  const KIT = "os-1.9/stage19-kit.js?v=90c27d9d";
  const AGAIN_MS = 15000;
  const INTRO_MS = 1500;
  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
    || Boolean(window.ZhidaoMotion && !window.ZhidaoMotion.enabled());

  const scripts = new Map();
  const heroes = new Map();

  function canDraw() {
    try {
      const c = document.createElement("canvas");
      return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch (_) { return false; }
  }

  function load(src) {
    if (!scripts.has(src)) {
      scripts.set(src, new Promise((resolve, reject) => {
        const tag = document.createElement("script");
        tag.src = src;
        tag.onload = resolve;
        tag.onerror = () => { scripts.delete(src); tag.remove(); reject(new Error(src)); };
        document.head.append(tag);
      }));
    }
    return scripts.get(src);
  }

  async function loadScene(key) {
    if (!window.THREE) await load("vendor/three.min.js");
    await load(KIT);
    await load(GAMES[key].scene);
  }

  const part = (tag, className) => {
    const made = document.createElement(tag);
    if (className) made.className = className;
    return made;
  };

  /* Рамка ставится сразу, с обложкой игры внутри: пока грузится 3D, правила под
     ней не прыгают; не загрузится -- так и останется обложка. */
  function frameFor(key, host) {
    const figure = part("figure", `hero19 hero19-${key}`);
    const banner = host.querySelector(":scope > .game-banner");
    const cover = banner?.cloneNode();
    if (cover) { cover.className = "hero19-cover"; cover.alt = ""; }
    const caption = part("figcaption");
    const main = part("b");
    const note = part("small");
    caption.append(main, note);
    if (cover) figure.append(cover);
    figure.append(caption);
    host.querySelector(".case-titlebar").after(figure);
    host.classList.add("has-hero19");
    return { figure, cover, main, note };
  }

  const clockText = (at) => new Date(at).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Shanghai" });

  /* Крупная карточка слова по касанию предмета в сцене. */
  function wordCard(figure) {
    const card = part("button", "hero19-card");
    card.type = "button";
    card.hidden = true;
    const zh = part("b");
    zh.lang = "zh-Hans";
    const pinyin = part("i");
    pinyin.lang = "zh-Latn";
    const ru = part("strong");
    const facts = part("small");
    card.append(zh, pinyin, ru, facts);
    figure.append(card);
    let timer = 0;
    const hide = () => { card.hidden = true; clearTimeout(timer); };
    card.addEventListener("click", hide);
    return {
      hide,
      show(info) {
        zh.textContent = info.zh;
        pinyin.textContent = info.pinyin || "";
        ru.textContent = info.ru;
        facts.textContent = (info.lines || []).filter(Boolean).join(" · ");
        card.hidden = false;
        card.classList.remove("is-in");
        void card.offsetWidth;   // анимация появления -- заново при каждом касании
        card.classList.add("is-in");
        clearTimeout(timer);
        timer = setTimeout(hide, 8000);
        window.ZhidaoSounds?.play("join");
      },
    };
  }

  function mount(key, { figure, cover, main, note }) {
    const T = window.THREE;
    const canvas = part("canvas");
    canvas.setAttribute("aria-hidden", "true");

    let renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
    } catch (_) { return null; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;   // тени -- раз в несколько кадров: движется мало
    let shadowIn = 0;

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(36, 1.4, 0.1, 120);
    scene.add(new T.HemisphereLight(0xbfd8ff, 0x35204a, 0.72));
    const moon = new T.DirectionalLight(0xfff0dc, 0.95);
    moon.position.set(3.5, 7, 5);
    moon.castShadow = true;
    moon.shadow.mapSize.set(1024, 1024);
    Object.assign(moon.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 22 });
    moon.shadow.bias = -0.0006;
    moon.shadow.normalBias = 0.025;
    const rim = new T.DirectionalLight(0x6fa8ff, 0.6);
    rim.position.set(-5, 3.5, -6);
    scene.add(moon, rim);

    let built = null;
    built = window.Scenes19[key](window.Kit19(T), scene, camera, () => { if (built) apply(); });
    const home = camera.position.clone();
    const aim = new T.Vector3();
    camera.getWorldDirection(aim);
    const target = home.clone().add(aim.multiplyScalar(home.length()));

    cover?.remove();
    figure.prepend(canvas);
    const card = wordCard(figure);

    let turn = 0;
    let press = null;
    let size = "";
    let since = null;   // начало «прилёта» камеры

    function fit() {
      const w = figure.clientWidth;
      const h = figure.clientHeight;
      if (!w || !h) return false;
      if (size !== `${w}x${h}`) {
        size = `${w}x${h}`;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // Узкий экран: чуть отступаем, чтобы сцена не обрезалась по бокам.
        // Низкий широкий кадр: сцене может понадобиться свой наименьший угол по высоте.
        camera.fov = Math.max(built.fov || 36, 2 * Math.atan(Math.tan(18 * Math.PI / 180) * Math.max(1, built.aspect / camera.aspect)) * 180 / Math.PI);
        camera.updateProjectionMatrix();
      }
      return true;
    }

    function draw(ms) {
      if (!fit()) return;
      const still = calm();
      const t = still ? 0 : ms / 1000;
      if (since === null) since = ms;
      const p = still ? 1 : Math.min(1, Math.max(0, (ms - since) / INTRO_MS));
      const far = (1 - p) ** 3;
      const angle = turn + Math.sin(t * 0.25) * built.sway - far * 0.6;
      const reach = 1 + far * 0.55;
      const dx = (home.x - target.x) * reach;
      const dz = (home.z - target.z) * reach;
      camera.position.set(target.x + dx * Math.cos(angle) + dz * Math.sin(angle), home.y + far * 2.2, target.z - dx * Math.sin(angle) + dz * Math.cos(angle));
      camera.lookAt(target);
      built.frame(t);
      if (shadowIn <= 0) { renderer.shadowMap.needsUpdate = true; shadowIn = 6; }
      shadowIn -= 1;
      renderer.render(scene, camera);
    }

    /* Касание: ближайший к пальцу предмет, в пределах пальца. */
    function pick(x, y) {
      const box = canvas.getBoundingClientRect();
      const spot = new T.Vector3();
      let best = null;
      let reach = 46;
      built.picks().forEach((item) => {
        [item.at, item.also].forEach((at) => {
          if (!at) return;
          spot.copy(at).project(camera);
          const d = Math.hypot(((spot.x + 1) / 2) * box.width - (x - box.left), ((1 - spot.y) / 2) * box.height - (y - box.top));
          if (d < reach) { reach = d; best = item; }
        });
      });
      if (best) card.show(best.card);
      else card.hide();
    }

    canvas.addEventListener("pointerdown", (e) => { press = { x: e.clientX, y: e.clientY, last: e.clientX, moved: false }; });
    canvas.addEventListener("pointermove", (e) => {
      if (!press) return;
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) press.moved = true;
      if (!press.moved) return;
      turn = Math.max(-1.2, Math.min(1.2, turn + (e.clientX - press.last) * 0.008));
      press.last = e.clientX;
      draw(performance.now());
    });
    canvas.addEventListener("pointerup", (e) => {
      if (press && !press.moved) pick(e.clientX, e.clientY);
      press = null;
    });
    ["pointercancel", "pointerleave"].forEach((n) => canvas.addEventListener(n, () => { press = null; }));

    /* Ответ игры: при обрыве связи сцена остаётся с последним кадром и его временем. */
    function apply() {
      const entry = window.ZhidaoGameData?.[key];
      if (entry) {
        const text = built.update(entry.data);
        if (text !== null) { main.textContent = text; card.hide(); shadowIn = 0; }
        note.textContent = entry.offline
          ? `Нет связи · показано на ${clockText(entry.at)}`
          : [built.note, built.picks().length ? built.hint : ""].filter(Boolean).join(" · ");
      }
      draw(performance.now());
    }

    let raf = 0;
    let last = 0;
    let again = 0;
    let seen = true;
    let open = false;
    const host = figure.parentElement;
    let entering = 0;
    function loop(ms) {
      raf = requestAnimationFrame(loop);
      if (ms - last < 33) return;   // 30 кадров: телефону хватает, батарея цела
      last = ms;
      draw(ms);
    }
    function run() {
      cancelAnimationFrame(raf);
      clearInterval(again);
      raf = again = 0;
      if (!open || !seen || document.hidden) return;
      apply();
      if (GAMES[key].again) again = setInterval(GAMES[key].again, AGAIN_MS);
      if (!calm()) raf = requestAnimationFrame(loop);
    }
    new IntersectionObserver((entries) => {
      seen = entries[entries.length - 1].isIntersecting;
      run();
    }).observe(figure);
    document.addEventListener("visibilitychange", run);
    return {
      apply() { if (open) apply(); },
      show(on) {
        if (on === open) return;
        open = on;
        clearTimeout(entering);
        host.classList.toggle("enter19", on);
        // Карточки «въезжают» только при открытии: при обновлениях игры ничего не мигает.
        if (on) { since = null; entering = setTimeout(() => host.classList.remove("enter19"), 1100); } else card.hide();
        run();
      },
    };
  }

  async function sync() {
    const key = root.dataset.gameFull;
    heroes.forEach((hero, name) => { if (hero && name !== key) hero.show(false); });
    if (!GAMES[key]) return;
    if (!heroes.has(key)) {
      const host = document.getElementById(GAMES[key].window);
      if (!host || !canDraw()) return;
      heroes.set(key, null);
      const parts = frameFor(key, host);
      try {
        await loadScene(key);
        heroes.set(key, mount(key, parts));
      } catch (error) {
        console.error(error);
        return;   // остаётся рамка с обложкой
      }
    }
    if (heroes.get(key) && root.dataset.gameFull === key) heroes.get(key).show(true);
  }

  window.addEventListener("zhidao:game-data", (event) => heroes.get(event.detail)?.apply());
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-game-full"] });
  sync();
})();
