// The trace (27 Dec 2026, user: "we don't need a draft render at all"): every frame of the film is posed, nothing is drawn, and each thing in the picture is
// followed. It finds what the inspectors used to find in a rendered draft: things that appear, vanish, jump or change size in one frame, things that move with
// no hand on them, people who flip or jump, light that jumps. Runs in the render page (job 'trace'); called by inspector/onego.mjs.
// A scene may say: obj.userData.flies = 'why' (a bird, a thrown thing: may move without a hand), obj.userData.popOk = 'why' (a spark, a splash),
// obj.userData.isHand = true (a hand that is a mesh), obj.name (used in the report). Raw data only: the judging is in onego.mjs.
import * as THREE from 'three';
import { GRIPS } from './card.js';
const V = () => new THREE.Vector3(), ray = new THREE.Raycaster(), c0 = V(), p0 = V(), sc = V();
const FPS = 30;

export function traceRun(film, from, to) {          // frames [from, to) of the film
  const out = { from, to, events: [], moves: [], people: [], light: [] }; let prev = new Map(), prevW = null, prevCam = null, prevPeople = new Map(), prevLight = null, prevHands = [];
  const beatAt = (T) => { let i = film.shots.findIndex((s) => T >= s.from - 1e-6 && T < s.to - 1e-6); return i < 0 ? film.shots.length - 1 : i; };
  for (let k = from; k < to; k++) {
    const T = k / FPS, i = beatAt(T), w = film.world(i), t = T - film.shots[i].from; w.update(t); w.scene.updateMatrixWorld(true); const cam = w.camera; cam.updateMatrixWorld(true);
    const fresh = prevW && prevW.scene !== w.scene; if (fresh) { prev = new Map(); prevPeople = new Map(); prevLight = null; prevHands = []; }
    const cards = new Map(w.cards.map((c) => [c.group, c])), now = new Map(), hands = [], tan = Math.tan((cam.fov * Math.PI) / 360);
    const place = (p, r, C = cam) => { const q = p.clone().applyMatrix4(C.matrixWorldInverse), d = -q.z; if (d < 0.12) return null; const h = d * Math.tan((C.fov * Math.PI) / 360); return { x: q.x / h / C.aspect, y: q.y / h, r: r / h, d }; };
    const seen = (q) => q && Math.abs(q.x) < 1 + q.r / cam.aspect * 0.3 && Math.abs(q.y) < 1 + q.r * 0.3;
    // ---- hands: the drawn ones from the pose, and the meshes that say they are one
    for (const c of w.cards) { if (!c.group.visible) continue; const g = GRIPS[c.pose] || GRIPS.stand; for (const s of ['L', 'R']) if (g?.[s]) hands.push(c.pivot.localToWorld(new THREE.Vector3(g[s][0], g[s][1], 0.03))); for (const a of Object.values(c.arms || {})) if (a?.userData?.H) hands.push(a.userData.H.clone()); }
    // ---- everything drawn: one entry per mesh
    const walk = (o, card, hid) => {
      if (!o.visible) return; card = cards.get(o) || card; if (o.userData.isHand || o.name === 'fist') hands.push(o.getWorldPosition(V()));
      if ((o.isMesh || o.isSprite) && !o.isInstancedMesh && o.geometry && o.name !== 'card-shadow' && !(card && o === card.mesh) && !(card && o === card.contact)) {
        const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const m = o.material, op = Array.isArray(m) ? 1 : m ? (m.opacity ?? 1) : 1;
        if (g.boundingSphere && op > 0.25) { c0.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld); const s = o.matrixWorld.getMaxScaleOnAxis(), r = g.boundingSphere.radius * s; if (r > 0.004 && r < 12) now.set(o, { p: c0.clone(), r, s, card, m: Array.isArray(m) ? m[0] : m, hand: !!(o.userData.isHand || o.name === 'fist') }); }
      }
      for (const q of o.children) walk(q, card, hid);
    }; walk(w.scene, null, false);
    const block = (o, p) => { const d = p.clone().sub(cam.position), L = d.length(); ray.set(cam.position, d.normalize()); ray.camera = cam; ray.far = L - 0.12; let n = 0; for (const [q, e] of now) { if (q === o || e.r < 0.15 || e.m?.transparent) continue; let kin = false; for (let a = q; a; a = a.parent) if (a === topOf(o)) { kin = true; break; } if (!kin && ray.intersectObject(q, false).length) { n++; break; } } return n > 0; };
    const topOf = (o) => { let top = o; for (let a = o; a && a.parent; a = a.parent) { if (cards.has(a.parent) || a.parent === w.scene || w.cards.some((c) => c.pivot === a.parent)) { top = a; break; } top = a; } return top; };
    const who = (o) => { const n = []; for (let a = o; a; a = a.parent) if (a.name && a.name !== 'fist') n.push(a.name); return n[0] || ''; };
    const flag = (o, key) => { for (let a = o; a; a = a.parent) if (a.userData[key]) return a.userData[key]; return null; };
    if (prevCam && !fresh) {
      const ev = new Map(), add = (kind, o, e, q, extra = {}) => { const top = topOf(o), id = kind + top.uuid, a = ev.get(id), size = q.r; if (!a) ev.set(id, { kind, T: +T.toFixed(3), name: who(o), id: top.id, card: e.card?.name || '', x: +q.x.toFixed(2), y: +q.y.toFixed(2), size: +size.toFixed(3), parts: 1, o, p: e.p, ...extra }); else { a.parts++; if (size > a.size) Object.assign(a, { size: +size.toFixed(3), x: +q.x.toFixed(2), y: +q.y.toFixed(2), o, p: e.p }); } };
      for (const [o, e] of now) { if (e.hand) continue; const b = prev.get(o), q = place(e.p, e.r); if (!seen(q) || q.r < 0.012) continue;
        if (!b) { const old = place(e.p, e.r, prevCam); if (old && Math.abs(old.x) < 1 && Math.abs(old.y) < 1 && !flag(o, 'popOk')) add('appears', o, e, q); continue; }
        const u = place(b.p, b.r), mv = u ? Math.hypot((q.x - u.x) * cam.aspect, q.y - u.y) : 0, grow = Math.max(e.r / b.r, b.r / e.r);
        if (mv > 0.05 && mv > 0.5 * q.r && !flag(o, 'popOk')) add('jumps', o, e, q, { by: +mv.toFixed(3) }); if (grow > 1.35 && q.r > 0.02 && !flag(o, 'popOk')) add('changes size', o, e, q, { by: +grow.toFixed(2) });
        if (b.m !== e.m && q.r > 0.05 && !flag(o, 'popOk')) add('changes material', o, e, q); }
      for (const [o, e] of prev) { if (now.has(o) || e.hand) continue; const q = place(e.p, e.r); if (seen(q) && q.r > 0.012 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1 && !flag(o, 'popOk')) add('vanishes', o, e, q); }
      for (const a of ev.values()) { const hidden = a.size < 0.25 && block(a.o, a.p); delete a.o; delete a.p; if (!hidden) out.events.push(a); }
      // ---- things that move and the nearest hand: one entry per whole thing
      const tops = new Map(); for (const [o, e] of now) { if (e.hand) continue; const b = prev.get(o); if (!b) continue; const top = topOf(o), a = tops.get(top); if (!a || e.r > a.e.r) tops.set(top, { o, e, b }); }
      for (const [top, { o, e, b }] of tops) { if (e.r > 0.9 || flag(o, 'flies') || flag(o, 'popOk')) continue; const q = place(e.p, e.r); if (!seen(q) || q.r < 0.02) continue; const v = e.p.clone().sub(b.p).multiplyScalar(FPS), sp = v.length();
        let near = 9, hs = 0; for (const h of hands) { const g = h.distanceTo(e.p) - e.r; near = Math.min(near, g); if (g < 0.3 && prevHands.length) hs = Math.max(hs, Math.min(...prevHands.map((q) => q.distanceTo(h))) * FPS); } let body = 9; for (const c of w.cards) if (c.group.visible) { const h = c.headCenter(p0); body = Math.min(body, h.distanceTo(e.p) - c.headRadius() - e.r); }
        out.moves.push([k, top.id, who(o), e.card?.name || '', +sp.toFixed(2), +v.y.toFixed(2), +near.toFixed(2), +q.x.toFixed(2), +q.y.toFixed(2), +q.r.toFixed(3), +body.toFixed(2), +hs.toFixed(2)]); }
    }
    // ---- people: place, height, which way they face, face and pose
    const ppl = new Map(); for (const c of w.cards) { if (!c.group.visible) continue; const h = c.headCenter(V()).clone(), q = place(h, c.headRadius()); ppl.set(c, { h, q, pose: c.pose, expr: c.expr, back: !!(c.marks?.back || c.expr === 'back'), s: c.headRadius(), in: seen(q) && Math.abs(q.x) < 1 && Math.abs(q.y) < 1 }); }
    if (prevCam && !fresh) { for (const [c, a] of ppl) { const b = prevPeople.get(c); if (!a.in || a.q.r < 0.02) continue; const e = { T: +T.toFixed(3), name: c.name, x: +a.q.x.toFixed(2), y: +a.q.y.toFixed(2), size: +a.q.r.toFixed(3) };
        if (!b) { const o = place(a.h, a.s, prevCam); if (o && Math.abs(o.x) < 1 && Math.abs(o.y) < 1 && !block(c.mesh, a.h)) out.people.push({ kind: 'appears', ...e }); continue; }
        const u = place(b.h, b.s), mv = u ? Math.hypot((a.q.x - u.x) * cam.aspect, a.q.y - u.y) : 0; if (mv > 0.05) out.people.push({ kind: 'jumps', by: +mv.toFixed(3), ...e }); if (a.back !== b.back) out.people.push({ kind: 'flips front to back', ...e }); if (Math.max(a.s / b.s, b.s / a.s) > 1.15) out.people.push({ kind: 'changes size', ...e }); if (a.pose !== b.pose) out.people.push({ kind: 'pose', to: a.pose, was: b.pose, ...e }); }
      for (const [c, b] of prevPeople) if (b.in && b.q.r > 0.02 && !ppl.has(c)) { const o = place(b.h, b.s); if (o && Math.abs(o.x) < 1 && Math.abs(o.y) < 1 && !block(c.mesh, b.h)) out.people.push({ kind: 'vanishes', T: +T.toFixed(3), name: c.name, x: +o.x.toFixed(2), y: +o.y.toFixed(2), size: +b.q.r.toFixed(3) }); } }
    // ---- light: every lamp's strength and colour, the sun's direction, the fog
    const L = {}; w.scene.traverseVisible((o) => { if (o.isLight) { const c = o.color; L[o.id] = [c.r * o.intensity, c.g * o.intensity, c.b * o.intensity, ...(o.isDirectionalLight ? (() => { const d = o.position.clone().sub(o.target.position).normalize(); return [d.x, d.y, d.z]; })() : [0, 0, 0])]; } }); if (w.scene.fog) L.fog = [w.scene.fog.color.r, w.scene.fog.color.g, w.scene.fog.color.b, 0, 0, 0];
    if (prevLight && !fresh) { let d = 0; for (const id of new Set([...Object.keys(L), ...Object.keys(prevLight)])) { const a = L[id] || [0, 0, 0, 0, 0, 0], b = prevLight[id] || [0, 0, 0, 0, 0, 0], m = Math.max(0.3, ...a.slice(0, 3), ...b.slice(0, 3)); d = Math.max(d, ...a.map((v, j) => Math.abs(v - b[j]) / (j < 3 ? m : 1))); } if (d > 0.03) out.light.push([k, +d.toFixed(3)]); }
    prev = now; prevW = w; prevCam = cam.clone(); prevCam.matrixWorldInverse.copy(cam.matrixWorldInverse); prevPeople = ppl; prevLight = L; prevHands = hands;
  }
  return out;
}
