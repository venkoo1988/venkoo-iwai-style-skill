import os, subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
FF = r"C:\Users\venkoo\.workbuddy\binaries\ffmpeg\bin\ffmpeg.exe"
BGM = os.path.join(os.path.dirname(HERE), "assets", "audio", "bgm.mp3")
SR = 48000
DUR = 16.0
N = int(DUR * SR)
rng = np.random.default_rng(7)

# 风：低通噪声 + 缓慢起伏
wind = rng.standard_normal(N).astype(np.float32)
sos = butter(2, 380, btype="low", fs=SR, output="sos")
wind = sosfilt(sos, wind).astype(np.float32)
mod = 0.6 + 0.4 * np.sin(np.linspace(0, 6.0, N) + 0.5)
wind = wind / (np.max(np.abs(wind)) + 1e-9) * mod * 0.16

# 钢琴BGM（站点原曲），压低
subprocess.run([FF, "-y", "-v", "quiet", "-i", BGM, "-ac", "1", "-ar", str(SR), os.path.join(HERE, "vo_v", "bgm.wav")], check=True)
_, b = wavfile.read(os.path.join(HERE, "vo_v", "bgm.wav"))
b = b.astype(np.float32) / 32768.0
if b.ndim > 1: b = b.mean(1)
b = np.tile(b, int(np.ceil(N / len(b))))[:N] * 0.09

# 白闪切换处的 whoosh（带通噪声短包络）
cut_t = [8.5, 8.8, 9.65, 10.5, 11.35, 12.22]
whoosh = np.zeros(N, np.float32)
for ct in cut_t:
    L = int(0.38 * SR); o = int((ct - 0.12) * SR)
    if o < 0 or o + L > N: continue
    seg = rng.standard_normal(L).astype(np.float32)
    sos2 = butter(2, [500, 3200], btype="band", fs=SR, output="sos")
    seg = sosfilt(sos2, seg).astype(np.float32)
    seg /= (np.max(np.abs(seg)) + 1e-9)
    env = np.exp(-np.linspace(0, 4.5, L)) * np.minimum(1, np.linspace(0, 6, L))
    whoosh[o:o+L] += seg * env * 0.17

buf = wind + b + whoosh
fi = int(0.8 * SR); buf[:fi] *= np.linspace(0, 1, fi)
fo = int(1.5 * SR); buf[-fo:] *= np.linspace(1, 0, fo)
peak = float(np.max(np.abs(buf)))
if peak > 0: buf *= 0.8 / peak
out = os.path.join(HERE, "audio_d.wav")
wavfile.write(out, SR, (np.clip(buf, -1, 1) * 32767).astype(np.int16))
print("wrote", out, "dur", DUR, "peak", round(peak, 3))
