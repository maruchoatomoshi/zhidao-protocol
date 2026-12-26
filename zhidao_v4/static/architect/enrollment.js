"use strict";
(() => {
  const el = byId, dialog = el("enroll"), form = el("rosterForm");
  const submit = el("commitRoster"), note = el("rosterNote"), person = el("accountChoice");
  let mode, pending, generation = 0, busy = false, accounts = [], saved = false, unprinted = false;
  // Листки лежат прямо в body: при печати скрывается всё остальное.
  const slips = document.createElement("div");
  slips.id = "slips";
  document.body.append(slips);
  function line(parent, text, tag = "p") {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  }
  function edit() {
    pending = null;
    el("editor").hidden = false;
    el("reviewList").hidden = el("revise").hidden = true;
    el("reviewList").replaceChildren();
    submit.textContent = "Проверить";
    note.textContent = "";
  }
  function close() {
    generation++;
    dialog.close();
    form.reset();
    edit();
    accounts = [];
    slips.replaceChildren();
    unprinted = false;
    for (const id of ["secrets", "squads", "looseList", "accountChoice", "teamNames", "trip"]) el(id).replaceChildren();
    if (saved && state.account && state.view === "accounts") {
      loadPeople();
      loadConsole(false);
    }
    saved = false;
  }
  function selectedPerson() {
    const account = accounts[person.selectedIndex - 1];
    el("team").value = account?.squad || "";
    el("staff").checked = !!(account?.operator || account?.membership_role === "operator");
    el("staff").disabled = el("staff").checked;
  }
  // Дети без отряда — галочками, всех сразу; список ниже остаётся для перевода одного.
  const ticked = () => [...el("looseList").querySelectorAll("input:checked")].map(i=>Number(i.value));
  function tick() {
    const many = ticked().length;
    el("looseTitle").textContent = "Без отряда · "+el("looseList").children.length+(many ? " · выбрано "+many : "");
    el("onePerson").hidden = many > 0;
    if (many) { el("staff").checked = false; person.value = ""; }
    el("staff").closest("label").hidden = many > 0;
  }
  function paintLoose() {
    el("looseList").replaceChildren(...(mode !== "assign" ? [] : accounts.filter(a=>
      a.membership === "active" && !a.group_id && !a.operator && a.id !== state.account?.id)).map(a=>{
        const label = document.createElement("label"), box = document.createElement("input");
        box.type = "checkbox"; box.value = a.id; box.onchange = tick;
        label.append(box, " "+a.name);
        return label;
      }));
    el("loose").hidden = !el("looseList").children.length;
    tick();
  }
  function problem(error) {
    if (error.status === 401) {
      saved = false;
      close();
      resetState();
      showLogin();
      return;
    }
    note.textContent = [400,403,409].includes(error.status) ? error.message :
      "Не удалось получить ответ. Проверьте список аккаунтов перед повтором.";
  }
  async function refresh() {
    const id = ++generation;
    edit();
    submit.disabled = true;
    el("team").value = "";
    el("teamNames").replaceChildren();
    person.replaceChildren();
    el("squads").replaceChildren();
    el("looseList").replaceChildren();
    if (!el("trip").value) { note.textContent = "Нет доступных сезонов."; return; }
    note.textContent = "Загрузка отрядов…";
    try {
      const result = await api("/api/v4/admin/roster/"+el("trip").value);
      if (id !== generation) return;
      accounts = result.accounts;
      person.add(new Option("Выберите аккаунт",""));
      for (const a of accounts) {
        person.add(new Option([a.name, a.login || "№ "+a.id, a.squad].filter(Boolean).join(" · "), a.id));
      }
      for (const g of result.groups) {
        el("teamNames").append(new Option(g.name,g.name));
        const row = document.createElement("details");
        line(row, g.name+" · "+g.size+(g.capacity ? " / "+g.capacity : ""), "summary");
        for (const a of accounts.filter(a=>a.group_id===g.id)) {
          line(row,a.name+(a.membership_role==="operator" ? " · вожатый" : ""));
        }
        el("squads").append(row);
      }
      if (mode === "assign") selectedPerson();
      paintLoose();
      note.textContent = "Новые отряды появятся после подтверждения.";
      submit.disabled = false;
    } catch (e) { if (id === generation) problem(e); }
  }
  function open(kind) {
    mode = kind;
    saved = busy = false;
    el("enrollTitle").textContent = {create:"Новый аккаунт", import:"Импорт учеников", assign:"Распределить по отрядам"}[mode];
    el("credentials").hidden = true;
    form.hidden = false;
    el("singleEntry").hidden = mode !== "create";
    el("singleGroup").hidden = mode === "import";
    el("bulk").hidden = mode !== "import";
    el("choosePerson").hidden = mode !== "assign";
    el("staff").disabled = false;
    el("trip").replaceChildren(...state.seasons.filter(s=>["draft","active"].includes(s.status))
      .map(s=>new Option(s.name+(s.status==="draft"?" · черновик":""),s.id,false,s.id===state.selectedSeason?.id)));
    dialog.showModal();
    refresh();
  }
  function review(data, result) {
    pending = {...data,review:result.review};
    el("editor").hidden = true;
    el("reviewList").hidden = el("revise").hidden = false;
    const list = el("reviewList");
    line(list,el("trip").selectedOptions[0].textContent,"h3");
    if (result.skipped?.length) line(list,"Уже добавлены, пропущу: "+result.skipped.map(s=>s.name+" ("+s.login+")").join(", "));
    for (const r of result.plan) {
      line(list,r.name+" · "+(r.login || "№ "+r.old.id),"strong");
      line(list,[r.old?.squad ? r.old.squad+" → "+r.group : r.group || "без отряда",
        r.group && !r.group_id ? "новый отряд" : "",r.staff?"вожатый":"ученик"].filter(Boolean).join(" · "));
    }
    note.textContent = result.plan.some(r=>r.grant) ?
      "Будут выданы права оператора на весь сезон, включая другие отряды. Проверьте аккаунт." :
      "Проверьте состав. Статус сезона и баланс останутся прежними.";
    submit.textContent = mode === "assign" ? "Подтвердить назначение"+(result.plan.length > 1 ? " · "+result.plan.length : "") : "Создать аккаунты · "+result.plan.length;
    dialog.scrollTop = 0;
  }
  function success(result) {
    saved = true;
    pending = null;
    form.hidden = true;
    el("enrollTitle").textContent = result.passwords.length ? "Создано аккаунтов · "+result.count : "Назначение сохранено";
    el("credentials").hidden = false;
    el("credentials").querySelector("p").hidden = !result.passwords.length;
    el("printSlips").hidden = !result.passwords.length;
    el("doneEnroll").textContent = "Готово";
    unprinted = result.passwords.length > 0;
    for (const item of result.passwords) {
      const slip = document.createElement("section");
      line(slip,"ZHIDAO · Хайнань","small");
      line(slip,item.name,"h3");
      if (item.group) line(slip,item.group,"small");
      line(slip,"Открой: " + location.host + "/app/os-1.9/");
      line(slip,"Логин: " + item.login,"code");
      line(slip,"Пароль: " + item.password,"code");
      line(slip,"Это только твоё. Никому не показывай.","small");
      slips.append(slip);
      const row = document.createElement("details");
      line(row,item.login+" · показать пароль","summary");
      line(row,item.password,"code");
      el("secrets").append(row);
    }
    dialog.scrollTop = 0;
  }
  form.onsubmit = async event => {
    event.preventDefault();
    if (busy || submit.disabled) return;
    const data = pending || {season:Number(el("trip").value),mode};
    if (!pending) {
      if (mode === "import") { data.sheet = el("sheet").value; data.surname_first = el("surnameFirst").checked; }
      else {
        data.group = el("team").value;
        data.staff = el("staff").checked;
        if (mode === "create") { data.name = el("newName").value; data.login = el("newLogin").value; }
        else if (ticked().length) data.accounts = ticked();
        else if (person.value) data.account = Number(person.value);
        else { note.textContent = "Отметьте детей или выберите аккаунт."; return; }
      }
    }
    const id = ++generation;
    busy = submit.disabled = el("editor").disabled = el("revise").disabled = el("exitEnroll").disabled = true;
    note.textContent = pending ? "Сохраняем…" : "Проверяем список…";
    try {
      const result = await api("/api/v4/admin/roster",{method:"POST",body:data});
      if (id !== generation) return;
      if (pending) success(result);
      else review(data,result);
    } catch (e) {
      if (id === generation) { edit(); problem(e); }
    } finally {
      busy = submit.disabled = el("editor").disabled = el("revise").disabled = el("exitEnroll").disabled = false;
    }
  };
  el("upload").onchange = async event => {
    const file = event.target.files[0], id = generation;
    if (!file) return;
    el("sheet").value = "";
    event.target.value = "";
    if (file.size > 128000) { note.textContent = "Слишком большой файл."; return; }
    try {
      const text = new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
      if (id !== generation) return;
      if (text.length > 32000) throw Error();
      el("sheet").value = text;
      note.textContent = "Список загружен. Проверьте строки.";
    } catch { if (id === generation) note.textContent = "Нужен текстовый CSV в UTF-8 до 32 000 символов."; }
  };
  el("trip").onchange = refresh;
  person.onchange = selectedPerson;
  el("revise").onclick = edit;
  // Закрыть без печати — пароли пропадут навсегда, поэтому со второго нажатия.
  function leave() {
    if (!unprinted) return close();
    unprinted = false;
    el("doneEnroll").textContent = "Листки не напечатаны. Закрыть всё равно?";
    el("doneEnroll").scrollIntoView({block:"nearest"});
  }
  el("printSlips").onclick = () => { unprinted = false; el("doneEnroll").textContent = "Готово"; window.print(); };
  el("exitEnroll").onclick = el("doneEnroll").onclick = leave;
  dialog.oncancel = e => { e.preventDefault(); if (!busy) leave(); };
  document.querySelectorAll("[data-enroll]").forEach(b=>b.onclick=()=>open(b.dataset.enroll));
  document.addEventListener("visibilitychange",()=>{
    if (document.hidden) el("secrets").querySelectorAll("details").forEach(d=>d.open=false);
  });
  window.addEventListener("pagehide",()=>{ saved=false; close(); });
})();
