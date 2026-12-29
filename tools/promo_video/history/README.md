# История проекта (112 с, 16:9, 1920×1080, с музыкой)

От первого коммита 23 марта 2026 до OS 1.9. Экраны в телефонах — настоящие версии
приложения, поднятые из истории git на вымышленных участниках, а не рисунки.
Сцена с боссом снята с последней версии первого сезона (тег `season1-beijing`).

Числа в ролике: «изменений» — `git rev-list --count` на дату сцены; «проверки» — итог
`pytest` на 29 декабря 2026; 59 ребят и даты падений — `SEASON1_BEIJING_ARCHIVE.md`.
При пересборке позже числа надо обновить в `timeline.js` (`HUD` и тексты сцены `evolution`).

Музыка — свои треки приложения `aero/neon-rain.mp3` и `aero/sunrise-exe.mp3`.

```bash
D=tools/promo_video/history
node $D/render.cjs --cues --keys 43.97          # затем out/keys/t04397.png -> captures/crash.png (осколки)
for i in 0 1 2 3; do node $D/render.cjs --frames --part $i/4 & done; wait
python3 tools/promo_video/v3/audio.py $D/out/cues.json $D/out/sfx.wav && bash $D/mix.sh
ffmpeg -framerate 30 -i $D/out/frames/f%05d.jpg -i $D/out/mix.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest $D/out/zhidao-history.mp4
```

`captures/` и `out/` в git не кладутся. Снимки старых версий: `git archive <коммит>`, статический
сервер, заглушка Telegram и сервер первого сезона на пустой временной базе; Хайнань —
`tools/preview_v4_cases.py` нужного коммита; OS 1.9 — клипы из `../trailer/record.cjs`.
