#!/usr/bin/env python3
"""Look at a finished video FILE the way the user does, before the user has to.

    python3 inspector/film_check.py videos/<slug> [film.mp4] [--draft] [--joins 3.2,8.5]

tools/qa.mjs measures the scene (camera, feet, framing). This measures the picture and sound that came out: format, black and frozen stretches, one-frame
pops, jumps, shaking, soft frames, the first four seconds, voice sync, loudness, and whether the hero sounds can be heard (hero.json).
Writes videos/<slug>/out/inspect/{report.md, report.json, sheets/*.jpg}. FAIL = must be fixed. LOOK = numbers cannot decide: open the named sheet.
Needs: numpy, opencv-python-headless (inspector/setup.sh), ffmpeg. About a minute for a one-minute film.

hero.json (Standing Order 28), written by the maker:  [{"name": "helicopter arrives", "from": 31.2, "to": 33.0}, ...]"""
import hashlib, json, math, os, re, subprocess, sys
import numpy as np, cv2

args = [a for a in sys.argv[1:] if not a.startswith('--')]
V = os.path.abspath(args[0]) if args else sys.exit(__doc__); OUT = os.path.join(V, 'out'); DRAFT = '--draft' in sys.argv
opt = lambda k: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None
if opt('--joins') in args: args.remove(opt('--joins'))
film = os.path.abspath(args[1]) if len(args) > 1 else sys.exit('name the film: python3 inspector/film_check.py videos/<slug> videos/<slug>/out/<film>.mp4')
name = os.path.splitext(os.path.basename(film))[0]; DST = os.path.join(OUT, 'inspect', name); SH = os.path.join(DST, 'sheets'); os.makedirs(SH, exist_ok=True)
for f in os.listdir(SH): os.remove(os.path.join(SH, f))
rows = []                                                                      # (id, PASS / FAIL / LOOK, text)
say = lambda i, ok, text: rows.append((i, ok if isinstance(ok, str) else ('PASS' if ok else 'FAIL'), text))
run = lambda *a: subprocess.run(a, capture_output=True, text=True)

# ---------------------------------------------------------------- limits. Where each comes from: inspector/RECORD.md
L = dict(size_mb=95, tail=2.2, frozen_s=0.5, shake=1.3, soft=0.45, open_px=1.2, sync_ms=45, lufs=(-16.0, -12.5), lufs_voice=(-21.5, -12.5), peak=-0.5, hero_peak=-10, hero_mean=-17, gap_s=0.45)

# ---------------------------------------------------------------- the file
p = json.loads(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt,duration', '-of', 'json', film).stdout)
vs = next(s for s in p['streams'] if s['codec_type'] == 'video'); au = next((s for s in p['streams'] if s['codec_type'] == 'audio'), None)
W, H, fps = vs['width'], vs['height'], eval(vs['r_frame_rate']); mb = int(p['format']['size']) / 1e6
say('F1', DRAFT or (W, H, round(fps), vs['codec_name'], vs['pix_fmt']) == (1080, 1920, 30, 'h264', 'yuv420p'), f"{W}x{H}, {fps:g} fps, {vs['codec_name']}, {vs['pix_fmt']}")
say('F2', mb <= L['size_mb'], f'{mb:.0f} MB (max {L["size_mb"]}; the user wants light files)')

# ---------------------------------------------------------------- the picture, frame by frame at 540 wide
w, h = 540, 960; bs = w * h * 3
pipe = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', film, '-vf', f'scale={w}:{h}:flags=area,fps={fps:g}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE, bufsize=bs * 4)
GX, GY = 45, 80; REP = []; FL = []; qprev = qpp = Tprev = None                          # the pop test looks at 6 px cells of a 270 px wide picture
luma = []; dif = []; mot = []; sharp = []; prev = None; thumbs = []; cells = []
band = slice(int(h * 0.66), int(h * 0.80))                                      # the captions change by themselves: never judge motion or pops there
mask = np.full((h, w), 255, np.uint8); mask[band] = 0
while True:
    b = pipe.stdout.read(bs)
    if len(b) < bs: break
    f = np.frombuffer(b, np.uint8).reshape(h, w, 3); g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY); thumbs.append(cv2.imencode('.jpg', cv2.resize(f, (270, 480), interpolation=cv2.INTER_AREA), [1, 82])[1])
    luma.append(float(g.mean())); q0 = cv2.GaussianBlur(cv2.resize(f, (270, 480), interpolation=cv2.INTER_AREA), (3, 3), 0); cells.append(cv2.resize(f, (24, 40), interpolation=cv2.INTER_AREA)); T = None
    lp = cv2.Laplacian(g, cv2.CV_32F); lp[band] = 0; sharp.append(float(np.percentile(np.abs(lp), 97)))
    if prev is not None:
        q = cv2.goodFeaturesToTrack(prev, 260, 0.008, 14, mask=mask); m = (0.0, 0.0, 0.0, 0)
        if q is not None and len(q) > 12:
            n, st, er = cv2.calcOpticalFlowPyrLK(prev, g, q, None, winSize=(21, 21), maxLevel=4); k = st.ravel() == 1; a, c = q[k][:, 0], n[k][:, 0]
            if len(a): m = (0.0, 0.0, float(np.median(np.hypot(*(c - a).T))), 0)
            if len(a) > 12:
                T, inl = cv2.estimateAffinePartial2D(a, c, ransacReprojThreshold=1.5)
                if T is not None and int(inl.sum()) < 0.3 * len(a): T = None
                if T is not None: x = T @ np.array([w / 2, h / 2, 1]); m = (x[0] - w / 2, x[1] - h / 2, float(np.median(np.hypot(*(c - a).T))), int(inl.sum()) / len(a))
        # what is left after the camera's own move is taken out: in one frame (r1), and over two frames (r2)
        T3 = np.vstack([T * [[1, 1, .5], [1, 1, .5]], [0, 0, 1]]) if T is not None else np.eye(3); cell = lambda a, M: cv2.resize(cv2.absdiff(cv2.warpAffine(a, M[:2], (270, 480), borderMode=cv2.BORDER_REPLICATE), q0).max(-1).astype(np.float32), (GX, GY), interpolation=cv2.INTER_AREA)
        REP.append(cell(qprev, T3)); FL.append(cell(qpp, T3 @ Tprev) if qpp is not None else REP[-1]); qpp, Tprev = qprev, T3
        mot.append(m); d = np.abs(g.astype(np.int16) - prev); d[band] = 0; dif.append(float(d.mean()))
    prev = g; qprev = q0
REP, FL = np.stack(REP), np.stack(FL)
n = len(luma); D = n / fps; mot = np.array(mot); dif = np.array(dif); luma = np.array(luma); sharp = np.array(sharp); C = np.stack(cells).astype(np.float32); at = lambda i: round(float(i) / fps, 2)
words = json.load(open(os.path.join(V, 'words.json'))) if os.path.exists(os.path.join(V, 'words.json')) else []; words = words['words'] if isinstance(words, dict) else words
def spans(flag, least):
    out, i = [], 0
    while i < len(flag):
        j = i
        while j < len(flag) and flag[j]: j += 1
        if j - i >= least: out.append((at(i), at(j)))
        i = j + 1
    return out
events = []                                                                    # (weight, frame, why) -> the "look here" sheets

horror = os.path.exists(os.path.join(V, 'genre.txt')) and 'horror' in open(os.path.join(V, 'genre.txt')).read(); hindi = os.path.exists(os.path.join(V, 'lang.txt'))
blk = spans(luma < 5, 2); say('P1', not blk or ('LOOK' if horror else False), f'black stretches: {blk or "none"}')
frz = spans(dif < 0.06, int(L['frozen_s'] * fps)); say('P2', not frz, f'frozen stretches of {L["frozen_s"]} s or more: {frz or "none"}')

# pops, after the camera's own move is taken out: a solid patch that is there for one frame, or that appears / vanishes from one frame to the next.
# Ranked against the frames around it. Two faults planted in an approved film came out on top (0.066 and 0.056; the film itself stays under 0.02 there).
REP[:, 52:65] = 0; FL[:, 52:65] = 0; m_ = len(REP); pad = np.pad(REP, ((5, 5), (0, 0), (0, 0)), mode='edge'); near = np.median(np.stack([pad[5 + k:5 + k + m_] for k in (-5, -4, -3, -2, 2, 3, 4, 5)]), 0); hot = (REP > 30) & (REP > 3 * near + 8)
def patch(z):
    z = cv2.morphologyEx(z.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); k, _, st, _ = cv2.connectedComponentsWithStats(z); return st[1:, 4].max() / (GX * GY) if k > 1 else 0.0
def stands_out(v): q = np.pad(v, 8, mode='edge'); return v - np.array([np.percentile(np.r_[q[i:i + 7], q[i + 10:i + 17]], 80) for i in range(len(v))])
def top(v, least, most):
    out = []
    for i in np.argsort(-v):
        if v[i] < least or len(out) >= most: break
        if all(abs(i - j) > 4 for j in out): out.append(int(i))
    return out
flash = stands_out(np.array([patch(hot[i] & hot[i + 1] & (FL[i + 1] < 0.4 * np.minimum(REP[i], REP[i + 1]))) if i < m_ - 1 else 0.0 for i in range(m_)])); popv = stands_out(np.array([patch(z) for z in hot]))
fi = top(flash, 0.02, 6); pi = [i for i in top(popv, 0.03, 12) if all(abs(i - j) > 3 for j in fi)]
for i in fi: events.append((50 + flash[i], i + 1, 'one frame only'))
for i in pi: events.append((popv[i], i + 1, 'appears / vanishes'))
say('P3', 'LOOK' if fi else True, f'something is there for one frame only: {sorted(at(i + 1) for i in fi) or "none"} (lightning and lamps do this too: look)')
say('P5', 'LOOK' if pi else True, f'something appears, vanishes or jumps in one frame: {sorted(at(i + 1) for i in pi) or "none"} (a fast pan or a bright flash does this too: look)')

# jumps: far more change than the frames on both sides
med = np.array([np.median(np.r_[dif[max(0, i - 8):max(0, i - 1)], dif[i + 2:i + 9]]) if len(dif) > 9 else dif[i] for i in range(len(dif))]); jump = [i + 1 for i in range(len(dif)) if dif[i] > 9 and dif[i] > 3.2 * med[i] + 2]
for i in jump: events.append((dif[i - 1] / 10, i, 'jump'))
say('P4', 'LOOK' if jump else True, f'sudden jumps (a hard cut, or something big appearing): {[at(i) for i in jump][:20] or "none"}')

# shaking: how far the picture is from its own smoothed path (px at 1080 wide), only where the camera was measured well
def smooth(x, s=4):
    k = np.exp(-0.5 * (np.arange(-3 * s, 3 * s + 1) / s) ** 2); k /= k.sum(); return np.convolve(np.pad(x, 3 * s, mode='edge'), k, 'valid')
px = 1080 / w; ok = (mot[:, 3] > 0.45) & (np.hypot(mot[:, 0], mot[:, 1]) < 45); dx, dy = (np.where(ok, mot[:, k], 0) * px for k in (0, 1)); res = np.hypot(dx - smooth(dx), dy - smooth(dy)); calm = ok & (np.hypot(smooth(dx), smooth(dy)) < 8)
shake = float(np.median(res[calm])) if calm.sum() > 20 else 0.0; k = int(fps); bad = [(at(i), round(float(np.median(res[i:i + k][calm[i:i + k]])), 1)) for i in range(0, len(res) - k, k // 2) if calm[i:i + k].sum() > k // 2]; bad = sorted([q for q in bad if q[1] > 2 * L['shake']], key=lambda q: -q[1])[:8]
say('P6', shake <= L['shake'], f'trembling while the camera is slow: {shake:.2f} px a frame (max {L["shake"]})'); say('P7', 'LOOK' if bad else True, f'seconds that tremble most: {bad or "none"} (an impact or a crowd is fine; a lens that trembles is not)')

# focus: frames much softer than the second around them
ref = np.array([np.median(sharp[max(0, i - 20):i + 21]) for i in range(n)]); fast = np.r_[0, np.hypot(mot[:, 0], mot[:, 1])] * px > 25; soft = spans((sharp < L['soft'] * ref) & ~fast, 2)
for a, b in soft: events.append((1.2, int((a + b) / 2 * fps), 'soft frame'))
say('P8', 'LOOK' if soft else True, f'suddenly soft: {soft or "none"}')

# the first four seconds must move (Standing Order 8)
o = [float(np.median(mot[int(s * fps):int((s + 1) * fps), 2])) * px for s in range(min(4, int(D)))]; say('P9', all(v >= L['open_px'] for v in o), 'movement in each of the first 4 s: ' + ', '.join(f'{v:.1f}' for v in o) + f' px a frame (min {L["open_px"]})')
loop = float(np.abs(C[-1] - C[0]).mean()); say('P10', 'LOOK' if loop > 22 else True, f'last frame against first frame: {loop:.0f} (0 = the same)')

# ---------------------------------------------------------------- the sound
def pcm(f, sr=16000, extra=()): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(sr), *extra, '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
def level(x): return 20 * math.log10(math.sqrt(float(np.mean(x ** 2))) + 1e-9) if len(x) else -99
effects = False
if not au: say('S1', bool(DRAFT), 'no sound in the file')
else:
    e = run('ffmpeg', '-hide_banner', '-i', film, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-').stderr; I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]); P = float(re.findall(r'Peak:\s+(-?[\d.]+)', e)[-1])
    x = pcm(film); vo = next((os.path.join(V, f) for f in ('vo.wav', 'vo.mp3', 'vo.m4a') if os.path.exists(os.path.join(V, f))), None); sf = os.path.join(OUT, 'audio', 'sfx.wav'); effects = os.path.exists(os.path.join(V, 'audio.json')) and not DRAFT
    lim = L['lufs'] if effects else L['lufs_voice']; say('S1', DRAFT or (lim[0] <= I <= lim[1] and P <= L['peak']), f'loudness {I:.1f} LUFS ({lim[0]} to {lim[1]}), peak {P:.1f} dB (max {L["peak"]})')
    if vo:
        y = pcm(vo); hop = 80; env = lambda z: np.sqrt(np.convolve(z ** 2, np.ones(hop) / hop, 'same')[::hop]); hp = lambda z: np.diff(z, prepend=0); a, b = env(hp(x)), env(hp(y)); m = min(len(a), len(b)); a, b = a[:m] - a[:m].mean(), b[:m] - b[:m].mean()
        F = np.fft.irfft(np.fft.rfft(a, 2 * m) * np.conj(np.fft.rfft(b, 2 * m))); k = np.r_[F[-60:], F[:61]]; lag = (int(np.argmax(k)) - 60) * hop / 16; say('S2', abs(lag) <= L['sync_ms'], f'voice in the film against the voice take: {lag:+.0f} ms (max {L["sync_ms"]})')
        if words:
            end = words[-1]['end']; say('S3', end <= D + 0.02 and D - end <= L['tail'], f'last word ends {end:.2f} s, film {D:.2f} s (tail {D - end:.2f}, max {L["tail"]})')
            sil = run('ffmpeg', '-hide_banner', '-i', vo, '-af', f'silencedetect=n=-38dB:d={L["gap_s"]}', '-f', 'null', '-').stderr; gaps = [(round(float(a), 1), round(float(b), 2)) for a, b in zip(re.findall(r'silence_start: (-?[\d.]+)', sil), re.findall(r'silence_duration: ([\d.]+)', sil)) if float(a) < end - 0.05]
            say('S4', 'LOOK' if gaps else True, f'silences in the voice over {L["gap_s"]} s: {gaps or "none"} (the user wants no pauses; one the story needs is listed in approved.md)')
        hf = os.path.join(V, 'hero.json')
        if effects:
            if not os.path.exists(hf): say('S5', False, 'hero.json is missing: name the loud things on screen and when they are loudest (Standing Order 28)')
            elif not os.path.exists(sf): say('S5', False, 'out/audio/sfx.wav is missing: mix with tools/audio/mix.py')
            else:
                hi = ('-af', 'highpass=f=180,highpass=f=180'); s, t = pcm(sf, extra=hi), pcm(vo, extra=hi); sp = np.concatenate([t[int(q0['start'] * 16000):int(q0['end'] * 16000)] for q0 in words]); ref = level(sp); out = []
                for q0 in json.load(open(hf)):
                    z = s[int(q0['from'] * 16000):int(min(q0['to'], q0['from'] + 5) * 16000)]; k = 4800; best = max((level(z[i:i + k]) for i in range(0, max(1, len(z) - k), 800)), default=-99); out.append((q0['name'], round(best - ref, 1), round(level(z) - ref, 1)))
                say('S5', bool(out) and all(a >= L['hero_peak'] and b >= L['hero_mean'] for _, a, b in out), 'hero sounds against the voice, as a phone plays them: ' + ', '.join(f'{n0} loudest {a:+.1f}, on the whole {b:+.1f} dB' for n0, a, b in out) + f' (at least {L["hero_peak"]} and {L["hero_mean"]}; the helicopter nobody heard had -14 and -22)')

# ---------------------------------------------------------------- sheets to look at
def sheet(fn, idx, cols, labels=None):
    if not idx: return
    im = []
    for j, i in enumerate(idx):
        i = int(min(n - 1, max(0, i))); t = cv2.imdecode(thumbs[i], 1).copy(); s = f'{i / fps:.2f}' + (f' {labels[j]}' if labels else ''); cv2.rectangle(t, (0, 0), (270, 20), (0, 0, 0), -1); cv2.putText(t, s[:40], (4, 15), 0, 0.45, (255, 255, 255), 1, cv2.LINE_AA); im.append(t)
    while len(im) % cols: im.append(np.zeros_like(im[0]))
    cv2.imwrite(os.path.join(SH, fn), np.vstack([np.hstack(im[r:r + cols]) for r in range(0, len(im), cols)]), [1, 84])
sheet('01_opening.jpg', [int(s * fps) for s in np.arange(0, 4.1, 0.5)], 5)
for k, a in enumerate(np.arange(0, D, 6)): sheet(f'02_motion_{int(a):03d}s.jpg', [int((a + j / 3) * fps) for j in range(18) if a + j / 3 < D], 6)
jo = [float(v) for v in opt('--joins').split(',')] if opt('--joins') else []
if not jo and os.path.exists(os.path.join(OUT, 'qa_raw.json')):
    try: q = json.load(open(os.path.join(OUT, 'qa_raw.json'))); q = q if isinstance(q, list) else q.get('beats', []); jo = sorted({round(b['from'], 3) for b in q if b.get('from', 0) > 0.1})
    except Exception: pass
for k in range(0, len(jo), 6): sheet(f'03_joins_{k // 6 + 1}.jpg', [i for t in jo[k:k + 6] for i in (round(t * fps) - 1, round(t * fps))], 4, [s for _ in jo[k:k + 6] for s in ('before', 'after')])
ev = []; [ev.append(q) for q in sorted(events, reverse=True) if all(abs(q[1] - r[1]) > 4 for r in ev)]; ev = sorted(ev[:12], key=lambda q: q[1])
for k in range(0, len(ev), 4): sheet(f'04_look_here_{k // 4 + 1}.jpg', [i for _, f, _ in ev[k:k + 4] for i in (f - 1, f, f + 1)], 3, [s for _, _, why in ev[k:k + 4] for s in ('', why, '')])
sheet('05_loop.jpg', [n - 15, n - 1, 0, 15], 4, ['', 'last', 'first', ''])

fails = [r for r in rows if r[1] == 'FAIL']; sha = hashlib.sha256(open(film, 'rb').read()).hexdigest()
json.dump({'film': os.path.relpath(film, V), 'sha256': sha, 'draft': DRAFT, 'effects': effects, 'fails': len(fails), 'rows': rows, 'look': [(at(f), why) for _, f, why in ev]}, open(os.path.join(DST, 'report.json'), 'w'), indent=1)
txt = f'# Film check: {name}{" (draft)" if DRAFT else ""}\n\n' + '\n'.join(f'- **{s}** {i}: {t}' for i, s, t in rows) + f'\n\nSheets: `{os.path.relpath(SH, V)}/`\n'; open(os.path.join(DST, 'report.md'), 'w').write(txt); print(txt); sys.exit(1 if fails else 0)
