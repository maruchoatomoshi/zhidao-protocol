"use strict";

/* Контрабанда — анимационное сопровождение партии (game-smuggle.js).

   Экран партии перерисовывается целиком на каждый опрос и каждое нажатие,
   поэтому «вечные» CSS-анимации на узлах здесь запрещены: они играли бы
   заново при любом касании. Вместо этого после каждой отрисовки run()
   сравнивает состояние с прошлым и запускает разовую анимацию только на
   то, что действительно изменилось: новый раунд, деньги, выбранные карты,
   решение таможни, итоги партии.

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
      key: `${c.room.code}:${g.game || 0}:${g.round || 0}`,
      game: g.game || 0,
      round: g.round || 0,
      officer: g.officer || (g.last_round && g.last_round.officer) || null,
      phase: g.phase,
      money: {},
      decided: {},
      bagged: Boolean(g.you && g.you.bag),
      pick: ((c.local && c.local.pick) || []).slice(),
      over: Boolean(g.result),
    };
    if (g.table) {
      for (const [pid, info] of Object.entries(g.table)) snap.money[pid] = info.money;
    }
    for (const pid of Object.keys(g.decisions || {})) snap.decided[pid] = true;
    return snap;
  }

  const q = (selector, root) => Array.from((root || body()).querySelectorAll(selector));

  // --- новый раунд: плашки и карты въезжают по очереди ----------------------------

  function entrance() {
    const kit = (name, fb) => spring(name, fb);
    q(".sm-hud > *").forEach((el, i) => {
      el.animate([{ opacity: 0, transform: "translateY(-14px) scale(.96)" }, { opacity: 1, transform: "none" }],
        { ...kit("glide", { duration: 360, easing: "ease-out" }), delay: i * 70, fill: "backwards" });
    });
    // Карты руки раздаются «из колоды»: летят снизу-справа с поворотом.
    q(".smuggle-hand .smuggle-card").forEach((el, i) => {
      el.animate([
        { opacity: 0, transform: "translate(40px, 70px) rotate(14deg) scale(.7)" },
        { opacity: 1, transform: "none" },
      ], { ...kit("pop", { duration: 520, easing: "cubic-bezier(.2,.8,.3,1.2)" }), delay: 200 + Math.min(i, 9) * 80, fill: "backwards" });
    });
  }

  // --- свои деньги ------------------------------------------------------------------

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
    q(".sm-hud").forEach((hud) => {
      const pid = hud.dataset.pid;
      const before = prev.money[pid];
      const after = now.money[pid];
      if (before === undefined || after === undefined || before === after) return;
      const delta = after - before;
      const label = hud.querySelector(".smuggle-money");
      if (label) {
        label.animate([
          { transform: "scale(1.6)", color: delta > 0 ? "#38c172" : "#ff6b5e" },
          { transform: "scale(1)" },
        ], spring("wobbly", { duration: 480, easing: "ease-out" }));
      }
      floatText(hud, `${delta > 0 ? "+" : "−"}${Math.abs(delta)} 💰`, delta > 0);
    });
  }

  // --- решение таможни --------------------------------------------------------------

  function decisions(now, c) {
    const fresh = Object.keys(now.decided).filter((pid) => !prev.decided[pid]);
    for (const pid of fresh) {
      const box = q(`.smuggle-bag[data-pid="${pid}"]`);
      const d = (c.game.decisions || {})[pid] || {};
      const passed = d.kind === "pass" || Boolean(d.honest);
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

  // --- сборка сумки: выбор карт и «закрытие» сумки ----------------------------------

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
    if (now.bagged && !prev.bagged) {
      q(".sm-tray .sm-cube").forEach((el, i) => {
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
    return out;
  }

  function run(c, extra) {
    const g = c.game;
    if (window.ZhidaoSmuggleScene && window.ZhidaoSmuggleScene.warm) window.ZhidaoSmuggleScene.warm(); // 3D-сцена грузится заранее
    const now = snapshot(c);
    const was = prev;
    if (!was || !full() || document.hidden || !body()) {
      // Без движения (или фоновая вкладка) состояние просто запоминается.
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
      list.forEach((item, i) => {
        scene.enqueue({
          good: extra.good, d: item.d, declared: item.declared,
          merchantName: c.nameOf(item.pid), officerName: c.nameOf(now.officer),
          money: { m: now.money[item.pid] === undefined ? 0 : now.money[item.pid], o: now.money[now.officer] === undefined ? 0 : now.money[now.officer] },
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
      decisions(now, c);
      if (g.phase === "pack") packing(now);
    }
    prev = now;
  }

  window.ZhidaoSmuggleFx = { run, reset() { prev = null; } };
}());
