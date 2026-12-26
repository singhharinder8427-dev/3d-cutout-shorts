// Coloured captions (Hindi rule 23, approved with the storyboard 26 Dec 2026): white; pale blue for the feet on the steps and the dust; red for the voice inside and "बाहर वाले तुम हो".
import { hindiGroups } from 'cutout';
import { END, W } from './motion.js';
import WORDS from './words.js';
const rnd = (n) => { const s = Math.sin(n * 91.7) * 4373.1; return s - Math.floor(s); }, within = (i, list) => list.some(([a, b]) => i >= a && i <= b);
const kind = (i) => (within(i, [[176, 179], [220, 223]]) ? 'red' : within(i, [[88, 97], [105, 113], [200, 209]]) ? 'cold' : 'plain');
const caps = []; { let a = 0; for (let i = 1; i <= WORDS.length; i++) if (i === WORDS.length || kind(i) !== kind(a)) { const part = WORDS.slice(a, i), base = a; for (const g of hindiGroups(part)) caps.push({ i: base + g[0], text: g.map((k) => part[k].w).join(' '), on: part[g[0]].start - 0.08, kind: kind(base) }); a = i; } }
export function caption(T) {
  let c = null, k = 0; while (k < caps.length && caps[k].on <= T) c = caps[k++]; if (!c || T > END) return ''; const n = Math.floor(T * 15), j = (a, s) => +((rnd(n * 7 + s) - 0.5) * 2 * a).toFixed(1);
  if (c.kind === 'red') return { text: c.text, fill: '#ff3028', glow: '#8a0008', size: 1.15, dx: j(3.5, 1), dy: j(3.5, 2) };
  if (c.kind === 'cold') return { text: c.text, fill: '#b9e4ff', glow: 'rgba(40,90,170,0.55)' };
  return c.text;
}
void W;
