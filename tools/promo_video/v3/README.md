# Ролик v3 (38,4 с, 9:16, 1080×1920, со звуками, без музыки)

Рассказывает, что такое ZHIDAO Protocol и как им пользоваться: заставка, «Что это?», «Сегодня и REP», «Ивенты», «Кейсы», «Карта и Архив», «Как начать», финал. Экраны телефона — реальные снимки приложения; декор (небо, пузыри, окна и подсказки XP, глянцевые кнопки) нарисован в CSS как отсылка к Frutiger Aero и Windows XP/7, без чужих логотипов и ресурсов.

Нужны Node с `playwright`, Python 3 с `numpy` и `ffmpeg`. Работает на Linux.

```bash
python -m tools.preview_v4_cases --port 8784              # стенд
node tools/promo_video/v3/capture.cjs                      # снимки экранов -> tools/promo_video/captures/
V=/tmp/promo
node tools/promo_video/v3/render.cjs --out $V --cues       # cues.json: список звуков из композиции
node tools/promo_video/v3/render.cjs --out $V --keys 3,9,21   # контрольные кадры
for i in 0 1 2 3; do node tools/promo_video/v3/render.cjs --out $V --frames --part $i/4 & done; wait
python3 tools/promo_video/v3/audio.py $V/cues.json $V/sfx.wav
ffmpeg -framerate 30 -i $V/frames/f%05d.jpg -i $V/sfx.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest $V/ZHIDAO-promo-38s.mp4
```

- `timeline.js` — композиция: `seek(t)` ставит всё по времени; там же `CUES` (время, тип, громкость каждого звука). Правишь время сцены — звук следует за ней.
- `audio.py` — синтез звуков с нуля (клик, поп, пузырь, «вжух», дзынь, скан, запуск, финал) и лёгкая реверберация.
- Снимки (`captures/`) и результат (`out/`) в git не попадают.
