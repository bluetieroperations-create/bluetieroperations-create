#!/usr/bin/env python3
"""Join 1080x1920 slide PNGs into a TikTok video with slide-left transitions, timed to the voiceover.
Usage: python encode_slides.py "<slide prefix>" durations.json voice.wav out.mp4
Slides are <prefix>0.png, <prefix>1.png, ... (one per script line)."""
import json, subprocess, sys
pre, durs, aud, out = sys.argv[1:5]
d = json.load(open(durs)); n = len(d); T = 0.4
cmd = ["ffmpeg", "-y", "-loglevel", "error"]
for i, x in enumerate(d): cmd += ["-loop", "1", "-t", str(x + T), "-i", f"{pre}{i}.png"]
cmd += ["-i", aud]
f, prev, off = [], "0:v", 0
for i in range(1, n):
    off += d[i - 1]; f.append(f"[{prev}][{i}:v]xfade=transition=slideleft:duration={T}:offset={off:.2f}[v{i}]"); prev = f"v{i}"
f.append(f"[{prev}]format=yuv420p[vout]")
cmd += ["-filter_complex", ";".join(f), "-map", "[vout]", "-map", f"{n}:a", "-c:v", "libx264", "-crf", "20", "-r", "30",
        "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", out]
subprocess.run(cmd, check=True)
