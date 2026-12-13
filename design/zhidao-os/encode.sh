ffmpeg -y -loglevel error -framerate 24 -i fast/%03d.jpg -i fast/demo.wav -t 26 -threads 4 -pix_fmt yuv420p -c:v libx264 -crf 17 -c:a aac -b:a 160k -movflags +faststart "${DEST:-.}/ZHIDAO-OS-1.8.mp4"
