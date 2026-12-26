// What each elephant does and feels, in film time: where it stands (map.js), how it walks (walk.js), and its acting.
import { elephant, mixTrunk, stride, TRUNK } from './elephant.js';
import { clamp01, E, lerp, LEN, sm, V, W } from './base.js';
import { E1, E2, EV, HERD } from './map.js';

const pulse = (T, t0, up, hold, down) => sm(t0, t0 + up, T) * (1 - sm(t0 + up + hold, t0 + up + hold + down, T));
/** Body and planted feet for a list of path segments; feet step over from one path to the next. null when he is away. */
export function walkAt(segs, T, keep = false) {
  let i = -1; for (let k = 0; k < segs.length; k++) if (T >= segs[k].from) i = k; if (i < 0) return null; const g = segs[i]; if (!keep && T > g.to + 0.5 && i === segs.length - 1 && g.to < LEN - 1) return null;
  const at = (q, t) => { const s = q.s(t), v = Math.abs(q.s(t + 0.03) - q.s(t - 0.03)) / 0.06; return { ...stride(q.path, s, v), v }; }, st = at(g, T); if (i > 0 && segs[i - 1].to >= g.from - 0.02) { const u = sm(0, 0.4, T - g.from); if (u < 1) { const o = at(segs[i - 1], g.from - 0.001); st.feet.forEach((f, k) => { const a = o.feet[k].clone(), d = a.distanceTo(f), y = f.y, w = sm(k * 0.2, k * 0.2 + 0.4, u); f.lerp(a, 1 - w); f.y = Math.max(y * w, Math.min(0.12, d * 0.5) * Math.sin(Math.PI * w)); }); st.p.lerp(o.p, 1 - u); } }
  return st;
}
const breathe = (T, p = 0) => 0.012 * Math.sin(T * 1.5 + p);
/** Heavy rest: ears that beat slowly, a trunk that hangs and swings a little. */
const idle = (T, p) => ({ earL: 0.12 + 0.12 * Math.sin(T * 1.9 + p), earR: 0.12 + 0.12 * Math.sin(T * 1.9 + p + 0.3), flap: T * 0.5 + p, flapK: 0.35, tail: 1.2 * Math.sin(T * 1.7 + p), headPitch: breathe(T, p), blink: ((T * 0.31 + p) % 1) > 0.965 ? 1 : 0.06 });
const finish = (e, st, pose) => { if (!st) { e.visible = false; return; } e.visible = true; e.position.set(st.p.x, 0, st.p.z); e.rotation.y = st.yaw; e.updateMatrixWorld(true); const walk = { bob: st.bob, roll: st.roll, chestYaw: st.chestYaw, feet: st.feet }; e.userData.pose({ ...walk, ...pose, headPitch: (pose.headPitch || 0) + st.headPitch, bob: st.bob + (pose.bob || 0) }); };

export function bigBull() {
  const e = elephant({ tusks: [1.42, 1.36] }), kick = V(0, 0, 0);
  return { e, step(T) {
    const st = walkAt(E2, T), p = idle(T, 0.2); let tr = TRUNK.loose, yaw = 0.25 * Math.sin(T * 1.1); if (!st) return finish(e, st, p);
    if (T < W(33)) { const near = sm(W(17), W(20) + 0.1, T) * (1 - sm(W(21), W(22), T)); p.earL = p.earR = lerp(p.earL, 0.92, near); p.flapK = lerp(0.5, 0.15, near); p.wide = near; p.blink = near > 0.5 ? 0 : p.blink; p.headPitch += -0.16 * near; tr = mixTrunk(tr, TRUNK.sniff, 0.85 * sm(W(16), W(19), T) * (1 - sm(W(22), W(23), T))); yaw = 0.6 * Math.sin(T * 1.6); }
    else if (T < W(135)) { const alert = pulse(T, W(92), 0.4, 1.2, 0.8), sn = sm(W(126), W(127) + 0.1, T), touch = sm(EV.bump, EV.bump + 0.12, T); p.earL = p.earR = lerp(p.earL, 0.7, Math.max(alert, 0.6 * sn)); tr = mixTrunk(tr, mixTrunk(TRUNK.reach, TRUNK.sniff, 0.5 + 0.5 * Math.sin(T * 2.2)), sn); yaw = lerp(yaw, 0.9 * Math.sin(T * 2.1), sn); p.headPitch += 0.05 * sn - 0.05 * touch; p.wide = touch; }
    else {                                                                                     // the bees
      const snap = sm(W(135) + 0.1, W(135) + 0.3, T), eye = pulse(T, W(148) - 0.02, 0.08, 0.22, 0.12) + pulse(T, W(150) - 0.1, 0.06, 0.12, 0.1), up = pulse(T, W(149), 0.4, W(155) - W(149) - 0.25, 0.3), pop = sm(W(154) - 0.02, W(154) + 0.1, T) * (1 - sm(W(156), W(157), T)), sh = sm(W(155), W(156), T) * (1 - sm(W(160), W(162), T)), a = (T - W(155)) * 13;
      p.earL = p.earR = lerp(p.earL, 0.95, snap); p.flapK = 0.2; p.blink = clamp01(Math.max(eye, 0.75 * sh * (0.5 + 0.5 * Math.sin(a * 2)))); p.wide = Math.max(snap * 0.6, pop); if (pop > 0.3) p.blink = 0; tr = mixTrunk(TRUNK.sniff, TRUNK.loose, snap * (1 - up)); tr = mixTrunk(tr, NOSE, up); yaw = 0.3 * Math.sin(T * 2) * (1 - up) - 0.25 * sh - 0.3 * sh * Math.sin(a + 0.8);
      p.headYaw = -0.2 * sh - 0.4 * sh * Math.sin(a) + 0.10 * Math.sin(T * 9) * snap * (1 - up) * (1 - sh); p.headRoll = -0.24 * sh * Math.sin(a - 0.5); p.headPitch += -0.12 * pop + 0.10 * sh; p.neck = -0.06 * pop; if (sh > 0) { p.flap = a / 6.283; p.flapK = lerp(0.3, 1.7, sh); p.earL = lerp(p.earL, 0.55, sh); p.earR = lerp(p.earR, 0.55, sh); }
      p.look = 0.34 * sm(W(144), W(146), T) * (1 - sm(W(149), W(150), T)); const run = sm(W(164), W(165), T); p.tailLift = 1.3 * run; p.earL = lerp(p.earL, 0.75, run); p.earR = lerp(p.earR, 0.75, run); tr = mixTrunk(tr, TRUNK.up, 0.4 * run); p.jaw = 0.22 * Math.max(pop, run);
      // the kick: a forefoot swings back, then forward through the dirt
      const k = pulse(T, W(160) - 0.2, 0.18, 0.02, 0.26); if (k > 0 && st) { const f = st.feet[1], u = (T - W(160) + 0.2) / 0.46; kick.set(0, 0.30 * Math.sin(Math.PI * clamp01(u)), 0.55 * Math.sin(2 * Math.PI * clamp01(u)) * -1); f.y += kick.y; f.z += kick.z; f.pitch = 0.7 * Math.sin(Math.PI * clamp01(u)); } }
    finish(e, st, { ...p, trunk: tr, trunkYaw: yaw }); } };
}
/** The trunk lifted to the lens, nostrils first. */
export const NOSE = [-0.373, -0.194, 0.083, 0.361, 0.541, 0.55, 0.55, 0.49, 0.261, -0.05, -0.347, -0.545, -0.55];
export function oldBull() {
  const e = elephant({ tusks: [1.05, 0.5], tint: '#f0e4dc' });
  return { e, step(T) {
    const st = walkAt(E1, T), p = idle(T, 1.7); if (!st) return finish(e, st, p); let tr = TRUNK.loose, yaw = 0.25 * Math.sin(T * 0.9 + 1); const alert = pulse(T, W(92) + 0.15, 0.4, 0.9, 0.6), push = sm(W(99), EV.lean, T) * (1 - sm(EV.fold, EV.fold + 0.4, T)), eat = sm(W(113) + 0.1, W(115), T);
    p.earL = p.earR = lerp(p.earL, 0.55, alert); p.headPitch += 0.30 * push; p.neck = 0.10 * push; p.pitch = 0.02 * push; tr = mixTrunk(tr, TRUNK.back, push); p.blink = Math.max(p.blink, 0.45 * push, 0.35 * eat); if (T > EV.lean && T < EV.fold) p.shift = 0.03 * Math.sin(T * 7);
    if (eat > 0 && T < W(160)) { const c = (T - W(115)) % 1.9, m = sm(0.12, 0.75, c) * (1 - sm(1.35, 1.85, c)); tr = mixTrunk(tr, mixTrunk(TRUNK.grab, TRUNK.mouth, T > W(115) ? m : 0), eat); yaw *= 0.3; p.jaw = 0.10 * eat * (0.5 + 0.5 * Math.sin(T * 9)) + 0.12 * m; p.headPitch += -0.04 * eat; }
    finish(e, st, { ...p, trunk: tr, trunkYaw: yaw }); } };
}
export function herd() {
  return HERD.map((h, i) => { const e = elephant({ far: true, tusks: [[0.9, 0.9], [1.2, 1.1], [0.7, 0.75], [1.0, 1.0]][i], scale: [0.93, 1.02, 0.88, 0.96][i], tint: ['#fff4ec', '#f0e8e4', '#ffeadc', '#f6eee8'][i] }); return { e, h, step(T) {
    const st = T > W(83) && T < W(222) ? walkAt(h.segs, T, true) : null, p = idle(T, i * 1.3); if (!st) return finish(e, st, p); let tr = TRUNK.loose, yaw = 0.3 * Math.sin(T * 1.2 + i); const al = pulse(T, h.turn - 1.0, 0.3, 0.9, 0.5), sh = pulse(T, h.turn - 0.45, 0.12, 0.4, 0.25), a = (T - h.turn) * 14;
    if (!h.gap) { p.earL = p.earR = lerp(p.earL, 0.85, al); p.headYaw = 0.4 * sh * Math.sin(a); p.flapK = 0.3 + sh; p.wide = al; tr = mixTrunk(tr, TRUNK.up, 0.5 * al); p.tailLift = 1.1 * sm(h.turn + 0.3, h.turn + 0.8, T); p.headPitch -= 0.1 * al; }
    else { const w = sm(W(183), W(184), T); tr = mixTrunk(tr, TRUNK.high, w); yaw = 1.5 * Math.sin(T * 7) * w; p.earL = p.earR = lerp(p.earL, 0.6, w); p.jaw = 0.2 * w; }
    finish(e, st, { ...p, trunk: tr, trunkYaw: yaw }); } }; });
}
void E;
