// Snow, rock, mountains, sky, the river, trees. Everything is a pure function of film time.
import * as THREE from 'three';
import { barkMat, blendKeepAlpha, cloudSprites, colorTex, fbm, foliageMat, makeSky, merge, normalTex, paintedTexture, pineBranchTex, plant, realPine, ridged } from 'cutout';
import { clamp01, hash, lerp, M, mix3, noRay, rgb, SD, sm, TAU, V, W } from './base.js';
import { camAt, FOOT, HOUSES_N, landY, PATCH, S } from './map.js';
import { WX } from './shade.js';

export const keep = (m) => { m.frustumCulled = false; m.userData.openings = m.userData.keep = true; m.boundingSphere = new THREE.Sphere(V(0, 0, 0), 900); return noRay(m); };
const snowTex = () => colorTex('ss-snow', 512, 512, (u, v, x, y) => { const n = fbm(u * 7, v * 7, 801, 4), f = fbm(u * 50, v * 50, 803, 2); let c = mix3([222, 233, 246], [250, 252, 255], n); c = mix3(c, [206, 222, 242], 0.5 * sm(0.6, 0.8, f)); if (hash(x, y) > 0.9988) c = [255, 255, 255]; return c; });
const rockTex = () => colorTex('ss-rock', 512, 512, (u, v) => { const n = fbm(u * 6, v * 9, 811, 5), s = ridged(u * 5, v * 11, 813, 4); let c = mix3(rgb('#3c4658'), rgb('#76839a'), n); return mix3(c, rgb('#262e3e'), 0.7 * sm(0.72, 0.92, s)); });
const paveTex = () => colorTex('ss-pave', 512, 512, (u, v) => { const r = Math.floor(v * 16), uu = u * 10 + (r % 2) * 0.5, cx = uu - Math.floor(uu), cy = v * 16 - r, e = Math.min(cx, 1 - cx) * 1.6, g = Math.min(cy, 1 - cy), id = hash(Math.floor(uu), r), n = fbm(u * 40, v * 40, 821, 3); let c = mix3(rgb('#5d6b80'), rgb('#8796ab'), 0.6 * id + 0.4 * n); c = mix3(c, rgb('#d8e4f2'), sm(0.14, 0.05, Math.min(e, g))); return c; });
const snowN = () => normalTex('ss-snow-n', 512, (u, v) => 0.6 * fbm(u * 9, v * 9, 831, 4) + 0.3 * fbm(u * 34, v * 34, 833, 3), 5);
/** Snow, rock and paving blended by vertex weights (splat: rock, paving, path); snow sparkles. */
export function snowMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, metalness: 0, normalMap: snowN(), normalScale: new THREE.Vector2(0.7, 0.7) }), u = { tS: { value: snowTex() }, tR: { value: rockTex() }, tP: { value: paveTex() } };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = 'attribute vec3 splat; varying vec3 vS; varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vS = splat; vW = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = 'uniform sampler2D tS, tR, tP; varying vec3 vS; varying vec3 vW;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec3 s1 = texture2D(tS, vW.xz * 0.19).rgb, s2 = texture2D(tS, vW.xz * 0.043 + 0.3).rgb, ss = mix(s1, s2, 0.45); vec3 rr = texture2D(tR, vec2(vW.x + vW.z * 0.4, vW.y) * 0.13).rgb, pp = texture2D(tP, vW.xz * 0.22).rgb;
      float wr = smoothstep(0.35, 0.62, vS.x + (rr.r - 0.4) * 0.7 - (s1.r - 0.9) * 1.2), wp = smoothstep(0.35, 0.75, vS.y + (s1.r - 0.91) * 3.2); vec3 cc = mix(ss, rr, wr); cc = mix(cc, pp, wp * 0.85); cc *= 1.0 - 0.13 * vS.z; diffuseColor.rgb *= cc;`); }; return m;
}
function terrain(xs, zs, f, splat, mat) {
  const nx = xs.length, nz = zs.length, p = new Float32Array(nx * nz * 3), sp = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2), id = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 3; p[k] = xs[i]; p[k + 1] = f(xs[i], zs[j]); p[k + 2] = zs[j]; uv[(k / 3) * 2] = xs[i] * 0.16; uv[(k / 3) * 2 + 1] = zs[j] * 0.16; if (i && j) { const a = (j - 1) * nx + i - 1; id.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); const nn = g.attributes.normal; for (let k = 0; k < nx * nz; k++) sp.set(splat(p[k * 3], p[k * 3 + 1], p[k * 3 + 2], nn.getY(k)), k * 3); g.setAttribute('splat', new THREE.BufferAttribute(sp, 3)); const m = M(g, mat, false, true); m.userData.terrain = true; m.name = 'ground'; return m;
}
const lines = (a, b, fine) => { const out = []; let x = a; while (x < b) { out.push(x); let st = 5; for (const [p, q, d, soft = 0.12] of fine) { const o = x < p ? p - x : x > q ? x - q : 0; st = Math.min(st, d + o * soft); } x += st; } out.push(b); return out; };
/** The square is trodden; the rest of the snow is clean. */
const splat = (x, y, z, ny) => { const steep = 1 - ny; let rock = 1.5 * sm(0.42, 0.62, steep + 0.25 * (fbm(x * 0.25 + 9, z * 0.25 + y * 0.2, 841, 3) - 0.5)); if (z > FOOT && z < 27) rock = 0; if (z < -33.2 && z > -41 && x > -9 && x < 18) rock = 0; const sq = sm(15.5, 13, Math.abs(x)) * sm(-14, -12.2, z) * sm(16.5, 14, z), lane = Math.max(sm(2.6, 1.6, Math.abs(z - 14.6)), sm(2.2, 1.4, Math.abs(x + 17.4)) * (z > -14 && z < 16 ? 1 : 0)) * (Math.abs(x) < 60 ? 1 : 0); return [rock, 0.62 * Math.max(sq * (0.45 + 0.75 * fbm(x * 0.22 + 3, z * 0.22, 843, 3)), lane * 0.8), sq]; };

export function land(w, api) {
  const s = w.scene, steps = api.steps, add = (o) => { s.add(o); return o; }, C = (...h) => h.map((x) => new THREE.Color(x));
  // ---- sky: clear morning, overcast, deep clear, late
  const P = { zen: C('#1f5fc4', '#7f93ab', '#114fb4', '#2a3f9a'), hor: C('#bcd9f4', '#b4c3d4', '#a4cdf4', '#a9b8ea') }, mix = (out, A, k) => { out.setRGB(0, 0, 0); A.forEach((c, i) => { out.r += c.r * k[i]; out.g += c.g * k[i]; out.b += c.b * k[i]; }); return out; };
  api.sky = add(makeSky({ zenith: '#1f5fc4', horizon: '#bcd9f4' })); s.fog = new THREE.FogExp2('#b9d2ec', 0.0022);
  const wt = (T) => { const g = WX.grey(T), l = WX.late(T) * (1 - g), c = sm(W(152), W(156), T) * (1 - g) * (1 - l); return [Math.max(0, 1 - g - l - c), g, c, l]; };
  const clouds = add(cloudSprites(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * TAU, r = 620 + 260 * hash(i, 11); return { pos: [Math.sin(a) * r, 150 + hash(i, 10) * 210, -Math.cos(a) * r], size: 130 + hash(i, 12) * 200, v: i % 3, drift: 1.6 }; }), { opacity: 0.9 })); clouds.children.forEach((c) => (c.userData.openings = true));
  // the sun itself, just above the southern ridge as seen from the ledge
  const disc = paintedTexture('ss-sun', 256, 256, (x) => { x.clearRect(0, 0, 256, 256); const g = x.createRadialGradient(128, 128, 6, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.16, 'rgba(255,255,255,1)'); g.addColorStop(0.24, 'rgba(240,248,255,.55)'); g.addColorStop(0.5, 'rgba(215,235,255,.18)'); g.addColorStop(1, 'rgba(200,225,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }, { repeat: false });
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), blendKeepAlpha(new THREE.MeshBasicMaterial({ map: disc, transparent: true, depthWrite: false, fog: false }), true)); sun.position.set(S[0] * 900, S[1] * 900 + 20, S[2] * 900); sun.lookAt(0, 20, -36); sun.renderOrder = -5; add(keep(sun));
  steps.push((T, ww) => { const k = wt(T); mix(api.sky.material.uniforms.zen.value, P.zen, k); mix(api.sky.material.uniforms.hor.value, P.hor, k); s.fog.color.copy(api.sky.material.uniforms.hor.value).multiplyScalar(0.93); s.fog.density = 0.0022 + 0.007 * k[1] + (api.fogK ? api.fogK(T) : 0); clouds.children.forEach((c) => { c.material.color.setScalar(lerp(1, 0.62, k[1])); c.material.opacity = 0.85; c.userData.update(T, ww); }); sun.material.opacity = 1 - 0.97 * k[1]; });

  // ---- the ground, from the south mountain to the north wall
  const gm = snowMaterial(); add(terrain(lines(-120, 120, [[-20, 22, 0.42]]), lines(-110, 105, [[-44, 27, 0.42]]), landY, splat, gm)); api.ground = gm;
  // ---- far white peaks all round
  { const ring = (r0, h0, seed, a0, a1, n, base) => { const g = new THREE.PlaneGeometry(1, 1, n, 12), p = g.attributes.position, col = []; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5, a = lerp(a0, a1, u), k = ridged(u * 11 + seed, 0.4 + v * 0.8, 871 + seed, 5), e = h0 * (0.4 + 0.9 * k * k) * (0.7 + 0.5 * fbm(u * 6 + seed, 2, 873, 2)), y = base + e * v ** 0.85, r = r0 - 60 * (1 - v) + 40 * (ridged(u * 34 + seed, v * 2.4, 875, 3) - 0.5) * (1 - v * 0.6); p.setXYZ(i, Math.sin(a) * r, y, -Math.cos(a) * r); const rk = sm(0.55, 0.8, ridged(u * 46 + seed, v * 7, 877, 3)) * (1 - 0.4 * v); col.push(...mix3([0.80, 0.88, 0.98], [0.30, 0.38, 0.52], rk)); } g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const m = keep(M(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), false, false)); m.userData.terrain = true; return add(m); };
    ring(420, 190, 3, -2.2, -0.9, 150, 10); ring(420, 190, 8, 0.9, 2.2, 150, 10); ring(300, 150, 5, -0.95, 0.95, 160, 40); ring(330, 120, 12, 2.1, 4.2, 180, 30); }

  // ---- pines with snow on them: on the slope, on the south mountain, round the town
  { const L = [], ok = (x, z) => { if (z < 28 && z > FOOT - 1 && Math.abs(x) < 24) return false; if (z <= FOOT - 1 && z > -34) { if (Math.abs(x + 12 - (-10.6 - z) * 0.42) < 3.6) return false; if (x > -5.5 && x < 11.5) return false; if (HOUSES_N.some(([hx, hz]) => Math.abs(hx - x) < 4.4 && Math.abs(hz - z) < 5)) return false; } if (z <= -34 && z > -44 && x > -10 && x < 19) return false; return true; };
    for (let i = 0; i < 900 && L.length < 330; i++) { const S1 = i % 3 === 0, x = S1 ? lerp(-34, 34, hash(i, 1)) : lerp(-95, 95, hash(i, 1)), z = S1 ? lerp(-33, -15, hash(i, 2)) : hash(i, 5) > 0.45 ? lerp(29, 78, hash(i, 2)) : lerp(-75, 28, hash(i, 2)); if (!ok(x, z)) continue; if (Array.from({ length: 150 }, (_, k) => camAt(k * 0.5)).some((c) => Math.hypot(c[0] - x, c[2] - z) < 3.4 && c[1] < landY(x, z) + 7)) continue; L.push({ x, z, y: landY(x, z) - 0.15, s: 0.5 + 0.55 * hash(i, 3) }); }
    for (const [x, z, k] of [[-15.6, 12.4, 0.72], [15.4, 12.8, 0.7], [14.9, -12.4, 0.55], [-19.5, 6, 0.8], [20.5, 3.6, 0.8]]) L.push({ x, z, y: landY(x, z), s: k });
    const bark = barkMat(), fol = foliageMat(pineBranchTex(true), { alphaTest: 0.36, side: THREE.DoubleSide }); for (let v = 0; v < 2; v++) { const g = realPine(91 + v, { H: 9, snow: true }), l = L.filter((_, i) => i % 2 === v); for (const [q, m] of [[g.trunk, bark], [g.foliage, fol]]) add(keep(plant(q, m, l, { cast: true }))); } api.pines = L; }

  // ---- the river behind the town, half under ice
  { const g = new THREE.PlaneGeometry(200, 5.4, 60, 1).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + 1.6 * Math.sin(p.getX(i) * 0.08)); const ice = colorTex('ss-river', 512, 128, (u, v) => { const n = fbm(u * 16, v * 4, 881, 4); return n > 0.56 ? [214, 230, 246] : mix3([24, 62, 104], [58, 116, 160], n * 1.6); }); ice.repeat.set(8, 1); const m = M(g, SD('#ffffff', { map: ice, roughness: 0.18, metalness: 0.1 }), false, true); m.position.set(0, 0.03, 23.6); add(keep(m)); }
  void merge; void clamp01; void PATCH; return api;
}
