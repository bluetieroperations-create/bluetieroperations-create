#!/usr/bin/env python3
"""Original background music for Chismosa Reels, made from scratch in code (no samples, no licensing).
Bright pop loop: offbeat chord plucks, bass, soft kick, claps and shaker, plus a little bell hook.
Usage: python make_music.py out.wav seconds [bpm] [seed]"""
import sys, numpy as np, soundfile as sf
SR = 44100
def env(n, a=0.005, d=0.25):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def tone(f, dur, d=0.25, shape="pluck"):
    n = int(dur * SR); t = np.arange(n) / SR
    if shape == "pluck": w = np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*2*f*t) + .25*np.sin(2*np.pi*3*f*t)
    elif shape == "bass": w = np.tanh(2.2*np.sin(2*np.pi*f*t))
    else: w = np.sin(2*np.pi*f*t) + .3*np.sin(2*np.pi*4.01*f*t)   # bell
    return w * env(n, 0.004, d)
def kick():
    n = int(.35*SR); t = np.arange(n)/SR; f = 50 + 90*np.exp(-t*30)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*9)
def noise(dur, d, hp=True, rng=np.random.default_rng(1)):
    n = int(dur*SR); x = rng.standard_normal(n)
    if hp: x = np.diff(np.concatenate([[0], x]))
    return x * env(n, 0.002, d)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def main(out, secs, bpm=112, seed=7):
    secs, bpm = float(secs), float(bpm); beat = 60 / bpm; bar = 4 * beat
    n = int((secs + 2) * SR); mix = np.zeros((n, 2))
    def add(x, t, g=1.0, pan=0.0):
        i = int(t * SR); x = x[: max(0, n - i)]
        mix[i:i+len(x), 0] += x * g * (1 - pan); mix[i:i+len(x), 1] += x * g * (1 + pan)
    # I - V - vi - IV in F major (F, C, Dm, Bb)
    chords = [[65, 69, 72], [60, 64, 67], [62, 65, 69], [58, 62, 65]]; roots = [41, 36, 38, 34]
    hook = [77, 76, 72, 74, 72, 69, 72, None]   # little bell motif, every 4 bars
    bars = int(secs / bar) + 1
    for b in range(bars):
        t0 = b * bar; c = chords[b % 4]; r = roots[b % 4]
        intro = b == 0
        for k in range(4):
            if not intro: add(kick(), t0 + k*beat, .55)
            add(noise(.06, .02), t0 + k*beat + beat/2, .05, .3)                 # shaker
            add(noise(.06, .015), t0 + k*beat + beat/4*3, .03, -.3)
            if k in (1, 3) and not intro: add(noise(.18, .06, hp=False), t0 + k*beat, .10)  # clap
            for m in c: add(tone(hz(m), .4, .14), t0 + k*beat + beat/2, .07, (m-66)/30)  # offbeat plucks
        if not intro:
            for k, off in enumerate([0, 1.5, 2, 3, 3.5]):
                add(tone(hz(r + (12 if k == 4 else 0)), .45, .22, "bass"), t0 + off*beat, .22)
        if b % 4 == 0:
            for k, m in enumerate(hook):
                if m: add(tone(hz(m), .6, .35, "bell"), t0 + k*beat/2, .06, .2)
    L = int(secs * SR); mix = mix[:L]
    f = int(1.5 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]; mix[:int(.3*SR)] *= np.linspace(0, 1, int(.3*SR))[:, None]
    mix /= np.abs(mix).max() + 1e-9; sf.write(out, (mix * .9).astype(np.float32), SR)
if __name__ == "__main__": main(*sys.argv[1:])
