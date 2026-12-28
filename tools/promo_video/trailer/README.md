# Трейлер (36 с, 9:16, со звуком)

Показывается участнику после первого входа (`os-1.9/trailer19.js`).
Внутри телефонов — запись настоящего приложения на вымышленных участниках.

```bash
T=tools/promo_video/trailer
LD_PRELOAD=/usr/lib/x86_64-linux-gnu/faketime/libfaketime.so.1 FAKETIME_DONT_FAKE_MONOTONIC=1 \
  FAKETIME="@2027-01-05 06:10:00" TZ=UTC python3 $T/stand.py &        # стенд на :8788
node $T/record.cjs                                                    # клипы -> $T/captures/clips
node $T/render.cjs --cues --keys 3,9,21                               # контрольные кадры
for i in 0 1 2 3; do node $T/render.cjs --frames --part $i/4 & done; wait
python3 tools/promo_video/v3/audio.py $T/out/cues.json $T/out/sfx.wav
python3 $T/music.py $T/out/sfx.wav $T/out/mix.wav
ffmpeg -framerate 30 -i $T/out/frames/f%05d.jpg -i $T/out/mix.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest $T/out/trailer.mp4
ffmpeg -i $T/out/trailer.mp4 -vf scale=720:1280 -c:v libx264 -preset slow -crf 26 -profile:v main -pix_fmt yuv420p \
  -c:a aac -b:a 128k -movflags +faststart zhidao_v4/static/app/os-1.9/video/trailer.mp4
```

После замены ролика: обложка `video/trailer.jpg` (кадр на 6,2 с) и оба `?v=` в
`trailer19.js` (проверяет `tests/test_os_trailer.py`).
