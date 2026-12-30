"""Speech recognition lets a word start inside the pause before it: move such starts to the first sound (measured on vo.wav)."""
import json, wave, numpy as np
w = wave.open('vo.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
h = sr // 100; n = len(x) // h; db = 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-6); W = json.load(open('words.json')); i = 0
while i < n:
    if db[i] >= -40: i += 1; continue
    j = i
    while j < n and db[j] < -40: j += 1
    a, b = i / 100, j / 100; i = j
    if b - a < .12: continue
    for k, q in enumerate(W):
        if q['start'] >= b or q['end'] <= a: continue
        if q['end'] - b > a - q['start'] and q['end'] > b: q['start'] = round(b, 2); W[k - 1]['end'] = round(max(W[k - 1]['end'], min(a, b)), 2) if k and W[k - 1]['end'] < a else W[k - 1]['end']
        elif a > q['start'] and q['end'] < b: q['end'] = round(a, 2)
json.dump(W, open('words.json', 'w')); open('words.js', 'w').write('// Word timings of the voice (seconds). Made by tools/asr_words.py, starts moved to the sound by snapwords.py.\nconst WORDS = ' + json.dumps(W) + ';\nexport default WORDS;\n')
