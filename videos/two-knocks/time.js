// Film time for the whole Short: events on the voice's words, the ONE camera curve, where everyone is. No drawing here, so node can check it (route_check.mjs).
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = +(WE(WORDS.length - 1) + 0.07).toFixed(3);
export const cl = (x) => Math.min(1, Math.max(0, x)), sm = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); }, lerp = (a, b, k) => a + (b - a) * k;

// ---------------------------------------------------------------- the room, in metres: shared wall z = 0, your room z > 0, Sonu's z < -0.12
export const ROOM = { x0: -3.0, x1: 2.0, z1: 3.0, h: 2.9 }, VENT = { x0: -0.25, x1: 0.85, y0: 2.08, y1: 2.72 }, BED = { x0: -1.08, x1: 0.98, z0: 0.03, z1: 0.95, top: 0.62, under: 0.46 };
export const S = 0.7;                                              // the boy: a card drawn at seven tenths
export const HEAD = [0, 1.125, 0.37], FIST = [0.23, 1.08, 0.035], DRAW = [0.43, 1.25], MUM = [-2.0, 0.27, 1.26], ITS = [0.02, 0.255, 0.55];

// ---------------------------------------------------------------- the knocks: [time, who]
export const YOU = [W(5) + 0.06, W(6) + 0.07, 7.74, 8.02, W(118) + 0.03, W(118) + 0.36], ANSWER = [3.52, 3.86, 8.66, 8.98], BEDK = [38.84, 39.16];
export const EV = { bedK: BEDK, scoot: [40.95, 42.35], feetUp: W(146) + 0.1, trunk: [49.35, 50.35], itIn: [50.45, 51.25] };
/** how far a fist is from the wall (0 touching .. 1 drawn back) for a list of hits */
export const swing = (T, hits, back = 0.22, out = 0.2) => { let k = 1; for (const h of hits) { const d = T - h; if (d < 0) k = Math.min(k, sm(0, back, -d)); else k = Math.min(k, 0.72 * sm(0.03, out, d) + (d > out ? 0.28 : 0)); } return k; };
export const ring = (T, hits, f = 60, d = 9) => hits.reduce((a, h) => a + (T >= h ? Math.exp(-(T - h) * d) * Math.sin((T - h) * f) : 0), 0);
/** like pulse, but it swells for a moment before the hit, so a body leans into it instead of snapping */
export const heave = (T, hits, d = 7, pre = 0.13) => hits.reduce((a, h) => Math.max(a, T >= h ? Math.exp(-(T - h) * d) : sm(-pre, 0, T - h)), 0);
export const pulse = (T, hits, d = 7) => hits.reduce((a, h) => Math.max(a, T >= h ? Math.exp(-(T - h) * d) : 0), 0);

// ---------------------------------------------------------------- where you are on the bed: root z (against the wall, ear on it, at the edge)
export const youZ = (T) => { let z = 0.37; z = lerp(z, 0.31, sm(W(85) - 0.2, W(86) + 0.1, T) * (1 - sm(28.6, 29.6, T))); z = lerp(z, 0.31, sm(36.55, 37.1, T) * (1 - sm(38.8, 39.1, T))); z = lerp(z, 0.8, sm(...EV.scoot, T)); z = lerp(z, 0.42, sm(EV.feetUp, EV.feetUp + 0.38, T)); if (T > 51.5) z = 0.37; return z; };

// ---------------------------------------------------------------- the camera: one list of landings, one smooth curve
const FOV = 58, TAN = Math.tan((FOV * Math.PI) / 360), H0 = HEAD;
const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
/** aim: the points a and b share the frame (k = weight of b), a at `frac` of the height */
const two = (t, p, a, b, k = 0.5, frac = 0.42) => { const da = a.map((v, i) => v - p[i]), db = b.map((v, i) => v - p[i]), ha = Math.atan2(da[0], da[2]), hb = Math.atan2(db[0], db[2]); let dh = hb - ha; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; const h = ha + dh * k, d = Math.hypot(da[0], da[2]); return [t, p, [p[0] + Math.sin(h) * d, a[1] - (0.5 - frac) * 2 * d * TAN, p[2] + Math.cos(h) * d]]; };
const one = (t, p, a, frac = 0.42, k = 0) => two(t, p, a, FIST, k, frac), at = (t, p, l) => [t, p, l];
/** aim: your whole head and the point b both inside the frame; if they do not fit, your head wins */
const pair = (t, p, b = FIST, frac = 0.42, a = H0) => { const da = Math.atan2(a[0] - p[0], a[2] - p[2]), d = Math.hypot(a[0] - p[0], a[2] - p[2]), al = Math.asin(0.262 / d), rel = (h) => { let q = h - da; while (q > Math.PI) q -= 2 * Math.PI; while (q < -Math.PI) q += 2 * Math.PI; return q; }, hb = rel(Math.atan2(b[0] - p[0], b[2] - p[2])), be = 0.055, lo = Math.min(-al, hb - be), hi = Math.max(al, hb + be), half = Math.atan(TAN * 9 / 16) * 0.97; let c = (lo + hi) / 2; if (hi - lo > 2 * half) c = hb < 0 ? al - half : half - al; return [t, p, [p[0] + Math.sin(da + c) * d, a[1] - (0.5 - frac) * 2 * d * TAN, p[2] + Math.cos(da + c) * d]]; };
const EAR = [0.13, 1.105, 0.22], F0 = pair(0, [0.98, 1.14, 1.22], FIST, 0.44);
export const KEYS = [
  F0, pair(1.0, [1.38, 1.18, 1.62]), pair(2.1, [0.88, 1.2, 1.94]), pair(3.1, [0.36, 1.2, 1.80]), pair(4.1, [0.62, 1.2, 1.38]),
  pair(5.35, [0.60, 1.18, 1.86], [0.60, 1.25, 0], 0.45), one(7.0, [0.80, 1.2, 1.32], H0, 0.42, 0.25),
  pair(8.4, [0.94, 1.18, 1.54]), pair(9.55, [0.98, 1.18, 1.62]), pair(10.08, [0.76, 1.15, 1.36], [0.23, 0.85, 0.05], 0.36), pair(11.3, [0.74, 1.15, 1.40], [0.23, 0.95, 0.05], 0.38), one(11.85, [0.98, 1.17, 1.66], H0, 0.42, 0.1), one(12.35, [0.98, 1.17, 1.66], H0, 0.42, 0.05),
  at(13.35, [0.56, 1.14, 1.74], [-1.95, 0.42, 1.40]), at(13.75, [0.50, 1.13, 1.74], [-1.95, 0.42, 1.40]), at(14.22, [0.14, 1.12, 1.72], [-1.98, 0.36, 1.38]), at(16.3, [0.08, 1.11, 2.04], [-2.0, 0.34, 1.36]), at(16.82, [-0.30, 1.08, 1.94], [-2.0, 0.30, 1.35]), at(17.2, [-0.31, 1.08, 1.92], [-2.0, 0.30, 1.35]),
  pair(18.35, [0.76, 1.14, 1.50]), pair(20.35, [0.98, 1.18, 1.56]), one(20.87, [0.70, 1.18, 1.32], H0, 0.42, 0.25), one(22.1, [0.86, 1.18, 1.46], H0, 0.42, 0.2), one(22.63, [0.62, 1.17, 1.20], H0, 0.43, 0.15), one(23.9, [0.72, 1.18, 1.32], H0, 0.43, 0.15), one(25.1, [1.0, 1.18, 1.46], H0, 0.43, 0.2),
  one(25.62, [0.78, 1.17, 1.24], EAR, 0.42, 0.1), one(26.7, [0.72, 1.18, 1.26], EAR, 0.42, 0.1), at(27.62, [0.66, 1.72, 1.10], [0.34, 2.25, 0.0]),
  at(28.75, [0.45, 2.36, 0.56], [0.2, 2.25, -1.2]), at(29.36, [0.37, 2.40, 0.12], [0.1, 2.14, -1.5]), at(30.5, [0.33, 2.40, 0.03], [0.03, 2.04, -1.6]), at(31.02, [0.28, 2.40, -0.26], [0.0, 2.0, -1.7]), at(31.42, [0.29, 2.38, -0.22], [0.0, 2.0, -1.7]),
  one(32.72, [0.70, 1.42, 1.38], H0, 0.44, 0.1), one(34.0, [0.86, 1.2, 1.44], H0, 0.42, 0.2), pair(35.05, [1.02, 1.18, 1.52]), pair(35.57, [0.82, 1.18, 1.30]),
  pair(36.75, [0.92, 1.18, 1.38]), one(37.26, [0.72, 1.17, 1.18], EAR, 0.42, 0.1), one(37.85, [0.70, 1.17, 1.18], EAR, 0.42, 0.1), one(38.36, [0.36, 1.16, 1.30], EAR, 0.42, 0.1), one(39.5, [0.60, 1.12, 1.52], H0, 0.4, 0.1), at(40.95, [0.60, 0.86, 1.86], [0.04, 0.80, 0.6]), at(41.75, [0.46, 0.44, 2.14], [0.02, 0.34, 0.7]),
  at(43.75, [0.30, 0.36, 1.98], [-0.05, 0.29, 0.3]), at(44.3, [0.12, 0.33, 1.64], [-0.12, 0.28, 0.1]), at(45.1, [0.12, 0.34, 1.66], [-0.10, 0.29, 0.1]), at(45.85, [0.66, 0.90, 2.06], [0.02, 0.92, 0.5]), at(46.98, [1.36, 1.2, 0.68], [-1.2, 0.80, 0.79]), at(47.75, [1.32, 1.19, 0.72], [-1.2, 0.82, 0.80]), at(48.5, [1.02, 1.1, 1.36], [-0.05, 0.99, 0.44]), at(49.1, [0.98, 1.0, 1.46], [-0.02, 0.9, 0.45]),
  at(49.85, [0.70, 0.46, 1.96], [0.06, 0.31, 0.6]), at(50.6, [0.46, 0.36, 1.76], [0.03, 0.25, 0.5]), at(51.12, [0.30, 0.31, 1.48], [0.02, 0.215, 0.5]), at(52.98, [0.02, 0.31, 1.50], [0.03, 0.215, 0.5]), at(53.46, [0.08, 0.30, 1.33], [0.02, 0.18, 0.5]), at(53.62, [0.12, 0.31, 1.33], [0.02, 0.19, 0.5]), at(54.15, [0.52, 0.80, 1.32], [0.10, 0.80, 0.3]), [END, F0[1], F0[2]]];
void unit;
const mono = (t, v) => { const n = t.length, s = [], m = new Array(n).fill(0); for (let i = 0; i < n - 1; i++) s.push((v[i + 1] - v[i]) / (t[i + 1] - t[i])); m[0] = s[0]; m[n - 1] = s[n - 2]; for (let i = 1; i < n - 1; i++) if (s[i - 1] * s[i] > 0) { const h0 = t[i] - t[i - 1], h1 = t[i + 1] - t[i], a = 2 * h1 + h0, b = h1 + 2 * h0; m[i] = (a + b) / (a / s[i - 1] + b / s[i]); } return (T) => { if (T <= t[0]) return v[0]; if (T >= t[n - 1]) return v[n - 1]; let i = 0; while (t[i + 1] < T) i++; const h = t[i + 1] - t[i], u = (T - t[i]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * v[i + 1] + (u3 - u2) * h * m[i + 1]; }; };
// position and aim are smoothed apart: the aim as a heading and a tilt, so a turn is a turn
const TT = KEYS.map((k) => k[0]), HD = [], TL = []; KEYS.forEach(([, p, l], i) => { const d = l.map((v, k) => v - p[k]); let h = Math.atan2(d[0], d[2]); if (i) { while (h - HD[i - 1] > Math.PI) h -= 2 * Math.PI; while (h - HD[i - 1] < -Math.PI) h += 2 * Math.PI; } HD.push(h); TL.push(Math.atan2(d[1], Math.hypot(d[0], d[2]))); });
const C = [0, 1, 2].map((k) => mono(TT, KEYS.map((q) => q[1][k]))), CH = mono(TT, HD), CT = mono(TT, TL);
export const cam = (T) => { const p = C.map((f) => f(T)), h = CH(T), e = CT(T); return { p, d: [Math.sin(h) * Math.cos(e), Math.sin(e), Math.cos(h) * Math.cos(e)], h, e }; };
export { FOV, WORDS };
