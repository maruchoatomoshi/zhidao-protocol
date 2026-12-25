"use strict";

/* Контрабанда — сцена таможни в 3D (smuggle-scene.css).

   Когда таможенник выносит решение по сумке, поверх окна игры проигрывается
   ролик на ~10 секунд: сумка на ленте, весы, рентген, прилавок, штамп. Касание
   в любом месте (или Esc) пропускает ролик.

   Сцена собрана из CSS-3D без библиотек: кубики с шестью гранями, камера
   сама подъезжает к весам, сканеру и прилавку. Всё, что рисуется, берётся
   только из того, что сервер и так показывает всем за столом: заявление
   купца, решение, взятка, конфискованное, штраф. Накладной весов и чужих карт
   здесь нет: если таможенник пропустил сумку, зрителю не говорим, что
   в ней было. Для вскрытой сумки вес выводится из конфискованного.

   Стили задаются из JS через element.style (CSP запрещает style= в разметке).
   Без полного режима движения и при prefers-reduced-motion ролика нет. */

(function () {
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const full = () => document.documentElement.dataset.motion === "full" && !reduced();

  const shade = (hex, f) => {
    const h = hex.replace("#", "");
    const c = [0, 2, 4].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * f))));
    return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  };
  const P = "s3-";
  const mk = (tag, cls, css, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls.split(" ").filter(Boolean).map((c) => P + c).join(" ");
    if (css) n.style.cssText = css;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  };
  // Подпись грани: строка или {cls, text}.
  const lab = (v) => {
    if (!v) return null;
    if (typeof v === "string") return document.createTextNode(v);
    return mk("span", v.cls, "", v.text);
  };

  function face(css, content) {
    const f = mk("i", "f", css);
    const l = lab(content);
    if (l) f.append(l);
    return f;
  }

  function box(o) {
    const { x = 0, y = 0, z = 0, w, d, h, color, cls = "", label, front, right, fs = 11, tc = "#fff", inner = [] } = o;
    const top = shade(color, 1.18), fr = shade(color, 0.92), rt = shade(color, 0.62), lf = shade(color, 0.7), bk = shade(color, 0.75);
    const el = mk("div", `bx ${cls}`, `left:${x}px;top:${y}px;width:${w}px;height:${d}px;transform:translateZ(${z}px)`);
    const txt = `color:${tc};font-size:${fs}px`;
    el.append(
      face(`width:${w}px;height:${d}px;transform:translateZ(${h}px);background:${top};${txt}`, label),
      face(`width:${w}px;height:${h}px;top:${d - h}px;transform-origin:0 100%;transform:rotateX(-90deg);background:${fr};${txt}`, front),
      face(`width:${w}px;height:${h}px;top:0;transform:rotateX(90deg);background:${bk}`),
      face(`width:${h}px;height:${d}px;left:${w - h}px;transform-origin:100% 0;transform:rotateY(90deg);background:${rt};${txt}`, right),
      face(`width:${h}px;height:${d}px;left:0;transform:rotateY(-90deg);background:${lf}`),
    );
    inner.forEach((n) => n && el.append(n));
    return el;
  }

  function grp(x, y, z, cls, kids) {
    const g = mk("div", `gp ${cls}`, `left:${x}px;top:${y}px;${z === null ? "" : `transform:translateZ(${z}px)`}`);
    (kids || []).forEach((n) => n && g.append(n));
    return g;
  }
  const shadow = (x, y, w, d) => grp(x, y, 0.4, "sh", [mk("i", "f shd", `width:${w}px;height:${d}px`)]);

  function person(x, y, o) {
    const k = 1.3;
    const r = (v) => Math.round(v * k * 10) / 10;
    const kids = [
      box({ x: r(2), y: r(3), w: r(5), d: r(5), h: r(14), color: o.leg }),
      box({ x: r(9), y: r(3), w: r(5), d: r(5), h: r(14), color: o.leg }),
      box({ x: 0, y: r(1), z: r(14), w: r(16), d: r(10), h: r(18), color: o.body, cls: "torso" }),
      box({ x: r(-5), y: r(3), z: r(18), w: r(5), d: r(5), h: r(14), color: o.body, cls: "armL" }),
      box({ x: r(16), y: r(3), z: r(18), w: r(5), d: r(5), h: r(14), color: o.body, cls: "armR" }),
    ];
    const head = grp(r(2), 0, r(32), "head", [
      box({ w: r(12), d: r(12), h: r(12), color: o.skin, front: { cls: "face", text: "• •" }, fs: 9, tc: "#2a1a10" }),
      box({ x: r(-1), y: r(-1), z: r(10), w: r(14), d: r(14), h: r(4), color: o.hat }),
      o.visor ? box({ x: -1, y: 17, z: 13, w: 18, d: 5, h: 1, color: o.hat }) : null,
    ]);
    kids.push(head);
    if (o.bubbles) {
      kids.push(grp(r(-2), r(10), r(50), "bubble", [["qm", "?"], ["ex", "!"], ["ck", "✓"]].map(([c, t]) => {
        const b = mk("i", `f bub ${c}`, "width:16px;height:16px;top:-16px;left:0;transform-origin:0 100%;transform:rotateX(-90deg)", t);
        return b;
      })));
    }
    return [shadow(x - 4, y - 2, r(26), r(18)), grp(x, y, 0, `ppl ${o.cls}`, kids)];
  }

  // --- сборка мира -------------------------------------------------------------------------

  const CONTRA = {
    disc: { color: "#16161c", tc: "#ff7a7a", w: 16, d: 9, h: 2 },
    floppy: { color: "#33415c", tc: "#9fd0ff", w: 12, d: 12, h: 2 },
    pearl: { color: "#d8c6e6", tc: "#5a3a6a", w: 9, d: 9, h: 6 },
    phone: { color: "#2d3342", tc: "#7af0ff", w: 9, d: 14, h: 3 },
  };
  const LEGAL = { mango: "#e8c040", coconut: "#7a5230", tea: "#3f9d5a", rice: "#d9d2b8" };
  const LEGAL_TC = { mango: "#5a3a00", rice: "#3a3320" };
  const SLOTS = [[3, 3], [16, 3], [29, 3], [3, 16], [16, 16], [29, 16]];

  function buildWorld(s) {
    const W = [];
    W.push(mk("div", "floor"));
    W.push(box({ x: 205, y: -26, w: 56, d: 56, h: 1, color: "#1f6b46", cls: "mat", label: "ВЫХОД", tc: "#c9ffdf" }));
    W.push(box({ x: -200, y: -22, w: 260, d: 54, h: 30, color: "#394559", cls: "belt",
      inner: [mk("i", "f beltsurf", "width:260px;height:54px;transform:translateZ(30.5px)")] }));
    W.push(box({ x: -132, y: -18, z: 30, w: 46, d: 46, h: 4, color: "#7c8796", cls: "scalepad" }));
    s.lcd = mk("i", "f lcd", "width:58px;height:22px;top:-22px;left:0;transform-origin:0 100%;transform:rotateX(-90deg)", "-- кг");
    W.push(grp(-136, 32.6, 6, "lcdgp", [s.lcd]));
    W.push(shadow(-40, -38, 34, 30), shadow(-40, 32, 34, 30));
    W.push(box({ x: -34, y: -34, w: 14, d: 14, h: 78, color: "#27456f", cls: "pillar" }));
    W.push(box({ x: -34, y: 36, w: 14, d: 14, h: 78, color: "#27456f", cls: "pillar" }));
    W.push(box({ x: -36, y: -36, z: 78, w: 18, d: 90, h: 14, color: "#1d3557", cls: "beam", right: { cls: "rt90", text: "蓝喜海关 · BlueJoy" }, fs: 10, tc: "#9fe8ff" }));
    W.push(box({ x: -33, y: -4, z: 92, w: 10, d: 10, h: 8, color: "#cccccc", cls: "beacon" }));
    W.push(grp(-28, -20, 30, "scanplane", [mk("i", "f scanf", "width:48px;height:56px;left:0;top:0;transform:rotateY(-90deg)")]));
    W.push(box({ x: 62, y: -44, w: 100, d: 112, h: 30, color: "#4d3b2c", cls: "counter",
      inner: [mk("i", "f ctop", "width:100px;height:112px;transform:translateZ(30.5px)")] }));
    W.push(box({ x: 142, y: -34, z: 30, w: 16, d: 28, h: 4, color: "#222222", cls: "mon" }));
    W.push(box({ x: 74, y: 10, z: 30.6, w: 50, d: 30, h: 1, color: "#f1ead2", cls: "slip" }));
    // Мелкая надпись на документе — часть картинки; читаемый вердикт — крупный в HUD.
    W.push(grp(77, 15, 31.8, "mark mk-pass", [mk("i", "f mkf", "width:44px;height:20px;font-size:6.5px", "ПРОПУЩЕНО")]));
    W.push(grp(77, 15, 31.8, "mark mk-bad", [mk("i", "f mkf", "width:44px;height:20px;font-size:6.5px", "ЗАДЕРЖАНО")]));
    W.push(grp(112, 38, 60, "stamp", [box({ w: 16, d: 16, h: 4, color: "#8a1f2c", cls: "stbase" }), box({ x: 3, y: 3, z: 4, w: 10, d: 10, h: 16, color: "#c9a35a", cls: "sth" })]));
    W.push(box({ x: 132, y: 14, z: 30, w: 26, d: 26, h: 10, color: "#7a1f26", cls: "bin", label: "ИЗЪЯТО", fs: 7, tc: "#ffd3d3" }));
    const bub = true;
    W.push(...person(172, -36, { body: "#2159c9", leg: "#1b2742", skin: "#e8b98f", hat: "#14203f", cls: "officer", visor: true, bubbles: bub }));
    W.push(...person(-228, -10, { body: "#e08a2c", leg: "#5a4636", skin: "#d9a77a", hat: "#e8cf7a", cls: "merchant" }));
    W.push(box({ x: -300, y: -140, w: 640, d: 6, h: 100, color: "#13213a", cls: "wall", front: { cls: "neon", text: "海关 · CUSTOMS · BlueJoy" }, fs: 20, tc: "#7ff6ff" }));
    W.push(box({ x: -290, y: -108, w: 84, d: 36, h: 46, color: "#c76a2a", cls: "cont", front: "BlueJoy 蓝喜", fs: 10, tc: "#ffe9cf" }));
    W.push(box({ x: -280, y: -104, z: 46, w: 62, d: 30, h: 30, color: "#2a6fc7", cls: "cont", front: "货运 CARGO", fs: 9, tc: "#d8ecff" }));
    W.push(box({ x: -262, y: 34, w: 24, d: 22, h: 18, color: "#9a7040", cls: "crate", label: "货", front: "货" }));
    W.push(box({ x: -236, y: 38, w: 22, d: 20, h: 14, color: "#8a6238", cls: "crate", label: "茶", front: "茶", fs: 10 }));
    W.push(box({ x: -258, y: 38, z: 18, w: 18, d: 18, h: 14, color: "#a87a46", cls: "crate", label: "米", front: "米", fs: 10 }));
    W.push(box({ x: 215, y: -80, w: 18, d: 18, h: 56, color: "#4b638a", cls: "lamp" }));
    W.push(box({ x: 212, y: -83, z: 56, w: 24, d: 24, h: 6, color: "#ffe9a8", cls: "lampc" }));
    W.push(box({ x: -196, y: 36, w: 252, d: 3, h: 1, color: "#d9b02e", cls: "hazard" }));
    W.push(grp(118, 44, 33, "sparks", [1, 2, 3, 4, 5, 6].map((i) => box({ w: 3, d: 3, h: 3, color: "#ffd36b", cls: `sp sp${i}` }))));
    // сумка: основание, крышка с ремнём и товары внутри
    const items = s.items.map((it, i) => {
      const [sx, sy] = SLOTS[i];
      if (it.legal) {
        return box({ x: sx, y: sy, w: 11, d: 11, h: 8, color: LEGAL[it.code] || "#e8c040", cls: `gd g${i + 1}`, label: it.mark, tc: LEGAL_TC[it.code] || "#fff", fs: 11 });
      }
      const c = CONTRA[it.code] || CONTRA.phone;
      return box({ x: sx, y: sy, w: c.w, d: c.d, h: c.h, color: c.color, cls: `gd bad g${i + 1}`, label: it.mark, tc: c.tc, fs: 9 });
    });
    const lid = grp(0, 0, null, "lid", [box({ w: 44, d: 30, h: 6, color: "#14a0b0", cls: "lidbox", inner: [box({ x: 16, y: -1, z: 6, w: 12, d: 32, h: 2, color: "#0a6b76", cls: "strap" })] })]);
    const bag = grp(0, 0, 0, "bag", [
      box({ w: 44, d: 30, h: 20, color: "#14a0b0", cls: "bagbase", front: s.tag, fs: 10 }),
      grp(0, 0, 20, "goodsgp", items), lid,
    ]);
    W.push(grp(0, 0, null, "bagpos", [bag]));
    W.push(grp(-215, -4, 45, "coins", [0, 1, 2].map((i) => box({ w: 7, d: 7, h: 2, color: "#ffd36b", cls: `coin c${i}` }))));
    return W;
  }

  // --- данные ролика из решения -------------------------------------------------------------

  function plan(data) {
    const { good, d } = data;
    const decl = good(data.declared.declared) || { zh: "?", ru: "", weight: 0 };
    const count = data.declared.count;
    const conf = (d.confiscated || []).map((code) => good(code)).filter(Boolean);
    const type = d.kind === "hacked" ? "hack" : d.kind === "pass" ? (d.bribe > 0 ? "bribe" : "pass") : d.honest ? "mistake" : "caught";
    const mark = (g) => (g.zh || "?").slice(0, 1);
    const items = [];
    const legalN = type === "caught" ? Math.max(0, count - (d.confiscated || []).length) : count;
    for (let i = 0; i < Math.min(legalN, 6); i += 1) items.push({ legal: true, code: data.declared.declared, mark: mark(decl) });
    if (type === "caught") {
      (d.confiscated || []).forEach((code) => {
        if (items.length < 6) items.push({ legal: false, code, mark: mark(good(code) || { zh: "?" }) });
      });
    }
    const tare = data.tare || 0;
    const expected = tare + count * (decl.weight || 0);
    let actual = expected;
    if (type === "caught" && conf.length) actual = tare + (count - conf.length) * (decl.weight || 0) + conf.reduce((a, g) => a + (g.weight || 0), 0);
    const known = type === "mistake" || (type === "caught" && conf.length > 0);
    const declText = `${count} × ${decl.zh} ${decl.ru}`.trim();
    const fine = d.fine || 0;
    const paid = d.officer_paid || 0;
    let dm = 0, dof = 0;
    if (type === "bribe") { dm = -d.bribe; dof = d.bribe; }
    if (type === "caught") { dm = -fine + paid; dof = fine - paid; }
    if (type === "mistake") { dm = paid; dof = -paid; }
    return { type, items, expected, actual, known, declText, tag: `${count}×${mark(decl)}`, fine, paid, dm, dof, conf, tare };
  }

  const sign = (n) => `${n > 0 ? "+" : "−"}${Math.abs(n)} 元`;
  const clip = (s) => (s.length > 11 ? `${s.slice(0, 10)}…` : s);

  // --- 3D-сцена BlueJoy 2.1 (customs-scene.html) ---------------------------------------------
  // Настоящий WebGL из демо Codex. Играет тот же план, что и ролик из кубиков;
  // без WebGL 2 или если сцена не успела загрузиться, играет ролик ниже.
  const hasWebgl2 = (() => {
    try { return Boolean(document.createElement("canvas").getContext("webgl2")); } catch (_) { return false; }
  })();
  const film = { frame: null, ready: false, loading: false, done: null, wait: null };

  function filmSend(message) {
    if (film.frame && film.frame.contentWindow) film.frame.contentWindow.postMessage({ zhidao: "customs", ...message }, location.origin);
  }

  function filmWarm() {
    if (!hasWebgl2 || film.frame) return;
    const frame = document.createElement("iframe");
    frame.className = P + "film";
    frame.title = "Таможня";
    frame.src = "./customs-scene.html?v=004fbdd3b1";
    frame.setAttribute("aria-hidden", "true");
    film.frame = frame;
    film.ready = false;
    window.addEventListener("message", (event) => {
      const msg = event.data;
      if (event.origin !== location.origin || !msg || msg.zhidao !== "customs") return;
      if (!film.frame || event.source !== film.frame.contentWindow) return;
      if (msg.type === "ready") { film.ready = true; if (film.wait) film.wait(); }
      if (msg.type === "done" && film.done) film.done();
    });
    document.body.append(frame);
  }

  // Сценарии сцены: 0 изъятие, 1 ошибка таможни, 2 проход, 3 взятка, 4 сбой сканера (хакер), 5 досмотр без изъятия.
  function filmPlan(data, pl) {
    const decl = data.good(data.declared.declared) || { zh: "?", ru: "", pinyin: "", weight: 0 };
    const count = data.declared.count;
    const scenario = { hack: 4, bribe: 3, pass: 2, mistake: 1 }[pl.type] ?? (pl.conf.length ? 0 : 5);
    const first = pl.conf[0];
    const bribe = Number((data.d && data.d.bribe) || 0);
    const tally = new Map();
    pl.conf.forEach((g) => tally.set(g.ru, (tally.get(g.ru) || 0) + 1));
    const names = [...tally].map(([ru, n]) => (n > 1 ? `${n} × ${ru}` : ru)).join(", ");
    const m = clip(data.merchantName), o = clip(data.officerName);
    const caption = [
      `${names} изъят. Штраф ${pl.fine} 元.`,
      `Всё честно. ${o} возмещает ${pl.paid} 元.`,
      "Багаж пропущен без досмотра.",
      `${m} отдаёт ${o} ${bribe} 元. Багаж пропущен.`,
      "Сигнал потерян. Досмотр отменён.",
      "Ничего не изъяли.",
    ][scenario];
    return {
      scenario, m, o, caption, bribe,
      m0: data.money.m - pl.dm, o0: data.money.o - pl.dof, dm: pl.dm, dof: pl.dof,
      expected: pl.expected, shown: pl.known ? pl.actual : pl.expected,
      say: `${m} заявляет: ${count} × ${decl.ru} · ${decl.zh}`,
      decl: `${decl.zh}  ·  ${decl.pinyin || ""}  ·  ${count} × ${decl.ru}`,
      conf: first ? `${first.zh}  ·  ${first.pinyin || ""}  ·  ${first.ru}` : "",
    };
  }

  function playFilm(data, done) {
    filmWarm();
    const pl = plan(data);
    const skip = mk("button", "skip filmskip", "", "Пропустить");
    skip.type = "button";
    let finished = false;
    let timer = 0;
    const close = () => {
      document.removeEventListener("keydown", onKey, true);
      skip.remove();
      film.done = null;
      film.wait = null;
      if (film.frame) {
        film.frame.classList.remove(P + "on");
        film.frame.setAttribute("aria-hidden", "true");
      }
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      filmSend({ type: "stop" });
      close();
      done && done();
    };
    const onKey = (e) => { if (e.key === "Escape" || e.key === " " || e.key === "Enter") { e.preventDefault(); finish(); } };
    const start = () => {
      clearTimeout(timer);
      film.wait = null;
      film.done = finish;
      film.frame.classList.add(P + "on");
      film.frame.setAttribute("aria-hidden", "false");
      filmSend({ type: "play", plan: filmPlan(data, pl) });
      timer = setTimeout(finish, 20000);
    };
    skip.addEventListener("click", finish);
    document.addEventListener("keydown", onKey, true);
    document.body.append(skip);
    if (film.ready) start();
    else {
      film.wait = start;
      timer = setTimeout(() => { // сцена не загрузилась — играем ролик из кубиков
        finished = true;
        close();
        film.broken = true;
        play(data, done);
      }, 8000);
    }
  }

  function play(data, done) {
    if (hasWebgl2 && !film.broken) return playFilm(data, done);
    const pl = plan(data);
    const s = { items: pl.items, tag: pl.tag };
    const overlay = mk("div", "overlay");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Таможня: решение по сумке");
    const wrap = mk("div", "wrap");
    const stage = mk("div", "stage p0 cam-wide");
    const cam = mk("div", "cam");
    const world = mk("div", "world");
    buildWorld(s).forEach((n) => world.append(n));
    cam.append(world);
    const fx = mk("div", "fx");
    const xray = mk("div", "hud xray");
    const xt = mk("span", "xt", "РЕНТГЕН");
    xray.append(xt, mk("i", "xb"), ...["xa", "xb2", "xc"].map((c) => mk("i", `xi ${c}`)),
      ...["xd", "xe"].map((c) => mk("i", `xi ${c} bad`)), mk("i", "xs"));
    const verdict = mk("div", "hud verdict");
    const steps = mk("div", "hud steps");
    const stepEls = ["Весы", "Рентген", "Таможня", "Решение"].map((t) => mk("i", "", "", t));
    stepEls.forEach((e) => steps.append(e));
    const prog = mk("div", "prog");
    const progBar = mk("i", "");
    prog.append(progBar);
    const chips = mk("div", "hud chips");
    const chipM = mk("div", "chip"), chipO = mk("div", "chip");
    const mVal = document.createTextNode(""), oVal = document.createTextNode("");
    const mFl = mk("span", "fl"), oFl = mk("span", "fl");
    chipM.append(mk("small", "", "", clip(data.merchantName)), mVal, mFl);
    chipO.append(mk("small", "", "", clip(data.officerName)), oVal, oFl);
    chips.append(chipM, chipO);
    stage.append(cam, fx, xray, verdict, steps, prog, chips);
    const cap = mk("div", "cap");
    cap.setAttribute("aria-live", "polite");
    const skip = mk("button", "skip", "", "Пропустить · коснитесь экрана");
    skip.type = "button";
    wrap.append(stage, cap, skip);
    overlay.append(wrap);

    const flags = new Set(["p0", "cam-wide"]);
    const setCls = () => { stage.className = [...flags].map((c) => P + c).join(" ") + ` ${P}stage`; };
    const setPos = (p) => { [...flags].filter((f) => /^p\d/.test(f)).forEach((f) => flags.delete(f)); flags.add(p); setCls(); };
    const setCam = (c) => { [...flags].filter((f) => f.startsWith("cam-")).forEach((f) => flags.delete(f)); flags.add(c); setCls(); };
    const flag = (on, off) => { (off || []).forEach((f) => flags.delete(f)); (on || []).forEach((f) => flags.add(f)); setCls(); };
    const say = (text, tone) => { cap.textContent = text; cap.className = `${P}cap${tone ? ` ${P}${tone}` : ""}`; };
    const step = (n) => stepEls.forEach((e, i) => { e.className = i + 1 === n ? `${P}now` : i + 1 < n ? `${P}done` : ""; });
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(() => { try { fn(); } catch (e) { /* ролик — украшение, ошибка не должна ломать партию */ } }, ms));
    const m0 = data.money.m - pl.dm, o0 = data.money.o - pl.dof;
    mVal.textContent = ` ${m0} 元`;
    oVal.textContent = ` ${o0} 元`;
    const float = (el, n) => {
      if (!n) return;
      el.textContent = sign(n);
      el.className = `${P}fl ${P}on ${n > 0 ? P + "pos" : P + "neg"}`;
    };
    const money = () => {
      mVal.textContent = ` ${m0 + pl.dm} 元`;
      oVal.textContent = ` ${o0 + pl.dof} 元`;
      float(mFl, pl.dm);
      float(oFl, pl.dof);
    };
    const verdictShow = (text, good) => { verdict.textContent = text; verdict.className = `${P}hud ${P}verdict ${good ? P + "pass" : P + "bad"} ${P}show`; };

    // скорость общая; всё укладывается в ~10 с
    const n = data.merchantName, off = data.officerName;
    const bad = pl.type === "caught";
    const hack = pl.type === "hack";
    say(`${n} заявляет вслух: «${pl.declText}».`);
    flag(["belt-on"].concat(pl.type === "caught" ? [] : ["clean"]));
    at(500, () => setPos("p1"));
    at(1200, () => {
      setPos("p2"); setCam("cam-gate"); step(1);
      if (pl.known) {
        s.lcd.textContent = `${pl.actual} кг`;
        s.lcd.className = `${P}f ${P}lcd ${pl.actual === pl.expected ? P + "ok" : P + "bad"}`;
        say(pl.actual === pl.expected ? `Весы: ${pl.actual} кг — как заявлено.` : `Весы: ${pl.actual} кг, по заявлению ${pl.expected}. Расхождение!`, pl.actual === pl.expected ? "" : "warn");
      } else {
        s.lcd.textContent = "… кг";
        say("Весы взвешивают сумку…");
      }
    });
    at(2300, () => {
      setPos("p3"); step(2);
      if (hack) { flag(["hack"]); xt.textContent = "СИГНАЛ ПОТЕРЯН"; say("Сканер взломан: досмотра не будет.", "warn"); }
      else { flag(["scan"]); say(bad ? "Рентген видит лишнее…" : "Рентген просматривает сумку…", bad ? "warn" : ""); }
    });
    at(2650, () => setPos("p3b"));
    at(4100, () => {
      setPos("p4"); setCam("cam-counter"); step(3); flag(hack ? [] : ["think"], ["scan", "hack"]);
      say(hack ? `${off} обязан пропустить сумку без досмотра.` : `${off} думает: пропустить или вскрыть?`);
    });
    const exitBag = (t, msg, tone) => {
      at(t, () => setPos("p5a"));
      at(t + 700, () => { setPos("p5"); setCam("cam-exit"); flag(["exit-glow"]); say(msg, tone); });
    };
    const stampPass = (t, text, msg, tone) => at(t, () => {
      step(4); flag(["stamped", "pass-mark", "ok-light"], ["think"]); verdictShow(text, true); say(msg, tone); money();
    });
    if (pl.type === "pass") { stampPass(5500, "ПРОПУЩЕНО", "Штамп «ПРОПУЩЕНО»: сумка проходит.", "ok"); exitBag(7000, "Сумка прошла таможню.", "ok"); }
    if (pl.type === "hack") { stampPass(5300, "ПРОПУЩЕНО", "Штамп без досмотра. Взятка не нужна.", "warn"); exitBag(6700, "Сумка прошла без досмотра.", "warn"); }
    if (pl.type === "bribe") {
      at(5400, () => { flag(["bribe"], ["think"]); say(`${n} тайком платит взятку — ${data.d.bribe} 元.`, "warn"); });
      stampPass(6900, "ПРОПУЩЕНО", "Взятка принята: «ПРОПУЩЕНО».", "warn");
      exitBag(8100, "Сумка прошла таможню.", "warn");
      at(5500, () => money());
    }
    if (pl.type === "caught") {
      at(5400, () => { flag(["open"], ["think"]); say(`${off} вскрывает сумку.`, "warn"); });
      at(6900, () => {
        step(4);
        flag(["stamped", "bad-mark", "alarm", "flash-bad", "sad"].concat(pl.conf.length ? ["conf"] : []));
        verdictShow("ЗАДЕРЖАНО", false); money();
        const names = pl.conf.map((g) => `${g.zh} ${g.ru || ""}`.trim()).join(", ");
        say(pl.conf.length ? `Изъято: ${names}. Штраф ${pl.fine} 元.` : `Вскрыли, но ничего не изъяли. Штраф ${pl.fine} 元.`, "bad");
      });
      at(9300, () => flag([], ["open", "alarm"]));
    }
    if (pl.type === "mistake") {
      at(5400, () => { flag(["open"], ["think"]); say(`${off} вскрывает сумку…`, "warn"); });
      at(7000, () => {
        step(4); flag(["stamped", "pass-mark", "ok-light", "flash-ok"]); verdictShow("ОШИБКА!", true); money();
        say(`Всё честно. ${off} платит ${n} ${pl.paid} 元.`, "ok");
      });
      at(9300, () => flag([], ["open"]));
    }
    // кончилось время или нажали «пропустить»
    const total = { pass: 8900, hack: 8200, bribe: 9500, caught: 9900, mistake: 9900 }[pl.type];
    progBar.style.cssText = `animation:${P}prog ${total}ms linear forwards`;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      timers.forEach(clearTimeout);
      document.removeEventListener("keydown", onKey, true);
      overlay.classList.add(`${P}out`);
      setTimeout(() => { overlay.remove(); done && done(); }, 180);
    };
    const onKey = (e) => { if (e.key === "Escape" || e.key === " " || e.key === "Enter") { e.preventDefault(); finish(); } };
    at(total + 400, finish);
    overlay.addEventListener("click", finish);
    document.addEventListener("keydown", onKey, true);
    document.body.append(overlay);
    skip.focus({ preventScroll: true });
    setCls();
  }

  // Очередь: несколько решений за один опрос играются друг за другом.
  const queue = [];
  let playing = false;
  function pump() {
    if (playing || !queue.length) return;
    playing = true;
    const item = queue.shift();
    const next = () => { playing = false; pump(); if (!playing && item.after) item.after(); };
    try { play(item.data, next); } catch (e) { next(); }
  }
  window.ZhidaoSmuggleScene = {
    available: full,
    enqueue(data, after) {
      if (!full()) return false;
      queue.push({ data, after });
      pump();
      return true;
    },
    busy: () => playing || queue.length > 0,
    warm() { if (full()) filmWarm(); },
  };
}());
