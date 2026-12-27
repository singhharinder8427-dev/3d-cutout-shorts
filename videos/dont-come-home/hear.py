"""Is every line still understood through the full mix? python3 hear.py   (large-v3-turbo, line groups, mix against bare voice)"""
import json, os, subprocess, sys, difflib, numpy as np
os.environ['HF_HUB_OFFLINE'] = '1'; V = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{V}/../../tools'); import hindi as H
from faster_whisper import WhisperModel
m = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=4); W = json.load(open(f'{V}/words.json')); L = open(f'{V}/script.txt', encoding='utf-8').read().strip().split('\n'); G = []; i = 0
for l in L: k = len(l.split()); G.append((i, i + k - 1)); i += k
wav = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
A = {'mix': wav(sys.argv[1] if len(sys.argv) > 1 else f'{V}/out/audio/mix.wav'), 'voice': wav(f'{V}/vo.wav')}; key = lambda t: [H.key_word(w) for w in t.split() if H.key_word(w)]; tot = {'mix': 0, 'voice': 0}; n = 0
for a in range(0, len(G), 3):
    g = G[a:min(a + 3, len(G))]; s0, s1 = max(0, W[g[0][0]]['start'] - .15), W[g[-1][1]]['end'] + .2; want = key(' '.join(w['w'] for w in W[g[0][0]:g[-1][1] + 1])); n += len(want)
    for k, x in A.items():
        got = key(' '.join(s.text for s in m.transcribe(x[int(s0 * 16000):int(s1 * 16000)], language='hi', beam_size=3, condition_on_previous_text=False)[0])); sm = difflib.SequenceMatcher(a=want, b=got, autojunk=False); ok = sum(b.size for b in sm.get_matching_blocks()); ok += sum(1 for t, i1, i2, j1, j2 in sm.get_opcodes() if t == 'replace' for p, q in zip(want[i1:i2], got[j1:j2]) if difflib.SequenceMatcher(a=p, b=q).ratio() > .5); tot[k] += ok; print(f'lines {a + 1}-{a + len(g)} {k}: {ok}/{len(want)}' + ('' if k == 'voice' else '  ' + ' '.join(got)), flush=True)
print('understood:', {k: f'{v}/{n}' for k, v in tot.items()})
