#!/usr/bin/env python3
"""How loud are the hero sounds against the voice? Peak 0.4 s level above 180 Hz (what a phone plays) in out/audio/sfx.wav, against the voice's typical level in the same mix. Goal: 5 to 9 dB under it."""
import json, os, subprocess, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); SR = 24000
L = lambda p: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-af', 'highpass=f=180,highpass=f=180', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
s, v, m = L(V + '/out/audio/sfx.wav'), L(V + '/vo.wav'), L(V + '/out/audio/mix.wav'); h = SR // 10; n = min(len(s), len(v), len(m)); k = np.dot(m[:n] - s[:n], v[:n]) / np.dot(v[:n], v[:n]); v = v * k; r = lambda x: np.sqrt(np.convolve(x ** 2, np.ones(int(.4 * SR)) / (.4 * SR), 'same')[::h] + 1e-12); a, b = 20 * np.log10(r(s)), 20 * np.log10(r(v)); ref = np.percentile(b[b > b.max() - 30], 60); print(f'voice gain in the mix {20 * np.log10(abs(k)):+.1f} dB')
for q in json.load(open(V + '/hero.json')) + [{'name': n, 'from': x, 'to': y} for n, x, y in (('sled hits', 8.4, 8.9), ('spit', 10.5, 11.5), ('his laugh', 13.9, 14.7), ('mop caught', 26.4, 26.9), ('cloth whip', 46.2, 46.8), ('drip on snowball', 49.6, 50.0), ('ding 74', 56.5, 56.9), ('race start', 68.8, 69.6), ('blower, loop', 74.0, 74.4))]:
    z = a[int(q['from'] * 10):int(q['to'] * 10) + 1]; print(f"{q['name']:32s} loudest {z.max() - ref:+.1f} dB at {q['from'] + z.argmax() / 10:.1f} s, typical {np.median(z) - ref:+.1f}")
