#!/usr/bin/env python3
"""Audio pipeline: cues + tension curve -> sfx + music -> ducked under the voice -> loudness-matched mix, checked with numbers.

    python3 tools/audio/mix.py videos/<slug>                       build out/audio/{sfx,music,mix}.wav and the report
    python3 tools/audio/mix.py videos/<slug> --mux video.mp4 out.mp4   also lay the mix over a rendered video (video stream copied, no re-render)
    python3 tools/audio/mix.py videos/<slug> --check               only measure an existing out/audio/mix.wav
    options: --no-music  --no-sfx  --music-db -23  --target-lufs -14

Inputs (all optional except the voice):
  videos/<slug>/vo.wav|mp3|m4a      the voice (kept clear: music and effects duck under it)
  videos/<slug>/words.json          word times; a cue may say {"word": 7, "dt": -0.05} so a re-timed voice re-times its sound
  videos/<slug>/audio.json          hand-written cues and tension: {"music": {...}, "tension": [[t, 0..1]], "sfx": [{"t"|"word", "kind", "gain_db", ...}]}
  videos/<slug>/out/audio_cues.json cues the scene declared with kit/audio.js `sound()` (extracted by: node tools/render-sw.mjs videos/<slug> --audio-cues)
Stereo since 22 Dec 2026: the voice sits in the middle, wide sounds and the score's room fill the sides (they cancel on a mono phone speaker).
Cue fields: pan (-1 left .. 1 right), kind (see sfxlib.SFX), t (chapter s) or word+dt, gain_db (default per kind), dur/pitch/n/gap (per-sound options), duck (true: dip under speech).
"""
import json, os, re, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfxlib import SR, SFX, WIDE
import music as MUSIC

KIT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FF = os.environ.get('FFMPEG') or (os.path.join(KIT, 'node_modules', 'ffmpeg-static', 'ffmpeg') if os.path.exists(os.path.join(KIT, 'node_modules', 'ffmpeg-static', 'ffmpeg')) else 'ffmpeg')
args = sys.argv[1:]
flag = lambda k: f'--{k}' in args
opt = lambda k, d=None: (args[args.index(f'--{k}') + 1] if f'--{k}' in args and args.index(f'--{k}') + 1 < len(args) else d)
V = os.path.abspath(next((a for a in args if not a.startswith('--') and os.path.isdir(a)), '.'))
OUT = os.path.join(V, 'out', 'audio'); os.makedirs(OUT, exist_ok=True)

# per-kind default level in dB relative to the voice's loudness reference (peak 0 dB = the voice's own level)
DB = {'handclap': -8, 'caw': -11, 'wingbeat': -14, 'munch': -12, 'rooster': -22, 'knock': -12, 'elesteps': -10, 'bees': -16, 'trumpet': -8, 'elerumble': -14, 'earclap': -14, 'steelgroan': -13, 'crickets': -28, 'moo': -10, 'heartbeat': -10, 'squeeze': -13, 'twang': -12, 'squirt': -14, 'pail': -15, 'mower': -12, 'clang': -7, 'chew': -18, 'cowbell': -17, 'propplane': -12, 'bray': -14, 'bigyawn': -14, 'fishflap': -18, 'fishrain': -14, 'slidewhistle': -24, 'heli': -17, 'rain': -24, 'thunder': -9, 'dogshake': -12, 'beep': -19, 'glug': -14, 'plastic': -19, 'seal': -15, 'hum': -27, 'tube': -23, 'fan': -27, 'breath': -19, 'dog': -27, 'splash': -9, 'water_rush': -16, 'drip': -18, 'squelch': -14, 'whoosh': -12, 'thud': -10, 'impact': -8, 'boom': -8, 'clank': -12, 'wood_scrape': -15, 'creak': -15, 'winch': -14,
      'gulp': -14, 'hooves': -12, 'snort': -14, 'whinny': -12, 'footsteps': -16, 'crowd': -22, 'drum_hit': -10, 'drum_roll': -12, 'horn': -14, 'bugle': -13, 'bell': -15, 'chime': -16,
      'tick': -20, 'riser': -16, 'downer': -14, 'sting_dark': -10, 'sting_win': -12, 'wind': -24,
      'jet': -22, 'lava': -22, 'fire': -20, 'ignite': -12, 'sizzle': -20, 'engine': -13, 'rock_crack': -9, 'rocks': -17, 'timber': -12, 'grind': -16, 'wave': -11, 'sea': -27, 'gulls': -21,
      'squeak': -19, 'pop': -15, 'flop': -11, 'clicks': -17, 'counter': -18,
      'yell': -20, 'scream': -18, 'gasp': -18, 'sob': -20, 'laugh': -20, 'cheer': -19, 'cough': -17, 'turbine': -20, 'backfire': -11, 'slam': -8, 'ratchet': -17, 'tracks': -19, 'hairdryer': -25, 'paper': -18, 'rip': -15, 'boing': -12,
      'snuffs': -14, 'spit': -10,
      'glass': -18, 'crash': -10, 'screech': -19, 'car': -20, 'honk': -20, 'sweep_broom': -22, 'hubcap_roll': -21, 'phone': -22, 'siren': -22, 'dialtone': -24, 'sprinkler': -20,
      'truckhorn': -11, 'rumble': -23, 'ice_groan': -13, 'ice_ping': -17, 'tinkle': -14, 'wobble': -15, 'shout': -17, 'howl': -16, 'weep': -18, 'chuckle': -17, 'slurp': -14, 'birds': -26, 'snow_steps': -21, 'rustle': -24, 'church_bell': -20, 'whisper': -22, 'clock': -28, 'stone_doors': -18, 'key_drop': -14, 'earth': -17}

def decode(path):
    r = subprocess.run([FF, '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64)
def load_json(p, d):
    return json.load(open(p)) if os.path.exists(p) else d
def voice_path():
    return next((os.path.join(V, f) for f in ('vo.wav', 'vo.mp3', 'vo.m4a') if os.path.exists(os.path.join(V, f))), None)
def write_wav(path, x):
    import wave
    with wave.open(path, 'wb') as w:
        x = np.atleast_2d(x); w.setnchannels(len(x)); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x.T, -1, 1) * 32767).astype(np.int16).tobytes())
def smooth_env(x, attack=0.04, release=0.35, win=0.05):
    """Voice activity envelope 0..1: RMS in 50 ms hops, then attack/release smoothing, upsampled to samples."""
    h = int(SR * win); n = len(x) // h; r = np.sqrt(np.mean(x[: n * h].reshape(n, h) ** 2, axis=1) + 1e-12)
    thr = max(np.percentile(r, 95) * 0.12, 1e-4); a = (r > thr).astype(float); out = np.zeros(n); s = 0.0
    for i in range(n):
        k = attack / win if a[i] > s else release / win; s += (a[i] - s) / max(1.0, k); out[i] = s
    return np.interp(np.arange(len(x)) / h, np.arange(n) + 0.5, out)

voice_f = voice_path()
if not voice_f: sys.exit('no vo.wav / vo.mp3 / vo.m4a in ' + V)
voice = decode(voice_f); WORDS = load_json(os.path.join(V, 'words.json'), []); WORDS = WORDS['words'] if isinstance(WORDS, dict) else WORDS
cfg = load_json(os.path.join(V, 'audio.json'), {}); scene = load_json(os.path.join(V, 'out', 'audio_cues.json'), {'sfx': [], 'tension': []})
DUR = max(len(voice) / SR, WORDS[-1]['end'] if WORDS else 0) + float(cfg.get('tail', 0.5)); N = int(SR * DUR)

def cue_time(c):
    if 't' in c: return float(c['t'])
    if 'word' in c: return WORDS[int(c['word'])]['start'] + float(c.get('dt', 0))
    raise ValueError(f'cue needs t or word: {c}')
cues = [dict(c) for c in (scene.get('sfx', []) + cfg.get('sfx', []))]
def recording(c):
    """A cue with "file": a recorded sound (path from the video folder). from / dur cut it, fade_in / fade_out shape it, loop + xfade make a bed
    that joins its own start. Returns (mid, side) at peak 1 before the cue's gain."""
    src = os.path.join(V, c['file']); r = subprocess.run([FF, '-v', 'error', '-i', src, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64).reshape(-1, 2).T
    a = int(float(c.get('from', 0)) * SR); d = float(c.get('dur', (x.shape[1] - a) / SR)); X = int(float(c.get('xfade', 1.5)) * SR) if c.get('loop') else 0
    seg = x[:, a: a + int(d * SR) + X]
    while seg.shape[1] < int(d * SR) + X: seg = np.concatenate([seg, x], axis=1)[:, : int(d * SR) + X]
    seg = seg.copy()
    if X: w = np.linspace(0, 1, X); seg[:, :X] = seg[:, :X] * np.sin(w * np.pi / 2) + seg[:, -X:] * np.cos(w * np.pi / 2); seg = seg[:, :-X]
    n = seg.shape[1]; fi = max(1, int(float(c.get('fade_in', 0.004 if not c.get('loop') else 0)) * SR)); fo = max(1, int(float(c.get('fade_out', 0.03 if not c.get('loop') else 0)) * SR))
    if not c.get('loop'): seg[:, : min(n, fi)] *= np.linspace(0, 1, min(n, fi)); seg[:, -min(n, fo):] *= np.linspace(1, 0, min(n, fo))
    seg /= np.max(np.abs(seg)) + 1e-9
    return (seg[0] + seg[1]) / 2, (seg[0] - seg[1]) / 2
if flag('check'):
    mix = decode(os.path.join(OUT, 'mix.wav'))
else:
    sfx = np.zeros(N + SR); sfx_side = np.zeros(N + SR); unknown = []
    vo_env = smooth_env(np.pad(voice, (0, max(0, N - len(voice))))[:N])
    for c in sorted(cues, key=cue_time):
        k = c.get('kind')
        if 'file' in c: sig, side = recording(c); side = side - float(c.get('pan', 0)) * 0.7 * sig
        elif k not in SFX: unknown.append(k); continue
        else: sig = SFX[k](c); side = 0.6 * SFX[k](c) if k in WIDE else sig * 0; side = side[: len(sig)] - float(c.get('pan', 0)) * 0.7 * sig
        g = 10 ** (float(c.get('gain_db', DB.get(k, -14))) / 20); t0 = cue_time(c); i = int(max(0, t0) * SR)
        if c.get('duck'): amt = 0.5 if c['duck'] is True else float(c['duck']); dk = 1 - amt * np.pad(vo_env, (0, len(sig)))[i: i + len(sig)]; sig = sig * dk; side = side * dk
        j = min(len(sfx), i + len(sig)); sfx[i:j] += sig[: j - i] * g; sfx_side[i:j] += side[: j - i] * g
    sfx, sfx_side = sfx[:N], sfx_side[:N]
    # music: tension curve = scene's + hand-written (hand-written wins when both give points); ducked under speech
    tension = cfg.get('tension') or scene.get('tension') or []
    mc = cfg.get('music', {}); fn = MUSIC.render_horror if mc.get('style') == 'horror' else MUSIC.render_score if mc.get('style') == 'score' else MUSIC.render_tender if mc.get('style') == 'tender' else (lambda *a: (MUSIC.render(*a), None))
    mus, mus_side = (np.zeros(N), None) if flag('no-music') or not tension and not mc else fn(tension or [[0, 0.3], [DUR, 0.3]], DUR, mc)
    fit = lambda x: np.pad(x, (0, max(0, N - len(x))))[:N]; mus = fit(mus); mus_side = fit(mus_side) if mus_side is not None else mus * 0
    mdb = float(opt('music-db', cfg.get('music', {}).get('gain_db', -23)))
    duck = 1 - 0.55 * vo_env
    if mc.get('seam'): w_ = int(0.25 * SR); duck[-w_:] += (duck[0] - duck[-w_:]) * np.linspace(0, 1, w_)      # a looping film: the dip at the end meets the dip at the start
    mus = mus * 10 ** (mdb / 20) * duck; mus_side = mus_side * 10 ** (mdb / 20) * duck
    if flag('no-sfx'): sfx = sfx * 0; sfx_side = sfx_side * 0
    vo = np.pad(voice, (0, max(0, N - len(voice))))[:N]
    peak = np.max(np.abs(vo)) + 1e-9; vo = vo / peak * 0.85                       # the voice leads: normalised to -1.4 dBFS before the master
    sfx_s, mus_s = sfx * 0.85, mus * 0.85
    sd = (sfx_side + mus_side) * 0.85; raw = np.stack([np.tanh((vo + sfx_s + mus_s + q * sd) * 0.95) / np.tanh(0.95) for q in (1, -1)])
    write_wav(os.path.join(OUT, 'sfx.wav'), sfx_s); write_wav(os.path.join(OUT, 'music.wav'), mus_s); write_wav(os.path.join(OUT, 'raw.wav'), raw)
    tgt = opt('target-lufs', cfg.get('lufs', '-14'))
    # one fixed gain to the target, then a limiter that only touches stray peaks (loudnorm's riding gain pumped the bed up in every pause)
    rr = subprocess.run([FF, '-hide_banner', '-i', os.path.join(OUT, 'raw.wav'), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; gain = float(tgt) - float(re.findall(r'I:\s+(-?[\d.]+) LUFS', rr)[-1])
    subprocess.run([FF, '-v', 'error', '-y', '-i', os.path.join(OUT, 'raw.wav'), '-af', f'volume={gain:.2f}dB,alimiter=limit={float(cfg.get('limit', 0.84))}:attack=3:release=60:level=false:latency=1', '-ar', str(SR), '-ac', '2', os.path.join(OUT, 'mix.wav')], check=True)
    print(f'gain to target: {gain:+.1f} dB')
    mix = decode(os.path.join(OUT, 'mix.wav'))
    if unknown: print('UNKNOWN SOUNDS (skipped):', sorted(set(map(str, unknown))), '; known:', ', '.join(sorted(SFX)))

# ---------------------------------------------------------------- the numbers
def lufs(path):
    r = subprocess.run([FF, '-hide_banner', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    i = re.findall(r'I:\s+(-?[\d.]+) LUFS', r); p = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)
    return (float(i[-1]) if i else None, float(p[-1]) if p else None)
I, TP = lufs(os.path.join(OUT, 'mix.wav'))
n = min(len(mix), len(voice)); vo_env_c = smooth_env(np.pad(voice, (0, max(0, len(mix) - len(voice))))[: len(mix)])
vo_loud = np.pad(voice, (0, max(0, len(mix) - len(voice))))[: len(mix)]
voiced = vo_env_c > 0.6
# how loud is the bed (everything but the voice) against the voice while someone speaks: scale the voice to its place in the mix by least squares
k = float(np.dot(mix[voiced], vo_loud[voiced]) / (np.dot(vo_loud[voiced], vo_loud[voiced]) + 1e-12)) if voiced.any() else 1.0
bed = mix - k * vo_loud; snr = 20 * np.log10(np.sqrt(np.mean((k * vo_loud[voiced]) ** 2) + 1e-12) / np.sqrt(np.mean(bed[voiced] ** 2) + 1e-12)) if voiced.any() else 99
clip = float(np.mean(np.abs(np.frombuffer(subprocess.run([FF, '-v', 'error', '-i', os.path.join(OUT, 'mix.wav'), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, dtype=np.float32)) > 0.99))      # counted on the two real channels
times = [cue_time(c) for c in cues]; bad_t = [t for t in times if t < 0 or t > DUR]
dens = (len(times) / DUR) * 60 if DUR else 0
rows = [('loudness', I, f'{I} LUFS', I is not None and abs(I - float(cfg.get('lufs', -14))) <= 1.5, 'target ±1.5'),
        ('true peak', TP, f'{TP} dBFS', TP is not None and TP <= -0.9, '≤ -0.9'),
        ('voice over bed while speaking', snr, f'{snr:.1f} dB', snr >= float(cfg.get('voice_margin', 13.0)), f"≥ {cfg.get('voice_margin', 13)} dB"),
        ('clipped samples', clip, f'{clip * 100:.3f}%', clip < 0.0005, '< 0.05%'),
        ('cue times inside the film', len(bad_t), f'{len(bad_t)} outside', not bad_t, '0'),
        ('cue density', dens, f'{dens:.0f} per minute ({len(times)} cues)', dens <= float(cfg.get('max_density', 70)), f"≤ {cfg.get('max_density', 70)}/min"),
        ('mix length vs voice', abs(len(mix) / SR - DUR), f'{len(mix) / SR:.2f} s vs {DUR:.2f} s', abs(len(mix) / SR - DUR) < 0.6, '< 0.6 s')]
lines = ['# Audio report (numbers)', '']; fails = 0
for name, v, shown, ok, lim in rows:
    lines.append(f'{"PASS" if ok else "FAIL"}  {name}: {shown}  (limit {lim})'); fails += 0 if ok else 1
open(os.path.join(OUT, 'audio_report.md'), 'w').write('\n'.join(lines) + '\n'); print('\n'.join(lines))
if flag('mux') or opt('mux'):
    src = opt('mux'); dst = args[args.index('--mux') + 2]
    subprocess.run([FF, '-v', 'error', '-y', '-i', src, '-i', os.path.join(OUT, 'mix.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', dst], check=True)
    print('muxed ->', dst)
sys.exit(1 if fails else 0)
