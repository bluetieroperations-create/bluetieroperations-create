#!/usr/bin/env python3
"""Chismosa house voiceover: Kokoro "af_heart", calm pace, steady flow, warm room sound.
Usage: python chismosa_voice.py scripts/<name>.json out.wav durations.json
The script JSON is a list of lines, one per slide. Each line is 1-3 short sentences,
or {"t": "...", "pause": 0.8} to hold longer (or shorter) after that line.
Writes the mixed voiceover (44.1 kHz stereo) and the slide durations (seconds) for encode_slides.py.
Settings below are the approved "house voice" (Dec 13, 2026). Change only on purpose."""
import json, re, random, subprocess, sys, os
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

MODELS = os.environ.get("KOKORO_DIR", os.path.join(os.path.dirname(__file__), "models"))
VOICE = "af_heart"                 # Kokoro v1.0, Apache-2.0
SPEEDS = [0.95, 0.97, 0.99, 1.0]   # each sentence picks one: natural, uneven pace
SENT = 0.42                        # pause between sentences, only for long lines that must be split
LINE = 0.45                        # default hold after each line; a line can set its own with {"t": ..., "pause": s}
FLOW = True                        # Dec 15: speak each line in ONE take, so sentences flow like real speech
LEAD = 0.6                         # silence before the first word
TRANS = 0.4                        # slide transition length (must match encode_slides.py)
SR = 24000
# Pronunciation fixes: phonemes the engine gets wrong -> correct phonemes
FIX = {"kɪsmˈoʊsə": "tʃiːsmˈoʊsə"}  # "chismosa" = chees-MOH-sah, not kiss-mosa

def main(script, out, durs_out, seed=3):
    random.seed(seed)
    lines = json.load(open(script))
    k = Kokoro(os.path.join(MODELS, "kokoro-v1.0.onnx"), os.path.join(MODELS, "voices-v1.0.bin"))
    tok = k.tokenizer

    def soft_trim(a, pad=0.12):
        thr = 0.01 * np.abs(a).max(); idx = np.where(np.abs(a) > thr)[0]
        return a[max(0, idx[0] - int(pad * SR)): min(len(a), idx[-1] + int(pad * SR))]

    def say(t, sp):
        ph = tok.phonemize(t, "en-us")
        for x, y in FIX.items(): ph = ph.replace(x, y)
        a, _ = k.create(ph, voice=VOICE, speed=sp, lang="en-us", is_phonemes=True, trim=False)
        return soft_trim(a)

    tmp = out + ".parts"; os.makedirs(tmp, exist_ok=True)
    durs, parts = [], []
    for i, t in enumerate(lines):
        hold = LINE
        if isinstance(t, dict): hold = t.get("pause", LINE); t = t["t"]
        sents = [s.strip() for s in re.findall(r"[^.?!]+[.?!]+", t)] or [t]
        if FLOW and len(tok.phonemize(t, "en-us")) < 400: sents = [t]
        buf = []
        for s in sents:
            buf += [say(s, random.choice(SPEEDS)), np.zeros(int(SR * (SENT + random.uniform(-0.04, 0.06))), np.float32)]
        a = np.concatenate(buf[:-1]); f = int(0.02 * SR)
        a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
        p = os.path.join(tmp, f"{i}.wav"); sf.write(p, a, SR)
        durs.append(round(len(a) / SR + hold, 2)); parts.append(p)
    durs[0] = round(durs[0] + LEAD, 2); durs[-1] = round(durs[-1] + 1.0, 2)
    inp, f, start = [], [], 0
    for i, p in enumerate(parts):
        ms = int((start + (LEAD if i == 0 else 0.18)) * 1000); inp += ["-i", p]
        f.append(f"[{i}:a]aresample=44100,pan=stereo|c0=c0|c1=c0,adelay={ms}|{ms}[a{i}]"); start += durs[i]
    total = sum(durs) + TRANS
    chain = ("highpass=f=80,equalizer=f=180:t=q:w=1:g=2.5,equalizer=f=3000:t=q:w=1.5:g=1,equalizer=f=7000:t=q:w=1:g=-3,"
             "lowpass=f=11000,aecho=0.85:0.5:28|45:0.18|0.10,acompressor=threshold=-22dB:ratio=2,loudnorm=I=-14:TP=-1.5")
    f.append("".join(f"[a{i}]" for i in range(len(parts))) + f"amix=inputs={len(parts)}:normalize=0,{chain},apad,atrim=0:{total:.2f}[v];"
             f"anoisesrc=d={total:.2f}:c=pink:a=0.0025:r=44100,lowpass=f=2500,pan=stereo|c0=c0|c1=c0[n];[v][n]amix=inputs=2:normalize=0[out]")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inp, "-filter_complex", ";".join(f), "-map", "[out]", "-ar", "44100", out], check=True)
    json.dump(durs, open(durs_out, "w"))
    print(f"{out}: {total:.1f}s, slides {durs}")

if __name__ == "__main__":
    main(*sys.argv[1:4])
