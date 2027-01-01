#!/usr/bin/env python3
"""The workbench of a long film. Run from the repository's root:  python3 channels/hindi/long/long.py <slug> <what> ...
  qa 5 [1,2,3]                every shot posed, nothing drawn: cut or hidden heads, under the floor, things through a hand -> chN/out/qa.json
  stills 5 "1.2,5.0" [full]   stills side by side -> film/out/sheet.png (half size unless "full")
  render "5 6 7"              whole chapters, one after the other -> chN/out/full.mp4
  patch 5 "77.0 80.0 a; 93.6 95.0 b"   pieces drawn again, side by side -> chN/out/a.mp4; then: python3 videos/<slug>/house/splice.py ch5 "a:77.0 b:93.6"
  motion 5                    every frame of full.mp4: jumps that are not cuts, black from/to, frozen pictures
  mouth 5                     how loud each line of FILES is -> chN/mouth.js
  hear 5                      speech recognition of the finished chapter against the script (pip install faster-whisper)
  small                       the joined film under the app's limit (about 380 MB), then every frame compared with the big one
stills, render and patch draw pictures: only after the user's yes (Standing Order 1)."""
import glob, importlib.util, json, os, re, subprocess, sys, wave
from concurrent.futures import ThreadPoolExecutor as Pool
K = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); slug, what, *A = sys.argv[1:]; F = f'{K}/videos/{slug}'; assert os.path.isdir(F), F; X = f'{F}/film/out'; os.makedirs(X, exist_ok=True)
def chrome(): c = sorted(glob.glob('/opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell')); return {**os.environ, **({'CHROME': c[-1]} if c and 'CHROME' not in os.environ else {})}
def draw(c, *a, tail=1): r = subprocess.run(['node', 'tools/render-sw.mjs', f'videos/{slug}/ch{c}', *map(str, a)], cwd=K, env=chrome(), capture_output=True, text=True); o = (r.stdout + r.stderr).strip().split('\n'); [print(l[:300], flush=True) for l in [l for l in o if 'ERROR' in l][:4] + o[-tail:]]
def plan(c): s = importlib.util.spec_from_file_location('p', f'{F}/ch{c}/plan.py'); p = importlib.util.module_from_spec(s); s.loader.exec_module(p); return p
def frames(f, w, h, *more):
    import numpy as np; return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-map', '0:v', '-fps_mode', 'passthrough', '-vf', f'scale={w}:{h}', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True).stdout, np.uint8).reshape(-1, h, w)
if what == 'qa':
    c = A[0]; n = len(plan(c).CUT) - 1; L = A[1].split(',') if len(A) > 1 else [str(i) for i in range(1, n + 1)]; G = [L[i::3] for i in range(3) if L[i::3]]; here = os.path.dirname(os.path.abspath(__file__)); O = f'{F}/ch{c}/out'; os.makedirs(O, exist_ok=True)
    def one(g): o = f'{O}/qa_{g[0]}.json'; r = subprocess.run(['node', f'{here}/qa.cjs', f'videos/{slug}/ch{c}', ','.join(g), o], capture_output=True, text=True); print((r.stdout + r.stderr).strip()[:6000]); return json.load(open(o)) if os.path.exists(o) else []
    with Pool(3) as e: R = [q for r in e.map(one, G) for q in (r or [])]
    [os.remove(f) for f in glob.glob(f'{O}/qa_[0-9]*.json')]; p = f'{O}/qa.json'; D = {q['shot']: q for q in (json.load(open(p)) if os.path.exists(p) else [])}; D.update({q['shot']: q for q in R}); json.dump([D[k] for k in sorted(D)], open(p, 'w')); print('shots checked', len(R), 'of', len(L)); print('to look at:', [(q['shot'], 'cut' if q['cut'] else '', 'hidden' if q['hidden'] else '', 'under the floor' if q['low'] else '', [h for h in q.get('holds') or [] if h.get('inside')] or '') for q in R if q['cut'] or q['hidden'] or q['low'] or any(h.get('inside') for h in q.get('holds') or [])] or 'nothing')
elif what == 'stills':
    from PIL import Image, ImageDraw
    c, t = A[0], [float(x) for x in A[1].split(',')]; draw(c, '--stills', A[1], *([] if 'full' in A else ['--half']), '--workers', 4); S = {float(re.search(r'(\d+\.\d+)', os.path.basename(f))[1]): f for f in sorted(glob.glob(f'{F}/ch{c}/out/stills/*.png'), key=os.path.getmtime)}; n = 3 if len(t) > 4 else 2; W = 800; im = Image.new('RGB', (n * W, -(-len(t) // n) * 450)); d = ImageDraw.Draw(im)
    for i, q in enumerate(t):
        if q in S: im.paste(Image.open(S[q]).convert('RGB').resize((W, 450)), (i % n * W, i // n * 450)); d.text((i % n * W + 5, i // n * 450 + 4), str(q), fill='yellow')
    im.save(f'{X}/sheet.png'); print(f'{X}/sheet.png')
elif what == 'render': [draw(c, '--video', '--blur', 'off', '--crf', 17, '--workers', 4, '--out', f'videos/{slug}/ch{c}/out/full.mp4') for c in A[0].split()]
elif what == 'patch':
    c = A[0]; P = [q.split() for q in A[1].split(';')]
    with Pool(len(P)) as e: list(e.map(lambda q: draw(c, '--video', '--blur', 'off', '--crf', 17, '--workers', max(1, 4 // len(P)), '--port', 8971 + P.index(q), '--from', q[0], '--to', q[1], '--out', f'videos/{slug}/ch{c}/out/{q[2]}.mp4'), P))
elif what == 'motion':
    import numpy as np
    c = A[0]; x = frames(f'{F}/ch{c}/out/full.mp4', 160, 90).astype(float); d = np.abs(np.diff(x, axis=0)).mean((1, 2)); cf = {round(k * 30) + j for k in plan(c).CUT for j in (0, 1, -1)}; med = [np.median(d[max(0, i - 5):i + 6]) for i in range(len(d))]; b = [i for i in range(len(x)) if x[i].max() < 12]; run, o = 0, []
    for i, q in enumerate(d < .003):
        run = run + 1 if q else 0
        if run == 20: o.append(round(i / 30, 1))
    print('frames', len(x), 'should be', round(plan(c).CUT[-1] * 30)); print('jumps that are not cuts:', [(round((i + 1) / 30, 2), round(float(d[i]), 1)) for i in range(len(d)) if d[i] > 1.8 and d[i] > 3 * med[i] + .8 and i + 1 not in cf]); print('black from', [round(i / 30, 2) for i in b if i - 1 not in b], 'to', [round(i / 30, 2) for i in b if i + 1 not in b], '| frozen', o)
elif what == 'mouth':
    import numpy as np
    c = A[0]; p = plan(c); o = []
    for k, f in p.FILES.items():
        w = wave.open(f'{F}/ch{c}/{f}'); r = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, w.getnchannels()).mean(1) / 32768; a, b = p.TAKE[k]; x = x[int(a * r):int(b * r)]; n = r // 30; e = np.convolve([np.sqrt((x[i * n:(i + 1) * n] ** 2).mean()) for i in range(len(x) // n)], [.25, .5, .25], 'same'); o.append(f'export const {k.upper()} = {[round(float(v / e.max()), 2) for v in e]};')
    open(f'{F}/ch{c}/mouth.js', 'w').write('// how loud each recorded line is, 30 times a second\n' + '\n'.join(o) + '\n'); print(len(o), 'lines')
elif what == 'hear':
    import difflib, numpy as np; from faster_whisper import WhisperModel
    c = A[0]; p = plan(c); m = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=4); v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{F}/ch{c}/out/{slug}-chapter-{c}.mp4', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    def ask(a, b): g, _ = m.transcribe(v[int(a * 16000):int(b * 16000)], language='hi', word_timestamps=True, beam_size=5, condition_on_previous_text=False); return [(w.start + a, w.end + a, w.word) for s in g for w in s.words]
    N = lambda s: re.sub(r'[^\u0900-\u0963a-z]', '', s).replace('़', '').replace('ँ', 'ं'); W = ask(0, len(v) / 16000)
    def like(k, W): a = p.SAY[k]; b = a + p.TAKE[k][1] - p.TAKE[k][0]; h = ' '.join(w for x, y, w in W if y > a - .3 and x < b + .3); q = N(p.TEXT[k]); return sum(z.size for z in difflib.SequenceMatcher(None, q, N(h), autojunk=False).get_matching_blocks()) / max(1, len(q)), h
    bad = [k for k in p.TEXT if like(k, W)[0] < .72]; out = []      # it often skips a stretch after a silence: ask again for that line alone
    for k in bad:
        a = p.SAY[k]; b = a + p.TAKE[k][1] - p.TAKE[k][0]; r = max([like(k, ask(max(0, a - z), b + z)) for z in (.1, 1.5)]); out += [(k, round(r[0], 2), p.TEXT[k], 'heard:', r[1])] if r[0] < .72 else []
    print(len(p.TEXT), 'lines; not understood:', *(out or ['none']), sep='\n  ')
elif what == 'small':
    import numpy as np
    big, o = f'{X}/{slug}.mp4', f'{X}/{slug}-send.mp4'; crf = A[0] if A else '22'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', big, '-map', '0:v', '-map', '0:a', '-vf', 'setpts=N/30/TB', '-r', '30', '-c:v', 'libx264', '-preset', 'medium', '-crf', crf, '-maxrate', '14M', '-bufsize', '28M', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', o], check=True)
    with Pool(2) as e: a, b = [q.astype(np.int16) for q in e.map(lambda f: frames(f, 64, 36), (big, o))]
    n = min(len(a), len(b)); d = np.abs(a[:n] - b[:n]).mean((1, 2)); print(f'{os.path.getsize(o) / 2 ** 20:.0f} MiB (limit 400: if over, a higher number than {crf})', '| frames', len(a), len(b), '| worst difference', round(float(d.max()), 2), 'OK' if len(a) == len(b) and d.max() < 6 else 'LOOK: a shifted or lost frame')
else: sys.exit(__doc__)
