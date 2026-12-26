// Who does what, when: every motion of every person on film time (storyboard.md). Places in metres, hands on their contact frames.
import { V } from './base.js';
import { HEADR, HEADY, HIPY, reach, walker } from './folk.js';
import { onWall, WIN } from './room.js';
import { SD_, SM, SY } from './cast.js';
import { EV, lerp, shutters, sm, track, W, WE } from './time.js';
import WORDS from './words.js';

export const COT = [-1.35, -0.5], COTY = 0.5, MCOT = [-2.27, -0.12], END_YOU = [-1.7, -0.3], STOOL = [2.1, -0.55], CUP0 = onWall(0.34, 0.34, 2.66);
export const seatY = (h, s) => h - HIPY * s;
// ================================================================ where they are
export const GO = {
  you: walker([{ at: 3.36, to: [0.95, -2.28] }, [5.9, 6.75, [0.95, -2.28], [1.45, -2.0]], [9.0, 9.95, [1.45, -2.0], [0.7, -2.36]], [11.15, 12.0, [0.7, -2.36], [1.45, -2.0]], [12.98, 14.7, [1.45, -2.0], [-0.32, -1.18]], [16.95, 17.52, [-0.32, -1.18], [0.25, -1.62], 1], [17.52, 18.15, [0.25, -1.62], [1.2, -1.38], 1], [21.12, 21.75, [1.2, -1.38], [1.47, -1.98]], [EV.bolt + 0.1, 24.05, [1.47, -1.98], [0.2, -1.72], 1], [24.05, 24.72, [0.2, -1.72], [-0.92, -0.62], 1], { at: 25.0, to: COT }, { at: 50, to: END_YOU }], COT, [56.05, 56.75, END_YOU, COT]),
  maa: walker([[W(32), 8.84, [0.5, -1.9], [1.62, -1.24]], [11.0, 11.88, [1.62, -1.24], [0.35, -1.62]], [11.88, 12.7, [0.35, -1.62], [-0.62, -1.0]], [12.7, 13.38, [-0.62, -1.0], [-0.62, -0.28]], [14.72, 15.7, [-0.62, -0.28], [-0.8, 1.6]], { at: 30, to: MCOT }], [0.5, -1.9]),
  dadi: walker([{ at: 15.4, to: [1.95, -0.3] }, [15.5, 16.9, [1.95, -0.3], [0.74, -0.52]], [21.1, 22.2, [0.74, -0.52], [-0.55, -1.4]]], STOOL),
};
export const SEEN = { you: () => true, maa: (T) => (T > 3.1 && T < 16.4) || (T > 34.34 && T < 56.86), dadi: (T) => T > 3.1 && T < 22.15 };
export const TURNS = [21.7, EV.bolt + 0.1, 27.35, 30.42];      // when you turn your back or your face: the card swings round
/** 0 standing .. 1 sitting on the cot */
export const youIn = (T) => (T < 3.36 ? 1 : T < 24.72 ? 0 : sm(24.72, 25.0, T));

// ================================================================ the quilt: the height of its edge (metres), and how far it closes over your head
export const Q = { y: track([[0, 0.94], [2.55, 0.94], [3.3, 0.9], [3.36, 0.53], [24.8, 0.53], [25.05, 0.8], [25.35, 0.93], [25.75, 1.36], [26.15, 1.36], [26.7, 0.9], [W(95) - 0.1, 0.88], [W(95) + 0.08, 0.98], [30.3, 0.95], [W(99) + 0.2, 0.79], [33.7, 0.79], [34.12, 1.36], [34.36, 1.36], [34.75, 0.79], [44.0, 0.78], [44.9, 0.62], [56.05, 0.6], [56.8, 0.94]]), shut: track([[25.6, 0], [25.75, 1], [26.15, 1], [26.35, 0], [33.95, 0], [34.12, 1], [34.36, 1], [34.5, 0]]) };
const edge = (sd, dy = 0) => ({ f: (T, c) => { const q = GO.you(T); return V(q.x, Q.y(T) + 0.012 + dy, q.z).addScaledVector(c.right, sd * 0.115 * (1 - 0.7 * Q.shut(T))).addScaledVector(c.toCam, 0.215 * (1 - 0.75 * Q.shut(T))); } });
/** the free edge of a shutter leaf (sd -1 or 1), where a hand pulls it */
const leafEdge = (T, sd) => { const hw = Math.tan(WIN.half) * 3.1, r = sd * 2.0 * shutters(T), x = -sd * hw * 0.93 * Math.cos(r), z = Math.abs(hw * 0.93 * Math.sin(r)) + 0.12, o = onWall(WIN.a, 1.22), ca = Math.cos(-WIN.a), sa = Math.sin(-WIN.a); return V(o[0] + x * ca + z * sa, 1.22, o[2] - x * sa + z * ca); };
const wob = (x, y, z, ax, ay, hz) => ({ f: (T, c) => c.local(x + ax * Math.sin(T * hz), y + ay * Math.sin(T * hz * 1.13 + 1), z) });
const RL = [-0.2, 0.62, 0.03], RR = [0.2, 0.62, 0.03];

export const HANDS = {
  you: [
    reach([[0, 0.1, edge(-1), 0.9], [3.4, 0.1, RL], [EV.gust + 0.1, 0.22, [-0.12, 1.3, 0.13], 0.1], [W(48) + 0.3, 0.35, RL], [W(56), 0.35, [-0.05, 1.0, 0.12], 0.5], [17.0, 0.2, RL], [EV.knock2 + 0.12, 0.14, [-0.2, 1.62, 0.08], 0.15], [20.5, 0.3, [-0.1, 0.78, 0.1], 0.3], [21.2, 0.3, RL], [22.55, 0.4, { f: (T) => leafEdge(T, -1) }, 0.8], [EV.shut + 0.2, 0.2, [-0.12, 0.95, 0.1]], [EV.bolt + 0.2, 0.2, RL], [25.05, 0.25, edge(-1), 0.9], [45.0, 0.3, [-0.2, 0.9, 0.12], 0.2], [52.4, 0.2, [-0.055, 1.15, 0.13], 0.12], [56.45, 0.35, edge(-1), 0.9]]),
    reach([[0, 0.1, edge(1), 0.9], [3.4, 0.1, wob(0.12, 1.36, 0.1, 0.035, 0.02, 15), 0.8], [5.2, 0.4, RR], [W(43) + 0.02, 0.4, wob(0.47, 1.4, 0.1, 0.02, 0.01, 5), 0.35], [EV.gust + 0.12, 0.2, [0.15, 1.36, 0.14], 0.1], [W(48) + 0.3, 0.35, RR], [W(53), 0.4, [0.3, 1.05, 0.1], 0.3], [17.0, 0.2, RR], [EV.knock2 + 0.12, 0.14, [0.2, 1.62, 0.08], 0.15], [20.5, 0.3, wob(0.1, 0.82, 0.1, 0.02, 0.03, 18), 0.4], [21.2, 0.3, RR], [22.55, 0.4, { f: (T) => leafEdge(T, 1) }, 0.8], [EV.bolt, 0.22, { f: (T) => V(...onWall(WIN.a + lerp(-0.05, -0.012, sm(EV.bolt - 0.12, EV.bolt, T)), 1.3, 2.95)) }, 0.9], [EV.bolt + 0.25, 0.2, RR], [25.05, 0.25, edge(1), 0.9], [45.0, 0.3, [0.2, 0.9, 0.12], 0.2], [52.4, 0.2, [0.055, 1.15, 0.13], 0.12], [56.45, 0.35, edge(1), 0.9]])],
  maa: [
    reach([[3, 0.1, { f: (T, c) => c.baby(-1) }, 0.15], [14.1, 0.35, { f: (T) => V(-0.2, 1.0 + 0.02 * Math.sin(T * 9), -0.36) }, 0.2], [14.65, 0.3, RL], [30, 0.1, [-0.15, 0.6, 0.23], 0.15], [EV.who + 1.2, 0.4, [-0.12, 0.72, 0.24], 0.4]]),
    reach([[3, 0.1, { f: (T, c) => c.baby(1) }, 0.15], [5.35, 0.35, [0.2, 0.7, 0.06]], [6.05, 0.42, { w: [CUP0[0], CUP0[1] + 0.06, CUP0[2] + 0.02] }, 0.85], [6.6, 0.5, [0.24, 0.86, 0.16], 0.85], [W(32), 0.4, wob(0.27, 0.9, 0.17, 0.02, 0.01, 6), 0.85], [EV.take, 0.4, { f: () => V(...HANDOVER) }, 0.85], [9.12, 0.12, { f: () => V(...HANDOVER) }, 0.1], [9.5, 0.36, { f: (T, c) => c.baby(1) }, 0.2], [14.1, 0.35, { f: (T) => V(-0.2, 1.0 + 0.02 * Math.sin(T * 9 + 1.4), 0.08) }, 0.2], [14.65, 0.3, RR], [30, 0.1, { f: (T, c) => c.local(0.13, 0.66 + 0.02 * Math.max(0, Math.sin(T * 3.4)) * (T < 48 && T > 44 ? 1 : 0), 0.25) }, 0.2], [EV.who + 1.2, 0.4, [0.12, 0.8, 0.25], 0.4]])],
  dadi: [
    reach([[3, 0.1, [-0.14, 0.6, 0.12], 0.4], [EV.take, 0.42, { f: () => V(HANDOVER[0] - 0.045, HANDOVER[1] - 0.045, HANDOVER[2] + 0.05) }, 0.8], [9.22, 0.2, [-0.05, 0.96, 0.2], 0.8], [9.5, 0.2, wob(-0.36, 0.86, 0.16, 0.075, 0.0, 9), 0.6], [EV.bless + 0.04, 0.3, { f: (T, c) => c.bless(T) }, 0.08], [10.95, 0.35, [-0.12, 0.62, 0.14], 0.4], [15.4, 0.1, RL], [19.95, 0.3, wob(-0.34, 1.5, 0.16, 0.09, 0.03, 17), 0.1], [20.85, 0.35, [-0.12, 0.85, 0.1], 0.3], [21.3, 0.3, RL]]),
    reach([[3, 0.1, { f: (T) => V(2.36 + 0.045 * Math.cos(T * 6), 0.5, 0.06 + 0.045 * Math.sin(T * 6)) }, 0.85], [EV.take, 0.42, { f: () => V(HANDOVER[0] + 0.05, HANDOVER[1] - 0.03, HANDOVER[2] + 0.04) }, 0.8], [9.22, 0.2, [0.05, 0.96, 0.2], 0.8], [9.62, 0.3, [0.16, 0.72, 0.2], 0.8], [15.4, 0.1, [0.27, 0.8, 0.1], 0.9], [18.55, 0.6, { f: () => V(...KNOCKH) }, 0.9], [EV.knock, 0.14, { f: (T) => knockAt(T) }, 0.9], [20.5, 0.4, [0.3, 1.0, 0.14], 0.9], [21.0, 0.3, [0.27, 0.8, 0.1], 0.9]])],
};
export const HANDOVER = [1.88, 0.86, -0.86];          // where the cup changes hands
export const BEAMP = [0.86, 2.29, -0.03], KNOCKH = [0.98, 1.37, -0.44];         // where the stick hits the beam, and her hand just before
export function knockAt(T) { const hit = Math.exp(-(((T - EV.knock) / 0.05) ** 2)) + Math.exp(-(((T - EV.knock2) / 0.05) ** 2)); return V(KNOCKH[0], KNOCKH[1] + 0.07 * Math.min(1, hit) - 0.02, KNOCKH[2]); }
/** a stroking hand on top of her bowed head */
export const blessing = (T, maa) => { const u = Math.sin((T - EV.bless) * 8.5) * sm(EV.bless, EV.bless + 0.2, T); return maa.card.pivot.localToWorld(V(0.12 + 0.13 * u, HEADY + HEADR * (1.1 - 0.12 * Math.abs(u + 0.4)), 0.1)); };

// ================================================================ faces: [time, face, marks]
const f1 = (t = 0) => ({ fear: 1, turn: t }), f2 = (t = 0) => ({ fear: 2, turn: t }), tn = (t, o) => ({ turn: t, ...o });
export const FACE = {
  you: [[0, 'peep', tn(0.1)], [W(4), 'frozen', tn(0.1)], [W(10) + 0.08, 'puzzled', tn(0.15)], [3.36, 'yawn', tn(-0.3)], [4.75, 'waking', tn(-0.4)], [W(20), 'fond', tn(-0.42)], [W(25), 'happy', tn(-0.42)], [EV.sway + 0.22, 'surprised', tn(-0.42)], [W(41), 'puzzled', tn(-0.4)], [W(43) - 0.05, 'puzzled', tn(0.42)], [EV.gust + 0.05, 'squint', tn(0.42)], [W(47), 'relief', tn(0.35)], [W(48) + 0.08, 'happy', tn(0.1)], [13.4, 'happy', tn(-0.4)], [W(51), 'puzzled', tn(0.4)], [W(52) + 0.1, 'surprised', tn(0.42)], [W(56), 'uneasy', tn(0.42)], [EV.sag + 0.06, 'peep', tn(0.4, { sweat: 1 })], [16.95, 'uneasy', tn(0.4, { sweat: 1 })], [18.1, 'puzzled', tn(-0.42)], [EV.knock2 + 0.1, 'ouch', tn(-0.3)], [20.3, 'tooLoud', tn(-0.35)], [21.12, 'uneasy', tn(0.3)], [21.7, 'back', { turn: 0, hair: 'back' }], [EV.bolt + 0.1, 'worried', tn(-0.4)], [24.75, 'brave', tn(0)], [W(82) + 0.15, 'peep', tn(0.3)], [W(83), 'frozen', f1(0.3)], [26.2, 'peep', f1(0.3)], [27.35, 'back', { turn: 0, hair: 'back' }], [30.42, 'breathless', f1(0.35)], [W(99), 'relief', tn(0.35)], [W(101), 'dozy', tn(0.35)], [W(106), 'bliss', tn(0.1)], [34.2, 'dream', tn(0.2)], [W(113) + 0.05, 'dozy', tn(0.35)], [W(116), 'fond', tn(0.35)], [W(120), 'dozy', tn(0.2)], [W(130) + 0.05, 'slideE', tn(-0.42)], [W(136) - 0.02, 'slideD', f1(-0.42)], [W(137) + 0.05, 'dread', f2(-0.3)], [45.75, 'dread', f1(-0.3)], [48.45, 'dread', f2(0)], [52.0, 'breathless', f2(0.1)], [EV.stop + 0.05, 'horror', f2(0)], [EV.cry + 0.1, 'breathless', f2(0)], [56.2, 'frozen', f1(0)], [56.6, 'peep', tn(0.1)]],
  maa: [[3, 'laugh', tn(0.4)], [4.75, 'happy', tn(-0.3)], [W(24), 'fond', tn(-0.35)], [5.6, 'happy', tn(0.42)], [6.2, 'thanks', tn(0.2)], [W(27) + 0.1, 'thanks', tn(0.42)], [W(31), 'thanks', tn(0.42, { headTilt: 0.06 })], [W(33), 'bliss', tn(0.42)], [W(35), 'happy', tn(0.42)], [W(37), 'yawn', tn(0.42)], [EV.bless - 0.08, 'bliss', tn(0.35, { headTilt: 0.16 })], [11.0, 'fond', tn(-0.42)], [13.1, 'fond', tn(0.35)], [14.1, 'bliss', tn(0.3)], [14.7, 'happy', tn(-0.35)], [30, 'asleep', tn(0.2, { headTilt: 0.12 })], [W(135) - 0.35, 'tired', tn(0.3, { headTilt: 0.05 })], [WE(137) + 0.05, 'fond', tn(0.35)], [W(144), 'puzzled', tn(0.35)], [W(147), 'fond', tn(0.1, { headTilt: -0.06 })], [W(151), 'puzzled', tn(0.35)], [52, 'dread', f1(0.3)], [EV.stop + 0.12, 'horror', f1(0.3)], [EV.cry + 0.16, 'shriek', f2(0.2)]],
  dadi: [[3, 'fond', tn(0.3)], [8.3, 'tired', tn(-0.42)], [W(34), 'thanks', tn(-0.42)], [EV.take, 'happy', tn(-0.4)], [9.24, 'bliss', tn(-0.2)], [W(37), 'fond', tn(-0.42)], [EV.bless, 'thanks', tn(-0.42)], [15.4, 'laughM', tn(0.4)], [17.05, 'laugh', tn(0.35)], [W(63) - 0.08, 'laughM', tn(0.35)], [WE(71) + 0.05, 'laugh', tn(0.2)], [21.35, 'happy', tn(-0.4)]],
};
/** Lips on the words somebody says. */
const SAYS = { dadi: [[63, 71]], you: [[123, 127]], maa: [[134, 137]] }, LIPS = { dadi: ['laughA', 'laughO', 'laughM'], you: ['dozyA', 'dozyO', 'dozy'], maa: ['calmA', 'calmO', 'calmM'] };
export function lips(who, T) { for (const [a, b] of SAYS[who] || []) for (let i = a; i <= b; i++) { const w = WORDS[i]; if (T < w.start || T >= w.end + 0.03) continue; const [A, O, X] = LIPS[who], t = T - w.start, first = w.w.replace(/["']/g, '')[0]; if ('मबपभ'.includes(first) && t < 0.07) return X; if (T > w.end - 0.05) return X; const k = Math.floor(t / 0.1); return k % 3 === 2 ? O : k % 3 === 1 && w.end - w.start > 0.3 ? X : A; } return null; }
void SD_; void SM; void SY;
