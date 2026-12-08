"""Звуковая дорожка ролика v3: только эффекты (без музыки), синтез из cues.json.

    python3 tools/promo_video/v3/audio.py <cues.json> <out.wav>

Все звуки сделаны с нуля (синусы, шум, огибающие); ничего не взято из чужих библиотек и систем.
"""
import json
import sys
import wave

import numpy as np

SR = 44100
rng = np.random.default_rng(7)


def t_axis(sec):
    return np.arange(int(sec * SR)) / SR


def env(n, attack=0.004, decay=0.1):
    t = np.arange(n) / SR
    return np.minimum(t / attack, 1.0) * np.exp(-t / decay)


def sine(freq, sec, phase=0.0, n=None):
    t = t_axis(sec) if n is None else np.arange(n) / SR
    return np.sin(2 * np.pi * freq * t + phase)


def sweep(f0, f1, sec):
    t = t_axis(sec)
    f = f0 * (f1 / f0) ** (t / sec)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    s = 0.0
    for i, v in enumerate(x):
        s = (1 - a) * v + a * s
        y[i] = s
    return y


def tick(g):
    n = int(0.05 * SR)
    return g * (sine(2100, 0.05) * env(n, 0.001, 0.008) * 0.5 + rng.standard_normal(n) * env(n, 0.0005, 0.003) * 0.25)


def pop(g):
    n = int(0.14 * SR)
    return g * 0.55 * sweep(420, 980, 0.14) * env(n, 0.003, 0.05)


def bubble(g):
    n = int(0.22 * SR)
    return g * 0.5 * (sweep(300, 1500, 0.22) * env(n, 0.004, 0.07) + 0.3 * sweep(600, 2600, 0.22) * env(n, 0.004, 0.04))


def click(g):
    def one(f, d):
        n = int(0.03 * SR)
        return sine(f, 0.03) * env(n, 0.0005, d) + rng.standard_normal(n) * env(n, 0.0003, 0.002) * 0.6
    out = np.zeros(int(0.2 * SR))
    a, b = one(1500, 0.006), one(900, 0.006)
    out[: len(a)] += a
    off = int(0.07 * SR)
    out[off: off + len(b)] += b * 0.7
    return g * 0.6 * out


def whoosh(g):
    sec = 0.55
    n = int(sec * SR)
    noise = rng.standard_normal(n)
    lo = lowpass(noise, 900)
    hi = lowpass(noise, 4200) - lowpass(noise, 600)
    t = np.arange(n) / n
    mix = lo * (1 - t) + hi * t
    shape = np.sin(np.pi * t) ** 2
    return g * 0.55 * mix * shape / (np.abs(mix).max() + 1e-9)


def ding(g):
    sec = 0.9
    n = int(sec * SR)
    out = np.zeros(n)
    for mult, amp, dec in [(1, 1.0, 0.35), (2.76, 0.35, 0.18), (5.4, 0.16, 0.09)]:
        out += amp * sine(1318 * mult, sec) * env(n, 0.002, dec)
    return g * 0.35 * out


def scan(g):
    sec = 0.85
    n = int(sec * SR)
    t = t_axis(sec)
    trem = 0.75 + 0.25 * np.sin(2 * np.pi * 14 * t)
    main = sweep(260, 2600, sec) * trem * np.sin(np.pi * np.minimum(t / sec, 1)) ** 0.7
    air = lowpass(rng.standard_normal(n), 3000) * np.sin(np.pi * t / sec) * 0.18
    return g * 0.4 * (main + air)


def chime(g):
    """Короткий «запуск»: четыре мягких тона с нарастанием и блеском."""
    sec = 1.6
    n = int(sec * SR)
    out = np.zeros(n)
    for i, f in enumerate([523.25, 659.25, 783.99, 1046.5]):
        off = int(i * 0.09 * SR)
        m = n - off
        seg = (sine(f, 0, n=m) + 0.35 * sine(f * 2, 0, n=m) + 0.12 * sine(f * 3.01, 0, n=m)) * env(m, 0.02, 0.5)
        out[off:] += seg
    return g * 0.22 * out


def tada(g):
    sec = 1.5
    n = int(sec * SR)
    out = np.zeros(n)
    for i, f in enumerate([784, 987.8, 1174.7, 1568]):
        off = int(i * 0.06 * SR)
        m = n - off
        out[off:] += (sine(f, 0, n=m) + 0.4 * sine(f * 2, 0, n=m)) * env(m, 0.005, 0.45)
    for k in range(5):
        off = int((0.15 + k * 0.07) * SR)
        m = int(0.3 * SR)
        out[off: off + m] += 0.3 * sine(2400 + k * 330, 0.3) * env(m, 0.001, 0.07)
    return g * 0.22 * out


SOUND = dict(tick=tick, pop=pop, bubble=bubble, click=click, whoosh=whoosh, ding=ding, scan=scan, chime=chime, tada=tada)


def reverb(x):
    ir_n = int(0.28 * SR)
    ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / (0.07 * SR))
    ir[0] = 0
    wet = np.convolve(x, ir / np.abs(ir).sum() * 3.0)[: len(x)]
    return x * 0.88 + wet * 0.12


def main(cues_path, out_path):
    data = json.load(open(cues_path, encoding="utf-8"))
    dur = data["dur"]
    mix = np.zeros(int((dur + 1.0) * SR))
    for c in data["cues"]:
        snd = SOUND[c["type"]](c["g"])
        i = int(c["t"] * SR)
        mix[i: i + len(snd)] += snd[: len(mix) - i]
    mix = reverb(mix)[: int(dur * SR)]
    fade = int(0.35 * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)
    mix = mix / (np.abs(mix).max() + 1e-9) * 0.8
    pcm = (np.stack([mix, mix], axis=1) * 32767).astype("<i2")
    with wave.open(out_path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"{out_path}: {dur:.1f} с, {len(data['cues'])} сигналов")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
