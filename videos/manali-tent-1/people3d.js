// People with real depth (Standing Order 20): a round head that carries the card's own drawn face, 3D hair or topi, a body, a sleeping bag, black ink arms.
// They have the same interface as a Card (group, headCenter, headRadius ...), so the QA measures them like everyone else.
import * as THREE from 'three';
import { cardTextures, CARD_H, CARD_W, GEO, merge, paintedTexture } from 'cutout';
import { hash, Kit, lerp, M, noRay, SD, sm, TAU, V } from './base.js';
import { topiBand } from './cast.js';
import { hand, pose } from './things.js';

export const HR = 0.172;      // smaller than on a card (0.33 m), so four people fit in one tent
const D = Math.PI / 180;
const INKB = new THREE.MeshBasicMaterial({ color: '#0e0c12', side: THREE.BackSide });
/** An ink outline that reads from every side: the same shape, a little bigger, seen from inside. */
const outlined = (geo, mat, w = 0.0055) => { const g = new THREE.Group(), g2 = geo.clone(), p = g2.attributes.position, n = g2.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * w, p.getY(i) + n.getY(i) * w, p.getZ(i) + n.getZ(i) * w); g.add(M(geo, mat), M(g2, INKB, false, false)); return g; };
/** The face is wrapped round the front half: true to the drawing in the middle, never smeared at the side. */
function headGeo() {
  const g = new THREE.SphereGeometry(HR, 56, 40), p = g.attributes.position, uv = g.attributes.uv; g.deleteAttribute('uv'); g.setAttribute('uv', uv);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / HR, y = p.getY(i) / HR, z = p.getZ(i) / HR, s = Math.hypot(x, y), th = Math.atan2(s, z), rho = Math.min(0.955, 0.6 * Math.sin(Math.min(th, Math.PI / 2)) + 0.4 * th / (Math.PI / 2)), k = s > 1e-5 ? rho / s : 0; uv.setXY(i, (GEO.CX + x * k * GEO.R) / CARD_W, 1 - (GEO.CY - y * k * GEO.R) / CARD_H); p.setZ(i, p.getZ(i) * 0.94); }
  g.computeVertexNormals(); return g;
}
const front = (x, y, z) => z > 0 ? y - (0.36 + 0.06 * Math.abs(x)) : y + 0.55 + 0.9 * z * 0 - (Math.abs(x) > 0.8 && z > -0.25 ? 0.35 : 0);
function hairGeo(kind) {
  const g = new THREE.IcosahedronGeometry(1, 24), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let h = front(x, y, z); if (kind === 'sidepart') h += z > 0 ? 0.12 * Math.sin((x + 0.5) * 2.4) - (x < -0.3 ? 0.06 : 0) : 0; const k = sm(-0.02, 0.1, h); let r = lerp(0.86, 1.06, k); if (k > 0) r += k * (kind === 'sidepart' ? 0.15 * Math.max(0, y) * (1 + 0.6 * Math.sin(x * 2 + 0.6)) + 0.012 * Math.sin(y * 26 + x * 14) : 0.05 * Math.max(0, y) + 0.012 * Math.sin(x * 30)); p.setXYZ(i, x * r * HR, y * r * HR, z * r * HR * 0.96); }
  g.computeVertexNormals(); return g;
}
/** cloth, bag and hair share soft paper-like shading: a floor of their own colour keeps them readable at night */
const SOFT = [], FACES = [];
const soft = (color, o = {}) => { const m = SD(color, { roughness: 0.95, emissive: color, emissiveIntensity: 0.13, ...o }); m.userData.e = m.emissiveIntensity; m.userData.c = m.color.clone(); SOFT.push(m); return m; };
/** Night: how much of their own colour cloth and faces keep when no lamp reaches them. */
export const dim = (cloth, face, col = 1) => { for (const m of SOFT) { m.emissiveIntensity = m.userData.e * cloth; m.color.copy(m.userData.c).multiplyScalar(col); } for (const m of FACES) m.emissiveIntensity = face; };
export class Solid {
  constructor(cfg, who, { bag = '#2c4a7a', bag2 = '#e0a030' } = {}) {
    this.name = who; this.cfg = cfg; this.group = new THREE.Group(); this.motion = { lean: 0 }; this.solid = true; this.behind = true; this.pos = V(0, 0, 0); this.bagX = 0;
    const face = this.faceMat = SD('#ffffff', { roughness: 0.95, emissive: '#ffffff', emissiveIntensity: 0.32 });
    FACES.push(face); const h = this.head = new THREE.Group(); h.add(outlined(headGeo(), face)); const hm = soft(cfg.hairColor, { emissive: '#30242c', emissiveIntensity: 0.5, roughness: 0.6 });
    if (cfg.topi) { const top = SD('#ffffff', { map: paintedTexture('mt-topi', 1024, 256, (c, w, hh) => { c.fillStyle = '#8b8378'; c.fillRect(0, 0, w, hh); topiBand(c, 0, hh * 0.36, w / 2, hh * 0.6); topiBand(c, w / 2, hh * 0.36, w / 2, hh * 0.6); }), roughness: 0.95, emissive: '#ffffff', emissiveIntensity: 0.1 }); top.emissiveMap = top.map; const w = new THREE.CylinderGeometry(HR * 0.84, HR * 0.98, HR * 0.8, 48, 6, true).translate(0, HR * 0.82, -HR * 0.06), lid = new THREE.SphereGeometry(HR * 0.84, 40, 10, 0, TAU, 0, Math.PI / 2).scale(1, 0.18, 1).translate(0, HR * 1.215, -HR * 0.06); h.add(outlined(w, top), outlined(lid, soft('#8b8378')), outlined(hairGeo('short'), hm, 0.003)); }
    else if (cfg.hair === 'curls2') { const gs = []; for (let i = 0; i < 74; i++) { const y = 1 - 1.55 * ((i + 0.5) / 74), r = Math.sqrt(1 - y * y), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 0.1 && y < 0.5 + 0.1 * Math.abs(x)) continue; if (Math.abs(x) > 0.8 && y < -0.15 && z > -0.3) continue; gs.push(new THREE.SphereGeometry(HR * (0.21 + 0.06 * hash(i, 3)), 12, 9).translate(x * HR * 1.0, y * HR * 1.02, z * HR * 0.95)); } h.add(outlined(merge(gs), hm, 0.004)); }
    else h.add(outlined(hairGeo(cfg.hair), hm));
    // body between the neck and the bag; collar
    const bm = soft(cfg.body), tm = soft(cfg.trim); this.torso = outlined(new THREE.CapsuleGeometry(0.135, 0.3, 10, 26).scale(1.12, 1, 0.82), bm); this.collar = outlined(new THREE.TorusGeometry(0.088, 0.036, 12, 28).rotateX(Math.PI / 2), tm); if (cfg.pattern.includes('puffer')) for (const y of [-0.16, -0.07, 0.02, 0.11]) this.torso.add(M(new THREE.TorusGeometry(0.139, 0.007, 8, 30).rotateX(Math.PI / 2).scale(1.12, 1, 0.82).translate(0, y, 0), tm));
    this.bag = makeBag(bag, bag2); this.arms = [hand({ left: true, r: 1.9 }), hand({ r: 1.9 })]; for (const a of this.arms) a.visible = false;
    this.group.add(this.head, this.torso, this.collar, this.bag, ...this.arms); this.bodyPoint = (v) => v.set(0, 0, 999);      // the body is in a sleeping bag: the framing check judges the head only this.set('asleep', {});
  }
  set(expr, marks = {}) { if (this.expr === expr && JSON.stringify(marks) === this.mk) return; this.expr = expr; this.mk = JSON.stringify(marks); const c = { ...this.cfg, id: `${this.cfg.id}-3d`, hair: undefined, topi: false }, t = cardTextures(c, 'stand', expr, { turn: 0, ...marks }); this.faceMat.map = this.faceMat.emissiveMap = t.map; this.faceMat.needsUpdate = true; }
  /** head: [x, y, z, pitch, yaw, roll] degrees; rim: how far up the bag is pulled (1 chin .. 0 hips) */
  place([x, y, z, pitch, yaw, roll], bagX, rim) {
    this.pos.set(x, y, z); const h = this.head; h.position.copy(this.pos); h.rotation.set(0, 0, 0); h.quaternion.setFromEuler(new THREE.Euler(-pitch * D, 0, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw * D, roll * D, 'YXZ')));
    const crown = V(0, Math.cos(pitch * D), -Math.sin(pitch * D)), neck = this.pos.clone().addScaledVector(crown, -HR * 0.9), hip = V(lerp(bagX, x, 0.4), lerp(0.15, 0.07, sm(35, 68, pitch)), z + lerp(0.36, 0.62, sm(30, 80, pitch)));
    const d = neck.clone().sub(hip), l = d.length(); this.torso.position.copy(hip).addScaledVector(d, 0.52); this.torso.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); this.torso.scale.set(1, Math.max(0.6, l / 0.5), 1); this.collar.position.copy(neck).addScaledVector(crown, 0.01); this.collar.quaternion.copy(this.torso.quaternion);
    this.crown = crown; this.neck = neck; this.bag.position.set(bagX, 0.02, 0); this.bag.rotation.y = Math.atan2(x - bagX, 1.4) * -0.9; this.bag.userData.rim(rim); this.group.updateMatrixWorld(true);
  }
  shoulder(sd) { return this.neck.clone().addScaledVector(this.crown, -0.07).add(V(sd * 0.135, 0, 0.0)); }
  /** One hand flat over a mouth (his own, or a friend's): k 0 at rest inside the bag .. 1 pressed on */
  cover(i, target, k, from = null) { const a = this.arms[i], sd = i ? 1 : -1, q = target.head.quaternion, f = V(0, 0, 1).applyQuaternion(q), up = V(0, 1, 0).applyQuaternion(q), rt = V(1, 0, 0).applyQuaternion(q); const at = target.pos.clone().addScaledVector(f, HR * 0.92).addScaledVector(up, -HR * 0.72).addScaledVector(rt, sd * HR * 0.16), rest = from || V(this.bag.position.x + sd * 0.1, 0.16, this.pos.z + 0.5); a.visible = k > 0.001; if (!a.visible) return; pose(a, rest.clone().lerp(at, k).addScaledVector(f, 0.12 * Math.sin(Math.PI * k)), rt.clone().multiplyScalar(-sd * 0.9).addScaledVector(up, 0.45), f.clone().negate(), this.shoulder(sd), V(sd * 0.1, -0.06, 0.03)); a.userData.each([0, 0.05, 0.05, 0.1], 0.2); }
  headCenter(v = V(0, 0, 0)) { return v.copy(this.pos); }
  headRadius() { return HR; }
  update() {} face() {} light() {}
}
/** A quilted sleeping bag lying along z, feet towards the door. userData.rim(0..1), userData.fill(0 flat .. 1 someone in it). */
export function makeBag(color, inner) {
  const nz = 46, na = 30, pos = new Float32Array((nz + 1) * (na + 1) * 3), geo = new THREE.BufferGeometry(), idx = [], uv = new Float32Array((nz + 1) * (na + 1) * 2); for (let j = 0; j < nz; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + na + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } for (let j = 0; j <= nz; j++) for (let i = 0; i <= na; i++) uv.set([i / na, j / nz], (j * (na + 1) + i) * 2);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); const mt = soft(color, { side: THREE.DoubleSide, roughness: 0.7 }), g = new THREE.Group(), m = M(geo, mt); m.frustumCulled = false; g.add(m);
  const rim = M(new THREE.TorusGeometry(1, 0.17, 10, 30), soft(inner)); g.add(rim); let R0 = 1, F = 1, key = '';
  const build = () => { const k = `${R0.toFixed(3)}|${F.toFixed(3)}`; if (k === key) return; key = k; const z0 = lerp(-0.28, -0.68, R0), z1 = 0.86; for (let j = 0; j <= nz; j++) { const u = j / nz, z = lerp(z0, z1, u), end = Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.88) / 0.12) ** 2)), quilt = 0.012 * Math.abs(Math.sin((z + 2) * 15)), w = lerp(0.235, 0.17, sm(0.1, 0.9, u)) * (0.25 + 0.75 * end), h = lerp(0.075, lerp(0.27, 0.2, u) + 0.03 * Math.exp(-(((u - 0.86) / 0.07) ** 2)), F) * end; for (let i = 0; i <= na; i++) { const a = -0.25 + (i / na) * (Math.PI + 0.5), c = Math.cos(a), s = Math.sin(a), fold = 0.006 * Math.sin(a * 9 + z * 11); pos.set([c * (w + quilt + fold), Math.max(0, s * (h + quilt + fold)) + 0.004, z], (j * (na + 1) + i) * 3); } } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); rim.position.set(0, 0.03, z0); rim.scale.set(0.235, lerp(0.07, 0.25, F), 0.24); };
  g.userData = { rim: (k) => { R0 = k; build(); }, fill: (k) => { F = k; build(); } }; build(); return g;
}
void Kit; void noRay;
