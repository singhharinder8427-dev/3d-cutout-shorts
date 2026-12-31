"""Room for quietly spoken words: the music and the heartbeat step back under them for a moment. Reads out/sfx/score.wav and heart1.wav (sound_prep.py),
writes score_v.wav and heart1_v.wav. python3 dips.py, before cues.mjs"""
import os, wave, numpy as np
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out/sfx')
# file, where it starts in the film, [(from s, to s, dB)]: "हैं" of line 3 and "दिखती है" just before the turn
for name, t0, dips in [('score', 0, [(10.36, 10.66, -14), (29.12, 29.60, -13)]), ('heart1', 14.3, [(29.10, 29.62, -15)])]:
    w = wave.open(f'{S}/{name}.wav'); p = w.getparams(); x = np.frombuffer(w.readframes(p.nframes), '<i2').reshape(-1, p.nchannels).astype(float); w.close()
    t = t0 + np.arange(len(x)) / p.framerate; g = np.zeros(len(x))
    for a, b, d in dips: g += d * np.interp(t, [a - .14, a, b, b + .1], [0, 1, 1, 0])
    o = wave.open(f'{S}/{name}_v.wav', 'wb'); o.setparams(p); o.writeframes(np.round(x * 10 ** (g / 20)[:, None]).astype('<i2').tobytes()); o.close()
