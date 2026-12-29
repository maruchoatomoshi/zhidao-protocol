# Ролик для родителей (50 с, 9:16, 1080×1920)

В стиле приложения: море Хайнаня, пузыри, глянец, телефоны в объёме, переходы волной,
пузырями, диском и плитками. Смены сцен стоят на долях «Sunrise.exe». Экраны настоящие,
участники вымышленные.

```bash
D=tools/promo_video/parents
node $D/render.cjs --cues --keys 2,11,28            # контрольные кадры и список эффектов
for i in 0 1 2 3; do node $D/render.cjs --frames --part $i/4 & done; wait
python3 tools/promo_video/v3/audio.py $D/out/cues.json $D/out/sfx.wav && bash $D/mix.sh
ffmpeg -framerate 30 -i $D/out/frames/f%05d.jpg -i $D/out/mix.wav -c:v libx264 -crf 21 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -movflags +faststart -shortest $D/out/zhidao-parents.mp4
```

В git не попадают `captures/` и `out/`. Нужны:
- `captures/`: `day`, `rollcall`, `notice`, `chinese`, `diary`, `pass` — стенд с вымышленными
  участниками, 390×844 при `deviceScaleFactor: 3`;
- клипы из `../trailer/captures/clips/` (`node ../trailer/record.cjs`).
