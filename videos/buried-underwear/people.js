// People: flat cards with jointed legs and line arms that bend from one pose to the next and really reach the things they touch (Standing Orders 15, 16).
import * as THREE from 'three';
import { Card, CARD_H, EXTRA, GEO, PX_M } from 'cutout';
import { clamp01, lerp, M, noRay, SD, sm, TAU, UP, V } from './base.js';
import { gait, legs } from './legs.js';
EXTRA.arms.free = { L: EXTRA.arms.stand.L, omit: 'both' };
{ const m = (p) => [512 - p[0], p[1]], q = EXTRA.arms.point; EXTRA.arms.pointL = { L: q.R.map(m), R: q.L.map(m), fingerL: true }; }                  // the pointing arm on the other side
export const HIPY = (CARD_H - (GEO.BODY_BOT - 14)) * PX_M, HEADY = (CARD_H - GEO.CY) * PX_M;
const loc = (p) => [(p[0] - GEO.CX) * PX_M, (CARD_H - p[1]) * PX_M], mir = (p) => [512 - p[0], p[1]];
/** Shoulder, elbow, hand of both arms of a kit pose, in card metres. */
const armOf = (pose) => { const a = EXTRA.arms[pose] || EXTRA.arms.stand, L = a.L.map(loc), R = (a.R || a.L.map(mir)).map(loc); return { L, R, hand: a.fingerL ? { L: 'point', R: 'fist' } : a.finger ? { L: 'fist', R: 'point' } : a.open === 'both' ? { L: 'open', R: 'open' } : a.open ? { L: 'fist', R: 'open' } : ['shrug', 'stunned', 'clutch', 'headhold', 'tray', 'heave'].includes(pose) ? { L: 'open', R: 'open' } : { L: 'fist', R: 'fist' }, over: !!a.over || ['sip', 'nose', 'salute', 'headhold', 'peek', 'clutch'].includes(pose) }; };
const INKM = () => (INKM.m ||= SD('#1b1a20', { roughness: 0.8 })), RAD = 0.0056;
/** One line arm with a round hand and line fingers. */
function arm() {
  const g = new THREE.Group(), n = 12, seg = new THREE.InstancedMesh(new THREE.CylinderGeometry(RAD, RAD, 1, 8), INKM(), n), hand = new THREE.Group(), styles = {}, mx = new THREE.Matrix4(), q = new THREE.Quaternion(), d = V(0, 0, 0), m = V(0, 0, 0); seg.frustumCulled = false; seg.castShadow = true; g.add(seg, hand);
  const mk = (name, r, fingers) => { const h = new THREE.Group(); h.add(M(new THREE.SphereGeometry(r, 16, 12), INKM())); for (const [a, L, z] of fingers) { const f = M(new THREE.CylinderGeometry(0.0038, 0.0046, L, 7).translate(0, L / 2, 0), INKM()); f.rotation.set(z || 0, 0, a); h.add(f); } styles[name] = h; hand.add(h); }; mk('open', 0.019, [[-0.62, 0.05], [-0.2, 0.06], [0.2, 0.06], [0.62, 0.05]]); mk('fist', 0.027, []); mk('point', 0.021, [[0, 0.075]]);
  g.userData.set = (S, C, H, style) => { let p = S.clone(); for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u, e = V(0, 0, 0).addScaledVector(S, v * v).addScaledVector(C, 2 * u * v).addScaledVector(H, u * u); d.copy(e).sub(p); const l = Math.max(1e-5, d.length()); m.copy(p).addScaledVector(d, 0.5); mx.compose(m, q.setFromUnitVectors(UP, d.clone().divideScalar(l)), V(1, l * 1.06, 1)); seg.setMatrixAt(i - 1, mx); p = e; } seg.instanceMatrix.needsUpdate = true; hand.position.copy(H); d.copy(H).sub(C).normalize(); hand.quaternion.setFromUnitVectors(UP, d); for (const k of Object.keys(styles)) styles[k].visible = k === style; };
  return g;
}
/**
 * A person. cfg = the card's look; act = { at: [[T, x, z, 'go'?]], keys: [[T, pose, face, marks]], kneel: T -> 0..1, hide: [[a, b]], lean: T -> rad, y: T -> m, reach: [{ from, to, side, at: T -> [x,y,z] | null, hand }], mouth: (T) -> face | null }.
 */
export function person(w, name, cfg, act, { size = 1, shoe = '#5a3a24' } = {}) {
  const c = new Card(cfg, { pose: 'free', expr: act.keys[0][2], marks: { ...(act.keys[0][3] || {}), noLegs: true }, name }); w.cards.push(c); w.scene.add(c.group); c.motion.rock = c.motion.bob = 0; c.group.scale.setScalar(size); for (const q of c.group.children) q.frustumCulled = false; c.mesh.frustumCulled = false;
  if (size !== 1) { c.headCenter = (v = new THREE.Vector3()) => v.copy(c.group.position).add(V(0, (HEADY + c.pivot.position.y) * size, 0)); c.headRadius = () => GEO.R * PX_M * size; }
  const A = { L: arm(), R: arm() }, lg = legs({ shoe }); w.scene.add(noRay(A.L), noRay(A.R), lg); const st = { vis: true, g: null, kneel: 0, key: act.keys[0], prev: act.keys[0], T: 0 }; c.st = st; c.arms = A;
  const TW = 0.24, shut = {};
  w.early.push((T) => {
    let i = 0; while (i + 1 < act.keys.length && act.keys[i + 1][0] <= T) i++; const k = act.keys[i], pr = act.keys[Math.max(0, i - 1)]; let [, , expr, marks] = k, j = 0, g = null; while (j + 1 < act.at.length && act.at[j + 1][0] <= T) j++; const p = act.at[j], nx = act.at[j + 1]; let x = p[1], z = p[2], y = 0; if (nx && nx[3]) { g = gait(T, p[0], nx[0], [p[1], p[2]], [nx[1], nx[2]]); if (g) { x = g.x; z = g.z; y = g.bob; } }
    const vis = !(act.hide || []).some(([a, b]) => T >= a && T < b), kn = act.kneel ? act.kneel(T) : 0; if (act.mouth) expr = act.mouth(T) || expr; if (expr === 'cry' && Math.floor(T * 4) % 2) expr = 'cry2'; y += act.y ? act.y(T) : 0; const mk = { ...(marks || {}), noLegs: true }, key = expr + JSON.stringify(mk); c.set('free', expr, shut[key] || (shut[key] = mk));
    st.vis = vis; st.g = g; st.kneel = kn; st.key = k; st.prev = pr; c.group.visible = vis; c.group.position.set(x, y - 0.5 * kn * size, z); c.motion.lean = (act.lean ? act.lean(T) : 0) + (g ? -0.04 * Math.sign(g.dir[0] || 1) : 0) + (expr === 'laugh' ? 0.018 * Math.sin(T * 9) : 0); st.foot = [x, z]; if (c.contact) { c.contact.visible = vis; c.contact.position.y = (0.5 * kn * size - (act.y ? act.y(T) : 0)) / size + 0.004; } A.L.visible = A.R.visible = lg.visible = vis;
  });
  w.after.push((T) => {
    if (!st.vis) return; c.group.updateMatrixWorld(true); const sc = size, hips = [-1, 1].map((s) => c.pivot.localToWorld(V(s * 0.07, HIPY, -0.014))), ry = c.group.rotation.y, side = V(Math.cos(ry), 0, -Math.sin(ry)), fw = V(Math.sin(ry), 0, Math.cos(ry)), k = st.kneel; let feet = [-1, 1].map((s) => V(st.foot[0], 0.012 + (act.y ? act.y(T) : 0), st.foot[1]).addScaledVector(side, s * lerp(0.078, 0.2, k) * sc).addScaledVector(fw, -0.02 - 0.05 * k));
    if (st.g) { const f = st.g, gf = f.feet.map((v) => v.clone().setY(0.012 + v.y)); if (-f.dir[1] * Math.cos(ry) - f.dir[0] * Math.sin(ry) < 0) gf.reverse(); feet = feet.map((v, i) => v.lerp(gf[i], f.blend)); lg.userData.update(hips, feet, V(f.dir[0], 0, f.dir[1]), sc); } else lg.userData.update(hips, feet, fw.clone().addScaledVector(side, 0.0), sc);
    const a = armOf(st.prev[1]), b = armOf(st.key[1]), u = clamp01((T - st.key[0]) / TW), e = u * u * (3 - 2 * u), ov = u < 0.5 ? a.over : b.over;
    for (const sd of ['L', 'R']) { const zz = 0.034 + (ov ? 0.02 : 0), P = [0, 1, 2].map((q) => { const m = a[sd][q], n = b[sd][q]; return c.pivot.localToWorld(V(lerp(m[0], n[0], e), lerp(m[1], n[1], e), zz + 0.05 * Math.sin(Math.PI * u) * (q ? 1 : 0))); }); let style = u < 0.5 ? a.hand[sd] : b.hand[sd], [S, E, H] = P, C = E.clone().multiplyScalar(2).sub(S.clone().add(H).multiplyScalar(0.5));
      for (const r of act.reach || []) { if (r.side !== sd || T < r.from || T >= r.to) continue; const t = r.at(T); if (!t) continue; const v = sm(r.from, r.from + (r.in ?? 0.2), T) * (1 - sm(r.to - (r.out ?? 0.2), r.to, T)), Q = V(...t), dl = Q.clone().sub(S), dist = dl.length(), slack = Math.sqrt(Math.max(0, (0.5 * sc) ** 2 - dist * dist)) * 0.62, out = side.clone().multiplyScalar(sd === 'L' ? -1 : 1).multiplyScalar(0.8).add(V(0, -0.45, 0)).addScaledVector(fw, 0.25).normalize(), E2 = S.clone().addScaledVector(dl, 0.5).addScaledVector(out, slack + 0.03), C2 = E2.multiplyScalar(2).sub(S.clone().add(Q).multiplyScalar(0.5)); H = H.clone().lerp(Q, v); C = C.clone().lerp(C2, v); if (v > 0.45) style = r.hand || 'fist'; }
      A[sd].userData.set(S, C, H, style); A[sd].userData.H = H; } });
  return c;
}
/** World place of a hand now (after the arms are drawn). */
export const handOf = (c, sd) => c.arms[sd].userData.H || V(0, 0, 0);
void TAU;
