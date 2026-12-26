// Choose standing spots and aim points by arithmetic (paper only). node tune.mjs [seconds] -> prints changed values; paste into motion.js / camera.js.
import { rebuild, ROUTE, lens } from './camera.js';
import { A, replan, SIZE } from './motion.js';
import { rects } from './layout.mjs';
import fs from 'node:fs';
// [from, to, people the line is about, people who may be there too, spots to move, extra pull]
const G = [
  [3.8, 8.3, 'lord papa mummy', 'you sis', 'you1 sis1 papa1 mum1'], [9.3, 10.6, 'lord you', '', 'you2'], [11.6, 14.3, 'lord', '', ''], [15.6, 19.3, 'papa mummy you sis', 'lord', 'you3 mum2'], [20.4, 21.2, 'lord papa', '', 'papa2'], [21.7, 22.5, 'lord sis', '', 'sis2'],
  [24.8, 26.7, 'you papa sis', 'mummy', 'you4 papa4 mum4 sis4'], [28.4, 30.0, 'you', '', 'you5'], [31.4, 33.0, 'you', '', 'you6'], [34.5, 36.4, 'papa mummy you sis', '', 'you7 papa7 mum7 sis7'],
  [40.0, 42.5, 'papa mummy you sis', '', 'you8 sis8 papa8 mum8'], [44.8, 46.6, 'papa mummy you sis', '', 'you9 sis9 papa9 mum9'], [48.3, 51.9, 'papa mummy you sis', '', 'you10 sis10 papa10 mum10'], [53.0, 54.2, 'you', 'papa', ''],
  [55.5, 56.3, 'twin', '', ''], [57.6, 58.5, 'papa mummy you sis', '', ''], [58.6, 59.1, 'papa mummy you sis', '', 'you11 sis11 papa11 mum11'], [59.9, 61.7, '', 'papa mummy you sis', ''], [63.2, 65.3, 'papa mummy you sis', '', 'you12 sis12 papa12 mum11'], [67.6, 69.4, 'lord', '', ''],
];
const HARD = [['papa', 'papa'], []];
const home = Object.fromEntries(Object.entries(A).map(([k, v]) => [k, [...v]])), homeR = ROUTE.map((r) => [r[0], [...r[1]], [...r[2]], r[3]]);
const DX = 0.3, DZ = 0.35, LOOSE = new Set([3.7, 6.2, 15.4, 18.4, 34.5, 36.2, 40.5, 42.3, 46.9]);
function costG([t0, t1, stars, may]) {
  const S = stars.split(' ').filter(Boolean), M = may.split(' '), n = Math.max(3, Math.round((t1 - t0) / 0.35)); let c = 0;
  for (let i = 0; i <= n; i++) {
    const R = rects(t0 + ((t1 - t0) * i) / n), by = Object.fromEntries(R.map((q) => [q.who, q]));
    for (const w of S) if (!by[w]) c += 6;
    for (const q of R) {
      const star = S.includes(q.who), k = star ? 1 : M.includes(q.who) ? 0.6 : 0.35, out = Math.max(0, q.rx * 1.12 - q.x) + Math.max(0, q.x + q.rx * 1.12 - 1) + Math.max(0, q.ry * 1.25 - q.y);
      c += k * Math.min(2.2, out * 14); const h = 2 * q.ry; if (star) { c += 40 * Math.max(0, 0.15 - h) + 14 * Math.max(0, h - 0.36); c += 0.5 * Math.abs(q.x - 0.5) / S.length; }
      const low = q.y + q.ry - 0.635; if (low > 0) c += k * Math.min(2, low * 16);
      if (q.z < 1.0) c += (1.0 - q.z) * 3;
      for (const w of R) if (w.z > q.z) { const ox = q.rx + w.rx - Math.abs(q.x - w.x), oy = q.ry + w.ry - Math.abs(q.y - w.y); if (ox > 0 && oy > 0) { const f = (ox * oy) / (4 * w.rx * w.ry); if (f > 0.06) c += (S.includes(w.who) ? 6 : 2.5) * (f - 0.06); } }
    }
  }
  return c / (n + 1);
}
const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
function total() {
  let c = 0; for (const g of G) c += costG(g);
  for (const k in A) { const d = near(A[k], home[k]); c += 1.5 * d * d; }
  ROUTE.forEach((r, i) => { const h = homeR[i]; c += 0.12 * ((r[1][0] - h[1][0]) ** 2 + (r[1][2] - h[1][2]) ** 2) + 0.05 * ((r[2][0] - h[2][0]) ** 2 + (r[2][1] - h[2][1]) ** 2 * 3) + 0.002 * (r[3] - h[3]) ** 2; });
  // bodies do not stand in each other
  for (const g of G) { const n = g[4].split(' ').filter(Boolean); for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) c += 8 * Math.max(0, 0.36 - near(A[n[i]], A[n[j]])); }
  for (let t = 0; t < 69.5; t += 0.25) { const a = lens(t), b = lens(t + 0.1), v = Math.hypot(...a.p.map((x, i) => x - b.p[i])) * 10, w = (Math.acos(Math.min(1, a.d.reduce((s, x, i) => s + x * b.d[i], 0))) * 1800) / Math.PI; c += 0.3 * Math.max(0, v - 5.5) + 0.02 * Math.max(0, w - 170); }
  return c;
}
let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), N = () => (R() + R() + R() - 1.5) * 0.9;
const spots = Object.keys(A).filter((k) => !/8$|^twin/.test(k) || true), until = Date.now() + 1000 * (Number(process.argv[2]) || 50); let best = total(), tries = 0; console.log('start', best.toFixed(2));
const fixedZ = new Set(['you8', 'sis8', 'papa8', 'mum8']), clampTo = (k, v) => { v[0] = Math.min(home[k][0] + DX, Math.max(home[k][0] - DX, v[0])); v[1] = Math.min(home[k][1] + DZ, Math.max(home[k][1] - DZ, v[1])); if (fixedZ.has(k)) { v[1] = home[k][1]; } if (/7$|10$/.test(k)) v[1] = Math.min(k === 'sis7' ? 2.0 : 1.72, Math.max(0.45, v[1])); if (k === 'papa10') { v[0] = Math.max(-0.35, Math.min(0.0, v[0])); v[1] = 0.6; } if (/[123]$/.test(k) && !/1[012]$/.test(k)) v[1] = Math.min(8.85, v[1]); if (/12$/.test(k)) v[1] = Math.max(4.1, v[1]); };
while (Date.now() < until) {
  tries++; const amp = 0.25 * (0.25 + R());
  if (R() < 0.55) { const k = spots[Math.floor(R() * spots.length)], o = [...A[k]]; A[k][0] += N() * amp * 2; A[k][1] += N() * amp * 2; clampTo(k, A[k]); replan(); const c = total(); if (c < best) best = c; else { A[k][0] = o[0]; A[k][1] = o[1]; replan(); } }
  else { const i = 1 + Math.floor(R() * (ROUTE.length - 2)); if (!LOOSE.has(ROUTE[i][0])) continue; const r = ROUTE[i], o = [[...r[1]], [...r[2]], r[3]], q = R(); if (q < 0.45) { r[2][0] += N() * amp * 3; r[2][1] = Math.max(0.3, r[2][1] + N() * amp); } else if (q < 0.85) { r[1][0] += N() * amp * 2; r[1][2] += N() * amp * 2; } else r[3] = Math.min(63, Math.max(36, r[3] + N() * 6)); const h = homeR[i]; if (Math.abs(r[1][0] - h[1][0]) > 0.3 || Math.abs(r[1][2] - h[1][2]) > 0.4) { ROUTE[i][1] = o[0]; ROUTE[i][2] = o[1]; r[3] = o[2]; continue; } rebuild(); const c = total(); if (c < best) best = c; else { r[1] = o[0]; r[2] = o[1]; r[3] = o[2]; rebuild(); } }
}
console.log('end', best.toFixed(2), 'tries', tries); G.forEach((g) => console.log(g[0], g[2], costG(g).toFixed(2)));
// write back
let m = fs.readFileSync('motion.js', 'utf8'); for (const k in A) m = m.replace(new RegExp(`(\\b${k}: )\\[[^\\]]*\\]`), `$1[${A[k].map((v) => +v.toFixed(2)).join(', ')}]`); fs.writeFileSync('motion.js', m);
let c = fs.readFileSync('camera.js', 'utf8'), a = c.indexOf('export const ROUTE = ['), b = c.indexOf('\n];', a), f = (v) => +v.toFixed(2); fs.writeFileSync('camera.js', c.slice(0, a) + 'export const ROUTE = [\n' + ROUTE.map((r) => `  [${r[0] > 69.5 ? 'END' : r[0]}, [${r[1].map(f).join(', ')}], [${r[2].map(f).join(', ')}], ${f(r[3])}],`).join('\n') + c.slice(b));
