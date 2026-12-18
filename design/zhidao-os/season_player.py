"""Apply the same signed-player extension at build time and on existing OS 1.9."""
import sys
from pathlib import Path


def extend(code):
    if "function seasonAlbum(" in code:
        return code
    start = code.index("const stereo18=(()=>")
    end = code.index("return {view,mount,sync,click,close,title,back}", start)
    player = code[start:end]
    changes = [
        ("+pad(id+1)+'/06", "+pad(id+1)+'/'+pad(discs.length)+'"),
        ("+pad(id+1)+' / 06'", "+pad(id+1)+' / '+pad(discs.length)"),
        ("'Все диски · 6'", "'Все диски · '+discs.length"),
        ("discs[id][7]+' BPM'", "id<6?discs[id][7]+' BPM':'MP3'"),
        ("let id=discs[settings.id]?settings.id:0,take=Number(settings.at)||0",
         "let id=discs[settings.id]?settings.id:0,take=discs[settings.id]?Number(settings.at)||0:0"),
        ("likes=new Set(settings.likes||[])", "likes=new Set((settings.likes||[]).filter(n=>n<6))"),
        ("likes:[...likes]", "likes:[...likes].filter(n=>n<6)"),
        ("function library(){", """function library(){
  q('[data-mu=all]').textContent='Все диски · '+discs.length"""),
        ("function step(delta,automatic=false){", """function step(delta,automatic=false){
  if(id>=6 && mode===0){choose(6+(id-6+delta+discs.length-6)%(discs.length-6),false);return}"""),
    ]
    for old, new in changes:
        if player.count(old) != 1:
            raise ValueError(old)
        player = player.replace(old, new)
    extra = """
 let signature='', albumKey=''
 function seasonAlbum(sid,album){
  const next=JSON.stringify([sid,album])
  if(signature===next)return
  signature=next
  if(albumKey)save(albumKey,[...likes].filter(n=>n>=6).map(n=>discs[n][3]))
  if(id>=6){intent=false;id=0;take=0;setSrc()}
  bag=[];history=[]
  discs.length=6
  likes=new Set([...likes].filter(n=>n<6))
  albumKey=sid?'season-likes-'+sid:''
  const saved=new Set(albumKey?load(albumKey,[]):[])
  for(const t of album.tracks){
   const url='/api/v4/seasons/'+sid+'/music/'+t.key
   if(saved.has(url))likes.add(discs.length)
   discs.push([t.title,'音乐',album.name,url,editionArt[discs.length%6],'#ffce67',t.seconds,0])
  }
  if($('mini18'))delete $('mini18').dataset.album
  if($('unit18'))delete $('unit18').dataset.track
  reflect()
 }
 a.addEventListener('error',()=>{if(id>=6){intent=false;reflect();toast('Трек недоступен. Обнови профиль.')}})
 """
    player = player.replace("const store=()=>save('player18',", """const store=()=>{
  if(albumKey)save(albumKey,[...likes].filter(n=>n>=6).map(n=>discs[n][3]))
  save('player18',""").replace("gains,style})", "gains,style})\n }")
    return code[:start]+player+extra+code[end:].replace("return {view,mount,sync,click,close,title,back}",
        "return {view,mount,sync,click,close,title,back,seasonAlbum}", 1)


if __name__ == "__main__":
    Path(sys.argv[2]).write_text(extend(Path(sys.argv[1]).read_text()))
