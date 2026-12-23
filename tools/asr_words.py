#!/usr/bin/env python3
"""Word timings from speech recognition (more exact than words.mjs --align, and it checks the take says the script).

    pip install faster-whisper          (once; the small.en model downloads on first use, about 460 MB)
    python3 tools/asr_words.py videos/<slug>

Reads vo.wav (or vo.mp3 / vo.m4a) and script.txt, transcribes the voice with word timestamps, matches the heard words to the
script's words, and writes words.json and words.js with the script's spelling. Prints any place where the take and the
script differ: fix script.txt (or the take) until it reports none.

Hindi (videos/<slug>/lang.txt holds `hi`): script.txt is in Devanagari; the take is heard with a larger model (large-v3-turbo, about 1.6 GB), in short
pieces cut at its pauses (on a whole take the model can silently skip sentences), and matched by sound (tools/hindi.py).
"""
import json, os, re, subprocess, sys, difflib
import numpy as np

here = os.path.dirname(os.path.abspath(__file__))
V = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else sys.exit('usage: python3 tools/asr_words.py videos/<slug>')
vo = next((os.path.join(V, f) for f in ('vo.wav', 'vo.mp3', 'vo.m4a') if os.path.exists(os.path.join(V, f))), None) or sys.exit('no vo.wav / vo.mp3 / vo.m4a')
FF = os.environ.get('FFMPEG') or os.path.join(here, '..', 'node_modules', 'ffmpeg-static', 'ffmpeg')
if not os.path.exists(FF): FF = 'ffmpeg'
raw = subprocess.run([FF, '-v', 'error', '-i', vo, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
LANG = open(os.path.join(V, 'lang.txt'), encoding='utf-8').read().strip().lower() if os.path.exists(os.path.join(V, 'lang.txt')) else 'en'
MODEL = os.environ.get('ASR_MODEL', 'large-v3-turbo' if LANG == 'hi' else 'small.en')
audio = np.frombuffer(raw, dtype=np.float32)
def pauses(x, sr=16000, least=0.2):
    """[(start, end)] in seconds of every real pause, from the loudness of the take itself."""
    hop = sr // 100; n = len(x) // hop
    db = 20 * np.log10(np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1)) + 1e-6); db = np.convolve(db, np.ones(3) / 3, 'same')
    floor, loud = np.percentile(db, 3), np.percentile(db, 90); quiet = db < max(loud - 20, floor + 4); out, i = [], 0      # 20 dB under the speech: a decaying room still counts as a pause
    while i < n:
        if not quiet[i]: i += 1; continue
        j = i
        while j < n and quiet[j]: j += 1
        if (j - i) / 100 >= least: out.append((i / 100, j / 100))
        i = j
    return out
def pieces(x, gaps, sr=16000, most=22.0, least=6.0):
    """[(first, last sample)] of at most `most` s, cut in the middle of the longest pause in reach (else at the quietest moment)."""
    out, a, end = [], 0.0, len(x) / sr
    while end - a > most:
        near = [g for g in gaps if a + least < (g[0] + g[1]) / 2 < a + most]
        if near: g = max(near, key=lambda g: g[1] - g[0]); b = (g[0] + g[1]) / 2
        else:
            hop = sr // 100; t = np.arange(int((a + least) * sr), int((a + most) * sr) - 8 * hop, hop); b = (t[int(np.argmin([np.mean(x[i:i + 8 * hop] ** 2) for i in t]))] + 4 * hop) / sr
        out.append((int(a * sr), int(b * sr))); a = b
    return out + [(int(a * sr), len(x))]
def snap(heard, gaps):
    """Whisper lets the first word of a sentence start inside the pause before it (up to half a second early): move such edges to the sound."""
    moved = 0
    for i, w in enumerate(heard):
        for g0, g1 in gaps:
            if w['start'] >= g1 or w['end'] <= g0: continue
            before, after = max(0.0, g0 - w['start']), max(0.0, w['end'] - g1)
            if after >= before and after > 0:
                if before > 0 and i: heard[i - 1]['end'] = max(heard[i - 1]['end'], g0)
                w['start'] = g1; moved += 1
            elif before > 0:
                if after > 0 and i + 1 < len(heard): heard[i + 1]['start'] = min(heard[i + 1]['start'], g1)
                w['end'] = g0; moved += 1
    for p, w in zip(heard, heard[1:]):
        if p['end'] > w['start']: p['end'] = max(p['start'] + 0.04, w['start'])
    return moved
def holes(heard, gaps, end):
    """Places the model skipped without saying so: one word stretched over a long sound, or sound that no word covers. [(first word, past last word, start s, end s)]"""
    quiet = lambda a, b: sum(max(0.0, min(b, q) - max(a, p)) for p, q in gaps); out = []
    for i, w in enumerate(heard):
        nxt = heard[i + 1]['start'] if i + 1 < len(heard) else end
        if w['end'] - w['start'] - quiet(w['start'], w['end']) > 1.2: out.append((i, i + 1, w['start'], max(w['end'], nxt)))
        elif nxt - w['end'] - quiet(w['end'], nxt) > 0.6: out.append((i + 1, i + 1, w['end'], nxt))
    return out
# what was heard is kept in out/ (not in git): after an edit of script.txt the matching runs again in a second, without the model
import hashlib
keep = os.path.join(V, 'out', 'heard_' + hashlib.sha1(raw + MODEL.encode() + b'v3').hexdigest()[:12] + '.json')
_model = None
def hear(a, b, heard):
    """Words between samples a and b, added to `heard`."""
    global _model
    if _model is None:
        from faster_whisper import WhisperModel
        _model = WhisperModel(MODEL, device='cpu', compute_type='int8')
    segs, _ = _model.transcribe(audio[a:b], word_timestamps=True, beam_size=5, language=LANG, condition_on_previous_text=LANG != 'hi')
    for w in (w for s in segs for w in s.words):
        start, end = float(w.start + a / 16000), float(w.end + a / 16000)
        t = w.word.strip()
        if not t: continue
        if heard and ((re.match(r'^[,\-.]', t) and re.search(r'\d$', heard[-1]['w'])) or (re.match(r'^\.[A-Za-z]', t) and re.fullmatch(r'[A-Z](\.[A-Z])*', heard[-1]['w']))): heard[-1]['w'] += t; heard[-1]['end'] = end   # 1 ,100 -> 1,100; U .S. -> U.S.
        else: heard.append({'w': t, 'start': start, 'end': end})
    return heard
def store(): os.makedirs(os.path.dirname(keep), exist_ok=True); json.dump({'words': heard, 'checked': checked}, open(keep, 'w', encoding='utf-8'), ensure_ascii=False)
if os.path.exists(keep): _k = json.load(open(keep, encoding='utf-8')); heard, checked = (_k, []) if isinstance(_k, list) else (_k['words'], _k['checked'])
else:
    heard, checked = [], []
    for a, b in (pieces(audio, pauses(audio)) if LANG == 'hi' else [(0, len(audio))]): hear(a, b, heard)
    if LANG == 'hi':
        total = len(audio) / 16000
        for i, j, a, b in reversed(holes(heard, pauses(audio), total)):
            again = hear(int(max(0, a - 0.15) * 16000), int(min(total, b + 0.05) * 16000), [])
            print(f'skipped at {a:.1f}-{b:.1f} s, heard again: ' + (' '.join(w['w'] for w in again) or 'nothing')); heard[i:j] = again or heard[i:j]
        for i, j, a, b in holes(heard, pauses(audio), total): print(f'NOT UNDERSTOOD at {a:.1f}-{b:.1f} s: listen there yourself')
    store()
def closer():
    """Where take and script seem to differ, hear that one stretch of sound again on its own; keep whichever hearing fits the script better. Real differences stay."""
    global heard
    import hindi as H
    script = [t for t in open(os.path.join(V, 'script.txt'), encoding='utf-8').read().split() if re.search(r'[^\W_]', t)]
    gaps, total = pauses(audio), len(audio) / 16000; cost = lambda hs: H.align(script, [h['w'] for h in hs])
    before = cost(heard); spots = []
    for i1, i2, j1, j2, c in before:
        if i1 != i2 and j1 != j2 and c <= 0.42: continue
        t0 = heard[min(j1, len(heard) - 1)]['start']; t1 = heard[max(j2 - 1, j1 - 1, 0)]['end'] if j2 > j1 else t0
        a = max([q for p, q in gaps if q <= t0 + 0.15] or [0.0]); b = min([p for p, q in gaps if p >= t1 - 0.15 and p > a + 0.4] or [total]); spots.append((round(a, 2), round(b, 2)))
    for a, b in sorted(set(spots)):
        if [a, b] in checked or b - a > 25: continue
        checked.append([a, b]); again = hear(int(max(0, a - 0.12) * 16000), int(min(total, b + 0.12) * 16000), [])
        trial = [h for h in heard if (h['start'] + h['end']) / 2 < a] + again + [h for h in heard if (h['start'] + h['end']) / 2 >= b]
        if again and sum(x[4] for x in cost(trial)) < sum(x[4] for x in cost(heard)) - 0.05: print(f'heard {a:.1f}-{b:.1f} s again, clearer now: ' + ' '.join(w['w'] for w in again)); heard = trial
    store()
if LANG == 'hi': closer(); print(f'{snap(heard, pauses(audio))} word edges moved out of the pauses')
def hindi():
    import hindi as H
    script = [t for t in open(os.path.join(V, 'script.txt'), encoding='utf-8').read().split() if re.search(r'[^\W_]', t)]
    out, diffs = [None] * len(script), []
    for i1, i2, j1, j2, c in H.align(script, [h['w'] for h in heard]):
        if i1 == i2 or j1 == j2 or c > 0.42: diffs.append(f"script: {' '.join(script[i1:i2]) or '—'}  |  heard: {' '.join(h['w'] for h in heard[j1:j2]) or '—'}")
        if i1 == i2 or j1 == j2: continue
        s0, e0 = heard[j1]['start'], heard[j2 - 1]['end']; w = [max(1, len(H.keys(t)[0])) for t in script[i1:i2]]; at = 0
        for k in range(i2 - i1): out[i1 + k] = (s0 + (e0 - s0) * at / sum(w), s0 + (e0 - s0) * (at + w[k]) / sum(w)); at += w[k]
    return script, out, diffs
NUM = {'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10'}
def norm(s):
    k = re.sub(r'[^a-z0-9]', '', s.lower()); return NUM.get(k, k)
if LANG != 'hi': script = [t for t in open(os.path.join(V, 'script.txt'), encoding='utf-8').read().split() if re.search(r'[A-Za-z0-9]', t)]
if LANG == 'hi': script, out, diffs = hindi()
else:
    a, b = [norm(t) for t in script], [norm(h['w']) for h in heard]
    out, diffs = [None] * len(script), []
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(a=a, b=b, autojunk=False).get_opcodes():
        if tag == 'equal':
            for k in range(i2 - i1): out[i1 + k] = (heard[j1 + k]['start'], heard[j1 + k]['end'])
            continue
        diffs.append(f"script: {' '.join(script[i1:i2]) or '—'}  |  heard: {' '.join(h['w'] for h in heard[j1:j2]) or '—'}")
        if j2 > j1:
            s0, e0, n = heard[j1]['start'], heard[j2 - 1]['end'], max(1, i2 - i1)
            for k in range(i2 - i1): out[i1 + k] = (s0 + (e0 - s0) * k / n, s0 + (e0 - s0) * (k + 1) / n)
for k in range(len(out)):
    if out[k] is None:
        p = out[k - 1][1] if k else 0.0; nx = next((o[0] for o in out[k + 1:] if o), p + 0.2); out[k] = (p, max(p + 0.05, nx))
words = [{'i': i, 'w': w, 'start': round(s, 3), 'end': round(max(e, s + 0.05), 3)} for i, (w, (s, e)) in enumerate(zip(script, out))]
open(os.path.join(V, 'words.json'), 'w').write(json.dumps(words, separators=(',', ':')).replace('},', '},\n'))
open(os.path.join(V, 'words.js'), 'w').write('// Word timings of the voice (seconds). Made by tools/asr_words.py.\n' + (f"const WORDS = {json.dumps(words)};\nWORDS.lang = 'hi';\nexport default WORDS;\n" if LANG == 'hi' else 'export default ' + json.dumps(words) + ';\n'))
print(f'{len(words)} words, {words[0]["start"]:.2f}–{words[-1]["end"]:.2f} s -> words.json, words.js')
print('take matches the script' if not diffs else 'take and script differ:\n  ' + '\n  '.join(diffs))
