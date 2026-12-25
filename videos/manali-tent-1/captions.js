// Coloured captions (Standing Order 23, approved plan in caption_plan.md): the words are the spoken words, the colour is the fear.
import { hindiGroups } from 'cutout';
import { EV, sm, W, WE } from './time.js';
import WORDS from './words.js';
const ICE = '#b9e4ff', RED = '#ff3028', DIRTY = '#f0d23c', GREY = '#c9ced8', BLOOD = '#8a0008', rnd = (n) => { const s = Math.sin(n * 91.7) * 4373.1; return s - Math.floor(s); };
const HER = new Map([[23, 1.0], [133, 1.0], [134, 1.0], [135, 1.12], [136, 1.12], [137, 1.26], [138, 1.26], [147, 1.12], [148, 1.12], [173, 1.2], [174, 1.2], [175, 1.2]]);
const kind = (i) => HER.has(i) ? 'her' : i === 172 ? 'yes' : i >= 54 && i <= 63 ? 'board' : (i >= 33 && i <= 36) || (i >= 80 && i <= 125) ? 'cold' : i >= 151 && i <= 161 ? 'still' : 'plain';
// groups never mix two colours
const caps = []; { let a = 0; for (let i = 1; i <= WORDS.length; i++) if (i === WORDS.length || kind(i) !== kind(a) || (HER.get(i) !== HER.get(a))) { const part = WORDS.slice(a, i), base = a; for (const g of hindiGroups(part)) caps.push({ i: base + g[0], text: g.map((k) => part[k].w).join(' '), on: part[g[0]].start - 0.08, kind: kind(base) }); a = i; } }
const last = WE(WORDS.length - 1) + 0.6;
export function caption(T) {
  let c = null, k = 0; while (k < caps.length && caps[k].on <= T) c = caps[k++]; if (!c || T > last) return ''; const n = Math.floor(T * 15), j = (a, s) => (rnd(n * 7 + s) - 0.5) * 2 * a;
  if (c.kind === 'her') { const s = HER.get(c.i), u = T - W(c.i), far = c.i === 23; return { text: c.text, fill: RED, glow: BLOOD, size: s * (far ? 1.1 : 1), alpha: far ? +(1 - 0.8 * sm(0.75, 1.75, u)).toFixed(2) : 1, dx: +j(4 * s, 1).toFixed(1), dy: +j(4 * s, 2).toFixed(1), rot: +j(0.014, 3).toFixed(4) }; }
  if (c.kind === 'yes') return { text: c.text, fill: '#ffffff', size: 1.05 };
  if (c.kind === 'board') return { text: c.text, fill: DIRTY, size: 1.05, alpha: rnd(n) < 0.16 ? 0.55 : 1 };
  if (c.kind === 'cold') return { text: c.text, fill: ICE, size: 0.92, glow: 'rgba(40,90,170,0.55)' };
  if (c.kind === 'still') return { text: c.text, fill: GREY, size: 0.82 };
  return c.text;
}
void EV;
