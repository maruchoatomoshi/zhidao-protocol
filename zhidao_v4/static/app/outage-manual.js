(() => {
  "use strict";
  // Инструкция экспертов в оформлении демо OS. Текст и правила приходят от сервера
  // (game.manual): у техника их нет, а здесь ничего не придумано.
  const ARROWS = { up: "↑", down: "↓", left: "←", right: "→" };
  const NAMES = { wires: "Провода", keypad: "Замок", compass: "Навигация", number: "Счётчик" };
  const root = document.getElementById("manual");
  let shown = "";
  let page = "";
  let manual = {};
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tile = (zh, py, extra) => `<div class="tile"><b>${esc(zh)}</b><small>${esc(py)}</small>${extra || ""}</div>`;
  function body(type) {
    const m = manual[type];
    if (!m) return "";
    let html = `<p>${esc(m.intro)}</p>`;
    if (type === "wires") {
      html += `<div class="tiles colors">${m.colors.map((c) => tile(c.zh, c.pinyin, esc(c.ru))).join("")}</div><div class="rules">`;
      html += Object.entries(m.rules).map(([n, rules]) => `<details ${n === "4" ? "open" : ""}><summary>${n} ${n > 4 ? "проводов" : "провода"}</summary><ol>${rules.map((r) => `<li>${esc(r)}</li>`).join("")}</ol></details>`).join("");
      html += "</div>";
    } else if (type === "keypad") {
      html += `<div class="columns">${m.columns.map((col, i) => `<section><strong>0${i + 1}</strong>${col.map((c) => tile(c.zh, c.pinyin, `<span>${esc(c.ru)}</span>`)).join("")}</section>`).join("")}</div>`;
    } else if (type === "compass") {
      html += `<div class="tiles">${m.table.map((r) => tile(r.zh, r.pinyin, `${ARROWS[r.direction] || ""} ${esc(r.ru)}`)).join("")}</div>`;
    } else if (type === "number") {
      html += `<div class="example">十三 = 13　 二十 = 20　 四十五 = 45</div><div class="tiles nums">${m.digits.map((d) => tile(d.zh, d.pinyin, String(d.value))).join("")}</div>`;
    }
    return html;
  }
  function draw() {
    const types = Object.keys(NAMES).filter((t) => manual[t]);
    if (!types.length) { root.innerHTML = ""; return; }
    if (!types.includes(page)) page = types[0];
    const keep = root.querySelector(".text") ? root.scrollTop : 0;
    root.innerHTML = `<nav class="n${types.length}">${types.map((t) => `<button data-page="${t}" class="${t === page ? "on" : ""}">${NAMES[t]}</button>`).join("")}</nav><div class="text">${body(page)}</div>`;
    root.scrollTop = keep;
  }
  root.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-page]");
    if (button) { page = button.dataset.page; draw(); root.scrollTop = 0; }
  });
  window.addEventListener("message", (event) => {
    if (event.origin !== location.origin || !event.data || event.data.zhidao !== "manual" || event.data.type !== "manual") return;
    const key = JSON.stringify(event.data.manual || {});
    if (key === shown) return;
    shown = key;
    manual = event.data.manual || {};
    draw();
  });
  parent.postMessage({ zhidao: "manual", type: "ready" }, location.origin);
})();
