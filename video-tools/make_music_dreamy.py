#!/usr/bin/env python3
"""Original "backrooms but hopeful" background music, made from scratch in code (no samples, no licensing).
Liminal mood: soft fluorescent hum, tape wobble and wide echoey pads, but on warm major-7th chords
with a gentle lo-fi beat and a sparkly music-box line so it feels hopeful, not scary.
Usage: python make_music_dreamy.py out.wav seconds [bpm]"""
import sys, numpy as np, soundfile as sf
SR = 44100
rng = np.random.default_rng(11)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def main(out, secs, bpm=82):
    secs, bpm = float(secs), float(bpm); beat = 60 / bpm; bar = 4 * beat
    n = int((secs + 3 * bar + 3) * SR); t = np.arange(n) / SR; L = np.zeros(n); R = np.zeros(n)
    wob = 1 + 0.004 * np.sin(2 * np.pi * 0.35 * t) + 0.002 * np.sin(2 * np.pi * 0.11 * t)   # tape wobble
    # Fmaj7 - Em7 - Dm7 - Cmaj7 (hopeful, dreamy)
    chords = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]]
    for b in range(int(secs / bar) + 2):
        t0 = b * bar; i0 = int(t0 * SR); m = int(bar * 1.6 * SR); m = min(m, n - i0)
        if m <= 0: break
        tt = np.arange(m) / SR; envp = np.minimum(1, tt / 0.8) * np.exp(-np.maximum(0, tt - bar) * 2.5)
        for k, note in enumerate(chords[b % 4]):
            f = hz(note) * wob[i0:i0 + m]; ph = 2 * np.pi * np.cumsum(f) / SR
            pad = np.sin(ph) + 0.35 * np.sin(2 * ph + 0.3) + 0.15 * np.sin(3 * ph)
            det = np.sin(ph * 1.003 + k)                    # slight detune for width
            L[i0:i0 + m] += (pad + 0.5 * det) * envp * 0.05; R[i0:i0 + m] += (pad * 0.8 + 0.7 * det) * envp * 0.05
        # soft bass, root on beat 1 and the "and" of 3
        for off in (0, 2.5):
            j = int((t0 + off * beat) * SR); mm = min(int(0.9 * SR), n - j)
            if mm > 0:
                tt = np.arange(mm) / SR; x = np.sin(2 * np.pi * hz(chords[b % 4][0] - 12) * tt) * np.exp(-tt * 3) * np.minimum(1, tt / .01)
                L[j:j + mm] += x * .16; R[j:j + mm] += x * .16
        # lo-fi beat from bar 2: soft kick, rim, brushed hats
        if b >= 1:
            for k in range(4):
                j = int((t0 + k * beat) * SR)
                if k in (0, 2):
                    mm = min(int(.3 * SR), n - j); tt = np.arange(mm) / SR
                    x = np.sin(2 * np.pi * np.cumsum(45 + 60 * np.exp(-tt * 25)) / SR) * np.exp(-tt * 10); L[j:j+mm] += x*.22; R[j:j+mm] += x*.22
                if k in (1, 3):
                    mm = min(int(.08 * SR), n - j); x = rng.standard_normal(mm) * np.exp(-np.arange(mm) / SR * 60)
                    x = np.convolve(x, np.ones(6) / 6, "same"); L[j:j+mm] += x*.05; R[j:j+mm] += x*.05
                for h in (0, .5):
                    jj = int((t0 + (k + h) * beat) * SR); mm = min(int(.05 * SR), n - jj); x = np.diff(np.concatenate([[0], rng.standard_normal(mm)])) * np.exp(-np.arange(mm) / SR * 80)
                    L[jj:jj+mm] += x*.012; R[jj:jj+mm] += x*.016
        # music-box sparkle every 2 bars
        if b % 2 == 1:
            for k, note in enumerate([chords[b % 4][3] + 12, chords[b % 4][2] + 12, chords[b % 4][1] + 24]):
                j = int((t0 + k * beat * .75) * SR); mm = min(int(1.2 * SR), n - j); tt = np.arange(mm) / SR
                x = (np.sin(2*np.pi*hz(note)*tt) + .2*np.sin(2*np.pi*hz(note)*3.98*tt)) * np.exp(-tt * 3) * np.minimum(1, tt / .003)
                L[j:j+mm] += x*.04; R[j:j+mm] += x*.06
    hum = (np.sin(2*np.pi*120*t) + .3*np.sin(2*np.pi*240*t)) * (1 + .3*np.sin(2*np.pi*.2*t)) * .006   # fluorescent light hum
    crackle = (rng.random(n) > .9993) * rng.standard_normal(n) * .05 + rng.standard_normal(n) * .0015
    L += hum + crackle; R += hum + crackle
    # big soft echo (the "empty hallway")
    for d, g in ((.29, .35), (.47, .25), (.83, .15)):
        s = int(d * SR); L[s:] += R[:-s] * g * .5; R[s:] += L[:-s] * g * .5
    mix = np.stack([L, R], 1)[: int(secs * SR)]
    f = int(2 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]; mix[:int(.8 * SR)] *= np.linspace(0, 1, int(.8 * SR))[:, None]
    mix /= np.abs(mix).max() + 1e-9; sf.write(out, (mix * .9).astype(np.float32), SR)
if __name__ == "__main__": main(*sys.argv[1:])
