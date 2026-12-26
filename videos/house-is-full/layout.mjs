// Paper check of people against the lens, no drawing: node layout.mjs [from to]. Heads cut, overlapping, in the caption band, too small; lens too close; walls; speeds.
import { lens } from './camera.js';
import { END, groundY, lift, seen, SIZE, star, state, WHERE } from './motion.js';
import WORDS from './words.js';
const [a = 0, b = END, step = 0.2] = process.argv.slice(2).map(Number), beats = [0, 13, 27, 47, 64, 79, 98, 114, 125, 141, 152, 165, 180, 192, 210, 224];
const HC = 1.349, HR = 0.3325, WALLS = [[0, 3.45, [[-0.6, 0.6], [1.2, 2.6]]], [9, 7, [[-1.3, 1.3]]]];
export function rects(T) {
  const { p, d, fov } = lens(T), th = Math.tan((fov * Math.PI) / 360), tw = (th * 9) / 16, h = Math.hypot(d[0], d[2]), r = [-d[2] / h, 0, d[0] / h], u = [r[1] * d[2] - r[2] * d[1], r[2] * d[0] - r[0] * d[2], r[0] * d[1] - r[1] * d[0]], out = [];
  for (const who of Object.keys(WHERE)) { if (!seen(who, T)) continue; const s = state(who, T), k = SIZE[who], v = [s.x - p[0], s.y + s.bob + HC * k - p[1] + lift(who, T), s.z - p[2]], dot = (q) => v[0] * q[0] + v[1] * q[1] + v[2] * q[2], z = dot(d); if (z < 0.25) continue;
    const x = 0.5 + dot(r) / (2 * z * tw), y = 0.5 - dot(u) / (2 * z * th), rx = (HR * k) / (2 * z * tw), ry = (HR * k) / (2 * z * th); if (x + rx < 0 || x - rx > 1 || y + ry < 0 || y - ry > 1) continue; out.push({ who, z, x, y, rx, ry }); }
  return out.sort((q, w) => q.z - w.z);
}
if ((process.argv[1] || '').endsWith('layout.mjs')) {
  let prev = null, ups = [], pk = 0, pt = 0;
  for (let T = 0; T <= END; T += 1 / 30) { const L = lens(T); if (prev) { const sp = Math.hypot(...L.p.map((v, i) => v - prev.p[i])) * 30, an = (Math.acos(Math.min(1, L.d.reduce((s, v, i) => s + v * prev.d[i], 0))) * 180 / Math.PI) * 30; if (sp > pk) { pk = sp; ups[0] = T; } if (an > pt) { pt = an; ups[1] = T; } for (const [z, half, holes] of WALLS) if ((prev.p[2] - z) * (L.p[2] - z) < 0 && Math.abs(L.p[0]) < half && !holes.some(([q, w]) => L.p[0] > q + 0.12 && L.p[0] < w - 0.12)) console.log(`WALL z=${z} x=${L.p[0].toFixed(2)} at ${T.toFixed(2)}`); } if (L.p[1] - groundY(L.p[0], L.p[2]) < 0.8) console.log(`LOW lens at ${T.toFixed(2)}`); prev = L; }
  console.log(`peak ${pk.toFixed(1)} m/s at ${ups[0].toFixed(1)}, peak turn ${pt.toFixed(0)} deg/s at ${ups[1].toFixed(1)}`);
  let bi = -1;
  for (let T = a; T <= b + 1e-6; T += step) {
    while (bi + 1 < 16 && WORDS[beats[bi + 1]].start <= T + 0.02) { bi++; console.log(`--- beat ${bi + 1}`); }
    const R = rects(T), bad = []; for (let i = 0; i < R.length; i++) { const q = R[i]; const st = star(q.who, T); if (st && (q.x - q.rx < 0.004 || q.x + q.rx > 0.996 || q.y - q.ry < 0)) bad.push(`cut:${q.who}`); if (st && q.y + q.ry > 0.64 && q.y - q.ry < 0.77 && q.x > 0.1 && q.x < 0.9) bad.push(`band:${q.who}`); for (let j = i + 1; j < R.length; j++) { const w = R[j], ox = q.rx + w.rx - Math.abs(q.x - w.x), oy = q.ry + w.ry - Math.abs(q.y - w.y); if (ox > 0 && oy > 0) { const f = (ox * oy) / (4 * w.rx * w.ry); if (f > 0.25 && star(w.who, T) && st) bad.push(`${q.who}>${w.who}:${Math.min(1, f).toFixed(2)}`); } } if (q.z < 0.5) bad.push(`near:${q.who}`); }
    console.log(T.toFixed(1), R.map((q) => `${q.who}(${q.x.toFixed(2)},${q.y.toFixed(2)},${(2 * q.ry).toFixed(2)})`).join(' '), bad.length ? '  !! ' + bad.join(' ') : '');
  }
}
