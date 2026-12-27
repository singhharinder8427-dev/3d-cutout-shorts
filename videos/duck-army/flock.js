// Where every duck of the army is, and where its two feet are, at any film time. Pure arithmetic (flock_check.mjs runs it in node).
// A duck follows a path by the distance it has walked; each foot is planted at a point of that path and stays there until it lifts.
import { clamp01, E, END, hash, LEN, lerp, sm, track, W } from './time.js';
import { ALLEYS, BANK, camAt, COUNTER, EV, GATE, inWater, LANE, NEWS, POND } from './map.js';

export const N = 1000;
const R1 = (i) => (i * 0.7548776662466927 + 0.5) % 1, R2 = (i) => (i * 0.5698402909980532 + 0.5) % 1;
/** The two feet of a duck that has walked `d` metres along at(d) -> [x, z, hx, hz]. L = step length, hw = half the track width. A gait that changes its step: L = { phi(d) -> strides, inv(strides) -> d }. */
export function feet(at, d, L, i, lift = 0.03, hw = 0.043) {
  const G = typeof L === 'number' ? { phi: (q) => q / (2 * L), inv: (u) => u * 2 * L } : L, out = [], h0 = hash(i, 5);
  for (const f of [0, 1]) { const u = G.phi(d) + f / 2 + h0, k = Math.floor(u), s = u - k, duty = 0.58, side = f ? -1 : 1;      // foot 0 = the duck's right (+z in its own space)
    const plant = (q) => { const p = at(G.inv(q + duty * 0.5 - f / 2 - h0) + 0.014); return [p[0] - p[3] * hw * side, p[1] + p[2] * hw * side, Math.atan2(-p[3], p[2])]; };
    if (s < duty) { const p = plant(k), roll = s > duty * 0.8 ? 0.5 * ((s - duty * 0.8) / (duty * 0.2)) : 0; out.push([p[0], 0.0015 + 0.012 * roll, p[1], -roll, p[2]]); }
    else { const v = (s - duty) / (1 - duty), e = v * v * (3 - 2 * v), a = plant(k), b = plant(k + 1); let dy = b[2] - a[2]; if (dy > Math.PI) dy -= 2 * Math.PI; if (dy < -Math.PI) dy += 2 * Math.PI; out.push([lerp(a[0], b[0], e), 0.004 + lift * Math.sin(Math.PI * v), lerp(a[1], b[1], e), -0.55 * Math.sin(Math.PI * Math.min(1, v * 1.25)), a[2] + dy * e]); } }
  return out;
}
const CUT = 0.42;
/** Short steps up to metre 0, long ones after it. */
export const GEAR = (l0, l1) => ({ phi: (d) => (d < 0 ? d / (2 * l0) : d / (2 * l1)), inv: (u) => (u < 0 ? u * 2 * l0 : u * 2 * l1) });
/** A path that comes along direction u (up to s = 0 at point a) and leaves along v, with a rounded corner. */
export const corner = (a, u, v, c = 0.42) => (s) => { if (s <= -c) return [a[0] + u[0] * s, a[1] + u[1] * s, u[0], u[1]]; if (s >= c) return [a[0] + v[0] * s, a[1] + v[1] * s, v[0], v[1]]; const k = (s + c) / (2 * c), q = 1 - k, A = [a[0] - u[0] * c, a[1] - u[1] * c], B = [a[0] + v[0] * c, a[1] + v[1] * c], hx = q * u[0] + k * v[0], hz = q * u[1] + k * v[1], h = Math.hypot(hx, hz) || 1; return [q * q * A[0] + 2 * q * k * a[0] + k * k * B[0], q * q * A[1] + 2 * q * k * a[1] + k * k * B[1], hx / h, hz / h]; };
const yawOf = (hx, hz) => Math.atan2(-hz, hx);

// ---------------------------------------------------------------- the parade: gate, lane, one of seven alleys. s = metres from the gate (negative: still in the yard)
const TURNR = 0.75;
/** Things ducks walk round: [x, z, half width]. Fixed for the whole march, so no foot slips. */
const AROUND = [[NEWS[0] - 0.12, NEWS[1], 0.5]];
function laneZ(x, z, who, south) { for (const [ax, az, r] of who) { const q = Math.exp(-(((x - ax) / 0.62) ** 2)), far = !south && z < az, goal = far ? lerp(-1.42, az - r + 0.02, (z + 1.45) / (az + 1.45)) : lerp(az + r, 1.45, clamp01((z + 1.45) / 2.9) ** 0.9); z = lerp(z, goal, q); } return z; }
function parade0(s, lat, alley, who = AROUND, south = false) {
  const X = ALLEYS[alley], z0 = lat * LANE; if (s < 0) { const u = -s, r0 = 2.0, a0 = 1.6, arc = (Math.PI / 2) * r0, zw = z0 * (1 - 0.4 * sm(0.4, 4, u)), q = r0 + zw;      // out of the door of the duck house, round a corner, through the gate
    if (u < a0) return [GATE + u, zw]; if (u < a0 + arc) { const a = (u - a0) / r0; return [GATE + a0 + q * Math.sin(a), -r0 + q * Math.cos(a)]; } return [GATE + a0 + q, -r0 - (u - a0 - arc)]; }
  const r = TURNR + (lat + 1) * 0.0, xc = X + r - lat * 0.42, s1 = GATE - xc, ar = (Math.PI / 2) * r, sq = lat * 0.42;
  if (s < s1) { const x = GATE - s, near = sm(3, 0, s1 - s), z = laneZ(x, z0, who, south); return [x, lerp(z, z0 * 1.0, 0), -1, 0, near]; }
  const zt = z0; if (s < s1 + ar) { const a = (s - s1) / r; return [xc - r * Math.sin(a), zt - r * (1 - Math.cos(a)), -Math.cos(a), -Math.sin(a)]; }
  return [X - sq * 1.0, zt - r - (s - s1 - ar), 0, -1];
}
/** The same with its true direction. */
export function parade(s, lat, alley, who = AROUND, south = false) { const a = parade0(s, lat, alley, who, south), b = parade0(s + 0.04, lat, alley, who, south), h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0], a[1], (b[0] - a[0]) / h, (b[1] - a[1]) / h]; }
const direct = (f) => (s) => { const a = f(s), b = f(s + 0.05), h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0], a[1], (b[0] - a[0]) / h, (b[1] - a[1]) / h]; };
/** Metres the parade has come since frame 0: a steady march; on "dinner" everybody freezes; then the rain chases them off. */
export const VMARCH = 1.12, marched = (T) => { const t1 = EV.dinner - 0.02, t2 = EV.dinner + 0.62, a = VMARCH * Math.min(T, t1); if (T < t2) return a; const u = T - t2, v = 1.75; return a + v * (u < 0.3 ? (u * u) / 0.6 : u - 0.15); };
/** Ducks that reach her doorstep before she stands there all keep to the south of the milk can. */
export const SOUTH = (i) => S0(i) + VMARCH * (W(26) + 0.25) > 24 - NEWS[0];
export const S0 = (i) => -19 + 66 * ((i + 0.5) / N) + 0.12 * (hash(i, 2) - 0.5);

// ---------------------------------------------------------------- one duck's free walk through marks [[T, x, z], ...] at eased speed
export function walkMarks(marks) {
  const seg = []; let d = 0; for (let k = 0; k + 1 < marks.length; k++) { const a = marks[k], b = marks[k + 1], l = Math.hypot(b[1] - a[1], b[2] - a[2]); seg.push({ t0: a[0], t1: b[0], a, b, d0: d, l }); d += l; }
  const tot = d, at = (s) => { let g = seg[0]; for (const q of seg) if (s >= q.d0 && q.l > 1e-6) g = q; const u = (s - g.d0) / Math.max(1e-6, g.l), hx = (g.b[1] - g.a[1]) / Math.max(1e-6, g.l), hz = (g.b[2] - g.a[2]) / Math.max(1e-6, g.l); return [lerp(g.a[1], g.b[1], u), lerp(g.a[2], g.b[2], u), hx, hz]; };
  return { at, tot, dist: (T) => { if (T <= marks[0][0]) return 0; for (const g of seg) if (T < g.t1) return g.d0 + g.l * lerp(sm(g.t0, g.t1, T), clamp01((T - g.t0) / (g.t1 - g.t0)), 0.5); return tot; } };
}

// ---------------------------------------------------------------- the pond: down the lane, in, bottoms up, heads up, charge
/** Places in the water, evenly spread; the first ones are the nearest to the lens. */
export const SPOTS = (() => { const out = []; for (let i = 0; out.length < 640 && i < 6000; i++) { const x = POND.x + (R1(i) * 2 - 1) * POND.a, z = POND.z + (R2(i) * 2 - 1) * POND.b; if (inWater(POND, x, z) < 0.93) out.push([x, z]); } return out.sort((p, q) => (q[0] * 0.8 + q[1]) - (p[0] * 0.8 + p[1])); })();
/** Start places: the lane, the grass between his last row and the water, and a second column that has come round the far shore. The third number: which way it walks. */
const DIRS = [[-1, 0], [0.05, 0.9987], [-1, 0]];
const START = (() => { const out = [], put = (n, f, k) => { for (let i = 0, m = 0; m < n && i < 5000; i++) { const p = f(R1(i), R2(i)); if (inWater(POND, p[0], p[1]) < 1.04) continue; out.push([...p, k]); m++; } }; put(230, (u, v) => [-13.6 + 12.5 * u, (v * 2 - 1) * LANE], 0); put(170, (u, v) => [-14.4 + 2.9 * u, -2.0 - 14 * v], 1); put(200, (u, v) => [-31 + 17 * u, -17.2 + 5.2 * v], 2); return out; })();
const shoreCross = (a, b) => { let u0 = 0, u1 = 1; if (inWater(POND, a[0], a[1]) < 1) return 0; for (let k = 0; k < 22; k++) { const m = (u0 + u1) / 2; if (inWater(POND, lerp(a[0], b[0], m), lerp(a[1], b[1], m)) > 1.0) u0 = m; else u1 = m; } return u1; };
const FULL = EV.pop - 0.4;                                                   // by now everyone is bottoms up
export const PONDERS = (() => {
  const free = SPOTS.map((p) => p.slice()), near = START.map((a, i) => ({ a, i, d: inWater(POND, a[0], a[1]) })).sort((p, q) => q.d - p.d), out = [];
  for (const { a, i } of near) {
    const v0 = 1.05, sees = EV.spot + 0.15 + 0.5 * hash(i, 11), go = lerp(EV.jump - 0.75, EV.jump - 0.1, hash(i, 12)), vr = 3.9, mv = DIRS[a[2]]; let best = null, bc = 1e9;
    free.forEach((b, k) => { const D = Math.hypot(b[0] - a[0], b[1] - a[1]), c = shoreCross(a, b), run = D * c, swim = D - run, need = (run + CUT) / vr + 0.12 + 0.34 + Math.max(0.3, (swim - 0.6) / 2.9), have = FULL - 0.3 - go, cost = (need > have ? 50 + need : 0) + (swim < 1.1 ? 9 : 0) + (((b[0] - a[0]) * mv[0] + (b[1] - a[1]) * mv[1]) / D < 0.05 ? 60 : 0) - 0.55 * swim + 0.5 * hash(i, k); if (cost < bc) { bc = cost; best = k; } }); if (best === null || bc > 40) continue;
    const b = free.splice(best, 1)[0], c = shoreCross(a, b), P = [lerp(a[0], b[0], c), lerp(a[1], b[1], c)], run = Math.hypot(P[0] - a[0], P[1] - a[1]), swim = Math.hypot(b[0] - P[0], b[1] - P[1]), tJ = go + 0.12 + (run + CUT) / vr, land = tJ + 0.34, hop = Math.min(0.9, swim * 0.6), arrive = Math.min(FULL, land + 0.35 + (swim - hop) / 2.5);
    const far = hash(i, 15), pop = EV.pop + 0.16 * hash(i, 13) ** 2 + 0.004 * Math.hypot(b[0] + 14, b[1] - 4), ch = EV.charge - 0.12 + 0.22 * hash(i, 14), oz = lerp(-0.6, 5.6, hash(i, 16)), gap = oz > 2.6 && oz < 4.6 ? (oz > 3.6 ? 4.6 + (oz - 3.6) * 1.2 : 2.6 - (3.6 - oz) * 1.2) : oz, o = [-7.0 + far, gap], c2 = 1 - shoreCross(o, b), Q = [lerp(b[0], o[0], c2), lerp(b[1], o[1], c2)], h = (() => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; })();
    out.push({ i, a, b, sees, go, vr, tJ, land, P, run, hop, arrive, swim, pop, ch, Q, out: o, v0, h, path: corner(a, DIRS[a[2]], h), gear: GEAR(0.17, 0.32) });
  } return out; })();
const diving = (T, p) => sm(p.land + 0.3 + 0.35 * hash(p.i, 19), p.land + 0.66 + 0.35 * hash(p.i, 19), T) * (1 - sm(p.pop - 0.07, p.pop + 0.09, T));
export const VSWIM = 3.7, VRUN = 4.1;
/** Duck p of the pond at film time T, or null when it is not in this scene. */
export function pondDuck(p, T, out) {
  const { a, b, P, Q } = p; Object.assign(out, { up: 0, bow: 0, turn: 0, nod: 0, open: 0, wing: 0, wet: 0, pitch: 0, roll: 0, feet: null, y: 0, swim: false, lid: 0 });
  if (T < p.tJ) { // marching; then it has seen the water; then it runs
    const t = T - p.go, stop = p.sees + 0.25, d = -CUT + (t < 0 ? p.v0 * (Math.min(T, stop) - stop) : Math.min(p.run + CUT, p.vr * (t < 0.24 ? (t * t) / 0.48 : t - 0.12))), q = p.path(d), look = sm(p.sees, p.sees + 0.16, T) * (1 - sm(0, 0.25, t)), k = sm(0, 0.25, t); out.x = q[0]; out.z = q[1]; out.yaw = yawOf(q[2], q[3]); out.feet = feet(p.path, d, p.gear, p.i, 0.03 + 0.03 * k, 0.052);
    const want = Math.atan2(-(POND.z - q[1]), POND.x - q[0]) - out.yaw; out.turn = -look * Math.max(-1.3, Math.min(1.3, Math.atan2(Math.sin(want), Math.cos(want)))); out.up = 0.05 * look; out.pitch = -0.3 * k; out.wing = 0.45 * k * (0.6 + 0.4 * Math.sin(T * 12 + p.i)); out.open = k > 0.5 ? 0.7 : look * 0.6 * Math.max(0, Math.sin(T * 9 + p.i)); return out; }
  const hd = (A, B) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; return [(B[0] - A[0]) / l, (B[1] - A[1]) / l]; };
  if (T < p.land) { const h = hd(a, b), u = (T - p.tJ) / (p.land - p.tJ); out.x = P[0] + h[0] * p.hop * u; out.z = P[1] + h[1] * p.hop * u; out.y = 0.42 * Math.sin(Math.PI * Math.min(1, u * 0.92)) - 0.24 * u * u; out.yaw = yawOf(h[0], h[1]); out.pitch = -0.35 - 0.5 * u; out.wing = 0.85; out.open = 1; out.dangle = true; return out; }
  out.swim = true; const wl = POND.y, dv = diving(T, p); out.wet = 1;
  if (T < p.ch) { const s = sm(p.land, p.arrive, T), h = hd(a, b), x0 = P[0] + h[0] * p.hop, z0 = P[1] + h[1] * p.hop; out.x = lerp(x0, b[0], s); out.z = lerp(z0, b[1], s); const y1 = yawOf(h[0], h[1]), face = Math.atan2(-(4.6 - b[1]), -14.2 - b[0]) + 0.5 * (hash(p.i, 17) - 0.5), k = sm(p.pop - 0.05, p.pop + 0.1, T), dy = Math.atan2(Math.sin(face - y1), Math.cos(face - y1)); out.yaw = y1 + dy * (dv > 0.5 || k > 0 ? 1 : 0) * 1; const bobY = 0.012 * Math.sin(T * 3.1 + p.i * 2.1); out.y = wl - 0.21 + bobY; out.pitch = -0.62; out.nod = -0.12; out.bow = -0.5;
    if (dv > 0) { out.pitch = lerp(-0.62, -2.35, dv); out.y = lerp(out.y, wl + 0.20, dv) + 0.02 * dv * Math.sin(T * 7 + p.i); out.bow = lerp(-0.5, 0.2, dv); out.nod = lerp(-0.12, 0, dv); out.tail = dv; } const po = T - p.pop; if (po > 0 && po < 1.6) { out.up = 0.09 * Math.exp(-po * 1.2); out.open = po < 0.35 ? 0.8 : 0; out.lid = po > 0.62 && po < 0.74 ? 1 : 0; } return out; }
  { const h = hd(b, p.out), t = T - p.ch, l1 = Math.hypot(Q[0] - b[0], Q[1] - b[1]), acc = 0.35, D = (q) => (q < acc ? (q * q) / (2 * acc) : q - acc / 2), dw = VSWIM * D(t), f = (s) => [b[0] + h[0] * s, b[1] + h[1] * s, h[0], h[1]]; out.yaw = yawOf(h[0], h[1]);
    if (dw < l1) { const q = f(dw), near = sm(1.0, 0, l1 - dw); out.x = q[0]; out.z = q[1]; out.y = lerp(wl - 0.17, 0, near * near) + 0.03 * Math.sin(T * 13 + p.i); out.pitch = lerp(-0.45, -0.28, near); out.wing = 0.75 * (0.6 + 0.4 * Math.sin(T * 13 + p.i)) * sm(0, 0.15, t); out.open = 0.8 * (Math.sin(T * 11 + p.i * 3) > -0.2 ? 1 : 0.3); out.bow = -0.3; out.nod = -0.1; out.spray = true; return out; }
    out.swim = false; const tw = (() => { let q = l1 / VSWIM + acc / 2; return q; })(), ds = VRUN * (t - tw), q = f(l1 + ds); out.x = q[0]; out.z = q[1]; out.y = 0; out.feet = feet((s) => f(l1 + s), ds, 0.31, p.i, 0.055); out.pitch = -0.28; out.wing = 0.5 * (0.55 + 0.45 * Math.sin(T * 12 + p.i)); out.open = Math.sin(T * 10 + p.i * 3) > 0 ? 0.9 : 0.15; out.bow = -0.12; out.run = true; return out; }
}
void E; void END; void track; void COUNTER; void BANK; void camAt; void direct;
