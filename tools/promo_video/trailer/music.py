# Ритм трейлера (120 уд/мин), синтезирован с нуля: бочка, тарелка, хлопок, бас и арпеджио.
# python3 music.py sfx.wav out.wav -- подмешивает ритм к дорожке эффектов.
import sys, wave
import numpy as np
SR = 44100
rng = np.random.default_rng(3)
with wave.open(sys.argv[1]) as w:
    sfx = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2)[:, 0] / 32768
N = len(sfx); mix = np.zeros(N)
def t(sec): return np.arange(int(sec * SR)) / SR
def add(at, x, g):
    i = int(at * SR)
    if i < N: mix[i:i + len(x)] += g * x[:N - i]
def kick():
    a = t(0.35); return np.sin(2 * np.pi * np.cumsum(45 + 110 * np.exp(-a * 30)) / SR) * np.exp(-a * 11)
def hat():
    a = t(0.07); n = rng.standard_normal(len(a)); return np.diff(n, prepend=0) * np.exp(-a * 70) * 0.5
def clap():
    a = t(0.2); n = rng.standard_normal(len(a)); return np.convolve(n, np.ones(3) / 3, 'same') * (np.exp(-a * 24) + 0.6 * np.exp(-((a - 0.012) ** 2) * 9e4))
def tone(f, sec, dec, harm=(1, 0.4, 0.2)):
    a = t(sec); return sum(h * np.sin(2 * np.pi * f * (k + 1) * a) for k, h in enumerate(harm)) * np.exp(-a * dec) * np.minimum(a * 200, 1)
ROOTS = [55.0, 43.65, 65.41, 49.0]                      # ля, фа, до, соль -- по такту
ARP = [[1, 1.189, 1.498, 2], [1, 1.26, 1.498, 2], [1, 1.26, 1.498, 2], [1, 1.26, 1.498, 2]]
for step in range(int(32.5 / 0.25)):                    # восьмые
    at = step * 0.25; bar = int(at / 2) % 4; root = ROOTS[bar]; beat = step % 2 == 0
    if at >= 5:
        if beat: add(at, kick(), 0.75)
        else: add(at, hat(), 0.22)
        if at >= 8 and step % 4 == 2: add(at, clap(), 0.3)
        add(at, tone(root * 2, 0.22, 9), 0.0 if beat else 0.3)
    if at >= 8 and at < 30 or at < 5:
        for half in (0, 1):
            f = root * 8 * ARP[bar][(step * 2 + half) % 4]
            add(at + half * 0.125, tone(f, 0.16, 22, (1, 0.15)), 0.09 if at >= 5 else 0.05)
for at in (5, 8, 34.5):                                  # удар и хвост на ключевых склейках
    add(at, kick(), 1.0); add(at, tone(55, 1.4, 3), 0.35)
    for r in (1, 1.498, 2): add(at, tone(220 * r, 1.4, 3), 0.09)
out = mix * 0.6 + sfx * 0.75
out = np.tanh(out * 1.2); out /= max(1, np.abs(out).max() / 0.89)
out[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
pcm = (np.stack([out, out], 1) * 32767).astype('<i2')
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
