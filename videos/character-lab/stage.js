// Puts a new-style figure into a finished film's own world, in place of one of its people. The film itself is not touched.
import { LIT } from 'cutout';
import * as THREE from 'three';
import { Figure } from './figure.js';
import * as CAST from './cast.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** list: one entry per picture: { T: film second to borrow, star: whose place to take (or at: [x, y, z]), who: cast name, style, dist, h, side, yaw, keep: names that stay }. Picture n is drawn at second n + 0.5. */
export function stage(filmFactory, list, before) {
  return async (cv, opts) => {
    if (before) before(LIT); const sc = await filmFactory(cv, opts), figs = new Map();
    const at = (n) => list[Math.max(0, Math.min(list.length - 1, n))];
    const render = (t) => { const n = Math.floor(t), q = at(n), { i, local } = sc.shotAt(q.T), w = sc.world(i); w.caption = () => '';
      if (!w.lab) { w.lab = true; w.film = w.update.bind(w); w.update = (u) => { w.film(u); w.dress(); }; }
      w.dress = () => { const s = w.scene, C = w.C || {}, star = q.star && C[q.star], p = q.at ? V(...q.at) : star.group.position.clone(); if (q.move) p.add(V(...q.move));
        for (const c of w.cards) if (!(q.keep || []).includes(c.name)) c.group.visible = false;
        for (const o of s.children) if (typeof o.userData.update === 'function' && o.children.length >= 4 && o.children.length < 14 && o.children[0].isMesh) o.visible = false;
        { const bx = new THREE.Box3(), c = V(0, 0, 0), z = V(0, 0, 0); s.updateMatrixWorld(true); for (const o of s.children) { if (!o.visible || o.isLight || o.isInstancedMesh || [...figs.values()].some((f) => f.group === o)) continue; bx.setFromObject(o); if (bx.isEmpty()) continue; bx.getCenter(c); bx.getSize(z); if (Math.hypot(c.x - p.x, c.z - p.z) < (q.clear ?? 1.15) && c.y - p.y > 0.55 && c.y - p.y < 2.6 && Math.max(z.x, z.y, z.z) < 1.7) o.visible = false; } }
        for (const f of figs.values()) f.group.visible = false; const key = `${q.who}|${q.style || 'glossy'}`; if (!figs.has(key)) { const f = new Figure({ ...CAST[q.who], style: q.style, ...(q.wear || {}) }); f.group.traverse((o) => (o.userData.keep = true)); figs.set(key, f); } const f = figs.get(key); s.add(f.group); f.group.visible = true; f.group.position.copy(p); 
        const cam = w.camera, e = new THREE.Euler().setFromQuaternion(cam.quaternion, 'YXZ'), yaw = e.y + (q.yaw || 0), d = q.dist || 3.4, h = q.h ?? 1.25; cam.fov = q.fov || 40; const side = q.side || 0; cam.position.set(p.x + Math.sin(yaw) * d, p.y + h, p.z + Math.cos(yaw) * d); cam.lookAt(p.x + Math.cos(yaw) * side, p.y + (q.look ?? 0.98), p.z - Math.sin(yaw) * side); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
        if (w.api?.light) w.api.light([p.x, p.z], q.shadow || 4.5, p.y); f.update(0); f.face(cam); f.light(w.sun, w.grade); w.dof = { focus: d, strength: q.blur ?? 2.2 }; if (q.hide) for (const g of q.hide(w)) if (g) g.visible = false; };
      return sc.core.renderFrame(w, local, { blur: 'off' }); };
    return { ...sc, render, shots: sc.shots, core: sc.core, timing: () => ({ duration: list.length }), shotAt: (t) => ({ i: 0, local: t, shot: sc.shots[0] }) };
  };
}
