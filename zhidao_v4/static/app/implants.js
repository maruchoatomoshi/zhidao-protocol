"use strict";

/* Каталог имплантов и общая карточка предмета.

   Каталог строится из assets/implants/implants.json при первом открытии
   экрана, а не на старте: картинки нужны только тому, кто до каталога дошёл.

   Дизайн-проход 2026-12-08: вкладки по редкости (Легендарные, Улучшенные,
   Редкие) с количеством, поиск, компактные строки, подробности — в шторке.
   Вкладка при открытии — та, где уже есть что-то у игрока (сначала
   легендарные, потом улучшенные, потом редкие; нет ничего — редкие), так что
   легендарный имплант, как только он появился, открывает «Легендарные».

   Важное про честность: это справочник, а не инвентарь. Эффекты записаны
   так, как они работали в пекинском сезоне, но экономики (★ и REP) в V4
   ещё нет и ни один эффект не включён. Шторка и плашка обязаны это
   показывать — иначе человек прочитает «+20★ за перекличку» как обещание.

   Общий API для «Коллекции» (case-play.js): window.ZhidaoImplants —
   load(), setOwned(items), isOwned(), openSheet(code). Что у игрока есть,
   узнаёт каталог оттуда, второго запроса к серверу нет. */

(function () {
  const SOURCE = "./assets/implants/implants.json?v=52ec4476a6";
  const ART_BASE = "./assets/implants/";
  const ORDER = ["legendary", "upgraded", "rare"];
  const TAB_NAMES = { legendary: "Легендарные", upgraded: "Улучшенные", rare: "Редкие" };
  // Файл картинки не всегда совпадает с кодом предмета (код — из кейсов).
  const Kit = window.ZhidaoKit;

  let data = null;
  let loading = null;
  let built = false;
  let tab = "rare";
  let picked = false;
  let query = "";
  let owned = new Map();     // code -> { quantity, chip }
  const listeners = new Set();

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function load() {
    if (data) return Promise.resolve(data);
    if (!loading) {
      loading = fetch(SOURCE).then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
      }).then((json) => { data = json; return json; }, (err) => { loading = null; throw err; });
    }
    return loading;
  }

  const implants = () => (data && data.implants) || [];
  const byCode = (code) => implants().find((i) => i.code === code) || null;
  const qty = (code) => (owned.get(code) || { quantity: 0 }).quantity;

  function defaultTab() {
    for (const rarity of ORDER) {
      if (implants().some((i) => i.rarity === rarity && qty(i.code) > 0)) return rarity;
    }
    return "rare";
  }

  function setOwned(items) {
    owned = new Map((items || []).map((item) => [item.item_code, { quantity: item.quantity, chip: item.chip || null }]));
    if (!picked && data) tab = defaultTab();
    listeners.forEach((fn) => fn());
    if (built) draw(false);
  }

  /* — шторка предмета — */
  function sheet() { return document.getElementById("implantSheet"); }

  function openSheet(code) {
    const dialog = sheet();
    const implant = byCode(code);
    if (!dialog || !implant) return;
    const rarities = (data && data.rarities) || {};
    const rarity = rarities[implant.rarity] || {};
    const have = owned.get(code);
    dialog.className = `implant-sheet is-${implant.rarity}`;

    const close = el("button", "implant-sheet-x", "×");
    close.type = "button";
    close.setAttribute("aria-label", "Закрыть");
    close.addEventListener("click", () => dialog.close());

    const stage = el("div", "implant-sheet-stage");
    stage.append(el("i", "slot-foil"));
    const art = document.createElement("img");
    art.src = ART_BASE + implant.art;
    art.alt = "";
    stage.append(art);
    const head = el("div", "implant-sheet-head");
    const chips = el("div", "implant-sheet-chips");
    chips.append(el("span", "rar-chip", [rarity.label_ru, rarity.label_zh].filter(Boolean).join(" · ")),
      el("span", `own-tag${have ? "" : " is-no"}`, have ? `у вас ×${have.quantity}` : "ещё нет"));
    head.append(chips, el("h2", null, implant.name_ru));
    head.append(el("p", "implant-sheet-zh", [implant.name_zh, implant.pinyin].filter(Boolean).join(" · ")));

    const facts = el("div", "implant-sheet-facts");
    const fact = (label, text) => { const box = el("div", "implant-fact"); box.append(el("small", null, label), el("b", null, text)); return box; };
    facts.append(fact("ЭФФЕКТ", implant.effect_ru), fact("СТАТУС", "Пока не включён"));

    const body = [close, stage, head, facts, el("p", "implant-sheet-lore", implant.lore_ru)];
    if (Array.isArray(implant.actions) && implant.actions.length) {
      const list = el("ul", "implant-sheet-actions");
      implant.actions.forEach((a) => {
        const li = el("li");
        li.append(el("strong", null, a.label_ru), document.createTextNode(` — ${a.hint_ru}`));
        list.append(li);
      });
      body.push(list);
    }
    const how = el("p", "implant-sheet-how");
    how.append(el("b", null, "Как получить: "), document.createTextNode(rarity.case_ru || ""));
    body.push(how);
    if (implant.art_season === "beijing") body.push(el("p", "implant-sheet-how", "Арт пока пекинский."));

    const chip = have && have.chip;
    const go = (screen, label) => {
      const button = el("button", "btn btn-action implant-sheet-go", label);
      button.type = "button";
      button.addEventListener("click", () => { dialog.close(); window.showScreen?.(screen); });
      body.push(button);
    };
    if (chip && chip[0] === "workshop") go("workshop", "Улучшить в Мастерской");
    else if (chip && chip[0] === "trade") go("trade", "Обменять дубль");
    else if (!have) go("cases", "Открыть кейсы");

    dialog.replaceChildren(...body);
    if (!dialog.open) dialog.showModal();
  }

  function wireSheet() {
    const dialog = sheet();
    if (!dialog || dialog.dataset.wired) return;
    dialog.dataset.wired = "1";
    // Тап по затемнению закрывает шторку.
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  }

  /* — каталог — */
  /* Карточка каталога: тот же «слот», что в коллекции. Это справочник, поэтому у ненайденного
     имя и эффект видны (поиск ищет по именам); приглушена только картинка. */
  function row(implant, rarities) {
    const have = owned.get(implant.code);
    const button = el("button", `imp-row is-${implant.rarity}${have ? " is-owned" : ""}`);
    button.type = "button";
    button.append(el("i", "slot-foil"));
    const stage = el("span", "imp-art");
    const art = document.createElement("img");
    art.src = ART_BASE + implant.art;
    art.alt = "";
    art.loading = "lazy";
    art.decoding = "async";
    stage.append(art);
    const text = el("span", "imp-text");
    const name = el("b", null, implant.name_ru);
    name.append(el("span", "imp-zh", implant.name_zh));
    text.append(name, el("small", null, implant.effect_ru));
    button.append(stage, text, el("span", `own-tag${have ? "" : " is-no"}`, have ? `у вас ×${have.quantity}` : "нет"));
    button.setAttribute("aria-label", `${implant.name_ru}, ${have ? `у вас ×${have.quantity}` : "ещё нет"}`);
    button.addEventListener("click", () => openSheet(implant.code));
    return button;
  }

  function matches(implant, text) {
    const hay = `${implant.name_ru} ${implant.name_zh} ${implant.pinyin || ""}`.toLowerCase();
    return hay.includes(text.toLowerCase());
  }

  function draw(animate) {
    const host = document.querySelector("#implantList");
    if (!host || !data) return;
    const rarities = data.rarities || {};
    const keepFocus = document.activeElement && document.activeElement.id === "implantSearch";
    const caret = keepFocus ? document.activeElement.selectionStart : 0;

    const note = el("p", "imp-honest");
    note.append(el("b", null, "Справочник, а не обещание. "), document.createTextNode("Эффекты записаны как в Пекине; в Хайнане они пока не включены."));

    const label = el("label", "imp-search");
    label.append(el("span", null, "⌕"));
    const input = document.createElement("input");
    input.id = "implantSearch";
    input.type = "search";
    input.placeholder = "Найти имплант";
    input.setAttribute("aria-label", "Найти имплант");
    input.value = query;
    input.addEventListener("input", () => { query = input.value.trim(); draw(false); });
    label.append(input);

    const tabs = el("div", "imp-tabs");
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", "Редкость");
    ORDER.forEach((rarity) => {
      const count = implants().filter((i) => i.rarity === rarity).length;
      const button = el("button", "imp-tab", TAB_NAMES[rarity]);
      button.type = "button";
      button.append(el("em", null, String(count)));
      button.setAttribute("aria-pressed", String(!query && tab === rarity));
      button.addEventListener("click", () => { tab = rarity; picked = true; query = ""; draw(true); });
      tabs.append(button);
    });

    const list = implants().filter((i) => (query ? matches(i, query) : i.rarity === tab));
    const grid = el("div", "imp-grid");
    if (list.length) list.forEach((i) => grid.append(row(i, rarities)));
    else grid.append(el("p", "imp-empty", "Ничего не нашлось."));
    const parts = [note, label, tabs, grid];
    if (data.art_note) parts.push(el("p", "implant-footnote", data.art_note));
    host.replaceChildren(...parts);
    if (keepFocus) { input.focus(); input.setSelectionRange(caret, caret); }
    if (animate && Kit && Kit.enter) Kit.enter([...host.querySelectorAll(".imp-row")], "rise", { spring: "pop", step: 30 });
  }

  async function build() {
    const host = document.querySelector("#implantList");
    if (!host) return;
    wireSheet();
    try {
      await load();
    } catch (err) {
      built = false;   // дать следующему заходу попробовать снова
      host.replaceChildren(el("p", "implant-loading", "Каталог не загрузился. Проверьте связь и откройте снова."));
      return;
    }
    // Каждый заход в каталог начинается с того, что есть у игрока.
    picked = false;
    query = "";
    tab = defaultTab();
    built = true;
    draw(true);
  }

  window.initImplantCatalogue = build;
  window.ZhidaoImplants = { load, setOwned, openSheet, byCode, onChange: (fn) => listeners.add(fn), isOwned: (code) => qty(code) > 0 };
}());
