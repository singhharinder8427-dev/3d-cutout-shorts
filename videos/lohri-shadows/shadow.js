// What the fire throws on the courtyard: every person's own drawing, arms, legs and what they hold, sent from the flames through the body on to the ground and the four walls.
// It is real projection (one light, straight lines), drawn as soft dark cloth-like shapes a finger's width in front of the wall. Union only: a leg over a coat is not darker than the coat.
import * as THREE from 'three';
import { CARD_H, CARD_W, PX_M } from 'cutout';
import { canvasTex } from './tex.js';
import { V } from './base.js';
import { FIREY, WALL, WALLH } from './time.js';
const NX = 22, NY = 44, W0 = CARD_W * PX_M, H0 = CARD_H * PX_M;
export const LANE = 7.0;             // the white wall across the lane, seen only through the open gate
/** the point where light from L through p lands; back = a hair nearer to the light, by layer */
export function land(p, L, room = 'yard', back = 0) {
  const dx = p.x - L.x, dy = p.y - L.y, dz = p.z - L.z; let k = 40; if (dy < -1e-6) k = Math.min(k, (0.014 - L.y) / dy);
  if (room === 'yard') { const w = WALL - 0.014; if (dx > 1e-6) k = Math.min(k, (w - L.x) / dx); else if (dx < -1e-6) k = Math.min(k, (-w - L.x) / dx); if (dz > 1e-6) k = Math.min(k, (w - L.z) / dz); else if (dz < -1e-6) k = Math.min(k, (-w - L.z) / dz); }
  else if (dx < -1e-6) k = Math.min(k, (-LANE + 0.02 - L.x) / dx);
  k -= back / Math.max(0.2, Math.hypot(dx, dy, dz)); return V(L.x + dx * k, L.y + dy * k, L.z + dz * k);
}
const soft = () => canvasTex('strip', 32, 32, (c) => { const g = c.createLinearGradient(0, 0, 32, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.22, 'rgba(0,0,0,1)'); g.addColorStop(0.78, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); });
const dark = (map) => { const m = new THREE.MeshBasicMaterial({ map, color: '#000000', transparent: true, opacity: 0.86, side: THREE.DoubleSide, depthWrite: true, fog: false }); m.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vWp;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;'); s.fragmentShader = 'varying vec3 vWp;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `if (vWp.y > ${WALLH.toFixed(2)}) discard; if (diffuseColor.a * max(opacity, 0.76) < 0.3 * opacity) discard; diffuseColor.a = opacity * smoothstep(0.3, 0.75, diffuseColor.a / opacity); outgoingLight = vec3(0.012, 0.004, 0.012);\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'ls-shade'; m.blending = THREE.CustomBlending; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; return m; };
/** a round hand: a short ribbon that swells and closes */
export const blob = (q, r) => ({ pts: [-1, -0.8, -0.4, 0, 0.4, 0.8, 1].map((k) => q.clone().add(V(0, k * r, 0))), w: [0.12, 0.62, 0.93, 1, 0.93, 0.62, 0.12].map((k) => k * r * 1.1) });
const N = 1000;                      // strip corners per person
export class Shade {
  constructor(scene, name, layer) {
    this.layer = layer; const g = new THREE.PlaneGeometry(1, 1, NX, NY); this.uv0 = g.attributes.uv; this.body = new THREE.Mesh(g, dark(null)); this.strips = new THREE.Mesh(new THREE.BufferGeometry(), dark(soft()));
    this.sp = new Float32Array(N * 3); this.su = new Float32Array(N * 2); const ix = []; for (let i = 0; i < N / 4; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2);
    this.strips.geometry.setAttribute('position', new THREE.BufferAttribute(this.sp, 3)); this.strips.geometry.setAttribute('uv', new THREE.BufferAttribute(this.su, 2)); this.strips.geometry.setIndex(ix);
    for (const [i, m] of [this.body, this.strips].entries()) { m.frustumCulled = false; m.renderOrder = 2 - layer * 0.02 + i * 0.01; m.name = `shadow of ${name}`; m.userData.flies = m.userData.popOk = 'a shadow'; m.raycast = () => {}; scene.add(m); } this.show(false);
  }
  show(on) { this.body.visible = this.strips.visible = on; }
  /** at: {x, z} the feet, right: unit vector of the drawing's x, s size, tex the drawing, bend(x, y) -> [x, y] on the drawing in metres, strips [{ pts: [V...], w }], L the light, room, k darkness */
  set({ at, right, s, tex, bend, lean = 0, y0 = 0, strips = [], L = V(0, FIREY, 0), room = 'yard', k = 0.8 }) {
    this.show(true); if (this.body.material.map !== tex) { this.body.material.map = tex; this.body.material.needsUpdate = true; } this.body.material.opacity = this.strips.material.opacity = k;
    const p = this.body.geometry.attributes.position, off = 0.004 + this.layer * 0.0022, cl = Math.cos(lean), sl = Math.sin(lean), q = V(0, 0, 0); let n = 0;
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { let x = (i / NX - 0.5) * W0, y = (1 - j / NY) * H0; if (bend) [x, y] = bend(x, y); const X = (x * cl - y * sl) * s, Y = (x * sl + y * cl) * s + y0; q.set(at.x + right.x * X, Math.max(0.002, Y), at.z + right.z * X); const w = land(q, L, room, off); p.setXYZ(n++, w.x, w.y, w.z); } p.needsUpdate = true;
    // strips: each piece of a line becomes a flat ribbon across the light
    let c = 0; let nth = 0; const cap = (a, u, sd, w) => { for (const m of [-1, 1]) { const r = land(a.clone().addScaledVector(sd, m * w), L, room, off - 0.0007 - nth * 0.00006); this.sp.set([r.x, r.y, r.z], c * 3); this.su.set([m < 0 ? 0 : 1, u], c * 2); c++; } };
    for (const st of strips) { nth++; const wa = Array.isArray(st.w) ? st.w : null, w0 = wa ? 0 : st.w, Q = wa ? st.pts.slice() : st.pts.filter((e, i) => !i || e.distanceToSquared(st.pts[i - 1]) > 1e-7); if (Q.length < 2) continue; const e0 = Q[0].clone().sub(Q[1]).setLength(w0 * 0.8 + 1e-5), e1 = Q[Q.length - 1].clone().sub(Q[Q.length - 2]).setLength(w0 * 0.8 + 1e-5); Q[0] = Q[0].clone().add(e0); Q[Q.length - 1] = Q[Q.length - 1].clone().add(e1);
      const S = Q.map((q0, i) => { const d = Q[Math.min(Q.length - 1, i + 1)].clone().sub(Q[Math.max(0, i - 1)]); return d.cross(q0.clone().sub(L)).normalize(); }); for (let i = 1; i < S.length; i++) if (S[i].dot(S[i - 1]) < 0) S[i].negate();      // one ribbon, its pieces share their edges
      for (let i = 0; i + 1 < Q.length && c + 4 <= N; i++) { cap(Q[i], 0, S[i], wa ? wa[i] : w0); cap(Q[i + 1], 1, S[i + 1], wa ? wa[i + 1] : w0); } }
    this.sp.fill(0, c * 3); this.strips.geometry.attributes.position.needsUpdate = this.strips.geometry.attributes.uv.needsUpdate = true; this.strips.geometry.setDrawRange(0, (c / 4) * 6);
  }
}
