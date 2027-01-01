// The camera route in numbers, before anything is built: node videos/painted-door/route_check.mjs
import { camAt, KEYS } from './map.js';
import { LEN } from './base.js';
const dt = 1 / 30; let path = 0, turn = 0, moves = 0, on = false, still = 0, n = 0, prev = null, vmax = 0, wmax = 0, vT = 0, wT = 0; const hits = [], near = [];
// boxes the lens must not enter [x0,x1,y0,y1,z0,z1]
const BOX = [[-3.35, 5.75, -2, 4.9, -6.15, -1.85], [-9.2, -4.9, -2, 4.6, -12.6, -1.9], [5.35, 12, -6, 5.2, 0.4, 36], [-12, -5.35, -6, 5.2, 0.4, 36], [-7, 4, -2, 1.6, -13.2, -12.4]];
for (let T = 0; T <= LEN; T += dt) {
  const k = camAt(T), p = k.slice(0, 3), d = [k[3] - k[0], k[4] - k[1], k[5] - k[2]], l = Math.hypot(...d), u = d.map((v) => v / l); n++;
  for (const b of BOX) if (p[0] > b[0] && p[0] < b[1] && p[1] > b[2] && p[1] < b[3] && p[2] > b[4] && p[2] < b[5]) { hits.push(T.toFixed(2)); break; }
  if (prev) { const v = Math.hypot(p[0] - prev.p[0], p[1] - prev.p[1], p[2] - prev.p[2]) / dt, w = (Math.acos(Math.min(1, u[0] * prev.u[0] + u[1] * prev.u[1] + u[2] * prev.u[2])) * 180) / Math.PI / dt, e = 8 * v + w; path += v * dt; turn += w * dt; if (e > 25 && !on) moves++; on = e > 25; if (e < 8) still++; if (v > vmax) { vmax = v; vT = T; } if (w > wmax) { wmax = w; wT = T; } }
  prev = { p, u };
}
console.log(`travel ${(path / LEN).toFixed(2)} m/s (${path.toFixed(0)} m) | turn ${(turn / LEN).toFixed(1)} deg/s | clear moves ${((moves / LEN) * 60).toFixed(0)}/min | still ${((still / n) * 100).toFixed(0)} %`);
console.log(`fastest ${vmax.toFixed(1)} m/s at ${vT.toFixed(2)} s | fastest turn ${wmax.toFixed(0)} deg/s at ${wT.toFixed(2)} s | ${KEYS.length} keys`);
console.log('lens inside a house or wall at:', hits.length ? hits.filter((_, i) => i % 5 === 0).join(' ') : 'never');
