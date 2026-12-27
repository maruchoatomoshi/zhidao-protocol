"use strict";

/* Подсказка-пузырь для обучения: указывает на настоящую кнопку или карточку,
   подсвечивает её рамкой и не закрывает остальной экран.

   Это общий кирпич для тренировок игр (tutorial.js), тренировки Захвата
   (capture-training.js) и экскурсии по приложению (guide.js). Сценарий сам
   решает, когда шаг сменился; пузырь только рисует его и держится рядом с
   целью, пока экран меняется, прокручивается или поворачивается.

   ZhidaoCoach.show({ target, text, step, total, talk, buttons, note,
                      quit, onQuit, host, badge, portrait })
   ZhidaoCoach.hide()

   target — CSS-селектор, элемент, функция или список селекторов (берётся
   первый видимый). Нет цели — пузырь стоит внизу экрана. Ничего не блокирует:
   рамка пропускает касания, поэтому ребёнок нажимает прямо на подсвеченное. */

(function () {
  const node = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  };

  let box = null;       // пузырь
  let ring = null;      // рамка вокруг цели
  let probe = null;     // нулевая точка: если окно-хозяин сдвигает fixed, это видно здесь
  let state = null;     // последние параметры show()
  let collapsed = false;
  let lastKey = "";
  let lastTarget = null; // чтобы прокрутить к новой цели, но не дёргать экран на каждом шаге
  let opened = false;   // раскрыт ли длинный текст («Подробнее»)
  let watcher = null;
  let frame = 0;

  const visible = (el) => {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== "hidden" && cs.display !== "none";
  };

  /* Цель — селектор, элемент, функция, объект { text, sel, exact, within } или список таковых;
     из списка берётся первая, которую сейчас видно. По тексту ищем среди кнопок:
     сценарию не нужно знать классы чужих экранов, достаточно подписи на кнопке. */
  function findTarget(spec, root) {
    if (!spec) return null;
    if (typeof spec === "function") return findTarget(spec(), root);
    if (spec instanceof Element) return visible(spec) ? spec : null;
    const scope = root || document;
    const list = Array.isArray(spec) ? spec : [spec];
    for (const one of list) {
      if (typeof one === "function" || one instanceof Element) { const hit = findTarget(one, root); if (hit) return hit; continue; }
      if (typeof one === "string") {
        for (const el of scope.querySelectorAll(one)) { if (!(box && box.contains(el)) && visible(el)) return el; }
        continue;
      }
      const want = String(one.text || "").trim().toLowerCase();
      const area = one.within ? scope.querySelector(one.within) : scope;
      if (!area) continue;
      for (const el of area.querySelectorAll(one.sel || "button")) {
        if (box && box.contains(el)) continue;
        const have = (el.textContent || "").trim().toLowerCase();
        if ((one.exact ? have === want : have.includes(want)) && visible(el)) return el;
      }
    }
    return null;
  }

  function ensure(host) {
    if (box && box.parentNode !== host) { box.remove(); ring.remove(); probe.remove(); box = ring = probe = null; }
    if (box) return;
    probe = node("i", "zc-probe");
    ring = node("div", "zc-ring");
    ring.setAttribute("aria-hidden", "true");
    box = node("aside", "zc");
    box.setAttribute("role", "region");
    box.setAttribute("aria-label", "Подсказка");
    box.setAttribute("aria-live", "polite");
    host.append(probe, ring, box);
  }

  /* Длинный текст сжимаем: первая фраза и последняя («что делать») остаются,
     середина — по кнопке «Подробнее». Явное more задаёт сам сценарий. */
  function split(text, more) {
    if (more) return [text, more, ""];
    if (text.length <= 260) return [text, "", ""];
    const parts = text.split(/(?<=[.!?»])\s+/);
    if (parts.length < 3) return [text, "", ""];
    return [parts[0], parts.slice(1, -1).join(" "), parts[parts.length - 1]];
  }

  function draw() {
    const o = state;
    box.replaceChildren();
    box.classList.toggle("is-collapsed", collapsed);
    const head = node("div", "zc-head");
    if (o.portrait) { const img = node("img", "zc-face"); img.src = o.portrait; img.alt = ""; head.append(img); }
    head.append(node("span", "zc-badge", o.badge || "ПОДСКАЗКА"));
    if (o.total) {
      head.append(node("span", "zc-step", `${o.step} из ${o.total}`));
      const dots = node("span", o.total > 8 ? "zc-bar" : "zc-dots");
      dots.setAttribute("aria-hidden", "true");
      if (o.total > 8) dots.style.setProperty("--zc-p", `${Math.round((o.step / o.total) * 100)}%`);
      else for (let i = 1; i <= o.total; i += 1) dots.append(node("i", i < o.step ? "is-done" : i === o.step ? "is-now" : ""));
      head.append(dots);
    }
    const fold = node("button", "zc-fold");
    fold.type = "button";
    fold.setAttribute("aria-expanded", String(!collapsed));
    fold.setAttribute("aria-label", collapsed ? "Показать подсказку" : "Свернуть подсказку");
    fold.textContent = collapsed ? "?" : "–";
    fold.addEventListener("click", () => { collapsed = !collapsed; draw(); place(); });
    head.append(fold);
    box.append(head);
    if (collapsed) return;
    if (o.title) box.append(node("b", "zc-title", o.title));
    const [lead, rest, tail] = split(o.text, o.more);
    box.append(node("p", "zc-text", lead));
    if (rest && opened) box.append(node("p", "zc-text zc-rest", rest));
    if (tail) box.append(node("p", "zc-text", tail));
    if (rest) {
      const more = node("button", "zc-more", opened ? "Свернуть" : "Подробнее");
      more.type = "button";
      more.setAttribute("aria-expanded", String(opened));
      more.addEventListener("click", () => { opened = !opened; draw(); place(); });
      box.append(more);
    }
    (o.talk || []).forEach(([who, line]) => {
      const row = node("p", "zc-talk");
      row.append(node("b", null, `${who}: `), document.createTextNode(`«${line}»`));
      box.append(row);
    });
    if (o.buttons && o.buttons.length) {
      const row = node("div", "zc-actions");
      o.buttons.forEach((b) => {
        const el = node("button", `zc-btn btn ${b.ghost ? "btn-secondary is-ghost" : "btn-primary"}`, b.label);
        el.type = "button";
        el.disabled = Boolean(b.disabled);
        el.addEventListener("click", b.onClick);
        row.append(el);
      });
      box.append(row);
    }
    if (o.quit || o.note) {
      const foot = node("div", "zc-foot");
      if (o.note) foot.append(node("small", null, o.note));
      if (o.quit) {
        const q = node("button", "zc-quit", o.quit);
        q.type = "button";
        q.addEventListener("click", () => { if (o.onQuit) o.onQuit(); });
        foot.append(q);
      }
      box.append(foot);
    }
  }

  function place() {
    if (!box || !state) return;
    const target = findTarget(state.target, state.root);
    // В диалоге с transform «fixed» считается от самого диалога, а не от экрана.
    const o = probe.getBoundingClientRect();
    const ox = o.left, oy = o.top;
    const host = box.parentNode;
    const inner = host !== document.body && (Math.abs(ox) > 0.5 || Math.abs(oy) > 0.5);
    const vw = inner ? host.clientWidth : document.documentElement.clientWidth;
    const vh = inner ? host.clientHeight : window.innerHeight;
    const width = Math.min(340, vw - 20);
    box.style.setProperty("--zc-w", `${width}px`);
    if (!target) {
      ring.classList.remove("is-on");
      box.dataset.side = "dock";
      box.style.removeProperty("--zc-x");
      box.style.removeProperty("--zc-ax");
      box.style.setProperty("--zc-y", "auto");
      return;
    }
    if (target !== lastTarget) { lastTarget = target; state.fresh = true; }
    let r = target.getBoundingClientRect();
    const bh = box.offsetHeight || 120;
    const top = inner ? 8 : 56;
    // Прилипшая панель с главной кнопкой тоже «низ экрана»: поверх неё не садимся.
    const bar = state.root?.querySelector(".game-actionbar");
    const bottom = bar && visible(bar) && !bar.contains(target) ? Math.min(vh - 12, bar.getBoundingClientRect().top - oy - 4) : vh - 12;
    if (state.fresh && (r.top - oy < top || r.bottom - oy > bottom - bh - 8)) {
      state.fresh = false;
      target.scrollIntoView({ block: "center", behavior: "auto" });
      r = target.getBoundingClientRect();
    }
    state.fresh = false;
    const pad = 5;
    ring.classList.add("is-on");
    ring.style.setProperty("--rx", `${Math.round(r.left - ox - pad)}px`);
    ring.style.setProperty("--ry", `${Math.round(r.top - oy - pad)}px`);
    ring.style.setProperty("--rw", `${Math.round(r.width + pad * 2)}px`);
    ring.style.setProperty("--rh", `${Math.round(r.height + pad * 2)}px`);
    // Пузырь — под целью, если снизу хватает места, иначе над ней.
    const rTop = r.top - oy, rBottom = r.bottom - oy;
    const below = rBottom + 14 + bh <= bottom;
    const above = rTop - 14 - bh >= top;
    const side = state.prefer === "above" && above ? "above" : below ? "below" : above ? "above" : "dock";
    box.dataset.side = side;
    if (side === "dock") { box.style.setProperty("--zc-y", "auto"); box.style.removeProperty("--zc-ax"); return; }
    const cx = r.left - ox + r.width / 2;
    const x = Math.max(10, Math.min(vw - width - 10, cx - width / 2));
    box.style.setProperty("--zc-x", `${Math.round(x)}px`);
    box.style.setProperty("--zc-y", `${Math.round(side === "below" ? rBottom + 12 : rTop - 12 - bh)}px`);
    box.style.setProperty("--zc-ax", `${Math.round(Math.max(18, Math.min(width - 18, cx - x)))}px`);
  }

  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; place(); });
  }

  function watch() {
    if (watcher) return;
    window.addEventListener("scroll", schedule, true);
    window.addEventListener("resize", schedule);
    watcher = new MutationObserver(schedule);
    watcher.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden", "open", "disabled"] });
  }

  function unwatch() {
    if (!watcher) return;
    window.removeEventListener("scroll", schedule, true);
    window.removeEventListener("resize", schedule);
    watcher.disconnect();
    watcher = null;
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
  }

  function show(opts) {
    const host = opts.host || document.body;
    ensure(host);
    const key = `${opts.key == null ? opts.text : opts.key}`;
    if (key !== lastKey) { collapsed = Boolean(opts.startCollapsed); opened = false; lastKey = key; }
    state = { ...opts, fresh: key !== (state && state.key) };
    lastTarget = null;
    state.key = key;
    draw();
    place();
    watch();
    // Тихая подсветка: рамка один раз «вспыхивает», когда подсказка перешла на новое место.
    ring.classList.remove("is-fresh");
    void ring.offsetWidth;
    ring.classList.add("is-fresh");
  }

  function hide() {
    unwatch();
    box?.remove();
    ring?.remove();
    probe?.remove();
    box = ring = probe = state = null;
    lastKey = "";
    collapsed = false;
    opened = false;
  }

  window.ZhidaoCoach = { show, hide, active: () => Boolean(box), find: findTarget };
})();
