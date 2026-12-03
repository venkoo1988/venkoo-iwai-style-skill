import os, subprocess
import numpy as np
from scipy.io import wavfile

HERE = os.path.dirname(os.path.abspath(__file__))
FF = r"C:\Users\venkoo\.workbuddy\binaries\ffmpeg\bin\ffmpeg.exe"
BGM = os.path.join(os.path.dirname(HERE), "assets", "audio", "bgm.mp3")

VO_DIR = os.environ.get("VO_DIR", "vo")
OUT = os.environ.get("OUT", "audio.wav")
DUR = float(os.environ.get("DUR", "21"))
STARTS = [float(x) for x in os.environ.get("STARTS", "1.0,5.6,9.9,15.0").split(",")]
BGM_VOL = float(os.environ.get("BGM_VOL", "0.13"))
SR = 48000

VO_DIR = VO_DIR if os.path.isabs(VO_DIR) else os.path.join(HERE, VO_DIR)
OUT = OUT if os.path.isabs(OUT) else os.path.join(HERE, OUT)

def load(p):
    sr, x = wavfile.read(p)
    x = x.astype(np.float32) / 32768.0
    if x.ndim > 1:
        x = x.mean(1)
    assert sr == SR, (p, sr)
    return x

n = int(DUR * SR)
buf = np.zeros(n + SR, np.float32)
for i, st in enumerate(STARTS, 1):
    x = load(os.path.join(VO_DIR, f"l{i}.wav"))
    o = int(st * SR)
    buf[o:o + len(x)] += x

bgm_wav = os.path.join(VO_DIR, "bgm.wav")
subprocess.run([FF, "-y", "-v", "quiet", "-i", BGM, "-ac", "1", "-ar", str(SR), bgm_wav], check=True)
b = load(bgm_wav)
if len(b) < n:
    b = np.tile(b, int(np.ceil(n / len(b))))[:n]
else:
    b = b[:n]
b = b * BGM_VOL
fi = int(1.0 * SR); b[:fi] *= np.linspace(0, 1, fi)
fo = int(1.6 * SR); b[-fo:] *= np.linspace(1, 0, fo)
buf[:n] += b

buf = buf[:n]
peak = float(np.max(np.abs(buf)))
if peak > 0:
    buf *= 0.86 / peak
wavfile.write(OUT, SR, (np.clip(buf, -1, 1) * 32767).astype(np.int16))
print("wrote", OUT, "dur", DUR, "starts", STARTS, "peak", round(peak, 3))
