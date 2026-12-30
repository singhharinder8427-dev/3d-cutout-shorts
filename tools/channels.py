#!/usr/bin/env python3
"""The wall between the two channels, and no film files on GitHub (user, 27 Dec 2026, Standing Order 32). Standard library only.
    python3 tools/channels.py commit   what is about to be committed: one channel at a time, no new video files (runs by itself: tools/hooks/)
    python3 tools/channels.py all      the whole repository: every film has one channel, every rule and batch is on its own side
    python3 tools/channels.py list     which film belongs to which channel
A Hindi film's folder holds lang.txt with "hi"; every other film is English."""
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FILM = ('.mp4', '.mov', '.webm', '.mkv', '.avi', '.m4v')
# film files that were on GitHub before this rule, put there at the user's request
OLD = {'videos/airship-rope/final/airship-rope.mp4', 'videos/cherry-helicopter/final/why-farmers-blow-dry-their-cherries.mp4', 'videos/elephant-fence/final/why-elephants-wont-cross-this-fence.mp4', 'videos/manali-tent-1/final/manali-tent-part-1.mp4', 'videos/the-cradle/final/the-cradle.mp4'}
HINDI_ONLY = ('guide/hindi.md', 'guide/horror.md', 'guide/horror_research.md', 'guide/story_bank_himachal.md', 'brand/small-tales/', 'videos/horror-test/')
def git(*a):
    r = subprocess.run(['git', '-C', ROOT, '-c', 'core.quotepath=off', *a], capture_output=True, text=True); return r.stdout if r.returncode == 0 else ''
def text(p):      # as it will be committed, else as it was (a deleted file still has a side)
    return git('show', f':{p}') or git('show', f'HEAD:{p}')
def side(p):
    """'hindi', 'english', or None for the engine both share."""
    m = re.match(r'(?:channels/|kit/|inspector/calm/|inspector/MEASURED-|inspector/)(hindi|english)(?:/|\.|$)', p)
    if m: return m.group(1)
    if p.startswith(HINDI_ONLY): return 'hindi'
    m = re.match(r'videos/([^/]+)/', p)
    if m: return 'hindi' if text(f'videos/{m.group(1)}/lang.txt').strip() == 'hi' else 'english'
    m = re.match(r'inspector/batches/([^/]+)/', p)
    if m:
        try: return json.loads(text(f'inspector/batches/{m.group(1)}/batch.json'))['channel']
        except Exception: return None
def commit():
    bad = []; new = git('diff', '--cached', '--name-only', '--diff-filter=ACMR').split('\n'); every = git('diff', '--cached', '--name-only').split('\n')
    bad += [f'a finished film may not go to GitHub, only its code: {p}' for p in new if p.lower().endswith(FILM)]
    merging = os.path.exists(os.path.join(ROOT, git('rev-parse', '--git-path', 'MERGE_HEAD').strip() or '-'))
    s = {'hindi': [], 'english': []}; [s[c].append(p) for p in every if p and (c := side(p))]
    if s['hindi'] and s['english'] and not merging: bad.append('Hindi and English in one commit: make two commits, and check that no instruction crossed over\n    Hindi:   ' + ', '.join(s['hindi'][:4]) + '\n    English: ' + ', '.join(s['english'][:4]))
    return bad
def whole():
    bad = []; files = git('ls-files').split('\n'); own = {'english': r'E\d+|EN-', 'hindi': r'H\d+|HI-'}
    bad += [f'film file: {p}' for p in files if p.lower().endswith(FILM) and p not in OLD]
    for c, o in (('english', 'hindi'), ('hindi', 'english')):
        for f in (f'channels/{c}/RULES.md', f'inspector/{c}.md'):
            bad += [f'{f}: a rule of the {o} channel stands here: {l[:80]}' for l in text(f).split('\n') if re.match(r'(?:#+ |\*\*)(?:' + own[o] + r')', l)]
        slugs = {p.split('/')[1] for p in files if p.startswith('videos/') and p.count('/') > 1 and side(p) == o}
        for f in (f'channels/{c}/STATUS.md', f'channels/{c}/RULES.md'):
            bad += [f'{f}: names a film of the {o} channel: {q}' for q in sorted(set(re.findall(r'videos/([a-z0-9-]+)', text(f)))) if q in slugs]
    for p in files:
        if re.fullmatch(r'inspector/batches/[^/]+/batch\.json', p):
            b = json.loads(text(p)); bad += [f'{p}: {v["slug"]} is a film of the other channel' for v in b['videos'] if f'videos/{v["slug"]}/script.txt' in files and side(f'videos/{v["slug"]}/x') != b['channel']]
    return bad
if __name__ == '__main__':
    a = sys.argv[1] if len(sys.argv) > 1 else ''
    if a == 'list':
        for c in ('english', 'hindi'): print(f'{c}: ' + ', '.join(sorted({p.split('/')[1] for p in git('ls-files', 'videos').split('\n') if p.count('/') > 1 and side(p) == c})))
        sys.exit()
    if a not in ('commit', 'all'): sys.exit(__doc__)
    bad = commit() if a == 'commit' else whole()
    print('CHANNELS: ' + ('STOPPED (Standing Order 32)\n  ' + '\n  '.join(bad) if bad else 'separate')); sys.exit(1 if bad else 0)
