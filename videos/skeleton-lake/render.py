#!/usr/bin/env python3
"""The one full render, in short parts, two at a time, then one encode with HD colours and the mix.
  python3 render.py parts            all missing parts (out/parts/NNN.mp4)
  python3 render.py parts --only 27,63.4   draw again only the parts that hold these seconds
  python3 render.py join             -> final/the-lake-full-of-skeletons.mp4"""
import os, subprocess, sys, math, glob, concurrent.futures as C
V = os.path.dirname(os.path.abspath(__file__)); K = os.path.abspath(f'{V}/../..'); P = f'{V}/out/parts'; END, STEP = 72.8, 5.2; N = round(END * 30); os.makedirs(P, exist_ok=True); os.makedirs(f'{V}/final', exist_ok=True)
os.environ.setdefault('CHROME', sorted(glob.glob('/opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell'))[-1])
S = [(a, min(a + round(STEP * 30), N)) for a in range(0, N, round(STEP * 30))]
def frames(f): r = subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip(' ,\n'); return int(r) if r.isdigit() else 0
def part(j, port):
    a, b = S[j]; f = f'{P}/{j:03d}.mp4'
    for _ in range(3):
        if os.path.exists(f) and frames(f) == b - a: print(f'part {j} ok', flush=True); return True
        subprocess.run(['timeout', '-k', '5', '900', 'node', 'tools/render-sw.mjs', V, '--video', '--blur', 'off', '--crf', '14', '--workers', '2', '--from', f'{a / 30:.5f}', '--to', f'{b / 30:.5f}', '--out', f], cwd=K, env={**os.environ, 'RENDER_PORT': str(port)}, stdout=open(f'{P}/{j:03d}.log', 'w'), stderr=subprocess.STDOUT)
    print(f'PART {j} FAILED', frames(f), 'of', b - a, flush=True); return False
if sys.argv[1] == 'parts':
    if '--only' in sys.argv:
        for t in sys.argv[sys.argv.index('--only') + 1].split(','): j = next(i for i, (a, b) in enumerate(S) if a <= float(t) * 30 < b); f = f'{P}/{j:03d}.mp4'; os.path.exists(f) and os.remove(f)
    with C.ThreadPoolExecutor(2) as ex: ok = list(ex.map(lambda j: part(j, 8800 + j), range(len(S))))
    sys.exit(0 if all(ok) else 1)
out = f'{V}/final/the-lake-full-of-skeletons.mp4'; open(f'{P}/list.txt', 'w').write(''.join(f"file '{P}/{j:03d}.mp4'\n" for j in range(len(S))))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{P}/list.txt', '-i', f'{V}/out/audio/mix.wav', '-map', '0:v', '-map', '1:a', '-vf', 'setpts=N/30/TB,colorspace=iall=bt601-6-525:all=bt709:fast=1,format=yuv420p', '-r', '30', '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-maxrate', '10M', '-bufsize', '20M', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-t', str(END), '-movflags', '+faststart', out], check=True); print(out, frames(out), 'frames of', N, round(os.path.getsize(out) / 1e6, 1), 'MB')
