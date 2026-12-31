"""Chapter 1 on one page: the shots, where each piece of the user's own recording sits (chapter seconds), and the joins. Read by sound, captions and the QA sheet."""
CUT = [0, 3, 5.3, 8.4, 11, 12.4, 14, 19, 22, 26, 29, 37, 39, 44, 48.5, 54, 57.2, 59.5, 63.4, 69, 71, 76.5, 85.3, 90]
TAKE = {'l1': (0, 1.92), 'l2a': (2.81, 4.32), 'l2b': (5.10, 7.16), 'l3a': (8.07, 8.72), 'l3b': (9.37, 10.28), 'l4': (11.16, 12.50), 'l5a': (13.32, 14.35), 'l5b': (15.03, 16.07), 'l6a': (16.93, 18.42), 'l6b': (19.15, 20.39), 'l6c': (20.94, 21.66), 'l6d': (22.36, 24.49), 'l7': (25.32, 27.12), 'l8a': (27.87, 28.69), 'l8b': (29.45, 30.15), 'l9': (30.98, 32.26), 'l10': (33.16, 37.31), 'l11': (38.12, 40.52), 'l12a': (41.28, 41.70), 'l12b': (42.55, 43.89), 'l12c': (44.61, 45.48), 'l12d': (46.25, 46.97)}
SAY = {'l1': .5, 'l2a': 5.5, 'l2b': 7.3, 'l3a': 11.15, 'l3b': 12.6, 'l4': 14.3, 'l5a': 19.8, 'l5b': 22.35, 'l6a': 27.12, 'l6b': 29.42, 'l6c': 32.95, 'l6d': 39.5, 'l7': 44.4, 'l8a': 48.9, 'l8b': 50.6, 'l9': 54.9, 'l10': 58.6, 'l11': 64.3, 'l12a': 71.4, 'l12b': 72.6, 'l12c': 77.2, 'l12d': 79.0}
TEXT = {'l1': 'कोई इस बच्चे की चादर खींच रहा है।', 'l2a': 'लेकिन कमरे में एक ही आदमी है,', 'l2b': 'और वो दूर कोने में कुर्सी पर बैठा है।', 'l3a': 'दरवाज़ा बंद है,', 'l3b': 'खिड़कियाँ बंद हैं।', 'l4': 'चादर नीचे गिर जाती है।', 'l5a': 'फिर पलंग सरकता है,', 'l5b': 'कमरे के बीच तक।', 'l6a': 'और फिर आठ साल का वो लड़का', 'l6b': 'बिस्तर से ऊपर उठता है,', 'l6c': 'हवा में,', 'l6d': 'और धीरे से ज़मीन पर रख दिया जाता है।', 'l7': 'लड़का कहता है, उसे एक हाथ महसूस हुआ।', 'l8a': 'ऐसा हाथ,', 'l8b': 'जो दिखता नहीं।', 'l9': 'ये किसी फ़िल्म का सीन नहीं है।', 'l10': 'ये बात उस आदमी ने अपने नाम के साथ लंदन की एक मशहूर पत्रिका को लिखकर भेजी थी।', 'l11': 'वो तो ये मानकर गया था कि घरवालों को धोखा हुआ है।', 'l12a': 'अब बताओ,', 'l12b': 'उस कुर्सी पर अगर तुम होते,', 'l12c': 'तो बैठे रहते,', 'l12d': 'या भाग जाते?'}
JOINS = {15: 'fade out 53.3 to 54', 16: 'fade in 54 to 54.7', 19: 'watch melts into watch, 0.8 s', 22: 'smash cut to black', 23: 'title fades in and out'}
def check():
    import json, os, re
    here = os.path.dirname(os.path.abspath(__file__)); a = open(f'{here}/scene.js').read(); cuts = json.loads(re.search(r'CUT = (\[.*?\]);', a)[1]); assert cuts == CUT, 'cuts differ from scene.js'
    script = ' '.join(open(f'{here}/../script.txt').read().split('\n')[:12]); n = lambda s: re.sub(r'\s+', ' ', s).strip(); assert n(' '.join(TEXT.values())) == n(script), 'words differ from the approved script'
    k = list(SAY); out = []
    for i, q in enumerate(k):
        s = SAY[q]; e = s + TAKE[q][1] - TAKE[q][0]; sh = max(j for j, c in enumerate(CUT) if c <= s) + 1; gap = (SAY[k[i + 1]] if i + 1 < len(k) else 85.3) - e; assert gap > .1, (q, 'runs into the next line'); out.append((q, round(s, 2), round(e, 2), sh, e > CUT[sh], round(gap, 2)))
    return out
if __name__ == '__main__':
    for r in check(): print(*r)
