// Languages: what the captions, the word timer and the lip sync need to know about a language.
// English is the default. A Hindi Short has `videos/<slug>/lang.txt` holding `hi`; its script.txt is in Devanagari.
// tools/asr_words.py and tools/words.mjs then mark words.js (`WORDS.lang = 'hi'`), so scenes need no setting.
// No imports: Node tools load this file too. Guide: guide/hindi.md.
const set = (s) => new Set(s.normalize('NFC').split(' '));

/** Hindi small words. Captions never leave these alone: postpositions and verb endings ride with the word before, the rest with the word after. */
export const HI = {
  back: set('का के की को से में पर पे ने तक ही भी तो ना है हैं हूँ हो था थी थे जी वाला वाली वाले रहा रही रहे गया गयी गई गए गये दिया दी दिए लिया ली लिए'),
  compound: set('नीचे ऊपर अंदर बाहर पास साथ लिए बाद पहले सामने पीछे बीच बारे बिना'),   // after के / की / से: "रॉकेट के नीचे"
  forward: set('एक ये यह वो वह उस इस उन इन इसका इसकी इसके उसका उसकी उसके अपना अपनी अपने मेरा मेरी मेरे तेरा तेरी तेरे हमारा हमारी तुम्हारा आपका हर कोई किसी जो जब और या लेकिन मगर फिर बस इतना इतनी इतने'),
};
const bare = (w) => String(w).normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]/gu, '');

/** Syllables of a word as it is said. lang 'hi' = a Devanagari word (or digits). */
export function syllables(word, lang = 'en') {
  if (lang !== 'hi') return english(word);
  const t = bare(word).normalize('NFD');
  if (/^\d+$/.test(t)) return hindiNumber(+t);
  // one unit per vowel: [true when it is the unwritten "a" after a consonant]
  const u = [];
  for (const m of t.matchAll(/([क-ह])़?(्|[ा-ौॅॉ])?|[अ-औऑऍ]/g)) if (m[2] !== '्') u.push(Boolean(m[1]) && !m[2]);
  let n = u.length;
  if (n > 1 && u[n - 1]) { n--; u.pop(); }                                  // the last "a" is silent: घर = ghar
  for (let i = 1; i < u.length - 1; i++) if (u[i] && !u[i + 1]) { n--; i++; }   // and often one in the middle: करता = kar-taa
  return Math.max(1, n);
}
function hindiNumber(x) {                        // तीन = 1, पचास = 2, तीन सौ = 2, तीन लाख = 2
  if (x < 11) return 1;
  if (x < 100) return x % 10 === 0 ? 2 : 2.5;
  for (const [n, s] of [[1e7, 2], [1e5, 1], [1e3, 2], [100, 1]]) if (x >= n) {
    if (n === 1e3 && x >= 1100 && x < 2000) return hindiNumber(Math.floor(x / 100)) + 1 + (x % 100 ? hindiNumber(x % 100) : 0);   // 1945 = उन्नीस सौ पैंतालीस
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

/** Caption groups for Hindi: at most 3 words and 16 characters, never across punctuation. `words`: [{ w, start, end }]. */
export function hindiGroups(words, { maxWords = 3, maxChars = 16 } = {}) {
  const norm = (i) => bare(words[i].w), ends = (i) => /[.,!?;:।—–][)"'”’]*$/.test(words[i].w);
  const len = (g) => g.map((k) => words[k].w).join(' ').length, dur = (i) => (words[i].end ?? words[i].start + 0.3) - words[i].start;
  const groups = []; let pending = [];
  words.forEach((x, i) => {
    const n = norm(i), prev = groups[groups.length - 1], tail = prev && prev[prev.length - 1];
    const rides = (HI.back.has(n) && dur(i) < 0.45) || (HI.compound.has(n) && prev && ['के', 'की', 'से'].includes(norm(tail)));
    if (!pending.length && prev && rides && !ends(tail) && prev.length < maxWords && len([...prev, i]) <= maxChars) { prev.push(i); return; }
    let cur = [...pending, i];
    if (pending.length && len(cur) > maxChars) { groups.push(pending); pending = []; cur = [i]; }
    if (HI.forward.has(n) && !ends(i) && dur(i) < 0.35 && cur.length < maxWords && len(cur) < maxChars - 2 && i + 1 < words.length) { pending = cur; return; }
    groups.push(cur); pending = [];
  });
  if (pending.length) groups.push(pending);
  return groups;
}
