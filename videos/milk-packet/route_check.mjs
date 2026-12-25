// The camera route tested by numbers, without drawing: speed, turn, stillness, walls, people in the way, heads in the 9:16 picture and clear of the captions.
//   node videos/milk-packet/route_check.mjs
import { CAM, R, shot } from './route.js';
import { AT, BED, DOOR, DOOR2, doorA, during, END, EV, FR, fridgeA, HER, HIDE, inEyes, PASSING, PILLOW, W, whereAt, WIN } from './time.js';

const T = -0.12, H = 2.75, box = (n, x0, x1, y0, y1, z0, z1) => ({ n, x0, x1, y0, y1, z0, z1 });
const SOLID = [box('front wall left', -9, DOOR2.x0, 0, 4, T, 0), box('front wall', DOOR2.x1, DOOR.x0, 0, 4, T, 0), box("neighbour's door", DOOR2.x0, DOOR2.x1, 0, DOOR2.h, T, 0), box('front wall', DOOR.x1, WIN.x0, 0, 4, T, 0), box('under the window', WIN.x0, WIN.x1, 0, WIN.y0, T, 0.1), box('window bars', WIN.x0, WIN.x1, WIN.y0, WIN.y1, -0.08, 0), box('front wall', WIN.x1, 9, 0, 4, T, 0), box('over the door', DOOR.x0, DOOR.x1, DOOR.h, 4, T, 0),
  box('left wall', -1.45, -1.3, 0, H, -6, T), box('kitchen wall', 0.6, 0.7, 0, H, -0.9, T), box('kitchen wall', 0.6, 0.7, 0, H, -3.05, -1.9), box('over the kitchen doorway', 0.6, 0.7, 2.1, H, -1.9, -0.9), box('kitchen back wall', 0.6, 3, 0, H, -3.1, -3.0), box('ceiling', -1.4, 3, H, 3.4, -6, T), box('back wall', -1.4, 3, 0, H, -6.1, -6), box('kitchen counter', 0.72, 2.3, 0, 0.88, -3, -2.45),
  box('fridge side', FR.x0, FR.ix1, 0, FR.y1, FR.z0, FR.iz0), box('fridge side', FR.x0, FR.ix1, 0, FR.y1, FR.iz1, FR.z1), box('fridge shelf', FR.x0, FR.ix1, FR.shelf - 0.02, FR.shelf, FR.iz0, FR.iz1), box('fridge top', FR.x0, FR.ix1, FR.iy1, FR.y1, FR.iz0, FR.iz1), box('fridge back', FR.ix1, FR.ix1 + 0.1, 0, FR.y1, FR.z0, FR.z1), box('bed', BED.x0 - 0.1, BED.x1, 0, BED.top + 0.14, BED.z0, BED.z1), box('chair and plate', 0.02, 0.44, 0, 0.9, -3.25, -2.75), box('far side wall', -40, 40, 0, 2, 5.6, 6)];
const gap = (p, b) => Math.hypot(Math.max(b.x0 - p[0], 0, p[0] - b.x1), Math.max(b.y0 - p[1], 0, p[1] - b.y1), Math.max(b.z0 - p[2], 0, p[2] - b.z1));
/** A door leaf as points along it: hinge, length, angle from shut. */
const leaf = (hx, hz, len, a, dir) => Array.from({ length: 10 }, (_, i) => { const r = ((i + 0.5) / 10) * len; return dir === 'x' ? [hx - r * Math.cos(a), hz - r * Math.sin(a)] : [hx - r * Math.sin(a), hz + r * Math.cos(a)]; });
const bad = [], say = (t, m) => { const k = m.replace(/[\d.]+/g, '#'), l = bad.findLast?.((b) => b.k === k); if (l && t - l.t1 < 0.12) { l.t1 = t; return; } bad.push({ k, m, t0: t, t1: t }); };
let path = 0, vmax = [0], amax = [0], still = 0, near = [9], clear = [9]; const N = Math.round(END * 30); let prev = null;
for (let i = 0; i <= N; i++) {
  const t = Math.min(END, i / 30), c = CAM(t), p = c.p;
  if (prev) { const d = Math.hypot(...p.map((v, k) => v - prev.p[k])) * 30, a = (Math.acos(Math.min(1, c.f.reduce((s, v, k) => s + v * prev.f[k], 0))) * 180 / Math.PI) * 30; path += d / 30; if (d > vmax[0]) vmax = [d, t]; if (a > amax[0]) amax = [a, t]; if (d > 9) say(t, `fast: ${d.toFixed(1)} m/s`); if (a > 420) say(t, `whip: ${a.toFixed(0)} deg/s`); still = d < 0.12 && a < 1.5 ? still + 1 / 30 : 0; if (still > 1) say(t, 'still for more than 1 s'); }
  prev = c;
  for (const b of SOLID) { if (b.n === 'chair and plate' && t > EV.shut1 + 0.3) continue; const g = gap(p, b); if (g < clear[0]) clear = [g, t, b.n]; if (g < 0.2) say(t, `${g.toFixed(2)} m from ${b.n}`); }
  if (p[1] < 2.2) for (const [n, L] of [['front door', leaf(DOOR.x1, -0.1, 0.9, doorA(t) * 1.68, 'x')], ['fridge door', leaf(FR.x0 - 0.03, FR.z0, 0.62, fridgeA(t) * 1.75, 'z')]]) for (const [x, z] of L) { const g = Math.hypot(p[0] - x, p[2] - z); if (n === 'fridge door' && p[0] > 2.4) continue; if (g < 0.2) say(t, `${g.toFixed(2)} m from the ${n}`); }
  for (const who of ['you', 'milk', 'she']) { if (who === 'you' && (inEyes(t) || (t > W(60) - 0.7 && t < W(67)) || (t > EV.click + 0.35 && t < W(115) + 0.2))) continue; if (who === 'milk' && t > W(62) && t < EV.bell2) continue; if (who === 'she' && !(t > EV.eyes && t < EV.lunge)) continue; const q = whereAt(who, t), g = Math.hypot(p[0] - q.x, p[2] - q.z); if (g < near[0]) near = [g, t, who]; if (g < 0.6) say(t, `${g.toFixed(2)} m from ${who}`); }
}
// every 0.1 s, outside fast moves: is a head partly out of the picture? (not in bed, and not while the lens only passes someone)
{ const open = {}, out = []; let pc = null;
  for (let i = 0; i <= N; i += 3) {
    const t = i / 30, c = CAM(t), pan = pc && ((Math.acos(Math.min(1, c.f.reduce((s, v, k) => s + v * pc.f[k], 0))) * 180 / Math.PI) * 10 > 25 || Math.hypot(...c.p.map((v, k) => v - pc.p[k])) * 10 > 8); pc = c;
    for (const who of ['you', 'milk', 'she']) {
      let cut = null, mx = 0;
      if (!pan && !during(HIDE[who], t) && !during(PASSING[who], t) && !(who === 'you' && inEyes(t)) && !(who === 'you' && t > EV.click + 0.2 && t < W(115))) { const k = who === 'she' ? HER : 1, q = whereAt(who, t), a = shot(t, [q.x, 1.35 * k, q.z]); if (a) { const r = a.r(0.345 * k), x0 = a.x - r / 0.5625, x1 = a.x + r / 0.5625, y0 = a.y - r, y1 = a.y + r; mx = Math.max(-1 - x0, x1 - 1, y1 - 1); const outside = x1 < -1 || x0 > 1 || y1 < -1 || y0 > 1; if (!outside && (x0 < -1.04 || x1 > 1.04 || y1 > 1.0)) cut = x0 < -1.04 ? 'left' : x1 > 1.04 ? 'right' : 'top'; } }
      const o = open[who]; if (cut) { if (o && o.side === cut) { o.t1 = t; o.m = Math.max(o.m, mx); } else open[who] = { side: cut, t0: t, t1: t, m: mx }; if (!o || o.side !== cut) out.push([who, open[who]]); } else delete open[who];
    }
  }
  for (const [who, o] of out) if (o.t1 - o.t0 >= 0.15) console.log(`cut: ${who} ${o.side} ${o.t0.toFixed(1)}-${o.t1.toFixed(1)} by ${o.m.toFixed(2)}`);
  let p0 = CAM(0); const sec = [0, 0, 0, 0]; for (let i = 1; i <= 40; i++) { const c = CAM(i / 10); sec[Math.floor((i - 1) / 10)] += (Math.acos(Math.min(1, c.f.reduce((s, v, k) => s + v * p0.f[k], 0))) * 180) / Math.PI; p0 = c; } console.log('opening, degrees turned in each of the first 4 s (8 needed):', sec.map((v) => v.toFixed(1)).join(' ')); }
// the held pictures: is everything named there, whole, and clear of the caption band (0.64 .. 0.77 of the height)?
// a head is 0.67 m across; hair and hats stand about 0.12 m above it
const HEAD = 1.35, RAD = 0.345, rows = [];
for (const [t, , , , name, ...see] of R) for (const s of see) {
  const who = typeof s === 'string' ? s : null, k = s === 'she' ? HER : 1, q = who ? (() => { const a = whereAt(who, t); return [a.x, HEAD * k, a.z]; })() : s, a = shot(t, q); if (!a) { bad.push({ m: `${name}: ${who || 'the thing'} is behind the lens`, t0: t, t1: t }); continue; }
  const r = who ? a.r(RAD * k) : 0, w = who === 'she' ? 0.8 : 1, x0 = a.x - (r * w) / 0.5625, x1 = a.x + (r * w) / 0.5625, y0 = a.y - r, y1 = a.y + r + (who ? a.r(0.1 * k) : 0); if (who) rows.push(`${t.toFixed(1)}s ${name}: ${who} head ${(r * 100).toFixed(0)}%, centre ${a.x.toFixed(2)}, ${a.y.toFixed(2)}`);
  if (x0 < -1.02 || x1 > 1.02 || y1 > 1.0) bad.push({ m: `${name}: ${who || 'the thing'} is cut (${x0.toFixed(2)}..${x1.toFixed(2)}, top ${y1.toFixed(2)})`, t0: t, t1: t }); if (who && y0 < -0.28 && y1 > -0.54) bad.push({ m: `${name}: ${who}'s face is under the caption (${y0.toFixed(2)})`, t0: t, t1: t });
}
if (process.argv.includes('--heads')) console.log(rows.join('\n'));
for (const b of bad) console.log(`${b.t0.toFixed(2)}${b.t1 > b.t0 ? '-' + b.t1.toFixed(2) : ''}  ${b.m}`);
const a = CAM(0), z = CAM(END), same = Math.hypot(...a.p.map((v, k) => v - z.p[k])) + Math.hypot(...a.f.map((v, k) => v - z.f[k])) + Math.abs(a.fov - z.fov);
console.log(`${R.length} landings, ${path.toFixed(0)} m; fastest ${vmax[0].toFixed(1)} m/s at ${vmax[1].toFixed(1)} s, ${amax[0].toFixed(0)} deg/s at ${amax[1].toFixed(1)} s; nearest wall ${clear[0].toFixed(2)} m (${clear[2]}, ${clear[1].toFixed(1)} s), nearest person ${near[0].toFixed(2)} m (${near[2]}, ${near[1].toFixed(1)} s); last frame = frame 0: ${same < 1e-6}; problems ${bad.length}`);
void AT; void PILLOW;
