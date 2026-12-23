#!/usr/bin/env node
// Check a narration against the house storytelling style (SCRIPT_GENERATOR.md).
//   node tools/script-check.mjs videos/<slug>            reads script.txt (and title.txt if present)
//   node tools/script-check.mjs path/to/script.txt [--title "Why Sailors Carried Storm Oil"] [--wpm 210] [--max 60]
// Hindi: a folder with lang.txt = hi (or --lang hi) is checked as Hinglish (guide/hindi.md).
// Prints PASS / WARN / FAIL per rule and a one-line summary. Exit code 1 when anything FAILs.
import fs from 'node:fs';
import path from 'node:path';
import { syllables } from '../kit/lang.js';

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf(`--${k}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const target = argv.find((a) => !a.startsWith('--') && argv[argv.indexOf(a) - 1] !== '--title' && argv[argv.indexOf(a) - 1] !== '--wpm' && argv[argv.indexOf(a) - 1] !== '--lang' && argv[argv.indexOf(a) - 1] !== '--max');
if (!target) { console.error('usage: node tools/script-check.mjs videos/<slug> | script.txt [--title "..."] [--wpm 210]'); process.exit(2); }
const isDir = fs.existsSync(target) && fs.statSync(target).isDirectory();
const scriptPath = isDir ? path.join(target, 'script.txt') : target;
if (!fs.existsSync(scriptPath)) { console.error(`no script at ${scriptPath}`); process.exit(2); }
const titlePath = isDir ? path.join(target, 'title.txt') : null;
const title = (arg('title') || (titlePath && fs.existsSync(titlePath) ? fs.readFileSync(titlePath, 'utf8') : '')).trim().split('\n')[0];
const langFile = path.join(isDir ? target : path.dirname(target), 'lang.txt');
const HI = (arg('lang') || (fs.existsSync(langFile) ? fs.readFileSync(langFile, 'utf8') : 'en')).trim().toLowerCase() === 'hi';
// what each house rule looks for, per language
const RX = HI ? {
  contrast: /\bnahi\b.*\bbalki\b|—|–| - |\bkyun\b|\blekin\b|\bmagar\b|\btaaki\b|\bbachane\b|\brokne\b/i, see: /\basal mein\b|\bdarasal\b|\bdekho\b|\bdekhiye\b/i, seeName: '"Asal mein"',
  real: /\bsach mein\b|\bsachmuch\b|\bwaqai\b|\d/i, like: /\b(aisa|aise|waisa|waise|bilkul|maano|jaise)\b.*\b(jaise|jaisa|jaisi|ho)\b|\bki tarah\b/i, likeName: '"Ye aisa hai jaise …"',
  number: /\d|\b(sau|hazaar|lakh|crore|karod|dugna|dugne|aadha|aadhe|darjan)\b/i, title: /\b(kyun|kaise|kaun|kisne|kya)\b|^(wo|woh|ek)\b.+\b(jo|jisne|jise|jiska|jiski)\b/i, titleName: '"… kyun …" / "… kaise …" / "Wo … jo / jisne …"',
} : {
  contrast: /\bnot\b[^.]*\bbut\b|—|–| - |\binstead\b|\bjust to\b|\bto stop\b|\bto save\b|\bwhy\b/i, see: /\byou see\b/i, seeName: '"You see"',
  real: /\breally\b|\bactually\b|\d|\bin \d{4}\b/i, like: /\bit'?s like\b|\bit is like\b|\bit'?s just like\b/i, likeName: '"It\'s like …"',
  number: /\d|\b(hundred|thousand|million|billion|dozen|twice|half)\b/i, titleName: 'Why ___ / How ___ / The ___ That/Who ___',
};
// one spelling per word, so captions stay the same from Short to Short
const SPELL = { me: 'mein', mai: 'main', nahin: 'nahi', nai: 'nahi', kyu: 'kyun', kyon: 'kyun', kyunki: 'kyunki', h: 'hai', he: 'hai', hain: 'hain', hun: 'hoon', hu: 'hoon', aur: 'aur', or: 'aur', yeh: 'ye', woh: 'wo', pani: 'paani', niche: 'neeche', uper: 'upar', oopar: 'upar', bahut: 'bahut', bohot: 'bahut', bahot: 'bahut', kese: 'kaise', jese: 'jaise', ese: 'aise', phir: 'phir', fir: 'phir', admi: 'aadmi', aag: 'aag', asal: 'asal', hazar: 'hazaar', laakh: 'lakh', karod: 'crore', liye: 'liye', lie: 'liye', kiyu: 'kyun', sath: 'saath', pas: 'paas', bad: 'baad', andr: 'andar', gya: 'gaya', kr: 'kar', rha: 'raha', rhi: 'rahi', rhe: 'rahe' };
const WPM = parseFloat(arg('wpm', '210'));
const SPS = 4.8;                                                  // Hindi: syllables a second of a fast narrator (estimate; the English takes run 4.1-4.8). Set it from the first real Hindi take.
const MAX = arg('max') ? parseFloat(arg('max')) : null;          // --max 60: the Short must run under this many seconds

const lines = fs.readFileSync(scriptPath, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean);
const words = (s) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
const nWords = lines.reduce((a, l) => a + words(l).length, 0), seconds = HI && !arg('wpm') ? lines.reduce((a, l) => a + words(l).reduce((b, w) => b + syllables(w, 'hi'), 0), 0) / SPS : (nWords / WPM) * 60;
const pace = HI && !arg('wpm') ? `${SPS} syllables/s` : `${WPM} wpm`;
const text = lines.join(' ');
const lower = (s) => s.toLowerCase();
const STOP = new Set('uske uski uska iske iski iska apne apni apna karta karti karte raha rahi rahe jaise lekin balki waise wahi yahi sirf phir abhi mein neeche upar andar saath liye about above after again against their there these those which while would could should where when with without from into onto over under every still just like then than that this they them what your yours have has had were been being because before both down even into most much only other same some such very will next door rival hero boss'.split(' '));
const content = (s) => new Set(lower(s).replace(/[^a-z\s'-]/g, ' ').split(/\s+/).map((w) => w.replace(/'s$/, '').replace(/^['-]+|['-]+$/g, '')).filter((w) => w.length >= 4 && !STOP.has(w)).map((w) => w.replace(/(es|s)$/, '')));

const out = [];
const add = (level, rule, detail) => out.push({ level, rule, detail });

// length
const lo = MAX ? MAX * 0.75 : 55, hi = MAX ? MAX : 70, aim = MAX ? `under ${MAX} s (about ${Math.round(MAX * 0.75 * WPM / 60)}–${Math.round(MAX * 0.95 * WPM / 60)} words)` : HI ? '55–70 s' : '190–245 words, 55–70 s';
if (HI) {
  const bad = [...new Set([...text, ...title].filter((c) => /[^\u0000-\u00ff–—‘’“”…]/.test(c)))];
  if (bad.length) add('FAIL', 'letters', `the caption font cannot draw: ${bad.slice(0, 12).join(' ')} (script.txt is Hinglish; write rupees as "rupaye")`); else add('PASS', 'letters', 'all in the caption font');
  const odd = [...new Set(lower(text).split(/[^a-z]+/).filter((w) => SPELL[w] && SPELL[w] !== w))];
  if (odd.length) add('WARN', 'spelling', odd.map((w) => `${w} -> ${SPELL[w]}`).join(', ')); else add('PASS', 'spelling', 'house Hinglish spelling');
  const vf = isDir ? path.join(target, 'script_voice.txt') : '';
  if (vf && fs.existsSync(vf)) {
    const d = fs.readFileSync(vf, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean), k = Array.from({ length: Math.max(d.length, lines.length) }, (_, i) => i).filter((i) => words(d[i] || '').length !== words(lines[i] || '').length);
    if (k.length) add('FAIL', 'voice script', `script_voice.txt does not match word for word: ${k.map((i) => `line ${i + 1} (${words(lines[i] || '').length} / ${words(d[i] || '').length})`).join(', ')}`); else add('PASS', 'voice script', 'same words as script.txt');
  } else if (isDir) add('WARN', 'voice script', 'no script_voice.txt (the Devanagari text to paste into the voice generator)');
}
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
const past = HI ? (lines.slice(1).filter((l) => !RX.see.test(l)).join(' ').match(/\b(tha|thi)\b/gi) || []) : (story.match(/\b[a-z]{3,}ed\b/gi) || []).filter((w) => !/^(need|speed|seed|feed|bleed|breed|bred|red|bed|shed|hundred|naked|wicked|sacred|tired|scared|bored|excited|worried|surprised|shocked|stunned|armed|crowded|hooked|soaked|flooded|ringed|loaded|bearded|horned|winged|dried|used)$/i.test(w));
if (past.length > 5) add('WARN', 'present tense', `${past.length} past-tense verbs in the story (${[...new Set(past)].slice(0, 6).join(', ')}); tell the action in the present`);
else add('PASS', 'present tense', past.length ? `${past.length} past forms` : 'story in the present');
// exclamations
const ex = (text.match(/!/g) || []).length;
if (ex === 0) add('WARN', 'energy', 'no exclamation: the mockery or the "literally" line usually has one'); else if (ex > 4) add('WARN', 'energy', `${ex} exclamations: keep one or two`); else add('PASS', 'energy', `${ex} exclamation${ex > 1 ? 's' : ''}`);
// title
if (!title) add('WARN', 'title', 'no title.txt (write five titles, save the chosen one)');
else {
  const tw = words(title).length, pattern = HI ? RX.title.test(title) : /^(why|how)\b/i.test(title) || /^the\b.+\b(that|who|which)\b/i.test(title);
  if (!pattern) add('WARN', 'title', `"${title}" is not a house pattern (${RX.titleName})`);
  else if (tw < 4 || tw > (HI ? 9 : 8)) add('WARN', 'title', `"${title}" is ${tw} words (aim 4–${HI ? 9 : 8})`);
  else add('PASS', 'title', `"${title}"`);
}

const icon = { PASS: 'PASS', WARN: 'WARN', FAIL: 'FAIL' };
for (const r of out) console.log(`${icon[r.level].padEnd(4)}  ${r.rule.padEnd(15)} ${r.detail}`);
const f = out.filter((r) => r.level === 'FAIL').length, w = out.filter((r) => r.level === 'WARN').length;
console.log(`\n${f ? 'FAIL' : w ? 'OK with warnings' : 'PASS'}: ${out.length - f - w} pass, ${w} warn, ${f} fail · ${nWords} words · ≈${seconds.toFixed(0)} s`);
process.exit(f ? 1 : 0);
