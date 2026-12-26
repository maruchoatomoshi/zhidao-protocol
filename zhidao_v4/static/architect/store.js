"use strict";
const storePanel = (() => {
  const pick=byId("storePick"), cards=byId("storeCards"), note=byId("storeNote");
  const info=byId("storeInfo"), refresh=byId("storeRefresh");
  let generation=0, data, path;
  const date=s=>s.slice(8,10)+"."+s.slice(5,7);
  function clear(){
    generation++;
    data=null;
    pick.replaceChildren();
    cards.replaceChildren();
    note.textContent=info.textContent="";
    refresh.disabled=pick.disabled=false;
  }
  async function load(){
    clear();
    const id=generation;
    if(!state.selectedSeason)return;
    path="/api/v4/admin/shop/"+state.selectedSeason.id;
    try {
      const result=await api(path);
      if(id!==generation)return;
      data=result;
      info.textContent="Пополнение ежедневно в 07:00 · "+data.timezone+
        ". Купон общий для всех коллекций. "+(data.dated?"":"Без даты начала отсчёт идёт с первого открытия магазина.");
      for(const g of data.groups){
        const range=data.dated ? date(g.starts_on)+"–"+date(g.ends_on) :
          "Дни "+(3*g.number-2)+"–"+3*g.number;
        pick.add(new Option(range+" · "+g.name+" "+g.cn+(data.current===g.number?" ✓":""),g.number));
      }
      pick.value=String(data.current);
      render();
    }catch{if(id===generation)note.textContent="Не удалось загрузить магазин.";}
  }
  function card(item){
    const form=document.createElement("form");
    form.innerHTML='<header><i aria-hidden="true"></i><div><strong></strong><small></small></div></header>'+
      '<fieldset><label>Цена ★<input type="number" min="20" max="60" required></label>'+
      '<label>В день<input type="number" min="3" max="10" required></label>'+
      '<label>Продавать<input type="checkbox"></label><button class="primary-button">Сохранить</button></fieldset><output></output>';
    const icon=form.querySelector("i"), output=form.querySelector("output");
    if(item.slot==="wallpaper")icon.dataset.wallpaperPreview=item.code;
    else if(item.slot==="frame"){icon.dataset.frame=item.code;icon.textContent="知";}
    else icon.textContent=item.slot==="sounds"?"♫":"+30";
    form.querySelector("strong").textContent=item.name_ru;
    form.querySelector("small").textContent=item.note_ru;
    if(item.slot==="sounds"){
      const listen=document.createElement("button");
      listen.type="button";
      listen.className="ghost-button";
      listen.textContent="▶ Послушать";
      listen.onclick=()=>window.ZhidaoSounds.preview(item.code);
      form.querySelector("header").after(listen);
    }
    const [price,stock,enabled]=form.querySelectorAll("input");
    const fields=form.querySelector("fieldset");
    price.value=item.price;
    price.disabled=item.kind==="coupon";
    stock.value=item.stock;
    enabled.checked=item.enabled;
    fields.disabled=!data.editable;
    if(item.sold!=null)output.textContent="Сегодня продано "+item.sold;
    form.onsubmit=async event=>{
      event.preventDefault();
      if(pick.disabled || !data.editable)return;
      const id=generation;
      const body={revision:data.revision,code:item.code,price:Number(price.value),
        stock:Number(stock.value),enabled:enabled.checked};
      fields.disabled=pick.disabled=refresh.disabled=true;
      output.textContent="Сохраняем…";
      try{
        const result=await api(path,{method:"PUT",body});
        if(id!==generation)return;
        data=result;
        output.textContent="Сохранено · сегодня продано "+(data.items[item.code].sold||0);
      }catch(error){
        if(id===generation)output.textContent=friendlyError(error,"Не удалось сохранить");
      }finally{
        if(id===generation)fields.disabled=pick.disabled=refresh.disabled=false;
      }
    };
    return form;
  }
  function render(){
    const group=data.groups[Number(pick.value)-1];
    note.textContent=data.editable?"Цена 20–60 ★ · запас 3–10 штук в день. Сохраняйте каждый товар отдельно.":"Только просмотр";
    cards.replaceChildren(...[...group.codes,"walk"].map(code=>card(data.items[code])));
  }
  refresh.onclick=load;
  pick.onchange=render;
  return {load,clear};
})();
