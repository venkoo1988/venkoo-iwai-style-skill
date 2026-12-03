import asyncio, os, sys, subprocess, edge_tts, json
from scipy.io import wavfile

OUT = os.environ.get("VO_OUT") or os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(OUT)
os.makedirs(OUT, exist_ok=True)
FFMPEG = r"C:\Users\venkoo\.workbuddy\binaries\ffmpeg\bin\ffmpeg.exe"
VOICE = os.environ.get("VOICE", "ja-JP-NanamiNeural")
RATE = os.environ.get("RATE", "-2%")
PITCH = os.environ.get("PITCH", "+0Hz")

LINES = [
    "一枚の写真から、物語が始まる。",
    "四季をめぐる、二十三のまなざし。",
    "雪の国、花の眠り、麦の光へ。",
    "Venkoo Photograph。四季からの便り。",
]

def to_wav(mp3, wav):
    subprocess.run([FFMPEG, "-v", "quiet", "-y", "-i", mp3, "-ac", "1", "-ar", "48000", wav], check=True)
    sr, data = wavfile.read(wav)
    return len(data) / sr

async def synth(i, text):
    mp3 = os.path.join(OUT, f"l{i}.mp3")
    wav = os.path.join(OUT, f"l{i}.wav")
    comm = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH)
    with open(mp3, "wb") as f:
        async for ch in comm.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
    d = to_wav(mp3, wav)
    return wav, d

async def main():
    res = []
    for i, t in enumerate(LINES, 1):
        wav, d = await synth(i, t)
        res.append({"i": i, "text": t, "wav": wav, "dur": round(d, 3)})
        print(f"L{i}  {d:5.2f}s  {t}")
    json.dump(res, open(os.path.join(OUT, "vo.json"), "w"), ensure_ascii=False, indent=2)
    print("total speech", round(sum(r["dur"] for r in res), 2), "s")

asyncio.run(main())
