#!/usr/bin/env bash
# Звук: «Neon Rain» до падения базы (удар на 44,02 с), тишина, «Sunrise.exe» с 50 с. Поверх — эффекты.
set -euo pipefail
cd "$(dirname "$0")"; A=../../../zhidao_v4/static/app/os-1.9/aero
ffmpeg -v error -y -i $A/neon-rain.mp3 -i $A/sunrise-exe.mp3 -i out/sfx.wav -filter_complex "
[0:a]atrim=13.5:58,asetpts=PTS-STARTPTS,afade=t=in:d=0.03,adelay=4000:all=1,aformat=sample_rates=44100:channel_layouts=stereo[a];
[1:a]atrim=0:62,asetpts=PTS-STARTPTS,afade=t=in:d=0.8,afade=t=out:st=57.5:d=4.5,adelay=50000:all=1,aformat=sample_rates=44100:channel_layouts=stereo[b];
[2:a]volume=0.42,aformat=sample_rates=44100:channel_layouts=stereo[s];
[a][b][s]amix=inputs=3:normalize=0:duration=longest,loudnorm=I=-15:TP=-1.5:LRA=14,aresample=44100,apad,atrim=0:112[o]" -map "[o]" out/mix.wav
