// Puts a new-style figure into a finished film's own world, in place of one of its people. The film itself is not touched.
import { LIT } from 'cutout';
import * as THREE from 'three';
import { Figure } from '/kit/english/figure.js';
import * as LAB from './cast.js';
import * as OURS from './ours.js';
import { SAMPLE } from '/kit/english/sample.js';
const CAST = { ...LAB, ...OURS, ...Object.fromEntries(SAMPLE.map((p) => [p.id, p])) };
import { walker } from '/kit/english/walk.js';
import { LEN, WALKS } from './clip.mjs';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** list: one entry per picture: { T: film second to borrow, star: whose place to take (or at: [x, y, z]), who: cast name, style, dist, h, side, yaw, keep: names that stay }. Picture n is drawn at second n + 0.5. */
export function stage(filmFactory, list, before) {
  return async (cv, opts) => {
    if (before) before(LIT); const sc = await filmFactory(cv, opts), figs = new Map();
    const at = (n) => list[Math.max(0, Math.min(list.length - 1, n))];
    const walk = walker(WALKS), clip = !!list[0].clip, FACES = list[0].faces || [[0, 'happy']];
    const render = (t) => { const n = clip ? 0 : Math.floor(t), q = at(n), { i, local } = sc.shotAt(q.T), w = sc.world(i); w.caption = () => '';
      if (!w.lab) { w.lab = true; w.film = w.update.bind(w); w.update = (u) => { w.film(u); w.dress(); }; }
      w.dress = () => { const s = w.scene, C = w.C || {}, star = q.star && C[q.star], p = q.at ? V(...q.at) : star.group.position.clone(); if (q.move) p.add(V(...q.move));
        if (!q.before) for (const c of w.cards) if (!(q.keep || []).includes(c.name)) c.group.visible = false;
        if (!q.before) for (const o of s.children) if (typeof o.userData.update === 'function' && o.children.length >= 4 && o.children.length < 14 && o.children[0].isMesh) o.visible = false;
        if (!q.before) { const bx = new THREE.Box3(), c = V(0, 0, 0), z = V(0, 0, 0); s.updateMatrixWorld(true); for (const o of s.children) { if (!o.visible || o.isLight || o.isInstancedMesh || [...figs.values()].some((f) => f.group === o)) continue; bx.setFromObject(o); if (bx.isEmpty()) continue; bx.getCenter(c); bx.getSize(z); if (Math.hypot(c.x - p.x, c.z - p.z) < (q.clear ?? 1.15) && c.y - p.y > 0.55 && c.y - p.y < 2.6 && Math.max(z.x, z.y, z.z) < 1.7) o.visible = false; } }
        for (const f of figs.values()) f.group.visible = false; const key = `${q.before ? 'x' : q.who}|${q.style || 'glossy'}`; if (!figs.has(key)) { const f = new Figure({ ...CAST[q.who || 'VET'], style: q.style, ...(q.wear || {}) }); f.group.traverse((o) => (o.userData.keep = true)); figs.set(key, f); } const f = figs.get(key); s.add(f.group); f.group.visible = !q.before; f.group.position.copy(p); 
        const cam = w.camera, e = new THREE.Euler().setFromQuaternion(cam.quaternion, 'YXZ'), yaw = e.y + (q.yaw || 0), d = q.dist || 3.4, h = q.h ?? 1.25; cam.fov = q.fov || 40; const side = q.side || 0; cam.position.set(p.x + Math.sin(yaw) * d, p.y + h, p.z + Math.cos(yaw) * d); cam.lookAt(p.x + Math.cos(yaw) * side, p.y + (q.look ?? 0.98), p.z - Math.sin(yaw) * side); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
        if (clip) { const a = walk.at(t), R = V(Math.cos(yaw), 0, -Math.sin(yaw)), pan = [-3, -2, -1, 0, 1, 2, 3].reduce((m, k) => m + walk.body(t + k * 0.12) / 7, 0) * 0.8; cam.position.addScaledVector(R, pan); cam.updateMatrixWorld(true); f.group.position.copy(p).addScaledVector(R, a.x); p.copy(f.group.position); f.redraw({ turn: a.turn, gait: a.gait, expr: FACES.filter((k) => k[0] <= t).pop()[1] }); }
        if (q.step != null) { const a = walk.at(q.step); f.redraw({ turn: a.turn, gait: a.gait, ...(q.wear || {}) }); }
        const also = (q.also || []).map((o, j) => { const k = `also|${n}|${j}`; if (!figs.has(k)) { const g = new Figure({ ...CAST[o.who], ...(o.wear || {}) }); g.group.traverse((x) => (x.userData.keep = true)); figs.set(k, g); } const g = figs.get(k); s.add(g.group); g.group.visible = true; g.group.position.copy(p).add(V(Math.cos(yaw) * o.dx + Math.sin(yaw) * (o.dz || 0), 0, -Math.sin(yaw) * o.dx + Math.cos(yaw) * (o.dz || 0))); return g; });
        if (w.api?.light) w.api.light([p.x, p.z], q.shadow || 4.5, p.y); f.update(0); f.face(cam); if (clip) f.group.rotation.set(0, yaw, 0); f.light(w.sun, w.grade); for (const g of also) { g.update(0); g.face(cam); g.light(w.sun, w.grade); } if (q.before) for (const c of w.cards) { c.face(cam); c.light(w.sun, w.grade); } w.dof = { focus: d, strength: q.blur ?? 2.2 }; if (q.near) s.traverse((o) => { if (!o.isInstancedMesh || !o.count) return; const m = new THREE.Matrix4(), v = V(0, 0, 0), dir = cam.position.clone().sub(p).setY(0).normalize(); let ch = false; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); v.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld).sub(p); const f = v.dot(dir), sd = Math.abs(v.x * dir.z - v.z * dir.x); if (f > -0.25 && f < d && sd < q.near && v.y < 1.3) { m.makeScale(0, 0, 0); o.setMatrixAt(i, m); ch = true; } } if (ch) o.instanceMatrix.needsUpdate = true; }); };
      return sc.core.renderFrame(w, local, { blur: 'off' }); };
    return { ...sc, render, shots: sc.shots, core: sc.core, timing: () => ({ duration: clip ? LEN : list.length }), shotAt: (t) => ({ i: 0, local: t, shot: sc.shots[0] }) };
  };
}
