"""Contact sheets for onego.mjs: python inspector/sheets.py videos/<slug>. Each picture carries its second."""
import glob, json, os, sys, cv2, numpy as np
V = sys.argv[1]; d = json.load(open(f'{V}/out/onego/sets.json')); files = sorted(glob.glob(f'{V}/out/stills/f*.png'), key=lambda f: (float(f.rsplit('_t', 1)[1][:-4]), os.path.getmtime(f)))   # by time: each batch of onego.mjs counts from f000 again (fan-car, 30 Dec 2026)
if len(files) != len(d['ts']) or any(abs(float(f.rsplit('_t', 1)[1][:-4]) - float(t)) > 0.011 for t, f in zip(d['ts'], files)): sys.exit('sheets: the pictures do not match the list of times; run onego again')
by = dict(zip(d['ts'], files)); out = f'{V}/out/onego/sheets'; n = 0
for name, ts in d['sets'].items():
    cols = {'suspicious': 6, 'repaired': 4, 'joins': 6, 'opening': 5, 'words': 6, 'poses': 6, 'loop': 4}[name]; per = cols * (3 if cols > 4 else 4)
    for k in range(0, len(ts), per):
        im = []
        for t in ts[k:k + per]:
            a = cv2.resize(cv2.imread(by[t]), (300, 533), interpolation=cv2.INTER_AREA); cv2.rectangle(a, (0, 0), (90, 22), (0, 0, 0), -1); cv2.putText(a, f'{float(t):.2f}', (4, 17), 0, 0.55, (255, 255, 255), 1, cv2.LINE_AA); im.append(a)
        while len(im) % cols: im.append(np.zeros_like(im[0]))
        cv2.imwrite(f'{out}/{name}_{k // per + 1:02d}.jpg', np.vstack([np.hstack(im[r:r + cols]) for r in range(0, len(im), cols)]), [1, 82]); n += 1
print(f'{n} sheets in out/onego/sheets')
