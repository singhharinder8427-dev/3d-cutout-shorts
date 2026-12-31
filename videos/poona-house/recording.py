#!/usr/bin/env python3
"""Recording script for the voices, made from script_chapters.md word for word: python3 recording.py -> recording_script.md"""
import re, os
H = os.path.dirname(os.path.abspath(__file__)); src = open(f'{H}/script_chapters.md').read(); chs = re.split(r'^## ', src, flags=re.M)[1:]
WHO = {'मैं अभी-अभी कर्जत': ('RAMKRISHNA', 'male, 18', 'dazed, out of breath, almost asking himself'), 'ये सब उस लड़के': ('NEIGHBOUR', 'male, about 45', 'angry, loud, pointing a finger'), 'जूते की पॉलिश, प्लीज़': ('MISS KOHN', 'female, about 35', 'tired, polite, talking to an empty room, a slight foreign accent is fine'), 'पर्स, प्लीज़': ('MISS KOHN', 'female, about 35', 'calmer than before, but afraid of the answer'), 'चुपचाप लेटे रहो': ('MR JENKINS', 'male, about 45', 'calm, sure of himself, a doctor to a child'), 'ये आँखों का धोखा': ('MR JENKINS', 'male, about 45', 'shaken, low, he cannot believe he is saying it'), 'गुड नाइट': ('THE MAJOR', 'male, about 60', 'heavy voice, short, in a hurry to leave')}
MOOD = {2: 'Calm and warm, like opening an old file. A little slower on the mother.', 3: 'Quiet. Slow down at "फिर मिसेज़ केतकर की नज़र नीचे जाती है", and again at the feet.', 4: 'Tense. Short sentences, real pauses. Stop before "लेकिन काँच नहीं टूटता".', 5: 'Like a lawyer: first against the boy, then doubt. Low and slow on "मोड़ वो चीज़ काटती है".', 6: 'Light at first, then cold. Longest pause of the film after "प्लीज़".', 7: 'Builds step by step. A little dry humour with the Major. Sad on the last line.', 8: 'Darkest chapter. Nearly a whisper from "बाहर बारिश है" to "उन्हें कुछ पता नहीं".', 9: 'Honest and soft. A full stop before "माँ को।" Then very gently to the end; the last three lines straight to the viewer.'}
narr, order, chars = [], [], {}
for ch in chs:
    t, *ls = ch.strip().split('\n'); n = int(t.split('.')[0]); ls = [re.sub(r'\s*\{ours\}$', '', l.strip()) for l in ls if l.strip()]
    if n == 1: continue
    N, O = [], []
    for l in ls:
        m = re.search(r'"([^"]+)"', l); w = next((v for k, v in WHO.items() if m and m[1].startswith(k)), None)
        if not w: N.append(l); O.append(f'**NARRATOR:** {l}'); continue
        a, b = l[:m.start()].strip(), l[m.end():].strip(); a2 = a.rstrip(',') + '...' if a and b else a
        if a: N.append(a2); O.append(f'**NARRATOR:** {a2}')
        O.append(f'**{w[0]}** ({w[1]}; {w[2]}): **"{m[1]}"**'); chars.setdefault(w[0], [w[1], []])[1].append((n, m[1], w[2]))
        if b: N.append(b); O.append(f'**NARRATOR:** {b}')
    narr.append((n, t, N)); order.append((n, t, O))
o = ['# Recording script: The House With One Extra Hand', '', '**Chapter 1 is already recorded.** This is everything else: chapters 2 to 9. The words are the approved script, unchanged.', '', '## Voices', '', '| Voice | Male or female | Age | Chapters | How much |', '|---|---|---|---|---|', f'| **Narrator** | Male, the same voice as chapter 1 | 50s | 2 to 9 | {sum(len(x[2]) for x in narr)} lines |']
for k, (g, l) in chars.items(): s, a = g.split(', '); o.append(f'| **{k.title()}** | {s.title()} | {a} | {", ".join(sorted({str(x[0]) for x in l}))} | {len(l)} line{"s" if len(l) > 1 else ""} |')
o += ['', 'Damodar, Dr Ketkar, Mrs Ketkar and the ghost never speak. The boy\'s gasps and cries come from the sound effects.', '', '# Part A: the narrator', '', 'One file per chapter. Same voice and same style as chapter 1:', '', '```text', 'Hindi horror storyteller, a man in his fifties, deep low voice, slow, hushed and tense, close to the microphone, every word clear, a short pause at every line break', '```', '', 'Where another person speaks, the narrator stops; that line is in Part B.', '']
for n, t, N in narr: o += [f'## Chapter {n}: {t.split(". ", 1)[1]}', '', f'*{MOOD[n]}*', '', '```text', '\n\n'.join(N), '```', '']
o += ['# Part B: the other people', '', 'Seven short lines. Each person is a different voice. Leave a second between two lines of the same person.', '']
for k, (g, l) in chars.items(): o += [f'## {k.title()} ({g})', ''] + [f'- Chapter {n}: {d}' for n, _, d in l] + ['', '```text', '\n\n'.join(q for _, q, _ in l), '```', '']
o += ['# Part C: the whole story in order, to read along', '', 'Nothing to record here. It shows who speaks when.', '']
for n, t, O in order: o += [f'## Chapter {n}: {t.split(". ", 1)[1]}', ''] + [x + '  ' for x in O] + ['']
open(f'{H}/recording_script.md', 'w').write('\n'.join(o))
# nothing lost, nothing added
full = ' '.join(re.sub(r'\s*\{ours\}', '', l) for ch in chs[1:] for l in ch.strip().split('\n')[1:] if l.strip()); clean = lambda x: re.sub(r'[^\u0900-\u097F]+', '', x); got = ''.join(re.sub(r'^\*\*.*?:\*?\*? ', '', x) for _, _, O in order for x in O)
got = ''.join(clean(re.sub(r'^\*\*NARRATOR:\*\*', '', x)) if x.startswith('**NARR') else clean(re.search(r'\*\*"(.*)"\*\*$', x)[1]) for _, _, O in order for x in O); assert got == clean(full), 'words differ'
print('same words as the approved script;', {n: len(' '.join(N).split()) for n, _, N in narr}, {k: len(v[1]) for k, v in chars.items()})
