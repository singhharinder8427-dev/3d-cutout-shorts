#!/usr/bin/env python3
"""YouTube results of the English channel, checked 48 hours after each upload (rule E13). Standard library only.
    python3 channels/english/results.py
Add a film as one line in results.csv: title,date,sec,views,stayed,avg_viewed,at10,at30,end,likes,subs,hours_live,plan
(at10, at30, end: the retention chart at 10 s, 30 s and the last second; plan: trick or other, +short for a short gag, +sub for the subscribe button, e.g. trick+short+sub).
Lines without a plan are the 44 films of the report of 2 Jan 2027: the baseline is the 32 of them from 19 Dec 2026 on."""
import csv, os, statistics
rows = list(csv.DictReader(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'results.csv'), encoding='utf-8')))
num = lambda r, k: float(r[k]) if (r.get(k) or '').strip() else None
med = lambda g, f: statistics.median(v) if (v := [x for r in g if (x := f(r)) is not None]) else float('nan')
views = lambda r: num(r, 'views'); likes = lambda r: 1000 * num(r, 'likes') / views(r); subs = lambda g: 1000 * sum(num(r, 'subs') for r in g) / sum(map(views, g)) if g else float('nan')
base = [r for r in rows if not r['plan'] and r['date'] >= '2026-12-19']; new = [r for r in rows if r['plan']]
def line(name, g): print(f"{name:<34}{len(g):>3} films  views {med(g, views):>7.0f}  stayed {med(g, lambda r: num(r, 'stayed')):>5.1f}%  at 10 s {med(g, lambda r: num(r, 'at10')):>4.0f}%  end {med(g, lambda r: num(r, 'end')):>3.0f}%  likes per 1,000 {med(g, likes):>5.1f}  subscribers per 1,000 {subs(g):.2f}")
print('Medians (subscribers: all views together)'); line('before the plan (19 Dec to 1 Jan)', base)
if not new: print('\nNo film of the plan yet.')
else:
    line('films of the plan', new); parts = lambda r: r['plan'].split('+')
    for name, k in (('  with the subscribe button', 'sub'), ('  with a short gag', 'short')): line(name, [r for r in new if k in parts(r)]) if any(k in parts(r) for r in new) else None; line(name.replace('with', 'without', 1), [r for r in new if k not in parts(r)]) if any(k not in parts(r) for r in new) else None
    print('\nTargets: stayed 75%, at 10 s 95%, at 30 s 80%')
    for r in new:
        t = [(n, num(r, k), w) for n, k, w in (('stayed', 'stayed', 75), ('10 s', 'at10', 95), ('30 s', 'at30', 80))]
        print(f"  {r['title'][:38]:<39}" + '  '.join(f"{n} {'?' if v is None else f'{v:g}% ' + ('ok' if v >= w else 'LOW')}" for n, v, w in t) + f"  likes per 1,000 {likes(r):.1f}" + ('' if (num(r, 'hours_live') or 0) >= 48 else '  (under 48 h or hours not given: too early to judge)'))
    print(f'\n{len(new)} of 10 films. Fewer than 10, or one runaway film, proves nothing: read these as hints.')
