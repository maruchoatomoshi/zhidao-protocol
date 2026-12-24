"use strict";
const casePanel = (() => {
  const el=id=>byId("odds"+id), fields=el("Fields"), note=el("Note"), form=el("Form");
  const preset={gold:80,purple:19,black:1,empty:25,small:30,medium:15,fate_guard:10,walk:8,scan:10,jackpot:2};
  const fmt=(n,d=2)=>n.toLocaleString("ru-RU",{maximumFractionDigits:d});
  const percent=n=>fmt(100*n,6)+"%";
  let version=0, data, path, inputs, captions, defaults;
  function clear(){
    version++;
    data=null;
    form.hidden=el("Grant").hidden=true;
    el("Grant").removeAttribute("href");
    el("Tiers").replaceChildren();
    note.textContent=el("Estimate").textContent="";
    el("Reload").disabled=false;
  }
  function row(card,item,minimum){
    const label=document.createElement("label"), text=document.createElement("span");
    const input=document.createElement("input"), caption=document.createElement("small");
    text.textContent=item.name_ru;
    text.append(caption);
    Object.assign(input,{type:"number",min:minimum,max:1000,required:true});
    input.setAttribute("aria-label","Вес · "+item.name_ru);
    label.append(text,input);
    card.append(label);
    inputs[item.code]=input;
    defaults[item.code]=item.weight;
    captions[item.code]=caption;
  }
  function weights(){
    return Object.fromEntries(Object.entries(inputs).map(([k,input])=>[k,input.valueAsNumber]));
  }
  // Distribution of unused guards after each draw, starting without inventory.
  function forecast(p,stars,legend){
    let guards=[1],coins=0,empty=0,scans=0;
    for(let i=0;i<18;i++){
      const next=Array(i+2).fill(0);
      for(const [count,mass] of guards.entries()){
        const reroll=count ? p.empty : 0;
        const factor=1+reroll/(1-p.emptyInside);
        coins+=mass*stars*factor;
        scans+=mass*p.scan*factor;
        empty+=mass*(p.empty-reroll);
        next[count]+=mass*(1-p.fate_guard-reroll);
        next[count+1]+=mass*p.fate_guard;
        if(count){
          const again=p.guardInside/(1-p.emptyInside);
          next[count]+=mass*reroll*again;
          next[count-1]+=mass*reroll*(1-again);
        }
      }
      guards=next;
    }
    return "За 18 открытий в среднем "+fmt(coins,1)+" ★ · "+fmt(empty,1)+" пустых · "+
      fmt(scans,1)+" доп. попыток · шанс хотя бы одной легендарной капсулы "+fmt(100*(1-(1-legend)**18),1)+"%";
  }
  function draw(){
    const w=weights(), tiers=data.catalogue.tiers;
    const total=list=>list.reduce((sum,x)=>sum+w[x.code],0);
    const valid=Object.values(inputs).every(x=>x.validity.valid) &&
      tiers.every(t=>t.prizes.some(p=>!["empty","scan"].includes(p.code)&&w[p.code]>0));
    el("Save").disabled=!valid || Object.keys(w).every(k=>w[k]===data.weights[k]);
    if(!valid){
      for(const c of Object.values(captions))c.textContent="—";
      el("Estimate").textContent="Проверьте веса от 0 до 1000. Оставьте каждой капсуле положительный вес и награду.";
      return;
    }
    const p={};
    let stars=0;
    for(const tier of tiers){
      const share=w[tier.code]/total(tiers);
      captions[tier.code].textContent=percent(share)+" за попытку";
      for(const prize of tier.prizes){
        const code=prize.code, inside=w[code]/total(tier.prizes);
        p[code]=inside*share;
        if(code==="empty")p.emptyInside=inside;
        if(code==="fate_guard")p.guardInside=inside;
        if(prize.reward.kind==="stars")stars+=prize.reward.amount*p[code];
        captions[code].textContent=inside ? percent(inside)+" внутри · "+percent(p[code])+" за попытку" : "Убран из капсулы";
      }
    }
    el("Estimate").textContent=forecast(p,stars,w.black/total(tiers));
  }
  function set(values){
    for(const [k,input] of Object.entries(inputs))input.value=values[k];
    draw();
    note.textContent=fields.disabled?"Сезон доступен только для чтения.":el("Save").disabled?"":"Предпросмотр. Изменения ещё не сохранены.";
  }
  async function load(){
    clear();
    const id=version, sid=state.selectedSeason?.id;
    if(!sid)return;
    path="/api/v4/admin/case-rules/"+sid;
    try{
      const result=await api(path);
      if(id!==version)return;
      data=result;
      inputs={}; captions={}; defaults={};
      for(const tier of data.catalogue.tiers){
        const card=document.createElement("article");
        row(card,tier,1);
        for(const prize of tier.prizes)row(card,prize,0);
        el("Tiers").append(card);
      }
      form.hidden=false;
      fields.disabled=!["draft","active"].includes(data.status);
      el("Grant").hidden=data.status!=="active";
      el("Grant").href="/app/?grantSeason="+sid;
      set(data.weights);
    }catch(error){if(id===version)note.textContent=friendlyError(error,"Не удалось загрузить капсулы");}
  }
  el("Reload").onclick=load;
  el("Undo").onclick=()=>set(data.weights);
  el("Base").onclick=()=>set(defaults);
  el("Hainan").onclick=()=>set({...defaults,...preset});
  form.oninput=()=>{draw();note.textContent="Предпросмотр. Изменения ещё не сохранены.";};
  form.onsubmit=async event=>{
    event.preventDefault();
    if(fields.disabled||el("Save").disabled||!confirm("Применить новые шансы для всех участников выбранного сезона?"))return;
    const id=version, body={revision:data.revision,weights:weights()};
    fields.disabled=el("Reload").disabled=true;
    try{
      const result=await api(path,{method:"PUT",body});
      if(id!==version)return;
      data=result;
      draw();
      note.textContent="Шансы сохранены. Новые правила действуют со следующего открытия.";
    }catch(error){if(id===version)note.textContent=friendlyError(error,"Не удалось сохранить");}
    finally{if(id===version)fields.disabled=el("Reload").disabled=false;}
  };
  return {clear,load};
})();
