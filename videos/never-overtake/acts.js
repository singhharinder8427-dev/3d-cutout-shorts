// Who does what, when: every motion of every person on film time (storyboard.md). Metres in the jeep's frame; hands on their contact frames.
import { V } from './base.js';
import { HEADY, reach } from './folk.js';
import { HORN, LEVER, PEDAL, WHEEL } from './jeep.js';
import { SEATD } from './truck.js';
import { backX, backZ, dipY, END, EV, FLOOR, lerp, REAR, SEAT, sm, steer, track, truckX, truckZ, W, WE } from './time.js';
import WORDS from './words.js';
export const S = { you: 0.68, papa: 0.76, driver: 0.76, mother: 0.72, girl: 0.56 };
/** 0 in your seat, 1 kneeling on the back seat (you climb over while the lens is on the line behind) */
export const atBack = (T) => (T > 47.8 ? 1 : 0);
export const home = { you: () => [SEAT.you[0], 0, SEAT.you[1]], papa: () => [SEAT.papa[0], 0, SEAT.papa[1]], mother: (T) => [backX(T) + 0.38, 0, backZ(T) + 2.25], girl: (T) => [backX(T) - 0.37, 0, backZ(T) + 2.25], driver: (T) => [truckX(T) + SEATD[0] + 0.27 * sm(37.0, 37.6, T), 0, truckZ(T) + SEATD[2]] };
/** seated, knees forward: feet on the floor in front; Papa's right foot goes to the brake */
export const press = (T) => track([[40.6, 0], [EV.pedal, 1], [41.35, 1], [41.6, 0.35], [EV.pedal2, 1], [END - 0.5, 1]])(T) * (T < 45.3 ? 1 : 1);
export function seated(n, T) { const [x, , z] = home[n](T), k = n === 'girl' ? 0.32 : 0.4, o = 0.085 * (S[n] / 0.7), fl = n === 'driver' ? 1.045 + dipY(T) : FLOOR, feet = [-1, 1].map((s) => [x + s * o, fl, z - k]); if (n === 'papa') { const p = press(T), up = Math.sin(Math.PI * Math.min(1, p)) * 0.02; feet[1] = [lerp(feet[1][0], PEDAL.x, sm(40.2, 40.5, T)), fl + 0.075 * sm(40.2, 40.5, T) - 0.05 * p + up, lerp(feet[1][2], -0.62, sm(40.2, 40.5, T))]; } return { x, z, fwd: [0, -1], feet, seat: 1 }; }
// ================================================================ hands. Hand 0 is on the picture's left, hand 1 on its right
const side = (c, sd) => sd * Math.max(-1, Math.min(1, c.right.x * 2.4)), rim = (c, sd, T, C, r = 0.178, st = 0) => { const a = side(c, sd) * 1.15 + st * 2.2 * 0.35, cy = Math.cos(a), sy = Math.sin(a); return V(C.x + sy * r, C.y + cy * r * 0.81, C.z - cy * r * 0.58).add(c.toCam.clone().multiplyScalar(0.018)); };
const wheel = (sd) => ({ f: (T, c) => rim(c, sd, T, WHEEL, 0.178, steer(T)) }), jolt = (sd) => ({ f: (T, c) => rim(c, sd, T, WHEEL, 0.178, steer(T)).add(V(0, 0.09 * Math.max(0, Math.sin((T - 19.9) * 13)), 0)) });
const lap = (n, sd) => ({ f: (T, c) => { const [x, , z] = home[n](T), k = side(c, sd); return V(x + k * 0.085, 0.8 + 0.245 * (S[n] / 0.7), z - 0.17); } }), wob = (x, y, z, ax, ay, hz) => ({ f: (T, c) => c.local(x + ax * Math.sin(T * hz), y + ay * Math.sin(T * hz * 1.13 + 1), z) }), face = (x, y, z = 0.17) => [x, HEADY + y, z];
const edge = (sd) => ({ f: (T, c) => V(side(c, sd) * 0.3, 1.375, 1.79) }), seatEdge = (sd) => ({ f: (T, c) => V(SEAT.you[0] + side(c, sd) * 0.24, 0.8, 0.0) });
const w2 = (sd) => ({ f: (T, c) => rim(c, sd, T, V(WHEEL.x + backX(T), WHEEL.y, WHEEL.z + backZ(T) + 2.2), 0.178, 0) }), tw = (sd) => ({ f: (T, c) => V(truckX(T) + 0.68, 1.79 + dipY(T), truckZ(T) - 4.75 + 0.12 * sd).add(V(0.1 * side(c, sd), 0, 0)) }), door = (sd) => ({ f: (T, c) => V(truckX(T) + 1.13, 1.475 + dipY(T), truckZ(T) - 4.28).addScaledVector(c.right, 0.24 * sd) });
const mega = (sd) => face(0.23 * sd, -0.12, 0.2);
const horn = { f: (T, c) => HORN.clone().addScaledVector(c.toCam, -0.03) };
export const HANDS = {
  papa: [
    reach([[0, 0.1, wheel(-1), 0.9], [12.1, 0.4, wob(-0.34, 1.08, 0.14, 0.05, 0.02, 7), 0.1], [14.1, 0.4, wheel(-1), 0.9], [19.95, 0.35, jolt(-1), 0.3], [21.6, 0.3, wheel(-1), 0.9], [41.62, 0.28, { f: () => V(LEVER.x, FLOOR + 0.42, LEVER.z - 0.1) }, 0.9], [41.95, 0.2, { f: (T) => V(LEVER.x, FLOOR + 0.42 + 0.0, LEVER.z - 0.1 + 0.16 * pull(T)) }, 0.95], [43.2, 0.4, wheel(-1), 0.9]]),
    reach([[0, 0.1, wheel(1), 0.9], [8.52, 0.3, horn, 0.35], [EV.horn + 0.06, 0.1, horn, 0.95], [8.84, 0.08, horn, 0.45], [8.98, 0.1, horn, 0.95], [9.45, 0.3, wheel(1), 0.9], [33.7, 0.3, { f: (T, c) => V(0.03 + 0.03 * Math.sin((T - 34) * 8), 1.225 + 0.02 * Math.sin((T - 34) * 8), -0.13) }, 0.05, [-0.5, 0.8, -0.2]], [36.9, 0.4, wheel(1), 0.9], [END, 0.1, wheel(1), 0.9]])],
  you: [
    reach([[0, 0.1, lap('you', -1), 0.5], [7.95, 0.3, [-0.13, 0.98, 0.15], 0.8], [10.5, 0.4, lap('you', -1), 0.5], [20.4, 0.3, lap('you', -1), 0.6], [24.95, 0.25, wob(-0.22, 1.06, 0.18, 0.004, 0.006, 9), 0.1], [26.0, 0.35, [-0.11, 0.93, 0.17], 0.9], [28.7, 0.4, lap('you', -1), 0.5], [EV.grab + 0.02, 0.36, { f: (T, c) => sleeve(T, c) }, 0.9], [36.6, 0.4, lap('you', -1), 0.5], [40.95, 0.3, seatEdge(-1), 0.8], [44.6, 0.5, face(-0.25, -0.12, 0.13), 0.1], [47.7, 0.4, mega(-1), 0.15], [54.25, 0.35, [-0.05, 1.03, 0.16], 0.5], [55.35, 0.3, edge(-1), 0.85]]),
    reach([[0, 0.1, lap('you', 1), 0.5], [8.0, 0.3, [0.15, 0.94, 0.15], 0.8], [10.5, 0.4, lap('you', 1), 0.5], [11.95, 0.3, wob(0.34, 1.1, 0.24, 0.02, 0.015, 9), 0.2, [0.1, 0.25, -1]], [14.1, 0.4, lap('you', 1), 0.5], [26.0, 0.35, [0.11, 0.91, 0.17], 0.9], [28.7, 0.4, lap('you', 1), 0.5], [34.3, 0.4, { f: (T, c) => sleeve(T, c, 1) }, 0.8], [36.7, 0.4, lap('you', 1), 0.5], [40.95, 0.3, seatEdge(1), 0.8], [44.6, 0.5, face(0.25, -0.12, 0.13), 0.1], [47.7, 0.4, mega(1), 0.15], [54.35, 0.35, [0.06, 0.99, 0.16], 0.5], [55.35, 0.3, edge(1), 0.85]])],
  driver: [
    reach([[0, 0.1, tw(-1), 0.9], [36.95, 0.16, [-0.08, 0.72, 0.2], 0.6], [37.25, 0.3, face(-0.3, -0.35, 0.2), 0.1], [37.75, 0.35, door(-1), 0.85], [39.55, 0.4, face(-0.23, -0.02, 0.16), 0.15]]),
    reach([[0, 0.1, tw(1), 0.9], [36.95, 0.16, [0.2, 0.74, 0.2], 0.6], [37.25, 0.3, face(0.3, -0.35, 0.2), 0.1], [37.7, 0.35, door(1), 0.85], [39.0, 0.35, face(0.24, 0.0, 0.16), 0.15], [40.2, 0.4, door(1), 0.85]])],
  mother: [reach([[0, 0.1, w2(-1), 0.9]]), reach([[0, 0.1, w2(1), 0.9], [50.28, 0.25, { f: (T, c) => V(WHEEL.x + backX(T), WHEEL.y + 0.01 + 0.03 * Math.abs(Math.cos((T - 50.3) * 9)), WHEEL.z + backZ(T) + 2.2).add(c.toCam.clone().multiplyScalar(0.035)) }, 0.3], [51.25, 0.3, w2(1), 0.9]])],
  girl: [reach([[0, 0.1, lap('girl', -1), 0.5], [51.0, 0.4, { f: (T) => V(backX(T) - 0.37 - 0.0, 1.02, backZ(T) + 1.5) }, 0.8]]), reach([[0, 0.1, [0.27, 1.02, 0.16], 0.95]])],
};
/** two pictures of one sob */
export const sobMark = (T) => ({ turn: 0.1, tears: 1 + (Math.floor(T * 7) % 2) });
export const pull = (T) => sm(41.75, 41.98, T) * (T < 43.2 ? 1 : 1);
function sleeve(T, c, k = 0) { const tug = 0.035 * Math.max(0, Math.sin((T - 34.1) * 8)) * sm(34.1, 34.4, T) * (1 - sm(36, 36.3, T)); const g = c.p.w.arm?.[k]; return g ? g.clone().add(V(-tug, -tug * 0.4, 0)).addScaledVector(c.toCam, 0.045) : V(0.16, 1.15, -0.1); }
export const FINGERS = { you: (T) => (T > 24.7 && T < 25.7 ? [[[0, 0, 0, 1], 1], null] : T > 11.7 && T < 13.8 ? [null, [[0, 1, 1, 1], 1]] : [null, null]) };

// ================================================================ faces: [time, face, marks]
const tn = (t, o) => ({ turn: t, ...o }), f1 = (t = 0) => ({ fear: 1, turn: t }), f2 = (t = 0) => ({ fear: 2, turn: t });
export const FACE = {
  you: [[0, 'surprised', tn(0)], [5.9, 'worried', tn(0)], [W(27), 'surprised', tn(0.45)], [W(31), 'worried', tn(-0.45)], [8.5, 'worried', tn(-0.4)], [11.3, 'surprised', tn(-0.3)], [12.0, 'fearA', tn(-0.4)], [12.4, 'fearO', tn(-0.4)], [12.8, 'surprised', tn(-0.4)], [13.4, 'worried', tn(0)], [19.4, 'dread', f1(0)], [20.6, 'worried', tn(-0.4)], [21.2, 'dread', f1(0.1)], [22, 'dread', f1(0.45)], [24.6, 'fearO', f1(0.1)], [25.5, 'dread', f1(-0.2)], [27.2, 'breathless', f1(-0.35)], [28.3, 'dread', f1(0)], [33.2, 'mute', f1(-0.45)], [34.5, 'muteM', f1(-0.45)], [34.9, 'mute', f1(-0.45)], [35.5, 'horror', f1(-0.45)], [36.0, 'surprised', tn(0.45)], [40.7, 'dread', f1(-0.3)], [41.9, 'horror', f1(-0.3)], [42.7, 'horror', f2(0)], [45.0, 'breathless', f2(0)], [47.8, 'muteM', f1(0)], [EV.shout - 0.12, 'mute', f1(0)], [54.0, 'muteM', f2(0)], [54.7, 'muteM', f2(0)], [55.4, 'mute', f2(0)]],
  papa: [[0, 'tense', tn(0)], [7.3, 'worried', tn(0.1)], [8.4, 'angry', tn(0)], [9.2, 'tense', tn(0)], [11.4, 'waveM', tn(0.25)], [14, 'tense', tn(0)], [19.4, 'laugh', tn(0.15)], [21.6, 'happy', tn(0)], [24.2, 'surprised', tn(-0.3)], [25.3, 'fearM', f1(-0.1)], [28.2, 'tense', tn(0)], [33.2, 'tense', tn(0)], [36.2, 'surprised', tn(-0.4)], [40.3, 'worried', tn(0)], [EV.pedal + 0.15, 'fearM', f1(0)], [EV.pedal2, 'terror', f1(0)], [42.7, 'horror', f1(0.1)], [44.9, 'breathless', f1(0.1)], [47.8, 'back', { turn: 0, hair: 'back' }]],
  driver: [[0, 'oldMuteM', tn(0.2)], [36.75, 'surprised', tn(0.1)], [37.55, 'cryJoyM', tn(0.1, { tears: 1 })], [40.3, 'cryJoy', tn(0, { tears: 2 })]],
  mother: [[0, 'tense', tn(0)], [48.8, 'sleepy', tn(0)], [50.1, 'angry', tn(0)], [51.2, 'tense', tn(0.2)]],
  girl: [[0, 'neutral', tn(-0.2)], [49, 'surprised', tn(0)], [50.8, 'happy', tn(-0.1)], [51.6, 'surprised', tn(-0.1)]],
};
/** Lips on the words somebody says. */
const SAYS = { papa: [[48, 55, 'wave'], [83, 87, 'laugh'], [104, 110, 'fear']], driver: [[152, 157, 'cry']] }, LIPS = { wave: ['waveA', 'waveO', 'waveM'], laugh: ['singA', 'laughA', 'laughM'], fear: ['fearA', 'fearO', 'fearM'], cry: ['cryJoy', 'cryJoy', 'cryJoyM'] };
export function lips(who, T) { for (const [a, b, l] of SAYS[who] || []) for (let i = a; i <= b; i++) { const w = WORDS[i]; if (T < w.start || T >= w.end + 0.03) continue; const [A, O, X] = LIPS[l], t = T - w.start, first = w.w.replace(/["'\u201c]/g, '')[0]; if ('मबपभ'.includes(first) && t < 0.07) return X; if (T > w.end - 0.05) return X; const k = Math.floor(t / 0.1); return k % 3 === 2 ? O : k % 3 === 1 && w.end - w.start > 0.3 ? X : A; } return null; }
/** the driver in his mirror: a scream you cannot hear; from 31.7 on it is the words on the board */
export function mirrorFace(T) { if (T > 36.7) return T < 37.6 ? 'surprised' : 'cryJoyM'; if (T > 31.6 && T < 33.05) { for (let i = 126; i <= 129; i++) if (T >= WORDS[i].start && T < WORDS[i].end - 0.04) return Math.floor((T - WORDS[i].start) / 0.12) % 3 === 2 ? 'oldMuteM' : 'oldMute'; return 'oldMuteM'; } const k = (T * 2.1) % 1; return k < 0.62 ? 'oldMute' : 'oldMuteM'; }
/** When the camera is about somebody (the framing audit counts only then). */
export const STAR = { you: [[5.2, 8.8], [12.1, 13.7], [20.3, 21.5], [25.5, 27.8], [34.2, 35.7], [44.9, 45.9], [53.4, 56.4]], papa: [[5.2, 8.8], [12.1, 13.7], [20.3, 21.5], [25.5, 27.8], [34.2, 35.7], [44.9, 45.9]], driver: [[37.0, 39.6]], mother: [[49.3, 52.0]], girl: [[49.3, 52.0]] };
void WE; void REAR;
