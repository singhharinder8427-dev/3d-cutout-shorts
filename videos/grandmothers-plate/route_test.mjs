// The real curve, measured every 1/30 s without rendering: speed, turn, walls. node route_test.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)), src = (f) => fs.readFileSync(path.join(D, f), 'utf8');
const mod = await import('data:text/javascript,' + encodeURIComponent(src('curve.js').replace(/export /g, '') + 'const END=55.06;' + src('route.js').replace(/^import.*$/gm, '')));
const W = [[0, 2.4, [-4.8, -1.2], [2.7, 5.2], [[[-3.95, -2.85], [2.72, 4.8]]]], [2, 2.6, [-4.2, 2.6], [0, 2.6], [[[-2.4, -1.3], [0, 2.1]], [[0.45, 1.95], [0, 2.4]]]], [2, -2.6, [-3.2, 2.4], [2.55, 3.66], []], [2, -2.6, [-3.1, 2.4], [4.95, 5.2], []]];
let v0 = 0, w0 = 0, p = null; const bad = [];
for (let i = 0; i <= Math.floor(55.06 * 30); i++) { const T = i / 30, c = mod.camAt(T); if (p) { const v = Math.hypot(...c.pos.map((q, k) => q - p.pos[k])) * 30, w = Math.acos(Math.min(1, c.dir.reduce((s, q, k) => s + q * p.dir[k], 0))) * 180 / Math.PI * 30; if (v > v0) v0 = v; if (w > w0) w0 = w; if (v > 6 || w > 380) bad.push(`${T.toFixed(2)} ${v.toFixed(1)} m/s ${w.toFixed(0)} deg/s`);
  for (const [ax, k, [u0, u1], [y0, y1], holes] of W) if ((p.pos[ax] - k) * (c.pos[ax] - k) < 0) { const u = c.pos[2 - ax], y = c.pos[1]; if (u >= u0 && u <= u1 && y >= y0 && y <= y1 && !holes.some(([[a, b], [d, e]]) => u >= a && u <= b && y >= d && y <= e)) bad.push(`${T.toFixed(2)} wall at ${c.pos.map((q) => q.toFixed(2))}`); } } p = c; }
console.log(`peak ${v0.toFixed(1)} m/s, peak turn ${w0.toFixed(0)} deg/s`); console.log(bad.join('\n') || 'no problems');
