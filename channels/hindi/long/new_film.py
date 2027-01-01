#!/usr/bin/env python3
"""Starts a new long Hindi film (16:9, chapters) from the engine of The House With One Extra Hand.
    python3 channels/hindi/long/new_film.py <slug> "<English title>" <number of chapters>
Makes videos/<slug>/ with house/ (rooms, objects, people, sound, checks), c1/ (bodies, base) and ch1..chN with a small working scene each. The old film is only read, never changed."""
import json, os, re, shutil, sys
K = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); OLD = f'{K}/videos/poona-house'
slug, title, n = sys.argv[1], sys.argv[2], int(sys.argv[3]); assert re.fullmatch(r'[a-z0-9-]+', slug), 'slug: small letters, digits and -'
F = f'{K}/videos/{slug}'; assert not os.path.exists(F), f'{F} is already there'
def put(p, s): os.makedirs(os.path.dirname(f'{F}/{p}'), exist_ok=True); open(f'{F}/{p}', 'w').write(s)
def own(s): return s.replace('ch1/out', 'c1/out').replace('{H}/ch1/', '{H}/c1/').replace('../../c1/out', '../../c1/out').replace('pune-house-chapter-', f'{slug}-chapter-').replace('videos/poona-house', f'videos/{slug}')
for f in os.listdir(f'{OLD}/house'):
    if f in ('c1', '__pycache__', 'stills_times.txt', 'script_pdf.py', 'stills_sheet.py'): continue
    put(f'house/{f}', own(open(f'{OLD}/house/{f}').read()))
for f in ('act.js', 'base.js', 'persons.js', 'relief.js', 'sets.js', 'qa.html', 'sfx_sources.md'): put(f'c1/{f}', own(open(f'{OLD}/ch1/{f}').read()))
for f in os.listdir(f'{OLD}/people'):
    if f.endswith('.js'): put(f'c1/people/{f}', open(f'{OLD}/people/{f}').read())
h = open(f'{OLD}/ch1/captions.ass').read(); put('c1/captions.ass', h[:h.index('Dialogue')] + 'Dialogue: 0,0:00:00.00,0:00:00.01,A,\n')
for a, b in (('thumb/paint.js', 'thumb/paint.js'), ('thumb/page.html', 'thumb/page.html'), ('thumb/make.cjs', 'thumb/make.cjs'), ('film/join.py', 'film/join.py')): put(b, own(open(f'{OLD}/{a}').read()))
t = open(f'{F}/film/join.py').read(); t = re.sub(r"T=\[.*?\]\n", "T=[l.strip() for l in open(R+'/film/titles.txt') if l.strip()]\n", t, flags=re.S).replace('N=range(1,10)', f'N=range(1,{n + 1})').replace('the-house-with-one-extra-hand', slug).replace('chapters 1 to 9 into', 'all chapters into').replace('the nine mixes', 'the mixes'); put('film/join.py', t)
put('film/titles.txt', ''.join(f'अध्याय {i}\n' for i in range(1, n + 1)))
put('lang.txt', 'hi\n'); put('genre.txt', 'horror\n'); put('title.txt', title + '\n'); put('script.txt', ''); put('house/stills_times.txt', '')
put('approved.md', f'# {title}: what the user approved, with the date\n'); put('sources.md', f'# Sources: {title}\n\n| In the film | Source |\n|---|---|\n\n## Ours, never to be presented as record\n'); put('logic.md', '# Who is where, when: every chapter\n')
os.symlink('../c1', f'{F}/house/c1'); os.symlink('../house', f'{F}/c1/house')
for i in range(1, n + 1):
    D = f'ch{i}'; put(f'{D}/frame.txt', '16:9\n'); CUT = [0, 4]
    put(f'{D}/scene.js', f"// Chapter {i}. t = seconds of the shot; lines in plan.py. A shot is (world) => (t) => {{ move things }}. Words for rooms and people: house/stage.js\nimport {{ day, film, go, P }} from './house/stage.js';\nexport const CUT = {json.dumps(CUT)};\nconst SHOTS = [\n// 1 what we see, in one line\n(w) => {{ day(w, {{ tone: 'eve' }}); const A = P(w, 'mrs', -.45, -.6), B = P(w, 'damodar', .45, -.5); go(w, [0, 1.25, 3.4], [0, .95, -.6], [0, 1.2, 2.9], [0, .95, -.6], 0, 4); return (t) => {{ A.a(t, 'worry', [.5, .2]); B.a(t, 'calm', [-.5, -.2]); }}; }},\n];\nexport default film(CUT, SHOTS);\n")
    put(f'{D}/plan.py', f'"""Chapter {i}: cuts, and where each piece of the recordings sits (chapter seconds). TAKE = from, to in the recording; SAY = when it starts in the chapter; TEXT = the exact words; FILES = pieces that are not in take_original.wav."""\nCUT = {CUT}\nTAKE = {{}}\nSAY = {{}}\nTEXT = {{}}\nFILES = {{}}\nCHAPTER = {i}\n# one row a shot: (what we see and why, note if a face is cut or hidden on purpose, how it joins the next)\nDO = [("", "", "")]\n')
    put(f'{D}/sound.py', f'"""Sound of chapter {i}. s(n, t) = second t of shot n, as in scene.js."""\nimport os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f"{{os.path.dirname(D)}}/house", D]\nfrom snd2 import *; import plan; C = plan.CUT; start(C[-1]); s = lambda n, t=0: C[n - 1] + t\nhouse(0, C[-1], -31)\ndone(D, plan)\n')
    for a, b in (('../house', 'house'), ('../c1', 'c1'), ('../c1/qa.html', 'qa.html')): os.symlink(a, f'{F}/{D}/{b}')
left = [p for r, _, q in os.walk(F) for p in (os.path.join(r, x) for x in q) if not os.path.islink(p) and re.search('poona-house|pune-house', open(p, errors='ignore').read())]
print('made', F); print('still names the old film:', left or 'nothing'); print('now write: script.txt, sources.md, film/titles.txt; then follow channels/hindi/long/README.md')
