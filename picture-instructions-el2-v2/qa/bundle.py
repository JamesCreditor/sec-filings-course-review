#!/usr/bin/env python3
import json, subprocess
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
lines = json.loads((ROOT / "qa" / "lines.json").read_text())
durs = {}
for key in lines:
    mp3 = ROOT / "audio" / f"{key}.mp3"
    if mp3.exists():
        out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)], text=True).strip()
        durs[key] = round(float(out), 2)
    else:
        durs[key] = 1.5
engine = (ROOT / "js" / "engine.js").read_text()
lesson = (ROOT / "js" / "lesson.js").read_text()
blob = "var LINES = " + json.dumps(lines, ensure_ascii=False) + ";\nvar DURS = " + json.dumps(durs) + ";\n"
(ROOT / "js" / "bundle.js").write_text(engine + "\n" + blob + lesson)
print("bundled", len(durs), "durations", "missing", sum(1 for k in lines if not (ROOT / "audio" / f"{k}.mp3").exists()))
