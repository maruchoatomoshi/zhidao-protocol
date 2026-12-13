'use strict'
const sourcePaths = window.zhGamePaths
function loadGame(path) {
 return fetch(path).then(async response=>{
  if(!response.ok)throw Error(path+' '+response.status)
  const blob=await response.blob()
  const data=path===sourcePaths.royale
   ?new Blob([(await blob.text()).replace(/@([\w-]+\.(?:otf|woff2|webp))/g,'$1')])
   :blob
  return new Promise((resolve,reject)=>{
   const reader=new FileReader()
   reader.onload=()=>resolve(reader.result.split(',')[1])
   reader.onerror=()=>reject(reader.error)
   reader.readAsDataURL(data)
  })
 })
}
function noticeOS(message,link,label) {
 const box=document.getElementById('boot')
 const block=document.createElement('div')
 block.style.cssText='position:absolute;inset:0;display:grid;align-content:center;padding:24px;color:white;text-align:center;gap:18px;background:#062445;z-index:9'
 const a=document.createElement('a')
 a.href=link
 a.textContent=label
 a.style.color='#9fffff'
 block.append(message,a)
 box.replaceWith(block)
}
if(location.protocol==='file:'){
 noticeOS('Для открытия с диска запусти python3 build.py в папке проекта. Затем открой автономный HTML.','ZHIDAO-OS-1.8.html','Открыть автономную сборку')
}else{
 const music = window.zhAudioPaths.map(async path=>{
  const response=await fetch(path)
  if(!response.ok)throw Error(path+' '+response.status)
  return [path,URL.createObjectURL(await response.blob())]
 })
 const games = Object.entries(sourcePaths).map(async ([key,path])=>[key,await loadGame(path)])
 Promise.all([Promise.all(games),Promise.all(music)])
  .then(([entries,songs])=>{
   window.trackUrls=Object.fromEntries(songs)
   window.gameSources=Object.fromEntries(entries)
   const script=document.createElement('script')
   script.src='runtime.js'
   script.onerror=()=>noticeOS('Не удалось загрузить runtime.js.',location.href,'Повторить')
   document.body.appendChild(script)
  })
  .catch(error=>{
   console.error(error)
   noticeOS('Не удалось запустить ZHIDAO OS. Проверь, что веб-сервер отдаёт папку games вместе со страницей.',location.href,'Попробовать снова')
  })
}
