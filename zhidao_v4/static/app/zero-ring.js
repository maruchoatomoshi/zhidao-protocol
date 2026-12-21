(function () {
  "use strict";
  const root = new URL("assets/zero/", document.currentScript.src);
  const instances = new WeakMap();
  const { sin, cos, PI } = Math;
  const tau = PI * 2;
  const teal = "#58fff1";
  const clamp = x => Math.max(0, Math.min(1, x));
  function ease(x) {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  }

  function probe() {
    try {
      const gl = document.createElement("canvas").getContext("webgl");
      if (!gl) return false;
      const ext = gl.getExtension("WEBGL_lose_context");
      if (ext) ext.loseContext();
      return !!document.createElement("canvas").getContext("2d") &&
        !!window.IntersectionObserver && !!window.requestAnimationFrame;
    } catch (_) { return false; }
  }
  const supported = probe();

  function paint(c, w, h, state) {
    const { t, level, x, y } = state;
    let color = teal, split = 0, lift = 0, open = 0, alpha = 1;
    let radius;
    const fault = level === 1 ? Math.max(0, 1 - Math.abs(t % 7 - 3) * 5) : 0;
    split = [0, fault * .12, .16, .66][level];
    radius = Math.min(w, h) * (.355 - split * .04);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, h);
    // Scene transitions
    const progress = state.elapsed;
    if (state.mode === "blackout") {
      color = ({c1_zero:teal,c2_purge:"#ffc956",c3_protect:"#f4fdff",c4_plan:"#529fff"})[state.cause] || teal;
      const action = state.action;
      split = action === "return" ? 1-ease(progress/1.65) :
        action === "calm" ? 1 : ease(progress/1.25);
      radius *= .95-.18*split;
      // Perspective tunnel leaves the middle free for the OS text layer.
      c.save();
      c.translate(w/2,h/2);
      c.strokeStyle = color+"38";
      c.lineWidth = 1;
      c.beginPath();
      for (let i=0;i<20;i++) {
        const a = tau*i/20;
        c.moveTo(cos(a)*w*.14,sin(a)*h*.14);
        c.lineTo(cos(a)*w,sin(a)*h);
      }
      for (let i=0;i<10;i++) {
        const d = .12 + .78*Math.pow(1-((i+t*.48+split*2)%10)/10,2);
        c.rect(-w*d,-h*d,2*w*d,2*h*d);
      }
      c.stroke();
      c.restore();
      split *= 1.38;
    }
    const finale = state.mode === "finale";
    const ending = state.ending;
    let change = 0;
    if (finale) {
      const assembled = state.action === "become" ? 1 : ease(progress/1.65);
      change = ease((state.action === "become" ? progress : progress-1.65)/1.55);
      split = (1-assembled)*1.65;
      radius *= .73 + .27*assembled;
      if (ending === "control" && change>.08) color = "#ffd171";
      if (ending === "freedom") {
        open = change*.89;
        lift = change*.62;
        radius *= 1-change*.32;
      }
      if (ending === "reboot") {
        alpha = 1-.96*sin(change*PI);
        radius *= .72+.28*alpha;
        if (change>.56) color = "#aeedff";
      }
    }
    const cx = w / 2 + x * radius * .09, cy = h / 2 - (.16 + lift) * radius;
    c.translate(cx, cy);
    c.scale(radius, radius);
    c.globalAlpha = alpha;
    function glow(px, py, r, tint) {
      const g = c.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(.12, tint);
      g.addColorStop(.36, tint + "50");
      g.addColorStop(1, tint + "00");
      c.fillStyle = g;
      c.fillRect(px-r, py-r, 2*r, 2*r);
    }
    glow(0, 0, .32 + .05 * sin(t*2), color);
    c.fillStyle = color + "18";
    c.fillRect(-1.85, -.009, 3.7, .018);
    // Tilt the disc around its local X axis. Each shard has independent depth.
    const tilt = .66 + .12 * sin(t*.54) + y*.19;
    const roll = -.32 + .13 * sin(t*.35) + x*.2;
    const ct = cos(tilt), st = sin(tilt), cr = cos(roll), sr = sin(roll);
    let dx = 0, dy = 0, dz = 0;
    function vertex(a, r, z, first) {
      const u = r*cos(a)+dx, v = r*sin(a)+dy;
      const depth = v*st + (z+dz)*ct;
      const scale = 4 / (4-depth);
      const b = v*ct - (z+dz)*st;
      const px = (u*cr-b*sr)*scale, py = (u*sr+b*cr)*scale;
      if (first) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    function arc(a, b, r, z, tint, width, steps) {
      c.beginPath();
      for (let i=0; i<=steps; i++) vertex(a+(b-a)*i/steps,r,z,i===0);
      c.strokeStyle = tint;
      c.lineWidth = width;
      c.stroke();
    }
    if (open < .1) {
      arc(0,tau,1.18,0,color+"53",.009,90);
      arc(t,-0.9+t,.63,0,color,.018,16);
      c.beginPath();
      for (let i=0; i<96; i++) {
        const a = i*tau/96-t*.09;
        vertex(a,1.22,0,true);
        vertex(a,i%8 ? 1.25 : 1.31,0);
      }
      c.strokeStyle = color+"aa";
      c.lineWidth = .012;
      c.stroke();
    }
    const phase = t*.23;
    const count = 16, step = tau/count;
    // Draw the far side first, then the near side, with layered bevels.
    for (let pass=0; pass<2; pass++) {
      for (let i=0; i<count; i++) {
        const mid = phase + i*step;
        if ((sin(mid)>0 ? 1 : 0) !== pass) continue;
        if (open && sin(mid) < -1 + open) continue;
        const drift = split * (.17 + .34*sin(i*13+t*.7));
        dx = cos(mid)*drift;
        dy = sin(mid)*drift;
        dz = split*.42*cos(7*i+t*.8);
        const gap = .007 + split*(i%3 ? .032 : .12);
        const a = mid-step/2+gap, b = mid+step/2-gap;
        const hot = (level>=2 || fault>.1) && i%5===1;
        const tint = hot ? "#ff526d" : color;
        arc(a,b,.93,-.14,"#03182e",.205,7);
        arc(a,b,.93,-.09,tint+"79",.198,7);
        arc(a,b,.93,-.045,"#083457",.19,7);
        arc(a,b,.93,0,tint,.169,7);
        arc(a,b,.93,0,"#032646ac",.112,7);
        arc(a,b,.96,0,"#e8ffff",.016,7);
        arc(a+.02,mid,.91,0,tint,.032,4);
        arc(a,b,.79,.04,tint+"bf",.013,7);
        if (hot) {
          for (let j=0; j<5; j++) {
            const d = (t*.65+j*.2)%1;
            arc(a+d*.12,a+d*.12+.028,1+d*.29,d*.23,tint,.026,1);
          }
        }
      }
    }
    // Ending ornament
    if (change && ending === "control") {
      c.globalAlpha = change;
      c.strokeStyle = color;
      c.lineWidth = .012;
      c.beginPath();
      for (let i=-4; i<=4; i++) {
        const k = i*.3, v = 1.12-Math.abs(k)*.17;
        c.moveTo(k,-v); c.lineTo(k,v);
        c.moveTo(-v,k*.8); c.lineTo(v,k*.8);
      }
      c.stroke();
      c.strokeRect(-1.21,-.98,2.42,1.96);
    }
    if (change && ending === "balance") {
      c.globalAlpha = change;
      for (let i=0; i<12; i++) {
        const a = i*tau/12+t*.08;
        const px = 1.54*cos(a), py = 1.09*sin(a)+.05*sin(i+t*2);
        glow(px,py,.21,"#ffcd72");
        c.fillStyle = "#ffedac";
        c.fillRect(px-.016,py+.035,.032,.078);
      }
    }
    if (change && ending === "freedom") {
      for (let i=0; i<12; i++) {
        const f = (t*.42+i*.17)%1;
        glow(sin(11*i)*(.3+f),1.9-f*2.5,.07,"#adfaff");
      }
    }
    if (change && ending === "reboot") {
      c.globalAlpha = 1;
      c.fillStyle = "#dfffff";
      c.fillRect(-.045,-.13,.09,.26);
      arc(0,tau,.47+change,.15,"#baffff88",.018,80);
    }
    c.globalAlpha = 1;
  }

  function mount(host, options = {}, fixed = false) {
    const old = instances.get(host);
    if (old) old.destroy();
    const mode = options.mode || "hub";
    const stage = document.createElement("div");
    stage.className = "zr-stage";
    stage.setAttribute("aria-hidden", "true");
    const poster = new Image();
    poster.alt = "";
    let asset = "ring/ring-static.svg";
    const emblem = mode === "stamp" || mode === "badge";
    if (mode === "stamp") {
      const codes = ["signal00","discrepancy","first_contact","key_done","own_path","voice_counted"];
      asset = "stamps/" + (codes.includes(options.code) ? options.code : "signal00") + ".svg";
    }
    if (mode === "badge") {
      const codes = ["agent","engineer","liaison","netrunner","observer"];
      asset = "factions/" + (codes.includes(options.code) ? options.code : "agent") + ".svg";
    }
    if (emblem) {
      stage.classList.add("zr-emblem");
      if (Number.isFinite(options.size)) stage.style.setProperty("--zr-size", Math.max(1,options.size)+"px");
    }
    function emboss() {
      const stamp = mode === "stamp";
      const u = state.elapsed;
      const angle = stamp ? 0 : 20*sin(state.t);
      const depth = stamp && state.action === "hit" ?
        1-ease(u/.30)-.09*Math.sin(PI*clamp((u-.3)/.15)) : 0;
      stage.style.setProperty("--zr-angle",angle+"deg");
      stage.style.setProperty("--zr-lift",depth*85+"px");
      stage.style.setProperty("--zr-shadow",3+Math.max(0,depth)*10+"px");
      if (stamp && (state.action !== "hit" || u>.55)) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = null;
      }
    }
    poster.src = new URL(asset, root).href;
    stage.appendChild(poster);
    host.appendChild(stage);
    const canvas = document.createElement("canvas");
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const live = supported && !fixed;
    const ctx = live ? canvas.getContext("2d") : null;
    const state = { mode, cause:options.cause, ending:options.ending, t:0, x:0, y:0, level:0, elapsed:0, action:"" };
    let visible = false, dead = false, frame = 0, last = null;
    let tx = 0, ty = 0, io, ro;
    function update(p = {}) {
      if (mode !== "hub") return;
      if (p.day != null) state.level = p.day<4 ? 0 : p.day<8 ? 1 : p.day<12 ? 2 : 3;
      if (Number.isFinite(p.glitch)) state.level = Math.round(clamp(p.glitch/3)*3);
    }
    function play(action) {
      if (dead) return;
      state.action = action;
      state.elapsed = 0;
      sync();
    }
    function resize() {
      const w = stage.clientWidth, h = stage.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2, 1024/Math.max(w,h));
      canvas.width = Math.round(w*dpr);
      canvas.height = Math.round(h*dpr);
    }
    function move(e) {
      if (!frame) return;
      const box = host.getBoundingClientRect();
      tx = clamp((e.clientX-box.left)/box.width)*2-1;
      ty = clamp((e.clientY-box.top)/box.height)*2-1;
    }
    function reset() { tx = ty = 0; }
    function tick(now) {
      frame = requestAnimationFrame(tick);
      if (last !== null && now-last < 32) return;
      const dt = last === null ? 0 : Math.min(.1,(now-last)/1000);
      last = now;
      state.t += dt;
      state.elapsed += dt;
      state.x += (tx-state.x)*.14;
      state.y += (ty-state.y)*.14;
      if (emblem) emboss();
      else if (canvas.width && canvas.height) paint(ctx,canvas.width,canvas.height,state);
    }
    function sync() {
      const animate = !!ctx && !media.matches;
      poster.hidden = animate && !emblem;
      stage.classList.toggle("zr-active",animate);
      canvas.hidden = !animate;
      if (!animate || !visible || document.hidden || dead) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = null;
      } else if (!frame) frame = requestAnimationFrame(tick);
    }
    function destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(frame);
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      window.removeEventListener("resize",resize);
      document.removeEventListener("visibilitychange",sync);
      media.removeListener(sync);
      host.removeEventListener("pointermove",move);
      host.removeEventListener("pointerleave",reset);
      stage.remove();
      instances.delete(host);
    }
    const api = { update, play, destroy };
    instances.set(host,api);
    update(options);
    if (ctx) {
      if (!emblem) stage.appendChild(canvas);
      if (!emblem) resize();
      io = new IntersectionObserver(entries => {
        visible = entries[entries.length-1].isIntersecting;
        sync();
      });
      io.observe(stage);
      if (!emblem && window.ResizeObserver) {
        ro = new ResizeObserver(resize);
        ro.observe(stage);
      } else if (!emblem) window.addEventListener("resize",resize);
      document.addEventListener("visibilitychange",sync);
      media.addListener(sync);
      if (mode === "hub") {
        host.addEventListener("pointermove",move);
        host.addEventListener("pointerleave",reset);
      }
      sync();
    }
    return api;
  }
  window.ZeroRing = { mount, supported, static: (host, mode) => mount(host,{mode},true) };
})();
