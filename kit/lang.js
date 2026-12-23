// Languages: what the captions, the word timer, the script check and the lip sync need to know about a language.
// English is the default. A Hindi Short has `videos/<slug>/lang.txt` holding `hi`; its script.txt is Hinglish (Hindi in English
// letters). tools/asr_words.py and tools/words.mjs then mark words.js (`WORDS.lang = 'hi'`), so scenes need no setting.
// No imports: Node tools load this file too. Guide: guide/hindi.md.

/** Hinglish small words. Captions never leave these alone: postpositions and verb endings ride with the word before, the rest with the word after. */
export const HI = {
  back: new Set('ka ke ki ko se mein par pe ne tak hi bhi to na hai hain ho hoon tha thi the ji wala wali wale raha rahi rahe gaya gayi gaye diya di diye liya li liye'.split(' ')),
  compound: new Set('neeche upar andar bahar paas saath liye baad pehle saamne peeche beech baare bina'.split(' ')),   // after ke / ki / se: "rocket ke neeche"
  forward: new Set('ek ye yeh wo woh is us in un iska iski iske uska uski uske apna apni apne mera meri mere tera teri tere hamara hamari tumhara aapka har koi kisi jo jab aur ya lekin magar phir bas itna itni itne'.split(' ')),
};

/** Syllables of a word as it is said. lang 'hi' = Hinglish spelling: every vowel group counts, also a final e ("neeche" = 2). */
export function syllables(word, lang = 'en') {
  if (lang !== 'hi') return english(word);
  const t = String(word).toLowerCase().replace(/[^a-z0-9]/g, ''), v = t.match(/aa|ai|au|ee|ei|oo|ou|[aeiou]/g) || [];
  if (/^\d+$/.test(t)) return hindiNumber(+t);
  return Math.max(1, v.length + (t.match(/\d+/g) || []).reduce((a, d) => a + hindiNumber(+d), 0));
}
function hindiNumber(x) {                        // teen = 1, pachaas = 2, teen sau = 2, teen lakh = 2
  if (x < 11) return 1;
  if (x < 100) return x % 10 === 0 ? 2 : 2.5;
  for (const [n, s] of [[1e7, 2], [1e5, 1], [1e3, 2], [100, 1]]) if (x >= n) {
    if (n === 1e3 && x >= 1100 && x < 2000) return hindiNumber(Math.floor(x / 100)) + 1 + (x % 100 ? hindiNumber(x % 100) : 0);   // 1945 = unnees sau paintalees
    return hindiNumber(Math.floor(x / n)) + s + (x % n ? hindiNumber(x % n) : 0);
  }
  return 1;
}
function english(w) {                             // numbers read out: 300,000 = three hundred thousand
  const t = String(w).toLowerCase().replace(/[^a-z0-9]/g, '');
  if (/^\d+$/.test(t)) return numSyl(+t);
  let x = t.replace(/\d/g, '');
  if (x.length > 3) x = x.replace(/([^aeiouy])e$/, '$1').replace(/es$/, (m, o, w) => (/(?:[csxzg]|[cs]h)es$/.test(w) ? 'es' : '')).replace(/([^td])ed$/, '$1');
  const v = (x.replace(/^y/, '').match(/[aeiouy]+/g) || []).length + (/[^aeiouy]le$/.test(t) && t.length > 3 ? 1 : 0);
  return Math.max(1, v) + (t.match(/\d+/g) || []).reduce((a, d) => a + numSyl(+d), 0);
}
function numSyl(x) {
  const small = [1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 3, 1, 2, 2, 2, 2, 3, 2, 2];
  if (x < 20) return small[x];
  if (x < 100) return 2 + (x % 10 ? small[x % 10] : 0);
  if (x < 1000) return small[Math.floor(x / 100)] + 2 + (x % 100 ? numSyl(x % 100) : 0);
  if (x < 1e6) return numSyl(Math.floor(x / 1000)) + 2 + (x % 1000 ? numSyl(x % 1000) : 0);
  return numSyl(Math.floor(x / 1e6)) + 2 + (x % 1e6 ? numSyl(x % 1e6) : 0);
}

/**
 * Lip sync for a quoted line, words a..b (indices, both included): [[film seconds, face], ...] with the mouth open once per
 * syllable and shut between them. `special` = { wordIndex: face } for stressed words. The language comes from words.lang.
 */
export function lipKeys(words, a, b, { open = 'talk', shut = 'talkM', special = {}, duty = 0.64 } = {}) {
  const out = [];
  for (let i = a; i <= b; i++) {
    const w = words[i], next = words[i + 1], end = Math.min(w.end, next ? next.start : w.end), len = Math.max(0.05, end - w.start);
    const n = Math.max(1, Math.min(Math.round(syllables(w.w, words.lang)), Math.floor(len / 0.1)));      // never faster than 10 a second
    for (let k = 0; k < n; k++) { const s = w.start + (len * k) / n; out.push([+s.toFixed(3), special[i] || open], [+(s + (len / n) * duty).toFixed(3), shut]); }
  }
  return out;
}

/** Caption groups for Hinglish: at most 3 words and 16 letters, never across punctuation. `words`: [{ w, start, end }]. */
export function hinglishGroups(words, { maxWords = 3, maxChars = 16 } = {}) {
  const norm = (i) => words[i].w.toLowerCase().replace(/[^a-z0-9]/g, ''), ends = (i) => /[.,!?;:।—–][)"'”’]*$/.test(words[i].w);
  const len = (g) => g.map((k) => words[k].w).join(' ').length, dur = (i) => (words[i].end ?? words[i].start + 0.3) - words[i].start;
  const groups = []; let pending = [];
  words.forEach((x, i) => {
    const n = norm(i), prev = groups[groups.length - 1], tail = prev && prev[prev.length - 1];
    const rides = (HI.back.has(n) && dur(i) < 0.45) || (HI.compound.has(n) && prev && ['ke', 'ki', 'se'].includes(norm(tail)));
    if (!pending.length && prev && rides && !ends(tail) && prev.length < maxWords && len([...prev, i]) <= maxChars) { prev.push(i); return; }
    let cur = [...pending, i];
    if (pending.length && len(cur) > maxChars) { groups.push(pending); pending = []; cur = [i]; }
    if (HI.forward.has(n) && !ends(i) && dur(i) < 0.35 && cur.length < maxWords && len(cur) < maxChars - 2 && i + 1 < words.length) { pending = cur; return; }
    groups.push(cur); pending = [];
  });
  if (pending.length) groups.push(pending);
  return groups;
}
