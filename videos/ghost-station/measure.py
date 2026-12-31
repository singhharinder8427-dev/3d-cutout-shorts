#!/usr/bin/env python3
"""Numbers the audio report does not give: the bed against the voice in every 2.5 s (HI-F5), and the hero sounds as a phone plays them (above 200 Hz). python3 measure.py"""
import json, os, subprocess, numpy as np
from scipy.signal import butter, sosfiltfilt
V = os.path.dirname(os.path.abspath(__file__)); SR = 24000
rd = lambda p: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
mix, sfx, vo = rd(f'{V}/out/audio/mix.wav'), rd(f'{V}/out/audio/sfx.wav'), rd(f'{V}/vo.wav'); hp = lambda x: sosfiltfilt(butter(4, 200, 'hp', fs=SR, output='sos'), x)
n = min(len(mix), len(sfx)); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]; mix, sfx = mix[:n], sfx[:n]
# mix = g * (voice * a + sfx): find both gains
A = np.stack([vo, sfx], 1); k = np.linalg.lstsq(A[::7], mix[::7], rcond=None)[0]; v, b = vo * k[0], sfx * k[1]; db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
W = json.load(open(f'{V}/words.json')); talk = np.zeros(n, bool)
for w in W: talk[int(w['start'] * SR):int(w['end'] * SR)] = True
hb = hp(b); vref = db(v[talk]); print('voice', round(vref, 1), 'dB; bed against the voice, 2.5 s windows (all, above 200 Hz):')
for t in np.arange(0, n / SR - 1, 2.5): a, e = int(t * SR), int(min(n, (t + 2.5) * SR)); print(f'{t:5.1f}  {db(b[a:e]) - vref:6.1f} {db(hb[a:e]) - vref:6.1f}' + ('   LOW' if db(hb[a:e]) - vref < -15 else ''))
for h in json.load(open(f'{V}/hero.json')): a, e = int(h['from'] * SR), int(h['to'] * SR); print(f"{h['name']:34} {db(b[a:e]) - vref:6.1f} {db(hb[a:e]) - vref:6.1f}")
