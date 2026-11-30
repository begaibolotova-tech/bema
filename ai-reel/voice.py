"""Place the narration clips (out/voice/L1.mp3 … L8.mp3, from ElevenLabs) at their start times → out/voice.wav (48 kHz mono).
Reports any clip that runs into the next line, so the card times in film.js can be moved to the real voice."""
import json, os, subprocess
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
L = json.load(open(os.path.join(HERE, 'voice', 'lines.json')))['lines']
out = np.zeros(int(62 * SR))
for i, l in enumerate(L):
    src = next((os.path.join(HERE, 'out', 'voice', l['id'] + e) for e in ('.mp3', '.wav') if os.path.exists(os.path.join(HERE, 'out', 'voice', l['id'] + e))), None)
    if not src: raise SystemExit(f"missing clip {l['id']}")
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, np.float32).astype(float)
    nz = np.flatnonzero(np.abs(x) > 0.01); x = x[max(0, nz[0] - 480): nz[-1] + 2400] if len(nz) else x   # trim silence
    a = int(l['start'] * SR); out[a:a + len(x)] += x[: len(out) - a]
    end = l['start'] + len(x) / SR; nxt = L[i + 1]["start"] if i + 1 < len(L) else 61.0
    print(f"{l['id']}  {l['start']:5.1f} → {end:5.2f} s  ({len(x) / SR:.2f} s){'   ⚠ runs past ' + str(nxt) if end > nxt - 0.2 else ''}")
sf.write(os.path.join(HERE, 'out', 'voice.wav'), (out[: 61 * SR] / max(1e-9, np.abs(out).max()) * 0.9).astype(np.float32), SR)
print('out/voice.wav')
