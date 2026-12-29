#!/usr/bin/env bash
# Звук: «Sunrise.exe» из AERO (доли 0,53215 с — по ним стоят смены сцен), поверх — тихие эффекты.
set -euo pipefail
cd "$(dirname "$0")"
ffmpeg -v error -y -i ../../../zhidao_v4/static/app/os-1.9/aero/sunrise-exe.mp3 -i out/sfx.wav -filter_complex "
[0:a]atrim=0:50.07,afade=t=in:d=0.05,afade=t=out:st=47:d=3,aformat=sample_rates=48000:channel_layouts=stereo[a];
[1:a]volume=0.4,aformat=sample_rates=48000:channel_layouts=stereo[s];
[a][s]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5,aresample=48000[o]" -map "[o]" out/mix.wav
