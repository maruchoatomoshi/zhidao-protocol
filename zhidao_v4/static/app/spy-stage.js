"use strict";

/* Шпион Протокола — стол с игроками (game-spy.css, V4_DESIGN.md).
   Один раз собирает комнату — стол, лампу, стикменов — и дальше только
   правит её на месте: games.js оставляет узлы на месте, и анимации не
   обрываются от опроса. Сети и разметки строкой здесь нет; стол рисует
   только то, что пришло в view(): кто кого обвиняет, на раскрытии — роли.
   Кто за кого голосовал в финале, сервер до конца раунда не отдаёт, и мы
   этого не рисуем (кроме вашего собственного голоса).

   Всё движение — в game-spy.css и только при data-motion="full"; без него
   раскрытие показывается сразу итоговой картинкой. */

(function () {
  const W = 390;
  const H = 372;
  const CX = 195;
  const CY = 192;
  const RX = 152;
  const RY = 106;
  const PALETTE = ["#ffcc66", "#ff8f7a", "#7ad0ff", "#9be08f", "#d6a2ff", "#ffb36b", "#8fe3d2", "#f59ac8"];
  const FINAL_SECONDS = 90;

  let stage = null;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const full = () =>
    document.documentElement.dataset.motion === "full" &&
    !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- один раз: комната ---------- */

  function buildRoom() {
    const wrap = el("div", "sp-stage");
    const room = el("div", "sp-room");
    room.append(el("div", "sp-floor"));
    for (let i = 0; i < 12; i += 1) {
      const m = el("i", "sp-mote");
      m.style.setProperty("--x", `${120 + ((i * 53) % 150)}px`);
      m.style.setProperty("--t", `${6 + (i % 5)}s`);
      m.style.setProperty("--d", `${-i * 0.9}s`);
      m.style.setProperty("--dx", `${((i % 3) - 1) * 18}px`);
      room.append(m);
    }
    const table = el("div", "sp-table");
    table.append(el("div", "sp-emb"));
    room.append(table);
    const pend = el("div", "sp-pend");
    const cone = el("div", "sp-cone");
    cone.append(el("i"));
    pend.append(cone);
    room.append(pend);
    const ring = el("div", "sp-ring");
    const disc = el("i");
    const clock = el("span");
    clock.append(document.createTextNode("—"), el("small", null, ""));
    disc.append(clock);
    ring.append(disc);
    room.append(ring);
    const pool = el("div", "sp-pool");
    const spot = el("div", "sp-spot");
    const flash = el("div", "sp-flash");
    room.append(pool, spot, flash, el("div", "sp-vign"));
    wrap.append(room);
    return { wrap, room, ring, clock, pool, spot, flash };
  }

  function buildSeat() {
    const seat = el("div", "sp-seat");
    const av = el("button", "sp-av");
    av.type = "button";
    const inner = el("span", "sp-in");
    inner.append(el("span", "sp-chair"), el("span", "sp-sh"), el("span", "sp-arm sp-l"), el("span", "sp-arm sp-r"),
      el("span", "sp-neck"), el("span", "sp-body"));
    const head = el("span", "sp-head");
    for (const side of ["sp-l", "sp-r"]) {
      const eye = el("span", `sp-eye ${side}`);
      eye.append(el("i"));
      head.append(eye);
    }
    head.append(el("span", "sp-mouth"));
    inner.append(head);
    const gear = el("span", "sp-disg");
    ["sp-g1", "sp-g2", "sp-g3", "sp-g4"].forEach((cls) => gear.append(el("i", cls)));
    inner.append(gear);
    av.append(inner, el("span", "sp-sweat"));
    const nm = el("div", "sp-nm");
    nm.append(el("span", "sp-nm-n"), el("small"));
    seat.append(av, nm);
    return { seat, av, nm, name: nm.firstChild, role: nm.lastChild, card: null, outfit: "", handler: null };
  }

  function buildCard() {
    const slot = el("div", "sp-dealt");
    const flip = el("div", "sp-dc");
    flip.append(el("b"), el("u"));
    slot.append(flip);
    return { slot, flip, face: flip.lastChild };
  }

  function mount() {
    const parts = buildRoom();
    const fresh = Object.assign(parts, {
      seats: new Map(), cards: new Map(), beams: new Map(), timers: [], round: 0, phase: "", dealtRound: 0,
      revealRound: 0, dressed: new Set(), flipped: new Set(), step: 3, spotId: null, ids: [],
    });
    fresh.wrap.dataset.step = "3";
    if (window.ResizeObserver) new ResizeObserver(() => fit(fresh)).observe(fresh.wrap);
    return fresh;
  }

  /* Комната нарисована в 390×372; на узком экране уменьшаем целиком. */
  function fit(s) {
    const width = s.wrap.clientWidth;
    if (!width) return;
    const k = Math.min(1, width / W);
    s.room.style.transform = k < 1 ? `scale(${k})` : "";
    s.wrap.style.height = `${Math.round(H * k)}px`;
  }

  /* ---------- расчёты ---------- */

  function layout(ids, you) {
    const n = ids.length;
    const start = Math.max(0, ids.indexOf(you));
    const out = new Map();
    ids.forEach((id, k) => {
      const i = (k - start + n) % n;
      const a = ((90 + (i * 360) / n) * Math.PI) / 180;
      out.set(id, { x: Math.round(CX + RX * Math.cos(a)), y: Math.round(CY + RY * Math.sin(a)) });
    });
    return out;
  }

  function look(from, to) {
    if (!from || !to || from === to) return [0, 0];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const l = Math.hypot(dx, dy) || 1;
    return [Math.round((dx / l) * 24) / 10, Math.round((dy / l) * 24) / 10];
  }

  function outfitClasses(o) {
    return `sp-h-${o.h} sp-f-${o.f} sp-c-${o.c} sp-k-${o.k}`;
  }

  function dress(seat, o) {
    const key = `${o.h}|${o.f}|${o.c}|${o.k}|${o.b}|${o.a}|${o.a2}`;
    if (seat.outfit === key) return;
    seat.outfit = key;
    seat.av.className = `sp-av ${outfitClasses(o)}`;
    seat.av.style.setProperty("--b", o.b);
    seat.av.style.setProperty("--a", o.a);
    seat.av.style.setProperty("--a2", o.a2);
  }

  const later = (s, ms, fn) => s.timers.push(setTimeout(fn, ms));
  const clearTimers = (s) => { s.timers.forEach(clearTimeout); s.timers = []; };

  /* ---------- раскрытие ---------- */

  function placeFor(result) {
    return (result.location && result.location.id) || "";
  }

  function outfitOf(result, id) {
    const W = window.ZhidaoSpyWardrobe;
    if (id === result.spy) return W.spy;
    return W.outfitFor(placeFor(result), (result.roles && result.roles[id]) || "");
  }

  function setStep(s, n) {
    s.step = n;
    s.wrap.dataset.step = String(n);
  }

  function confetti(s, winner) {
    const colors = winner === "spy" ? ["#ff5a4e", "#2a2a38", "#ffcc66", "#e9eefb", "#c43a2f"] : ["#ffcc66", "#7ad0ff", "#9be08f", "#ff8f7a", "#d6a2ff"];
    for (let i = 0; i < 30; i += 1) {
      const a = (i / 30) * Math.PI * 2 + (i % 3) * 0.2;
      const r = 90 + ((i * 37) % 90);
      const piece = el("i", "sp-conf");
      piece.style.setProperty("--c", colors[i % 5]);
      piece.style.setProperty("--dx", `${Math.round(Math.cos(a) * r)}px`);
      piece.style.setProperty("--dy", `${Math.round(Math.sin(a) * r * 0.8 - 50)}px`);
      piece.style.setProperty("--r", `${((i * 97) % 720) - 360}deg`);
      piece.style.setProperty("--d", `${(i % 6) * 0.04}s`);
      s.room.append(piece);
      later(s, 2400, () => piece.remove());
    }
  }

  function spotAt(s, id) {
    const pos = s.pos.get(id);
    s.spotId = id;
    if (!pos) return;
    s.spot.style.left = `${pos.x}px`;
    s.spot.style.top = `${pos.y}px`;
    s.pool.style.left = `${pos.x}px`;
    s.pool.style.top = `${pos.y + 22}px`;
  }

  function finalReveal(s, result) {
    clearTimers(s);
    s.ids.forEach((id) => { s.dressed.add(id); s.flipped.add(id); });
    s.spotId = null;
    setStep(s, 3);
  }

  function playReveal(s, result) {
    clearTimers(s);
    if (!full()) { finalReveal(s, result); return; }
    s.dressed.clear();
    s.flipped.clear();
    setStep(s, 0);
    const others = s.ids.filter((id) => id !== result.spy);
    others.forEach((id, k) => later(s, 450 + k * 330, () => { spotAt(s, id); apply(s); }));
    const t0 = 450 + others.length * 330 + 100;
    later(s, t0, () => { spotAt(s, result.spy); apply(s); });
    later(s, t0 + 500, () => {
      s.dressed.add(result.spy);
      s.flipped.add(result.spy);
      setStep(s, 1);
      s.room.classList.add("sp-shake");
      s.flash.classList.remove("sp-go");
      void s.flash.offsetWidth;
      s.flash.classList.add("sp-go");
      apply(s);
    });
    later(s, t0 + 1100, () => s.room.classList.remove("sp-shake"));
    others.forEach((id, k) => later(s, t0 + 1300 + k * 220, () => { s.dressed.add(id); s.flipped.add(id); apply(s); }));
    const tEnd = t0 + 1300 + others.length * 220 + 300;
    later(s, tEnd, () => setStep(s, 2));
    later(s, tEnd + 900, () => {
      setStep(s, 3);
      s.spotId = null;
      confetti(s, result.winner);
      apply(s);
    });
  }

  /* ---------- перекраска на месте ---------- */

  function apply(s) {
    const ctx = s.ctx;
    if (!ctx) return;
    const { round, opts } = ctx;
    const revealing = round.phase === "reveal" && round.result;
    const spotOn = s.spotId != null && (round.phase === "vote" || revealing);
    s.room.classList.toggle("sp-dim", spotOn);
    s.spot.classList.toggle("sp-on", spotOn);
    s.pool.classList.toggle("sp-on", spotOn);
    if (spotOn) spotAt(s, s.spotId);
    const focusPos = s.spotId != null ? s.pos.get(s.spotId) : null;
    s.ids.forEach((id) => {
      const seat = s.seats.get(id);
      const pos = s.pos.get(id);
      const set = (cls, on) => seat.seat.classList.toggle(cls, on);
      const selectable = Boolean(opts.selectable && opts.selectable(id));
      seat.av.disabled = !selectable;
      seat.handler = selectable ? () => opts.onPick(id) : null;
      set("sp-me", id === ctx.you);
      set("sp-pick", selectable);
      set("sp-armed", opts.armedId === id);
      set("sp-target", round.phase === "vote" && round.vote && round.vote.target === id);
      const dressed = s.dressed.has(id);
      set("sp-dressed", dressed);
      set("sp-isspy", dressed && revealing && round.result.spy === id);
      set("sp-win", s.step >= 3 && revealing && ((round.result.winner === "spy") === (round.result.spy === id)));
      set("sp-lose", s.step >= 3 && revealing && !((round.result.winner === "spy") === (round.result.spy === id)));
      if (dressed && revealing) {
        dress(seat, outfitOf(round.result, id));
        seat.role.textContent = id === round.result.spy ? "Шпион" : (round.result.roles && round.result.roles[id]) || "";
      } else {
        seat.role.textContent = "";
      }
      const [ex, ey] = look(pos, focusPos);
      seat.seat.style.setProperty("--ex", `${ex}px`);
      seat.seat.style.setProperty("--ey", `${ey}px`);
      const card = s.cards.get(id);
      card.flip.classList.toggle("sp-flip", s.flipped.has(id));
      if (revealing) {
        const spyCard = round.result.spy === id;
        card.face.textContent = spyCard ? "?" : Array.from(round.result.location.zh || "")[0] || "";
        card.face.className = spyCard ? "sp-s" : "";
      }
    });
    syncBeams(s, round, ctx.you);
  }

  function beamBetween(s, from, to) {
    const a = s.pos.get(from);
    const b = s.pos.get(to);
    if (!a || !b) return null;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const sx = a.x + (dx / len) * 30;
    const sy = a.y + (dy / len) * 26 - 6;
    return { x: Math.round(sx), y: Math.round(sy), len: Math.max(10, Math.round(len - 62)), ang: Math.round((Math.atan2(dy, dx) * 1800) / Math.PI) / 10 };
  }

  /* Красная стрелка от обвинителя к обвиняемому; в финале — ваш собственный
     голос. Чужие финальные голоса сервер не показывает. */
  function syncBeams(s, round, you) {
    const want = [];
    if (round.phase === "vote" && round.vote) want.push([round.vote.accuser, round.vote.target, "sp-red", "#ff5a4e"]);
    if (round.phase === "final_vote" && round.final_vote && round.final_vote.your_vote != null) {
      want.push([you, round.final_vote.your_vote, "", PALETTE[s.ids.indexOf(you) % PALETTE.length] || "#ffcc66"]);
    }
    const keys = new Set();
    for (const [from, to, cls, color] of want) {
      const key = `${from}>${to}`;
      keys.add(key);
      if (s.beams.has(key)) continue;
      const g = beamBetween(s, from, to);
      if (!g) continue;
      const beam = el("div", `sp-beam ${cls}`.trim());
      beam.style.left = `${g.x}px`;
      beam.style.top = `${g.y}px`;
      beam.style.width = `${g.len}px`;
      beam.style.transform = `rotate(${g.ang}deg)`;
      beam.style.setProperty("--c", color);
      beam.append(el("i"));
      s.room.insertBefore(beam, s.pool);
      s.beams.set(key, beam);
    }
    for (const [key, beam] of s.beams) {
      if (!keys.has(key)) { beam.remove(); s.beams.delete(key); }
    }
  }

  /* ---------- вход ---------- */

  function ringFor(s, c, round) {
    const span = s.clock;
    const { ring } = s;
    let caption = "ДО КОНЦА РАУНДА";
    let seconds = 0;
    let key = null;
    let total = 1;
    ring.classList.remove("sp-paused", "sp-urgent");
    if (round.phase === "discussion") {
      key = "round";
      seconds = round.seconds_left || 0;
      total = Math.max(60, (c.room.settings.minutes || 8) * 60);
    } else if (round.phase === "vote") {
      caption = "ТАЙМЕР НА ПАУЗЕ";
      seconds = round.seconds_left || 0;
      total = Math.max(60, (c.room.settings.minutes || 8) * 60);
      ring.classList.add("sp-paused");
    } else if (round.phase === "final_vote") {
      caption = "ФИНАЛ";
      key = "final";
      seconds = round.final_vote.seconds_left || 0;
      total = FINAL_SECONDS;
    } else {
      caption = "РАСКРЫТИЕ";
    }
    if (key) { span.dataset.timer = key; span.dataset.total = String(total); }
    else { delete span.dataset.timer; delete span.dataset.total; }
    span.classList.remove("is-low", "is-critical");
    if (round.phase === "reveal") span.firstChild.textContent = "—";
    else span.firstChild.textContent = c.format(seconds);
    span.lastChild.textContent = caption;
    ring.style.setProperty("--p", round.phase === "reveal" ? "0" : String(Math.round(Math.min(1, seconds / total) * 100)));
    if (key && seconds <= 30) ring.classList.add("sp-urgent");
  }

  /* Возвращает постоянный узел комнаты. opts: selectable(id), armedId,
     onPick(id) — выбор игрока касанием за столом. */
  function draw(c, round, opts) {
    if (!stage) stage = mount();
    const s = stage;
    const you = c.you;
    const ids = round.participants.slice();
    s.ctx = { round, opts: opts || {}, you };
    s.pos = layout(ids, you);
    s.ids = ids;
    // Игроки приходят и уходят между раундами; сидящие остаются теми же узлами.
    ids.forEach((id, k) => {
      let seat = s.seats.get(id);
      if (!seat) {
        seat = buildSeat();
        seat.av.addEventListener("click", () => { if (seat.handler) seat.handler(); });
        const card = buildCard();
        s.cards.set(id, card);
        s.seats.set(id, seat);
        s.room.insertBefore(card.slot, s.pool);
        s.room.append(seat.seat);
      }
      seat.av.style.setProperty("--pc", PALETTE[k % PALETTE.length]);
      seat.seat.style.setProperty("--pc", PALETTE[k % PALETTE.length]);
      seat.seat.style.setProperty("--bd", `${-k * 0.7}s`);
      const pos = s.pos.get(id);
      seat.seat.style.left = `${pos.x}px`;
      seat.seat.style.top = `${pos.y}px`;
      const name = c.nameOf(id);
      if (seat.name.textContent !== name) seat.name.textContent = name;
      seat.av.setAttribute("aria-label", name);
      // Карточка на столе — по направлению к центру.
      const card = s.cards.get(id);
      const cx = Math.round(CX + (pos.x - CX) * 0.72);
      const cy = Math.round(CY + (pos.y - CY) * 0.72);
      card.slot.style.left = `${cx}px`;
      card.slot.style.top = `${cy}px`;
      card.slot.style.transform = `rotate(${Math.round((Math.atan2(CY - pos.y, CX - pos.x) * 180) / Math.PI + 90)}deg)`;
      card.slot.style.setProperty("--d", `${0.08 * ((k + 5) % 6)}s`);
    });
    for (const [id, seat] of s.seats) {
      if (!ids.includes(id)) { seat.seat.remove(); s.cards.get(id).slot.remove(); s.seats.delete(id); s.cards.delete(id); s.dressed.delete(id); s.flipped.delete(id); }
    }
    // Новый раунд: раздача, одежда снимается.
    if (s.round !== round.number) {
      clearTimers(s);
      s.round = round.number;
      s.dressed.clear();
      s.flipped.clear();
      s.spotId = null;
      s.room.classList.remove("sp-shake");
      setStep(s, 3);
      for (const card of s.cards.values()) card.flip.classList.remove("sp-flip");
      for (const seat of s.seats.values()) seat.outfit = "";
      if (full() && round.phase !== "reveal") {
        s.room.classList.add("sp-dealing");
        later(s, 1800, () => s.room.classList.remove("sp-dealing"));
      }
    }
    if (round.phase === "vote" && round.vote) { if (s.spotId !== round.vote.target) spotAt(s, round.vote.target); }
    else if (round.phase !== "reveal") s.spotId = null;
    if (round.phase === "reveal" && round.result && s.revealRound !== round.number) {
      // Раскрытие, которое мы видим «вживую», разыгрываем; на загрузке в
      // уже закрытом раунде — показываем итог сразу.
      const live = ["discussion", "vote", "final_vote"].includes(s.phase);
      s.revealRound = round.number;
      s.phase = round.phase;
      s.ctx = { round, opts: opts || {}, you };
      if (live) playReveal(s, round.result); else finalReveal(s, round.result);
    }
    s.phase = round.phase;
    ringFor(s, c, round);
    apply(s);
    requestAnimationFrame(() => fit(s));
    return s.wrap;
  }

  function drop() {
    if (!stage) return;
    clearTimers(stage);
    stage = null;
  }

  window.ZhidaoSpyStage = { draw, drop };
}());
