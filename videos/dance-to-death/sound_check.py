"""The bed (everything but the voice) against the voice in every 5 seconds, and the hero sounds above 180 Hz:  python videos/dance-to-death/sound_check.py"""
import json, os, wave, numpy as np
from scipy.signal import butter, sosfilt
H = os.path.dirname(os.path.abspath(__file__))
def rd(p):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).mean(1) / 32768; return x, w.getframerate()
m, sr = rd(f'{H}/out/audio/mix.wav'); s, _ = rd(f'{H}/out/audio/sfx.wav'); v, vr = rd(f'{H}/vo.wav')
if vr != sr: v = np.interp(np.arange(int(len(v) * sr / vr)) / sr, np.arange(len(v)) / vr, v)
v = np.pad(v, (0, max(0, len(s) - len(v))))[:len(s)]; v = v / np.abs(v).max() * 0.85
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
h = int(sr * 0.05); n = len(v) // h; e = np.sqrt((v[:n * h].reshape(n, h) ** 2).mean(1)); on = np.repeat(e > np.percentile(e, 95) * 0.12, h); on = np.pad(on, (0, len(v) - len(on)))
for t in range(0, 74, 5):
    a, b = t * sr, min(len(v), (t + 5) * sr); o = on[a:b]
    if o.sum() > sr * 0.3: print(f'{t:3d}-{b / sr:4.1f} s  voice over bed {r(v[a:b][o]) - r(s[a:b][o]):5.1f} dB   bed in the pauses {r(s[a:b][~o]) if (~o).sum() > sr * 0.1 else 0:6.1f} dBFS')
hp = sosfilt(butter(4, 180, 'high', fs=sr, output='sos'), s)
for q in json.load(open(f'{H}/hero.json')): a, b = int(q['from'] * sr), int(q['to'] * sr); print(f"{q['name']}: above 180 Hz {r(hp[a:b]):.1f} dBFS, whole {r(s[a:b]):.1f}, just before {r(hp[max(0, a - sr // 5):a] if a else hp[-sr // 5:]):.1f}")
