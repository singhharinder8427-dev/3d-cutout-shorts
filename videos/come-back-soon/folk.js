// The people: a card for head and clothes, 3D ink arms whose hands go exactly where a motion needs them, jointed legs with planted feet (Standing Orders 5, 15, 16).
import * as THREE from 'three';
import { Card, CARD_H, GEO, PX_M } from 'cutout';
import { M, noRay, SD, V } from './base.js';
import { CAST, cardLight } from './cast.js';
import { hand, legs, pose } from './limbs.js';
import { lerp, sm } from './time.js';
export { walker } from './plan.js';
import { CAM } from './route.js';

export const HIPY = (CARD_H - GEO.BODY_BOT) * PX_M, HEADY = (CARD_H - GEO.CY) * PX_M, HEADR = GEO.R * PX_M;
/** keys: [time it arrives, seconds the move takes, spec, how closed the fingers are]. spec: [x, y, z] on the card (metres, unscaled, z = towards the lens) or { w: [x, y, z] } / { f: (T, ctx) => Vector3 } in the world. */
export const reach = (keys) => (T, ctx) => { let i = 0; while (i + 1 < keys.length && T >= keys[i + 1][0] - keys[i + 1][1]) i++; const res = (k) => { const s = k[2]; return Array.isArray(s) ? ctx.local(...s) : s.w ? V(...s.w) : s.f(T, ctx); }; const b = keys[i], q = res(b); if (!i) return { p: q, curl: b[3] ?? 0.5 }; const u = sm(b[0] - b[1], b[0], T), a = keys[i - 1]; if (u >= 1) return { p: q, curl: b[3] ?? 0.5 }; const p0 = res(a), arc = Math.min(0.09, p0.distanceTo(q) * 0.16) * Math.sin(Math.PI * u); return { p: p0.lerp(q, u).add(V(0, arc, 0)), curl: lerp(a[3] ?? 0.5, b[3] ?? 0.5, u) }; };
export const pick = (list, T) => { let k = list[0]; for (const q of list) if (q[0] <= T) k = q; else break; return k; };

export class Person {
  constructor(w, name, scale, { shoe = null, legLen, handR = 1.5, look = name, ink, arm = 1, leg = null, legR = 1, folds = null } = {}) {
    this.w = w; this.name = name; this.look = look; this.s = scale; const c = this.card = w.addCard(new Card(CAST[look], { pose: 'none', expr: 'neutral', marks: { noLegs: true }, name, contact: false })); c.motion.rock = c.motion.bob = 0; c.group.scale.setScalar(scale); cardLight(c); c.behind = true;
    c.headCenter = (v = V(0, 0, 0)) => { c.pivot.updateWorldMatrix(true, false); return c.pivot.localToWorld(v.set(0, HEADY, 0)); }; c.headRadius = () => HEADR * scale; c.bodyPoint = (v) => c.headCenter(v).lerp(c.group.position, 0.4);
    this.hands = [hand({ left: true, r: handR * scale * 1.05, color: ink, arm }), hand({ r: handR * scale * 1.05, color: ink, arm })]; for (const h of this.hands) { h.traverse((o) => { o.frustumCulled = false; o.name = `${name} hand`; }); w.scene.add(h); }
    this.legs = legs({ r: 0.0066 * legR * scale / 0.8, ...(leg ? { color: leg } : {}), folds, len: legLen ?? HIPY * scale * 1.03, shoe }); w.scene.add(this.legs); this.sh = new THREE.Mesh(new THREE.CircleGeometry(0.2 * scale / 0.8, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#120804', transparent: true, opacity: 0.34, depthWrite: false })); this.sh.position.y = 0.012; this.sh.name = 'shade at the feet'; this.sh.userData.flies = this.sh.userData.popOk = 'shade'; w.scene.add(noRay(this.sh));
  }
  /** st: { show, extra, look, expr, marks, x, z, y, lean, feet, dir, seat, hem, hands: [L, R] from reach(), light, arms } */
  update(T, t, st) {
    const c = this.card, cam = this.w.camera; c.group.visible = !!st.show; const on = c.group.visible; for (const h of this.hands) h.visible = on && st.arms !== false; this.legs.visible = on && !st.seat; this.sh.visible = on && !st.seat; c.extra = !!st.extra; if (!on) return;
    const cfg = CAST[st.look || this.look]; if (c.cfg !== cfg) { c.cfg = cfg; c.pose = null; } c.lightNow = st.light; c.motion.lean = st.lean || 0; const marks = { noLegs: true, ...(st.marks || {}) }, mk = JSON.stringify(marks); if (mk !== this.mk || c.expr !== st.expr || c.pose === null) { this.mk = mk; c.set('none', st.expr, marks); }
    c.pivot.scale.x = st.flip ?? 1; c.group.position.set(st.x, st.y || 0, st.z); c.update(t); c.face(cam); c.group.updateMatrixWorld(true);
    const ctx = this.ctx = { p: this, T, local: (x, y, z = 0.03) => c.pivot.localToWorld(V(x, y, z)), right: V(Math.cos(c.group.rotation.y), 0, -Math.sin(c.group.rotation.y)), toCam: V(Math.sin(c.group.rotation.y), 0, Math.cos(c.group.rotation.y)) };
    if (st.arms !== false) for (let i = 0; i < 2; i++) { const sd = i ? 1 : -1, r = st.hands[i](T, ctx), sh = c.pivot.localToWorld(V(sd * 0.118, 0.965, 0.014)), d = r.p.clone().sub(sh), len = d.length(), dir = d.normalize(), fg = dir.clone().add(V(0, r.p.y > sh.y - 0.15 * this.s ? 0.55 : -0.15, 0)).normalize(), slack = Math.max(0, 0.5 * this.s - len); pose(this.hands[i], r.p, fg, ctx.toCam.clone().multiplyScalar(-1), sh, ctx.right.clone().multiplyScalar(sd * (0.05 + slack * 0.5)).add(V(0, -0.05 - slack * 0.45, 0)).addScaledVector(ctx.toCam, 0.03)); if (st.point === i) this.hands[i].userData.each([0, 1, 1, 1], 1); else this.hands[i].userData.curl(r.curl, r.curl); this.hands[i].userData.arm.visible = !st.under; r.i = i; }
    this.sh.position.x = st.x; this.sh.position.z = st.z;
    if (!st.seat) { const back = ctx.toCam.clone().multiplyScalar(-0.02), hem = st.hem ? 0.14 : HIPY * this.s, hips = [-1, 1].map((k) => V(st.x, (st.y || 0) + hem, st.z).addScaledVector(ctx.right, k * 0.062 * (this.s / 0.8)).add(back)); let feet, fwd = V(0.15 * ctx.right.x + ctx.toCam.x, 0, 0.15 * ctx.right.z + ctx.toCam.z).normalize(); if (st.feet) { fwd = V(st.dir[0], 0, st.dir[1]); feet = st.feet.map((f) => V(...f).add(back)); if (hips[0].distanceTo(feet[0]) + hips[1].distanceTo(feet[1]) > hips[0].distanceTo(feet[1]) + hips[1].distanceTo(feet[0])) feet.reverse(); if (st.hem) hips.forEach((h, i) => { h.x = lerp(h.x, feet[i].x, 0.75); h.z = lerp(h.z, feet[i].z, 0.75); }); } else feet = [-1, 1].map((k) => V(st.x, st.floor || 0, st.z).addScaledVector(ctx.right, k * 0.075 * (this.s / 0.8)).add(back).addScaledVector(ctx.toCam, 0.27 * (st.knees || 0)));
      if (!st.feet && st.near) { const q = st.near.feet.map((f) => V(...f).add(back)); if (feet[0].distanceTo(q[0]) + feet[1].distanceTo(q[1]) > feet[0].distanceTo(q[1]) + feet[1].distanceTo(q[0])) q.reverse(); const u = st.near.k; fwd = fwd.lerp(V(st.near.dir[0], 0, st.near.dir[1]), u).normalize(); feet = feet.map((f, i) => f.clone().lerp(q[i], u).add(V(0, 0.05 * 4 * u * (1 - u) * (i ? 1 : 0.4), 0))); } this.legs.userData.update(hips, feet, fwd, 1, st.hem ? 0.19 : HIPY * this.s * 1.04); }
  }
}
/** Which side of a face the picture's light falls on, from the light's real direction and the lens. */
export function sideOf(T, dir) { const c = CAM(T); return Math.max(-0.9, Math.min(0.9, (dir.x * c.r[0] + dir.z * c.r[2]) * 1.2)); }

