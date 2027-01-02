#!/usr/bin/env python3
"""Render this Short on the cloud in short parts (each in a fresh browser, so memory never fills), then join them and add the voice.
    python3 videos/frozen-hill/render.py draft            -> out/draft.mp4   720x1280, no motion blur: for checking the motion and the focus
    python3 videos/frozen-hill/render.py final            -> out/final.mp4   1080x1920, no motion blur, colours turned to bt709 once, in the join
    ... final --only 30,36    re-render just the parts that start at these seconds (after a fix), then join again
Finished parts are kept, so a stopped job goes on where it was."""
import json, math, os, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(os.path.join(here, '..', '..')); V = os.path.relpath(here, root)
mode = sys.argv[1] if len(sys.argv) > 1 else 'draft'; only = [float(x) for x in sys.argv[sys.argv.index('--only') + 1].split(',')] if '--only' in sys.argv else None
step = float(os.environ.get('STEP', 6)); workers = os.environ.get('WK', '4')
env = dict(os.environ, CHROME=os.environ.get('CHROME', '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'))
w = json.load(open(os.path.join(here, 'words.json'))); w = w['words'] if isinstance(w, dict) else w; dur = round(w[-1]['end'] + 1.45, 3)
opt = ['--width', '720', '--blur', 'off', '--crf', '20'] if mode == 'draft' else ['--blur', 'off', '--crf', '14']
out = os.path.join(here, 'out'); parts = os.path.join(out, 'parts_' + mode); os.makedirs(parts, exist_ok=True)
count = lambda f: int((subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip().strip(',') or 0)) if os.path.exists(f) else 0
files = []; a = 0.0
while a < dur - 1e-6:
    b = min(dur, a + step); b = dur if b > dur - 1 else b; f = os.path.join(parts, f'{a:05.1f}.mp4'); want = math.ceil(round(b * 30, 3)) - round(a * 30)
    if only is not None and a in only and os.path.exists(f): os.remove(f)
    for attempt in range(3):
        if count(f) == want: break
        try: r = subprocess.run(['node', 'tools/render-sw.mjs', V, '--video', *opt, '--workers', workers, '--from', str(a), '--to', str(b), '--out', f], cwd=root, env=env, capture_output=True, text=True, timeout=2400); print((r.stdout.strip().splitlines() or ['no output: ' + r.stderr.strip()[-300:]])[-1][:320], flush=True)
        except subprocess.TimeoutExpired: print(f'part {a} timed out, again', flush=True)
    if count(f) != want: sys.exit(f'PART {a} FAILED ({count(f)} of {want} frames)')
    print(f'part {a:g}-{b:g} ok', flush=True); files.append(f); a = b
lst = os.path.join(parts, 'list.txt'); open(lst, 'w').write(''.join(f"file '{f}'\n" for f in files)); dst = os.path.join(out, mode + '.mp4')
# one encode from the parts (two passes, so the film stays under 95 MB: CRF 21 gave 145 MB), colours turned to bt709 once
vid = ['-f', 'concat', '-safe', '0', '-i', lst]; enc = ['-vf', 'setpts=N/30/TB,colorspace=iall=bt601-6-525:all=bt709:fast=1', '-r', '30', '-c:v', 'libx264', '-preset', 'slow', '-b:v', os.environ.get('VB', '9300k'), '-maxrate', '16M', '-bufsize', '24M', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-passlogfile', os.path.join(parts, 'pass')]
subprocess.run(['ffmpeg', '-v', 'error', '-y', *vid, '-map', '0:v', *enc, '-pass', '1', '-an', '-f', 'null', '/dev/null'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', *vid, '-i', os.path.join(here, 'vo.wav'), '-map', '0:v', '-map', '1:a', *enc, '-pass', '2', '-af', f'apad=whole_dur={dur}', '-c:a', 'aac', '-b:a', '192k', '-t', str(dur), '-movflags', '+faststart', dst], check=True)
print('DONE', dst, subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size', '-of', 'csv=p=0', dst], capture_output=True, text=True).stdout.strip())
