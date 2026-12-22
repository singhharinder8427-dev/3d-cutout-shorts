// Where everything is at film time T (seconds): both trucks on one real timeline, the ice surface and its wave.
// x = east (the way the trucks drive), y = up, z = south; the drivers sit on the north (-z) side, so the main lens is north of the road.
// Pure functions of T: any frame can be drawn in any order. Metres and seconds.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start;
export const TAU = Math.PI * 2;
export const clamp01 = (u) => Math.min(1, Math.max(0, u));
export const lerp = (a, b, u) => a + (b - a) * u;
export const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** [[t, v], ...] with smooth steps. */
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
/** Position from a speed curve [[t, m/s], ...] (straight lines between keys). */
const drive = (x0, keys) => (t) => { let p = x0; for (let i = 1; i < keys.length; i++) { const [a, va] = keys[i - 1], [b, vb] = keys[i]; if (t <= a) break; const e = Math.min(t, b), v = va + ((vb - va) * (e - a)) / (b - a); p += ((va + v) / 2) * (e - a); } if (t < keys[0][0]) p += (t - keys[0][0]) * keys[0][1]; const L = keys[keys.length - 1]; if (t > L[0]) p += (t - L[0]) * L[1]; return p; };

export const V25 = 25 / 3.6;                                    // m/s: the trucker's speed whenever he drives
export const TT = { crack: W(164) - 0.02, hood: W(74), rope: 63.05, stopH: 63.25 };
// the cab's x. The trucker holds 25 km/h except for the stop at the hut; the rival catches up at the stop, then does 50 km/h.
export const heroX = drive(-37, [[0, V25], [17, V25], [19.6, 0], [25.3, 0], [28.1, V25], [62.6, V25], [TT.stopH, 0]]);
export const rivalX = drive(-54, [[0, V25], [14, V25], [15.5, 9.9], [18.2, 9.9], [20.1, 0], [25.25, 0], [27.7, 7.6], [30.4, 7.6], [31.5, 10], [32.75, 10], [34.4, 14], [44.4, 14], [47.4, 8.5], [47.9, 0]]);
export const speedOf = (f, t) => (f(t + 0.05) - f(t - 0.05)) / 0.1;
export const MAP = { stop: heroX(22), neck: [124, 139], gate: 131, hole: [rivalX(50) - 2.4, 0.6, 9.2, 5.0], hutZ: 10 };
MAP.shore = rivalX(TT.crack) + 21.5; MAP.radar = MAP.hole[0] - 38;
export const crackEdge = (a) => 1 + 0.07 * Math.sin(5 * a + 1) + 0.05 * Math.sin(11 * a + 2) + 0.03 * Math.sin(23 * a);     // the jagged rim of the big hole (also in ice.js's shader)

// lanes: z of each truck
const bypass = (x) => -2 - 6.2 * sm(MAP.hole[0] - 23, MAP.hole[0] - 8, x);
export const heroZ = (t) => bypass(heroX(t));
export const rivalZ = (t) => lerp(lerp(-2, 2.3, sm(14.2, 17.4, t)), 0.6, sm(31.2, 33.5, t));
export const heroYaw = (t) => { const x = heroX(t); return Math.atan2(-(bypass(x + 0.5) - bypass(x - 0.5)), 1); };

// ---------------------------------------------------------------- the ice as a surface
const L0 = 22;                                                   // wave length, m
const AMP = track([[36.6, 0], [37.5, 0.15], [37.95, 1.9], [38.4, 1.9], [39.2, 1.25], [43.6, 1.5], [47.5, 1.35], [48.6, 0.4], [50.5, 0.06], [53, 0]]);
const WIDE = track([[36.6, 8.5], [38.2, 9.5], [39.4, 27], [47, 30]]);
const PHASE = track([[42.4, Math.PI], [43.5, 0]]);              // the truck starts in the trough (the ice bends under it), then sits on the crest
const lead = (t) => track([[43.7, 0], [44.3, 1]])(t) * (1 - sm(45.3, 45.6, t));
const leadX = (t) => lerp(rivalX(43.9) + 24, MAP.shore - 3, clamp01((t - 43.9) / 1.4));
const backA = (t) => sm(45.95, 46.25, t) * (1 - sm(47.6, 48.3, t));
const backX = (t) => MAP.shore - 3 - 14 * (t - 46.02);
/** Height of the moving ice over its rest level (0) at x, z. */
export function wave(x, z, t) {
  let y = 0;
  const hx = heroX(t) - 3, hz = heroZ(t), dh = ((x - hx) / 6.5) ** 2 + ((z - hz) / 4.5) ** 2;
  if (dh < 9) y -= (0.05 + 0.2 * sm(4.45, 4.95, t) * (1 - sm(5.9, 6.6, t))) * Math.exp(-dh);       // the ice sags under the trucker as he says "sink"
  const rx = rivalX(t) - 3, on = sm(MAP.neck[1], MAP.neck[1] + 8, x) * (1 - sm(MAP.shore - 2.5, MAP.shore + 2.5, x)), a = AMP(t);
  if (a > 0 && on > 0) { const u = x - rx, zz = (z - 0.6) / 17, env = Math.exp(-((u / WIDE(t)) ** 2) - zz * zz), near = sm(38.0, 39.3, t); y += on * a * (env * near * Math.cos((u * TAU) / L0 + PHASE(t)) - (1 - near) * Math.exp(-((u / 8.5) ** 2) - (((z - 0.6) / 4.6) ** 2))); }
  if (on > 0 && t > 43.7 && t < 48.4) { const l = lead(t), b = backA(t), k = Math.exp(-((z / 22) ** 2)); if (l > 0) y += on * l * 1.5 * k * Math.exp(-(((x - leadX(t)) / 4.2) ** 2)); if (b > 0) y += on * b * 1.6 * k * Math.exp(-(((x - backX(t)) / 3.4) ** 2)); }
  return y;
}
/** How far the ploughed road reaches from the middle, each side (wider at the hut, the radar trailer and round the hole). */
export const roadN = (x) => 6.2 + 5.5 * (sm(76, 84, x) - sm(104, 112, x)) + 5 * (sm(232, 238, x) - sm(MAP.shore + 2, MAP.shore + 8, x));
export const roadS = (x) => 6.2 + 7 * (sm(74, 82, x) - sm(103, 111, x)) + 2.5 * (sm(MAP.radar - 12, MAP.radar - 6, x) - sm(MAP.shore + 2, MAP.shore + 8, x));
/** The still ground: snowbanks along the road, drifts, the neck of land, the shore and its hills. */
export function still(x, z) {
  const e = z < 0 ? -z - roadN(x) : z - roadS(x), land = sm(MAP.neck[0], MAP.neck[0] + 5, x) * (1 - sm(MAP.neck[1] - 5, MAP.neck[1], x)), sh = sm(MAP.shore, MAP.shore + 15, x);
  let y = 0;
  if (e > -0.5) { const b = Math.exp(-(((e - 0.9) / 0.75) ** 2)); y += b * (0.46 + 0.16 * Math.sin(x * 1.7 + z) + 0.1 * Math.sin(x * 4.1)) + sm(0.2, 2, e) * (0.14 + 0.07 * Math.sin(x * 0.5 + z * 0.8) + 0.05 * Math.sin(x * 1.3 - z * 0.6)); }
  y += 0.55 * land + sm(3, 14, e) * land * 1.6 * (0.7 + 0.3 * Math.sin(x * 0.9 + z * 0.35)) + 2.1 * sh + sh * sm(3, 24, e) * (3.4 + 1.2 * Math.sin(x * 0.12 + z * 0.1));
  const far = Math.abs(z); if (far > 70) y += 16 * sm(70, 150, far) * (0.65 + 0.35 * Math.sin(x * 0.021 + far * 0.03) + 0.2 * Math.sin(x * 0.06 + 2)) ;
  if (x > MAP.shore + 40) y += 14 * sm(MAP.shore + 45, MAP.shore + 160, x) * sm(12, 60, far + 6);
  return y;
}
export const ground = (x, z, t) => still(x, z) + wave(x, z, t);
/** Inside the big hole at time t (after the crack)? */
export const inHole = (x, z, t, grow = 1) => { if (t < TT.crack) return false; const [cx, cz, a, b] = MAP.hole, u = (x - cx) / a, v = (z - cz) / b; return Math.hypot(u, v) < crackEdge(Math.atan2(v, u)) * grow; };

// ---------------------------------------------------------------- truck poses {x, y, z, yaw, pitch, roll}
export function heroPose(t) { const x = heroX(t), z = heroZ(t), a = ground(x + 1.7, z, t), b = ground(x - 7.5, z, t); return { x, z, y: lerp(b, a, 7.5 / 9.2), yaw: heroYaw(t), pitch: Math.atan2(a - b, 9.2), roll: 0 }; }
const SINK = track([[TT.crack + 0.1, 0], [TT.crack + 0.75, 1.35], [TT.crack + 1.5, 1.05], [52, 1.35], [60, 1.75], [W(224) - 0.1, 1.9], [W(225) + 0.75, 4.6]]), NOSE = track([[TT.crack + 0.05, 0], [TT.crack + 0.7, 0.4], [TT.crack + 1.4, 0.27], [60, 0.2], [W(224), 0.22], [W(225) + 0.6, 0.5]]);
export function rivalPose(t) {
  const x = rivalX(t), z = rivalZ(t), v = speedOf(rivalX, t), rough = sm(6, 9, v) * sm(27.5, 28.5, t) * (1 - 0.5 * sm(44, 47, t)), a = ground(x + 1.7, z, t), b = ground(x - 7.5, z, t), after = t > TT.crack ? 1 : 0;
  const bump = rough * (0.045 * Math.sin(t * 19) + 0.03 * Math.sin(t * 31 + 1));
  if (after) { const bob = 0.05 * Math.sin(t * 1.7) * sm(49, 51, t); return { x, z, y: (1 - sm(TT.crack, TT.crack + 0.4, t)) * lerp(b, a, 0.8) - SINK(t) + bob, yaw: 0.1 * sm(TT.crack, TT.crack + 0.8, t), pitch: NOSE(t) + 0.02 * Math.sin(t * 1.3), roll: 0.09 * sm(TT.crack + 0.1, TT.crack + 0.8, t) + 0.02 * Math.sin(t * 1.1) }; }
  return { x, z, y: lerp(b, a, 7.5 / 9.2) + bump, yaw: Math.atan2(-(rivalZ(t + 0.05) - rivalZ(t - 0.05)), Math.max(0.3, rivalX(t + 0.05) - rivalX(t - 0.05))), pitch: Math.atan2(a - b, 9.2) + rough * 0.02 * Math.sin(t * 23), roll: rough * 0.014 * Math.sin(t * 17 + 2) };
}
