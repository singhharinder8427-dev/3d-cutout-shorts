"""HI-F5: the horror bed against the voice in every 5 s, and the loud moments of hero.json. python3 bed_check.py"""
import json, wave, numpy as np, os
V = os.path.dirname(os.path.abspath(__file__))
def rd(p):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float64) / 32768; c = w.getnchannels(); sr = w.getframerate(); w.close(); return x.reshape(-1, c).mean(1), sr
mix, sr = rd(f'{V}/out/audio/mix.wav'); parts = [rd(f'{V}/out/audio/{n}.wav')[0] for n in ('sfx', 'music') if os.path.exists(f'{V}/out/audio/{n}.wav')]; n = min(map(len, [mix, *parts])); bed = sum(p[:n] for p in parts); vo = mix[:n] - bed
db = lambda x: 10 * np.log10((x ** 2).mean() + 1e-12); W = json.load(open(f'{V}/words.json'))
for a in range(0, int(n / sr), 5):
    b = min(a + 5, n / sr); m = np.zeros(n, bool)
    for w in W:
        if w['end'] > a and w['start'] < b: m[int(max(a, w['start']) * sr):int(min(b, w['end']) * sr)] = True
    print(f'{a:3d}-{b:4.1f} s  voice {db(vo[m]):6.1f}  bed {db(bed[m]):6.1f}  under by {db(vo[m]) - db(bed[m]):5.1f} dB')
for h in json.load(open(f'{V}/hero.json')): s = bed[int(h['from'] * sr):int(h['to'] * sr)]; F = np.abs(np.fft.rfft(s)) ** 2; f = np.fft.rfftfreq(len(s), 1 / sr); print(f"{h['name']:32s} {db(s):6.1f} dB, above 180 Hz {10 * np.log10(F[f > 180].sum() / F.sum()):5.1f} dB")
