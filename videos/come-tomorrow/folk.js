// The people: a card for head and clothes, 3D ink arms whose hands go exactly where a motion needs them, jointed legs with planted feet (Standing Orders 5, 15, 16).
import * as THREE from 'three';
import { Card, CARD_H, GEO, PX_M } from 'cutout';
import { M, noRay, SD, V } from './base.js';
import { CAST, cardLight } from './cast.js';
import { hand, legs, pose } from './limbs.js';
import { clamp01, lerp, sm } from './time.js';
import { CAM } from './route.js';

export const HIPY = (CARD_H - GEO.BODY_BOT) * PX_M, HEADY = (CARD_H - GEO.CY) * PX_M, HEADR = GEO.R * PX_M;
/** Walks: [t0, t1, [x, z] from, to, run?]. Between them a person stands where the last one ended; { at: t, to: [x, z] } moves somebody nobody can see. */
export function walker(moves, start, slide) {
  const list = moves.map((m) => { if (!Array.isArray(m)) return m; const [t0, t1, a, b, run] = m, d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(d / (run ? 0.36 : 0.42))), tau = (t1 - t0) / (n + 1); return { t0, t1, a, b, run, d, n, tau, dir: [(b[0] - a[0]) / d, (b[1] - a[1]) / d], L: d / n }; });
  const at = (T) => {
    let p = start, dir = null; if (slide && T >= slide[0]) { const u = sm(slide[0], slide[1], T); return { x: lerp(slide[2][0], slide[3][0], u), z: lerp(slide[2][1], slide[3][1], u), feet: null, dir: null, run: false, bob: 0 }; }
    for (const m of list) {
      if (m.at !== undefined) { if (T >= m.at) p = m.to; continue; }
      if (T < m.t0) break; dir = m.dir; if (T >= m.t1) { p = m.b; continue; }
      const k = Math.min(m.n, Math.floor((T - m.t0) / m.tau)), s = clamp01((T - m.t0 - k * m.tau) / m.tau), after = (j) => { const u = [0, 0]; for (let i = 0; i < j; i++) { if (i < m.n) u[i % 2] = m.L * (i + 1); else u[m.n % 2] = m.d; } return u; }, A = after(k), B = after(k + 1);
      const feet = [0, 1].map((f) => { const mv = A[f] !== B[f], u = mv ? lerp(A[f], B[f], sm(0.04, 0.96, s)) : A[f], o = (f ? 1 : -1) * 0.06; return [m.a[0] + m.dir[0] * u - m.dir[1] * o, mv ? (m.run ? 0.15 : 0.075) * Math.sin(Math.PI * s) : 0, m.a[1] + m.dir[1] * u + m.dir[0] * o]; }), mid = lerp((A[0] + A[1]) / 2, (B[0] + B[1]) / 2, s);
      return { x: m.a[0] + m.dir[0] * mid, z: m.a[1] + m.dir[1] * mid, feet, dir: m.dir, run: !!m.run, bob: (m.run ? 0.036 : 0.016) * Math.sin(Math.PI * s) };
    }
    return { x: p[0], z: p[1], feet: null, dir, run: false, bob: 0 };
  };
  at.falls = list.filter((m) => m.t0 !== undefined).flatMap((m) => Array.from({ length: m.n + 1 }, (_, k) => ({ t: +(m.t0 + m.tau * (k + 1)).toFixed(3), run: !!m.run, x: m.a[0] + m.dir[0] * Math.min(m.d, m.L * (k + 1)), z: m.a[1] + m.dir[1] * Math.min(m.d, m.L * (k + 1)) }))); return at;
}
/** keys: [time it arrives, seconds the move takes, spec, how closed the fingers are]. spec: [x, y, z] on the card (metres, unscaled, z = towards the lens) or { w: [x, y, z] } / { f: (T, ctx) => Vector3 } in the world. */
export const reach = (keys) => (T, ctx) => { let i = 0; while (i + 1 < keys.length && T >= keys[i + 1][0] - keys[i + 1][1]) i++; const res = (k) => { const s = k[2]; return Array.isArray(s) ? ctx.local(...s) : s.w ? V(...s.w) : s.f(T, ctx); }; const b = keys[i], q = res(b); if (!i) return { p: q, curl: b[3] ?? 0.5 }; const u = sm(b[0] - b[1], b[0], T), a = keys[i - 1]; if (u >= 1) return { p: q, curl: b[3] ?? 0.5 }; const p0 = res(a), arc = Math.min(0.09, p0.distanceTo(q) * 0.16) * Math.sin(Math.PI * u); return { p: p0.lerp(q, u).add(V(0, arc, 0)), curl: lerp(a[3] ?? 0.5, b[3] ?? 0.5, u) }; };
export const pick = (list, T) => { let k = list[0]; for (const q of list) if (q[0] <= T) k = q; else break; return k; };

export class Person {
  constructor(w, name, scale, { shoe = null, legLen, handR = 1.5, look = name, ink, arm = 1, leg = null, legR = 1 } = {}) {
    this.w = w; this.name = name; this.look = look; this.s = scale; const c = this.card = w.addCard(new Card(CAST[look], { pose: 'none', expr: 'neutral', marks: { noLegs: true }, name, contact: false })); c.motion.rock = c.motion.bob = 0; c.group.scale.setScalar(scale); cardLight(c); c.behind = true; const face0 = c.face.bind(c); c.face = (cam) => { face0(cam); if (c.upright) { c.group.rotation.x = 0; c.group.updateMatrixWorld(true); } };      // the kit tips a card back under a high lens: hers would go through the door
    c.headCenter = (v = V(0, 0, 0)) => { c.pivot.updateWorldMatrix(true, false); return c.pivot.localToWorld(v.set(0, HEADY, 0)); }; c.headRadius = () => HEADR * scale; c.bodyPoint = (v) => c.headCenter(v).lerp(c.group.position, 0.4);
    this.hands = [hand({ left: true, r: handR * scale * 1.05, color: ink, arm }), hand({ r: handR * scale * 1.05, color: ink, arm })]; for (const h of this.hands) { h.traverse((o) => { o.frustumCulled = false; o.name = `${name} hand`; }); w.scene.add(h); }
    this.legs = legs({ r: 0.0066 * legR * scale / 0.8, ...(leg ? { color: leg } : {}), len: legLen ?? HIPY * scale * 1.03, shoe }); w.scene.add(this.legs); this.sh = new THREE.Mesh(new THREE.CircleGeometry(0.2 * scale / 0.8, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#120804', transparent: true, opacity: 0.34, depthWrite: false })); this.sh.position.y = 0.012; this.sh.name = 'shade at the feet'; this.sh.userData.flies = this.sh.userData.popOk = 'shade'; w.scene.add(noRay(this.sh));
  }
  /** st: { show, extra, look, expr, marks, x, z, y, lean, feet, dir, seat, hem, hands: [L, R] from reach(), light, arms } */
  update(T, t, st) {
    const c = this.card, cam = this.w.camera; c.group.visible = !!st.show; const on = c.group.visible; for (const h of this.hands) h.visible = on && st.arms !== false; this.legs.visible = on && !st.seat; this.sh.visible = on && !st.seat; c.extra = !!st.extra; if (!on) return;
    const cfg = CAST[st.look || this.look]; if (c.cfg !== cfg) { c.cfg = cfg; c.pose = null; } c.lightNow = st.light; c.upright = !!st.upright; c.motion.lean = st.lean || 0; const marks = { noLegs: true, ...(st.marks || {}) }, mk = JSON.stringify(marks); if (mk !== this.mk || c.expr !== st.expr || c.pose === null) { this.mk = mk; c.set('none', st.expr, marks); }
    c.pivot.scale.x = st.flip ?? 1; c.group.position.set(st.x, st.y || 0, st.z); c.update(t); c.face(cam); if (st.upright) c.group.rotation.x = 0; c.group.updateMatrixWorld(true);
    const ctx = this.ctx = { p: this, T, local: (x, y, z = 0.03) => c.pivot.localToWorld(V(x, y, z)), right: V(Math.cos(c.group.rotation.y), 0, -Math.sin(c.group.rotation.y)), toCam: V(Math.sin(c.group.rotation.y), 0, Math.cos(c.group.rotation.y)) };
    if (st.arms !== false) for (let i = 0; i < 2; i++) { const sd = i ? 1 : -1, r = st.hands[i](T, ctx), sh = c.pivot.localToWorld(V(sd * 0.118, 0.965, 0.014)), d = r.p.clone().sub(sh), len = d.length(), dir = d.normalize(), fg = dir.clone().add(V(0, r.p.y > sh.y - 0.15 * this.s ? 0.55 : -0.15, 0)).normalize(), slack = Math.max(0, 0.5 * this.s - len); pose(this.hands[i], r.p, fg, ctx.toCam.clone().multiplyScalar(-1), sh, ctx.right.clone().multiplyScalar(sd * (0.05 + slack * 0.5)).add(V(0, -0.05 - slack * 0.45, 0)).addScaledVector(ctx.toCam, 0.03)); this.hands[i].userData.curl(r.curl, r.curl); this.hands[i].userData.arm.visible = !st.under; r.i = i; }
    this.sh.position.x = st.x; this.sh.position.z = st.z;
    if (!st.seat) { const back = ctx.toCam.clone().multiplyScalar(st.hem ? -0.05 : -0.02), hem = st.hem ? (st.hem === true ? 0.14 : st.hem) : HIPY * this.s, hips = [-1, 1].map((k) => V(st.x, (st.y || 0) + hem, st.z).addScaledVector(ctx.right, k * 0.062 * (this.s / 0.8)).add(back)); let feet, fwd = V(0.15 * ctx.right.x + ctx.toCam.x, 0, 0.15 * ctx.right.z + ctx.toCam.z).normalize(); if (st.feet) { fwd = V(st.dir[0], 0, st.dir[1]); feet = st.feet.map((f) => V(...f).add(back)); if (st.hem && st.hem !== true) feet.forEach((q) => { const dx = q.x - st.x, dz = q.z - st.z, d = Math.hypot(dx, dz), m = 0.17; if (d > m) { q.x = st.x + (dx / d) * m; q.z = st.z + (dz / d) * m; } }); if (hips[0].distanceTo(feet[0]) + hips[1].distanceTo(feet[1]) > hips[0].distanceTo(feet[1]) + hips[1].distanceTo(feet[0])) feet.reverse(); if (st.hem) hips.forEach((h, i) => { h.x = lerp(h.x, feet[i].x, 0.75); h.z = lerp(h.z, feet[i].z, 0.75); }); } else feet = [-1, 1].map((k) => V(st.x, 0.0, st.z).addScaledVector(ctx.right, k * 0.075 * (this.s / 0.8)).add(back)); this.legs.userData.update(hips, feet, fwd, 1, st.hem ? (st.hem === true ? 0.19 : st.hem * 1.2) : HIPY * this.s * 1.04); }
  }
}
/** Which side of a face the picture's light falls on, from the light's real direction and the lens. */
export function sideOf(T, dir) { const c = CAM(T); return Math.max(-0.9, Math.min(0.9, (dir.x * c.r[0] + dir.z * c.r[2]) * 1.2)); }

/** Somebody asleep on a cot: a breathing heap of quilt and a round head on the bolster. */
export function sleeper(w, faceMap, hairCol, quiltMat, at, ry) {
  const g = new THREE.Group(); g.position.set(...at); g.rotation.y = ry; w.scene.add(g); const geo = new THREE.PlaneGeometry(0.92, 1.55, 34, 48).rotateX(-Math.PI / 2), p = geo.attributes.position, p0 = p.array.slice(), q = M(geo, quiltMat); g.add(q); q.position.z = 0.16;
  const R = 0.13, hg = new THREE.SphereGeometry(R, 36, 26), a = hg.attributes.position, uv = hg.attributes.uv; for (let i = 0; i < a.count; i++) { const x = a.getX(i) / R, y = a.getY(i) / R, z = a.getZ(i) / R, s = Math.hypot(x, y), th = Math.atan2(s, z), rho = Math.min(0.95, 0.6 * Math.sin(Math.min(th, Math.PI / 2)) + (0.4 * th) / (Math.PI / 2)), k = s > 1e-5 ? rho / s : 0; uv.setXY(i, (GEO.CX + x * k * GEO.R) / 512, 1 - (GEO.CY - y * k * GEO.R) / CARD_H); }
  const h = new THREE.Group(); h.add(M(hg, SD('#ffffff', { map: faceMap, roughness: 0.95 })), M(new THREE.SphereGeometry(R * 1.07, 30, 18, 0, 6.3, 0, 1.45).rotateX(-1.0), SD(hairCol))); h.position.set(0.02, 0.6, -0.72); h.rotation.set(-0.95, 0.35, 0.2); g.add(h);
  g.userData.step = (T) => { const b = 0.014 * Math.sin(T * 1.65); for (let i = 0; i < p.count; i++) { const x = p0[i * 3], z = p0[i * 3 + 2], U = Math.abs(x) / 0.46, v = (z + 0.775) / 1.55, body = Math.max(0, 1 - (x / 0.25) ** 2) ** 0.7 * (0.17 + b * Math.exp(-(((v - 0.25) / 0.22) ** 2)) - 0.07 * v + 0.05 * Math.exp(-(((v - 0.86) / 0.07) ** 2))) * sm(0, 0.05, v); p.setXYZ(i, Math.sign(x) * Math.min(Math.abs(x), 0.39 + 0.05 * U), 0.455 + body + 0.012 * Math.sin(x * 21 + z * 8) - Math.max(0, Math.abs(x) - 0.38) * 3, z); } p.needsUpdate = true; geo.computeVertexNormals(); }; return g;
}
