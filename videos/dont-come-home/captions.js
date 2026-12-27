// Coloured captions (Hindi rule 23, storyboard.md): white; pale blue for the trembling and the cold hands; red only for him.
import { hindiGroups } from 'cutout';
import { END } from './time.js';
import WORDS from './words.js';
const rnd = (n) => { const s = Math.sin(n * 91.7) * 4373.1; return s - Math.floor(s); }, within = (i, list) => list.some(([a, b]) => i >= a && i <= b);
const kind = (i) => (within(i, [[113, 115], [189, 198], [212, 225]]) ? 'red' : within(i, [[71, 74], [131, 135]]) ? 'cold' : 'plain');
const caps = []; { let a = 0; for (let i = 1; i <= WORDS.length; i++) if (i === WORDS.length || kind(i) !== kind(a)) { const part = WORDS.slice(a, i), base = a; for (const g of hindiGroups(part)) caps.push({ i: base + g[0], text: g.map((k) => part[k].w).join(' '), on: part[g[0]].start - 0.08, kind: kind(base) }); a = i; } }
export function caption(T) {
  let c = null, k = 0; while (k < caps.length && caps[k].on <= T) c = caps[k++]; if (!c || T > END - 0.55) return ''; const n = Math.floor(T * 15), j = (a, s) => +((rnd(n * 7 + s) - 0.5) * 2 * a).toFixed(1);
  if (c.kind === 'red') return { text: c.text, fill: '#ff3028', glow: '#8a0008', size: 1.12, dx: j(2.5, 1), dy: j(2.5, 2) };
  if (c.kind === 'cold') return { text: c.text, fill: '#b9e4ff', glow: 'rgba(40,90,170,0.55)', dx: j(1.5, 1), dy: j(1.5, 2) };
  return c.text;
}
