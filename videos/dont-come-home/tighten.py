#!/usr/bin/env python3
"""take_original.wav + tighten_cuts.json -> vo.wav (cuts under 0.1 s left alone: they clip consonants)."""
import json, os, wave, subprocess, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); w = wave.open(f'{V}/take_original.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32); w.close()
GAIN = 6
cuts = [c for c in json.load(open(f'{V}/tighten_cuts.json'))['cuts'] if c[1] - c[0] >= .1]; out, t0, xf = np.zeros(0, np.float32), 0.0, int(.01 * sr)
def add(seg):
    global out
    if len(out) > xf: r = np.linspace(0, 1, xf, dtype=np.float32); out[-xf:] = out[-xf:] * (1 - r) + seg[:xf] * r; seg = seg[xf:]
    out = np.concatenate([out, seg])
for a, b in cuts: add(x[int(t0 * sr):int(a * sr)].copy()); t0 = b
add(x[int(t0 * sr):].copy()); p = f'{V}/vo_raw.wav'; w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(np.clip(out, -32768, 32767).astype('<i2').tobytes()); w.close()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-af', f'volume={GAIN}dB,aresample=192000,alimiter=limit=0.86:attack=2:release=60:level=disabled', '-ar', '48000', f'{V}/vo.wav'], check=True); os.remove(p); print(len(cuts), 'cuts', len(out) / sr, 's')
