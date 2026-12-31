"""HI-F5: is the horror bed heard all the way? The mix minus the voice, against the voice, in every 5 seconds.
   /home/user/venv/bin/python videos/footprints-in-snow/bed_check.py     (after tools/audio/mix.py)"""
import json, os, subprocess, numpy as np
V = os.path.dirname(os.path.abspath(__file__)); R = 16000
rd = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
v, m = rd(f'{V}/vo.wav'), rd(f'{V}/out/audio/mix.wav'); n = min(len(v), len(m)); v, m = v[:n], m[:n]; h = R // 20
f = lambda x: np.sqrt((x[:n // h * h].reshape(-1, h) ** 2).mean(1) + 1e-12); fv = f(v); talk = fv > np.percentile(fv, 95) * 0.12
g = np.array([v[i * R:(i + 5) * R] @ m[i * R:(i + 5) * R] / (v[i * R:(i + 5) * R] @ v[i * R:(i + 5) * R]) for i in range(n // R - 4)]); G = np.median(g); b = f(m - G * v); db = lambda x: 20 * np.log10(x)
bad = []
for i in range(0, n // R - 4):
    s = slice(i * 20, (i + 5) * 20); t = talk[s]; vo = db(np.sqrt((G * fv[s][t] ** 1) ** 2).mean()) if t.any() else -99; bed = db(np.median(b[s])); mean = db(np.sqrt((b[s] ** 2).mean())); q = db(np.percentile(b[s], 20)); gap = vo - bed
    print(f'{i:2d}-{i + 5:2d} s  bed {gap:5.1f} dB under the voice (middle), loud moments {vo - mean:5.1f}, quietest fifth {vo - q:5.1f}' + ('   <-- thin' if gap > 15 else '')); bad += [i] if gap > 15 else []
print('thin windows:', bad or 'none', '| voice gain', round(float(G), 3), 'steady within', round(float(np.std(g) / G) * 100, 1), '%')
