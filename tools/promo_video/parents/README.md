# Ролик для родителей (54 с, 9:16, 1080×1920, тихая музыка)

Спокойный: светлый фон, настоящие экраны OS 1.9 с вымышленными участниками, по одной
простой подписи. Без свечений, лозунгов и эффектов. Музыка — `aero/jade-garden.mp3`.

```bash
D=tools/promo_video/parents
node $D/render.cjs --keys 3,8,14                       # контрольные кадры
for i in 0 1 2 3; do node $D/render.cjs --frames --part $i/4 & done; wait
ffmpeg -framerate 30 -i $D/out/frames/f%05d.jpg -i zhidao_v4/static/app/os-1.9/aero/jade-garden.mp3 \
  -filter_complex "[1:a]atrim=0:54.4,afade=t=in:d=1,afade=t=out:st=51:d=3.4,loudnorm=I=-19:TP=-2[a]" \
  -map 0:v -map "[a]" -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart -shortest $D/out/zhidao-parents.mp4
```

Снимки лежат в `captures/` (в git не попадают): стенд с вымышленными 30 участниками,
экраны `day`, `rollcall` (отдельная перекличка, где все на месте), `notice`, `chinese`,
`events`, `mart`, `diary`, `pass`, 390×844 при `deviceScaleFactor: 3`.
