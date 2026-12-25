// QA by arithmetic (20 Dec 2026): numbers instead of eyeballing. Runs inside the render page (tools/page.html, job 'qa').
// qaBeat(sc, i)   geometry metrics for shot i sampled every `step` s: framing, occlusion, camera clearance and motion, feet, head overlap,
//                 focus objects in frame, the shot's own story assertions. No pixels needed.
// qaPixels(sc,i,t) renders one frame and measures it: the dominant-colour share (an empty frame), the brightness of each face and of
//                 animals (navy-dark subjects), the share of busy (non-flat) pixels.
// A shot's World may declare: w.focus = [{ name, obj|fn, times: [local s], minArea }], w.asserts = [{ name, fn(t, w) → bool }],
// w.keyTimes = [local s of key words the camera must react to].
import * as THREE from 'three';
import { framing } from './core.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ray = new THREE.Raycaster();
const q4 = (a) => Math.round(a * 1000) / 1000;

function cardSet(w) { return new Set(w.cards.map((c) => c.group)); }
function inCards(o, set) { for (let p = o; p; p = p.parent) if (set.has(p)) return true; return false; }
/** Opaque, non-instanced meshes with real volume: what the camera can hit or sit inside. */
function solidsOf(w) {
  const cs = cardSet(w), out = [];
  w.scene.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || !o.visible || !o.geometry || inCards(o, cs)) return;
    const m = o.material; if (!m || Array.isArray(m) || m.transparent || m.opacity < 1 || m.fog === false) return;
    out.push(o);
  });
  return out;
}
const boxOf = (o) => new THREE.Box3().setFromObject(o);
function isVolume(b) { const s = b.getSize(V3()); return Math.min(s.x, s.y, s.z) > 0.25 && Math.max(s.x, s.y, s.z) < 300; }
function firstHit(from, dir, objs, maxD = 1e4) { ray.set(from, dir.clone().normalize()); ray.far = maxD; const h = ray.intersectObjects(objs, false); return h.length ? h[0] : null; }

const ndc = (p, cam) => { const v = p.clone().project(cam); return { x: v.x, y: v.y, z: v.z }; };
function headRect(c, cam) {
  const hc = c.headCenter(V3()), r = c.headRadius(), right = V3().setFromMatrixColumn(cam.matrixWorld, 0).setY(0).normalize();
  const t = ndc(hc.clone().add(V3(0, r, 0)), cam), b = ndc(hc.clone().add(V3(0, -r, 0)), cam), l = ndc(hc.clone().addScaledVector(right, -r), cam), rr = ndc(hc.clone().addScaledVector(right, r), cam);
  const front = hc.clone().sub(cam.position).dot(cam.getWorldDirection(V3())) > 0.3;
  return { x0: Math.min(l.x, rr.x), x1: Math.max(l.x, rr.x), y0: Math.min(t.y, b.y), y1: Math.max(t.y, b.y), front, hc, r };
}
function overlapFrac(a, b) { const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); if (w <= 0 || h <= 0) return 0; return (w * h) / Math.max(1e-6, Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0))); }
function objBox(spec) { const o = typeof spec.obj === 'function' ? spec.obj() : spec.obj; return o ? boxOf(o) : null; }
function projectBox(b, cam) {
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9, behind = 0;
  for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const p = V3(x, y, z), cz = p.clone().sub(cam.position).dot(cam.getWorldDirection(V3())); if (cz < 0.2) { behind++; continue; } const n = ndc(p, cam); x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y0 = Math.min(y0, n.y); y1 = Math.max(y1, n.y); }
  if (behind === 8 || x0 > x1) return null;
  const cx0 = Math.max(-1, x0), cx1 = Math.min(1, x1), cy0 = Math.max(-1, y0), cy1 = Math.min(1, y1);
  const area = Math.max(0, cx1 - cx0) * Math.max(0, cy1 - cy0) / 4, full = (x1 - x0) * (y1 - y0) / 4;
  return { area, inside: full > 0 ? area / full : 0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

/** A height field or a long bent pipe fills only part of its box (userData.terrain): the lens is inside it only when its surface is above the lens. */
function underSurface(pos, o) { const h = firstHit(V3(pos.x, pos.y + 80, pos.z), V3(0, -1, 0), [o], 200); return !!h && h.point.y > pos.y - 0.05; }
/** Geometry metrics for shot i. */
export function qaBeat(sc, i, opts = {}) {
  const step = opts.step ?? 0.1;
  const shot = sc.shots[i], w = sc.world(i), len = shot.to - shot.from, wide = shot.size === 'wide';
  const solids = solidsOf(w), inst = []; w.scene.traverse((o) => { if (o.isInstancedMesh && o.visible && !o.userData.openings && o.count > 0 && o.count <= 80 && o.geometry) { o.geometry.computeBoundingBox(); inst.push(o); } });
  const m = { beat: i + 1, from: +shot.from.toFixed(2), len: +len.toFixed(2), wide, samples: 0, framing: {}, cam: {}, clip: { inside: 0, minClear: 99 }, feet: { maxFloat: -9, minGap: 9, cards: {} }, overlapMax: 0, headMin: 9, headMax: 0, focus: [], asserts: {}, keyHits: [], speeds: [] };
  const edge = 0.4;                                   // framing, clearance and feet are judged away from the hidden moves at each end
  let prevPos = null, prevDir = null, staticRun = 0, staticMax = 0, peak = 0;
  const speeds = [], angs = [], times = [];
  const stepN = Math.max(1, Math.round(len / step));
  for (let k = 0; k <= stepN; k++) {
    const t = Math.min(len, k * (len / stepN)); w.update(t); w.scene.updateMatrixWorld(true);
    const cam = w.camera, pos = cam.getWorldPosition(V3()), dir = cam.getWorldDirection(V3());
    if (prevPos) {
      const dt = len / stepN, sp = pos.distanceTo(prevPos) / dt, an = (dir.angleTo(prevDir) * 180 / Math.PI) / dt;
      speeds.push(sp); angs.push(an); times.push(t); peak = Math.max(peak, sp);
      if (sp < 0.12 && an < 1.5) { staticRun += dt; staticMax = Math.max(staticMax, staticRun); } else staticRun = 0;
    }
    prevPos = pos; prevDir = dir;
    if (k === 0) m.cam.start = { pos: pos.toArray().map(q4), dir: dir.toArray().map(q4) };
    if (k === stepN) m.cam.end = { pos: pos.toArray().map(q4), dir: dir.toArray().map(q4) };
    const inner = t >= edge && t <= len - edge;
    m.samples++;
    // story assertions, every sample
    for (const a of w.asserts || []) { let ok = true; try { ok = !!a.fn(t, w); } catch (e) { ok = false; } const r = (m.asserts[a.name] ||= { ok: 0, bad: 0 }); ok ? r.ok++ : r.bad++; }
    if (!inner) continue;
    // framing (the kit's own audit) on inner samples
    const panning = angs.length && (angs[angs.length - 1] > (opts.panDeg ?? 25) || speeds[speeds.length - 1] > (opts.moveMs ?? 8));      // a fast pan is a move, not a held framing (motion blur hides it)
    for (const p of panning ? [] : framing(w)) { if (p.issue === 'small' && wide) continue; if (p.issue === 'no-person') continue; if (wide && /^(sol|col|dw-soldier)/.test(p.name || '')) continue; m.framing[p.issue] = (m.framing[p.issue] || 0) + 1; const wk = (m.who ||= {}); const edge = p.head ? (p.head.top < 0 ? ' top' : p.head.left < 0 ? ' left' : p.head.right > 1 ? ' right' : '') : ''; const kk = p.issue + ':' + (p.name || '*') + edge; wk[kk] = (wk[kk] || 0) + 1; (m.whoH ||= {})[kk] ||= p.head; if (!(m.whoD ||= {})[kk]) { const cc = w.cards.find((x) => x.name === p.name || x.look?.id === p.name); m.whoD[kk] = { cam: pos.toArray().map((v) => +v.toFixed(2)), dir: dir.toArray().map((v) => +v.toFixed(2)), card: cc ? cc.group.position.toArray().map((v) => +v.toFixed(2)) : null }; } (m.whoT ||= {})[kk] = [...((m.whoT || {})[kk] || []), +t.toFixed(2)].slice(0, 8); }
    // heads: size, overlap
    const rects = w.cards.filter((c) => c.group.visible && !c.extra && !(wide && /^(sol|col|dw-soldier)/.test(c.name || ''))).map((c) => ({ c, r: headRect(c, cam) })).filter((x) => x.r.front && x.r.x1 > -1 && x.r.x0 < 1 && x.r.y1 > -1 && x.r.y0 < 1);
    for (const { r } of rects) { const h = (r.y1 - r.y0) / 2; m.headMin = Math.min(m.headMin, h); m.headMax = Math.max(m.headMax, h); }
    for (let a = 0; a < rects.length; a++) for (let b = a + 1; b < rects.length; b++) m.overlapMax = Math.max(m.overlapMax, overlapFrac(rects[a].r, rects[b].r));
    // camera clearance and being inside solid geometry
    for (const o of solids) { const b = boxOf(o); if (isVolume(b) && !o.userData.openings && b.containsPoint(pos) && (!o.userData.terrain || underSurface(pos, o))) { m.clip.inside++; const c = b.getCenter(V3()), z = b.getSize(V3()); const kk = `${o.geometry.type}@${c.x.toFixed(0)},${c.y.toFixed(0)},${c.z.toFixed(0)} size ${z.x.toFixed(1)}x${z.y.toFixed(1)}x${z.z.toFixed(1)}`; (m.clipWho ||= {})[kk] = (m.clipWho[kk] || 0) + 1; break; } }
    for (const o of inst) { const gb = o.geometry.boundingBox, mx = new THREE.Matrix4(), bx = new THREE.Box3(); let hit = false; for (let k = 0; k < o.count && !hit; k++) { o.getMatrixAt(k, mx); bx.copy(gb).applyMatrix4(mx.premultiply(o.matrixWorld)); if (bx.containsPoint(pos)) hit = true; } if (hit) { m.clip.inside++; const kk = `instanced ${o.geometry.type} (tree/hay)`; (m.clipWho ||= {})[kk] = (m.clipWho[kk] || 0) + 1; break; } }
    let clear = 99; let near = null; for (const d of [V3(1, 0, 0), V3(-1, 0, 0), V3(0, 1, 0), V3(0, -1, 0), V3(0, 0, 1), V3(0, 0, -1), dir]) { const h = firstHit(pos, d, solids, 3); if (h && h.distance < clear) { clear = h.distance; near = h.object; } }
    if (near && clear < 0.22) { const c = boxOf(near).getCenter(V3()); const kk = `${near.geometry.type}@${c.x.toFixed(0)},${c.y.toFixed(0)},${c.z.toFixed(0)} d=${clear.toFixed(2)}`; (m.clipWho ||= {})[kk] = (m.clipWho[kk] || 0) + 1; }
    m.clip.minClear = Math.min(m.clip.minClear, clear);
    // feet: gap between each card's feet and the support below it
    for (const c of w.cards) {
      if (!c.group.visible) continue;
      const p = c.group.position, others = solids;
      const h = firstHit(V3(p.x, p.y + 0.6, p.z), V3(0, -1, 0), others, 6), ground = h ? h.point.y : 0, gap = p.y - ground;
      const f = (m.feet.cards[c.name || c.look?.id || 'card'] ||= { max: -9, min: 9 }); f.max = Math.max(f.max, gap); f.min = Math.min(f.min, gap);
      if (!c.behind) { m.feet.maxFloat = Math.max(m.feet.maxFloat, gap); m.feet.minGap = Math.min(m.feet.minGap, gap); }
    }
  }
  // focus objects: projected area and position at their declared times
  for (const f of w.focus || []) for (const t of f.times || [len * 0.5]) {
    w.update(Math.min(len, Math.max(0, t))); w.scene.updateMatrixWorld(true);
    const b = objBox(f), p = b && projectBox(b, w.camera);
    m.focus.push({ name: f.name, t: q4(t), area: p ? q4(p.area) : 0, inside: p ? q4(p.inside) : 0, cx: p ? q4(p.cx) : 9, cy: p ? q4(p.cy) : 9, need: f.minArea ?? 0.015 });
  }
  // camera dynamics
  const mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);
  m.cam.staticMax = q4(staticMax); m.cam.peakSpeed = q4(peak); m.cam.meanSpeed = q4(mean(speeds)); m.cam.peakAng = q4(Math.max(0, ...angs));
  const dt = len / stepN;
  m.cam.perSecond = []; for (let s = 0; s < Math.min(4, Math.floor(len)); s++) { let d = 0, a = 0; times.forEach((t, k) => { if (t > s && t <= s + 1) { d += speeds[k] * dt; a += angs[k] * dt; } }); m.cam.perSecond.push({ m: q4(d), deg: q4(a) }); }
  // key words: a camera event (speed or turn peak) within [t-0.55, t+0.1] of each, and the time of the nearest settle after it
  for (const kt of w.keyTimes || []) {
    let ev = 0; times.forEach((t, k) => { if (t >= kt - 0.55 && t <= kt + 0.1) ev = Math.max(ev, speeds[k] / 1.0, angs[k] / 15); });
    let settle = null; for (let k = 0; k < times.length; k++) if (times[k] >= kt - 0.6 && speeds[k] < 0.25 * Math.max(0.5, peak) && angs[k] < 4) { settle = times[k]; break; }
    m.keyHits.push({ t: q4(kt), event: q4(ev), settle: settle === null ? null : q4(settle - kt) });
  }
  m.needs = (w.pixelNeeds || []).map((n) => ({ ...n }));
  m.speeds = speeds.map(q4);
  return m;
}

/** Pixel metrics of the frame at shot i, local time t. */
export function qaPixels(sc, i, t, W = 1080, H = 1920) {
  const shot = sc.shots[i], w = sc.world(i), r = sc.render(shot.from + t), px = r.pixels;
  w.update(t); w.scene.updateMatrixWorld(true);
  const luma = (o) => 0.2126 * px[o] + 0.7152 * px[o + 1] + 0.0722 * px[o + 2];
  const hist = new Map(); let n = 0, busy = 0;
  for (let y = 4; y < H - 4; y += 6) for (let x = 4; x < W - 4; x += 6) {
    const o = (y * W + x) * 4, key = ((px[o] >> 4) << 8) | ((px[o + 1] >> 4) << 4) | (px[o + 2] >> 4); hist.set(key, (hist.get(key) || 0) + 1); n++;
    const o2 = (y * W + x + 6) * 4, o3 = ((y + 6) * W + x) * 4; if (Math.abs(luma(o) - luma(o2)) + Math.abs(luma(o) - luma(o3)) > 10) busy++;
  }
  let wat = 0; for (let y = 4; y < H - 4; y += 6) for (let x = 4; x < W - 4; x += 6) { const o = (y * W + x) * 4, r = px[o], g = px[o + 1], b = px[o + 2]; if (Math.abs(g - b) < 32 && g > r + 35 && b > r + 35) wat++; }
  const top = Math.max(...hist.values()) / n, out = { t: +t.toFixed(2), dominant: q4(top), busy: q4(busy / n), water: q4(wat / n), heads: [], animals: [] };
  const regionStats = (x0, x1, y0, y1, pct = false) => {
    const ax = Math.max(0, Math.floor((x0 * 0.5 + 0.5) * W)), bx = Math.min(W - 1, Math.floor((x1 * 0.5 + 0.5) * W)), ay = Math.max(0, Math.floor((y0 * 0.5 + 0.5) * H)), by = Math.min(H - 1, Math.floor((y1 * 0.5 + 0.5) * H));
    const L = []; for (let y = ay; y <= by; y += 3) for (let x = ax; x <= bx; x += 3) { const o = (y * W + x) * 4; L.push([luma(o), px[o], px[o + 2], px[o + 1]]); }
    if (!L.length) return null; if (pct) { L.sort((p, q) => p[0] - q[0]); L.splice(0, Math.floor(L.length * 0.5)); }      // the lit half of the region: shading bands do not count as "dark"
    let s = 0, rr = 0, bb = 0, gg = 0; for (const [l, r, b, g] of L) { s += l; rr += r; bb += b; gg += g; }
    const c = L.length, R = rr / c, B = bb / c, G = gg / c, mx = Math.max(R, G, B), mn = Math.min(R, G, B); return { luma: q4(s / c / 255), blueRed: q4((bb + 1) / (rr + 1)), sat: q4(mx ? (mx - mn) / mx : 0), px: c, rgb: [Math.round(R), Math.round(G), Math.round(B)] };
  };
  for (const c of w.cards) { if (!c.group.visible || c.extra) continue; const h = headRect(c, w.camera); if (!h.front || h.x1 < -1 || h.x0 > 1 || h.y1 < -1 || h.y0 > 1) continue; const cx = (h.x0 + h.x1) / 2, cy = (h.y0 + h.y1) / 2, rx = (h.x1 - h.x0) * 0.22, ry = (h.y1 - h.y0) * 0.22; const s = regionStats(cx - rx, cx + rx, cy - ry, cy + ry); if (s && s.px > 60) out.heads.push({ name: c.name, ...s, crowd: /^(sol|col|dw-soldier)/.test(c.name || '') }); }
  w.scene.traverse((o) => {
    if (o.name !== 'horse' && o.name !== 'lion' && o.name !== 'cow') return; const tor = o.userData.torso; if (!tor) return;
    const c = tor.localToWorld(V3(o.name === 'horse' ? -0.6 : -0.45, 0.32, 0)), n = ndc(c, w.camera), dz = c.clone().sub(w.camera.position).dot(w.camera.getWorldDirection(V3())); if (dz < 0.3 || Math.abs(n.x) > 0.95 || Math.abs(n.y) > 0.95 || c.y < 0.45) return;   // (an animal sunk in the flood shows water, not coat)
    const rr = Math.min(0.06, 0.5 / Math.max(1, dz)), s = regionStats(n.x - rr, n.x + rr, n.y - rr * 0.6, n.y + rr * 0.6); if (s) out.animals.push({ name: o.name, ...s });
  });
  return out;
}

/** Static anatomy ratios of a horse built by props.horse (a group with userData.measure). */
export function qaAnatomy(horseFactory) { const h = horseFactory(); return h.userData.measure ? h.userData.measure() : null; }
