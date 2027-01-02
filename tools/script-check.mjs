#!/usr/bin/env node
// Check a narration against the house storytelling style (SCRIPT_GENERATOR.md).
//   node tools/script-check.mjs videos/<slug>            reads script.txt (and title.txt if present)
//   node tools/script-check.mjs path/to/script.txt [--title "Why Sailors Carried Storm Oil"] [--wpm 210] [--max 60]
// Hindi: a folder with lang.txt = hi (or --lang hi) is checked as Devanagari Hindi (guide/hindi.md).
// Horror: a folder with genre.txt = horror (or --genre horror) is checked against guide/horror.md instead of the explainer rules.
// English (Story Not Heard): also the channel's own checks from the 2 Jan 2027 report (channels/english/RULES.md E11-E13), ask.json among them.
// Prints PASS / WARN / FAIL per rule and a one-line summary. Exit code 1 when anything FAILs.
import fs from 'node:fs';
import path from 'node:path';
import { syllables } from '../kit/lang.js';

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf(`--${k}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const target = argv.find((a) => !a.startsWith('--') && argv[argv.indexOf(a) - 1] !== '--title' && argv[argv.indexOf(a) - 1] !== '--wpm' && argv[argv.indexOf(a) - 1] !== '--lang' && argv[argv.indexOf(a) - 1] !== '--max' && argv[argv.indexOf(a) - 1] !== '--genre' && argv[argv.indexOf(a) - 1] !== '--sps');
if (!target) { console.error('usage: node tools/script-check.mjs videos/<slug> | script.txt [--title "..."] [--wpm 210]'); process.exit(2); }
const isDir = fs.existsSync(target) && fs.statSync(target).isDirectory();
const scriptPath = isDir ? path.join(target, 'script.txt') : target;
if (!fs.existsSync(scriptPath)) { console.error(`no script at ${scriptPath}`); process.exit(2); }
const titlePath = isDir ? path.join(target, 'title.txt') : null;
const title = (arg('title') || (titlePath && fs.existsSync(titlePath) ? fs.readFileSync(titlePath, 'utf8') : '')).trim().split('\n')[0].normalize('NFC');
const langFile = path.join(isDir ? target : path.dirname(target), 'lang.txt');
const HI = (arg('lang') || (fs.existsSync(langFile) ? fs.readFileSync(langFile, 'utf8') : 'en')).trim().toLowerCase() === 'hi';
const genreFile = path.join(isDir ? target : path.dirname(target), 'genre.txt');
const HORROR = (arg('genre') || (fs.existsSync(genreFile) ? fs.readFileSync(genreFile, 'utf8') : '')).trim().toLowerCase() === 'horror';
// what each house rule looks for, per language
const RX = HI ? {
  contrast: /नहीं.*बल्कि|—|–| - |क्यों|लेकिन|मगर|ताकि|बचाने|रोकने/, see: /असल में|दरअसल|देखो|देखिए/, seeName: '"असल में"',
  real: /सच में|सचमुच|\d|सौ|हज़ार|लाख|करोड़/, like: /(ऐसा|वैसा|बिल्कुल|मानो).*(जैसे|जैसा|जैसी)|की तरह/, likeName: '"ये ऐसा है जैसे …"',
  number: /\d|सौ|हज़ार|लाख|करोड़|दुगना|दुगने|आधा|आधे|दर्जन/,
} : {
  contrast: /\bnot\b[^.]*\bbut\b|—|–| - |\binstead\b|\bjust to\b|\bto stop\b|\bto save\b|\bwhy\b/i, see: /\byou see\b/i, seeName: '"You see"',
  real: /\breally\b|\bactually\b|\d|\bin \d{4}\b/i, like: /\bit'?s like\b|\bit is like\b|\bit'?s just like\b/i, likeName: '"It\'s like …"',
  number: /\d|\b(hundred|thousand|million|billion|dozen|twice|half)\b/i,
};
// heavy or Sanskrit words a viewer would not say aloud (user, 23 Dec 2026) -> the everyday word
const HARD = Object.fromEntries('परंतु:लेकिन परन्तु:लेकिन किंतु:लेकिन किन्तु:लेकिन यद्यपि:हालाँकि अत्यंत:बहुत अत्यधिक:बहुत अधिक:ज़्यादा केवल:सिर्फ़ एवं:और तथा:और अथवा:या तत्पश्चात:फिर पश्चात:बाद वास्तव:असल आश्चर्य:हैरानी आश्चर्यचकित:हैरान अद्भुत:कमाल प्रयास:कोशिश सहायता:मदद प्रतीक्षा:इंतज़ार क्रोध:गुस्सा क्रोधित:गुस्सा भयभीत:डरा निर्णय:फ़ैसला प्रारंभ:शुरू आरंभ:शुरू समाप्त:ख़त्म आवश्यक:ज़रूरी कठिन:मुश्किल नेत्र:आँख वृक्ष:पेड़ गृह:घर मित्र:दोस्त शत्रु:दुश्मन पुस्तक:किताब उपयोग:इस्तेमाल व्यक्ति:आदमी वर्ष:साल चिकित्सक:डॉक्टर विमान:जहाज़ अग्नि:आग वायु:हवा प्रकाश:रोशनी ध्वनि:आवाज़ भूमि:ज़मीन आकाश:आसमान मृत्यु:मौत जीवित:ज़िंदा प्रतिदिन:रोज़ शीघ्र:जल्दी विश्वास:भरोसा स्थान:जगह दृश्य:नज़ारा ज्ञात:पता प्राप्त:मिला प्रश्न:सवाल उत्तर:जवाब विशाल:बड़ा'.normalize('NFC').split(' ').map((p) => p.split(':')));
const US_UNITS = Object.fromEntries('गैलन:लीटर मील:किलोमीटर माइल:किलोमीटर फ़ुट:मीटर फुट:मीटर फ़ीट:मीटर फीट:मीटर इंच:सेंटीमीटर यार्ड:मीटर पाउंड:किलो औंस:ग्राम फ़ैरनहाइट:सेल्सियस फारेनहाइट:सेल्सियस'.normalize('NFC').split(' ').map((p) => p.split(':')));
const WPM = parseFloat(arg('wpm', '210'));
const SPS = parseFloat(arg('sps', HORROR ? '5.4' : '4.6'));                                                  // Hindi: syllables a second, from the first real take with its pauses trimmed (milk packet, 23 Dec 2026: 271 in 58.6 s; as recorded 3.9)
const MAX = arg('max') ? parseFloat(arg('max')) : HORROR ? 55 : null;          // --max 60: the Short must run under this many seconds

const lines = fs.readFileSync(scriptPath, 'utf8').normalize('NFC').split('\n').map((l) => l.trim()).filter(Boolean);
const words = (s) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
const nWords = lines.reduce((a, l) => a + words(l).length, 0), seconds = HI && !arg('wpm') ? lines.reduce((a, l) => a + words(l).reduce((b, w) => b + syllables(w, 'hi'), 0), 0) / SPS : (nWords / WPM) * 60;
const pace = HI && !arg('wpm') ? `${SPS} syllables/s` : `${WPM} wpm`;
const text = lines.join(' ');
const lower = (s) => s.toLowerCase();
const STOP = new Set('about above after again against their there these those which while would could should where when with without from into onto over under every still just like then than that this they them what your yours have has had were been being because before both down even into most much only other same some such very will next door rival hero boss'.split(' '));
const HI_STOP = new Set('उसके उसकी उसका इसके इसकी इसका अपने अपनी अपना करता करती करते रहा रही रहे जैसे लेकिन बल्कि वैसे वही यही सिर्फ़ फिर अभी में नीचे ऊपर अंदर साथ लिए हैं और एक नहीं'.normalize('NFC').split(' '));
const content = (s) => HI ? new Set(s.split(/[^\p{L}\p{M}]+/u).filter((w) => w.length >= 3 && !HI_STOP.has(w))) : new Set(lower(s).replace(/[^a-z\s'-]/g, ' ').split(/\s+/).map((w) => w.replace(/'s$/, '').replace(/^['-]+|['-]+$/g, '')).filter((w) => w.length >= 4 && !STOP.has(w)).map((w) => w.replace(/(es|s)$/, '')));

const out = [];
const add = (level, rule, detail) => out.push({ level, rule, detail });

// length
const EN = !HI && !HORROR;      // the English channel: 65-78 s in the finished film (E2)
const lo = MAX ? MAX * 0.75 : EN ? 62 : 55, hi = MAX ? MAX : EN ? 74 : 70, aim = MAX ? `under ${MAX} s (about ${Math.round(MAX * 0.75 * WPM / 60)}–${Math.round(MAX * 0.95 * WPM / 60)} words)` : HI ? '55–70 s' : '225–250 words, 65–78 s as finished';
if (HI) {
  const latin = [...new Set((text.match(/[A-Za-z]+/g) || []))];
  if (latin.length) add('FAIL', 'letters', `write Hindi in Devanagari, English words too: ${latin.slice(0, 8).join(' ')}`); else add('PASS', 'letters', 'all Devanagari');
  const tokens = `${text} ${title}`.split(/[^\p{L}\p{M}]+/u);
  const us = [...new Set(tokens.filter((w) => Object.hasOwn(US_UNITS, w)))];
  if (us.length) add('FAIL', 'units', `US units: ${us.map((w) => `${w} -> ${US_UNITS[w]}`).join(', ')} (convert the number too)`); else add('PASS', 'units', 'no US units');
  if (tokens.includes('गैस')) add('WARN', 'petrol', 'गैस: if it means vehicle fuel, write पेट्रोल');
  const hard = [...new Set(`${text} ${title}`.split(/[^\p{L}\p{M}]+/u).filter((w) => Object.hasOwn(HARD, w)))];
  if (hard.length) add('FAIL', 'easy words', hard.map((w) => `${w} -> ${HARD[w]}`).join(', ')); else add('PASS', 'easy words', 'no heavy words from the list (still read it aloud yourself)');
}
const report = () => {
  for (const r of out) console.log(`${r.level.padEnd(4)}  ${r.rule.padEnd(15)} ${r.detail}`);
  const f = out.filter((r) => r.level === 'FAIL').length, w = out.filter((r) => r.level === 'WARN').length, lk = out.filter((r) => r.level === 'LOOK').length;
  console.log(`\n${f ? 'FAIL' : w ? 'OK with warnings' : 'PASS'}: ${out.length - f - w - lk} pass, ${w} warn, ${f} fail · ${nWords} words · ≈${seconds.toFixed(0)} s`);
  process.exit(f ? 1 : 0);
};
if (HORROR) horror();

if (seconds > hi + (MAX ? 0 : 5) || seconds < lo - 5) add('FAIL', 'length', `${nWords} words ≈ ${seconds.toFixed(0)} s at ${pace} (aim ${aim})`);
else if (seconds < lo || seconds > hi) add('WARN', 'length', `${nWords} words ≈ ${seconds.toFixed(0)} s (aim ${aim})`);
else add('PASS', 'length', `${nWords} words ≈ ${seconds.toFixed(0)} s at ${pace}`);
// lines
if (lines.length < (MAX && MAX <= 60 ? 10 : 12) || lines.length > 20) add('WARN', 'lines', `${lines.length} lines (aim ${MAX && MAX <= 60 ? '11–15' : '13–18'}, one sentence each)`); else add('PASS', 'lines', `${lines.length} lines`);
const long = lines.map((l, i) => [i + 1, words(l).length]).filter(([, n]) => n > 28);
if (long.length) add('FAIL', 'line length', `over 28 words: ${long.map(([i, n]) => `line ${i} (${n})`).join(', ')}`);
else add('PASS', 'line length', `longest line ${Math.max(...lines.map((l) => words(l).length))} words`);
// hook
const hook = lines[0] || '', hookW = words(hook).length;
const contrast = RX.contrast.test(hook);
if (hookW > 30) add('FAIL', 'hook', `line 1 is ${hookW} words: the odd act must land in the first 3 s`);
else if (!contrast) add('WARN', 'hook', 'line 1 has no contrast or mystery ("— not to X, but to Y")');
else add('PASS', 'hook', `${hookW} words with a contrast`);
// mockery: a quoted line in the first five lines
const quoteRe = /["“][^"”]{6,}["”]/;
const mockAt = lines.slice(0, 5).findIndex((l) => quoteRe.test(l));
if (mockAt < 0) add('FAIL', 'mockery', 'no quoted mockery in lines 1–5 (the mocker\'s own words)'); else add('PASS', 'mockery', `quoted on line ${mockAt + 1}`);
// "You see" twice: stakes and the real fact
const ys = lines.map((l, i) => [i + 1, l]).filter(([, l]) => RX.see.test(l));
if (ys.length === 0) add('FAIL', RX.seeName, 'missing: one for the stakes, one for the real fact');
else if (ys.length === 1) add('WARN', RX.seeName, `once (line ${ys[0][0]}); the house style uses it for the stakes and again for the real fact`);
else add('PASS', RX.seeName, `lines ${ys.map(([i]) => i).join(', ')}`);
const factLine = ys.length ? ys[ys.length - 1][1] : '';
if (factLine && !RX.real.test(factLine)) add('WARN', 'real fact', `the last ${RX.seeName} line should state the true claim ("${HI ? '…sach mein…' : '…really…'}", a number or a year)`);
else if (factLine) add('PASS', 'real fact', factLine.length > 90 ? factLine.slice(0, 87) + '…' : factLine);
// simple picture
let likeAt = lines.findIndex((l) => RX.like.test(l));
if (likeAt < 0 && !HI) { const half = Math.floor(lines.length / 2); const k = lines.slice(half).findIndex((l) => /\blike an? \b/i.test(l)); if (k >= 0) likeAt = half + k; }
if (likeAt < 0) add('WARN', 'simple picture', `no ${RX.likeName} comparison a child gets`);
else add('PASS', 'simple picture', `line ${likeAt + 1}`);
// numbers
if (!RX.number.test(text)) add('WARN', 'number', 'no number: the mockery or fact line should land on a real figure'); else add('PASS', 'number', 'present');
// running gag returns in the last line
const last = lines[lines.length - 1] || '', lastC = content(last);
const early = lines.slice(1, Math.ceil(lines.length / 2));
const shared = [...new Set(early.flatMap((l) => [...content(l)].filter((w) => lastC.has(w))))];
if (!shared.length) add('WARN', 'running gag', 'the last line shares no object with the first half: bring the taunt object back');
else add('PASS', 'running gag', `last line brings back: ${shared.slice(0, 4).join(', ')}`);
// tense: past-tense verbs in the story (skip line 1 and "You see" fact lines)
const story = lines.slice(1).filter((l) => !/\byou see\b/i.test(l)).join(' ');
const past = HI ? (lines.slice(1).filter((l) => !RX.see.test(l)).join(' ').split(/[^\p{L}\p{M}]+/u).filter((w) => w === 'था' || w === 'थी')) : (story.match(/\b[a-z]{3,}ed\b/gi) || []).filter((w) => !/^(need|speed|seed|feed|bleed|breed|bred|red|bed|shed|hundred|naked|wicked|sacred|tired|scared|bored|excited|worried|surprised|shocked|stunned|armed|crowded|hooked|soaked|flooded|ringed|loaded|bearded|horned|winged|dried|used)$/i.test(w));
if (past.length > 5) add('WARN', 'present tense', `${past.length} past-tense verbs in the story (${[...new Set(past)].slice(0, 6).join(', ')}); tell the action in the present`);
else add('PASS', 'present tense', past.length ? `${past.length} past forms` : 'story in the present');
// exclamations
const ex = (text.match(/!/g) || []).length;
if (ex === 0) add('WARN', 'energy', 'no exclamation: the mockery or the "literally" line usually has one'); else if (ex > 4) add('WARN', 'energy', `${ex} exclamations: keep one or two`); else add('PASS', 'energy', `${ex} exclamation${ex > 1 ? 's' : ''}`);
// title
if (!title) add('WARN', 'title', 'no title.txt (write five titles, save the chosen one)');
else {
  const tw = words(title).length, pattern = /^(why|how)\b/i.test(title) || /^the\b.+\b(that|who|which)\b/i.test(title);
  if (!pattern) add('WARN', 'title', `"${title}" is not a house pattern (Why ___ / How ___ / The ___ That/Who ___)`);
  else if (tw < 4 || tw > 8) add('WARN', 'title', `"${title}" is ${tw} words (aim 4–8)`);
  else add('PASS', 'title', `"${title}"`);
}

if (EN) english();
report();

// Story Not Heard, from the numbers of 44 videos (channels/english/RULES.md E11 to E13)
function english() {
  const first = words(hook).slice(0, 6).join(' ');
  if (/\b1\d{3}\b|\b20\d{2}\b/.test(first)) add('FAIL', 'no year first', `"${first} ...": open with the person and what they do; the year goes in the "You see" fact (E11)`);
  else add('PASS', 'no year first', `"${first} ..."`);
  let n = 0; const at = lines.map((l) => { const t = (n / 200) * 60; n += words(l).length; return t; });      // about 200 words a minute in the finished films
  const mid = lines.map((l, i) => i).filter((i) => i && at[i] < 20);
  add('LOOK', '5 to 20 s', mid.map((i) => `${at[i].toFixed(0)} s: ${words(lines[i]).slice(0, 7).join(' ')} ...`).join(' | ') + '  Is there trouble or a new question by 10 s, and something new in each line? (E11)');
  const lastW = words(last).length; add('LOOK', 'last line', `${lastW} words, about ${((lastW / 200) * 60).toFixed(1)} s (a "short gag" film: 12 words or fewer, E13)`);
  // the like button: ask.json = { kind, word, text } or a list
  const f = path.join(isDir ? target : path.dirname(target), 'ask.json');
  if (!fs.existsSync(f)) return add('FAIL', 'like button', 'no ask.json: {"kind": "like", "word": <index of the word it pops up on>, "text": "Like if ..."} (E12)');
  let asks; try { asks = [JSON.parse(fs.readFileSync(f, 'utf8'))].flat(); } catch (e) { return add('FAIL', 'like button', `ask.json: ${e.message}`); }
  const likes = asks.filter((a) => a.kind === 'like'), subs = asks.filter((a) => a.kind === 'subscribe'), all = words(text), secs = all.length / 200 * 60;
  if (likes.length !== 1 || subs.length > 1 || likes.length + subs.length !== asks.length) return add('FAIL', 'like button', 'exactly one "like", and at most one "subscribe"');
  for (const a of asks) {
    const name = `${a.kind} button`, bad = [], k = a.word, where = k / all.length;
    if (!Number.isInteger(k) || k < 0 || k >= all.length) { add('FAIL', name, `word ${k}: the script has words 0 to ${all.length - 1}`); continue; }
    if (!a.text || words(a.text).length > 6 || a.text.length > 26) bad.push('text: 1 to 6 words, at most 26 letters');
    if (a.kind === 'like') {
      if (where < 0.4 || where > 0.75) bad.push(`at ${Math.round(where * 100)}%: keep it between 40% and 75%`);
      if (ys.length > 1) { const fact = lines.slice(0, ys[ys.length - 1][0] - 1).reduce((s, l) => s + words(l).length, 0); if ((fact - k) * 0.3 < 2.4) bad.push('it must be gone before the last "You see" fact starts'); }
    } else if (where < 0.9) bad.push('only over the last line');
    add(bad.length ? 'FAIL' : 'PASS', name, bad.length ? bad.join('; ') : `"${a.text}" on "${all[k]}", ${Math.round(where * 100)}%, about ${(where * secs).toFixed(0)} s`);
  }
}

// horror Shorts (guide/horror.md): no explainer rules; length, hook, few "you" words, a loop and a checked logic table
function horror() {
  const secs = (l) => (HI && !arg('wpm') ? words(l).reduce((b, w) => b + syllables(w, 'hi'), 0) / SPS : (words(l).length / WPM) * 60);
  const wf = isDir ? path.join(target, 'words.json') : '', rec = wf && fs.existsSync(wf) ? JSON.parse(fs.readFileSync(wf, 'utf8')) : null, took = rec && rec.length === nWords ? rec[rec.length - 1].end : null;
  if (took) add(took > MAX ? 'WARN' : 'PASS', 'length', `recorded: ${took.toFixed(1)} s${took > MAX ? `, over ${MAX} s (the take decides)` : ''}`);
  else add(seconds > MAX ? 'FAIL' : seconds < 30 ? 'WARN' : 'PASS', 'length', `${nWords} words ≈ ${seconds.toFixed(0)} s at ${pace} (under ${MAX} s)`);
  add(lines.length < 8 || lines.length > 16 ? 'WARN' : 'PASS', 'lines', `${lines.length} lines (aim 10–14)`);
  const long = lines.map((l, i) => [i + 1, words(l).length]).filter(([, n]) => n > 24);
  add(long.length ? 'WARN' : 'PASS', 'line length', long.length ? `long to say: ${long.map(([i, n]) => `line ${i} (${n} words)`).join(', ')}` : 'all 24 words or fewer');
  const h = secs(lines[0] || '');
  add(h > 7 ? 'FAIL' : h > 4.5 ? 'WARN' : 'PASS', 'hook', `line 1 ≈ ${h.toFixed(1)} s (the wrong thing must be clear in the first 3 s)`);
  if (HI) {
    const you = new Set('आप आपको आपका आपकी आपके तुम तुम्हें तुमको तुम्हारा तुम्हारी तुम्हारे तू तुझे तुझको तेरा तेरी तेरे'.normalize('NFC').split(' '));
    const found = lines.map((l, i) => [i + 1, l.replace(/["“][^"”]*["”]/g, ' ').replace(/अपने[ -]आप/g, ' ').split(/[^\p{L}\p{M}]+/u).filter((w) => you.has(w))]).filter(([, w]) => w.length);
    add(found.length > 3 ? 'WARN' : 'PASS', '"you" words', found.length ? `${found.map(([i, w]) => `line ${i}: ${w.join(' ')}`).join(', ')}${found.length > 3 ? ' (a few are enough)' : ''}; no label on screen` : 'none outside quotes');
  }
  const end = lines[lines.length - 1] || '';
  add(/[.!?।…]["”’)]*$/.test(end) ? 'WARN' : 'PASS', 'loop', /[.!?।…]["”’)]*$/.test(end) ? 'the last line stops: it should run on into line 1' : 'the last line is left open (read it together with line 1)');
  if (!title) add('WARN', 'title', 'no title.txt'); else add(/[\u0900-\u097F]/.test(title) || words(title).length < 2 || words(title).length > 8 ? 'FAIL' : 'PASS', 'title', `"${title}" (English, 2–8 words)`);
  const lf = path.join(isDir ? target : path.dirname(target), 'logic.md');
  if (!fs.existsSync(lf)) { add('FAIL', 'logic table', 'no logic.md: write one row for every line before showing the script'); report(); }
  const logic = fs.readFileSync(lf, 'utf8'), rows = logic.split('\n').filter((l) => /^\|\s*\d+\s*\|/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  const bad = lines.map((_, i) => i + 1).filter((n) => { const r = rows.find((c) => +c[0] === n); return !r || r.length < 5 || r.some((c) => !c || c === '...'); });
  add(bad.length || rows.length !== lines.length ? 'FAIL' : 'PASS', 'logic table', bad.length || rows.length !== lines.length ? `${rows.length} rows for ${lines.length} lines; missing or unfinished: ${bad.join(', ') || 'extra rows'}` : `every line has a row (whether it is true is for the reader)`);
  const at = (name) => { const m = logic.match(new RegExp(`^${name}:\\s*line\\s*(\\d+)`, 'im')); return m && +m[1] >= 1 && +m[1] <= lines.length ? +m[1] : null; };
  const start = (n) => lines.slice(0, n - 1).reduce((a, l) => a + secs(l), 0);
  const scare = at('First scare'), clue = at('Clue'), twist = at('Twist');
  if (!scare) add('FAIL', 'first scare', 'logic.md needs "First scare: line N"'); else add(start(scare) > 15 ? 'WARN' : 'PASS', 'first scare', `line ${scare}, at ≈ ${start(scare).toFixed(0)} s (by 15 s)`);
  if (!clue || !twist) add('FAIL', 'clue and twist', 'logic.md needs "Clue: line N" and "Twist: line N"');
  else {
    const p = start(twist) / seconds;
    add(clue < twist ? 'PASS' : 'FAIL', 'clue', `line ${clue}, before the twist on line ${twist}`);
    add(p < 0.6 || p > 0.9 ? 'WARN' : 'PASS', 'twist', `line ${twist}, ${Math.round(p * 100)}% of the way (aim 75–85%)`);
  }
  report();
}
