"use strict";

/* Контрабанда — анимационное сопровождение партии (game-smuggle.js).

   Экран партии перерисовывается целиком на каждый опрос и каждое нажатие,
   поэтому «вечные» CSS-анимации на узлах здесь запрещены: они играли бы
   заново при любом касании. Вместо этого после каждой отрисовки run()
   сравнивает состояние с прошлым и запускает разовую анимацию только на
   то, что действительно изменилось: новый раунд, деньги, прилавок, решение
   таможни, вскрытые карты, наклон весов, итоги партии.

   Только внешний вид: игровой логики и чисел тут нет. Без полного режима
   движения (data-motion="full") или при prefers-reduced-motion модуль лишь
   запоминает состояние. Движение — Web Animations API и классы из
   smuggle-fx.css. */

(function () {
  let prev = null;

  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const full = () => document.documentElement.dataset.motion === "full" && !reduced();
  const body = () => document.getElementById("gameRoomBody");
  const spring = (name, fallback) => (window.ZhidaoKit ? window.ZhidaoKit.spring(name) : fallback);

  function snapshot(c) {
    const g = c.game;
    const snap = {
      room: c.room.code, viewer: c.you,
      weights: g.you?.manifest || {},
      key: `${c.room.code}:${g.game || 0}:${g.round || 0}`,
      game: g.game || 0,
      round: g.round || 0,
      tare: g.tare || 0,
      officer: g.officer || (g.last_round && g.last_round.officer) || null,
      phase: g.phase,
      money: {},
      stall: {},
      decided: {},
      opened: [],
      bagged: Boolean(g.you && g.you.bag),
      pick: ((c.local && c.local.pick) || []).slice(),
      tilt: null,
      over: Boolean(g.result),
    };
    if (g.table) {
      for (const [pid, info] of Object.entries(g.table)) {
        snap.money[pid] = info.money;
        snap.stall[pid] = { ...info.legal };
      }
    }
    for (const pid of Object.keys(g.decisions || {})) snap.decided[pid] = true;
    if (g.you && g.you.inspecting) snap.opened = Object.keys(g.you.inspecting);
    return snap;
  }

  const q = (selector, root) => Array.from((root || body()).querySelectorAll(selector));

  // --- новый раунд: события, места и карты въезжают по очереди --------------------

  function entrance() {
    const kit = (name, fb) => spring(name, fb);
    q(".smuggle-event").forEach((el) => {
      el.animate([{ opacity: 0, transform: "translateY(-14px) scale(.96)" }, { opacity: 1, transform: "none" }],
        { ...kit("glide", { duration: 360, easing: "ease-out" }), fill: "backwards" });
      if (el.classList.contains("is-typhoon")) {
        el.animate([{ translate: "0 0" }, { translate: "-5px 0" }, { translate: "5px 0" }, { translate: "-3px 0" }, { translate: "0 0" }],
          { duration: 600, delay: 300, easing: "ease-in-out" });
      }
      if (el.classList.contains("is-raid")) {
        el.animate([{ boxShadow: "0 0 0 0 #8a5cd600" }, { boxShadow: "0 0 0 10px #8a5cd666" }, { boxShadow: "0 0 0 0 #8a5cd600" }],
          { duration: 900, delay: 250, iterations: 2 });
      }
      if (el.classList.contains("is-blackmarket")) {
        el.animate([{ filter: "brightness(.3)" }, { filter: "brightness(1.6)" }, { filter: "brightness(.5)" }, { filter: "none" }],
          { duration: 700, delay: 200, easing: "steps(4, end)" });
      }
    });
    q(".smuggle-seat").forEach((el, i) => {
      el.animate([{ opacity: 0, transform: "translateX(-18px)" }, { opacity: 1, transform: "none" }],
        { duration: 340, delay: 120 + Math.min(i, 8) * 70, easing: "cubic-bezier(.2,.9,.3,1.1)", fill: "backwards" });
    });
    // Карты руки раздаются «из колоды»: летят снизу-справа с поворотом.
    q(".smuggle-hand .smuggle-card").forEach((el, i) => {
      el.animate([
        { opacity: 0, transform: "translate(40px, 70px) rotate(14deg) scale(.7)" },
        { opacity: 1, transform: "none" },
      ], { ...kit("pop", { duration: 520, easing: "cubic-bezier(.2,.8,.3,1.2)" }), delay: 200 + Math.min(i, 9) * 80, fill: "backwards" });
    });
    q(".smuggle-seat-head .smuggle-badge").forEach((el) => {
      el.animate([{ transform: "scale(2.2) rotate(-8deg)", opacity: 0 }, { transform: "none", opacity: 1 }],
        { ...kit("wobbly", { duration: 380, easing: "ease-out" }), delay: 360, fill: "backwards" });
    });
  }

  // --- деньги и прилавок ------------------------------------------------------------

  function floatText(host, text, good) {
    const f = document.createElement("span");
    f.className = `smuggle-float ${good ? "is-gain" : "is-loss"}`;
    f.textContent = text;
    host.append(f);
    f.animate([
      { opacity: 0, transform: "translateY(6px) scale(.8)" },
      { opacity: 1, transform: "translateY(-10px) scale(1.1)", offset: .25 },
      { opacity: 0, transform: "translateY(-34px) scale(1)" },
    ], { duration: 1400, easing: "ease-out" }).onfinish = () => f.remove();
  }

  function money(now) {
    q(".smuggle-seat").forEach((seat) => {
      const pid = seat.dataset.pid;
      const before = prev.money[pid];
      const after = now.money[pid];
      if (before === undefined || after === undefined || before === after) return;
      const delta = after - before;
      const label = seat.querySelector(".smuggle-money");
      if (label) {
        label.animate([
          { transform: "scale(1.6)", color: delta > 0 ? "#38c172" : "#ff6b5e" },
          { transform: "scale(1)" },
        ], spring("wobbly", { duration: 480, easing: "ease-out" }));
      }
      floatText(seat, `${delta > 0 ? "+" : "−"}${Math.abs(delta)} 元`, delta > 0);
    });
  }

  function stall(now) {
    q(".smuggle-seat").forEach((seat) => {
      const before = prev.stall[seat.dataset.pid] || {};
      seat.querySelectorAll(".smuggle-chip[data-code]").forEach((chip) => {
        const was = before[chip.dataset.code] || 0;
        if (Number(chip.dataset.n) > was) {
          chip.animate([{ transform: "scale(.2) translateY(-12px)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }],
            spring("pop", { duration: 420, easing: "cubic-bezier(.2,.8,.3,1.3)" }));
        }
      });
    });
  }

  // --- решение таможни --------------------------------------------------------------

  function decisions(now, c) {
    const fresh = Object.keys(now.decided).filter((pid) => !prev.decided[pid]);
    for (const pid of fresh) {
      const box = q(`.smuggle-seat[data-pid="${pid}"], .smuggle-bag[data-pid="${pid}"]`);
      const d = (c.game.decisions || {})[pid] || {};
      const passed = d.kind === "hacked" || d.kind === "pass" || Boolean(d.honest);
      for (const el of box) {
        const color = passed ? "#38c17266" : "#e5483b88";
        el.animate([{ boxShadow: `0 0 0 0 ${color}` }, { boxShadow: `0 0 0 8px ${color}`, offset: .3 }, { boxShadow: `0 0 0 0 ${color}` }],
          { duration: 900, easing: "ease-out", delay: 140 });
        if (!passed) {
          el.animate([{ translate: "0 0" }, { translate: "-6px 0" }, { translate: "6px 0" }, { translate: "-4px 0" }, { translate: "3px 0" }, { translate: "0 0" }],
            { duration: 480, delay: 160, easing: "ease-out" });
        }
      }
    }
  }

  // --- вскрытая сумка: карты переворачиваются по одной ------------------------------

  function opened(now) {
    const fresh = now.opened.filter((pid) => !prev.opened.includes(pid));
    for (const pid of fresh) {
      q(`.smuggle-bag[data-pid="${pid}"] .smuggle-hand .smuggle-card`).forEach((el, i) => {
        el.animate([
          { transform: "perspective(500px) rotateY(90deg) translateY(10px)", opacity: .2 },
          { transform: "perspective(500px) rotateY(0) translateY(0)", opacity: 1 },
        ], { ...spring("pop", { duration: 520, easing: "cubic-bezier(.2,.8,.3,1.2)" }), delay: 80 + i * 110, fill: "backwards" });
      });
    }
  }

  // --- сборка сумки: выбор карт, весы, «закрытие» сумки -----------------------------

  function packing(now) {
    const cards = q(".smuggle-hand .smuggle-card");
    now.pick.forEach((index) => {
      if (prev.pick.includes(index) || !cards[index]) return;
      cards[index].animate([{ transform: "translateY(0) scale(1)" }, { transform: "translateY(-12px) scale(1.08)", offset: .45 }, { transform: "translateY(-3px) scale(1)" }],
        spring("wobbly", { duration: 380, easing: "ease-out" }));
    });
    prev.pick.forEach((index) => {
      if (now.pick.includes(index) || !cards[index]) return;
      cards[index].animate([{ transform: "translateY(-3px)" }, { transform: "translateY(4px) scale(.96)", offset: .4 }, { transform: "none" }], { duration: 260, easing: "ease-out" });
    });
    const beam = q(".smuggle-beam")[0];
    if (beam) {
      const to = Number(beam.dataset.tilt);
      now.tilt = to;
      const from = prev.tilt === null || prev.tilt === undefined ? 0 : prev.tilt;
      if (from !== to) {
        beam.animate([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${to}deg)` }],
          spring("wobbly", { duration: 700, easing: "cubic-bezier(.3,1.5,.5,1)" }));
      }
    }
    if (now.bagged && !prev.bagged) {
      q(".smuggle-hand .smuggle-card").forEach((el, i) => {
        el.animate([{ transform: "translateY(-14px) scale(1.12)" }, { transform: "translateY(0) scale(.96)", offset: .5 }, { transform: "scale(1)" }],
          { duration: 420, delay: i * 45, easing: "ease-out" });
      });
    }
  }

  // --- итоги: строки въезжают, числа считаются, победитель сияет --------------------

  function countUp(el) {
    const target = Number(el.dataset.total);
    const start = performance.now();
    const dur = 900;
    el.textContent = "0";
    const tick = (t) => {
      const k = Math.min(1, (t - start) / dur);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function confetti() {
    const layer = document.createElement("div");
    layer.className = "smuggle-confetti";
    layer.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 32; i += 1) {
      const bit = document.createElement("i");
      bit.dataset.t = String(i % 3);
      layer.append(bit);
      const x = (Math.random() - 0.5) * 360;
      bit.animate([
        { transform: "translate(0, 0) rotate(0)", opacity: 1 },
        { transform: `translate(${x}px, ${180 + Math.random() * 260}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
      ], { duration: 1500 + Math.random() * 500, delay: Math.random() * 250, easing: "cubic-bezier(.2,.6,.5,1)", fill: "both" });
    }
    document.body.append(layer);
    setTimeout(() => layer.remove(), 2600);
  }

  function results(c) {
    q(".smuggle-scores li").forEach((li, i) => {
      li.animate([{ opacity: 0, transform: "translateX(-24px)" }, { opacity: 1, transform: "none" }],
        { duration: 380, delay: 150 + i * 130, easing: "cubic-bezier(.2,.9,.3,1.1)", fill: "backwards" });
      const total = li.querySelector(".smuggle-total");
      if (total) setTimeout(() => countUp(total), 150 + i * 130);
      if (li.classList.contains("is-winner")) {
        li.animate([{ boxShadow: "0 0 0 0 #ffd36b00" }, { boxShadow: "0 0 18px 3px #ffd36bcc" }, { boxShadow: "0 0 8px 1px #ffd36b66" }],
          { duration: 1200, delay: 700 + i * 130, fill: "forwards", easing: "ease-out" });
      }
      const prize = li.querySelector(".smuggle-prize");
      if (prize) {
        prize.animate([{ transform: "scale(3) rotate(-10deg)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }],
          { ...spring("pop", { duration: 520, easing: "cubic-bezier(.2,.8,.3,1.3)" }), delay: 1000 + i * 130, fill: "backwards" });
      }
    });
    const mine = (c.game.result.winners || []).some((id) => String(id) === String(c.you));
    if (mine) confetti();
  }

  // Решения, появившиеся с прошлой отрисовки. Последнее решение раунда уже
  // лежит в last_round: новый раунд (или итоги партии) приходят вместе с ним.
  function fresh(was, now, g) {
    const out = [];
    if (g.decisions && now.key === was.key) {
      for (const [pid, d] of Object.entries(g.decisions)) {
        if (!was.decided[pid] && g.bags && g.bags[pid]) out.push({ pid, d, declared: g.bags[pid] });
      }
    } else if (g.last_round && g.last_round.round === was.round && (g.game || 0) === was.game) {
      for (const [pid, d] of Object.entries(g.last_round.decisions || {})) {
        const declared = (g.last_round.declared || {})[pid];
        if (!was.decided[pid] && declared) out.push({ pid, d, declared });
      }
    }
    // Числовые ID не задают хронологию. Старые решения без sequence идут первыми.
    return out.sort((a, b) => (a.d.sequence || 0) - (b.d.sequence || 0));
  }

  function run(c, extra) {
    const g = c.game;
    const now = snapshot(c);
    if (prev && (prev.room !== now.room || prev.viewer !== now.viewer || prev.game !== now.game)) reset();
    const was = prev;
    if (!was || !full() || document.hidden || !body()) {
      // Без движения (или фоновая вкладка) состояние просто запоминается.
      const pack = q(".smuggle-beam")[0];
      if (pack) now.tilt = Number(pack.dataset.tilt);
      prev = now;
      return;
    }
    // Решения таможни: каждое играется 3D-роликом (smuggle-scene.js).
    const list = fresh(was, now, g);
    const scene = window.ZhidaoSmuggleScene;
    if (list.length && scene && scene.available() && extra && extra.good) {
      const after = () => {
        if (g.result && !was.over) results(c);
        else if (g.table && now.key !== was.key) entrance();
      };
      // Последний досмотр принадлежит прежнему таможеннику. Накладная
      // доступна только на его устройстве и исчезает при смене раунда.
      const officer = was.officer;
      list.forEach((item, i) => {
        const { merchant_after, officer_after } = item.d;
        const scale = was.weights[item.pid] || (now.key === was.key && now.weights[item.pid]);
        scene.enqueue({
          good: extra.good, d: item.d, declared: item.declared, scale,
          merchantName: c.nameOf(item.pid), officerName: c.nameOf(officer),
          // Старый ответ без снимка: при нескольких решениях показываем
          // только изменение, не выдавая итог опроса за промежуточный баланс.
          money: { m: merchant_after ?? now.money[item.pid],
            o: officer_after ?? (list.length === 1 ? now.money[officer] : null) },
        }, i === list.length - 1 ? after : null);
      });
      prev = now;
      return;
    }
    if (g.result && !was.over) {
      prev = now;
      results(c);
      return;
    }
    if (g.table && now.key !== was.key) {
      prev = now;
      entrance();
      return;
    }
    if (g.table) {
      money(now);
      stall(now);
      decisions(now, c);
      opened(now);
      if (g.phase === "pack") packing(now);
      if (now.tilt === null) {
        const beam = q(".smuggle-beam")[0];
        now.tilt = beam ? Number(beam.dataset.tilt) : null;
      }
    }
    prev = now;
  }

  function reset() {
    prev = null;
    window.ZhidaoSmuggleScene?.cancel();
  }
  window.addEventListener("zhidao:auth", reset);
  window.addEventListener("zhidao:screen", (e) => { if (e.detail !== "games") reset(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) reset(); });
  window.ZhidaoSmuggleFx = { run, reset };
}());
