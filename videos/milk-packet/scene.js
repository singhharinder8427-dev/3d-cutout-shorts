// "The Second Packet of Milk" (Hindi, horror, Small Tales): 14 beats on the voice's story words (storyboard.md), one camera curve (route.js) through one house.
// END = 58.6 (read by tools/render-parts.sh; the value itself lives in time.js)
import { blendKeepAlpha, CARD_H, Card, film, GEO, glow, GRIPS, onWords, PX_M, softSprite, wordAt, World } from 'cutout';
import * as THREE from 'three';
import { jerk, tremble, vignette } from '/kit/horror.js';
import { burst, hash, Kit, M, noRay, rod, SD, steam, TAU, V } from './base.js';
import { CAST, cardLight } from './cast.js';
import { air, fronts, lane, mats } from './outside.js';
import { inMats, late, rooms } from './rooms.js';
import { CAM, R, shot } from './route.js';
import { claw, curtain, cycle, drips, hand, legs, mitt, PH, pose, pouch, wetRing } from './things.js';
import { placeAt, stepping } from './gait.js';
import { AT, BED, during, HIDE, PASSING, bulb, byHour, clamp01, curtainA, END, EV, FR, fridgeA, HEADB, HER, inEyes, INLOCK, lerp, LOCK, MILK0, PILLOW, sm, track, W, WE, whereAt, WIN, YOU2 } from './time.js';
import WORDS from './words.js';

const HEAD = 1.36, L_ = { turn: -0.42 }, R_ = { turn: 0.42 }, C_ = { turn: 0 }, F1 = (t) => ({ turn: t, fear: 1 }), F2 = (t) => ({ turn: t, fear: 2 });
/** Loop time: seconds before (minus) or after the first frame. */
const loop = (T) => (T > END / 2 ? T - END : T);

// ================================================================ who does what: [T, pose, face, marks], one line of life per person
const ACT = {
  you: { hide: HIDE.you, keys: [
    [0, 'tray', 'puzzled', R_], [W(24), 'tray', 'puzzled', R_], [W(25) + 0.06, 'tray', 'worried', { turn: 0.45 }], [W(27) + 0.1, 'tray', 'puzzled', L_], [W(30) + 0.02, 'tray', 'idea', C_], [W(31) + 0.02, 'pointer', 'happy', R_], [W(35), 'pointer', 'happy', R_], [W(36) + 0.1, 'tray', 'happy', L_],
    [W(41) + 0.05, 'knock', 'happy', L_], [EV.knock + 0.16, 'knock', 'surprised', L_], [W(46), 'knock', 'worried', L_], [W(53) - 0.1, 'rusty', 'worried', L_], [EV.back + 0.1, 'rusty', 'dread', { turn: -0.4 }], [WE(56) + 0.12, 'rusty', 'worried', { turn: -0.2 }],
    [W(66), 'shutBag', 'worried', { turn: 0.1, sweat: 1 }], [W(69) - 0.1, 'shutBag', 'neutral', { turn: -0.3 }], [EV.gap1, 'linkL', 'tea', { turn: 0.1 }], [W(79) + 0.02, 'linkL', 'surprised', { turn: 0.1 }], [W(80) + 0.06, 'linkL', 'dread', { turn: -0.1 }], [WE(82) - 0.05, 'linkL', 'dread', F1(-0.3)],
    [W(84), 'linkL', 'worried', { turn: -0.35, sweat: 1 }], [W(89), 'peek', 'puzzled', { turn: 0.3, sweat: 1 }], [W(92) - 0.04, 'oneUp', 'puzzled', { turn: 0.2, sweat: 1 }], [W(93), 'oneUp', 'brave', { turn: 0.1, sweat: 1 }], [W(94) + 0.12, 'stand', 'worried', { turn: 0.3, sweat: 2 }],
    [EV.click + 0.2, 'grip', 'worried', { turn: 0.2 }], [W(99), 'grip', 'frozen', { turn: 0 }], [W(99) + 0.34, 'grip', 'frozen', { turn: 0.45 }], [W(100) + 0.1, 'grip', 'frozen', { turn: -0.45 }], [W(101) + 0.12, 'grip', 'dread', { turn: 0.4 }], [W(102) + 0.05, 'grip', 'dread', F1(0)], [W(105), 'grip', 'glance', F1(-0.42)], [W(107) + 0.1, 'grip', 'breathless', F2(-0.1)], [W(108) + 0.05, 'grip', 'glance', F2(-0.45)], [EV.gone + 0.04, 'shieldInk', 'horror', F2(-0.45)],
    [W(115), 'run', 'dread', F1(-0.3)], [W(117) + 0.2, 'pointHip', 'askM', { turn: -0.35, sweat: 1 }], [WE(121) + 0.14, 'pointHip', 'askM', { turn: -0.35, sweat: 1 }], [W(123) + 0.1, 'stand', 'brave', { turn: -0.35, sweat: 1 }], [W(129) + 0.1, 'stand', 'surprised', { turn: 0.1 }], [W(131) - 0.05, 'stunned', 'dread', F1(-0.1)], [W(133) + 0.05, 'stunned', 'breathless', F2(0)],
    [W(136) - 0.02, 'run', 'back', C_], [EV.stare1 + 0.3, 'peek', 'back', C_], [W(148), 'walk', 'dread', F1(-0.3)], [W(152), 'stand', 'dread', F1(-0.3)], [W(154) - 0.05, 'stunned', 'breathless', F1(-0.1)], [W(155) + 0.16, 'stunned', 'glance', F2(0.45)], [W(158) + 0.1, 'stunned', 'glance', F2(0.45)], [W(161), 'mouthed', 'glance', F2(0.45)], [W(165), 'mouthed', 'glance', F2(0.45)], [W(168) - 0.05, 'clutch', 'horror', F2(0.3)], [EV.lunge + 0.05, 'cheeks', 'shriek', F2(0)], [EV.roll, 'stunned', 'faint', F2(0)]] },
  milk: { hide: HIDE.milk, keys: [
    [0, 'linkR', 'jolly', L_], [W(5) + 0.05, 'linkR', 'laugh', L_], [W(7), 'linkR', 'jolly', L_], [W(10), 'hips', 'jolly', L_], [W(14) - 0.1, 'pointS', 'jolly', { turn: -0.45 }], [W(18) - 0.12, 'oneUp', 'jolly', { turn: -0.2 }], [W(21) + 0.2, 'oneUp', 'jwink', { turn: -0.2 }], [EV.leave0 - 0.02, 'push', 'jolly', R_], [W(29), 'push', 'back', C_],
    [EV.bell2, 'wave', 'jolly', R_], [W(116), 'hips', 'jolly', R_], [W(119) + 0.1, 'hips', 'surprised', R_], [W(121), 'shrug', 'surprised', R_], [W(122), 'slap', 'laugh', R_], [W(125) - 0.05, 'thumb', 'jolly', R_], [W(129) - 0.12, 'pointHip', 'jolly', R_], [WE(135) + 0.05, 'pointHip', 'laugh', R_], [W(148), 'hips', 'jolly', { turn: 0.3 }], [EV.look, 'hips', 'surprised', { turn: 0.45 }], [W(153) + 0.2, 'salute', 'jolly', { turn: 0.45 }], [W(172), 'linkR', 'happy', L_], [END - 0.75, 'linkR', 'jolly', L_]] },
  she: { hide: HIDE.she, keys: [[0, 'deadHang', 'ghost', { turn: -0.05 }], [W(134) + 0.1, 'deadHang', 'ghost', { turn: -0.05, headTilt: 0.12 }], [W(135) - 0.02, 'deadHang', 'ghost', { turn: -0.05, headTilt: 0.26 }], [W(135) + 0.12, 'deadHang', 'ghost', { turn: -0.05, headTilt: 0.42 }], [EV.eyes - 0.05, 'deadHang', 'ghost', { turn: -0.1 }], [W(160), 'deadHang', 'ghost', { turn: -0.15, headTilt: 0.1 }], [W(162), 'deadHang', 'ghostStare', { turn: -0.2, headTilt: 0.2 }], [EV.finger + 0.3, 'deadHang', 'ghostStare', { turn: -0.25, headTilt: 0.3 }], [EV.face, 'deadHang', 'ghostGrin', { turn: -0.2, headTilt: 0.34 }], [EV.lunge, 'ghostReach', 'ghostGrin', { turn: 0, headTilt: 0.16 }], [EV.lunge + 0.2, 'ghostReach', 'ghostMaw', { turn: 0, headTilt: -0.12 }]] },
  hair: { look: 'she', hide: [[0, EV.grip - 0.12], [EV.gone + 0.12, 99]], keys: [[0, 'deadHang', 'ghostStare', { turn: 0.3, veil: 2, headTilt: -0.12 }]] },
};
/** Who says which words: the lips open on them. */
const SAYS = { milk: [[14, 21], [125, 135], [160, 168]], you: [[119, 121]] }, LIPS = { milk: ['jollyA', 'jollyO', 'jollyM'], you: ['askA', 'askO', 'askM'] };
function lips(who, T) { for (const [a, b] of SAYS[who] || []) for (let i = a; i <= b; i++) { const w = WORDS[i]; if (T < w.start || T >= w.end + 0.03) continue; const [A, O, X] = LIPS[who], t = T - w.start, first = w.w.replace(/["']/g, '')[0]; if ('मबप'.includes(first) && t < 0.07) return X; if (T > w.end - 0.05) return X; const k = Math.floor(t / 0.095); return k % 3 === 2 ? O : k % 3 === 1 && w.end - w.start > 0.3 ? X : A; } return null; }

/** Light on the faces, by hour and by place. */
const TINT = { dawn: '#f0e4d8', morning: '#fff0d8', evening: '#fbeadb', night: '#c4d0ff' }, lvl = byHour({ dawn: 0.92, morning: 1, evening: 0.98, night: 0.96 });
function lightOf(name, T) {
  const H = T < W(60) || T > EV.fly ? 'dawn' : T < EV.gap1 ? 'morning' : T < EV.click ? 'evening' : 'night';
  if (name === 'she' || name === 'hair') { if (name === 'hair') return { level: 0.1, tint: '#7f96d8', side: 0.4 }; if (T < EV.eyes - 0.1) return { level: 0.13, tint: '#7f96d8', side: -0.5 }; const k = sm(W(160), EV.finger + 0.2, T), q = sm(EV.face - 0.06, EV.face + 0.08, T); return { under: true, level: 0.26 + 0.55 * k + 0.34 * q, tint: '#cfe0d6', side: -0.2 }; }
  const dim = T > EV.eyes && T < EV.spin + 0.2 && name === 'you' ? 0.72 + 0.28 * bulb(T) : 1;
  if (name === 'you') return { cast: T > W(61) && T < W(117) ? 9 : 1.3, level: lvl(T) * dim, tint: TINT[H], side: H === 'night' ? 0.55 : H === 'evening' && T > W(84) ? -0.4 : 0.35, shade: H === 'evening' ? '#7a6f96' : '#5f78bc', rim: H === 'dawn' ? 0.35 : 0 };
  return { level: 0.95, tint: '#ffe6c8', side: 0.3, shade: '#5f78bc', rim: 0.15 };
}

// ================================================================ people
function folk(w, from, api) {
  const C = {};
  for (const name of Object.keys(ACT)) {
    const a = ACT[name], s = name === 'she' ? HER : name === 'hair' ? 1.05 : 1, c = w.addCard(new Card(CAST[a.look || name], { pose: a.keys[0][1], expr: a.keys[0][2], marks: a.keys[0][3], name })); C[name] = c; c.motion.rock = c.motion.bob = 0; c.behind = true; c.group.scale.setScalar(s); cardLight(c); if (name === 'hair') c.extra = true;
    c.headCenter = (v = V(0, 0, 0)) => { const L = c.motion.lean, ry = c.group.rotation.y; return v.copy(c.group.position).add(V(-Math.sin(L) * HEAD * s * Math.cos(ry), Math.cos(L) * HEAD * s, Math.sin(L) * HEAD * s * Math.sin(ry))); }; const hr = c.headRadius.bind(c); c.headRadius = () => hr() * s; c.bodyPoint = (v) => { const T = from + w.T; return name === 'you' && T > EV.click + 0.2 && T < W(115) ? c.headCenter(v) : c.headCenter(v).lerp(c.group.position, 0.45); };
    w.onUpdate((t) => {
      w.T = t; const T = from + t; c.group.visible = !(a.hide || []).some(([x, y]) => T >= x && T < y); c.lightNow = lightOf(name, T); if (!c.group.visible) return;
      let k = a.keys[0]; for (const q of a.keys) if (q[0] <= T) k = q; let [, ps, expr, marks] = k, flip = 1; const p = name === 'hair' ? { x: -1.03, z: -5.52, step: null } : whereAt(name, name === 'she' && T > EV.finger ? Math.floor(T * 9) / 9 : T); c.motion.lean = 0; let y = 0;
      const say = lips(name, T); if (say) expr = say;
      // real steps (gait.js): the body goes where the planted feet carry it; the card never flips to fake a stride
      if (name === 'you') {
        const at = placeAt('you', T); p.x = at.x; p.z = at.z; const g = at.g;
        if (g) { const ry = c.group.rotation.y, sx = g.dir[0] * Math.cos(ry) - g.dir[1] * Math.sin(ry); if (!/link/.test(ps)) ps = /tray|pointer|knock|rusty/.test(ps) ? 'tray' : 'swing'; if (Math.abs(sx) > 0.3) marks = { ...marks, turn: sx > 0 ? 0.45 : -0.45 }; y += g.bob; c.motion.lean = -(g.run ? 0.15 : 0.04) * Math.max(-1, Math.min(1, sx * 1.6)); }
      }
      if (name === 'milk' && T > EV.leave0 && T < W(62) + 0.3) { const at = placeAt('milk', T); p.x = at.x; p.z = at.z; ps = 'swing'; marks = { turn: T < EV.leave0 + 0.35 ? -0.25 : 0.42 }; expr = expr === 'jwink' ? 'jolly' : expr; if (at.g) y += at.g.bob; }      // walking his cycle away
      if (name === 'you' || name === 'milk') marks = { ...marks, noLegs: true };
      if (name === 'you') { if (/pointer|knock|rusty/.test(ps)) flip = -1; if (T > EV.click + 0.2 && T < W(115)) inBed(c, T, p); if (marks.fear && T < EV.fall) { const q = tremble(T, marks.fear); c.motion.lean += q.lean; p.x += q.dx; }
        if (T > EV.buckle) { const b = sm(EV.buckle, EV.fall + 0.05, T), f = clamp01((T - EV.fall) / (EV.floor - EV.fall)); c.motion.lean += 0.14 * b + 1.3 * f * f; y = -0.22 * b * (1 - f) + 0.12 * f + (T > EV.floor ? 0.05 * Math.exp(-(T - EV.floor) * 11) * Math.abs(Math.sin((T - EV.floor) * 30)) : 0); } }
      if (name === 'milk') { if (ps === 'pointS') flip = -1; if (T > W(122) && T < W(125)) c.motion.lean += 0.07 * Math.sin((T - W(122)) * 19); const L = loop(T); if (L > -2.4 && L < 3.4) c.motion.lean += reachLean(L); if (T > W(153) && T < W(160)) c.motion.lean -= 0.1 * sm(W(153) + 0.1, W(155), T); if (T > W(14) && T < W(21)) c.motion.lean += 0.05 * Math.sin((T - W(14)) * 7); }
      if (name === 'she') { const near = T > EV.eyes && T < EV.lunge, j = jerk(T, { rate: 5, seed: 3, amount: near ? 0.5 : 0.25 }); c.motion.lean += j.lean; p.x += j.dx * 0.6; if (T > EV.face - 0.05) { c.motion.lean += 0.17 * sm(EV.face - 0.05, EV.face + 0.12, T) * (1 - sm(EV.lunge, EV.lunge + 0.15, T)); }
        if (T > EV.fall) c.motion.lean += 0.46 * sm(EV.fall, EV.floor + 0.35, T); }
      if (name === 'hair') { y = lerp(-0.75, -0.2, sm(EV.grip - 0.12, EV.grip + 0.5, T)) - 0.7 * sm(EV.gone - 0.02, EV.gone + 0.12, T); }
      c.pivot.scale.x = flip; c.crying = false; c.set(ps, expr, marks); c.group.position.set(p.x, name === 'you' && T > EV.click + 0.2 && T < W(115) ? c.group.position.y : y, p.z);
      if (name === 'milk' && T > W(37)) c.group.visible = c.group.visible && (T < W(62) || T > EV.bell2);
      c.extra = name === 'hair' || during(PASSING[name], T);
    });
  }
  void api; return C;
}
/** Half sitting against the pillow; on "भी" bolt upright. */
function inBed(c, T, p) { const up = sm(EV.gone - 0.02, EV.gone + 0.13, T), lean = lerp(0.52 + 0.01 * Math.sin(T * 2.1), -0.1, up), hx = lerp(PILLOW[0], -0.12, up), hy = lerp(PILLOW[1] + 0.06, 1.0, up); c.motion.lean = lean; p.x = hx + Math.sin(lean) * HEAD; p.z = PILLOW[2] + 0.18; c.group.position.y = hy - Math.cos(lean) * HEAD; }
/** The milkman bends to his crate and back while he hands the pouches over. */
const reachLean = track([[-2.4, 0], [-1.5, -0.32], [-0.75, -0.26], [0.1, 0.06], [1.1, 0.1], [1.5, -0.14], [1.9, -0.1], [2.36, 0.12], [2.9, 0], [3.4, 0]]);

// ================================================================ hands, pouches and small events
const P3 = (keys) => { const c = [0, 1, 2].map((i) => track(keys.map(([t, p]) => [t, p[i]]))); return (T) => V(c[0](T), c[1](T), c[2](T)); };
/** A card's own shoulder, and where a pose's drawn hand is, in the world: 3D arms start and rest exactly there. */
const shoulder = (c, sd) => c.pivot.localToWorld(V(sd * 0.1265, 0.957, 0.012)), rest = (c, ps, side) => { const [x, y] = GRIPS[ps][side]; return c.pivot.localToWorld(V(x, y, 0.012)); };
/** A point given in the lens's own axes: right, up, ahead (metres). */
function eye(T, x, y, z) { const c = CAM(T), [fx, fy, fz] = c.f, [rx, , rz] = c.r, u = [-rz * fy, rz * fx - rx * fz, rx * fy]; return V(c.p[0] + rx * x + u[0] * y + fx * z, c.p[1] + u[1] * y + fy * z, c.p[2] + rz * x + u[2] * y + fz * z); }
const ax = (T, x, y, z) => eye(T, x, y, z).sub(eye(T, 0, 0, 0));
function props(w, api, from, C) {
  const s = w.scene, add = (o) => { s.add(o); return o; }, on = (f) => api.late.push(f), m = mats(), im = inMats();
  // ---- beats 1 and 14: two pouches, his arm, your two open hands
  const A = add(pouch({ seed: 2 })), B = add(pouch({ seed: 4 })), his = add(hand({})), yl = add(hand({ left: true, r: 1.5 })), yr = add(hand({ r: 1.5 })), mine = add(hand({ left: true })), touch = add(hand({ r: 1.15 })); Object.assign(api, { A, B, his, yl, yr, mine, touch });
  const CR = V(MILK0[0] - 0.7, 1.02, 3.35), palmAt = (T) => { const L = loop(T), dip = 0.05 * hit(L, EV.one, 9, 16) + 0.065 * hit(L, EV.two, 8, 15) + 0.045 * sm(W(7) - 0.1, W(7) + 0.1, L) * (1 - sm(W(8), W(9), L)), rise = lerp(-0.75, 0, sm(-1.0, 0.55, L)); return eye(L < 0 ? L + END : L, 0.0, -0.14 + rise - dip, 0.72 - 0.1 * (1 - sm(-0.1, 0.8, L))); };
  /** His giving arm: crate, pouch, your palms, and at the end it hangs just where the drawn arm of his next pose is. */
  function giving(L) {
    const P = palmAt(L < 0 ? L + END : L), top = (g) => g.clone().add(ax(L < 0 ? L + END : L, 0.012, 0.085, -0.048)), a = () => top(carry(L, EV.one, 2.2, 0)), b = () => top(carry(L, EV.two, 0.72, 1)), end = rest(C.milk, 'hips', 'R'); let g;
    if (L < EV.one) g = CR.clone().add(V(0, 0.1, 0)).lerp(a(), sm(-1.5, -0.9, L)); else if (L < EV.two - 0.72) g = P.clone().add(ax(L, 0.02, 0.06, 0.05)).lerp(CR, sm(EV.one + 0.06, EV.two - 0.74, L)); else if (L < EV.two) g = CR.clone().lerp(b(), sm(EV.two - 0.72, EV.two - 0.6, L)); else g = P.clone().add(ax(L, 0.02, 0.11, 0.03)).lerp(end, sm(EV.two + 0.1, EV.two + 0.85, L));
    const t1 = L < 0 ? L + END : L, out = 1 - sm(EV.two + 0.1, EV.two + 0.85, L), sh = shoulder(C.milk, 1), dflt = V(0, -0.1, 0), bend = dflt.lerp(ax(t1, 0.3, 0.02, 0), out);
    his.visible = true; pose(his, g, ax(t1, -0.15, -1, 0.05), ax(t1, 0, 0, 1), sh, bend); his.userData.curl(L > EV.two + 0.1 ? 1 : 0.15, L > EV.two + 0.1 ? 1 : 0.15);
  }
  // crate -> up past his chest -> big in front of the lens -> down into your palms. k = seconds before it lands.
  const nearA = track([[-1.26, 0.07], [-0.8, 0.03], [-0.3, 0]]), nearY = track([[-1.26, 0.0], [-0.82, 0.055], [-0.38, 0.0], [0, -0.13]]), nearZ = track([[-1.26, 0.72], [-0.82, 0.54], [-0.38, 0.6], [0, 0.72]]);
  const carry = (L, land, long, seed) => { const k = L - land, q = eye(L < 0 ? L + END : L, seed ? -0.02 : nearA(k), seed ? nearY(k) + 0.03 : nearY(k), nearZ(k)), far = CR.clone().lerp(V(MILK0[0] + 0.1, 1.3, MILK0[1] - 0.45), sm(-long, -long * 0.72, k)), u = sm(-long * 0.92, -long * 0.6, k), p = palmAt(L).add(V(0, seed ? 0.062 : 0.032, 0)); return far.lerp(q, u).lerp(p, sm(-0.3, 0, k)); };
  const lay = (o, T, k, tw, sq) => { const n = ax(T, 0, 0.94, -0.42), yv = ax(T, Math.sin(tw), 0.36 * Math.cos(tw), 0.9 * Math.cos(tw)), x = new THREE.Vector3().crossVectors(yv, n).normalize(), y = new THREE.Vector3().crossVectors(n, x).normalize(), Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, n.clone().normalize())), H = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax(T, 1, 0, 0), ax(T, 0, 1, 0), ax(T, 0, 0, -1))); o.quaternion.copy(H).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12 * Math.sin(loop(T) * 9), 0.2 * Math.sin(loop(T) * 5.3), 0.24 * Math.sin(loop(T) * 7.1)))).slerp(Q, k); o.userData.squash(sq); };
  on((T) => {
    const L = loop(T), first = L > -1.3 && L < W(10) + 0.1, tip = T > W(10) + 0.02 && T < W(14) + 0.25; A.visible = B.visible = yl.visible = yr.visible = his.visible = false; if (C.milk.group.visible && C.milk.pose === 'linkR') giving(L); if (!first && !tip) return;
    if (first) {
      const P = palmAt(T), flyA = L < EV.one, a = flyA ? carry(L, EV.one, 2.2, 0) : P.clone().add(V(0, 0.03, 0)), up = -0.62 * sm(W(8), W(9) + 0.12, L); for (const q of [P, a]) q.addScaledVector(ax(T, 0, 1, 0), L < W(8) ? 0 : up);
      A.visible = true; A.position.copy(a); lay(A, T, flyA ? sm(EV.one - 0.35, EV.one, L) : 1, 0.1, flyA ? 0 : 0.55 * hit(L, EV.one, 5, 0) + 0.4 * hit(L, EV.two, 5, 0) + 0.16);
      B.visible = L > EV.two - 0.62; const b = L < EV.two ? carry(L, EV.two, 0.72, 1) : P.clone().add(V(0, 0.082, 0)); if (L >= W(8)) b.addScaledVector(ax(T, 0, 1, 0), 0); B.position.copy(b); lay(B, T, L < EV.two ? sm(EV.two - 0.3, EV.two, L) : 1, -0.42, L < EV.two ? 0 : 0.6 * hit(L, EV.two, 5, 0) + 0.1);
      yl.visible = yr.visible = true; for (const [h, sd] of [[yl, -1], [yr, 1]]) { pose(h, P.clone().add(ax(T, sd * 0.096, 0.004, -0.048)), ax(T, -sd * 0.62, 0.66, 0.42), ax(T, -sd * 0.55, 0.1, 0.83), eye(T, sd * 0.26, -0.66, 0.16)); h.userData.curl(0.14, 0.1); }
    } else {       // you tip them towards the light: why two?
      const k = sm(W(10) + 0.02, W(11), T) * (1 - sm(W(13), W(14) + 0.2, T)), y = -0.62 + 0.4 * k; A.visible = B.visible = yl.visible = yr.visible = true; for (const [h, o, sd] of [[yl, A, -1], [yr, B, 1]]) { const wob = 0.05 * Math.sin((T - W(10)) * 9 + sd), p = eye(T, sd * 0.115, y + 0.02 * sd * Math.sin(T * 6), 0.66); o.position.copy(p); lay(o, T, 0.16, 0, 0.06); o.rotateZ(sd * 0.16 + wob); pose(h, p.clone().add(ax(T, sd * 0.02, -0.092, -0.05)), ax(T, -sd * 0.22, 0.97, 0.06), ax(T, 0, 0, 1), eye(T, sd * 0.24, Math.min(-0.6, y - 0.5), 0.16)); h.userData.curl(0.1, 0.2); }
    }
  });
  api.step(drips({ at: (T) => { const L = loop(T), a = L < EV.one ? carry(L, EV.one, 2.2, 0) : palmAt(T); return [a.x, a.y - (L < EV.one ? 0.11 : 0.05), a.z]; }, on: (T) => { const L = loop(T); return L > -0.7 && L < 3.9; }, n: 10 }));
  for (const [t0, n, sd] of [[EV.one, 34, 1], [EV.two, 44, 2]]) { const q = palmAt(t0); api.step(burst({ at: [q.x, q.y + 0.04, q.z], t0, n, v: [0.35, 1.5], up: [0.5, 1.9], size: [0.0015, 0.0058], color: '#dcefff', floor: 0.02, seed: sd * 13, life: 0.75, keepOff: 0.16 })); }
  // breath in the cold
  api.step(steam({ at: () => { const c = CAM(1).p; return [c[0] - 0.12, c[1] - 0.12, c[2] + 0.35]; }, n: 9, rise: 0.12, spread: 0.05, size: 0.09, life: END / 34, color: '#cfdcf2', opacity: 0.05, wind: [-0.06, 0.2], on: (T) => (T < W(12) || T > EV.bend ? 1 : 0), seed: 71, order: 6 }));
  api.step(steam({ at: () => [MILK0[0] + 0.02, 1.26, MILK0[1] - 0.12], n: 8, rise: 0.16, spread: 0.05, size: 0.12, life: END / 38, color: '#cfdcf2', opacity: 0.045, wind: [0.1, -0.14], on: (T) => (T < EV.leave0 || T > EV.bell2 + 0.4 ? 1 : 0), seed: 73, order: 6 }));
  // ---- what your card carries: a pouch in each hand, later both under one arm; a bag and a tiffin box
  const pk = [0, 1].map((i) => { const o = pouch({ beads: 16, seed: 8 + i }); C.you.pivot.add(noRay(o)); return o; }), grips = [0, 1].map(() => { const o = mitt(1.15); C.you.pivot.add(o); return o; }), tif = (() => { const k = new Kit(); for (let i = 0; i < 3; i++) k.add(im.steel, new THREE.CylinderGeometry(0.062, 0.062, 0.058, 24).translate(0, i * 0.062, 0)); k.add(im.steel, rod([-0.07, 0, 0], [-0.07, 0.22, 0], 0.006), rod([0.07, 0, 0], [0.07, 0.22, 0], 0.006), rod([-0.07, 0.22, 0], [0.07, 0.22, 0], 0.009)); return noRay(k.build()); })(); C.you.pivot.add(tif); api.pk = pk;
  on((T) => {
    const has = T < W(60) && C.you.group.visible, ps = C.you.pose, G = GRIPS[ps] || GRIPS.tray, hug = /knock|rusty/.test(ps), flip = C.you.pivot.scale.x;
    for (const [i, o] of pk.entries()) {
      const g = grips[i]; o.visible = has; g.visible = has && !(hug && i); if (!has) continue;
      const [hx, hy] = i ? G.R : G.L, [x, y, r] = hug ? [G.L[0] + (i ? 0.05 : -0.035), G.L[1] + 0.125 + 0.025 * i, i ? -0.22 : 0.2] : [hx, hy + 0.108, ps === 'pointer' ? (i ? -0.5 : 0.1) : (i ? -0.1 : 0.1)];
      o.position.set(x, y, 0.085 + i * 0.03); o.rotation.set(-0.1, 0, r); o.scale.set(1.12 * flip, 1.12, 1.12);
      const [gx, gy] = hug ? G.L : [hx, hy]; g.position.set(gx, gy + 0.008, 0.165); g.rotation.set(0.25, 0, (gx < 0 ? -0.25 : 0.25));
    }
    tif.visible = T > W(66) && T < EV.gap1; tif.position.set(0.19, 0.445, 0.06);
  });
  // ---- the lock next door: your finger, the rust it keeps
  const tip = noRay(M(new THREE.SphereGeometry(0.0085, 14, 10).translate(0, 0.0655, 0), SD('#e07a2a', { roughness: 0.9 }))); touch.userData.F[1].add(tip);
  on((T) => { const a = sm(EV.touch - 0.42, EV.touch, T), b = sm(W(54) - 0.08, W(54) + 0.3, T); touch.visible = T > EV.touch - 0.5 && T < W(54) + 0.34; if (!touch.visible) return; tip.visible = T > EV.touch; const P = V(LOCK[0] + 0.02, LOCK[1] - 0.03, 0.088), f = V(-0.74, 0.34, -0.5).normalize(), at = P.clone().addScaledVector(f, -touch.userData.tip()).add(V(0.42 * (1 - a) + 0.4 * b, -0.2 * (1 - a) - 0.06 * b, 0.16 * (1 - a) + 0.16 * b)); pose(touch, at, f, V(0, -0.5, -0.8), V(YOU2[0] - 0.1, 0.96, YOU2[1])); touch.userData.each([0, 1, 1, 1], 1); });
  // ---- the fridge in the morning: both pouches go in; mist rolls out
  const S = FR.shelf, FA = [2.62, S + 0.032, -1.68], FB = [2.63, S + 0.032, -1.93], fa = add(pouch({ seed: 12, beads: 30 })), fb = add(pouch({ seed: 14, beads: 30 })), ring = add(wetRing()), her = add(claw({ left: true, r: 1.05, len: 0.85 })); ring.position.set(FA[0] - 0.01, S + 0.001, FA[2] - 0.07); ring.rotation.y = 0.12; Object.assign(api, { fa, fb, ring, her });
  const put = (T, F, d) => { const u = sm(EV.put - 0.4 + d, EV.put + 0.02 + d, T), p = eye(T, d ? 0.13 : -0.13, -0.2, 0.42); return V(...F).lerp(p.add(V(0, 0.05, 0)), 1 - u); };
  on((T) => {
    const pre = T > EV.open1 - 0.05 && T < EV.put + 0.5, day = T > EV.open1 - 0.05 && T < EV.gap1 + 0.02, eve = T > EV.gap1 && T < W(87); fa.visible = day; fb.visible = day || eve; ring.visible = T > EV.take + 0.2 && T < W(87); const flat = (o, tw) => { o.rotation.set(-Math.PI / 2, 0, tw); o.userData.squash(0.22); }; flat(fa, 1.45); flat(fb, 1.7); fa.position.copy(put(T, FA, 0)); fb.position.copy(put(T, FB, 0.12));
    if (pre) { for (const [h, sd, F, d] of [[yl, -1, FA, 0], [yr, 1, FB, 0.12]]) { const c = put(T, F, d), o = sm(EV.put + 0.06 + d, EV.put + 0.32 + d, T), wv = c.clone().add(ax(T, sd * 0.066, 0.028, -0.052)).lerp(eye(T, sd * 0.3, -0.6, 0.12), o); h.visible = true; pose(h, wv, ax(T, -sd * 0.72, -0.12, 0.68), ax(T, -sd * 0.3, -0.95, 0), eye(T, sd * 0.26, -0.66, 0.05)); h.userData.curl(0.18, 0.15); } }
    // her hand: round the door's edge, along the shelf, back out with one pouch
    const hv = T > EV.gap0 + 0.08 && T < EV.gap1 + 0.02; her.visible = hv; if (hv) {
      const g0 = EV.gap0, g = [g0 + 0.3, g0 + 0.5, EV.take, EV.take + 0.12, EV.gap1 - 0.02], wr = P3([[g0 + 0.05, [2.0, 1.12, -1.36]], [g[0], [2.12, 1.1, -1.475]], [g[1], [2.16, 1.08, -1.49]], [g[2], [2.44, 0.985, -1.575]], [g[3], [2.45, 0.97, -1.585]], [g[4], [1.86, 1.02, -1.38]]])(T), fd = P3([[g0, [0.5, 0, -0.9]], [g[0], [0.35, -0.05, -0.95]], [g[1], [0.55, -0.1, -0.8]], [g[2], [0.86, -0.32, -0.42]], [g[3], [0.86, -0.4, -0.42]], [g[4], [0.8, -0.1, -0.5]]])(T), pd = P3([[g0, [-0.9, -0.2, -0.4]], [g[0], [-0.9, -0.2, -0.35]], [g[1], [-0.5, -0.85, -0.2]], [g[2], [0.1, -1, -0.1]], [g[4], [0.1, -1, 0]]])(T); pose(her, wr, fd, pd, wr.clone().add(V(-0.7, -0.1, 0.35))); const tap = (i) => 0.1 * Math.max(0, Math.sin((T - g[1]) * 26 - i * 1.3)) * (T > g[1] && T < g[2] ? 1 : 0), cl = track([[g0 + 0.1, 0.02], [g[0], 0.55], [g[1], 0.42], [g[1] + 0.12, 0.1], [g[2], 0.16], [g[3], 0.5]])(T); her.userData.each([0, 1, 2, 3].map((i) => cl * (T < g[0] ? sm(g0 + 0.1 + i * 0.045, g0 + 0.24 + i * 0.045, T) : 1) + tap(i)), T < g[2] ? 0.2 : 0.7);
      if (T > g[3]) { const o = wr.clone().add(fd.clone().normalize().multiplyScalar(0.2)).add(V(0, -0.055, 0)), k = sm(g[3], g[3] + 0.1, T); fa.position.lerp(o, k); fa.rotation.z += 0.7 * sm(g[3], g[4], T); fa.rotation.y = 0.35 * k * Math.sin(T * 17); }
    }
    // evening: your fingertip finds the wet mark
    mine.visible = C.you.group.visible && C.you.pose === 'linkL'; if (mine.visible) {      // your left arm for the whole evening: it hangs, finds the wet mark, later shakes the lock
      const down = rest(C.you, 'stand', 'L'), sh = shoulder(C.you, -1); if (T < W(83) + 0.2) { const u = sm(W(80) - 0.12, W(81) + 0.02, T) * (1 - sm(WE(82) - 0.1, WE(82) + 0.14, T)), P = V(FA[0] - 0.05, S + 0.014, FA[2] - 0.08 + 0.03 * Math.sin((T - W(81)) * 7)), f = V(0.8, -0.56, -0.2).normalize(); pose(mine, down.lerp(P.addScaledVector(f, -mine.userData.tip()), u), V(0, -1, 0).lerp(f, u), V(0, 0, 1), sh); mine.userData.each([1 - u, 1, 1, 1], 1); }
      else { const t = T - EV.rattle, u = sm(-0.24, -0.02, t) * (1 - sm(0.62, 0.86, t)), P = V(INLOCK[0] + (t > 0 && t < 0.62 ? 0.008 * Math.sin(t * 34) : 0), INLOCK[1] - 0.06, INLOCK[2] - 0.05); pose(mine, down.lerp(P, u), V(0, -1, 0), V(0, 0, 1), sh); mine.userData.curl(1, 1); }
    }
  });
  api.step(steam({ at: (t, i) => [2.3 - 0.1 * hash(i, 6), 0.55 + 0.75 * hash(i, 5), lerp(-2.0, -1.6, hash(i, 7))], n: 26, rise: -0.62, spread: 0.1, size: 0.3, life: 1.5, color: '#dcecff', opacity: 0.2, wind: [-0.4, 0.08], on: (T) => ((T > EV.open1 + 0.05 && T < EV.shut1) || (T > EV.open2 + 0.05 && T < W(83)) ? 1 : T > EV.gap0 && T < EV.gap1 ? 0.35 : 0), seed: 31, order: 6 }));
  // ---- your own lock rattled; the door pulled open at dawn
  on((T) => { if (!(T > EV.fly - 0.5 && T < EV.fly + 0.4)) return; const a = sm(EV.fly - 0.42, EV.fly - 0.02, T) * (1 - sm(EV.fly + 0.05, EV.fly + 0.24, T)), P = api.pad.getWorldPosition(V(0, 0, 0)).add(V(0.02, 0.07, -0.03)); yr.visible = true; pose(yr, eye(T, 0.3, -0.75, 0.14).lerp(P, a), ax(T, 0, 0, 1), ax(T, 0, -1, 0), eye(T, 0.24, -0.66, 0.05)); yr.userData.curl(0.9, 0.9); });
  // ---- the bed: blanket over you, a second piece you pull up to your nose
  const wool = SD('#8ba0d0', { roughness: 1, side: THREE.DoubleSide, map: blanketTex() }), hill = new THREE.PlaneGeometry(1, 1, 64, 44).rotateX(-Math.PI / 2), hp = hill.attributes.position; for (let i = 0; i < hp.count; i++) { const u = hp.getX(i) + 0.5, v = hp.getZ(i) + 0.5, x = lerp(-0.2, BED.x1 - 0.02, u), z = lerp(-5.92, BED.z1 + 0.07, v), legs = Math.exp(-(((z + 5.42) / 0.2) ** 2)), prof = lerp(0.27, 0.13, sm(0.05, 0.75, u)) + 0.07 * Math.exp(-(((u - 0.62) / 0.12) ** 2)) + 0.05 * Math.exp(-(((u - 0.95) / 0.05) ** 2)); let y = BED.top + 0.045 + prof * legs + 0.012 * Math.sin(x * 17 + z * 9) + 0.009 * Math.sin(z * 31 - x * 8); const ov = Math.max(0, z - BED.z1 + 0.05); y -= 26 * ov * ov * 0.9; hp.setXYZ(i, x, Math.max(0.3, y), Math.min(z, BED.z1 + 0.045)); } hill.computeVertexNormals(); const bl = add(M(hill, wool)); api.blanket = bl;
  const fold = new THREE.PlaneGeometry(0.98, 0.92, 40, 26), fp = fold.attributes.position; for (let i = 0; i < fp.count; i++) { const x = fp.getX(i), y = fp.getY(i), top = 0.46 - y; fp.setXYZ(i, x * (1 + 0.1 * top), y + 0.018 * Math.sin(x * 19) * Math.exp(-top * 6), 0.075 + 0.05 * Math.cos(x * 2.6) + 0.018 * Math.sin(x * 15 + y * 5) * (0.5 + top) + 0.02 * Math.sin(x * 27) * Math.exp(-top * 9)); } fold.computeVertexNormals(); const fc = M(fold, wool); C.you.pivot.add(noRay(fc));
  on((T) => { const b = T > EV.click + 0.2 && T < W(115); bl.visible = T > EV.gap1 && T < EV.fly; fc.visible = b && C.you.group.visible; const dn = sm(EV.gone, EV.gone + 0.12, T), hi = 0.03 * sm(W(99), W(99) + 0.2, T) + 0.05 * sm(W(107), W(107) + 0.14, T); fc.position.set(0.02, 0.76 + hi - 0.5 * dn, 0.02); });
  // ---- her hands: at your curtain, on the headboard, one finger beside your ear
  const c1 = add(claw({ r: 1.35, len: 0.5 })), c2 = add(claw({ r: 1.18, len: 0.5 })), c3 = add(claw({ r: 1.22, len: 0.75, sleeve: false })); Object.assign(api, { c1, c2, c3 });
  { const pale = SD('#c4d0cc', { roughness: 0.7, emissive: '#77848e', emissiveIntensity: 0.65 }); c3.traverse((o) => { if (o.isMesh && o.material.map) o.material = pale; }); }      // the one finger must read against her hair
  on((T) => {
    c1.visible = T > EV.spy0 && T < EV.spy1 + 0.12; if (c1.visible) { const e = api.curtainEdge(T, 0.52), k = sm(EV.spy0 + 0.02, EV.spy0 + 0.2, T) * (1 - sm(EV.spy1, EV.spy1 + 0.1, T)), at = V(e[0] - 0.07 - 0.12 * (1 - k), e[1], e[2] - 0.02); pose(c1, at, V(0.62, 0.02, 0.62), V(0.7, 0, -0.62), at.clone().add(V(-0.12, -0.3, -0.4))); c1.userData.each([0, 1, 2, 3].map((i) => 0.62 * sm(EV.spy0 + 0.06 + i * 0.05, EV.spy0 + 0.22 + i * 0.05, T) + 0.05 * Math.sin(T * 5 + i)), 0.4); }
    c2.visible = T > EV.grip - 0.12 && T < EV.gone + 0.12; if (c2.visible) { const k = sm(EV.grip - 0.12, EV.grip + 0.04, T) * (1 - sm(EV.gone, EV.gone + 0.09, T)), at = V(HEADB.x - 0.17 - 0.2 * (1 - k), 0.93, BED.z1 + 0.075); pose(c2, at, V(1, 0.08, 0.14), V(0.14, 0, -1), at.clone().add(V(-0.35, -0.25, -0.35))); c2.userData.each([0, 1, 2, 3].map((i) => 0.08 + 0.5 * sm(EV.grip + i * 0.075, EV.grip + 0.1 + i * 0.075, T)), 0.55); }
    c3.visible = T > EV.finger - 0.1 && T < EV.lunge + 0.06; if (c3.visible) { const k = sm(EV.finger - 0.12, EV.finger + 0.24, T), q = whereAt('you', T), at = V(q.x + 0.4, lerp(0.95, 1.3, k), q.z - 0.1); pose(c3, at, V(0.05 + 0.03 * Math.sin(T * 3), 1, 0.08), V(-0.25, 0.05, 1), shoulder(C.she, 1)); c3.userData.each([0.03 + 0.05 * Math.sin(T * 2.3), 0.95, 1, 1], 0.8); }
  });
  // ---- the cycle bell at dawn: warm light rims the front door from outside, then it flies open
  { const lm = glow(new THREE.MeshBasicMaterial({ color: '#000000', fog: false }), 0.7), k = new Kit(), strip = (w, h, x, y) => new THREE.PlaneGeometry(w, h).rotateY(Math.PI).translate(x, y, -0.142);
    k.add(lm, strip(0.007, 2.13, -0.437, 1.075), strip(0.007, 2.13, 0.437, 1.075), strip(0.88, 0.007, 0, 2.146), strip(0.88, 0.018, 0, 0.014)); const rim = noRay(k.build(false)); add(rim);
    const sm_ = new THREE.MeshBasicMaterial({ map: softSprite(), color: '#ffb060', transparent: true, opacity: 0, depthWrite: false, fog: false }), spill = noRay(M(new THREE.PlaneGeometry(1.5, 1.7).rotateX(-Math.PI / 2).translate(0, 0.006, -0.6), blendKeepAlpha(sm_, true), false, false)); spill.renderOrder = 3; add(spill);
    on((T) => { const on_ = T > EV.bell2 - 0.04 && T < EV.fly + 0.06; rim.visible = spill.visible = on_; if (!on_) return; const u = sm(EV.bell2 - 0.04, EV.bell2 + 0.14, T), ring = 1 + 0.35 * Math.exp(-((T - EV.bell2 - 0.2) ** 2) / 0.002) + 0.55 * sm(EV.fly - 0.2, EV.fly, T); lm.color.setRGB(1.05 * u * ring, 0.68 * u * ring, 0.36 * u * ring); sm_.opacity = 0.42 * u * ring; }); }
  // ---- jointed legs for you and the milkman; arms that swing when they walk; his hands and feet on the cycle
  { const HIP = (CARD_H - (GEO.BODY_BOT - 14)) * PX_M, LG = { you: add(legs()), milk: add(legs({ r: 0.0058 })) }, SW = { you: [add(hand({ left: true })), add(hand({}))], milk: [add(hand({ left: true })), add(hand({}))] };
    api.on_legs = (T) => {
      if (T > EV.floor - 0.2 && C.she.group.visible) { C.she.group.rotation.x += 0.56 * sm(EV.floor - 0.2, EV.floor + 0.42, T); }      // she bends down over you
      for (const n of ['you', 'milk']) {
        const c = C[n], lg = LG[n], arms = SW[n]; arms.forEach((h) => (h.visible = false)); lg.visible = c.group.visible && !(n === 'you' && T > EV.click + 0.2 && T < W(115)); if (!c.group.visible) continue;
        const push = n === 'milk' && T > EV.leave0 && T < W(62) + 0.3;
        c.group.updateMatrixWorld(true);
        const toCam = w.camera.position.clone().sub(c.group.position).setY(0).normalize(), m = Math.sign(c.pivot.scale.x) || 1, shoulderW = (i) => c.pivot.localToWorld(V(m * (i ? 1 : -1) * 0.1265, 0.957, 0.012));      // m: a mirrored card keeps left and right
        if (lg.visible) {
          const hips = [-1, 1].map((sd) => c.pivot.localToWorld(V(m * sd * 0.07, HIP, -0.012)));
          {
            const g = stepping(n, T); let feet = [-1, 1].map((sd) => { const v = c.group.localToWorld(V(sd * 0.078, 0, 0)); v.y = 0.012; return v; }), fwd = toCam;
            if (g) { const ry = c.group.rotation.y, swap = -g.dir[1] * Math.cos(ry) - g.dir[0] * Math.sin(ry) < 0, gf = g.feet.map((f) => V(f.x, 0.012 + f.y, f.z)); if (swap) gf.reverse(); feet = feet.map((v, i) => v.lerp(gf[i], g.blend)); fwd = V(g.dir[0], 0, g.dir[1]); }
            lg.userData.update(hips, feet, fwd);
          }
        }
        if (c.pose === 'swing') {
          const g = stepping(n, T), ry = c.group.rotation.y, right = V(Math.cos(ry), 0, -Math.sin(ry));
          arms.forEach((h, i) => {
            const sh = shoulderW(i), sd = i ? 1 : -1; h.visible = true;
            if (push) { const bar = api.cycle.localToWorld(V(0.3, 1.01, i ? 0.21 : -0.21)), rest = sh.clone().add(right.clone().multiplyScalar(sd * 0.08)).add(V(0, -0.3, 0)); pose(h, rest.lerp(bar, sm(EV.leave0, EV.leave0 + 0.25, T)), V(0.6, -0.6, 0), V(0, -1, 0), sh, V(0, -0.07, 0)); h.userData.curl(0.95, 0.9); return; }
            const fwd = g ? V(g.dir[0], 0, g.dir[1]) : toCam, sw = g ? Math.cos(Math.PI * g.phase + i * Math.PI) * g.blend : 0, run = g && g.run;
            const at = sh.clone().addScaledVector(right, sd * (run ? 0.11 : 0.09)).addScaledVector(fwd, (run ? 0.24 : 0.14) * sw).add(V(0, run ? -0.17 + 0.07 * sw : -0.31 + 0.03 * Math.abs(sw), 0));
            pose(h, at, V(0, run ? 0.2 : -1, 0).addScaledVector(fwd, run ? 1 : 0.2), toCam, sh); h.userData.curl(run ? 0.95 : 0.55, 0.6);
          });
        }
      }
    };
  }
  // ---- the empty pouch on the sill, a drop of milk still falling
  const torn = add(pouch({ torn: true, beads: 0, seed: 21 })); torn.rotation.set(-1.28, 0.0, 0.42); torn.position.set(1.27, WIN.y0 + 0.028, 0.055); torn.scale.setScalar(1.15); api.torn = torn; const milkM = SD('#f6f8fb', { roughness: 0.15, emissive: '#9aa6b8', emissiveIntensity: 0.25 }), spill = add(noRay(M(new THREE.SphereGeometry(1, 20, 10).scale(0.06, 0.004, 0.038).translate(1.36, WIN.y0 + 0.003, 0.085), milkM))), lip = add(noRay(M(new THREE.SphereGeometry(1, 16, 10).scale(0.0055, 0.012, 0.0055).translate(1.385, WIN.y0 - 0.008, 0.152), milkM))); on((T) => { torn.visible = spill.visible = lip.visible = T > EV.stare1 - 0.1 && T < EV.spin + 0.2; });
  api.step(drips({ at: () => [1.385, WIN.y0 - 0.1, 0.153], on: (T) => T > EV.stare1 && T < W(152), n: 5, period: 0.9, size: 0.008 }));
  // ---- the cycle
  const cy = add(cycle()); api.cycle = cy; on((T) => { const p = placeAt('milk', T), gone = T > W(63) && T < EV.bell2, d = T < W(63) ? p.x - MILK0[0] : 0; cy.visible = !gone; const go = sm(EV.leave0, EV.leave0 + 0.3, T) * (T < W(63) ? 1 : 0); cy.position.set(MILK0[0] - 0.12 + d + 0.34 * go, 0, 3.02 + 0.06 * go); cy.userData.roll(d); cy.rotation.set(0.05 * (1 - go), 0, 0); cy.userData.tl.material.opacity = T > W(30) && T < W(63) ? 0.95 : 0.5; cy.userData.tl.scale.setScalar(T > W(40) && T < W(63) ? 1.5 : 0.4); });
}
/** A little spring after a hit at t0: a size that dies away, optionally ringing. */
function hit(L, t0, d, f) { return L > t0 ? Math.exp(-(L - t0) * d) * (f ? Math.cos((L - t0) * f) : 1) : 0; }
const blanketTex = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 256); for (const [a, b, col] of [[20, 26, '#8f3a44'], [58, 8, '#e8d9b0'], [120, 26, '#33456e'], [160, 8, '#e8d9b0'], [206, 22, '#8f3a44']]) { x.fillStyle = col; x.fillRect(0, a, 256, b); } for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${i % 2 ? '255,255,255' : '20,24,40'},0.09)`; x.fillRect(hash(i, 1) * 256, hash(i, 2) * 256, 5, 1); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2.4); return t; };

// ================================================================ the lens
const kick = (T, t0, a, d = 8) => (T > t0 ? a * Math.exp(-(T - t0) * d) : 0);
function shakeAt(T) { const L = loop(T); return kick(L, EV.one, 0.008) + kick(L, EV.two, 0.012) + kick(T, EV.take + 0.1, 0.004) + kick(T, EV.grip, 0.012) + kick(T, EV.fly + 0.18, 0.02) + kick(T, EV.face, 0.022, 6) + kick(T, EV.floor, 0.055, 7) + (T > EV.lunge && T < EV.spin + 0.3 ? 0.016 * sm(EV.lunge, EV.lunge + 0.3, T) * (1 - sm(EV.spin, EV.spin + 0.3, T)) : 0); }
function lens(w, from) { w.cameraFn = (t, c) => { const T = from + t, k = CAM(T), a = shakeAt(T), wv = (n, p) => Math.sin((T * n * TAU) / END + p), g = 0.0026; c.near = 0.05; c.position.set(k.p[0] + a * 0.7 * Math.sin(T * 59), k.p[1] + a * Math.sin(T * 71), k.p[2]); c.up.set(0, 1, 0); c.lookAt(c.position.x + k.f[0], c.position.y + k.f[1], c.position.z + k.f[2]); c.rotateX(g * (0.6 * wv(18, 0.4) + 0.4 * wv(49, 2.1)) + a * 0.12 * Math.sin(T * 47)); c.rotateY(g * (0.6 * wv(16, 1.7) + 0.4 * wv(42, 0.2))); c.rotateZ(rollAt(T) + a * 0.2 * Math.sin(T * 53)); c.fov = k.fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); }; }
/** A slow lean of the picture where something is wrong. */
const rollAt = track([[0, 0], [W(103), 0], [W(108), 0.05], [EV.gone + 0.2, 0], [W(132), 0], [WE(135), -0.035], [W(138), 0], [W(156), 0], [W(166), 0.045], [EV.lunge + 0.3, 0.02], [EV.fall, 0.11], [EV.floor, 0.26], [56.95, -0.14], [57.7, 0], [END, 0]]);
/** Sharpness follows what each landing is about. */
const FOCUS = track(R.map(([t, p, l, , , ...see]) => { const s = see[0], q = !s ? null : typeof s === 'string' ? (() => { const a = whereAt(s, t); return [a.x, 1.36, a.z]; })() : s, d = q ? shot(t, q)?.z : null; return [t, Math.max(0.45, d || Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]))]; }));
const DARK = track([[0, 0.5], [W(60), 0.5], [W(63), 0.45], [EV.shut1, 0.6], [EV.gap1, 0.75], [EV.open2 + 0.2, 0.55], [EV.click - 0.02, 0.55], [EV.click + 0.05, 0.72], [EV.fly - 0.1, 0.72], [W(114), 0.5], [W(131), 0.6], [W(155), 0.7], [EV.face, 0.9], [EV.mine, 0.95], [57.0, 0.85], [57.8, 0.5], [END, 0.5]]);

function build(s) {
  const w = new World({ grade: 'night' }), from = s.from, up = w.update.bind(w), api = { early: [], steps: [], late: [] }; lens(w, from); api.step = (o) => { w.scene.add(o); api.steps.push((T, ww) => o.userData.step(T, ww)); return o; };
  air(w, api); w.scene.add(fronts(api), lane(api)); const rm = rooms(api); w.scene.add(rm); late(api, rm); w.scene.add(curtain(api));
  w.onUpdate((t) => { const T = from + t; for (const f of api.early) f(T, w); for (const f of api.steps) f(T, w); w.scene.updateMatrixWorld(); });
  const C = folk(w, from, api); api.C = C; props(w, api, from, C); const vg = vignette(w, 0.6); w.onUpdate((t) => { vg.material.opacity = DARK(from + t); }); w.scene.traverse((o) => { if (o.isInstancedMesh) o.userData.openings = true; }); w.api = api;
  w.asserts = [{ name: 'every hand stays: none appears, vanishes or is missing in the picture', fn: (t) => { const T = from + t, cam = w.camera, bad = [], inPic = (h) => (h.userData.pts || []).some((q) => { const v = q.clone().project(cam); return v.z < 1 && Math.abs(v.x) < 0.99 && Math.abs(v.y) < 0.99 && q.clone().sub(cam.position).dot(cam.getWorldDirection(V(0, 0, 0))) > 0.06; });
    for (const n of ['his', 'yl', 'yr', 'mine', 'touch']) { const h = api[n], now = h.visible && inPic(h), p = seen[n]; if (p && T - p.T < 0.08 && T > p.T && h.visible !== p.vis && (now || p.pic)) bad.push(`${n} ${h.visible ? 'appears' : 'vanishes'}`); seen[n] = { T, vis: h.visible, pic: now }; }
    for (const [n, h] of [['milk', api.his], ['you', api.mine]]) { const c = C[n], om = /^link/.test(c.pose); if (c.group.visible && om !== h.visible) bad.push(`${n}: ${om ? 'an arm is missing' : 'one arm too many'}`); }
    for (const b of bad) w.asserts.push({ name: `${b} at ${T.toFixed(2)} s`, fn: () => false }); return !bad.length; } }]; const seen = {};
  w.update = (t) => { up(t); const T = from + t; w.scene.updateMatrixWorld(); for (const f of api.late) f(T, w); w.scene.updateMatrixWorld(); api.on_legs(T); w.scene.updateMatrixWorld(); }; w.dof = { amount: 0.75, focus: 3 }; w.onUpdate((t) => { const T = from + t, L = loop(T), k = sm(-1.3, -0.7, L) * (1 - sm(W(7), W(9), L)); w.dof.focus = lerp(FOCUS(T), 0.82, k); w.dof.amount = lerp(0.75, 0.3, k); }); return w;
}
const BEATS = [0, 10, 22, 30, 37, 57, 72, 83, 96, 111, 122, 136, 148, 169].map((word) => ({ word, size: 'wide', build }));
const SHOTS = onWords(WORDS, BEATS, { tail: END - WORDS[WORDS.length - 1].end });
export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
void AT; void wordAt; void curtainA; void fridgeA; void PH;
