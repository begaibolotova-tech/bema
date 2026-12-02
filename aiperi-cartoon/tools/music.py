"""Synthesize a cheerful 20 s soundtrack (90 BPM, synced to the jump rope) with SFX."""
import sys
import wave

import numpy as np

SR = 44100
DUR = 20.0
BPM = 90
BEAT = 60 / BPM  # 0.667 s == 20 frames at 30 fps (one rope turn)
N = int(SR * DUR)
out = np.zeros(N)


def note_hz(n):  # MIDI -> Hz
    return 440 * 2 ** ((n - 69) / 12)


def env(n, a=0.005, r=0.15):
    t = np.arange(n) / SR
    e = np.minimum(1, t / a) * np.exp(-t / r)
    return e


def add(start, sig, gain=1.0):
    i = int(start * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    out[i : i + len(sig)] += sig * gain


def tone(freq, length, kind="tri", r=0.18):
    n = int(length * SR)
    t = np.arange(n) / SR
    ph = (t * freq) % 1
    if kind == "tri":
        w = 2 * np.abs(2 * ph - 1) - 1
    elif kind == "sq":
        w = np.where(ph < 0.5, 1, -1) * 0.6
    else:
        w = np.sin(2 * np.pi * freq * t)
    return w * env(n, r=r)


# chords: C  G  Am  F  (one bar = 4 beats)
prog = [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]]
melody = [
    72, 76, 79, 76, 74, 77, 79, 74, 72, 76, 81, 79, 77, 76, 74, 72,
]
bars = int(DUR / (4 * BEAT)) + 1
for b in range(bars):
    ch = prog[b % 4]
    for beat in range(4):
        t0 = (b * 4 + beat) * BEAT
        # bass
        add(t0, tone(note_hz(ch[0] - 12), BEAT * 0.9, "sine", r=0.25), 0.35)
        # chord stab on off-beat
        for n in ch:
            add(t0 + BEAT / 2, tone(note_hz(n + 12), 0.2, "tri", r=0.08), 0.06)
        # kick on beat
        nk = int(0.15 * SR)
        tk = np.arange(nk) / SR
        add(t0, np.sin(2 * np.pi * (60 + 90 * np.exp(-tk * 30)) * tk) * np.exp(-tk * 18), 0.45)
        # hi-hat on off-beat
        nh = int(0.05 * SR)
        add(t0 + BEAT / 2, np.random.default_rng(b * 4 + beat).uniform(-1, 1, nh) * np.exp(-np.arange(nh) / SR * 80), 0.08)
    # melody (8th notes over half bar), skip during the fall
    for k in range(8):
        t0 = b * 4 * BEAT + k * BEAT / 2
        if 6.2 < t0 < 8.4:
            continue
        m = melody[(b * 8 + k) % len(melody)]
        add(t0, tone(note_hz(m), BEAT / 2 * 0.95, "sq", r=0.12), 0.09)

# SFX: "boing" when she trips (frame 190 -> 6.33 s)
n = int(0.6 * SR)
t = np.arange(n) / SR
f = 500 * np.exp(-t * 3) + 120
boing = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + 0.5 * np.sin(2 * np.pi * 18 * t)) * np.exp(-t * 4)
add(6.33, boing, 0.5)
# dizzy "twinkle"
for i, m in enumerate([84, 88, 91, 88, 84, 88]):
    add(6.8 + i * 0.25, tone(note_hz(m), 0.2, "sine", r=0.1), 0.12)

# "ding" on every successful jump: frames 300, 320, ... < 500
fr = 300
while fr < 500:
    add(fr / 30, tone(note_hz(96), 0.25, "sine", r=0.12), 0.12)
    fr += 20

# finale fanfare at frame 500 (16.67 s)
for i, m in enumerate([72, 76, 79, 84]):
    add(16.67 + i * 0.12, tone(note_hz(m), 0.6, "sq", r=0.35), 0.15)
ncr = int(1.5 * SR)
add(16.67, np.random.default_rng(1).uniform(-1, 1, ncr) * np.exp(-np.arange(ncr) / SR * 3), 0.12)

# fades + normalize
fade = int(0.5 * SR)
out[:fade] *= np.linspace(0, 1, fade)
out[-fade:] *= np.linspace(1, 0, fade)
out = out / np.max(np.abs(out)) * 0.85
pcm = (out * 32767).astype(np.int16)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
