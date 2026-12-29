// One person: a card for head and clothes, 3D ink arms whose hands go where the motion needs them, jointed legs on planted feet (Standing Orders 5, 15, 16), and the shadow the fire throws of all of it.
import * as THREE from 'three';
import { cardTextures, Card, CARD_H, GEO, PX_M } from 'cutout';
import { M, noRay, SD, V } from './base.js';
import { cardLight, LEG, LOOK } from './cast.js';
import { hand, legs, pose } from './limbs.js';
import { blob, Shade } from './shadow.js';
export const HIPY = (CARD_H - GEO.BODY_BOT) * PX_M, HEADY = (CARD_H - GEO.CY) * PX_M, HEADR = GEO.R * PX_M;
/** Every face is three large pictures the kit keeps for good: only the newest 72 stay, an older one is emptied and painted again (under a new key) when it comes back. */
let CLOCK = 0; const FACES = new Map(), KEEP = 72;
export function painted(c, cfg, expr, marks) {
  const id = `${cfg.id}|${expr}|${JSON.stringify(marks)}`; let e = FACES.get(id); if (!e) FACES.set(id, (e = { n: 0, tex: null, used: 0 })); e.used = ++CLOCK; const m = { ...marks, turn: (marks.turn ?? 0) + e.n * 1e-7 }; e.tex = cardTextures(cfg, 'none', expr, m); if (c) c.set('none', expr, m);
  const live = [...FACES.values()].filter((q) => q.tex).sort((p, q) => q.used - p.used); for (const q of live.slice(KEEP)) { for (const k in q.tex) if (q.tex[k]) { q.tex[k].dispose(); if (q.tex[k].image?.getContext) q.tex[k].image.width = q.tex[k].image.height = 1; } q.tex = null; q.n++; } return e;
}
export class Person {
  constructor(w, name, look, size, layer) {
    this.w = w; this.name = name; this.look = LOOK[look]; const s = (this.s = size), c = (this.card = w.addCard(new Card(this.look, { pose: 'none', expr: 'neutral', marks: { noLegs: true }, name, contact: false })));
    c.motion.rock = c.motion.bob = 0; c.group.scale.setScalar(s); cardLight(c); c.behind = true; c.proxy.castShadow = false; c.proxy.visible = false;
    c.headCenter = (v = V(0, 0, 0)) => { c.pivot.updateWorldMatrix(true, false); return c.pivot.localToWorld(v.set(0, HEADY, 0)); }; c.headRadius = () => HEADR * s; c.bodyPoint = (v) => c.headCenter(v).lerp(c.group.position, 0.4);
    this.hands = [-1, 1].map((k) => { const h = hand({ left: k < 0, r: 1.55 * Math.max(s, 0.62) }); h.name = `${name} hand`; h.userData.h.userData.isHand = true; h.traverse((o) => { o.frustumCulled = false; o.castShadow = false; }); w.scene.add(h); return h; });
    const [col, k, shoe] = LEG[look]; this.legs = legs({ r: 0.0088 * s * k, len: HIPY * s * 1.03, shoe, color: col }); this.legs.name = `${name} legs`; this.legs.traverse((o) => { o.castShadow = false; }); w.scene.add(this.legs);
    this.sh = noRay(new THREE.Mesh(new THREE.CircleGeometry(0.25 * s, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#120608', transparent: true, opacity: 0.34, depthWrite: false }))); this.sh.position.y = 0.018; this.sh.name = 'foot shade'; this.sh.userData.popOk = this.sh.userData.flies = 'a soft shadow'; w.scene.add(this.sh);
    this.shade = new Shade(w.scene, name, layer);
  }
  /** stand the card first: hands need to know where it is */
  stand(st) { const c = this.card; c.group.position.set(st.x, st.y || 0, st.z); c.motion.lean = st.lean || 0; c.update(0); c.face(this.w.camera); c.pivot.scale.x = st.flip ?? 1; c.group.updateMatrixWorld(true); const yaw = c.group.rotation.y; this.right = V(Math.cos(yaw), 0, -Math.sin(yaw)); this.toCam = V(Math.sin(yaw), 0, Math.cos(yaw)); }
  hide() { this.card.group.visible = this.legs.visible = this.sh.visible = false; for (const h of this.hands) h.visible = false; this.shade.show(false); }
  /** st: { x, z, y, lean, flip, extra, expr, marks, back, feet [[x,y,z],[x,y,z]], fwd V, hands [spec, spec], light } spec = { p: [x,y,z] on the card | w: Vector3, curl, each, f, bend, far } */
  update(st) {
    const c = this.card, s = this.s, { right, toCam } = this; c.group.visible = this.legs.visible = this.sh.visible = true; for (const h of this.hands) h.visible = true; c.extra = !!st.extra; c.lightNow = st.light;
    const marks = { noLegs: true, ...st.marks }; if (st.back) { delete marks.fear; marks.hair = 'back'; marks.turn = 0; } const expr = st.back ? 'back' : st.expr, mk = JSON.stringify(marks); if (mk !== this.mk || c.expr !== expr || !this.face?.tex) { this.mk = mk; this.face = painted(c, this.look, expr, marks); } this.face.used = ++CLOCK; this.isBack = st.back;
    for (let i = 0; i < 2; i++) { const sd = i ? 1 : -1, r = st.hands[i], q = r.w ? r.w.clone() : this.at(r.p[0], r.p[1], (r.p[2] ?? 0.05) * (st.back ? -1 : 1)), sh = this.at(sd * 0.118, 0.965, st.back ? -0.014 : 0.014), d = q.clone().sub(sh), len = d.length(), max = 0.68 * s; if (len > max && !r.far) q.copy(sh).addScaledVector(d, max / len); const dir = q.clone().sub(sh).normalize(), fg = r.f ? r.f.clone() : dir.clone().add(V(0, q.y > sh.y - 0.12 * s ? 0.55 : -0.15, 0)).normalize(), slack = Math.max(0, 0.5 * s - len);
      pose(this.hands[i], q, fg, toCam.clone().multiplyScalar(-1), sh, r.bend ? r.bend.clone() : right.clone().multiplyScalar(sd * (0.05 + slack * 0.5)).add(V(0, -0.05 - slack * 0.45, 0)).addScaledVector(toCam, st.back ? -0.03 : 0.03)); if (r.each) this.hands[i].userData.each(r.each, r.th ?? 1); else this.hands[i].userData.curl(r.curl ?? 0.5); }
    this.sh.position.x = st.x; this.sh.position.z = st.z; const b = toCam.clone().multiplyScalar(-0.06), hipY = (st.y || 0) + HIPY * s, hips = [-1, 1].map((k) => V(st.x, hipY, st.z).addScaledVector(right, k * 0.07 * s).add(b)), feet = st.feet.map((f) => V(...f).add(b)); if (hips[0].distanceTo(feet[0]) + hips[1].distanceTo(feet[1]) > hips[0].distanceTo(feet[1]) + hips[1].distanceTo(feet[0]) + 0.02) feet.reverse();
    this.legs.userData.update(hips, feet, st.fwd, Math.max(0.8, s * 1.25), (HIPY * s * 1.04) / Math.max(0.8, s * 1.25));
  }
  at(x, y, z = 0.03) { return this.card.pivot.localToWorld(V(x, y, z)); }
  /** the shadow: this drawing turned square to the light (a card that faces the lens would throw a sliver from the side), with its own arms and legs. o: { L, room, k, shift, bend, extra strips } */
  throw(o = {}) {
    const st = this.card.group.position, L = o.L || V(0, 0.75, 0), rd = V(st.x - L.x, 0, st.z - L.z).normalize(); let t = V(rd.z, 0, -rd.x); if (t.dot(this.right) < 0) t.negate(); const at = { x: st.x + t.x * (o.shift || 0), z: st.z + t.z * (o.shift || 0) }, s = this.s;
    const put = (p) => { const d = p.clone().sub(st), x = d.dot(this.right); return V(at.x + t.x * x, Math.max(0.002, p.y), at.z + t.z * x); }, S = [];
    const hc = this.at(0, HEADY, 0), inHead = (q) => Math.hypot(q.clone().sub(hc).dot(this.right), q.y - hc.y) < HEADR * s * 0.8; for (const h of this.hands) { const u = h.userData, q = u.pts.filter((e) => !inHead(e)); if (q.length > 1) S.push({ pts: q.map(put), w: 0.017 * s }); if (!inHead(u.at)) S.push(blob(put(u.at), 0.034 * s)); }          // a hand before the face is inside the head's shadow
    for (const l of this.legs.userData.pts) S.push({ pts: l.map(put), w: 0.03 * s }); for (const e of o.strips || []) S.push({ pts: e.pts.map((p) => (e.raw ? p : put(p))), w: e.w });
    this.shade.set({ at, right: t, s, tex: this.face.tex.map, lean: this.card.motion.lean, y0: st.y, strips: S, L, room: o.room, k: o.k ?? 0.86, bend: o.bend });
  }
}
