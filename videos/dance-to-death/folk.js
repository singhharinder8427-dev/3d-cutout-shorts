// One person of Strasbourg: a card for head and body, 3D ink arms whose hands go where the motion needs them, jointed legs, shoes that stand on the stones, cloth that swings (Standing Orders 5, 15, 16, 20, 26).
import * as THREE from 'three';
import { Card, CARD_H, cardTextures, GEO, PX_M } from 'cutout';
import { M, noRay, V } from './base.js';
import { CAST, cardLight } from './cast.js';
import { hand, pose } from './limbs.js';
import { gown, hose, shoes } from './shoes.js';
import { clamp01, lerp, SIZE, sm } from './time.js';
import { CAM } from './route.js';
export const HIPY = (CARD_H - GEO.BODY_BOT) * PX_M, HEADY = (CARD_H - GEO.CY) * PX_M, HEADR = GEO.R * PX_M;
/** Every painted face is three large pictures the kit keeps for good: only the newest 40 stay, an older one is emptied and painted again (under a new key) when it comes back. */
let CLOCK = 0; const FACES = new Map();
function painted(c, cfg, expr, marks) {
  const id = `${cfg.id}|${expr}|${JSON.stringify(marks)}`; let e = FACES.get(id); if (!e) FACES.set(id, (e = { n: 0, tex: null, used: 0 })); e.used = ++CLOCK;
  const m = { ...marks, turn: (marks.turn ?? 0.3) + e.n * 1e-7 }; e.tex = cardTextures(cfg, 'none', expr, m); c.set('none', expr, m);
  const live = [...FACES.values()].filter((q) => q.tex).sort((p, q) => q.used - p.used); for (const q of live.slice(40)) { for (const k in q.tex) if (q.tex[k]) { q.tex[k].dispose(); if (q.tex[k].image?.getContext) q.tex[k].image.width = q.tex[k].image.height = 1; } q.tex = null; q.n++; } return e;
}
/** Walks along timed points [[t, x, z], ...]: planted feet, one lifted at a time. */
export function walker(P, { step = 0.44 } = {}) {
  const L = []; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = Math.hypot(b[1] - a[1], b[2] - a[2]); if (d < 0.02) continue; const n = Math.max(2, Math.round(d / step)); L.push({ t0: a[0], t1: b[0], a, b, d, n, tau: (b[0] - a[0]) / (n + 1), L: d / n, dir: [(b[1] - a[1]) / d, (b[2] - a[2]) / d] }); }
  const at = (T) => { let p = [P[0][1], P[0][2]], dir = L[0]?.dir || [0, 1], moving = false, m0 = null, s0 = 0, k0 = 0; for (const m of L) { if (T < m.t0) break; dir = m.dir; if (T >= m.t1) { p = [m.b[1], m.b[2]]; continue; } moving = true; m0 = m; k0 = Math.min(m.n, Math.floor((T - m.t0) / m.tau)); s0 = clamp01((T - m.t0 - k0 * m.tau) / m.tau); }
    const o = (f) => (f ? -1 : 1) * 0.075; if (!moving) return { x: p[0], z: p[1], feet: [0, 1].map((f) => [p[0] - dir[1] * o(f), 0, p[1] + dir[0] * o(f)]), dir, bob: 0, moving, k: 0, s: 0 };
    const m = m0, after = (j) => { const u = [0, 0]; for (let i = 0; i < j; i++) { if (i < m.n) u[i % 2] = m.L * (i + 1); else u[m.n % 2] = m.d; } return u; }, A = after(k0), B = after(k0 + 1), pt = [0, 0], ft = [0, 1].map((f) => { const mv = A[f] !== B[f], u = mv ? lerp(A[f], B[f], sm(0.04, 0.96, s0)) : A[f]; if (mv) pt[f] = s0 < 0.45 ? 0.55 * Math.sin(Math.PI * s0 / 0.45) : -0.3 * Math.sin(Math.PI * (s0 - 0.45) / 0.55); return [m.a[1] + m.dir[0] * u - m.dir[1] * o(f), mv ? 0.075 * Math.sin(Math.PI * s0) : 0, m.a[2] + m.dir[1] * u + m.dir[0] * o(f)]; }), mid = lerp((A[0] + A[1]) / 2, (B[0] + B[1]) / 2, s0);
    return { x: m.a[1] + m.dir[0] * mid, z: m.a[2] + m.dir[1] * mid, feet: ft, pitch: pt, dir: m.dir, bob: 0.018 * (Math.sin(Math.PI * s0) - 0.5), moving, k: k0, s: s0 }; };
  at.falls = L.flatMap((m) => Array.from({ length: m.n + 1 }, (_, k) => +(m.t0 + m.tau * (k + 1)).toFixed(3))); return at;
}
/** keys: [time it arrives, seconds the move takes, spec, how closed, finger direction?]. spec: [x, y, z] on the card (metres, unscaled) or { w: [x, y, z] } / { f: (T, ctx) => Vector3 } in the world. */
export const reach = (keys) => (T, ctx) => { let i = 0; while (i + 1 < keys.length && T >= keys[i + 1][0] - keys[i + 1][1]) i++; const res = (k) => { const s = k[2]; return Array.isArray(s) ? ctx.local(...s) : s.w ? V(...s.w) : s.f(T, ctx); }; const b = keys[i], q = res(b); if (!i) return { p: q, curl: b[3] ?? 0.4, fing: b[4] }; const u = sm(b[0] - b[1], b[0], T), a = keys[i - 1]; if (u >= 1) return { p: q, curl: b[3] ?? 0.4, fing: b[4] }; const p0 = res(a), arc = Math.min(0.09, p0.distanceTo(q) * 0.16) * Math.sin(Math.PI * u); return { p: p0.lerp(q, u).add(V(0, arc, 0)), curl: lerp(a[3] ?? 0.4, b[3] ?? 0.4, u), fing: a[4] && b[4] ? a[4].map((v, j) => lerp(v, b[4][j], u)) : u > 0.5 ? b[4] : a[4] }; };
export const pick = (list, T) => { let k = list[0]; for (const q of list) if (q[0] <= T) k = q; else break; return k; };

export class Person {
  constructor(w, name) {
    this.w = w; this.name = name; const g = (this.cfg = CAST[name]), s = (this.s = SIZE[name]); const c = (this.card = w.addCard(new Card(g, { pose: 'none', expr: 'neutral', marks: { noLegs: true }, name, contact: false }))); c.motion.rock = c.motion.bob = 0; c.group.scale.setScalar(s); cardLight(c); c.behind = true; c.group.name = name;
    c.headCenter = (v = V(0, 0, 0)) => { c.pivot.updateWorldMatrix(true, false); return c.pivot.localToWorld(v.set(0, HEADY, 0)); }; c.headRadius = () => HEADR * s; c.bodyPoint = (v) => c.headCenter(v).lerp(c.group.position, 0.4);
    this.hands = [hand({ left: true, r: 1.7 * s }), hand({ r: 1.7 * s })]; this.hands.forEach((h, i) => { h.name = `${name} hand ${i ? 'R' : 'L'}`; h.userData.h.userData.isHand = true; h.traverse((o) => { o.frustumCulled = false; }); w.scene.add(h); });
    const st = g.hose || g.low.hose?.[0] || '#4a4048'; this.shoes = shoes({ color: g.shoe, stocking: st, size: s / 0.72, sandal: name === 'monk' }); this.shoes.name = `${name} shoes`; w.scene.add(noRay(this.shoes));
    this.legs = hose({ colors: g.low.hose || [st, st], k: s / 0.78 }); this.legs.name = `${name} legs`; w.scene.add(noRay(this.legs));
    this.cloth = g.low.gown ? gown({ color: g.low.gown, apron: g.low.apron, hem: g.low.hem, hands: g.low.hands, r: 0.082 * s / 0.78, wide: 1 + (g.wide || 0) / 110 }) : null; if (this.cloth) { this.cloth.name = `${name} cloth`; w.scene.add(noRay(this.cloth)); }
    this.sh = noRay(new THREE.Mesh(new THREE.CircleGeometry(0.25 * s, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0c0610', transparent: true, opacity: 0.34, depthWrite: false }))); this.sh.name = 'foot shade'; this.sh.userData.popOk = this.sh.userData.flies = 'a soft shadow'; w.scene.add(this.sh);
    this.all = [c.group, ...this.hands, this.shoes, this.legs, this.sh, ...(this.cloth ? [this.cloth] : [])]; for (const o of this.all.slice(1)) o.userData.flies = 'a limb of their own';
  }
  /** st: { show, extra, expr, marks, x, z, y, floor, lean, flip, back, seat, fwd [x, z], feet: [[x, y, z], ..], yaw: [l, r], pitch: [l, r], how: [l, r], shoeCol, hem, flare, spin, hands, light } */
  update(T, t, st) {
    const c = this.card, cam = this.w.camera, s = this.s, g = this.cfg; for (const o of this.all) o.visible = !!st.show; c.extra = !!st.extra; if (!st.show) return;
    c.lightNow = st.light; c.motion.lean = st.lean || 0; const marks = { noLegs: true, ...(st.marks || {}), ...(st.back ? { hair: 'back' } : {}) }, ex = st.back ? 'back' : st.expr; painted(c, g, ex, marks);
    const fl = st.floor || 0; c.pivot.scale.x = st.flip ?? 1; c.group.position.set(st.x, fl + (st.y || 0), st.z); c.update(t); c.face(cam); c.group.updateMatrixWorld(true);
    const ctx = (this.ctx = { p: this, T, local: (x, y, z = 0.03) => c.pivot.localToWorld(V(x, y, z)), right: V(Math.cos(c.group.rotation.y), 0, -Math.sin(c.group.rotation.y)), toCam: V(Math.sin(c.group.rotation.y), 0, Math.cos(c.group.rotation.y)) });
    const fw = st.fwd ? V(st.fwd[0], 0, st.fwd[1]).normalize() : ctx.toCam.clone(), side = V(fw.z, 0, -fw.x), seat = st.seat ?? 0, k = s / 0.72, hw = 0.05 * k, hipY = fl + lerp(HIPY * s + (st.y || 0) + 0.012, (st.seatY || 0.24) + 0.05, seat), turned = st.pose && (st.feet[1][0] - st.feet[0][0]) * side.x + (st.feet[1][2] - st.feet[0][2]) * side.z < 0, ft = (turned ? [st.feet[1], st.feet[0]] : st.feet).map((f) => V(f[0], f[1] + fl, f[2])), hips = [-1, 1].map((q) => V(st.x, hipY, st.z).addScaledVector(side, q * hw).addScaledVector(ctx.toCam, -0.012 * (1 - seat))), yaw = [0, 1].map((i) => st.yaw?.[i] ?? Math.atan2(fw.x, fw.z) + (i ? 1 : -1) * 0.22), pit = st.pitch ? (turned ? [st.pitch[1], st.pitch[0]] : st.pitch) : [0, 0];      // pose: someone standing still. Seen from behind their left is on the right: each foot goes under its own hip, never crossed
    // ankle: over the heel, moved by the pitch of the shoe
    const ank = ft.map((f, i) => { const y = yaw[i], p = pit[i], pz = (p < 0 ? -0.085 : 0.09) * k, ox = -0.038 * k, oy = 0.074 * k, cz = Math.cos(p), sz = Math.sin(p), rz = ox - pz; const lz = pz + rz * cz + oy * sz, ly = oy * cz - rz * sz; return f.clone().add(V(Math.sin(y) * lz, ly, Math.cos(y) * lz)); });
    const half = (HIPY * s * 1.06) / 2, knees = [0, 1].map((i) => { const a = hips[i], d = ank[i].clone().sub(a), l = Math.min(d.length(), half * 1.995), u = d.normalize(), out = Math.sqrt(Math.max(0, half * half - (l / 2) ** 2)), kd = fw.clone().multiplyScalar(1).addScaledVector(side, (i ? 1 : -1) * 0.35); kd.addScaledVector(u, -kd.dot(u)); if (kd.lengthSq() < 1e-6) kd.copy(fw); kd.normalize(); return a.clone().addScaledVector(u, l / 2).addScaledVector(kd, out); });
    this.legs.userData.update(hips, knees, ank); this.kneeAt = knees;
    if (this.cloth) { const hem = (st.hem ?? (g.low.shin ? 0.3 : g.f ? 0.13 : 0.055)) * k, bot = ank.map((a, i) => V(a.x, Math.max(fl, Math.min(a.y - 0.07 * k, fl + 0.12)) + hem, a.z)); this.cloth.userData.floor = fl; this.cloth.userData.update({ hips, knees, ankles: bot, fwd: fw, flare: st.flare || 0, spin: st.spin || 0, seat, back: !!st.back }); }
    ft.forEach((f, i) => this.shoes.userData.set(i, f, yaw[i], pit[i], st.how?.[i] || 'shoe', st.shoeCol || g.shoe)); this.sh.position.set((ft[0].x + ft[1].x) / 2, fl + 0.012, (ft[0].z + ft[1].z) / 2);
    for (let i = 0; i < 2; i++) { const sd = i ? 1 : -1, r = st.hands[i](T, ctx), fx = st.flip ?? 1, sh = c.pivot.localToWorld(V(sd * (0.15 + (g.wide || 0) * 0.0016), 0.955, 0.02)), d = r.p.clone().sub(sh), len = d.length(), most = 0.56 * s; if (len > most) r.p.copy(sh).addScaledVector(d, most / len); const dir = d.normalize(), fg = r.fing ? V(...r.fing).normalize() : dir.clone().add(V(0, r.p.y > sh.y - 0.15 * s ? 0.55 : -0.15, 0)).normalize(), slack = Math.max(0, 0.5 * s - len); pose(this.hands[i], r.p, fg, ctx.toCam.clone().multiplyScalar(-1), sh, ctx.right.clone().multiplyScalar(sd * Math.sign(fx || 1) * (0.05 + slack * 0.5)).add(V(0, -0.05 - Math.min(0.06, slack * 0.45), 0)).addScaledVector(ctx.toCam, 0.03)); this.hands[i].userData.curl(r.curl, r.curl); }
  }
}
/** Which side of a face the picture's light falls on, from the light's real direction and the lens. */
export function sideOf(T, dir) { const c = CAM(T); return Math.max(-0.9, Math.min(0.9, (dir.x * c.r[0] + dir.z * c.r[2]) * 1.2)); }
void M;
