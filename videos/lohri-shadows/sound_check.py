#!/usr/bin/env python3
"""The numbers of the sound, as a phone plays it (over 180 Hz): python3 sound_check.py [--asr]   bed under the voice second by second (HI-F5), hero sounds (hero.json), silence before the scares"""
import json, os, subprocess, sys, numpy as np
V = os.path.dirname(os.path.abspath(__file__))
def pcm(f, hp=True): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', *(['-af', 'highpass=f=180,highpass=f=180'] if hp else []), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
lv = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9) if len(x) else -99
s, v = pcm(f'{V}/out/audio/sfx.wav'), pcm(f'{V}/vo.wav'); w = json.load(open(f'{V}/words.json')); w = w if isinstance(w, list) else w['words']; ref = lv(np.concatenate([v[int(q['start'] * 16000):int(q['end'] * 16000)] for q in w])); n = len(s) // 16000
r = [lv(s[i * 8000:(i + 1) * 8000]) - ref for i in range(len(s) // 8000)]; print('bed against the voice, every half second (5 s a line):'); [print(f'{i / 2:5.1f}', ' '.join(f'{x:+4.0f}' for x in r[i:i + 10])) for i in range(0, len(r), 10)]
low = [i for i in range(len(r) - 6) if max(r[i:i + 7]) < -15]; print('more than 15 dB under for over 3 s:', [i / 2 for i in low] or 'nowhere')
for q in json.load(open(f'{V}/hero.json')): z = s[int(q['from'] * 16000):int(q['to'] * 16000)]; best = max(lv(z[i:i + 4800]) for i in range(0, max(1, len(z) - 4800), 800)) - ref; print(f"{'ok ' if best >= -10 and lv(z) - ref >= -17 else 'LOW'} {q['name']}: loudest {best:+.1f}, whole {lv(z) - ref:+.1f}")
