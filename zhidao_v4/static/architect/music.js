"use strict";
const musicPanel = (() => {
  const el = key => byId("mu"+key);
  const fields=el("Fields"), note=el("Note"), audio=el("Audio"), file=el("File");
  let generation=0, url, sid, data, selected=0, dirty=false, editing=null;
  function busy(value) {
    fields.disabled=el("Reload").disabled=value;
  }
  function stop() {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    audio.hidden=true;
  }
  function clear(){
    generation++;
    stop();
    data=null;
    dirty=false;
    selected=0;
    editing=null;
    el("Edit").hidden=true;
    el("Cover").value=el("EditCover").value="";
    for(const id of ["Catalog","Order","Active","Select"])el(id).replaceChildren();
    file.value=el("Name").value=el("Title").value=note.textContent=el("Season").textContent="";
    fields.disabled=true;
    el("Reload").disabled=false;
  }
  async function run(task){
    const id=generation;
    busy(true);
    note.textContent="";
    try { await task(id); }
    catch(e){
      if(id===generation)note.textContent=e.status===422?"Проверьте MP3 и названия. Не используйте угловые скобки, кавычки и &.":friendlyError(e,"Не удалось обновить музыку");
    } finally {
      if(id===generation){busy(false);fields.disabled=!data;}
    }
  }
  function load(){
    clear();
    if(!state.selectedSeason)return;
    sid=state.selectedSeason.id;
    url="/api/v4/admin/music/"+sid;
    el("Season").textContent=state.selectedSeason.name;
    return run(async id=>{
      const response=await api(url);
      if(id===generation){data=response;render();}
    });
  }
  const coverUrl=(key,t)=>"/api/v4/seasons/"+sid+"/music/"+key+"/cover?v="+t.cover;
  // Любую картинку обрезаем в квадрат и сжимаем здесь: на сервер уходит только готовый JPEG.
  async function artwork(f){
    let image;
    try { image=await createImageBitmap(f); }
    catch { return null; }
    const side=Math.min(image.width,image.height), canvas=document.createElement("canvas");
    canvas.width=canvas.height=384;
    const paint=canvas.getContext("2d");
    paint.fillStyle="#001d4a";
    paint.fillRect(0,0,384,384);
    paint.drawImage(image,(image.width-side)/2,(image.height-side)/2,side,side,0,0,384,384);
    return canvas.toDataURL("image/jpeg",0.84).split(",")[1];
  }
  // Ответ сервера не должен затирать несохранённые правки плейлистов.
  function absorb(response){
    data.tracks=response.tracks;
    data.revision=response.revision;
    if(!dirty){data=response;selected=Math.min(selected,data.lists.length-1);}
  }
  const change=body=>api(url+"/track",{method:"POST",body:{revision:data.revision,...body}});
  function open(key){
    editing=key;
    const t=data.tracks[key], art=el("EditArt");
    el("EditTitle").value=t.title;
    el("EditCover").value="";
    art.hidden=el("EditDrop").hidden=!t.cover;
    if(t.cover)art.src=coverUrl(key,t);
    el("Edit").hidden=false;
    el("Edit").scrollIntoView({block:"nearest"});
  }
  function close(){editing=null;el("Edit").hidden=true;}
  function edit(body){
    const key=editing;
    return run(async id=>{
      const picked=el("EditCover").files[0];
      if(picked&&!body.drop_cover){
        body.cover=await artwork(picked);
        if(!body.cover){note.textContent="Не удалось прочитать картинку. Подойдёт JPG или PNG.";return;}
      }
      const response=await change({key,...body});
      if(id!==generation)return;
      absorb(response);close();render();
      note.textContent="Трек сохранён. В приложении он обновится после повторного открытия.";
    });
  }
  function mark(){dirty=true;note.textContent="Есть несохранённые изменения";}
  function redraw(){mark();render();}
  function row(parent,text){
    const div=document.createElement("div"), name=document.createElement("span");
    name.textContent=text;
    div.append(name);
    parent.append(div);
    return (caption,action,disabled=false)=>{
      const b=document.createElement("button");
      b.type="button";b.className="ghost-button";b.textContent=caption;
      b.disabled=disabled;b.onclick=action;b.setAttribute("aria-label",caption+" · "+text);
      div.append(b);
    };
  }
  function render(){
    const select=el("Select"), active=el("Active"), catalog=el("Catalog"), order=el("Order");
    select.replaceChildren();active.replaceChildren(new Option("Только встроенная музыка",""));
    data.lists.forEach((list,i)=>{
      select.add(new Option(list.name,i));active.add(new Option(list.name,i));
    });
    select.value=String(selected);
    active.value=data.active===null?"":String(data.active);
    const list=data.lists[selected], tracks=list.tracks;
    el("Name").value=list.name;
    el("Drop").disabled=data.lists.length===1;
    el("New").disabled=data.lists.length>=8;
    catalog.textContent=Object.keys(data.tracks).length?"":"Загрузи первый трек.";
    for(const [key,t] of Object.entries(data.tracks)){
      const button=row(catalog,t.title+" · "+Math.floor(t.seconds/60)+":"+String(Math.floor(t.seconds%60)).padStart(2,"0"));
      if(t.cover){
        const img=document.createElement("img");
        img.alt="";img.src=coverUrl(key,t);
        catalog.lastElementChild.prepend(img);
      }
      button("Слушать",()=>{
        audio.hidden=false;audio.src="/api/v4/seasons/"+sid+"/music/"+key;
        audio.play().catch(()=>{if(!audio.hidden)note.textContent="Нажми ▶ в плеере для прослушивания.";});
      });
      button("Изменить",()=>open(key));
      button(tracks.includes(key)?"В списке":"Добавить",()=>{tracks.push(key);redraw();},tracks.includes(key));
      button("Удалить",()=>{
        if(dirty){note.textContent="Сначала сохрани изменения плейлистов.";return;}
        if(confirm("Удалить файл «"+t.title+"» из коллекции сезона навсегда?"))save(key);
      },data.lists.some(l=>l.tracks.includes(key)));
    }
    order.textContent=tracks.length?"":"Добавь треки из коллекции выше.";
    tracks.forEach((key,i)=>{
      const button=row(order,(i+1)+". "+data.tracks[key].title);
      function move(to){tracks.splice(to,0,tracks.splice(i,1)[0]);redraw();}
      button("↑",()=>move(i-1),!i);
      button("↓",()=>move(i+1),i===tracks.length-1);
      button("Убрать",()=>{tracks.splice(i,1);redraw();});
    });
  }
  function save(remove=null){
    if(data.lists.some(l=>!l.name.trim())){note.textContent="Укажи название каждого плейлиста.";return;}
    const {revision,lists,active}=data;
    return run(async id=>{
      const response=await api(url+"/save",{method:"POST",body:{revision,lists,active,remove}});
      if(id!==generation)return;
      if(remove)stop();
      data=response;dirty=false;
      if(editing===remove)close();
      render();
      note.textContent=remove?"Файл удалён.":"Сохранено. Участники увидят выбор при обновлении профиля.";
    });
  }
  el("Save").onclick=()=>save();
  el("EditSave").onclick=()=>{
    const title=el("EditTitle").value.trim();
    if(!title){note.textContent="Впишите название трека.";return;}
    edit({title});
  };
  el("EditDrop").onclick=()=>edit({drop_cover:true});
  el("EditClose").onclick=close;
  el("Reload").onclick=()=>{if(!dirty||confirm("Отменить несохранённые изменения?"))load();};
  el("Select").onchange=e=>{selected=Number(e.target.value);render();};
  el("Active").onchange=e=>{data.active=e.target.value===""?null:Number(e.target.value);mark();};
  el("Name").oninput=e=>{
    data.lists[selected].name=e.target.value;
    el("Select").options[selected].text=el("Active").options[selected+1].text=e.target.value;
    mark();
  };
  el("New").onclick=()=>{
    selected=data.lists.length;
    data.lists.push({name:"Плейлист "+(selected+1),tracks:[]});redraw();
  };
  el("Drop").onclick=()=>{
    if(!confirm("Убрать плейлист? Файлы останутся в коллекции."))return;
    if(data.active===selected)data.active=null;
    else if(data.active>selected)data.active--;
    data.lists.splice(selected,1);selected=0;redraw();
  };
  file.onchange=()=>{el("Title").value=(file.files[0]?.name||"").replace(/\.mp3$/i,"").replace(/[<>"&]/g," ").slice(0,64);};
  el("Upload").onclick=()=>run(async id=>{
    const f=file.files[0],title=el("Title").value.trim(),target=url;
    if(!f?.size||f.size>20*1024*1024||!title){note.textContent="Выбери MP3 до 20 МБ и укажи название.";return;}
    const picture=el("Cover").files[0], cover=picture?await artwork(picture):null;
    if(picture&&!cover){note.textContent="Не удалось прочитать картинку. Подойдёт JPG или PNG.";return;}
    const buf=await f.arrayBuffer();
    const key=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",buf)),n=>n.toString(16).padStart(2,"0")).join("");
    const bytes=new Uint8Array(buf), size=480*1024;
    for(let offset=0;offset<f.size;offset+=size){
      if(id!==generation)return;
      const end=Math.min(offset+size,f.size),last=end===f.size;
      note.textContent="Загрузка · "+Math.floor(offset*100/f.size)+"%";
      let binary="";
      for(let j=offset;j<end;j+=8192)binary+=String.fromCharCode(...bytes.subarray(j,Math.min(j+8192,end)));
      const response=await api(target+"/upload",{method:"POST",body:{key,title,offset,last,data:btoa(binary)}});
      if(last&&id===generation){
        file.value=el("Title").value=el("Cover").value="";
        if(dirty&&response.revision!==data.revision+1){note.textContent="Трек загружен, но коллекция изменилась. Обнови список.";return;}
        absorb(response);render();
        if(cover){
          const dressed=await change({key,cover});
          if(id!==generation)return;
          absorb(dressed);render();
        }
        note.textContent="Трек загружен. Добавь его в нужный плейлист.";
      }
    }
  });
  return {load,clear};
})();
