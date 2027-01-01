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
// the same two numbers tools/qa.mjs fails on: trembling, and the height changing direction
{ const P = []; for (let i = 0; i / 30 <= LEN; i++) { const k = camAt(i / 30), d = [k[3] - k[0], k[4] - k[1], k[5] - k[2]], l = Math.hypot(...d); P.push([i / 30, k[0], k[1], k[2], d[0] / l, d[1] / l, d[2] / l]); }
  const n = P.length, deg = 180 / Math.PI, g = (a) => a.map((_, i) => { let s = 0, w = 0; for (let k = -9; k <= 9; k++) { const j = Math.min(n - 1, Math.max(0, i + k)), q = Math.exp(-0.5 * (k / 3) ** 2); s += q * a[j]; w += q; } return s / w; });
  let y0 = 0; const yaw = P.map((p, i) => { let y = Math.atan2(-p[4], -p[6]) * deg; if (i) { while (y - y0 > 180) y -= 360; while (y - y0 < -180) y += 360; } return (y0 = y); }), pit = P.map((p) => Math.asin(p[5]) * deg), gy = g(yaw), gp = g(pit), e = yaw.map((v, i) => (v - gy[i]) ** 2 + (pit[i] - gp[i]) ** 2);
  const worst = e.map((v, i) => [v, i / 30]).sort((a, b) => b[0] - a[0]).filter((q, i, A) => !A.slice(0, i).some((o) => Math.abs(o[1] - q[1]) < 1)).slice(0, 5);
  let hi = P[0][2], lo = hi, d = 0; const at = []; for (const p of P) { const v = p[2]; hi = Math.max(hi, v); lo = Math.min(lo, v); if (d >= 0 && v < hi - 0.04) { if (d) at.push(p[0]); d = -1; lo = v; } else if (d <= 0 && v > lo + 0.04) { if (d) at.push(p[0]); d = 1; hi = v; } }
  console.log(`tremble ${Math.sqrt(e.reduce((a, b) => a + b, 0) / n).toFixed(2)} deg (max 1), worst at ${worst.map((q) => `${q[1].toFixed(1)} (${Math.sqrt(q[0]).toFixed(1)})`).join(' ')}`);
  console.log(`height turns ${((at.length / LEN) * 10).toFixed(1)} per 10 s (max 3) at ${at.map((t) => t.toFixed(1)).join(' ')}`); }
// heads in frame (9:16), and out of the caption band (64-77 % down): [second, who, x, y of the head, z]
const HEADS = [[4.6, 'her', -0.45, 1.36, -1.6], [11.6, 'hatter', 2.2, 1.36, -1.45], [13.9, 'hatter', 2.6, 1.36, -1.5], [18.2, 'hatter', 2.2, 1.36, -1.5], [19.4, 'hatter', 2.2, 1.36, -1.5], [22.6, 'her', -1.1, 1.36, -1.8], [24.2, 'hatter', 0.6, 1.36, -1.5], [27, 'sleeper', 0.3, 0.95, -1.6], [28.9, 'girl', 0.3, 0.9, -0.4], [34, 'hatter', 0.3, 1.15, -1.3], [37.2, 'her', -0.45, 1.36, -1.55], [41.4, 'her', -1.95, 1.36, -1.56], [45.2, 'hatter', -4.1, 1.36, -4], [48.6, 'her', -1.2, 1.45, -5.85], [50.3, 'girl', -0.28, 0.92, -6.25], [61.9, 'hatter', -2.15, 1.36, -6.75], [64.4, 'hatter', -2.75, 1.36, -6.9], [65.9, 'her', -1.2, 1.36, -5.65], [65.9, 'his belt', -2.75, 0.85, -6.9], [51.4, 'mother', -2.0, 1.36, -6.65], [52.5, 'old man', -0.3, 1.36, -6.7], [56.2, 'boy', -2.4, 0.95, -0.9], [58.7, 'door', -1.15, 1.6, -2], [60.2, 'door', -1.15, 1.6, -2], [60.2, 'nosy', 0.15, 1.36, -0.6], [60.2, 'nosy 2', 0.7, 1.36, -0.2], [66.5, 'her', -1.2, 1.45, -5.85], [68.2, 'hatter', -2.1, 1.36, -6.27], [72.5, 'hatter', 0.55, 1.36, -1.5]];
for (const [T, who, x, y, z] of HEADS) {
  const k = camAt(T), f = [k[3] - k[0], k[4] - k[1], k[5] - k[2]], fl = Math.hypot(...f), F = f.map((v) => v / fl), rl = Math.hypot(F[2], F[0]), R = [-F[2] / rl, 0, F[0] / rl], U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]], d = [x - k[0], y - k[1], z - k[2]], dot = (a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2], t = Math.tan((k[6] * Math.PI) / 360), nx = dot(R) / (dot(F) * t * 0.5625), ny = dot(U) / (dot(F) * t), down = ((1 - ny) / 2) * 100, ok = dot(F) > 0 && Math.abs(nx) < 0.85 && down > 8 && (down < 62 || down > 80);
  console.log(`${ok ? 'ok  ' : 'LOOK'} ${T} s ${who}: across ${((nx + 1) * 50).toFixed(0)} %, down ${down.toFixed(0)} %, ${dot(F).toFixed(1)} m`);
}
