// The roadside car (from the Empty Crossroads Short). Nose toward +x, standing on y = 0.
import * as THREE from 'three';
import { blendKeepAlpha, chromeMaterial, merge, paintedTexture, roundedBox } from 'cutout';
import { box, clamp01, hash, M, SD, TAU, V } from './base.js';
export function bar(p, q, w = 0.06, d = w) { const A = V(...p), B = V(...q), dir = B.clone().sub(A), g = new THREE.BoxGeometry(w, dir.length(), d); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize())); return g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); }
const noRay = (m) => { m.raycast = () => {}; return m; };
export function steelMaterial(o = {}) { const t = paintedTexture('ec-steel', 256, 256, (ctx, w, h) => { ctx.save(); ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2, 0, 7); ctx.clip(); const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f6fbff'); g.addColorStop(0.36, '#b9cadb'); g.addColorStop(0.49, '#5d6674'); g.addColorStop(0.55, '#8c8a88'); g.addColorStop(0.8, '#d8ccbc'); g.addColorStop(1, '#efe2ce'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.ellipse(w * 0.34, h * 0.24, w * 0.2, h * 0.07, -0.6, 0, 7); ctx.fill(); ctx.restore(); }, { repeat: false }); return new THREE.MeshMatcapMaterial({ matcap: t, ...o }); }
let hubGeo = null;
export function hubcapGeo() {
  if (hubGeo) return hubGeo;
  const prof = [[0.0, 0.052], [0.045, 0.05], [0.062, 0.036], [0.07, 0.04], [0.115, 0.03], [0.128, 0.012], [0.165, 0.016], [0.182, 0.03], [0.196, 0.022], [0.2, 0.0]].reverse().map(([r, y]) => new THREE.Vector2(r, y));
  const parts = [new THREE.LatheGeometry(prof, 30).rotateX(Math.PI / 2)]; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; parts.push(new THREE.BoxGeometry(0.05, 0.016, 0.012).rotateZ(a).translate(Math.cos(a) * 0.095, Math.sin(a) * 0.095, 0.036)); }
  parts.push(new THREE.CircleGeometry(0.2, 24).rotateY(Math.PI)); hubGeo = merge(parts.map((g) => { const n = g.index ? g.toNonIndexed() : g; return n; })); return hubGeo;
}
const glassTex = () => paintedTexture('ec-glass', 256, 256, (ctx, w, h) => { ctx.clearRect(0, 0, w, h); ctx.fillStyle = 'rgba(205,232,255,0.2)'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.beginPath(); ctx.moveTo(w * 0.1, h); ctx.lineTo(w * 0.26, h); ctx.lineTo(w * 0.56, 0); ctx.lineTo(w * 0.4, 0); ctx.fill(); ctx.beginPath(); ctx.moveTo(w * 0.34, h); ctx.lineTo(w * 0.39, h); ctx.lineTo(w * 0.69, 0); ctx.lineTo(w * 0.64, 0); ctx.fill(); }, { repeat: false });
const glassM = () => blendKeepAlpha(new THREE.MeshBasicMaterial({ map: glassTex(), transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }));
function wheel(r = 0.42, wd = 0.27) {
  const g = new THREE.Group(), t = M(merge([new THREE.TorusGeometry(r * 0.76, r * 0.25, 10, 28).scale(1, 1, wd / (r * 0.5)), new THREE.CylinderGeometry(r * 0.72, r * 0.72, wd * 0.7, 24).rotateX(Math.PI / 2)]), SD('#1d1d22', { roughness: 0.95 })); g.add(t);
  const rim = M(new THREE.CylinderGeometry(r * 0.58, r * 0.58, wd * 0.86, 22).rotateX(Math.PI / 2), SD('#c9cdd4', { roughness: 0.4 })), caps = [1, -1].map((sd) => { const c = M(hubcapGeo(), steelMaterial()); c.scale.setScalar((r * 0.6) / 0.2); c.position.z = sd * wd * 0.42; if (sd < 0) c.rotation.y = Math.PI; g.add(c); return c; }); g.add(rim); g.userData.caps = caps; return g;
}
const PROFILES = {
  sedan: { L: 4.5, belt: 1.12, hood: 1.02, wx: [-1.36, 1.4], cab: [-1.35, 0.95, -0.95, 0.35], roof: 2.12, seat: -0.12, trunk: 1.04 },
  hatch: { L: 3.9, belt: 1.14, hood: 1.02, wx: [-1.2, 1.24], cab: [-1.72, 0.95, -1.25, 0.32], roof: 2.12, seat: -0.12, trunk: 1.14 },
  van: { L: 4.6, belt: 1.24, hood: 1.16, wx: [-1.42, 1.48], cab: [-2.12, 1.45, -2.05, 0.92], roof: 2.42, seat: 0.42, trunk: 1.24, panel: true },
  open: { L: 4.6, belt: 1.1, hood: 1.06, wx: [-1.42, 1.44], cab: [-1.05, 0.86, -1.0, 0.45], roof: 1.62, seat: -0.2, trunk: 1.06, open: true },
};
function sideShape(P) {
  const s = new THREE.Shape(), hL = P.L / 2, y0 = 0.36, R = 0.52, [wr, wf] = P.wx;
  s.moveTo(-hL + 0.06, y0 + 0.05); s.lineTo(wr - R, y0); s.absarc(wr, 0.42, R, Math.PI + 0.1, -0.1, true); s.lineTo(wf - R, y0); s.absarc(wf, 0.42, R, Math.PI + 0.1, -0.1, true); s.lineTo(hL - 0.08, y0 + 0.02);
  s.quadraticCurveTo(hL + 0.02, y0 + 0.06, hL, 0.62); s.lineTo(hL - 0.05, P.hood - 0.2); s.quadraticCurveTo(hL - 0.1, P.hood - 0.04, hL - 0.36, P.hood - 0.02);
  s.quadraticCurveTo(P.cab[1] + 0.5, P.hood + 0.05, P.cab[1], P.belt); s.lineTo(P.cab[0], P.belt); s.quadraticCurveTo(P.cab[0] - 0.4, P.trunk + 0.03, -hL + 0.2, P.trunk - 0.02); s.quadraticCurveTo(-hL, P.trunk - 0.06, -hL, P.trunk - 0.24); s.lineTo(-hL + 0.02, 0.62); s.closePath(); return s;
}
/** Push a crash dent into a body geometry: `dent` = [x, y, z, radius, depth, dirx, dirz] in car metres. */
function dentGeo(g, dents) { const n = g.clone(), p = n.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); for (const [dx, dy, dz, r, k, ux, uz] of dents) { const d = Math.hypot(x - dx, (y - dy) * 0.8, z - dz), f = Math.max(0, 1 - d / r); if (f > 0) { const w = f * f * (3 - 2 * f) * k * (0.75 + 0.5 * hash(Math.round(x * 9), Math.round(z * 9) + Math.round(y * 9) * 7)); x += ux * w; z += uz * w; y += 0.2 * w * (hash(Math.round(x * 7), Math.round(z * 7)) - 0.35); } } p.setXYZ(i, x, y, z); } n.computeVertexNormals(); return n; }
/**
 * A car, nose toward +x, standing on y = 0. userData: body (pitch/roll it), front/rear wheel groups, seat [x, y, z] for the driver card (z on the
 * left, -z), roll(distance, steer), crash(k 0|1) swaps in the dented body, loses a hubcap and pops the bonnet.
 */
export function car({ kind = 'sedan', color = '#2f7fd6', color2 = '#fff6e4', dents = [[2.2, 0.8, 0, 1.6, 0.62, -1, 0]], lostCap = 0 } = {}) {
  const P = PROFILES[kind], g = new THREE.Group(), body = new THREE.Group(), HW = 0.9; g.name = 'car'; g.add(body);
  const paint = SD(color, { roughness: 0.3, metalness: 0.12 }), two = SD(color2, { roughness: 0.35, metalness: 0.08 }), chrome = chromeMaterial(), dark = SD('#1a1b21', { roughness: 0.8 }), trim = SD('#34343c', { roughness: 0.6 }), seatM = SD('#7a4a34', { roughness: 0.8 });
  const shell = new THREE.ExtrudeGeometry(sideShape(P), { depth: HW * 2 - 0.24, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.085, bevelSegments: 4, curveSegments: 14 }).translate(0, 0, -(HW - 0.12)); shell.computeVertexNormals();
  const b0 = M(shell, paint), b1 = M(dentGeo(shell, dents), paint); b1.visible = false; body.add(b0, b1);
  // wheel wells, floor, seats, dash
  body.add(M(merge(P.wx.map((x) => new THREE.CylinderGeometry(0.5, 0.5, 1.5, 20).rotateX(Math.PI / 2).translate(x, 0.44, 0))), dark, false));
  body.add(M(box(P.cab[1] - P.cab[0] - 0.2, 0.05, 1.62, (P.cab[0] + P.cab[1]) / 2, P.belt + 0.075, 0), trim, false));
  const L = [], add = (mat, geo, cast = true) => body.add(M(geo, mat, cast));
  add(seatM, merge([-0.42, 0.42].map((z) => roundedBox(0.16, 0.3, 0.56, 0.06).translate(P.seat - 0.36, P.belt + 0.14, z))));
  add(trim, roundedBox(0.3, 0.16, 1.6, 0.06).translate(P.cab[1] - 0.28, P.belt + 0.14, 0)); add(dark, new THREE.TorusGeometry(0.19, 0.022, 8, 24).rotateY(Math.PI / 2).rotateZ(0.45).translate(P.cab[1] - 0.52, P.belt + 0.24, -0.42));
  // bumpers, grille, lamps, plates, handles, side strip
  const hL = P.L / 2, bf = M(merge([roundedBox(0.1, 0.13, 1.8, 0.045).translate(hL + 0.14, 0.52, 0), box(0.12, 0.1, 0.1, hL + 0.08, 0.52, -0.5), box(0.12, 0.1, 0.1, hL + 0.08, 0.52, 0.5)]), chrome), br = M(merge([roundedBox(0.1, 0.13, 1.8, 0.045).translate(-hL - 0.14, 0.55, 0), box(0.12, 0.1, 0.1, -hL - 0.08, 0.55, -0.5), box(0.12, 0.1, 0.1, -hL - 0.08, 0.55, 0.5)]), chrome); body.add(bf, br);
  add(chrome, merge([box(0.05, 0.028, 0.96, hL + 0.1, 0.71, 0), box(0.05, 0.028, 0.96, hL + 0.1, 0.77, 0), box(0.05, 0.028, 0.96, hL + 0.1, 0.83, 0), box(P.L * 0.84, 0.035, 0.03, 0, 0.78, HW + 0.07), box(P.L * 0.84, 0.035, 0.03, 0, 0.78, -HW - 0.07), ...[-1, 1].map((k) => box(0.16, 0.035, 0.05, P.cab[0] + 1.1, 0.98, k * (HW + 0.07)))])); add(dark, box(0.06, 0.22, 1.0, hL + 0.065, 0.77, 0));
  const lamp = (x, y, z, r, c, e, dir) => { const m = M(new THREE.SphereGeometry(r, 16, 10).scale(0.45, 1, 1).translate(x, y, z), SD(c, { emissive: e, emissiveIntensity: 0.55, roughness: 0.25 }), false); body.add(m, M(new THREE.TorusGeometry(r * 1.06, 0.022, 8, 22).rotateY(Math.PI / 2).translate(x, y, z), chrome, false)); void dir; return m; };
  const lamps = [-0.64, 0.64].map((z) => lamp(hL + 0.075, 0.79, z, 0.135, '#fff7dc', '#fff0c0')); [-0.68, 0.68].forEach((z) => lamp(-hL - 0.085, 0.82, z, 0.1, '#d8281c', '#c01810'));
  add(two, merge([box(0.02, 0.13, 0.42, -hL - 0.1, 0.74, 0), box(0.02, 0.12, 0.38, hL + 0.2, 0.52, 0)]), false);
  // door seams
  add(trim, merge([-1, 1].flatMap((k) => [box(0.018, P.belt - 0.5, 0.02, P.cab[1] - 0.28, (P.belt + 0.5) / 2, k * (HW + 0.004)), box(0.018, P.belt - 0.5, 0.02, P.cab[1] - 1.42, (P.belt + 0.5) / 2, k * (HW + 0.004))])), false);
  // cabin: roof, pillars, glass
  const [x0, x1, r0, r1] = P.cab, yb = P.belt + 0.06, yr = P.roof, zb = HW - 0.07, zr = P.open ? HW - 0.12 : HW - 0.19, pil = [];
  const quad = (a, b, c, d) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); q.computeVertexNormals(); q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); return q; };
  if (P.open) {
    for (const k of [-1, 1]) pil.push(bar([x1, yb, k * zb], [r1 + 0.1, yr, k * zr], 0.05)); pil.push(bar([r1 + 0.1, yr, -zr - 0.02], [r1 + 0.1, yr, zr + 0.02], 0.05)); add(chrome, merge(pil)); body.add(noRay(M(quad([x1, yb, -zb], [x1, yb, zb], [r1 + 0.1, yr, zr], [r1 + 0.1, yr, -zr]), glassM(), false, false)));
    add(seatM, roundedBox(0.22, 0.26, 1.5, 0.08).translate(P.cab[0] + 0.12, P.belt + 0.14, 0));
  } else {
    const mid = kind === 'van' ? 0.05 : -0.42; for (const k of [-1, 1]) { pil.push(bar([x1, yb, k * zb], [r1, yr - 0.04, k * zr], 0.085), bar([x0, yb, k * zb], [r0, yr - 0.04, k * zr], 0.1), bar([mid, yb, k * zb], [mid, yr - 0.04, k * zr], 0.075)); }
    pil.push(bar([r1, yr - 0.05, -zr], [r1, yr - 0.05, zr], 0.09), bar([r0, yr - 0.05, -zr], [r0, yr - 0.05, zr], 0.09)); add(kind === 'van' ? two : paint, merge(pil)); add(two, roundedBox(r1 - r0 + 0.16, 0.11, zr * 2 + 0.14, 0.05).translate((r0 + r1) / 2, yr, 0));
    const gl = [quad([x1, yb, -zb], [x1, yb, zb], [r1, yr - 0.05, zr], [r1, yr - 0.05, -zr]), quad([x0, yb, zb], [x0, yb, -zb], [r0, yr - 0.05, -zr], [r0, yr - 0.05, zr])];
    for (const k of [-1, 1]) if (!P.panel) gl.push(quad([x0, yb, k * zb], [x1, yb, k * zb], [r1, yr - 0.05, k * zr], [r0, yr - 0.05, k * zr])); else { gl.push(quad([mid, yb, k * zb], [x1, yb, k * zb], [r1, yr - 0.05, k * zr], [mid, yr - 0.05, k * zr])); const pn = quad([x0, yb, k * zb], [mid, yb, k * zb], [mid, yr - 0.05, k * zr], [r0, yr - 0.05, k * zr]); const pm = SD(color2, { roughness: 0.35, side: THREE.DoubleSide }); body.add(M(pn, pm)); }
    body.add(noRay(M(merge(gl), glassM(), false, false)));
  }
  // bonnet that pops open after a crash
  const bon = new THREE.Group(); bon.position.set(P.cab[1] + 0.12, P.hood + 0.02, 0); bon.add(M(roundedBox(hL - P.cab[1] - 0.42, 0.05, 1.5, 0.025).translate((hL - P.cab[1] - 0.42) / 2, 0.045, 0), paint)); bon.visible = false; body.add(bon);
  const wheels = P.wx.flatMap((x, i) => [-1, 1].map((k) => { const a = new THREE.Group(), w = wheel(); a.position.set(x, 0.42, k * (HW - 0.09)); a.add(w); a.userData = { w, front: i === 1 }; g.add(a); return a; }));
  Object.assign(g.userData, { body, wheels, seat: [P.seat, P.open ? 0.34 : 0.3 + (P.roof - 2.12), -0.42], P, belt: P.belt,
    roll: (d, steer = 0) => { for (const a of wheels) { a.userData.w.rotation.z = -d / 0.42; a.rotation.y = a.userData.front ? steer : 0; } },
    crash: (k, hood = 0.62) => { b0.visible = !k; b1.visible = !!k; bon.visible = !!k; bon.rotation.z = k ? hood : 0; bf.position.set(k ? -0.34 : 0, k ? -0.12 : 0, 0); bf.rotation.x = k ? 0.12 : 0; bf.rotation.y = k ? 0.07 : 0; lamps[lostCap % 2].visible = !k; const c = wheels[2 + (lostCap % 2)].userData.w.userData.caps; c[0].visible = c[1].visible = !k; } });
  void L; return g;
}

