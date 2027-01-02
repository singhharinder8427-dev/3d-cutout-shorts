// The people and everything they touch: one timeline per person in film time.
import * as THREE from 'three';
import { EXPRESSIONS, GRIPS, lipKeys } from 'cutout';
// the postman talking: his own sad eyes and brows, only the mouth opens
EXPRESSIONS.sadTalk = { ...EXPRESSIONS.sad, mouth: 'o' };
import { walker } from '/kit/english/walk.js';
import { BARREL, DESK, POST } from './sets.js';
import { BS, clamp01, cyl, E, END, hash, lerp, M, noRay, SD, sheet, sm, V, W, within, WORDS } from './base.js';
import { person } from './cast.js';
import * as TH from './things.js';

const ink = new THREE.MeshBasicMaterial({ color: '#453b40' }), inkB = new THREE.MeshBasicMaterial({ color: '#2a2328', side: THREE.BackSide });
/** keys [[T, pose, expr, marks?]]: the last one at or before T. */
const at = (keys, T) => { let k = keys[0]; for (const q of keys) if (q[0] <= T) k = q; return k; };
/** Piecewise linear path keys [[T, x, z, y?]] with eased segments. */
const path = (keys, T) => { if (T <= keys[0][0]) return keys[0].slice(1); for (let i = 1; i < keys.length; i++) if (T <= keys[i][0]) { const a = keys[i - 1], b = keys[i], u = (T - a[0]) / (b[0] - a[0]), s = u * u * (3 - 2 * u); return [lerp(a[1], b[1], s), lerp(a[2], b[2], s), lerp(a[3] || 0, b[3] || 0, s)]; } return keys[keys.length - 1].slice(1); };

export function folk(w, api) {
  const s = w.scene, add = (o) => { s.add(o); return o; }, late = (f) => w.after.push(f), early = (f) => w.early.push(f);
  const C = {}; for (const [n, k] of [['clerk'], ['boss'], ['post'], ['florist'], ['sneak'], ['hide'], ['fisher'], ['lady']].map(([n]) => [n, n])) C[n] = w.addCard(person(k, n));
  api.C = C;
  /** World place of a point in the card's own metres. */
  const on = (c, x, y, z = 0.08) => { c.group.updateMatrixWorld(true); return c.pivot.localToWorld(V(x, y, z)); };
  const seatDrop = (c) => ((c.marks || {}).legs === 'seat' ? 0.142 : 0);
  const hand = (c, side = 'R', z = 0.1) => { const g = (GRIPS[c.pose] || GRIPS.stand)[side]; return on(c, g[0], g[1] - seatDrop(c), z); };
  const ball = (c) => { const m = noRay(M(new THREE.SphereGeometry(0.046, 14, 10), ink, false, false)); m.name = `fist of ${c.name}`; m.userData.isHand = true; m.userData.flies = 'the drawn hand itself, over what it holds'; return add(m); };
  /** An arm drawn out to a target (the pose must leave that arm out, or the card's arm is hidden by this one). */
  const arm = (c, side, target, when, bend = 0.1) => { const g = new THREE.Group(), col = c.F.sleeve || '#fff', sl = new THREE.MeshLambertMaterial({ color: col, emissive: col, emissiveIntensity: 0.25 }), up = new THREE.Mesh(new THREE.BufferGeometry(), sl), lo = new THREE.Mesh(new THREE.BufferGeometry(), ink), rim = new THREE.Mesh(new THREE.BufferGeometry(), inkB), h = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), ink); g.add(rim, up, lo, h); g.name = `arm of ${c.name}`; g.userData.flies = 'the arm of the card, reaching'; noRay(g); g.traverse((o) => { o.frustumCulled = false; o.userData.live = true; }); add(g); h.name = 'fist'; h.userData.isHand = true; const sd = side === 'R' ? 1 : -1;
    late((T, ww) => { const v = c.group.visible && when(T); g.visible = !!v; if (!v) return; const a = on(c, sd * 0.115, 0.985 - seatDrop(c), 0.03), b = target(T).clone(), cam = ww.camera.position, view = cam.clone().sub(a).normalize(), dir = b.clone().sub(a), n = new THREE.Vector3().crossVectors(dir, view).normalize(), m = a.clone().lerp(b, 0.5).addScaledVector(n.y > 0 ? n.negate() : n, bend).addScaledVector(view, 0.04); b.addScaledVector(view, 0.05); const cv = new THREE.QuadraticBezierCurve3(a, m.multiplyScalar(2).sub(a.clone().add(b).multiplyScalar(0.5)), b), tube = (r, u0, u1) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => cv.getPoint(lerp(u0, u1, i / 8)))), 12, r, 8); for (const [o, q] of [[rim, tube(0.056, 0, 0.6)], [up, tube(0.045, 0, 0.585)], [lo, tube(0.021, 0.5, 1)]]) { o.geometry.dispose(); o.geometry = q; } h.position.copy(b); }); };
  /** Show a thing at a place that may depend on T, turned to the lens (roll rz). where(T) returns a Vector3 or null. */
  const thing = (o, where, roll = () => 0, opt = {}) => { add(o); noRay(o); Object.assign(o.userData, opt); late((T, ww) => { const p = where(T); o.visible = !!p; if (!p) return; o.position.copy(p); o.rotation.set(0, Math.atan2(ww.camera.position.x - p.x, ww.camera.position.z - p.z), roll(T), 'YXZ'); }); return o; };
  /** Put a person: [x, y, z], pose, face, marks; vis false hides them. */
  const put = (c, T, vis, xz, y, keys) => { c.group.visible = vis; if (!vis) return; c.group.position.set(xz[0], y, xz[1]); const k = at(keys, T); c.set(k[1], k[2], k[3] || M0); };
  const M0 = {}, T1 = { turn: 0.5 }, TL = { turn: -0.5 }, TF = { turn: 0 }, HOT = { turn: 0.3, flush: 0.9 }, HOTR = { turn: 0.6, flush: 0.6 }, SWEAT = { turn: 0.3, sweat: 2 }, SEAT = { turn: 0.2, legs: 'seat' }, SEATL = { turn: -0.6, legs: 'seat' };
  const walkStep = (c, wk, T, z, expr, y = 0) => { const a = wk.at(T); c.group.visible = true; c.group.position.set(a.x, y, z); c.redraw({ pose: 'stand', expr, marks: M0, turn: a.turn, gait: a.gait }); c.pose = null; };
  const walking = (wk, T, pad = 0.1) => wk.steps.length && T > wk.steps[0].t0 - 0.05 && T < wk.steps[wk.steps.length - 1].t1 + pad;
  const mouth = (a, b, open, shut) => { const k = lipKeys(WORDS, a, b, { open, shut }); return (T, expr) => { if (T < W(a) || T > E(b)) return expr; let m = shut; for (const [t, f] of k) if (t <= T) m = f; return m; }; };

  // ================================================================ the clerk
  const clerk = C.clerk, SEATZ = DESK[1] - 0.6;
  const SLOT = V(POST[0], 1.17, POST[1] + 0.3), CP = [-2.7, -1.2];
  const clerkWalk = walker([{ t0: 2.0, from: CP[0], to: DESK[0], steps: 7, tau: 0.28 }]);
  const clerkOut = walker([{ t0: 43.7, from: DESK[0], to: -0.6, steps: 10, tau: 0.27 }]);
  const clerkLine = walker([{ t0: 68.3, from: 2.4, to: -0.42, steps: 6, tau: 0.15 }]);
  const zIn = (x) => (x > -3.6 ? lerp(-2.4, CP[1], sm(-3.6, -2.5, x)) : lerp(SEATZ, -2.4, sm(-4.3, -3.6, x)));
  early((T) => {
        const K1 = [[0, 'linkR', 'smug', T1], [1.9, 'linkR', 'happy', T1]];
    if (T < 2.0) put(clerk, T, true, CP, 0, K1);
    else if (T < 4.35) walkStep(clerk, clerkWalk, T, zIn(clerkWalk.at(T).x), 'smug');
    else if (T < 42.9) { put(clerk, T, true, [DESK[0], SEATZ], 0, [
      [4.35, 'hold', 'happy', SEAT], [W(11), 'hold', 'smug', SEAT], [W(19), 'hold', 'happy', SEAT], [W(20), 'hold', 'neutral', SEATL], [W(28), 'hold', 'worried', SEATL], [W(32), 'hold', 'worried', SEATL],
      [W(39), 'hold', 'happy', SEAT], [W(42), 'hold', 'smug', SEAT], [W(45) + 0.5, 'hold', 'happy', SEAT], [W(74), 'hold', 'neutral', SEATL], [W(87), 'stand', 'worried', SEATL], [W(93), 'raise', 'surprised', SEATL], [30.75, 'linkL', 'shout', SEATL], [32.2, 'stand', 'happy', SEAT],
      [41.9, 'stand', 'worried', SEATL], [W(140), 'stunned', 'surprised', SEATL]]); }
    else if (T < 43.7) put(clerk, T, true, [DESK[0], SEATZ], 0, [[42.9, 'stand', 'sad', T1]]);
    else if (T < 47.2) { walkStep(clerk, clerkOut, T, lerp(SEATZ, -2.3, sm(-4.3, -3.6, clerkOut.at(T).x)), 'sad'); if (T > 46.6) clerk.group.visible = clerk.group.visible && T <= 46.6; }
    else if (T < 68.3) clerk.group.visible = false;
    else if (T < 69.38) walkStep(clerk, clerkLine, T, -1.75, 'happy');
    else put(clerk, T, true, [-0.42, -1.75], 0, [[69.38, 'linkL', 'happy', TL], [W(233), 'linkL', 'laugh', TL], [W(235), 'linkL', 'smug', TL]]);
    const nod = within(T, W(42), W(42) + 0.7) ? 0.07 * Math.sin((T - W(42)) * 14) : 0; clerk.motion.lean = nod;
  });
  // the envelope he posts on frame 0; it slides into the slot on "envelope"
  const e0 = TH.envelope(); thing(e0, (T) => { if (!(T < W(6) + 0.28)) return null; const a = V(POST[0] - 0.24, 1.2, POST[1] + 0.62); return a.lerp(SLOT, sm(W(6) - 0.75, W(6) + 0.28, T)); }, (T) => 0.15 - 0.15 * sm(0.5, 1.9, T), { popOk: 'slides into the slot of the postbox', flies: 'in his hand' });
  late((T) => { const k = sm(W(6) + 0.02, W(6) + 0.28, T); e0.scale.set(1.2, 1.2 * Math.max(0.05, 1 - 0.95 * k), 1); });
  arm(clerk, 'R', (T) => e0.position.clone().add(V(0.2, -0.11, 0)).lerp(on(clerk, 0.3, 0.85), sm(W(6) + 0.28, W(6) + 0.6, T)), (T) => T < 2.0);
  // what he holds at his desk: this morning's letter, with a pencil; tomorrow's address
  const shake = (T) => sm(W(17), W(18), T) * (1 - sm(W(20) - 0.1, W(20) + 0.2, T));
  const e1 = thing(TH.envelope(), (T) => (T >= W(87) - 0.1 || (T > 4.35 && clerk.pose !== 'hold') ? V(DESK[0] - 0.02, 0.93, DESK[1] - 0.2) : T > 4.35 ? on(clerk, -0.03 - 0.42 * shake(T), 0.9 - seatDrop(clerk) + 0.52 * shake(T), 0.24) : null), (T) => 0.06 + (3.14 + 0.18 * Math.sin(T * 28)) * sm(W(18), W(19), T) * (1 - sm(W(20) - 0.1, W(20) + 0.2, T)), { flies: 'in his hands' });
  const pen = thing(TH.pencil(), (T) => (e1.visible && clerk.pose === 'hold' ? on(clerk, 0.17 + (within(T, W(43), W(46)) ? 0.06 * Math.sin(T * 17) : 0), 0.99 - seatDrop(clerk), 0.2) : null), () => -0.6, { flies: 'in his hand' }); void pen;
  arm(clerk, 'L', () => e1.position.clone().add(V(-0.15, -0.03, 0)), (T) => e1.visible && clerk.pose === 'hold' && shake(T) > 0.25, 0.12);
  for (const sx of [-1, 1]) { const f = ball(clerk); late((T) => { f.visible = e1.visible && clerk.pose === 'hold' && shake(T) <= 0.25; if (f.visible) f.position.copy(on(clerk, sx * 0.17 - 0.47 * shake(T), 0.88 - seatDrop(clerk) + 0.52 * shake(T), 0.3)); }); }
  // the mug: he throws the tea on the burning sleeve
  const MUG = V(DESK[0] + 0.22, 0.985, DESK[1] - 0.18), mug = thing(TH.mug(), (T) => { if (!within(T, 30.75, 32.2)) return MUG; const h = on(clerk, -0.5, 1.34 - seatDrop(clerk), 0.2); return MUG.clone().lerp(h, sm(30.75, 31.0, T) * (1 - sm(31.9, 32.2, T))); }, (T) => 1.9 * sm(31.0, 31.25, T) * (1 - sm(31.6, 31.9, T)), { flies: 'stands on the desk or in his hand' });
  arm(clerk, 'L', () => mug.position, (T) => within(T, 30.75, 32.2));
  // pencils in a box as he leaves
  const BOXAT = V(DESK[0] + 0.66, 1.0, DESK[1] - 0.22); thing(TH.pencilBox(), (T) => { if (T > 46.6) return null; if (T < 42.9) return BOXAT; return BOXAT.clone().lerp(on(clerk, 0, 0.8, 0.22), sm(42.9, 43.4, T)); }, () => 0.05, { flies: 'on the desk, then carried in both hands', popOk: 'leaves the picture with him' });
  for (const sx of [-1, 1]) { const f = ball(clerk); late((T) => { f.visible = within(T, 42.9, 46.6) && clerk.group.visible; if (f.visible) f.position.copy(on(clerk, sx * 0.16, 0.8, 0.3)); }); }
  // the last stamp, held out to the boss (and to the lens)
  const stamp = thing(TH.stampPiece(), (T) => (T > 69.38 ? on(clerk, -0.5, 1.18, 0.16).lerp(on(clerk, -0.38, 1.08, 0.38), sm(W(234), W(237), T)) : null), () => 0.1, { flies: 'in his hand' }); stamp.scale.setScalar(1.4);
  arm(clerk, 'L', () => stamp.position.clone().add(V(0.07, -0.05, -0.02)), (T) => T > 69.38);

  // ================================================================ the boss
  const boss = C.boss, BX = [-6.35, -2.9];
  const bossToDoor = walker([{ t0: 50.6, from: -5.85, to: -0.25, steps: 13, tau: 0.2 }]);
  const bossOut = walker([{ t0: 16.0, from: BX[0], to: 1.75, steps: 15, tau: 0.27 }]);
  const bossBarrel = walker([{ t0: 31.45, from: BX[0], to: BARREL[0] - 0.75, steps: 4, tau: 0.17 }]);
  const bossBack = walker([{ t0: 42.05, from: BARREL[0] - 0.85, to: -5.85, steps: 5, tau: 0.16 }], 0.19);
  const shoutA = mouth(32, 36, 'shout', 'angry'), shoutB = mouth(124, 124, 'shout', 'laugh'), readM = mouth(183, 188, 'surprised', 'worried');
  early((T) => {
    boss.motion.lean = 0;
    if (T < 16.0) put(boss, T, true, BX, 0, [
      [0, 'hips', 'angry', TF], [5.6, 'hold', 'smug', T1], [W(26) - 0.05, 'shrug', 'angry', T1], [W(28), 'shrug', 'surprised', T1], [W(30), 'shrug', 'angry', HOT],
      [W(32) - 0.05, 'lift', shoutA(T, 'shout'), HOT], [W(37), 'lift', 'angry', HOT], [W(39), 'hips', 'angry', HOTR], [W(43), 'hips', 'smug', T1]]);
    else if (T < 20.2) walkStep(boss, bossOut, T, lerp(BX[1], -1.15, sm(-4.3, -2.4, bossOut.at(T).x)), 'angry');
    else if (T >= 26.68 && T < 26.72) boss.group.visible = false;
    else if (T < 26.7) put(boss, T, true, [1.75, -1.15], 0, [[20.2, 'stand', 'neutral', T1], [W(63), 'wave', 'happy', T1], [W(67) + 0.2, 'wave', 'laugh', T1], [W(69), 'linkR', 'happy', T1], [W(73), 'linkR', 'happy', TF], [W(74), 'linkR', 'smug', TF]]);
    else if (T < 31.45) put(boss, T, true, BX, 0, [[26.7, 'linkR', 'smug', T1], [W(78), 'linkR', 'smug', { turn: 0.5, sweat: 1 }], [W(81), 'linkR', 'neutral', T1], [W(88), 'linkR', 'worried', SWEAT], [W(93), 'linkR', 'surprised', SWEAT], [W(95) - 0.05, 'linkR', 'scream', HOT], [31.15, 'shrug', 'stunned', SWEAT]]);
    else if (T < 32.35) walkStep(boss, bossBarrel, T, lerp(BX[1], BARREL[1] - 0.04, sm(-4.5, -3.2, bossBarrel.at(T).x)), 'smug');
    else if (T < 41.6) {
      const climb = sm(32.35, 33.0, T), up = sm(W(117) - 0.02, W(117) + 0.16, T);
      const y = T < W(117) ? (climb < 0.6 ? 1.05 * Math.sin((Math.PI / 2) * (climb / 0.6)) : lerp(1.05, -0.38, (climb - 0.6) / 0.4)) : lerp(-0.38, 0.3, up) + 0.1 * Math.sin(Math.PI * clamp01((T - W(117)) / 0.35));
      const bx = lerp(BARREL[0] - 0.75, BARREL[0] + 0.05, sm(0, 0.6, climb));
      put(boss, T, true, [T < 34 ? bx : BARREL[0] + 0.05, BARREL[1] - 0.04], y, [[32.6, 'stand', 'smug', M0], [33.05, 'linkR', 'smug', M0], [33.65, 'peek', 'neutral', M0], [W(105), 'peek', 'smug', T1], [W(107), 'peek', 'smug', { turn: 0.8 }], [W(112), 'peek', 'surprised', { turn: 0.8 }], [W(117) - 0.02, 'cheer', shoutB(T, 'shout'), HOTR], [W(124) + 0.5, 'cheer', 'laugh', HOTR], [W(127), 'shrug', 'stunned', SWEAT], [W(131), 'stunned', 'surprised', SWEAT], [W(131) + 0.35, 'clutch', 'sad', SWEAT]]);
      boss.motion.lean = 0.16 * Math.sin(Math.PI * clamp01((T - W(131)) / 0.4));
    } else if (T < 42.05) { const u = clamp01((T - 41.6) / 0.45); put(boss, T, true, [lerp(BARREL[0] + 0.05, BARREL[0] - 0.85, sm(0.35, 1, u)), BARREL[1] - 0.04], u < 0.4 ? lerp(0.3, 1.08, Math.sin((Math.PI / 2) * (u / 0.4))) : 1.08 * Math.cos((Math.PI / 2) * ((u - 0.4) / 0.6)), [[41.6, 'cheer', 'angry', HOTR]]); }
    else if (T < 43.05) walkStep(boss, bossBack, T, lerp(BARREL[1] - 0.04, -2.85, sm(BARREL[0] - 0.85, -5.6, bossBack.at(T).x)), 'angry', 0);
    else if (T < 45.6) put(boss, T, true, [-5.85, -2.85], 0, [[43.05, 'hips', 'angry', HOT], [W(140) - 0.05, 'point', 'shout', HOT], [W(143), 'point', 'angry', HOTR], [W(146), 'shrug', 'smug', T1], [W(149), 'hips', 'smug', T1]]);
    else if (T < 50.7) put(boss, T, true, [-5.85, -2.85], 0, [[45.6, 'hips', 'smug', TL], [W(152), 'hips', 'worried', TL], [W(155), 'stand', 'surprised', T1], [W(163), 'stand', 'worried', T1], [W(172), 'stunned', 'stunned', T1], [W(175), 'stunned', 'sad', T1]]);
    else if (T < 53.6) walkStep(boss, bossToDoor, T, lerp(-2.85, -2.3, sm(-3.4, -1.0, bossToDoor.at(T).x)), 'worried');
    else if (T < 61.0) put(boss, T, true, [-0.25, -2.25], 0, [[53.6, 'hips', 'angry', { turn: 0.6, flush: 0.5 }], [W(182), 'stand', 'surprised', { turn: 0.6 }], [W(188), 'stand', 'worried', { turn: 0.5, sweat: 1 }], [W(189), 'stunned', 'stunned', { turn: 0.4, sweat: 2 }], [W(192), 'stand', 'sad', { turn: 0.5 }], [W(197), 'hold', 'sad', { turn: 0.5 }], [W(200), 'hold', 'surprised', { turn: 0.5 }]]);
    else boss.group.visible = false;
    if (T < 16) boss.motion.lean = 0.04 * Math.sin(T * 13) * (within(T, W(32), W(38)) ? 1 : 0);
  });
  // this morning's envelope: held, ripped in two on "rips", turned upside down
  const b0 = thing(TH.envelope(), (T) => (within(T, 5.6, W(26)) ? on(boss, 0, 0.93, 0.2) : null), (T) => 0.05 * Math.sin(T * 30) * sm(W(26) - 0.4, W(26), T), { flies: 'in both hands', popOk: 'torn in two' }); void b0;
  const halves = [-1, 1].map((sd) => thing(TH.halfEnvelope(sd), (T) => {
    if (!within(T, W(26), 26)) return null; const apart = sm(W(26), W(26) + 0.25, T), flat = V(DESK[0] - 0.12 + 0.2 * sd, 0.925, DESK[1] + 0.22 + 0.05 * sd); if (T >= W(39) + 0.4) return flat; if (T >= W(39)) return (sd > 0 ? hand(boss, 'R', 0.14) : hand(boss, 'L', 0.14)).lerp(flat, sm(W(39), W(39) + 0.4, T));
    if (T < W(32) - 0.05) return on(boss, sd * lerp(0.07, 0.34, apart) * (1 - 0.3 * sm(W(28) - 0.2, W(28), T)), 0.95 + 0.12 * sm(W(28) - 0.2, W(28), T), 0.22);
    return sd > 0 ? hand(boss, 'R', 0.14).add(V(0, -0.1 + 0.05 * Math.sin(T * 25), 0)) : hand(boss, 'L', 0.14).add(V(0, -0.06, 0));
  }, (T) => (sd > 0 ? 3.14 * sm(W(32) - 0.1, W(33), T) : sd * 0.2), { flies: 'in his hand', popOk: 'the two halves of the envelope he tears; he drops them on the desk when he turns away' }));
  void halves;
  for (const sd of [-1, 1]) { const f = ball(boss); late((T) => { f.visible = within(T, 5.6, W(32) - 0.05); if (f.visible) f.position.copy(T < W(26) ? on(boss, sd * 0.17, 0.9, 0.27) : halves[sd < 0 ? 0 : 1].position.clone().add(V(0, -0.07, 0.04))); }); }
  // the next envelope: from the basket into his hand, then over the candle
  const CAND = V(DESK[0] - 0.72, 0.905, DESK[1] + 0.42), OVER = CAND.clone().add(V(0, 0.42, 0.02));
  const e2 = TH.envelope(); thing(e2, (T) => {
    if (T < W(68) - 0.3) return null;
    if (T >= 26.68 && T < 26.72) return null; if (T < 26.7) { const inBasket = api.basket(T), give = on(boss, 0.5, 1.12, 0.14); return inBasket.lerp(give, sm(W(72) - 0.1, W(73), T)); }
    if (T < 31.15) { const held = on(boss, 0.56, 1.06, 0.16), over = OVER.clone().add(V(0.02 * Math.sin(T * 9), 0, 0)); return held.lerp(over, sm(W(82) - 0.1, W(86), T)).lerp(held, sm(W(91), W(92) + 0.2, T)); }
    return null;
  }, (T) => 0.12 * Math.sin(T * 3), { flies: 'in a hand', popOk: 'he lets it fall on the desk when his sleeve burns' });
  arm(boss, 'R', () => e2.position.clone().add(V(0.1, -0.05, -0.02)), (T) => within(T, W(72) - 0.25, 31.15) && e2.visible && !walking(bossOut, T), 0.16);
  const dropAt = V(DESK[0] - 0.05, 0.93, DESK[1] + 0.18); thing(TH.envelope(), (T) => (within(T, 31.15, 72) ? (T < 31.55 ? e2.position.clone().lerp(dropAt, sm(31.15, 31.55, T)) : dropAt) : null), () => 0.35, { flies: 'lies on the desk', popOk: 'dropped on the desk' });
  const candle = thing(TH.candle(), (T) => (within(T, 20.5, 41) ? CAND : null), () => 0, { flies: 'stands on the desk' });
  candle.scale.setScalar(1.35);
  late((T) => { const k = 1 + 0.18 * Math.sin(T * 23) + 0.1 * Math.sin(T * 37); candle.flame.scale.set(1, k, 1); candle.flame.visible = T > 25; });
  // the sleeve catches, the tea puts it out, smoke rises
  const along = (t) => on(boss, 0.115, 0.985, 0.08).lerp(e2.position, t);
  const fires = Array.from({ length: 11 }, (_, i) => thing(TH.flame(0.13 + 0.09 * hash(i, 3)), (T) => (within(T, W(93) - 0.15, 31.25) ? along(0.36 + 0.052 * i).add(V(0.025 * (hash(i, 4) - 0.5), -0.015 - 0.02 * hash(i, 5), 0.09 + 0.004 * i)) : null), (T) => 0.22 * Math.sin(T * 13 + i * 2.1), { popOk: 'the sleeve catches light and the tea puts it out' }));
  const fireLight = new THREE.PointLight('#ffa040', 0, 3.5, 1.8); add(fireLight);
  late((T) => { const g = sm(W(93) - 0.15, W(93) + 0.2, T) * (1 - sm(31.05, 31.25, T)); fires.forEach((f, i) => { if (f.visible) f.scale.set(g, g * (1 + 0.28 * Math.sin(T * 21 + i * 2.3) + 0.15 * Math.sin(T * 33 + i)), g); }); fireLight.intensity = 2.2 * g * (1 + 0.25 * Math.sin(T * 27)); if (g > 0) fireLight.position.copy(along(0.6)).add(V(0, 0.1, 0.35)); });
  const splash = noRay(new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 8, 6), SD('#c8873a', { transparent: true, opacity: 0.6, roughness: 0.1 }), 22)); splash.frustumCulled = false; splash.name = 'thrown tea'; splash.userData.flies = 'tea thrown from the mug'; add(splash);
  const pour = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: '#d59a4c', transparent: true, opacity: 0.62, roughness: 0.08, emissive: '#8a5a20', emissiveIntensity: 0.25, depthWrite: false })); noRay(pour); pour.name = 'stream of tea'; pour.userData.flies = 'tea pouring from the mug'; pour.userData.live = true; pour.frustumCulled = false; add(pour);
  late((T) => { const a0 = sm(31.28, 31.5, T), a1 = sm(31.06, 31.24, T); pour.visible = a1 - a0 > 0.03; if (!pour.visible) return; const a = mug.position.clone().add(V(-0.06, 0.07, 0.03)), b = on(boss, 0.24, 1.03, 0.24), m = a.clone().lerp(b, 0.5).add(V(0, 0.3, 0)), cv = new THREE.QuadraticBezierCurve3(a, m, b), pts = Array.from({ length: 12 }, (_, i) => cv.getPoint(lerp(a0, a1, i / 11))); pour.geometry.dispose(); pour.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.026, 8); });
  const wet = noRay(M(new THREE.CircleGeometry(0.3, 20).rotateX(-Math.PI / 2), SD('#5a3a1e', { transparent: true, opacity: 0.45, depthWrite: false }), false, true)); wet.name = 'wet patch'; wet.userData.flies = 'tea on the floor'; add(wet); late((T) => { const k = sm(31.35, 31.9, T) * (1 - sm(52, 53, T)); wet.visible = k > 0.01; wet.position.set(-6.25, 0.019, -2.62); wet.scale.set(k * 1.25, 1, k * 0.8); });
  const smoke = noRay(new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#6f6a74', transparent: true, opacity: 0.5, depthWrite: false }), 24)); smoke.frustumCulled = false; smoke.name = 'smoke'; smoke.userData.flies = 'smoke'; add(smoke);
  const mx = new THREE.Matrix4(), Q = new THREE.Quaternion();
  late((T) => {
    const u = (T - 31.08) / 0.3; splash.visible = u > 0 && u < 1.8; if (splash.visible) { const a = mug.position, b = on(boss, 0.18, 1.02, 0.22); for (let i = 0; i < 22; i++) { const k = clamp01(u * 1.4 - i * 0.022), p = a.clone().lerp(b, k); p.y += 0.25 * Math.sin(Math.PI * k) + (0.04 + 0.26 * k) * (hash(i, 1) - 0.5); p.x += (0.06 + 0.42 * k) * (hash(i, 2) - 0.5); p.z += 0.2 * k * (hash(i, 6) - 0.5); if (k >= 1) p.y = Math.max(0.03, p.y - (u - 0.67) * (1.0 + 1.4 * hash(i, 3))); const sc = k <= 0 ? 0.001 : (0.4 + 1.2 * hash(i, 5)) * (1 - 0.4 * sm(1, 1.8, u)); mx.compose(p, Q, V(sc * 0.6, sc * 1.2, sc * 0.6)); splash.setMatrixAt(i, mx); } splash.instanceMatrix.needsUpdate = true; }
    smoke.visible = T > 31.2 && T < 32.15 && boss.group.visible; if (smoke.visible) { const b = on(boss, 0.42, 1.05, 0.25); for (let i = 0; i < 24; i++) { const t = T - 31.2 - i * 0.045, sc = t > 0 && t < 1.3 ? 0.06 + 0.09 * t : 0.001; mx.compose(V(b.x + 0.08 * Math.sin(i * 2 + t * 3), b.y + 0.4 * Math.max(0, t), b.z), Q, V(sc, sc, sc)); smoke.setMatrixAt(i, mx); } smoke.instanceMatrix.needsUpdate = true; }
  });
  // the barrel lid on his head, and the fish
  let lidAt = V(0, -5, 0); const lidThing = thing(TH.lid(), (T) => { if (!within(T, 30, 47)) return null; const rim = V(BARREL[0] + 0.4, 0.99, BARREL[1] - 0.05); if (T < 33.1) return rim; if (T < W(117) - 0.02) { const u = sm(33.1, 33.55, T), p = rim.clone().lerp(on(boss, 0, 1.66, 0.02), u); p.y += 0.45 * Math.sin(Math.PI * u); return p; } return on(boss, 0, 1.66, 0.02).lerp(V(BARREL[0] - 0.85, 0.04, BARREL[1] + 0.5), sm(W(117), W(117) + 0.45, T)).add(V(0, 0.9 * Math.sin(Math.PI * sm(W(117), W(117) + 0.45, T)), 0)); }, (T) => 5 * sm(W(117), W(117) + 0.45, T) - 0.35 * (1 - sm(33.1, 33.5, T)), { flies: 'the lid of the barrel, pulled over his head and thrown off as he leaps' }); late(() => { lidAt = lidThing.position; });
  arm(boss, 'R', () => lidAt.clone().add(V(0.3, -0.01, 0.3)), (T) => within(T, 33.05, 33.65) && boss.pose === 'linkR', 0.16);
  const fsh = thing(TH.fish(), (T) => { if (!within(T, W(117) - 0.02, 47)) return null; if (T > 41.6) { const u = sm(41.6, 42.15, T), v = 1 - u; return on(boss, 0.03, 1.77, 0.1).multiplyScalar(v * v).addScaledVector(on(boss, -1.0, 2.0, 0.1), 2 * v * u).addScaledVector(V(BARREL[0] - 0.75, 0.07, BARREL[1] - 0.3), u * u); } return V(BARREL[0], 0.5, BARREL[1]).lerp(on(boss, 0.03, 1.77, 0.1), sm(W(117), W(119) + 0.1, T)); }, (T) => 0.2 * Math.sin(T * 14) * (T < W(131) ? 1 : 0.2), { flies: 'a fish from the barrel stuck on his head', popOk: 'comes up out of the barrel with him and slides off behind it' }); fsh.scale.setScalar(1.15);
  // the tulips' petals and the name card on the desk
  const card = TH.envelope('THE CLERK', 0.34); thing(card, (T) => (T < 61 ? V(DESK[0] - 0.4, 1.02, DESK[1] + 0.3) : null), () => 0, { flies: 'stands on the desk' });
  late((T) => { const k = sm(W(146) - 0.1, W(146) + 0.2, T); if (k > 0) { card.rotateX(-1.5 * k); card.position.y -= 0.1 * k; } });
  arm(boss, 'R', () => card.position.clone().add(V(0.05, 0.12 - 0.08 * sm(W(146), W(146) + 0.2, card.userData.t || 0), 0.05)), (T) => within(T, W(144), W(149)) && boss.pose === 'shrug');

  // ================================================================ the postman
  const post = C.post, ridePath = [[20.3, 8.3, -0.55], [24.1, 3.2, -0.75]];
  const postOff = walker([{ t0: 60.85, from: 1.95, to: 5.6, steps: 9, tau: 0.3 }]);
  const postIn = walker([{ t0: 47.25, from: 2.0, to: -0.55, steps: 8, tau: 0.265 }]);
  const talk1 = mouth(167, 169, 'sadTalk', 'sad'), talk2 = mouth(172, 176, 'sadTalk', 'sad');
  const rideAt = (T) => path(ridePath, T);
  const RIDE = [{ turn: -0.5, legs: 'run' }, { turn: -0.5, legs: 'runL' }];
  early((T) => {
    post.motion.lean = 0;
    if (T < 20.3) post.group.visible = false;
    else if (T < 25.6) { const [x, z] = rideAt(T), moving = T < 24.1; put(post, T, true, [x + 0.22, z - 0.12], 0.27, [[20.3, 'rope', 'happy', TL]]); post.set('rope', T > W(67) ? 'laugh' : 'happy', RIDE[moving ? Math.floor(T / 0.24) % 2 : 0]); post.motion.lean = 0.06; }
    else if (T < 47.25) post.group.visible = false;
    else if (T < 49.75) walkStep(post, postIn, T, lerp(-1.2, -1.7, sm(0.9, -0.4, postIn.at(T).x)), 'sad');
    else if (T < 54.4) put(post, T, true, [-0.55, -1.7], 0, [[49.75, 'linkR', 'sad', TF], [50.55, 'hold', 'sad', TF], [W(167), 'hold', talk1(T, 'sad'), TF], [W(170), 'hold', 'sad', TF], [W(172), 'hold', talk2(T, 'sad'), { turn: 0.15 }], [E(176), 'hold', 'sad', { turn: -0.2 }]]);
    else if (T < 60.85) put(post, T, true, [1.95, -2.1], 0, [[54.4, 'stand', 'sad', TL], [W(196), 'stand', 'neutral', TL], [W(198), 'stand', 'surprised', TL], [W(200), 'raise', 'happy', TL]]);
    else if (T < 64) { walkStep(post, postOff, T, -2.1, 'happy'); } else post.group.visible = false;
    if (within(T, 50.4, 54.4)) post.motion.lean = 0.015 * Math.sin(T * 5);
  });
  for (const [side, dz] of [['L', 0.17], ['R', -0.1]]) arm(post, side, (T) => { const [x, z] = rideAt(T); return V(x - 0.36 + (side === 'R' ? 0.05 : -0.03), 1.0, z + dz); }, (T) => within(T, 20.3, 25.6), 0.14);
  // the bicycle and its basket
  const bk = TH.bike(); noRay(bk); add(bk); bk.userData.flies = 'ridden by the postman';
  early((T) => { bk.visible = within(T, 20.3, 47); if (!bk.visible) return; const [x, z] = rideAt(T); bk.position.set(x, 0, z); bk.scale.set(-1, 1, 1); bk.wheels.forEach((q) => (q.rotation.z = -(8.3 - x) / 0.31)); bk.updateMatrixWorld(true); });
  api.basket = (T) => { const [x, z] = rideAt(T); return V(x - 0.6, 0.93, z + 0.02); };
  thing(TH.envelope(), (T) => (within(T, 20.3, W(68) - 0.3) ? api.basket(T) : null), () => 0.25, { flies: 'in the basket', popOk: 'lifted out of the basket' });
  // cap: on his head, then in his hand
  const cap = TH.capThing(); cap.scale.setScalar(0.62); const capHead = () => on(post, 0, 1.52, 0.1), capChest = () => on(post, 0.02, 0.8, 0.3), held = (T) => T >= W(163) && T < 54.4;
  thing(cap, (T) => { if (!post.group.visible) return null; if (T < W(163) || T >= 54.4) return capHead(); const u = sm(W(163) + 0.1, 50.5, T), a = capHead(), b = on(post, 0.75, 1.9, 0.25), c = on(post, 0.6, 0.9, 0.3), d = capChest(), v = 1 - u; return a.multiplyScalar(v * v * v).addScaledVector(b, 3 * v * v * u).addScaledVector(c, 3 * v * u * u).addScaledVector(d, u * u * u); }, (T) => (held(T) ? -0.2 * Math.sin(Math.PI * sm(W(163), 50.5, T)) : 0), { flies: 'on his head or in his hands' });
  late(() => { if (cap.visible && held(cap.userData.T)) cap.rotateX(0.12 * sm(W(164), 50.5, cap.userData.T)); });
  arm(post, 'R', () => cap.position.clone().add(V(0.17, 0.0, -0.02)), (T) => { cap.userData.T = T; return within(T, W(163) - 0.15, 50.55); }, 0.18);
  for (const sx of [-1, 1]) { const f = ball(post); late((T) => { f.visible = post.group.visible && within(T, 50.55, 54.4); if (f.visible) f.position.copy(on(post, 0.02 + sx * 0.19, 0.79, 0.4)); }); }
  // the mail bag, flat; it fattens as the envelopes come back
  const bag = TH.satchel(); bag.scale.setScalar(0.68); thing(bag, (T) => (!post.group.visible ? null : T > 54.4 ? on(post, -0.3, 0.62, 0.2) : T > 47 ? on(post, -0.38, 0.62, 0.14) : on(post, 0.2, 0.82, -0.03)), () => 0.08, { flies: 'on his shoulder' });
  late((T) => { const full = T > 54.4 && T < 64 ? sm(W(193), W(201), T) : 0; bag.body.scale.set(1 + 0.6 * full, 1 + 0.55 * full, T > 25 ? 0.45 + 1.9 * full : 1); bag.letters.forEach((e, i) => { e.visible = T < 25 || full > 0.3 + 0.2 * i; }); });
  const strap = M(new THREE.CylinderGeometry(0.018, 0.018, 1, 6), SD('#6a3f22'), false, false); strap.name = 'bag strap'; strap.userData.flies = 'the strap of the bag over his shoulder'; noRay(strap); add(strap);
  late((T) => { strap.visible = post.group.visible && T > 47; if (!strap.visible) return; const a = on(post, 0.11, 1.02, 0.12), b = bag.position.clone().add(V(0, 0.06, 0)), d = a.clone().sub(b); strap.position.copy(b).addScaledVector(d, 0.5); strap.scale.y = d.length(); strap.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); });
  // every envelope was one more letter: they sail from the boss's thought into the bag
  const stream = Array.from({ length: 9 }, (_, i) => { const e = TH.envelope('', 0.22); return thing(e, (T) => { const t0 = W(192) + i * 0.24, u = (T - t0) / 1.0; if (u < 0 || u > 1 || T > 61) return null; const a = V(0.0, 1.02, -1.95), b = on(post, -0.3, 0.76, 0.3); const p = a.lerp(b, u * u * (3 - 2 * u)); p.y += 0.1 * Math.sin(Math.PI * u); return p; }, (T) => Math.sin(T * 9 + i) * 0.5, { flies: 'a memory of the envelopes, blown into the bag', popOk: 'drops into the mailbag' }); }); void stream;

  early((T) => { post.behind = T < 25.6; boss.behind = within(T, 32.15, 42.6); });

  // ================================================================ the florist
  const fl = C.florist, flW = walker([{ t0: 35.7, from: 1.7, to: -0.9, steps: 7, tau: 0.24 }]), flNear = walker([{ t0: 40.35, from: -0.9, to: -2.4, steps: 3, tau: 0.095 }]), flHome = walker([{ t0: 42.0, from: -2.4, to: 7.3, steps: 17, tau: 0.22 }]);
  early((T) => {
    if (T < 35.4) fl.group.visible = false;
    else if (T < 37.7) walkStep(fl, flW, T, -1.15, 'happy');
    else if (T < 40.35) put(fl, T, true, [-0.9, -1.15], 0, [[37.7, 'stand', 'surprised', TL], [W(124), 'stunned', 'stunned', TL], [W(125), 'linkL', 'neutral', TL], [W(128), 'linkL', 'smug', TL]]);
    else if (T < 40.75) walkStep(fl, flNear, T, -1.15, 'angry');
    else if (T < 42.0) put(fl, T, true, [-2.4, -1.15], 0, [[40.75, 'linkL', 'angry', TL], [W(131), 'linkL', 'shout', { turn: -0.6, flush: 0.5 }], [W(134) + 0.35, 'hips', 'angry', TL]]);
    else if (T < 46.1) walkStep(fl, flHome, T, -1.15, 'smug');
    else put(fl, T, true, [7.3, -1.15], 0, [[46.1, 'stand', 'happy', TL]]);
  });
  const fc = thing(TH.birthdayCard(), (T) => { if (!within(T, 35.4, 40.3) || !fl.group.visible) return null; const held = on(fl, 0.1, 1.06, 0.3); return T < W(126) ? held : held.lerp(SLOT, sm(W(128), 40.3, T)).add(V(0, 0.12 * Math.sin(Math.PI * sm(W(128), 40.3, T)), 0.45 * Math.sin(Math.PI * Math.min(1, 0.5 + sm(W(128), 40.3, T) / 2)))); }, () => -0.1, { flies: 'in her hand', popOk: 'goes into the slot' });
  late((T) => { fc.scale.set(1.25, 1.25 * (1 - 0.9 * sm(40.1, 40.3, T)), 1); });
  arm(fl, 'R', () => fc.position.clone().add(V(0.09, -0.06, -0.02)), (T) => within(T, 38.0, 40.3));
  const HIT = () => on(boss, 0.12, 1.62, 0.22);
  const tl = TH.tulips(); const grip = (T) => { const rest = on(fl, -0.55, 0.72, 0.14), high = on(fl, -0.36, 1.72, 0.16), hit = HIT().add(V(0.36, -0.22, 0)); const p = rest.clone().lerp(high, sm(W(130), W(131) - 0.05, T)); return p.lerp(hit, sm(W(131) - 0.05, W(131) + 0.12, T)).lerp(rest.clone().lerp(high, 0.35), sm(W(133), W(134) + 0.3, T)); };
  thing(tl, (T) => (fl.group.visible && T > 35.4 ? grip(T) : null), (T) => { const back = -0.5 * sm(W(130), W(131) - 0.05, T), hit = 1.4 * sm(W(131) - 0.05, W(131) + 0.12, T), rec = -0.9 * sm(W(133), W(134) + 0.3, T); return -0.15 + back + hit + rec; }, { flies: 'in her hand' });
  arm(fl, 'L', () => tl.position, (T) => T > 35.4 && tl.visible, 0.12);
  const petals = noRay(new THREE.InstancedMesh(new THREE.PlaneGeometry(0.06, 0.08), BS('#ff4f6f', { side: THREE.DoubleSide }), 34)); petals.frustumCulled = false; petals.name = 'tulip petals'; petals.userData.flies = 'petals knocked off by the blow'; add(petals);
  late((T) => { const t = T - (W(131) + 0.1); petals.visible = t > 0 && t < 2.2; if (!petals.visible) return; const o = HIT(); for (let i = 0; i < 34; i++) { const a = hash(i, 7) * 6.283, r = (0.4 + hash(i, 8)) * Math.min(t, 0.6), y = o.y + (1.2 + hash(i, 9)) * t - 2.6 * t * t; Q.setFromEuler(new THREE.Euler(t * 7 + i, i, t * 5)); mx.compose(V(o.x + Math.cos(a) * r, Math.max(0.03, y), o.z + 0.1 + Math.sin(a) * r * 0.4), Q, V(1, 1, 1)); petals.setMatrixAt(i, mx); } petals.instanceMatrix.needsUpdate = true; });

  // ================================================================ dusk: the man with the collar up
  const sn = C.sneak, snW = walker([{ t0: 61.1, from: -3.9, to: -1.25, steps: 14, tau: 0.245 }], 0.24);
  early((T) => {
    sn.motion.lean = 0;
    if (T < 61.0) sn.group.visible = false;
    else if (T < 65.0) { walkStep(sn, snW, T, lerp(0.05, -1.1, sm(-2.7, -1.7, snW.at(T).x)), 'worried'); sn.motion.lean = 0.05 * sm(61.2, 61.7, T) * (1 - sm(64.9, 65.3, T)); }
    else put(sn, T, true, [-1.25, -1.1], 0, [[65.0, 'stand', 'worried', TL], [W(216), 'hold', 'smug', TF], [W(219), 'hold', 'happy', TF], [W(223), 'hold', 'smug', TF], [W(229), 'hold', 'surprised', { turn: 0.7 }], [W(232), 'hold', 'stunned', { turn: 0.8, flush: 0.5 }], [W(235), 'hold', 'happy', { turn: 0.7, flush: 0.5 }]]);
  });
  const hd = C.hide; late(() => {}); early((T) => { hd.group.visible = sn.group.visible && T < W(215) + 0.08; if (!hd.group.visible) return; hd.group.position.copy(sn.group.position); hd.redraw(sn.now.gait ? { pose: 'stand', expr: 'worried', marks: M0, turn: sn.now.turn, gait: sn.now.gait } : { pose: 'stand', expr: 'worried', marks: TL, turn: -0.5, gait: undefined }); hd.motion.lean = sn.motion.lean; sn.group.visible = false; });
  const who = (T) => (T < W(215) + 0.08 ? hd : sn), shown = () => sn.group.visible || hd.group.visible;
  const hat = thing(TH.trilby(), (T) => (shown() ? on(who(T), 0, 1.44 + 0.15 * sm(W(215) + 0.1, W(217) + 0.1, T), 0.22) : null), (T) => -0.05 - 0.09 * sm(W(215), W(217), T), { flies: 'on his head' });
  late((T) => hat.scale.setScalar(1 - 0.2 * sm(W(215) + 0.1, W(217) + 0.1, T)));
  const col = thing(TH.collar(), (T) => (shown() ? on(who(T), 0, 1.13 - 0.3 * sm(W(215) + 0.1, W(217) + 0.1, T), 0.27 - 0.13 * sm(W(215) + 0.1, W(217), T)) : null), () => 0, { flies: 'the collar of his coat' });
  late((T) => col.scale.setScalar(1 - 0.4 * sm(W(215), W(217) + 0.1, T)));
  const fn = thing(TH.fan(), (T) => (sn.group.visible && T > W(219) - 0.35 && sn.pose === 'hold' ? on(sn, 0, 0.94, 0.22) : null), () => 0, { flies: 'in both hands', popOk: 'drawn out from his coat' });
  late((T) => { const k = sm(W(219) - 0.35, W(220), T); fn.scale.setScalar(0.25 + 0.95 * k); });
  for (const sx of [-1, 1]) { const f = ball(sn); late(() => { f.visible = fn.visible; if (f.visible) f.position.copy(on(sn, sx * 0.14, 0.86, 0.3)); }); }

  // ================================================================ the passers-by: the wind has them busy
  const fi = C.fisher, la = C.lady;
  early((T) => {
    put(fi, T, true, [3.4, -2.35], 0, [[0, 'hold', 'happy', SEAT], [W(32), 'hold', 'laugh', SEAT], [W(45), 'hold', 'happy', SEAT], [W(93), 'hold', 'surprised', SEAT], [33, 'hold', 'laugh', SEAT], [48, 'hold', 'sad', SEAT], [62, 'hold', 'sleepy', SEAT]]);
    const lx = 5.1 + 0.25 * Math.sin(T * 0.9);
    put(la, T, true, [lx, -1.7], 0, [[0, 'raise', 'worried', TL], [W(46), 'raise', 'surprised', TL], [W(60), 'wave', 'happy', TL], [W(96), 'raise', 'worried', TL], [W(117), 'raise', 'surprised', TL], [W(131), 'stand', 'laugh', TL], [W(150), 'raise', 'worried', TL], [W(172), 'stand', 'sad', TL], [W(215), 'stand', 'smug', TL]]);
    fi.motion.lean = 0.02 * Math.sin(T * 3); la.motion.lean = 0.05 * Math.sin(T * 4.5);
  });
  thing(sheet(0.85, 0.45, (x, W2, H) => { x.strokeStyle = '#4f7a5a'; x.lineWidth = 7; for (let i = -8; i < 20; i++) { x.beginPath(); x.moveTo(i * 40, 0); x.lineTo(i * 40 + H, H); x.moveTo(i * 40, H); x.lineTo(i * 40 + H, 0); x.stroke(); } x.lineWidth = 16; x.strokeStyle = '#8a6a3a'; x.strokeRect(0, 0, W2, H); }, { alpha: true }), () => V(3.4, 0.55, -1.95), () => 0, { flies: 'lies across his knees' });
}

