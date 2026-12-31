// The people: a card for head and body, 3D ink arms whose hands go exactly where a motion needs them, jointed legs in cloth, sculpted feet (Standing Orders 5, 15, 16, 26).
import * as THREE from 'three';
import { cardTextures, Card, CARD_H, GEO, PX_M, blendKeepAlpha, softSprite } from 'cutout';
import { M, noRay, SD, V } from './base.js';
import { CAST, cardLight } from './cast.js';
import { feet, lower } from './feet.js';
import { hand, legs, pose } from './limbs.js';
import { BENCH, clamp01, lerp, sm } from './time.js';
import { CAM } from './route.js';
export const HIPY = (CARD_H - GEO.BODY_BOT) * PX_M, HEADY = (CARD_H - GEO.CY) * PX_M, HEADR = GEO.R * PX_M;
export const seatY = (s) => BENCH - HIPY * s;
/** Walks along timed points [[t, x, z], ...]: planted feet, one lifted at a time. */
export function walker(P, { step = 0.42, tau = 0.3 } = {}) {
  const L = []; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = Math.hypot(b[1] - a[1], b[2] - a[2]); if (d < 0.02) continue; const n = Math.max(2, Math.round(d / step)); L.push({ t0: a[0], t1: b[0], a, b, d, n, tau: (b[0] - a[0]) / (n + 1), L: d / n, dir: [(b[1] - a[1]) / d, (b[2] - a[2]) / d] }); } void tau;
  const at = (T) => { let p = [P[0][1], P[0][2]], dir = null; for (const m of L) { if (T < m.t0) break; dir = m.dir; if (T >= m.t1) { p = [m.b[1], m.b[2]]; continue; } const k = Math.min(m.n, Math.floor((T - m.t0) / m.tau)), s = clamp01((T - m.t0 - k * m.tau) / m.tau), after = (j) => { const u = [0, 0]; for (let i = 0; i < j; i++) { if (i < m.n) u[i % 2] = m.L * (i + 1); else u[m.n % 2] = m.d; } return u; }, A = after(k), B = after(k + 1); const ft = [0, 1].map((f) => { const mv = A[f] !== B[f], u = mv ? lerp(A[f], B[f], sm(0.04, 0.96, s)) : A[f], o = (f ? -1 : 1) * 0.075; return [m.a[1] + m.dir[0] * u - m.dir[1] * o, mv ? 0.07 * Math.sin(Math.PI * s) : 0, m.a[2] + m.dir[1] * u + m.dir[0] * o]; }), mid = lerp((A[0] + A[1]) / 2, (B[0] + B[1]) / 2, s); return { x: m.a[1] + m.dir[0] * mid, z: m.a[2] + m.dir[1] * mid, feet: ft, dir: m.dir, bob: 0.018 * (Math.sin(Math.PI * s) - 0.5) }; } return { x: p[0], z: p[1], feet: null, dir, bob: 0 }; };
  at.falls = L.flatMap((m) => Array.from({ length: m.n + 1 }, (_, k) => +(m.t0 + m.tau * (k + 1)).toFixed(3))); return at;
}
/** keys: [time it arrives, seconds the move takes, spec, how closed, finger direction?]. spec: [x, y, z] on the card (metres, unscaled) or { w: [x, y, z] } / { f: (T, ctx) => Vector3 } in the world. */
export const reach = (keys) => (T, ctx) => { let i = 0; while (i + 1 < keys.length && T >= keys[i + 1][0] - keys[i + 1][1]) i++; const res = (k) => { const s = k[2]; return Array.isArray(s) ? ctx.local(s[0] * ctx.sd, s[1], ctx.back ? -Math.abs(s[2]) : s[2]) : s.w ? V(...s.w) : s.f(T, ctx); }; const b = keys[i], q = res(b); if (!i) return { p: q, curl: b[3] ?? 0.5, fing: b[4] }; const u = sm(b[0] - b[1], b[0], T), a = keys[i - 1]; if (u >= 1) return { p: q, curl: b[3] ?? 0.5, fing: b[4] }; const p0 = res(a), arc = Math.min(0.09, p0.distanceTo(q) * 0.16) * Math.sin(Math.PI * u); return { p: p0.lerp(q, u).add(V(0, arc, 0)), curl: lerp(a[3] ?? 0.5, b[3] ?? 0.5, u), fing: a[4] && b[4] ? a[4].map((v, j) => lerp(v, b[4][j], u)) : u > 0.5 ? b[4] : a[4] }; };
export const pick = (list, T) => { let k = list[0]; for (const q of list) if (q[0] <= T) k = q; else break; return k; };

/** Every face is three large pictures the kit keeps for good: only the newest 40 stay, an older one is emptied and painted again (under a new key) when it comes back. */
const SHADE = blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color: '#0c0608', transparent: true, opacity: 0.62 }));
let CLOCK = 0; const FACES = new Map();
function painted(c, cfg, expr, marks) {
  const id = `${cfg.id}|${expr}|${JSON.stringify(marks)}`; let e = FACES.get(id); if (!e) FACES.set(id, (e = { n: 0, tex: null, used: 0 })); e.used = ++CLOCK;
  const m = { ...marks, turn: (marks.turn ?? cfg.turn ?? 0.4) + e.n * 1e-7 }; e.tex = cardTextures(cfg, 'none', expr, m); c.set('none', expr, m);
  const live = [...FACES.values()].filter((q) => q.tex).sort((p, q) => q.used - p.used); for (const q of live.slice(40)) { for (const k in q.tex) if (q.tex[k]) { q.tex[k].dispose(); if (q.tex[k].image?.getContext) q.tex[k].image.width = q.tex[k].image.height = 1; } q.tex = null; q.n++; }
  return e;
}
export class Person {
  /** cloth: options of lower(); foot: options of feet(); bangles: colours */
  constructor(w, name, scale, { cloth = null, foot = {}, bangles = null, handC = null, long = 1, noLegs = false, short = 0 } = {}) {
    this.w = w; this.name = name; this.noLegs = noLegs; this.short = short; this.s = scale; const c = this.card = w.addCard(new Card(CAST[name], { pose: 'none', expr: 'neutral', marks: { noLegs: true }, name, contact: false })); c.motion.rock = c.motion.bob = 0; c.group.scale.setScalar(scale); cardLight(c); c.behind = true; c.group.name = name;
    c.headCenter = (v = V(0, 0, 0)) => { c.pivot.updateWorldMatrix(true, false); return c.pivot.localToWorld(v.set(0, HEADY, 0)); }; c.headRadius = () => HEADR * scale; c.bodyPoint = (v) => c.headCenter(v).lerp(c.group.position, 0.4);
    this.hands = [hand({ left: true, r: 1.75 * scale, color: handC, long }), hand({ r: 1.75 * scale, color: handC, long })]; this.hands.forEach((h, i) => { h.name = `${name} hand ${i ? 'R' : 'L'}`; h.traverse((o) => { o.frustumCulled = false; }); w.scene.add(h); });
    if (bangles) for (const h of this.hands) h.userData.h.add(...bangles.map((col, i) => noRay(M(new THREE.TorusGeometry(0.021 * scale / 0.7, 0.0042, 7, 20).rotateX(Math.PI / 2).translate(0, -0.03 - i * 0.0105, 0), SD(col, { roughness: 0.4 })))));
    this.feet = feet({ skin: CAST[name].skin, size: scale / 0.7, ...foot }); this.feet.name = `${name} feet`; w.scene.add(noRay(this.feet)); this.cloth = cloth && lower(cloth); this.skirt = cloth?.kind === 'skirt'; if (this.cloth) { this.cloth.name = `${name} cloth`; w.scene.add(noRay(this.cloth)); }
    this.sh = noRay(new THREE.Mesh(new THREE.CircleGeometry(0.3 * scale / 0.7, 28).rotateX(-Math.PI / 2), SHADE)); this.sh.name = 'foot shade'; this.sh.renderOrder = 1; this.sh.userData.popOk = this.sh.userData.flies = 'a soft shadow'; w.scene.add(this.sh);
    this.legs = legs({ r: 0.0215 * scale / 0.7, len: HIPY * scale * 1.05, color: CAST[name].skin }); w.scene.add(this.legs); this.legs.traverse((o) => { if (o.geometry?.type === 'SphereGeometry' && o.geometry.parameters?.radius === 1) o.visible = false; });
    for (const o of [...this.hands, this.feet, this.legs, ...(this.cloth ? [this.cloth] : [])]) o.userData.flies = 'a limb of their own'; for (const h of this.hands) h.userData.h.userData.isHand = true; this.legs.name = `${name} legs`; this.all = [this.sh, c.group, ...this.hands, this.feet, this.legs, ...(this.cloth ? [this.cloth] : [])];
  }
  /** st: { show, extra, look, expr, marks, x, z, y, lean, seat (0..1), fwd [x, z], feet: [[x, y, z], [x, y, z]], yaw: [l, r], wet, hands, light, cloth, skirt } */
  update(T, t, st) {
    const c = this.card, cam = this.w.camera, s = this.s; for (const o of this.all) o.visible = !!st.show; c.extra = !!st.extra; if (!st.show) return;
    if (this.noLegs) this.feet.visible = this.legs.visible = false; const cfg = CAST[st.look || this.name]; if (c.cfg !== cfg) { c.cfg = cfg; c.pose = null; } c.lightNow = st.light; c.motion.lean = st.lean || 0; const marks = { noLegs: true, ...(st.marks || {}) }, mk = JSON.stringify(marks); if (mk !== this.mk || c.expr !== st.expr || c.pose === null || !this.pic?.tex) { this.mk = mk; this.pic = painted(c, cfg, st.expr, marks); } this.pic.used = ++CLOCK;
    c.pivot.scale.x = st.flip ?? 1; c.group.position.set(st.x, st.y || 0, st.z); this.sh.position.set(st.x, 0.011, st.z); c.update(t); c.face(cam); c.group.updateMatrixWorld(true);
    const ctx = this.ctx = { p: this, T, local: (x, y, z = 0.03) => c.pivot.localToWorld(V(x, y, z)), right: V(Math.cos(c.group.rotation.y), 0, -Math.sin(c.group.rotation.y)), toCam: V(Math.sin(c.group.rotation.y), 0, Math.cos(c.group.rotation.y)) };
    // legs: hips under the body, feet where they stand
    const fw = V(st.fwd[0], 0, st.fwd[1]).normalize(), side = V(fw.z, 0, -fw.x), seat = st.seat ?? 0, BN = st.bench ?? BENCH, hipY = lerp(HIPY * s + (st.y || 0) - (this.cloth && !this.skirt ? 0.03 : 0), BN + 0.119, seat), hw = 0.075 * s / 0.7, hips = [-1, 1].map((k) => V(st.x, hipY, st.z).addScaledVector(side, k * hw).addScaledVector(fw, -0.08 * seat).addScaledVector(ctx.toCam, -0.12 * seat - (this.cloth && !this.skirt ? 0.1 * (1 - seat) : 0))), ft = st.feet.map((f) => V(...f)), hem = 0.105 * s / 0.7;
    const knees = [0, 1].map((i) => { const a = ft[i].clone().add(V(0, hem, 0)), m = hips[i].clone().lerp(a, 0.5); return seat > 0.02 ? m.clone().addScaledVector(fw, 0.02).lerp(hips[i].clone().lerp(V(a.x, 0, a.z), 0.62).setY(BN + 0.124 + (BN < 0.2 ? 0.17 : 0)), seat) : m.addScaledVector(fw, 0.05 + 0.5 * Math.max(0, HIPY * s - hips[i].distanceTo(ft[i]))); });
    if (st.kneel) { const g0 = V(st.x, 0, st.z).addScaledVector(fw, -0.1); for (let i = 0; i < 2; i++) { hips[i].copy(g0).addScaledVector(side, (i ? 1 : -1) * 0.09).setY(HIPY * s + (st.y || 0) - 0.02); knees[i].copy(g0).addScaledVector(side, (i ? 1 : -1) * 0.12).addScaledVector(fw, 0.32).setY(0.13); ft[i].copy(g0).addScaledVector(side, (i ? 1 : -1) * 0.1).addScaledVector(fw, 0.02).setY(0); } }
    const useCloth = this.cloth && st.cloth !== false; if (this.cloth) this.cloth.visible = !!useCloth; if (useCloth) this.cloth.userData.update({ hips, knees, ankles: ft.map((f, i) => f.clone().add(V(0, hem, 0)).addScaledVector(fw, -0.045).lerp(knees[i], this.short)), fwd: fw, wet: st.wet || 0, wetH: st.wetH ?? 0.42 });
    // arms last: they lie on the thighs and never go through them
    const caps = useCloth ? [[hips[0], knees[0]], [hips[1], knees[1]], [knees[0], ft[0]], [knees[1], ft[1]], ...(this.skirt ? [[hips[0].clone().lerp(hips[1], 0.5), knees[0].clone().lerp(knees[1], 0.5)]] : [])].map(([a, b]) => [a, b.clone().sub(a), a.distanceToSquared(b)]) : [], R = this.skirt ? 0.118 : 0.1, clear = (p) => { for (let n = 0; n < 3; n++) for (const [a, d, l2] of caps) { const u = clamp01(p.clone().sub(a).dot(d) / l2), c0 = a.clone().addScaledVector(d, u), v = p.clone().sub(c0), l = v.length(); if (l < R + 0.012) { v.y = Math.max(v.y, 0.02) + 0.03; p.copy(c0).addScaledVector(v.normalize(), R + 0.0125); } } return p; };
    for (let i = 0; i < 2; i++) { const sd = (i ? 1 : -1) * (st.face ?? 1); ctx.sd = sd; ctx.back = !!st.back; const r = st.hands[i](T, ctx), sh = c.pivot.localToWorld(V(sd * (st.shoulder ?? 0.118), 0.965, (st.back ? -0.016 : 0.014))), d = r.p.clone().sub(sh), len = d.length(), dir = d.normalize(), fg = r.fing ? V(...r.fing).normalize() : dir.clone().add(V(0, r.p.y > sh.y - 0.15 * s ? 0.55 : -0.15, 0)).normalize(), slack = Math.max(0, 0.5 * s - len); pose(this.hands[i], r.p, fg, ctx.toCam.clone().multiplyScalar(-1), sh, ctx.right.clone().multiplyScalar(sd * (0.05 + slack * 0.5)).add(V(0, -0.05 - Math.min(0.06, slack * 0.45), 0)).addScaledVector(ctx.toCam, st.back ? -0.05 : 0.03), caps.length ? clear : null); this.hands[i].userData.curl(r.curl, r.curl); }
    const ank = ft.map((f, i) => { const y = st.yaw?.[i] ?? Math.atan2(fw.x, fw.z); return f.clone().add(V(-Math.sin(y) * 0.052 * s / 0.7, 0.06, -Math.cos(y) * 0.052 * s / 0.7)); }); this.legs.userData.update(useCloth ? knees.map((k, i) => k.clone().lerp(ank[i], this.short ? 0.02 : 0.55)) : hips.map((h, i) => h.clone().setY(Math.min(hipY, 0.34 * s)).lerp(ank[i], 0.72)), ank.map((a) => a.clone().add(V(0, -0.024, 0))), fw, 1, 0.02);
    ft.forEach((f, i) => this.feet.userData.set(i, f, st.yaw?.[i] ?? Math.atan2(fw.x, fw.z) + (i ? -1 : 1) * -0.1, st.pitch?.[i] ?? 0, st.wet || 0));
  }
}
/** Which side of a face the picture's light falls on, from the light's real direction and the lens. */
export function sideOf(T, dir) { const c = CAM(T); return Math.max(-0.9, Math.min(0.9, (dir.x * c.r[0] + dir.z * c.r[2]) * 1.2)); }
