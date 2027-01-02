// Finds the landings where the lens may drift on instead of stopping (DRIFT in map.js), so that it does not stop and go (tools/qa.mjs) and still makes clear moves (inspector/pace.py).
//   node videos/lab-ferret/drift.mjs        counts now;   node videos/lab-ferret/drift.mjs --find   prints a new DRIFT
import { CK, DRIFT, drifted, makeCam, SMOOTH } from './map.js'; import { LEN } from './time.js';
const deg = 180 / Math.PI, n = Math.floor(LEN * 30), g = (a) => a.map((_, i) => { let q = 0, w = 0; for (let k = -9; k <= 9; k++) { const j = Math.min(a.length - 1, Math.max(0, i + k)), e = Math.exp(-0.5 * (k / 3) ** 2); q += e * a[j]; w += e; } return q / w; });
function measure(D) {
  const cam = makeCam(drifted(D), SMOOTH), P = Array.from({ length: n }, (_, i) => cam(i / 30)), sp = [];
  for (let i = 1; i < n; i++) { const a = P[i - 1], b = P[i], dy = (b[3] - a[3]) * deg; sp.push(30 * Math.hypot(dy * Math.cos(b[4]), (b[4] - a[4]) * deg) + 240 * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
  const s = g(sp), stops = []; let moves = 0; for (let i = 3; i < s.length - 3; i++) { const a = Math.max(...s.slice(Math.max(0, i - 20), i + 1)), b = Math.max(...s.slice(i, i + 20)); if (s[i] === Math.min(...s.slice(i - 3, i + 4)) && s[i] < 0.5 * Math.min(a, b)) stops.push(i / 30); }
  for (let i = 1; i < s.length; i++) if (s[i] > 25 && s[i - 1] <= 25) moves++; return { stops, moves: moves / LEN * 60 };
}
let D = DRIFT.slice(), m = measure(D); console.log(m.stops.length, 'stops =', (m.stops.length / LEN * 10).toFixed(1), 'per 10 s (max 5.5);', m.moves.toFixed(1), 'moves a minute (min 28)');
if (process.argv.includes('--find')) {
  const keep = [[50.2, 51.4], [71.6, 74]]; let round = 0;      // the string's dead stop and the last picture stay still
  while (m.stops.length > 39 && round++ < 3) for (const b of [0.08, 0.15, 0.22]) for (const T of m.stops.slice()) { if (keep.some(([a, c]) => T > a && T < c)) continue;
    for (const k of CK.filter((q) => Math.abs(q[0] - T) < 0.3)) { const E = D.filter((q) => Math.abs(q[0] - k[0]) > 0.006).concat([[+k[0].toFixed(3), b]]), r = measure(E); if (r.stops.length < m.stops.length && r.moves >= 28.6) { D = E; m = r; break; } } if (m.stops.length <= 39) break; }
  D.sort((a, b) => a[0] - b[0]); console.log(m.stops.length, 'stops,', m.moves.toFixed(1), 'moves'); console.log(JSON.stringify(D));
}
