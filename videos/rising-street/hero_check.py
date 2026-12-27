#!/usr/bin/env python3
"""How loud are the hero sounds (hero.json) against the voice? Loudest 0.4 s above 180 Hz (what a phone plays) in out/audio/sfx.wav, against the voice's typical level in the same mix."""
import json, os, subprocess, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); SR = 24000
L = lambda p: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-af', 'highpass=f=180,highpass=f=180', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
s, v = L(V + '/out/audio/sfx.wav'), L(V + '/vo.wav'); v = v / np.abs(v).max() * 0.7225; h = SR // 10; r = lambda x: np.sqrt(np.convolve(x ** 2, np.ones(int(.4 * SR)) / (.4 * SR), 'same')[::h] + 1e-12); a, b = 20 * np.log10(r(s)), 20 * np.log10(r(v)); ref = np.percentile(b[b > -45], 60)
for e in json.load(open(V + '/hero.json')): q = a[int(e['from'] * 10):int(e['to'] * 10) + 1]; print(f"{e['name']:28s} loudest {q.max() - ref:+.1f} dB against the voice at {e['from'] + q.argmax() / 10:.1f} s")
