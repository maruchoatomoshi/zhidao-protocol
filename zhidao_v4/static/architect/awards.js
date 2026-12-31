"use strict";
const awardPanel = (() => {
  const el = key => byId("aw"+key);
  const fields = el("Fields"), form = el("Form"), send = el("Send"), result = el("Result");
  let generation = 0, url, pending, controls;
  function line(parent, text, tag="div") {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  }
  function invalidate() {
    pending = null;
    result.replaceChildren();
    send.hidden = true;
    el("Note").textContent = "";
  }
  function busy(value) {
    fields.disabled = send.disabled = el("Check").disabled = el("Reload").disabled = value;
  }
  function clear() {
    generation++;
    invalidate();
    busy(false);
    controls = [];
    form.hidden = el("Ranks").hidden = true;
    fields.replaceChildren();
    el("Rows").replaceChildren();
    el("Season").textContent = "";
  }
  function show(data) {
    result.replaceChildren();
    const status = data.created ? "Выдано "+new Date(data.created).toLocaleString("ru-RU") : "Предпросмотр";
    line(result, status+" · участников "+data.winners.length+" · всего "+data.total+" ★", "strong");
    for (const w of data.winners) line(result,w.name+" (#"+w.id+") · "+w.titles.join(", ")+" · "+w.stars+" ★");
    if (data.created) {
      form.hidden = send.hidden = el("Ranks").hidden = true;
      pending = null;
    } else {
      line(result,"Каждый получит личное уведомление в приложении. Выдача однократная, без отправки в MAX.","p");
      send.hidden = false;
    }
  }
  async function load() {
    clear();
    if (!state.selectedSeason) return;
    const id = generation;
    url = "/api/v4/admin/awards/"+state.selectedSeason.id;
    el("Season").textContent = state.selectedSeason.name;
    try {
      const data = await api(url);
      if (id !== generation) return;
      if (data.receipt) return show(data.receipt);
      el("Ranks").hidden = false;
      const rows = data.rows;
      rows.forEach((r,i) => {
        const tie = rows[i-1]?.rep === r.rep || rows[i+1]?.rep === r.rep;
        line(el("Rows"),r.rank+". "+r.display_name+" (#"+r.account_id+") · "+r.rep+" REP"+
          (tie && r.rep ? " (равенство)" : "")+" · дневник "+r.diary+" ★ · дней "+r.days+" · бонусов "+r.bonus);
      });
      if (!data.active || !rows.length) {
        el("Note").textContent = data.active ? "Пока нет участников." : "Выдача доступна в активном сезоне.";
        return;
      }
      form.hidden = false;
      for (const o of data.options) {
        const row = line(fields,"","label");
        line(row,o.title+" · ★","strong");
        const select = line(row,"","select"), stars = line(row,"","input");
        select.setAttribute("aria-label",o.title);
        select.add(new Option("Пропустить",""));
        for (const r of rows) {
          if (o.fixed && r.account_id !== o.fixed) continue;
          const score = o.code === "diary" ? r.diary+" ★" : r.rep+" REP";
          select.add(new Option(r.display_name+" (#"+r.account_id+") · "+score,r.account_id));
        }
        stars.setAttribute("aria-label","Звёзды за "+o.title);
        Object.assign(stars,{type:"number",min:"0",max:"50",value:"0",required:true,disabled:true});
        select.onchange = () => { stars.disabled = !select.value; };
        controls.push({code:o.code,select,stars});
      }
    } catch (e) {
      if (id === generation) el("Note").textContent = friendlyError(e,"Не удалось загрузить итоги");
    }
  }
  async function submit(action,body) {
    const id = generation;
    busy(true);
    invalidate();
    try {
      const data = await api(url+"/"+action,{method:"POST",body});
      if (id !== generation) return;
      if (action === "preview") pending = {...body,preview:data.preview};
      show(data);
    } catch (e) {
      if (id === generation) el("Note").textContent = friendlyError(e,"Обновите рейтинг и проверьте итоги.");
    } finally {
      if (id === generation) busy(false);
    }
  }
  form.oninput = form.onchange = invalidate;
  form.onsubmit = event => {
    event.preventDefault();
    if (fields.disabled) return;
    const prizes = {};
    for (const {code,select,stars} of controls) {
      if (select.value) prizes[code] = {account_id:Number(select.value),stars:Number(stars.value)};
    }
    if (!Object.keys(prizes).length) return el("Note").textContent = "Выбери хотя бы одну награду.";
    submit("preview",{prizes});
  };
  send.onclick = () => {
    if (pending && confirm("Зафиксировать итоги сезона «"+state.selectedSeason.name+"» и выдать награды? Отменить выдачу нельзя.")) {
      submit("publish",pending);
    }
  };
  el("Reload").onclick = load;
  return {load,clear};
})();
