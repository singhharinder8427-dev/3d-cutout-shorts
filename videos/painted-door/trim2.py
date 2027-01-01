#!/usr/bin/env python3
"""Second pass on vo.wav (after tighten_pauses and the two line cuts): every real pause longer than 0.3 s is shortened to 0.2 s.
`--snap` (run after asr_words): a word that follows a pause starts where its sound starts. Run once each."""
import json, os, sys, wave, numpy as np
V = os.path.dirname(os.path.abspath(__file__))
w = wave.open(V + '/vo.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32); w.close()
fr = int(.005 * sr); n = len(x) // fr; db = 20 * np.log10(np.sqrt(np.mean(x[:n * fr].reshape(n, fr) ** 2, axis=1)) / 32768 + 1e-9)
def runs(thr, least):
    q = db < thr; i = 0
    while i < n:
        if not q[i]: i += 1; continue
        j = i
        while j < n and q[j]: j += 1
        if (j - i) * .005 >= least: yield i * fr, j * fr
        i = j
if '--snap' in sys.argv:
    d = json.load(open(V + '/words.json')); ws = d['words'] if isinstance(d, dict) else d; moved = []
    for a, b in runs(-40, 0.08):
        a, b = a / sr, b / sr
        for k in range(1, len(ws)):
            s = ws[k]['start']
            if b + 0.06 < s < b + 0.5 and ws[k - 1]['end'] <= b + 0.08 and s - ws[k - 1]['start'] > 0.1:
                moved.append((ws[k]['w'], s, round(b, 2))); ws[k]['start'] = round(b, 2); ws[k - 1]['end'] = min(ws[k - 1]['end'], round(max(a, ws[k - 1]['start'] + .05), 2))
    json.dump(d, open(V + '/words.json', 'w')); js = open(V + '/words.js').read(); head = js.split('export default')[0]; open(V + '/words.js', 'w').write(head + 'export default ' + json.dumps(ws) + ';\n')
    print('snapped', moved)
else:
    cuts = [(a + int(.1 * sr), b - int(.1 * sr)) for a, b in runs(-40, 0.3) if a > .3 * sr and b < len(x) - .05 * sr]
    xf = int(.01 * sr); parts = []; t = 0
    for a, b in cuts: parts.append(x[t:a]); t = b
    parts.append(x[t:]); out = parts[0]
    for p in parts[1:]:
        r = np.linspace(0, 1, xf); out = np.concatenate([out[:-xf], out[-xf:] * (1 - r) + p[:xf] * r, p[xf:]])
    w = wave.open(V + '/vo.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(np.clip(out, -32768, 32767).astype('<i2').tobytes()); w.close()
    print(len(cuts), 'pauses shortened', round(len(x) / sr, 2), '->', round(len(out) / sr, 2), [(round(a / sr, 2), round((b - a) / sr, 2)) for a, b in cuts])
