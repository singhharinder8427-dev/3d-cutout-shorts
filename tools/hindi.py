"""Match the words heard in a Hindi voice take to the Devanagari script by sound (numbers may be digits on either side). Used by asr_words.py; see guide/hindi.md."""
import re, unicodedata

CONS = {'क': 'k', 'ख': 'k', 'ग': 'g', 'घ': 'g', 'ङ': 'n', 'च': 'C', 'छ': 'C', 'ज': 'j', 'झ': 'j', 'ञ': 'n', 'ट': 't', 'ठ': 't', 'ड': 'd', 'ढ': 'd', 'ण': 'n', 'त': 't', 'थ': 't', 'द': 'd', 'ध': 'd', 'न': 'n',
        'प': 'p', 'फ': 'f', 'ब': 'b', 'भ': 'b', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'ळ': 'l', 'व': 'v', 'श': 's', 'ष': 's', 'स': 's', 'ह': 'h'}
VOW = {'अ': 'a', 'आ': 'a', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u', 'ऋ': 'ri', 'ए': 'e', 'ऐ': 'e', 'ओ': 'o', 'औ': 'o', 'ऑ': 'o', 'ऍ': 'e',
       'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri', 'े': 'e', 'ै': 'e', 'ो': 'o', 'ौ': 'o', 'ॉ': 'o', 'ॅ': 'e'}
UNITS = ('zero ek do teen char paanch chhe saat aath nau das gyarah barah terah chaudah pandrah solah satrah atharah unnees bees ikkees baees teis chaubees pachchees chhabbees sattaees atthaees untees tees '
         'ikattees battees taintees chauntees paintees chhattees saintees adtees untaalees chaalees iktaalees bayaalees taintaalees chavaalees paintaalees chhiyaalees saintaalees adtaalees unchaas pachaas ikyaavan baavan '
         'tirpan chauvan pachpan chhappan sattaavan atthaavan unsath saath iksath baasath tirsath chausath painsath chhiyaasath sadsath adsath unhattar sattar ikhattar bahattar tihattar chauhattar pachhattar chhihattar '
         'sathattar athhattar unaasi assi ikyaasi bayaasi tiraasi chauraasi pachaasi chhiyaasi sataasi athaasi navaasi nabbe ikyaanve baanve tiraanve chauraanve pachaanve chhiyaanve sattaanve atthaanve ninyaanve').split()
assert len(UNITS) == 100

def say(n):
    if n < 100: return UNITS[n]
    for v, name in ((10**7, 'karod'), (10**5, 'laakh'), (1000, 'hazaar'), (100, 'sau')):
        if n >= v: return f'{say(n // v)} {name}' + (f' {say(n % v)}' if n % v else '')

def number_readings(t):
    d = re.sub(r'[,\s]', '', t)
    if not re.fullmatch(r'\d{1,9}', d): return []
    n = int(d); out = [say(n)]
    if 1100 <= n < 2000: out.append(f'{UNITS[n // 100]} sau' + (f' {UNITS[n % 100]}' if n % 100 else ''))      # 1945 = unnees sau paintaalees
    return out

def deva(s):
    out, s = '', unicodedata.normalize('NFD', s)
    for x, y in (('\u0921\u093c', 'R'), ('\u0922\u093c', 'R'), ('\u093c', '')): s = s.replace(x, y)      # the two flapped r sounds; other dots do not matter here
    for i, c in enumerate(s):
        if c == 'R' or c in CONS:
            out += c if c == 'R' else CONS[c]; n = s[i + 1:i + 2]
            if n and (n in CONS or n == 'R' or n in 'ंँ'): out += 'a'       # the vowel nobody writes; cheap to miss when it is not said
        elif c in VOW: out += VOW[c]
        elif c in 'ंँ': out += 'n'
    return out

def roman(s):
    s = re.sub(r"[^a-z]", '', s.lower())
    for a, b in (('chh', 'C'), ('ch', 'C'), ('sh', 's'), ('ph', 'f'), ('th', 't'), ('dh', 'd'), ('bh', 'b'), ('kh', 'k'), ('gh', 'g'), ('jh', 'j'), ('ck', 'k'), ('q', 'k'), ('x', 'ks'), ('w', 'v'), ('z', 'j'),
                 ('ee', 'i'), ('oo', 'u'), ('ai', 'e'), ('ei', 'e'), ('ay', 'e'), ('au', 'o'), ('ou', 'o')): s = s.replace(a, b)
    s = re.sub(r'c(?=[eiy])', 's', s).replace('c', 'k'); return re.sub(r'(.)\1+', r'\1', s)

def keys(tok):
    """All ways a written word may sound, as rough letters."""
    t = tok.translate(str.maketrans('०१२३४५६७८९', '0123456789')); out = []
    m = re.fullmatch(r'\W*([\d,]*\d)\D*', t)
    if m:
        tail = re.sub(r'^[\W\d_]+', '', t); out = [roman(r) + key_word(tail) for r in number_readings(m.group(1))]
    return out or [key_word(t)]

def key_word(t): return re.sub(r'(.)\1+', r'\1', deva(t) if re.search(r'[ऀ-ॿ]', t) else roman(t))

V = set('aeiou')
def gap(c): return 0.2 if c == 'a' else 0.4 if c in V or c in 'hyn' else 1.0
def swap(a, b):
    if a == b: return 0.0
    if a in V and b in V: return 0.35
    p = {a, b}
    if p in ({'R', 'r'}, {'R', 'd'}, {'n', 'm'}, {'y', 'i'}, {'v', 'u'}, {'v', 'b'}, {'g', 'j'}, {'k', 'C'}, {'t', 'd'}, {'s', 'C'}, {'p', 'f'}, {'y', 'e'}, {'v', 'o'}): return 0.3
    return 1.2
def distance(a, b):
    """0 = same sound, about 1 = nothing in common."""
    row = [0.0]
    for c in b: row.append(row[-1] + gap(c))
    for x in a:
        new = [row[0] + gap(x)]
        for j, y in enumerate(b): new.append(min(row[j] + swap(x, y), row[j + 1] + gap(x), new[j] + gap(y)))
        row = new
    w = sum(1.0 if c not in V else 0.4 for c in a) + sum(1.0 if c not in V else 0.4 for c in b)
    return min(1.0, 2 * row[-1] / max(1.2, w))

def align(script, heard):
    """script, heard: lists of tokens. Returns [(i1, i2, j1, j2, cost)] covering both; one side may be empty (a word missing or extra)."""
    A, B = [keys(t) for t in script], [keys(t) for t in heard]; n, m = len(A), len(B); INF = 1e9
    def cost(x, y): return min(distance(''.join(p), ''.join(q)) for p in combos(x) for q in combos(y))
    def combos(l):
        out = [[]]
        for ks in l: out = [o + [k] for o in out for k in ks]
        return out
    best = [[INF] * (m + 1) for _ in range(n + 1)]; back = [[None] * (m + 1) for _ in range(n + 1)]; best[0][0] = 0.0; band = 30 + abs(n - m)
    moves = [(1, 1), (1, 0), (0, 1), (2, 1), (3, 1)] + [(1, k) for k in range(2, 8)]
    for i in range(n + 1):
        for j in range(m + 1):
            b = best[i][j]
            if b >= INF or abs(i - j) > band: continue
            for di, dj in moves:
                if i + di > n or j + dj > m: continue
                if dj > 3 and len(A[i]) == 1 and not re.search(r'\d', script[i]) and '-' not in script[i]: continue
                c = 0.62 if di == 0 or dj == 0 else cost(A[i:i + di], B[j:j + dj]) + 0.06 * (di + dj - 2)
                if di + dj > 2 and c > 0.4: continue        # several words count as one only when they really sound like it
                if b + c < best[i + di][j + dj]: best[i + di][j + dj] = b + c; back[i + di][j + dj] = (di, dj, c)
    out, i, j = [], n, m
    while i or j: di, dj, c = back[i][j]; out.append((i - di, i, j - dj, j, c)); i -= di; j -= dj
    return out[::-1]
