#!/usr/bin/env python3
"""Generate Module 2 VO with the Module 1 Pocket TTS voices."""
import json, subprocess, time
from pathlib import Path
import numpy as np
import scipy.io.wavfile
from pocket_tts import TTSModel

ROOT = Path(__file__).resolve().parents[1]
LINES = json.loads((ROOT / "qa" / "lines.json").read_text())
WAV = ROOT / "qa" / "wav"
OUT = ROOT / "audio"
WAV.mkdir(parents=True, exist_ok=True)
OUT.mkdir(parents=True, exist_ok=True)

VOICE = {"NEO": "vera", "NAR": "anna"}

print("loading model", flush=True)
model = TTSModel.load_model()
states = {name: model.get_state_for_audio_prompt(name) for name in set(VOICE.values())}

def encode(key, who):
    wav = WAV / f"{key}.wav"
    mp3 = OUT / f"{key}.mp3"
    tempo = "atempo=1.11" if who == "NEO" else "atempo=1.04"
    filt = (
        "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,"
        "areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse,"
        f"{tempo},loudnorm=I=-16:TP=-1.5:LRA=8"
    )
    subprocess.check_call([
        "ffmpeg", "-y", "-i", str(wav), "-af", filt,
        "-ar", "24000", "-ac", "1", "-b:a", "64k", str(mp3),
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

for key, (who, text) in LINES.items():
    mp3 = OUT / f"{key}.mp3"
    if mp3.exists() and mp3.stat().st_size > 800:
        continue
    last = None
    for attempt in range(3):
        try:
            audio = model.generate_audio(states[VOICE[who]], text)
            arr = audio.detach().cpu().numpy() if hasattr(audio, "detach") else np.asarray(audio)
            arr = np.clip(arr, -1, 1)
            scipy.io.wavfile.write(WAV / f"{key}.wav", model.sample_rate, (arr * 32767).astype(np.int16))
            encode(key, who)
            print(key, who, flush=True)
            last = None
            break
        except Exception as e:
            last = e
            print("retry", key, attempt, e, flush=True)
            time.sleep(1)
    if last:
        raise last

print("done", len(LINES))
