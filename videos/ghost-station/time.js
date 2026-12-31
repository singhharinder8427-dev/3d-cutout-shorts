// Film time of "The Station a Ghost Closed": word times, events, places, trains, the hour. Pure numbers (no three.js), so node can check them too.
import WORDS from './words.js';
export const W = (i) => WORDS[i].start, WE = (i) => WORDS[i].end;
export const END = 71.7;
export const clamp01 = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], sm(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
/** World: rails along x at z 0 in a cutting (z -1.4..1.4, bed y -0.35); platform z 1.4..5.4, y 0; one-room station z 5.4..8.6, x -1.7..2.8; her side is z < -1.4, y 0. People are about 1.3 m tall, everything is built to that. */
export const YOU = [0.4, 2.3], BED = -0.35, EDGE = 1.4, WALL = 5.4, DOOR = [0.2, 1.0, 1.58], WIN = [1.5, 2.4, 0.72, 1.5], TICK = [-1.25, -0.55, 0.78, 1.36], BELL = [2.35, 1.34, 4.7], BOARD = [6.3, 3.4];
export const EV = { raise: W(40), call: W(41), say: W(44), turn: W(55) - 0.2, turned: W(59), whistle: W(61), engine: 21.1, clear: 29.0, face: 30.45, rise: W(104) - 0.35, risen: 33.7, ask: W(109), drop: 36.35, land: W(114), run: 37.35, inside: 38.45, shut: W(120) + 0.1, bell: W(126), out: 42.6, point: W(148) - 0.25, flower: 49.3, pull: W(187), clap: W(193), sit: W(198), lock: 65.35, leave: 66.05, lamp: 69.0 };
// ---------------------------------------------------------------- her: where she stands [from, x, z]; she never walks. She changes place only when a train, a wall or the edge of the picture hides her
export const HER = [[-9, -0.55, -3.9], [24.0, -0.53, -3.0], [25.4, -0.52, -2.2], [26.75, -0.5, -1.62], [28.1, 0.2, 1.84], [42.0, 4.7, -3.1], [53.9, 1.95, 6.15], [66, -0.55, -3.9]];
/** in 28.1-42 she is behind you: drawn only from HID on, exactly on the lens's line through your body, then she leans out over your shoulder */
export const HID = 32.25;
export const herAt = (T) => { let k = HER[0]; for (const h of HER) if (T >= h[0]) k = h; return k; };
// ---------------------------------------------------------------- trains, all towards +x. The goods train of 1960s four-wheeled wagons: closed, then flat and empty
export const VG = 7.4, FRONT = -0.45 - 0;      // the engine's front crosses the lens's line at EV.engine
export const goodsX = (T) => FRONT + (T - EV.engine) * VG;      // the front of the engine
/** [kind, from the engine's front to the wagon's front, length] */
export const GOODS = [['engine', 0, 6.0], ['tender', 6.2, 2.9]]; { let q = 9.5; for (let i = 0; i < 4; i++) { GOODS.push(['closed', q, 4.8]); q += 5.3; GOODS.push(['flat', q, 4.2]); q += 4.7; } GOODS.push(['closed', q, 4.8]); q += 5.3; GOODS.push(['van', q, 3.7]); q += 3.7; GOODS.len = q; }
/** the evening's last train: its rear end (the red lamp). It stands at the platform, pulls out from 67.2 and is just leaving the picture at frame 0 */
const VL = 3.7, TL = [66.9, 70.4]; const run = (T) => { const u = T - TL[0], d = TL[1] - TL[0]; return u <= 0 ? 0 : u < d ? (VL * u * u) / (2 * d) : VL * (d / 2 + u - d); };
export const lastRear = (T) => { const t = T < 20 ? T + END : T; return -3.95 - run(END) + run(t); };
/** the train that does not stop any more: front crosses x 1.4 at 53.1 */
export const VP = 13.5, passFront = (T) => 1.4 + (T - 53.12) * VP, COACH = 9.6;
// ---------------------------------------------------------------- the hour as weights: night, dawn (grey violet), old (42 grey years), eve (2009, low gold sun)
const H = { night: track([[0, 1], [42.2, 1], [44.6, 0], [67.4, 0], [70.0, 1]]), dawn: track([[42.2, 0], [44.6, 1], [53.0, 1], [55.0, 0]]), old: track([[53.0, 0], [55.0, 1], [57.2, 1], [58.4, 0]]), dusk: track([[57.2, 0], [58.4, 1], [62.2, 1], [63.2, 0]]), eve: track([[62.2, 0], [63.2, 1], [67.4, 1], [70.0, 0]]) };
export const hour = (T) => ({ night: H.night(T), dawn: H.dawn(T), old: H.old(T), dusk: H.dusk(T), eve: H.eve(T) });
/** weeds and creepers over the closed station: 42 years in two seconds; back again as the old story is told; new paint for 2009 */
export const wild = track([[54.2, 0], [56.6, 1], [57.1, 1], [58.3, 0]]), paint = track([[62.35, 0], [63.15, 1], [68.5, 1], [69.2, 0]]);
export const BENCH = 0.34;      // the lid of the tin trunk
