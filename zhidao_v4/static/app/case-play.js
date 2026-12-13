"use strict";

/* Server-owned results. Pending request keys survive closing MAX; no RNG or
   balance mutation lives in this file. Preview never calls personal APIs. */
(function () {
  const $ = (id) => document.getElementById(id);
  const art = {
    implant_guanxi: "guanxi", implant_panda: "panda", implant_shaolin: "shaolin",
    implant_linguasoft: "linguasoft", implant_caishen: "caishen", implant_qilin: "qilin",
    implant_terracota: "terracota", implant_red_dragon: "honglong", implant_netwatch: "wangluoshouwei",
    implant_jade_warden: "jade_warden", implant_diplomat: "diplomat", implant_golden_nexus: "golden_nexus",
    implant_zhuque: "zhuque", implant_jinchan: "jinchan", implant_mianzi: "mianzi",
    implant_koi: "koi", implant_taiji: "taiji", implant_biancai: "biancai",
  };
  const tierNames = { gold: "Обычный / 普通", purple: "Редкий / 稀有", upgraded: "Улучшенный / 进阶", black: "Легендарный / 传说" };
  const tierShort = { gold: "Обычный", purple: "Редкий", upgraded: "Улучшенный", black: "Легендарный" };
  const glyphs = { empty: "○", fate_guard: "↻", walk: "◷", scan: "⌖" };
  let session = null, seasons = [], selected = null, snapshot = null;
  let busy = false, epoch = 0, historyBefore = null, grantBefore = null, grantDraft = null, historyExpanded = false;
  let rarity = null;

  /* Редкость и правила дублей — из тех же публичных файлов, что читает сервер
     (cases.json, workshop.json): экран подсказывает, а решает всё равно сервер.
     Обмен — предметы из кейсов, кроме купона; Мастерская берёт «вход» одинаковых
     и оставляет ещё «keep», поэтому подсказка появляется от input + keep штук. */
  async function loadRarity() {
    if (rarity) return rarity;
    try {
      const [casesRules, workshop] = await Promise.all(["./assets/cases/cases.json", "./assets/workshop/workshop.json"]
        .map(url => fetch(url, { cache: "force-cache" }).then(r => { if (!r.ok) throw new Error(url); return r.json(); })));
      const tier = {}, tradeable = new Set();
      for (const t of casesRules.tiers) for (const p of t.prizes) {
        tier[p.code] = t.code;
        if (p.reward.kind === "item" && p.code !== "walk") tradeable.add(p.code);
      }
      for (const item of workshop.items) tier[item.code] = item.tier;
      rarity = { tier, tradeable, notAccepted: new Set(workshop.not_accepted || []),
        steps: new Set(workshop.steps.map(s => s.from)), craft: workshop.input + workshop.keep };
    } catch (_) {
      rarity = { tier: {}, tradeable: new Set(), notAccepted: new Set(), steps: new Set(), craft: Infinity };
    }
    return rarity;
  }
  function clock(iso) {
    const moment = new Date(iso);
    if (Number.isNaN(moment.getTime())) return "";
    const time = moment.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
    return new Date().toDateString() === moment.toDateString() ? time
      : `${moment.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" })} ${time}`;
  }

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }
  function status(message) { $("caseStatus").textContent = message; }
  function signedIn() { return session && session.mode === "authenticated"; }
  function base() { return `/api/v4/seasons/${selected.id}/cases`; }
  function storageKey(kind) { return `zhidao.cases.${session.account.id}.${selected.id}.${kind}`; }
  function pending(kind) {
    try { return JSON.parse(localStorage.getItem(storageKey(kind)) || "null"); }
    catch (_) { return null; }
  }
  function remember(kind, payload) {
    const old = pending(kind);
    if (old) return old;
    const value = { key: crypto.randomUUID(), payload };
    // Do not start a non-recoverable write in a WebView refusing storage.
    localStorage.setItem(storageKey(kind), JSON.stringify(value));
    return value;
  }
  function forget(kind) { localStorage.removeItem(storageKey(kind)); }

  async function api(path, options = {}) {
    if (!signedIn()) throw new Error("Для этого нужен вход.");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const headers = { Accept: "application/json" };
      if (options.key) {
        const token = document.cookie.split("; ").find(v => v.startsWith("zhidao_v4_csrf="));
        headers["X-CSRF-Token"] = token ? decodeURIComponent(token.slice(token.indexOf("=") + 1)) : "";
        headers["X-Idempotency-Key"] = options.key;
        if (options.payload?.rules_version) headers["X-Case-Version"] = options.payload.rules_version;
        headers["Content-Type"] = "application/json";
      }
      const response = await fetch(path, { method: options.key ? "POST" : "GET",
        headers, credentials: "same-origin", cache: "no-store", signal: controller.signal,
        body: options.key ? JSON.stringify(options.payload || {}) : undefined });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) window.dispatchEvent(new Event("zhidao:session-expired"));
        const error = new Error(typeof data.detail === "string" ? data.detail : "Запрос отклонён. Проверьте поля.");
        error.status = response.status;
        throw error;
      }
      return data;
    } finally { clearTimeout(timer); }
  }

  function controls() {
    const retry = signedIn() && selected && pending("open");
    $("caseOpen").disabled = busy || !selected || (!retry && !(selected.can_play && snapshot && snapshot.scans > 0));
    $("caseOpen").textContent = retry ? "Восстановить результат" : "Сканировать · 1 попытка";
    document.querySelectorAll("[data-case-season]").forEach(n => { n.disabled = busy || !seasons.length; });
    // Выбор сезона нужен только тому, у кого сезонов несколько.
    document.querySelectorAll("[data-case-toolbar]").forEach(n => { n.hidden = seasons.length <= 1; });
    document.querySelectorAll("[data-case-refresh]").forEach(n => { n.disabled = busy; });
    $("caseGrantFields").disabled = busy || (selected && selected.status !== "active") || !!(signedIn() && selected && pending("grant"));
    $("caseGrantSubmit").disabled = busy || !selected || selected.status !== "active";
    $("caseGrantSubmit").textContent = signedIn() && selected && pending("grant") ? "Восстановить выдачу" : "Проверить выдачу";
  }

  function clearPersonal() {
    window.updateCaseRules?.(null);
    snapshot = null;
    $("caseHistory").replaceChildren(node("p", "", "Открытий пока нет."));
    historyExpanded = false;
    $("caseHistory").classList.add("is-collapsed");
    $("caseHistoryToggle").hidden = true;
    $("collectionNote").hidden = true;
    $("collectionStatus").hidden = false;
    lastItems = [];
    $("collectionProgress").hidden = true;
    $("collectionFilters").hidden = true;
    $("collectionMissing").hidden = true;
    window.ZhidaoImplants?.setOwned([]);
    $("caseInventory").replaceChildren();
    $("caseGrantMembers").replaceChildren();
    $("caseGrantGroup").replaceChildren();
    $("caseGrantLog").replaceChildren();
    $("caseAdmin").hidden = true;
    $("caseItemCount").textContent = "— предметов";
    $("caseHistoryMore").hidden = true;
    $("caseGrantMore").hidden = true;
    $("caseGrantStatus").textContent = "";
    $("caseGrantReason").value = "";
    document.querySelectorAll("[data-case-stars]").forEach(n => { n.textContent = "— ★"; });
    document.querySelectorAll("[data-case-scans]").forEach(n => { n.textContent = "— / 7"; });
    setScanCells(0);
    $("caseResultDialog").close();
    $("caseGrantDialog").close();
    ["caseResultTitle", "caseResultNote", "caseResultBalance", "caseResultTier", "caseGrantSummary"].forEach(id => { $(id).textContent = ""; });
    $("caseResultArt").removeAttribute("src");
    document.querySelectorAll("[data-collection-season]").forEach(n => { n.textContent = "—"; });
  }

  /* Заряд сканера: семь ячеек, как зелёные цифры счётчика ★. Число — в тексте рядом. */
  function setScanCells(count) {
    document.querySelectorAll("[data-scan-cells] i").forEach((cell, index) => cell.classList.toggle("on", index < count));
  }

  function showResult(result) {
    const dialog = $("caseResultDialog"), prize = result.prize, reward = prize.reward;
    $("caseResultTier").textContent = tierNames[result.tier];
    dialog.dataset.tier = result.tier;
    $("caseResultTitle").textContent = prize.name_ru;
    const image = $("caseResultArt"), filename = art[prize.code];
    const known = filename && window.ZhidaoImplants ? window.ZhidaoImplants.byCode(prize.code) : null;
    image.hidden = !filename;
    $("caseResultSeal").hidden = Boolean(filename);
    // Монета со знаком вместо абстрактной печати: +30, +60, а у предметов — их значок.
    const kind = filename ? "implant" : reward.kind === "stars" ? "stars" : prize.code === "empty" ? "empty" : "item";
    $("caseResultCard").dataset.kind = kind;
    $("caseResultSeal").textContent = reward.kind === "stars" ? `+${reward.amount}` :
      prize.code === "empty" ? "○" : prize.code === "fate_guard" ? "↻" : reward.kind === "item" ? "◷" :
        reward.kind === "scan" ? "⌖" : "★";
    const zh = $("caseResultZh");
    zh.hidden = !known;
    zh.textContent = known ? [known.name_zh, known.pinyin].filter(Boolean).join(" · ") : "";
    if (filename && !known && window.ZhidaoImplants) {
      window.ZhidaoImplants.load().then(() => {
        const found = window.ZhidaoImplants.byCode(prize.code);
        if (found && $("caseResultTitle").textContent === prize.name_ru) { zh.hidden = false; zh.textContent = [found.name_zh, found.pinyin].filter(Boolean).join(" · "); }
      }, () => {});
    }
    if (filename) image.src = `./assets/implants/${filename}.webp`;
    else image.removeAttribute("src");
    const deferred = reward.kind === "item" && reward.effect_state === "pending";
    $("caseResultNote").textContent = (result.guard_used ? "Гарант судьбы перебросил пустышку. " : "") +
      (deferred ? "Предмет в коллекции. Его использование и эффекты ещё не подключены." :
        prize.code === "empty" ? "В этот раз пусто. Попытка использована." : "Награда сохранена на сервере.");
    $("caseResultBalance").textContent = `После открытия: ${result.stars} ★ · ${result.scans}/7 попыток · запись №${result.opening_id}`;
    if (!dialog.open) dialog.showModal();
    if (window.ZhidaoSounds) window.ZhidaoSounds.play(result.tier === "gold" ? "open" : "rare");
  }

  function drawHistory(data, append = false) {
    const host = $("caseHistory");
    if (!append) host.replaceChildren();
    if (!data.items.length && !append) host.append(node("p", "", "Первый сигнал ещё впереди. Все результаты появятся здесь."));
    for (const row of data.items) {
      const prize = row.details.prize;
      const button = node("button", `case-history-row tier-${row.details.tier}`);
      button.type = "button";
      const thumb = node("span", "case-history-thumb");
      thumb.setAttribute("aria-hidden", "true");
      if (art[prize.code]) {
        const image = node("img"); image.src = `./assets/implants/${art[prize.code]}.webp`; image.alt = ""; image.loading = "lazy";
        thumb.append(image);
      } else thumb.textContent = glyphs[prize.code] || (prize.reward.kind === "stars" ? "★" : "◈");
      const text = node("span", "case-history-text");
      text.append(node("strong", "", prize.name_ru), node("small", "", `№${row.id} · ${tierShort[row.details.tier] || ""}`));
      button.append(thumb, text, node("span", "case-history-time", clock(row.created_at)));
      button.addEventListener("click", () => showResult({ ...row.details, opening_id: row.id, stars: row.stars_after, scans: row.scans_after }));
      host.append(button);
    }
    historyBefore = data.next_before;
    const rows = host.querySelectorAll(".case-history-row").length;
    host.classList.toggle("is-collapsed", !historyExpanded);
    $("caseHistoryToggle").hidden = historyExpanded || (rows <= 3 && !historyBefore);
    $("caseHistoryMore").hidden = !(historyExpanded && historyBefore);
  }

  /* Что с предметом можно сделать — по тем же правилам, что у сервера. */
  function chipFor(item, tier) {
    if (item.effect_state === "active") return ["active", "работает"];
    if (item.item_code === "walk") return ["coupon", "у вожатого"];
    if (item.quantity >= rarity.craft && !rarity.notAccepted.has(item.item_code) && rarity.steps.has(tier)) return ["workshop", "в Мастерскую"];
    if (item.quantity >= 2 && rarity.tradeable.has(item.item_code)) return ["trade", "дубль · обмен"];
    if (tier === "black") return ["legend", "легендарный"];
    return null;
  }

  /* «Коллекция» (дизайн-проход 2026-12-08): шкала «собрано N из 18», фильтры,
     группы по редкости, расходники отдельно, силуэты ненайденного и шторка
     предмета (implants.js). Какой предмет импланты, а какой расходник,
     решает каталог implants.json; что с предметом можно сделать — прежний chipFor. */
  const GROUPS = [["legendary", "Легендарные", "传说"], ["upgraded", "Улучшенные", "进阶"], ["rare", "Редкие", "稀有"]];
  let collectionFilter = "all";
  let lastItems = [];

  function ownedCard(item, tier, catalogued) {
    const card = node("button", `case-owned-item tier-${tier}`);
    card.type = "button";
    card.dataset.itemCode = item.item_code;
    card.append(node("i", "slot-foil"));
    if (art[item.item_code]) {
      const image = node("img"); image.src = `./assets/implants/${art[item.item_code]}.webp`; image.alt = ""; image.loading = "lazy";
      card.append(image);
    } else card.append(node("span", "case-item-glyph", glyphs[item.item_code] || "◷"));
    const name = /^(.*?)\s+([㐀-鿿]+)$/.exec(item.name_ru);
    const plate = node("span", "slot-plate");
    plate.append(node("h3", "", name ? name[1] : item.name_ru), node("span", "case-item-sub", name ? name[2] : (item.quantity > 1 ? "" : "расходник")));
    card.append(plate);
    if (item.quantity > 1) card.append(node("em", "slot-qty", `×${item.quantity}`));
    card.setAttribute("aria-label", `${item.name_ru}${item.quantity > 1 ? `, ${item.quantity} шт.` : ""}`);
    const chip = item.chip;
    if (chip) card.append(node("span", `case-item-chip is-${chip[0]}`, chip[1]));
    if (item.quantity >= 2 && chip && chip[0] === "trade") card.classList.add("is-dup");
    if (catalogued) card.addEventListener("click", () => window.ZhidaoImplants?.openSheet(item.item_code));
    return card;
  }

  function drawInventory(items) {
    lastItems = items;
    const host = $("caseInventory");
    if (!rarity) rarity = { tier: {}, tradeable: new Set(), notAccepted: new Set(), steps: new Set(), craft: Infinity };
    items.forEach((item) => { item.chip = chipFor(item, rarity.tier[item.item_code] || "gold"); });
    window.ZhidaoImplants?.setOwned(items);
    const api = window.ZhidaoImplants;
    (api ? api.load() : Promise.reject(new Error("no catalogue"))).then(
      (catalogue) => paintInventory(host, items, catalogue.implants),
      () => paintInventory(host, items, null));
  }

  function paintInventory(host, items, catalogue) {
    if (items !== lastItems) return;      // пока грузился каталог, пришёл свежий снимок
    const known = new Map((catalogue || []).map((i) => [i.code, i]));
    const isImplant = (item) => known.has(item.item_code);
    const rarityOf = (item) => (known.get(item.item_code) || {}).rarity;
    const total = catalogue ? catalogue.length : 0;
    const have = items.filter(isImplant).length;
    const pieces = items.reduce((sum, item) => sum + item.quantity, 0);
    $("collectionStatus").textContent = items.length ? "" : "Пока пусто. Первый имплант выпадет из кейса.";
    $("collectionStatus").hidden = items.length > 0;
    $("collectionNote").hidden = !items.some(item => item.effect_state !== "active" && item.item_code !== "walk");

    // шкала
    const progress = $("collectionProgress");
    progress.hidden = !total;
    if (total) {
      const meter = node("span", "coll-seg is-big");
      meter.setAttribute("aria-hidden", "true");
      for (let k = 0; k < total; k += 1) meter.append(node("i", k < have ? "on" : ""));
      progress.replaceChildren(node("b", "", `Собрано ${have} из ${total}`), node("small", "", ` · ${pieces} шт.`), meter);
    }

    // фильтры
    const dups = items.filter((i) => i.quantity >= 2);
    const counts = { all: items.length, dup: dups.length, legendary: items.filter((i) => rarityOf(i) === "legendary").length, misc: items.filter((i) => !isImplant(i)).length };
    const filters = $("collectionFilters");
    filters.hidden = !items.length || !catalogue;
    if (counts[collectionFilter] === 0 && collectionFilter !== "all") collectionFilter = "all";
    filters.replaceChildren(...[["all", "Все"], ["dup", "Дубли"], ["legendary", "Легендарные"], ["misc", "Расходники"]].map(([key, label]) => {
      const button = node("button", "coll-chip", label);
      button.type = "button";
      button.append(node("em", "", String(counts[key])));
      button.setAttribute("aria-pressed", String(collectionFilter === key));
      button.disabled = key !== "all" && counts[key] === 0;
      button.addEventListener("click", () => { collectionFilter = key; paintInventory(host, items, catalogue); });
      return button;
    }));

    // группы
    const show = (item) => collectionFilter === "all" || (collectionFilter === "dup" && item.quantity >= 2)
      || (collectionFilter === "legendary" && rarityOf(item) === "legendary") || (collectionFilter === "misc" && !isImplant(item));
    const parts = [];
    if (collectionFilter === "all" && dups.some((i) => i.chip)) {
      parts.push(node("p", "coll-hint", "Дубли: два одинаковых можно обменять, четыре редких — улучшить в Мастерской."));
    }
    /* Полка = одна редкость: все импланты каталога, найденные карточкой, ненайденные силуэтом. */
    const ghost = (i) => {
      const slot = node("button", `coll-ghost r-${i.rarity}`);
      slot.type = "button";
      slot.setAttribute("aria-label", `${i.name_ru} — ещё не найден`);
      const image = node("img"); image.src = `./assets/implants/${i.art}`; image.alt = ""; image.loading = "lazy";
      slot.append(image, node("b", "", "???"), node("small", "", i.pinyin || ""));
      slot.addEventListener("click", () => window.ZhidaoImplants?.openSheet(i.code));
      return slot;
    };
    const shelf = (key, title, zh) => {
      const all = (catalogue || []).filter((i) => i.rarity === key);
      const mine = items.filter((i) => isImplant(i) && rarityOf(i) === key);
      const shown = mine.filter(show);
      if (!shown.length && collectionFilter !== "all") return;
      const head = node("h3", `coll-sec r-${key}`, title);
      head.append(node("small", "", zh), node("em", "", `${mine.length} / ${all.length}`));
      const seg = node("div", "coll-seg");
      seg.setAttribute("aria-hidden", "true");
      all.forEach((_, k) => seg.append(node("i", k < mine.length ? "on" : "")));
      const grid = node("div", "coll-grid");
      const order = new Map(all.map((i, k) => [i.code, k]));
      if (collectionFilter === "all") {
        all.forEach((i) => {
          const have = items.find((it) => it.item_code === i.code);
          grid.append(have ? ownedCard(have, rarity.tier[have.item_code] || "gold", true) : ghost(i));
        });
      } else shown.sort((x, y) => order.get(x.item_code) - order.get(y.item_code)).forEach((item) => grid.append(ownedCard(item, rarity.tier[item.item_code] || "gold", true)));
      parts.push(head, seg, grid);
    };
    if (!catalogue) {
      const list = items.filter(show);
      if (list.length) {
        const grid = node("div", "coll-grid");
        list.forEach((item) => grid.append(ownedCard(item, rarity.tier[item.item_code] || "gold", false)));
        parts.push(node("h3", "coll-sec", "Предметы"), grid);
      }
    } else {
      GROUPS.forEach(([key, title, zh]) => shelf(key, title, zh));
      const misc = items.filter((i) => !isImplant(i) && show(i));
      if (misc.length) {
        const head = node("h3", "coll-sec", "Расходники"); head.append(node("em", "", String(misc.length)));
        const grid = node("div", "coll-grid");
        misc.forEach((item) => grid.append(ownedCard(item, rarity.tier[item.item_code] || "gold", false)));
        parts.push(head, grid);
      }
    }

    // Силуэты теперь лежат на полках; прежний сворачиваемый блок остаётся в разметке скрытым.
    $("collectionMissing").hidden = true;

    host.replaceChildren(...parts);
    $("caseItemCount").textContent = `${items.length} видов · ${pieces} шт.`;
    const Kit = window.ZhidaoKit;
    if (Kit && Kit.enter && document.documentElement.dataset.currentScreen === "collection") Kit.enter([...host.querySelectorAll(".case-owned-item")], "rise", { spring: "pop", step: 25 });
  }

  function drawGrants(data, append = false) {
    if (!append) $("caseGrantLog").replaceChildren(node("h3", "", "Журнал выдачи"));
    for (const row of data.items) {
      const record = node("div", "case-grant-record");
      record.append(node("strong", "", `${row.display_name}: +${row.scans_delta}, запас ${row.scans_after}/7`),
        node("span", "", `${row.actor_name} · ${new Date(row.created_at).toLocaleString("ru-RU")}`),
        node("p", "", row.details.reason));
      $("caseGrantLog").append(record);
    }
    grantBefore = data.next_before;
    $("caseGrantMore").hidden = !grantBefore;
  }

  async function loadSelected() {
    if (!signedIn() || !selected || busy) return;
    const version = ++epoch, scope = selected, path = base();
    clearPersonal(); busy = true; controls(); status("Подключение к личному хранилищу…");
    document.querySelectorAll("[data-collection-season]").forEach(n => { n.textContent = scope.name; });
    try {
      const [data, roster, grants] = await Promise.all([
        scope.is_member ? api(`${path}/state`) : null,
        scope.can_manage ? api(`${path}/admin/roster`) : null,
        scope.can_manage ? api(`${path}/admin/grants`) : null,
      ]);
      if (version !== epoch) return;
      snapshot = data;
      if (data?.rules || roster?.rules) window.updateCaseRules?.(data?.rules || roster.rules);
      if (data) {
        document.querySelectorAll("[data-case-stars]").forEach(n => { n.textContent = `${data.stars} ★`; });
        document.querySelectorAll("[data-case-scans]").forEach(n => { n.textContent = `${data.scans} / 7`; });
        setScanCells(data.scans);
        drawHistory(data.history); drawInventory(data.inventory);
      } else $("collectionStatus").textContent = "У организатора нет личного участия в этом сезоне.";
      if (roster) {
        $("caseAdmin").hidden = false;
        for (const member of roster.members) {
          const label = node("label"); const input = node("input"); input.type = "checkbox"; input.value = member.id;
          label.append(input, node("span", "", `${member.display_name} · #${member.id} · ${member.scans}/7`));
          $("caseGrantMembers").append(label);
        }
        if (!roster.members.length) $("caseGrantMembers").append(node("p", "", "Нет активных участников сезона. Сначала настройте состав сезона."));
        // Штат получает попытки наравне с участниками (решение 2026-09-27).
        for (const member of roster.staff || []) {
          const label = node("label"); const input = node("input"); input.type = "checkbox"; input.value = member.id;
          label.append(input, node("span", "", `${member.display_name} · штат · #${member.id} · ${member.scans}/7`));
          $("caseGrantMembers").append(label);
        }
        for (const group of roster.groups) { const option = node("option", "", group.name); option.value = group.id; $("caseGrantGroup").append(option); }
        drawGrants(grants);
        const recovery = pending("grant");
        if (recovery) $("caseGrantStatus").textContent = `Ожидает восстановления прежняя выдача: по ${recovery.payload.amount} попыток. Причина: ${recovery.payload.reason}`;
      }
      status(pending("open") ? "Есть незавершённый запрос. Восстановите результат — новая попытка не спишется повторно." :
        scope.status !== "active" ? "Сезон не активен. Доступен только просмотр." :
          scope.can_play ? (data.scans ? "Готово к сканированию. Стоимость — одна попытка." : "Попыток пока нет. Их выдаёт организатор.") : "Доступ организатора: выдача попыток ниже.");
    } catch (error) {
      if (version === epoch) { status(error.message || "Нет связи. Обновите данные."); $("collectionStatus").textContent = "Данные не загрузились. Нажмите «Обновить»."; }
    } finally { if (version === epoch) { busy = false; controls(); } }
  }

  async function connect() {
    const version = ++epoch;
    clearPersonal(); selected = null; seasons = []; busy = false; controls();
    document.querySelectorAll("[data-case-mode]").forEach(n => { n.textContent = signedIn() ? "PERSONAL ACCOUNT" : "OFFLINE PREVIEW"; });
    if (!signedIn()) {
      document.querySelectorAll("[data-case-season]").forEach(n => { n.replaceChildren(node("option", "", "Войдите в аккаунт")); });
      $("collectionStatus").textContent = "В предпросмотре нет личных данных. Войдите, чтобы увидеть коллекцию.";
      status("В предпросмотре доступны только оформление и правила.");
      return;
    }
    status("Проверяем доступные сезоны…");
    try {
      const [data] = await Promise.all([api("/api/v4/cases/context"), loadRarity()]);
      if (version !== epoch) return;
      seasons = data.seasons;
      let lastSeason;
      try { lastSeason = Number(localStorage.getItem(`zhidao.cases.${session.account.id}.season`)); } catch (_) { /* optional preference */ }
      const grantSeason = Number(new URLSearchParams(location.search).get("grantSeason"));
      const target = seasons.find(s => s.id === grantSeason && s.can_manage);
      if (grantSeason && !target) throw new Error("Сезон для выдачи недоступен.");
      selected = target || seasons.find(s => s.id === lastSeason) || seasons.find(s => s.status === "active") || seasons[0] || null;
      document.querySelectorAll("[data-case-season]").forEach(n => {
        n.replaceChildren();
        for (const season of seasons) { const o = node("option", "", `${season.name} · ${season.status}`); o.value = season.id; n.append(o); }
        if (selected) n.value = selected.id;
        else n.append(node("option", "", "Нет доступных сезонов"));
      });
      if (selected) {
        if (target) showScreen("cases");
        await loadSelected();
        if (target && selected === target && !$("caseAdmin").hidden) $("caseAdmin").scrollIntoView();
      }
      else { status("Организатор ещё не включил вас в состав сезона."); $("collectionStatus").textContent = "Нет доступного сезона. Обратитесь к организатору."; }
    } catch (error) { if (version === epoch) status(error.message || "Нет связи. Нажмите «Обновить»."); }
    controls();
  }

  async function scan() {
    if (busy || !signedIn() || !selected) return;
    const version = epoch, path = base(), recovery = Boolean(pending("open")); let request;
    try { request = remember("open", {rules_version: snapshot?.rules_version}); }
    catch (_) { status("Хранилище браузера недоступно. Разрешите данные сайта для безопасного восстановления открытия."); return; }
    busy = true; controls(); $("scanWindow").classList.add("is-scanning");
    $("scanWindow").setAttribute("aria-busy", "true");
    document.querySelector(".scanner-progress").hidden = false;
    status("Сканирование… результат сохраняется на сервере.");
    const motion = window.ZhidaoMotion?.beginScan(recovery);
    let savedResult = null, outdated = false;
    try {
      const result = await api(`${path}/open`, request);
      if (version !== epoch) return;
      savedResult = result;
      // Visual polish must never turn a committed reward into a failed operation.
      if (motion) { try { await motion.resolve(); } catch (_) { /* result is already saved */ } }
    } catch (error) {
      if (version !== epoch) return;
      // Only definitive rejection permits a new request key. Network/5xx keep it.
      if ([400, 403, 404, 409, 422].includes(error.status)) forget("open");
      outdated = error.status === 409;
      status(error.status ? error.message : "Связь прервалась. Нажмите «Восстановить результат»: повтор безопасен.");
    } finally {
      motion?.finish();
      $("scanWindow").classList.remove("is-scanning"); $("scanWindow").removeAttribute("aria-busy");
      document.querySelector(".scanner-progress").hidden = true;
      if (version === epoch) { busy = false; controls(); }
    }
    if (outdated && version === epoch) {
      const prior = snapshot?.rules_version;
      await loadSelected();
      if (version + 1 === epoch && snapshot && prior !== snapshot.rules_version) {
        $("caseRules").closest("details").open = true;
        status("Шансы обновились. Проверьте их перед открытием. Попытка сохранена.");
      }
    }
    if (savedResult) {
      await loadSelected();
      if (version + 1 === epoch && !document.hidden) {
        // Retain the key until the saved result is actually presented. A hidden
        // WebView cancels animation waits before navigation finishes unloading.
        showResult(savedResult);
        try { forget("open"); } catch (_) { /* an extra replay is safe */ }
        controls();
        status("Результат сохранён. Открытия доступны в журнале сигналов.");
      }
    }
  }

  async function submitGrant(request) {
    if (busy) return;
    const version = epoch, path = base(); busy = true; controls();
    $("caseGrantStatus").textContent = "Сохраняем выдачу…";
    let result;
    try {
      result = await api(`${path}/admin/grants`, request);
      if (version !== epoch) return;
      forget("grant");
    } catch (error) {
      if (version !== epoch) return;
      if ([400, 403, 404, 409, 422].includes(error.status)) forget("grant");
      $("caseGrantStatus").textContent = error.status ? error.message : "Нет подтверждения от сервера. Восстановите выдачу тем же запросом.";
    } finally { if (version === epoch) { busy = false; controls(); } }
    if (result && version === epoch) {
      await loadSelected();
      $("caseGrantStatus").textContent = result.results.map(r => `#${r.account_id}: +${r.granted} из ${r.requested}, запас ${r.scans}/7`).join("; ");
    }
  }

  $("caseGrantForm").addEventListener("submit", event => {
    event.preventDefault(); if (busy || !signedIn() || !selected) return;
    const old = pending("grant"); if (old) { submitGrant(old); return; }
    const ids = Array.from($("caseGrantMembers").querySelectorAll("input:checked"), n => Number(n.value));
    const group = $("caseGrantTarget").value === "group";
    grantDraft = { account_ids: group ? [] : ids, group_id: group ? Number($("caseGrantGroup").value) : null,
      amount: Number($("caseGrantAmount").value), reason: $("caseGrantReason").value.trim() };
    if ((!group && !ids.length) || (group && !grantDraft.group_id) || !grantDraft.reason) {
      $("caseGrantStatus").textContent = "Выберите получателей и укажите причину."; return;
    }
    const targets = group ? $("caseGrantGroup").selectedOptions[0].textContent :
      Array.from($("caseGrantMembers").querySelectorAll("input:checked"), n => n.parentElement.textContent).join(", ");
    $("caseGrantSummary").textContent = `${targets}. По ${grantDraft.amount} попыток. Причина: ${grantDraft.reason}`;
    $("caseGrantDialog").showModal();
  });
  $("caseGrantConfirm").addEventListener("click", () => {
    $("caseGrantDialog").close();
    try { submitGrant(remember("grant", grantDraft)); }
    catch (_) { $("caseGrantStatus").textContent = "Разрешите хранилище сайта перед выдачей."; }
  });
  $("caseGrantCancel").addEventListener("click", () => $("caseGrantDialog").close());
  $("caseGrantTarget").addEventListener("change", () => {
    const group = $("caseGrantTarget").value === "group";
    $("caseGrantMembers").hidden = group; $("caseGrantGroupLabel").hidden = !group;
  });
  $("caseOpen").addEventListener("click", scan);
  document.querySelectorAll("[data-case-close]").forEach(n => n.addEventListener("click", () => $("caseResultDialog").close()));
  document.querySelectorAll("[data-case-season]").forEach(n => n.addEventListener("change", () => {
    selected = seasons.find(s => s.id === Number(n.value));
    try { localStorage.setItem(`zhidao.cases.${session.account.id}.season`, n.value); } catch (_) { /* opening still requires recoverable storage */ }
    document.querySelectorAll("[data-case-season]").forEach(other => { other.value = n.value; });
    loadSelected();
  }));
  document.querySelectorAll("[data-case-refresh]").forEach(n => n.addEventListener("click", () => selected ? loadSelected() : connect()));
  async function more(kind) {
    if (busy || !selected) return;
    const version = epoch, path = base(); busy = true; controls();
    try {
      const data = await api(kind === "history" ? `${path}/history?before=${historyBefore}` : `${path}/admin/grants?before=${grantBefore}`);
      if (version === epoch) (kind === "history" ? drawHistory : drawGrants)(data, true);
    } catch (error) { if (version === epoch) status(error.message); }
    finally { if (version === epoch) { busy = false; controls(); } }
  }
  $("caseHistoryMore").addEventListener("click", () => more("history"));
  $("caseHistoryToggle").addEventListener("click", () => {
    historyExpanded = true;
    $("caseHistory").classList.remove("is-collapsed");
    $("caseHistoryToggle").hidden = true;
    $("caseHistoryMore").hidden = !historyBefore;
    $("caseHistory").querySelectorAll(".case-history-row")[3]?.focus({ preventScroll: true });
  });
  $("caseGrantMore").addEventListener("click", () => more("grants"));
  window.addEventListener("zhidao:auth", event => { session = event.detail; connect(); });
  window.addEventListener("zhidao:screen", event => {
    if (["cases", "collection"].includes(event.detail) && signedIn() && !busy) selected ? loadSelected() : connect();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && signedIn() && !busy && !document.querySelector("dialog[open]") && ["cases", "collection"].includes(document.documentElement.dataset.currentScreen)) selected ? loadSelected() : connect();
  });
}());
