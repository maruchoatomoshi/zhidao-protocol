"use strict";
// «Первый вход детей»: открыть и закрыть выдачу входа по имени и кодовому слову (first_login.py).
window.firstLoginPanel = (() => {
  const el = byId, panel = el("firstLoginPanel");
  let seq = 0, busy = false;
  const path = season => "/api/v4/seasons/" + season.id + "/first-login";
  function names(gate) {
    el("firstWho").replaceChildren();
    for (const [key, title] of [["entered","Вошли в приложение"],["issued","Получили пароль, но не вошли"],["none","Ещё нет"]]) {
      const list = gate.who[key];
      if (!list.length) continue;
      const head = document.createElement("b"), line = document.createElement("p");
      head.textContent = title + " (" + list.length + ")";
      line.textContent = list.join(", ");
      el("firstWho").append(head, line);
    }
  }
  function draw(gate) {
    names(gate);
    el("firstWord").value = gate.word;
    el("firstState").textContent = (gate.open ? "Открыта. Кодовое слово: " + gate.word + "." : "Закрыта.") +
      " Получили вход: " + gate.got + ", ещё нет: " + gate.waiting + ".";
    el("firstOpen").hidden = gate.open;
    el("firstClose").hidden = !gate.open;
  }
  async function update() {
    const mine = ++seq, season = state.selectedSeason;
    el("firstOpen").hidden = el("firstClose").hidden = true;
    el("firstWord").value = "";
    el("firstWho").replaceChildren();
    if (!panel.open) return;
    if (!season || !["draft", "active"].includes(season.status)) {
      el("firstState").textContent = "Выдача доступна, пока сезон не завершён.";
      return;
    }
    el("firstState").textContent = "Загружаем…";
    try {
      const gate = await api(path(season));
      if (mine === seq) draw(gate);
    } catch {
      if (mine === seq) el("firstState").textContent = "Не загрузилось. Нажмите ↻ и откройте раздел снова.";
    }
  }
  async function set(open) {
    const season = state.selectedSeason;
    if (busy || !season) return;
    busy = el("firstOpen").disabled = el("firstClose").disabled = true;
    const mine = ++seq;
    try {
      const gate = await api(path(season), { method: "POST", body: { open, word: el("firstWord").value } });
      if (mine === seq) draw(gate);
      showToast(open ? "Выдача открыта" : "Выдача закрыта");
    } catch (error) {
      if (mine === seq) el("firstState").textContent = typeof error?.message === "string" ? error.message : "Не получилось. Проверьте связь.";
    } finally {
      busy = el("firstOpen").disabled = el("firstClose").disabled = false;
    }
  }
  panel.addEventListener("toggle", update);
  el("firstOpen").onclick = () => set(true);
  el("firstClose").onclick = () => set(false);
  return { update };
})();
