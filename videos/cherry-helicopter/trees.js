// The cherry orchard, the hero cherry and the close-up branch for "Why Farmers Blow-Dry Their Cherries".
// orchard(state, list): every tree in a handful of draw calls; wind, wet, splitting and the torn-off water are pure functions of film time T.
// heroCherry(): one huge cherry for the macro shot (puddle in the stem bowl, sugar, swelling, splitting, juice).
// cherryBranch(): a close-up branch of detailed cherries, each with its own swell / split / wet / shine.
// The crack of a detailed cherry and its shine star face +z: put the lens on the +z side.
import * as THREE from 'three';
import { blendKeepAlpha, colorTex, fbm, mergeGeos, normalTex, paintedTexture, rng, taperTube } from 'cutout';
import { clamp01, hash, lerp, noRay, sm, TAU, TREE, TREES, V } from './base.js';

const C = (h) => new THREE.Color(h);
const HASH3 = 'float chH(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }\n';
const NOISE3 = `${HASH3}float chN3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(mix(chH(i),chH(i+vec3(1,0,0)),f.x),mix(chH(i+vec3(0,1,0)),chH(i+vec3(1,1,0)),f.x),f.y),mix(mix(chH(i+vec3(0,0,1)),chH(i+vec3(1,0,1)),f.x),mix(chH(i+vec3(0,1,1)),chH(i+vec3(1,1,1)),f.x),f.y),f.z); }\n`;

// ================================================================ painted leaves
function drawLeaf(c, x, y, len, wid, ang, cols, gloss = true) {
  c.save(); c.translate(x, y); c.rotate(ang);
  const g = c.createLinearGradient(-wid / 2, 0, wid / 2, 0); g.addColorStop(0, cols[0]); g.addColorStop(0.47, cols[1]); g.addColorStop(0.53, cols[2]); g.addColorStop(1, cols[1]);
  c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(wid * 0.66, len * 0.1, wid * 0.6, len * 0.66, 0, len); c.bezierCurveTo(-wid * 0.6, len * 0.66, -wid * 0.66, len * 0.1, 0, 0); c.fill();
  c.strokeStyle = cols[3]; c.lineCap = 'round'; c.lineWidth = Math.max(1.3, wid * 0.055); c.beginPath(); c.moveTo(0, 2); c.lineTo(0, len * 0.95); c.stroke();
  c.lineWidth = Math.max(0.8, wid * 0.022); c.globalAlpha = 0.4; for (let i = 1; i <= 6; i++) { const yy = len * (0.06 + 0.125 * i), k = wid * 0.4 * (1 - i / 9); c.beginPath(); c.moveTo(0, yy); c.lineTo(k, yy + len * 0.09); c.moveTo(0, yy); c.lineTo(-k, yy + len * 0.09); c.stroke(); }
  if (gloss) { c.globalAlpha = 0.22; c.fillStyle = '#f0ffd8'; c.beginPath(); c.ellipse(wid * 0.2, len * 0.42, wid * 0.085, len * 0.25, 0.08, 0, TAU); c.fill(); }
  c.globalAlpha = 1; c.restore();
}
const LEAF_COLS = [['#1d5424', '#2c7a2e', '#3a8c36', '#8fbf6a'], ['#215c28', '#348432', '#46983c', '#9cc874'], ['#184a1f', '#276c2a', '#347e32', '#86b464'], ['#2a6624', '#44882e', '#5a9c38', '#a8cc78']];
const shade = (h, k) => { const c = new THREE.Color(h); c.multiplyScalar(k); return `#${c.getHexString()}`; };
function paintCherry(c, x, y, r, tone = 0, split = false) {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r); if (split) { g.addColorStop(0, '#d8645c'); g.addColorStop(0.3, '#b41c2a'); g.addColorStop(0.8, '#860c1a'); g.addColorStop(1, '#52060e'); } else { g.addColorStop(0, tone ? '#ff5a4a' : '#ff7464'); g.addColorStop(0.3, tone ? '#c80c1c' : '#e01424'); g.addColorStop(0.8, tone ? '#860616' : '#a40a1a'); g.addColorStop(1, '#5a0410'); }
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  if (split) { const sx = x + (tone ? 0.18 : -0.12) * r; c.fillStyle = '#5a0612'; c.beginPath(); c.moveTo(sx - 0.08 * r, y - 0.9 * r); c.lineTo(sx + 0.42 * r, y - 0.3 * r); c.lineTo(sx + 0.2 * r, y + 0.05 * r); c.lineTo(sx + 0.36 * r, y + 0.5 * r); c.lineTo(sx, y + 0.8 * r); c.lineTo(sx - 0.3 * r, y + 0.3 * r); c.lineTo(sx - 0.14 * r, y - 0.05 * r); c.lineTo(sx - 0.36 * r, y - 0.5 * r); c.closePath(); c.fill();
    c.fillStyle = '#f8c4a2'; c.beginPath(); c.moveTo(sx - 0.03 * r, y - 0.78 * r); c.lineTo(sx + 0.3 * r, y - 0.3 * r); c.lineTo(sx + 0.1 * r, y + 0.04 * r); c.lineTo(sx + 0.24 * r, y + 0.46 * r); c.lineTo(sx, y + 0.66 * r); c.lineTo(sx - 0.2 * r, y + 0.28 * r); c.lineTo(sx - 0.04 * r, y - 0.04 * r); c.lineTo(sx - 0.24 * r, y - 0.46 * r); c.closePath(); c.fill(); }
  else { c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(x - r * 0.36, y - r * 0.42, r * 0.2, r * 0.12, -0.6, 0, TAU); c.fill(); }
}
/** Two sprays of drooping cherry leaves (1024 x 512) on fine twigs, each with bunches of fruit on long stems: the alpha mask every leaf card is cut by. */
const leafAtlas = (split = false) => paintedTexture(`ch-leaf-atlas${split ? '-split' : ''}`, 1024, 512, (c, W, H) => {
  c.clearRect(0, 0, W, H); const R = rng(4711);
  for (let a = 0; a < 2; a++) {
    const cx = a * 512 + 256, tw = [];
    c.strokeStyle = '#5a3a2a'; c.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const ex = cx + (i - 2.5) * 78 + (R() - 0.5) * 40, ey = 230 + R() * 150, mx = cx + (ex - cx) * 0.6, my = 40 + R() * 50; c.lineWidth = 4.5 - i * 0.3; c.beginPath(); c.moveTo(cx, 6); c.quadraticCurveTo(mx, my, ex, ey); c.stroke(); for (let k = 1; k <= 7; k++) { const u = k / 7, q = 1 - u; tw.push([q * q * cx + 2 * q * u * mx + u * u * ex, q * q * 6 + 2 * q * u * my + u * u * ey, (ex - cx) / 200]); } }
    const L = tw.map(([x, y, side], i) => ({ x, y, len: 92 + R() * 46, wid: 38 + R() * 14, ang: -side * (0.25 + 0.45 * R()) + (i % 2 ? 0.55 : -0.55) * (0.4 + R()) , c: LEAF_COLS[Math.floor(R() * LEAF_COLS.length)], d: R() + i * 0.001 }));
    for (let i = 0; i < 12; i++) L.push({ x: cx + (R() - 0.5) * 330, y: 40 + R() * 250, len: 90 + R() * 40, wid: 36 + R() * 14, ang: (R() - 0.5) * 1.7, c: LEAF_COLS[Math.floor(R() * 4)], d: R() * 0.35 });
    L.sort((p, q) => p.d - q.d).forEach((l, i) => { const k = 0.6 + 0.4 * (i / L.length); l.x = Math.max(a * 512 + 30, Math.min(a * 512 + 482, l.x)); l.len = Math.min(l.len, (502 - l.y) / Math.max(0.35, Math.cos(l.ang))); drawLeaf(c, l.x, l.y, l.len, l.wid, l.ang, l.c.map((h, j) => (j < 3 ? shade(h, k) : h)), i > L.length * 0.5); if (i === Math.floor(L.length * 0.72)) fruit(); });
    function fruit() { for (let i = 0; i < 7; i++) { const [x, y] = tw[Math.floor(R() * tw.length)], n = 2 + (i % 2); for (let k = 0; k < n; k++) { const ex = Math.max(a * 512 + 24, Math.min(a * 512 + 488, x + (k - (n - 1) / 2) * 40 + (R() - 0.5) * 14)), ey = Math.min(488, y + 66 + R() * 44); c.strokeStyle = '#8a9a34'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + ex) / 2 + (R() - 0.5) * 12, y + 24, ex, ey - 15); c.stroke(); paintCherry(c, ex, ey, 17 + R() * 4, (i + k) % 2, split); } } }
  }
});
/** One leaf, base at the top of the picture, with the fine forward-pointing saw teeth of a cherry leaf. */
const leafHiTex = () => paintedTexture('ch-leaf-hi', 512, 1024, (c, W, H) => {
  c.clearRect(0, 0, W, H); const L = 992, wd = 224, n = 64, half = (u) => wd * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, Math.max(0, u)), 0.72)), 0.8) * (1 - 0.25 * u), edge = (sg) => { const o = []; for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 0.8) / n; o.push([256 + sg * half(u0) * 0.95, 16 + u0 * L], [256 + sg * half(u1 + 0.3 / n), 16 + u1 * L]); } o.push([256, 16 + L]); return o; };
  const pts = [...edge(1), ...edge(-1).reverse()];
  const g = c.createLinearGradient(32, 0, 480, 0); g.addColorStop(0, '#1d5a24'); g.addColorStop(0.46, '#33862f'); g.addColorStop(0.54, '#479a3a'); g.addColorStop(1, '#27702a');
  c.fillStyle = g; c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); c.fill(); c.save(); c.clip();
  const g2 = c.createLinearGradient(0, 0, 0, H); g2.addColorStop(0, 'rgba(10,50,16,0.35)'); g2.addColorStop(0.3, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(180,220,90,0.22)'); c.fillStyle = g2; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#a8cc80'; c.lineCap = 'round'; c.lineWidth = 8; c.beginPath(); c.moveTo(256, 12); c.lineTo(256, 996); c.stroke();
  c.lineWidth = 3; c.globalAlpha = 0.4; for (let i = 1; i <= 11; i++) { const y = 40 + i * 80, k = half((y - 16) / L) * 0.92; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(256, y); c.quadraticCurveTo(256 + s * k * 0.5, y + 28, 256 + s * k, y + 88); c.stroke(); } }
  c.globalAlpha = 0.22; c.fillStyle = '#f4ffe0'; c.beginPath(); c.ellipse(344, 420, 26, 240, 0.05, 0, TAU); c.fill(); c.restore(); c.globalAlpha = 1;
}, { repeat: false });
const starTex = () => paintedTexture('ch-star', 128, 128, (c, W) => { c.clearRect(0, 0, W, W); const g = c.createRadialGradient(64, 64, 0, 64, 64, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, W); c.fillStyle = 'rgba(255,255,255,0.95)'; for (let i = 0; i < 4; i++) { c.save(); c.translate(64, 64); c.rotate((i * Math.PI) / 2 + 0.3); c.beginPath(); c.moveTo(0, -3.2); c.quadraticCurveTo(22, -0.6, 62, 0); c.quadraticCurveTo(22, 0.6, 0, 3.2); c.fill(); c.restore(); } }, { repeat: false });

/** Cherry bark, made in code: satin red-brown with the pale horizontal lenticel bands of a cherry trunk, cracks and moss; colour and normal. */
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const barkBand = (u, v) => Math.pow(Math.abs(Math.sin(v * Math.PI * 22 + fbm(u * 6, v * 6, 811, 3) * 5)), 6) * fbm(u * 9, v * 30, 817, 2);
const barkH = (u, v) => 0.5 + 0.3 * fbm(u * 16, v * 16, 815, 3) - 0.35 * Math.pow(Math.abs(Math.sin(u * Math.PI * 6 + fbm(u * 4, v * 3, 813, 3) * 6)), 14) + 0.25 * barkBand(u, v);
let BARK = null;
function barkMat(o = {}) {
  BARK ||= { map: colorTex('ch-bark', 256, 512, (u, v) => { const k = 0.55 + 0.6 * barkH(u, v), moss = sm(0.62, 0.8, fbm(u * 5, v * 4, 819, 3)); let c = [(150 + 50 * fbm(u * 3, v * 9, 821, 2)) * k, 84 * k, 66 * k]; c = mix(c, [214, 178, 146], 0.75 * barkBand(u, v)); return mix(c, [104, 128, 66], 0.5 * moss); }), normalMap: normalTex('ch-bark-n', 256, barkH, 6) };
  return new THREE.MeshStandardMaterial({ map: BARK.map, normalMap: BARK.normalMap, normalScale: new THREE.Vector2(1.2, 1.2), vertexColors: true, roughness: 0.78, metalness: 0, ...o });
}

// ================================================================ the orchard
const swayGLSL = (N) => `uniform float uT; uniform vec4 uW[${N}]; attribute float aTi; varying float vWet; varying vec3 vWp;
vec3 chRot(vec3 v, vec3 a, float t){ float c = cos(t), s = sin(t); return v * c + cross(a, v) * s + a * dot(a, v) * (1.0 - c); }
vec3 chBend(vec3 p, vec3 base, vec4 w, float flut){ vec3 rel = p - base; float h = clamp(rel.y / 3.3, 0.0, 1.25), h2 = h * h, ph = base.x * 0.73 + base.z * 1.31, k = w.x; vec2 d = w.yz, side = vec2(-d.y, d.x);
  float osc = 0.72 + 0.28 * sin(uT * 8.3 + ph) + 0.16 * sin(uT * 15.1 + ph * 1.7 + rel.y * 1.9), b = k * 0.62 * h2 * osc;
  p.xz += d * b + side * (k * 0.16 * h2 * sin(uT * 11.7 + ph * 2.3 + rel.y * 1.3)); p.y -= 0.24 * b * h + k * 0.05 * h2;
  p.xz += vec2(sin(uT * 1.3 + ph), cos(uT * 1.07 + ph * 1.4)) * 0.035 * h2;
  float f = flut * (0.011 + 0.075 * min(k, 1.5));
  p += f * vec3(sin(uT * 21.0 + rel.x * 9.0 + rel.y * 6.0 + ph), sin(uT * 27.0 + rel.z * 8.0 + rel.x * 5.0), sin(uT * 24.0 + rel.y * 7.0 + rel.z * 9.0 + ph)); return p; }
`;
const TREE_V = `int chTi = int(aTi + 0.5); vec4 chW = uW[chTi]; vWet = chW.w; vec3 chP = (instanceMatrix * vec4(transformed, 1.0)).xyz; chP = chBend(chP, vec3(instanceMatrix[3].x, 0.0, instanceMatrix[3].z), chW, FLUT); vWp = chP;
  vec4 mvPosition = modelViewMatrix * vec4(chP, 1.0); gl_Position = projectionMatrix * mvPosition;`;
// leaves and fruit right at the lens shrink away (uCam.w metres; each card at its own distance), so the camera can fly down a row without a smear
const LENS_V = `{ int li = int(aTi + 0.5); vec3 lc = chBend((instanceMatrix * vec4(aC, 1.0)).xyz, vec3(instanceMatrix[3].x, 0.0, instanceMatrix[3].z), uW[li], 0.0); float ld = distance(lc, uCam.xyz), lk = smoothstep(uCam.w * (0.55 + 0.25 * aR), uCam.w * (0.8 + 0.3 * aR) + 0.05, ld); transformed = mix(aC, transformed, lk); }
  `;
const BUNCH_V = `int chTi = int(aTi + 0.5); vec4 chW = uW[chTi]; vWet = chW.w; vSplit = uS[chTi]; vK = aK; vDir = normal; vRnd = vec2(fract(aBase.z * 7.31 + aK * 0.37), fract(aBase.z * 3.17 + aK * 0.61 + 0.13));
  vec3 chPv = instanceMatrix[3].xyz, chRel = (instanceMatrix * vec4(transformed, 1.0)).xyz - chPv; float chL = length(chW.yz); vec3 chD = chL > 0.01 ? vec3(chW.y, 0.0, chW.z) / chL : vec3(1.0, 0.0, 0.0); float chPh = aBase.z * 6.2831;
  if (aK > -0.5 && vRnd.y < vSplit) chRel += normal * 0.0035;
  chRel = chRot(chRel, vec3(-chD.z, 0.0, chD.x), chW.x * (0.26 + 0.14 * sin(uT * 9.1 + chPh)) + 0.05 * sin(uT * 1.9 + chPh)); chRel = chRot(chRel, chD, (0.05 + 0.16 * chW.x) * sin(uT * 6.7 + chPh * 1.9));
  vec3 chKn = chBend(chPv, vec3(aBase.x, 0.0, aBase.y), chW, 0.0); chRel *= smoothstep(uCam.w * 0.7, uCam.w * 0.95 + 0.05, distance(chKn, uCam.xyz)); vec3 chP = chKn + chRel; vWp = chP; vec4 mvPosition = modelViewMatrix * vec4(chP, 1.0); gl_Position = projectionMatrix * mvPosition;`;
/** Patch a kit material so its vertices ride the wind. kind: 'trunk' | 'leaf' | 'bunch'. */
function ride(mat, U, N, kind, frag) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = swayGLSL(N) + (kind === 'bunch' ? `uniform float uS[${N}]; uniform vec4 uCam; attribute vec3 aBase; attribute float aK; varying vec3 vDir; varying float vK; varying vec2 vRnd; varying float vSplit;\n` : kind === 'leafc' ? `uniform float uS[${N}]; attribute float aR; attribute vec3 aC; varying float vSp; uniform vec4 uCam;\n` : '') + sh.vertexShader
      .replace('#include <project_vertex>', kind === 'bunch' ? BUNCH_V : (kind === 'leafc' ? LENS_V : '') + TREE_V.replace('FLUT', kind === 'trunk' ? '0.0' : '1.0') + (kind === 'leafc' ? ' vSp = step(aR, uS[chTi] - 0.001);' : ''))
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition = modelMatrix * vec4(chP, 1.0);');
    if (frag) sh.fragmentShader = frag(sh.fragmentShader);
  };
  mat.customProgramCacheKey = () => `ch-${kind}-${N}-${frag ? 1 : 0}`; return mat;
}
const GLINT = `{ vec3 gq = vWp * 34.0, gc = floor(gq); float g = fract(sin(dot(gc, vec3(12.9898, 78.233, 37.719)) + floor(uT * 5.0) * 7.13) * 43758.5453); totalEmissiveRadiance += vWet * step(0.99, g) * smoothstep(0.42, 0.12, length(fract(gq) - 0.5)) * uLum * 2.2; }`;
const leafFrag = (f) => `uniform float uT; uniform vec3 uLum; uniform sampler2D tSplit; varying float vWet; varying vec3 vWp; varying float vSp;\n${f}`
  .replace('#include <map_fragment>', 'diffuseColor *= mix(texture2D(map, vMapUv), texture2D(tSplit, vMapUv), vSp);\n diffuseColor.rgb *= mix(vec3(1.0), vec3(0.6, 0.7, 0.62), vWet);')
  .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.7, vWet);')
  .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\n normal *= faceDirection;\n#endif')
  .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uLum * 0.2; ${GLINT}`);
const bunchFrag = (f) => `uniform float uT; uniform vec3 uLum; uniform vec3 cA; uniform vec3 cB; uniform vec3 cFlesh; uniform vec3 cStem; varying float vWet; varying vec3 vWp; varying vec3 vDir; varying float vK; varying vec2 vRnd; varying float vSplit; float chSp = 0.0; float chGash = 0.0;\n${f}`
  .replace('#include <color_fragment>', `#include <color_fragment>
  if (vK < -0.5) diffuseColor.rgb = cStem; else { vec3 n = normalize(vDir), c = mix(cA, cB, 0.85 * vRnd.x * vRnd.x + 0.12 * (1.0 - n.y)); c *= 1.0 - 0.4 * smoothstep(0.78, 1.0, n.y);
    chSp = step(vRnd.y, vSplit - 0.0005); float az = atan(n.x, n.z) - vRnd.x * 6.2831; az = mod(az + 3.14159, 6.28318) - 3.14159;
    float prof = clamp(1.0 - pow(abs(n.y - 0.1) / 0.95, 2.0), 0.0, 1.0), e = abs(az + 0.25 * sin(n.y * 9.0 + vRnd.y * 20.0)) * sqrt(max(0.0, 1.0 - n.y * n.y));
    float g = (1.0 - smoothstep(0.3 * prof, 0.3 * prof + 0.08, e)) * step(0.02, prof), ring = (1.0 - smoothstep(0.06, 0.13, abs(n.y - 0.7 - 0.07 * sin(az * 3.0)))) * smoothstep(-0.2, 0.3, sin(az + 1.0));
    chGash = chSp * max(g, ring); c = mix(c, c * 0.55 + vec3(0.05, 0.016, 0.02), chSp * 0.6); diffuseColor.rgb = mix(c, cFlesh, chGash); }`)
  .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = vK < -0.5 ? 0.7 : mix(mix(0.3, 0.1, vWet), 0.62, max(chSp * 0.5, chGash));')
  .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uLum * (vK < -0.5 ? 0.1 : 0.3); ${GLINT}`);

/**
 * Tree number v, grown as a FRACTAL: the trunk splits into scaffold limbs, and every limb splits into smaller copies of itself
 * (same split angles, 0.7 of the length, 0.58 of the thickness) down to twigs: 5 levels. Returns trunk and limbs (one geometry),
 * leaf cards (one geometry) and the places fruit hangs from, all in tree space with the base at 0.
 */
function variant(v) {
  const R = rng(900 + v * 37), parts = [], tips = [], hang = [], H = TREE.H, T0 = TREE.trunk, up = V(0, 1, 0), LAST = 4;
  const RAD = [7, 4, 3, 3, 3], TUB = [5, 3, 2, 1, 1];
  const grow = (a, dir, len, rad, level, lead) => {
    // every limb curves toward the light; outer side shoots droop under their fruit
    const lift = level <= 2 || lead ? 0.3 : -0.12, d2 = dir.clone().addScaledVector(up, lift).normalize(), mid = a.clone().addScaledVector(dir, len * 0.5), end = mid.clone().addScaledVector(d2, len * 0.5);
    const hr = Math.hypot(end.x, end.z), lim = TREE.crown * 0.74; if (hr > lim) { end.x *= lim / hr; end.z *= lim / hr; } if (end.y > H * 0.9) end.y = H * 0.9 - 0.1 * R();
    parts.push(taperTube(level ? [a, mid, end] : [V(0, -0.2, 0), V(0.03, len * 0.35, -0.01), V(-0.02, len * 0.75, 0.02), end], rad, rad * 0.62, { radial: RAD[level], tub: TUB[level], tone: (u) => (level ? 0.92 : 0.78 + 0.22 * (1 - u)) }));
    if (level === LAST) { tips.push([end, 3], [mid, 2]); if (!lead) hang.push(end.clone().addScaledVector(V(end.x, 0, end.z).normalize(), 0.34).add(V(0, -0.2, 0))); return; }
    if (level === LAST - 1) tips.push([end, 1]);
    const n = level === 0 ? 5 : 2, a0 = R() * TAU, side = new THREE.Vector3().crossVectors(dir, Math.abs(dir.y) > 0.9 ? V(1, 0, 0) : up).normalize();
    for (let i = 0; i < n; i++) {
      const split = level === 0 ? 0.92 + 0.12 * R() : i === 0 ? 0.26 + 0.14 * R() : 0.72 + 0.2 * R(), roll = level === 0 ? a0 + (i / n) * TAU + (R() - 0.5) * 0.4 : a0 + i * Math.PI + (R() - 0.5) * 0.7;
      const cd = dir.clone().applyAxisAngle(side.clone().applyAxisAngle(dir, roll), split).normalize();
      grow(level === 0 ? V(0, T0 + 0.04 + 0.14 * R(), 0) : end, cd, len * (level === 0 ? 1.12 / (T0 + 0.22) : 0.7) * (0.9 + 0.2 * R()), rad * (level === 0 ? 0.56 : 0.58), level + 1, level > 0 && i === 0);
    }
  };
  grow(V(0, 0, 0), V(0, 1, 0), T0 + 0.22, 0.125, 0, true);
  const fruitAt = hang.filter((_, i) => i % 2 === v % 2).slice(0, 9); hang.length = 0; hang.push(...fruitAt);
  // leaf cards: sprays that hang from every shoot, shaded as one round crown with a darker inside
  const P = [], Nn = [], UV = [], Col = [], AR = [], AC = [], centre = V(0, T0 + 1.25, 0), quad = (pos, f, size, tilt) => {
    const t = new THREE.Vector3().crossVectors(up, f); if (t.lengthSq() < 0.01) t.set(1, 0, 0); t.normalize(); const b = new THREE.Vector3().crossVectors(f, t).normalize(); t.applyAxisAngle(f, tilt); b.applyAxisAngle(f, tilt);
    const o = pos.clone().sub(centre); o.y *= 0.85; const dist = o.length() / (TREE.crown * 1.15); o.normalize(); const nn = o.multiplyScalar(0.75).addScaledVector(up, 0.5).normalize();
    const k = 0.6 + 0.46 * sm(0.25, 1.0, dist) + 0.14 * Math.max(0, nn.y) + (R() - 0.5) * 0.12, col = [k * (0.95 + 0.1 * R()), k, k * (0.9 + 0.12 * R())], u0 = R() > 0.5 ? 0 : 0.5, fl = R() > 0.5, h = size / 2, ar = R();
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => pos.clone().addScaledVector(t, x * h).addScaledVector(b, y * h)), uv = fl ? [[u0 + 0.5, 0], [u0, 0], [u0, 1], [u0 + 0.5, 1]] : [[u0, 0], [u0 + 0.5, 0], [u0 + 0.5, 1], [u0, 1]];
    for (const i of [0, 1, 2, 0, 2, 3]) { P.push(c[i].x, c[i].y, c[i].z); Nn.push(nn.x, nn.y, nn.z); UV.push(...uv[i]); Col.push(...col); AR.push(ar); AC.push(pos.x, pos.y, pos.z); }
  };
  for (const [tip, cards] of tips) for (let i = 0; i < cards; i++) {
    const pos = tip.clone().add(V((R() - 0.5) * 0.66, (R() - 0.62) * 0.6, (R() - 0.5) * 0.66)); if (pos.y < T0 + 0.12) pos.y = T0 + 0.12 + 0.3 * R();
    const o = pos.clone().sub(centre).setY(0).normalize(), flat = R() < 0.3 && pos.y > T0 + 1.35, f = flat ? V(o.x * 0.35 + (R() - 0.5) * 0.5, 1, o.z * 0.35 + (R() - 0.5) * 0.5).normalize() : V(o.x + (R() - 0.5) * 1.1, (R() - 0.35) * 0.5, o.z + (R() - 0.5) * 1.1).normalize();
    quad(pos, f, 0.6 + 0.26 * R(), flat ? R() * TAU : (R() - 0.5) * 0.5);
  }
  for (let i = 0; i < 30; i++) { const a = R() * TAU, r = TREE.crown * 0.8 * Math.sqrt(R()), y = H * 0.9 - 0.7 * (r / TREE.crown) ** 2 + (R() - 0.5) * 0.25; quad(V(Math.cos(a) * r, y, Math.sin(a) * r), V(Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4).normalize(), 0.62 + 0.26 * R(), R() * TAU); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(Col, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(AR, 1)); g.setAttribute('aC', new THREE.Float32BufferAttribute(AC, 3));
  // fruit on the outside of the crown too, so it reads from above and from far
  for (let i = 0; i < 2; i++) { const a = R() * TAU, r = TREE.crown * (0.5 + 0.35 * R()); hang.push(V(Math.cos(a) * r, H * 0.9 - 0.7 * (r / TREE.crown) ** 2 + 0.16, Math.sin(a) * r)); }
  return { trunk: mergeGeos(parts), leaves: g, hang };
}
const FRUIT_R = 0.038, BUNCH = [[0.052, -0.135, 0.022], [-0.047, -0.155, 0.03], [0.0, -0.125, -0.052]];
/** Three cherries on long stems from one knot (origin). aK: which cherry (0..2), -1 for the stems. */
function bunchGeo() {
  const P = [], Nn = [], K = [], push = (g, k) => { const p = g.attributes.position, nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); Nn.push(nn.getX(i), nn.getY(i), nn.getZ(i)); K.push(k); } };
  BUNCH.forEach(([x, y, z], k) => {
    const s = new THREE.OctahedronGeometry(1, 1), p = s.attributes.position, nn = s.attributes.normal;
    for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)).normalize(); nn.setXYZ(i, v.x, v.y, v.z); const r = FRUIT_R * (1 + 0.07 * v.y - (v.y > 0.95 ? 0.2 : 0)); p.setXYZ(i, x + v.x * r, y + v.y * r * 0.94, z + v.z * r); }
    push(s, k);
    const top = V(x, y + FRUIT_R * 0.72, z), q = new THREE.Quaternion();
    for (const [a, b, r0, r1] of [[top, V(0, 0, 0), 0.0035, 0.0055]]) { const d = b.clone().sub(a), c = new THREE.CylinderGeometry(r1, r0, d.length(), 3, 1, true).toNonIndexed(); c.applyQuaternion(q.setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); c.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); push(c, -1); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); return g;
}
const treeYaw = (t) => hash(t.seed, 11) * TAU, treeScale = (t) => 0.92 + 0.16 * hash(t.seed, 12);
/** The top of a tree's crown in the world (for cameras and effects). */
export const treeTop = (t) => V(t.x, TREE.H * treeScale(t), t.z);
const still = { k: 0, dx: 1, dz: 0 };

/**
 * All the trees of `list` ({ x, z, seed, ... } like TREES). state: wind(tree, T) -> { k, dx, dz }, wet(tree, T) -> 0..1, shed(tree) -> [T, ...],
 * split(tree, T) -> 0..1, and optionally clear(T) -> metres round the lens kept free of leaves and fruit (default 2) and light(T) -> 0..1 (how bright the day is; taken from world.sun when missing).
 * Returns a Group with userData.step(T, world). Shed times of one tree must be at least 2.5 s apart.
 */
export function orchard(state = {}, list = TREES) {
  const N = list.length, g = new THREE.Group(), SHED = 170, DRIP = 10;
  const U = { uCam: { value: new THREE.Vector4(0, -999, 0, 0) }, uT: { value: 0 }, uW: { value: new Float32Array(N * 4) }, uS: { value: new Float32Array(N) }, uLum: { value: C('#ffffff') }, tSplit: { value: leafAtlas(true) }, cA: { value: C('#e4141f') }, cB: { value: C('#8a0818') }, cFlesh: { value: C('#f7c0a4') }, cStem: { value: C('#8c9a36') } };
  const US = { uT: U.uT, uW: U.uW, uShed: { value: new Float32Array(N * 4) }, uLum: U.uLum };
  const vs = [variant(0), variant(1), variant(2)], sets = [[], [], []]; list.forEach((t, i) => sets[Math.abs(Math.round(t.seed)) % 3].push(i));
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = V(1, 1, 1), atlas = leafAtlas();
  const barkM = ride(barkMat(), U, N, 'trunk', (f) => `uniform vec3 uLum; uniform vec4 uCam; varying vec3 vWp; ${NOISE3}\n${f}`.replace('#include <map_fragment>', 'if (vWp.y > 1.15 && distance(vWp, uCam.xyz) < uCam.w * (0.62 + 0.3 * chN3(vWp * 9.0))) discard;\n#include <map_fragment>').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uLum * 0.14;')), leafM = ride(new THREE.MeshStandardMaterial({ map: atlas, vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.8, metalness: 0 }), U, N, 'leafc', leafFrag);
  const depthOf = (kind, o = {}) => ride(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, ...o }), U, N, kind);
  const dTrunk = depthOf('trunk'), dLeaf = depthOf('leaf', { map: atlas, alphaTest: 0.42, side: THREE.DoubleSide });
  const bunches = [];
  vs.forEach((v, vi) => {
    const ids = sets[vi]; if (!ids.length) return;
    for (const [geo, mat, dm, leaf] of [[v.trunk, barkM, dTrunk, false], [v.leaves, leafM, dLeaf, true]]) {
      const gg = geo.clone(); gg.setAttribute('aTi', new THREE.InstancedBufferAttribute(new Float32Array(ids), 1)); const m = new THREE.InstancedMesh(gg, mat, ids.length);
      ids.forEach((ti, j) => { const t = list[ti], s = treeScale(t); q.setFromEuler(e.set(0, treeYaw(t), 0)); mx.compose(V(t.x, 0, t.z), q, one.clone().multiplyScalar(s)); m.setMatrixAt(j, mx); });
      m.castShadow = !leaf; m.receiveShadow = true; m.frustumCulled = false; m.customDepthMaterial = dm; if (leaf) noRay(m); m.userData.openings = m.userData.keep = true; g.add(m);   // keep: the kit's clearLens must not delete a tree near the lens (its fruit would hang in the air and the tree would pop at a join)
    }
    for (const ti of ids) { const t = list[ti], s = treeScale(t), yaw = treeYaw(t); v.hang.forEach((h, k) => { const p = h.clone().multiplyScalar(s).applyAxisAngle(V(0, 1, 0), yaw); bunches.push([ti, t.x + p.x, p.y, t.z + p.z, hash(ti * 31 + k, 5)]); }); }
  });
  // the crowns' shadow: a few big leaf cards per tree, drawn only into the shadow map (the 250 real cards per tree would triple the frame time)
  { const R = rng(77), P = [], UV = []; for (let i = 0; i < 40; i++) { const a = R() * TAU, r = TREE.crown * 0.8 * Math.sqrt(R()), c = V(Math.cos(a) * r, TREE.trunk + 0.5 + 1.75 * R(), Math.sin(a) * r), f = V(R() - 0.5, 0.4 + R(), R() - 0.5).normalize(), t = new THREE.Vector3().crossVectors(V(0, 1, 0), f).normalize(), b = new THREE.Vector3().crossVectors(f, t), h = 0.48 + 0.14 * R(), u0 = i % 2 ? 0.5 : 0;
      const cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => c.clone().addScaledVector(t, x * h).addScaledVector(b, y * h)), uv = [[u0, 0], [u0 + 0.5, 0], [u0 + 0.5, 1], [u0, 1]]; for (const k of [0, 1, 2, 0, 2, 3]) { P.push(cs[k].x, cs[k].y, cs[k].z); UV.push(...uv[k]); } }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gg.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(P.length).fill(0.577), 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); gg.setAttribute('aTi', new THREE.InstancedBufferAttribute(new Float32Array(list.map((_, i) => i)), 1));
    const hide = new THREE.ShaderMaterial({ vertexShader: 'void main(){ gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.0); }', colorWrite: false, depthWrite: false }), m = new THREE.InstancedMesh(gg, hide, N);
    list.forEach((t, i) => { const s = treeScale(t); q.setFromEuler(e.set(0, treeYaw(t), 0)); mx.compose(V(t.x, 0, t.z), q, V(s, s, s)); m.setMatrixAt(i, mx); }); m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; m.customDepthMaterial = dLeaf; m.userData.openings = true; g.add(noRay(m)); }
  { const gg = bunchGeo(), n = bunches.length, ti = new Float32Array(n), base = new Float32Array(n * 3), m = new THREE.InstancedMesh(gg, ride(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3, metalness: 0 }), U, N, 'bunch', bunchFrag), n);
    bunches.forEach(([i, x, y, z, r], j) => { const t = list[i], s = 0.9 + 0.3 * hash(j, 7); ti[j] = i; base.set([t.x, t.z, r], j * 3); q.setFromEuler(e.set(0, r * TAU, 0)); mx.compose(V(x, y, z), q, V(s, s, s)); m.setMatrixAt(j, mx); });
    gg.setAttribute('aTi', new THREE.InstancedBufferAttribute(ti, 1)); gg.setAttribute('aBase', new THREE.InstancedBufferAttribute(base, 3)); m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; m.userData.openings = true; g.add(noRay(m)); }

  // ---- water: drops that hang and drip while a tree is wet; the sheet torn off at each shed time; mist; the wet patch it leaves
  const quadGeo = (n, attrs) => { const b = new THREE.InstancedBufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); b.setIndex([0, 1, 2, 0, 2, 3]); for (const [k, arr, sz] of attrs) b.setAttribute(k, new THREE.InstancedBufferAttribute(arr, sz)); b.instanceCount = n; return b; };
  const fx = (geo, mat, order = 5) => { const m = new THREE.Mesh(geo, blendKeepAlpha(mat)); m.frustumCulled = false; m.renderOrder = order; g.add(noRay(m)); return m; };
  const head = `uniform float uT; uniform vec4 uW[${N}]; uniform vec4 uShed[${N}]; attribute vec4 tb; attribute vec4 rr; varying float vA; varying vec2 vQ;\n`;
  { const n = N * DRIP, tb = new Float32Array(n * 4), rr = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const ti = Math.floor(i / DRIP), t = list[ti], a = hash(i, 31) * TAU, r = TREE.crown * (0.45 + 0.6 * hash(i, 32)) * treeScale(t); tb.set([t.x + Math.cos(a) * r, TREE.trunk + 0.35 + 1.5 * hash(i, 33), t.z + Math.sin(a) * r, ti], i * 4); rr.set([hash(i, 34), hash(i, 35), t.x, t.z], i * 4); }
    fx(quadGeo(n, [['tb', tb, 4], ['rr', rr, 4]]), new THREE.ShaderMaterial({ uniforms: US, side: THREE.DoubleSide, vertexShader: `${head}
      void main(){ vec4 w = uW[int(tb.w + 0.5)]; float L = 0.9 + 0.9 * rr.x, c0 = uT / L + rr.y, f = fract(c0), tau = max(0.0, f - 0.55) * L, y = tb.y - 4.9 * tau * tau; vec3 p = vec3(tb.x + w.y * w.x * 0.5 * (tb.y / 3.3), y, tb.z + w.z * w.x * 0.5 * (tb.y / 3.3));
        float grow = smoothstep(0.0, 0.5, f), d = length(cameraPosition - p), wd = 0.016 * (0.5 + 0.5 * grow) * max(1.0, d * 0.11), ln = wd * (1.4 + 9.0 * tau);
        vec3 vd = normalize(cameraPosition - p), sd = normalize(cross(vec3(0.0, 1.0, 0.0), vd)); vec3 wp = p + sd * position.x * wd + vec3(0.0, 1.0, 0.0) * (position.y - 0.9) * ln;
        vA = w.w * step(0.04, y) * step(rr.x, w.w * 1.3) * smoothstep(1.2, 2.2, d) * 0.7; vQ = position.xy; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); if (vA < 0.02) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
      fragmentShader: 'uniform vec3 uLum; varying float vA; varying vec2 vQ; void main(){ float e = 1.0 - smoothstep(0.1, 0.5, length(vec2(vQ.x, (vQ.y - 0.5) * 0.9))); gl_FragColor = vec4(uLum * vec3(0.86, 0.94, 1.0) * (0.8 + 0.8 * e), vA * e); }' })); }
  const SHEDF = `vec4 sh = uShed[int(tb.w + 0.5)]; float age = uT - sh.x, k = clamp(sh.w, 0.6, 1.5); vec3 d3 = vec3(sh.y, 0.0, sh.z), sd3 = vec3(-sh.z, 0.0, sh.y);`;
  { const n = N * SHED, tb = new Float32Array(n * 4), rr = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const ti = Math.floor(i / SHED), t = list[ti]; tb.set([t.x, treeScale(t), t.z, ti], i * 4); rr.set([hash(i, 41), hash(i, 42), hash(i, 43), hash(i, 44)], i * 4); }
    fx(quadGeo(n, [['tb', tb, 4], ['rr', rr, 4]]), new THREE.ShaderMaterial({ uniforms: US, side: THREE.DoubleSide, vertexShader: `${head}
      void main(){ ${SHEDF} float a = rr.x * 6.2831, rad = 1.3 * sqrt(rr.y) * tb.y; vec3 p0 = vec3(tb.x + cos(a) * rad, (1.25 + 1.95 * rr.z * (1.0 - 0.45 * rr.y)) * tb.y, tb.z + sin(a) * rad) + (rr.w > 0.5 ? d3 * (0.45 + 0.6 * rr.w) : vec3(cos(a), 0.0, sin(a)) * 0.5) * tb.y;
        float up = dot(p0 - vec3(tb.x, 0.0, tb.z), d3), tau = age - 0.16 * rr.w - 0.1 * (up / 1.3 + 1.0);
        vec3 v0 = (rr.w > 0.5 ? d3 * (1.9 + 4.2 * rr.z) : d3 * 0.9 + vec3(cos(a), 0.0, sin(a)) * (1.0 + 2.2 * rr.z)) * k + sd3 * (rr.x - 0.5) * 2.2 + vec3(0.0, 0.2 + 2.3 * rr.w * rr.w, 0.0);
        float tl = (v0.y + sqrt(v0.y * v0.y + 19.6 * (p0.y - 0.03))) / 9.8, ts = tau - tl, fly = min(tau, tl); vec3 p = p0 + v0 * fly + vec3(0.0, -4.9 * fly * fly, 0.0), v = v0 + vec3(0.0, -9.8 * fly, 0.0);
        float sheet = 1.0 - smoothstep(0.0, 0.42, tau), d = length(cameraPosition - p), far = max(1.0, d * 0.1); vec3 vd = cameraPosition - p; vec3 dir = normalize(v), side = normalize(cross(dir, vd));
        bool bead = rr.w > 0.35; float wd = (bead ? 0.009 + 0.009 * rr.z : 0.005 + 0.005 * rr.z) * far, ln = bead ? wd * (1.6 + 0.12 * length(v)) : (0.05 + length(v) * 0.022); float al = (bead ? 0.6 : 0.34) * (0.55 + 0.45 * smoothstep(0.05, 0.3, tau));
        if (ts > 0.0) { float b = rr.y * 6.2831 + rr.w * 9.0; p = vec3(p.x, 0.03, p.z) + vec3(cos(b), 0.0, sin(b)) * ts * (0.5 + 0.9 * rr.z) + d3 * ts * 0.7; p.y += (1.5 + 1.2 * rr.x) * ts - 4.9 * ts * ts; dir = vec3(0.0, 1.0, 0.0); side = normalize(cross(dir, vd)); wd = 0.013 * far; ln = 0.02 * far; al *= step(0.0, p.y) * (1.0 - smoothstep(0.2, 0.5, ts)); }
        vec3 wp = p + side * position.x * wd + dir * (position.y - 0.5) * ln; vA = al * step(0.0, tau) * step(0.0, age) * step(sh.x, 9000.0) * smoothstep(1.2, 2.4, d); vQ = position.xy; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); if (vA < 0.02) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
      fragmentShader: 'uniform vec3 uLum; varying float vA; varying vec2 vQ; void main(){ float e = 1.0 - smoothstep(0.15, 0.5, abs(vQ.x)), t = 1.0 - smoothstep(0.3, 0.5, abs(vQ.y - 0.5)); gl_FragColor = vec4(uLum * vec3(0.84, 0.93, 1.0) * (0.75 + 0.7 * e), vA * (0.3 + 0.7 * e) * t); }' })); }
  // the sheet itself: streaky curtains of water that fly off the lee side, stretch, and tear into shreds as the drops take over
  { const PER = 11, n = N * PER, tb = new Float32Array(n * 4), rr = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const ti = Math.floor(i / PER), t = list[ti]; tb.set([t.x, treeScale(t), t.z, ti], i * 4); rr.set([hash(i, 51), hash(i, 52), hash(i, 53), hash(i, 54)], i * 4); }
    const b = quadGeo(n, [['tb', tb, 4], ['rr', rr, 4]]); b.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
    fx(b, new THREE.ShaderMaterial({ uniforms: US, side: THREE.DoubleSide, vertexShader: `${head} varying vec2 vU;
      void main(){ ${SHEDF} float tau = age - 0.14 * rr.w, life = 0.85 + 0.5 * rr.x, u = tau / life; float an = (rr.z + 0.37 * floor(rr.w * 9.0)) * 6.2831; vec3 rd = vec3(cos(an), 0.0, sin(an)); vec3 p0 = vec3(tb.x, (1.5 + 1.5 * rr.y) * tb.y, tb.z) + rd * 1.25 * tb.y;
        vec3 v0 = (d3 * 1.3 + rd * 1.5) * k * (0.6 + 0.6 * rr.y) + vec3(0.0, 0.6 + 1.6 * rr.w, 0.0), p = p0 + v0 * tau + vec3(0.0, -4.9 * tau * tau, 0.0), v = v0 + vec3(0.0, -9.8 * tau, 0.0); p.y = max(p.y, 0.2);
        vec3 dir = normalize(v), vd = cameraPosition - p, side = normalize(cross(dir, vd)); float ln = 1.0 + 1.5 * u, wd = 0.9 + 0.6 * rr.y + 0.7 * u; vec3 wp = p + dir * position.y * ln + side * position.x * wd;
        vA = step(0.0, tau) * step(sh.x, 9000.0) * (1.0 - smoothstep(0.55, 1.0, u)) * smoothstep(0.0, 0.12, u) * smoothstep(1.5, 3.4, length(vd)); vU = vec2(u, rr.x); vQ = position.xy + 0.5; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); if (vA < 0.005) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
      fragmentShader: `uniform vec3 uLum; varying float vA; varying vec2 vQ; varying vec2 vU; ${NOISE3} void main(){ float sd = vU.y * 30.0, wob = chN3(vec3(vQ * 3.0, sd)) - 0.5; vec2 q = vQ + vec2(0.12 * wob, 0.2 * wob);
        float cu = chN3(vec3(q.x * 5.0 + sd, q.y * 2.6 - vU.x * 2.0, vU.y * 9.0)), fi = chN3(vec3(q.x * 34.0 + sd, q.y * 7.0 - vU.x * 5.0, 2.0)), dr = chN3(vec3(q * vec2(60.0, 46.0) + sd, vU.x * 6.0));
        vec2 c = (vQ - 0.5) * 2.0; float edge = 1.0 - smoothstep(0.25, 1.0, length(c * vec2(1.0, 0.95)) + 0.5 * wob), th = mix(0.18, 0.62, vU.x), film = smoothstep(th, th + 0.45, cu * 0.75 + 0.35 * edge) * edge, beads = smoothstep(0.66, 0.8, dr) * edge * smoothstep(0.1, 0.5, vU.x);
        gl_FragColor = vec4(uLum * (vec3(0.62, 0.82, 1.0) * (0.75 + 0.35 * fi) + vec3(0.35) * smoothstep(0.62, 0.85, fi)), vA * (film * (0.3 + 0.38 * fi) + 0.5 * beads)); }` }), 6); }
  { const tb = new Float32Array(N * 4), rr = new Float32Array(N * 4); list.forEach((t, i) => { tb.set([t.x, treeScale(t), t.z, i], i * 4); rr.set([hash(i, 61), hash(i, 62), hash(i, 63), hash(i, 64)], i * 4); });
    const b = quadGeo(N, [['tb', tb, 4], ['rr', rr, 4]]); b.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5], 3)); b.setIndex([0, 2, 1, 0, 3, 2]);
    const m = fx(b, new THREE.ShaderMaterial({ uniforms: US, side: THREE.DoubleSide, vertexShader: `${head} varying vec2 vL;
      void main(){ ${SHEDF} vec3 c = vec3(tb.x, 0.014, tb.z) + d3 * (1.5 + 1.3 * k); vec3 wp = c + d3 * position.x * (5.2 + 1.5 * k) + sd3 * position.z * 4.2; vA = smoothstep(0.35, 1.2, age) * (1.0 - smoothstep(4.5, 9.5, age)) * step(sh.x, 9000.0); vL = position.xz * 2.0; vQ = wp.xz;
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); if (vA < 0.005) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
      fragmentShader: `uniform vec3 uLum; uniform float uT; varying float vA; varying vec2 vQ; varying vec2 vL; ${NOISE3} void main(){ float n = chN3(vec3(vQ * 1.7, 1.0)) * 0.6 + chN3(vec3(vQ * 5.0, 3.0)) * 0.4, m = 1.0 - smoothstep(0.35, 1.0, length(vL) + 0.55 * (n - 0.5));
        float gl = step(0.988, chH(vec3(floor(vQ * 30.0), floor(uT * 4.0)))) * m; gl_FragColor = vec4(mix(vec3(0.03, 0.05, 0.07), uLum * 1.3, gl), vA * (0.42 * m + 0.5 * gl)); }` }), 1);
    m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2; m.material.polygonOffsetUnits = -2; }

  const sheds = list.map((t) => (state.shed ? state.shed(t) || [] : []).slice().sort((a, b) => a - b).map((t0) => { const w = (state.wind && state.wind(t, t0 + 0.02)) || still, l = Math.hypot(w.dx, w.dz) || 1; return [t0, l > 0.01 ? w.dx / l : 1, l > 0.01 ? w.dz / l : 0, w.k || 1]; }));
  const lum = new THREE.Color();
  g.userData.step = (T, world) => {
    if (world && world.camera) { const c = world.camera.getWorldPosition(V(0, 0, 0)); U.uCam.value.set(c.x, c.y, c.z, state.clear ? Math.max(0, state.clear(T)) : 2); }
    U.uT.value = T; const W4 = U.uW.value, S = U.uS.value, SH = US.uShed.value;
    list.forEach((t, i) => {
      const w = (state.wind && state.wind(t, T)) || still, l = Math.hypot(w.dx, w.dz); W4[i * 4] = Math.max(0, w.k || 0); W4[i * 4 + 1] = l > 0.01 ? w.dx / l : 1; W4[i * 4 + 2] = l > 0.01 ? w.dz / l : 0; W4[i * 4 + 3] = clamp01(state.wet ? state.wet(t, T) : 0); S[i] = clamp01(state.split ? state.split(t, T) : 0);
      let cur = null; for (const s of sheds[i]) if (s[0] <= T) cur = s; if (cur) SH.set(cur, i * 4); else SH.set([9999, 1, 0, 1], i * 4);
    });
    const sun = world && world.sun; if (state.light) lum.setScalar(lerp(0.25, 1, clamp01(state.light(T)))); else if (sun) { lum.copy(sun.color).lerp(C('#ffffff'), 0.4).multiplyScalar(Math.min(1.15, Math.max(0.3, (sun.intensity / 4.9) * (0.3 * sun.color.r + 0.6 * sun.color.g + 0.1 * sun.color.b + 0.15)))); } else lum.setScalar(1);
    U.uLum.value.copy(lum);
  };
  g.userData.uniforms = U; g.userData.step(0, null); return g;
}

// ================================================================ a detailed cherry (hero and branch)
// Shape, in units of the fruit's radius: fatter shoulders, a deep stem bowl at the top, a shallow suture down one side, a soft point below.
const BOWL = 0.36, SUT_AZ = 2.2;
const groove = (n) => { const phi = Math.acos(Math.max(-1, Math.min(1, n.y))); let az = Math.atan2(n.x, n.z) - SUT_AZ; az = ((az + Math.PI) % TAU + TAU) % TAU - Math.PI; return BOWL * Math.exp(-((phi / 0.44) ** 2)) + 0.04 * Math.exp(-(((az * Math.sin(phi)) / 0.09) ** 2)) * sm(2.9, 1.6, phi); };
const shapeAt = (n, out = new THREE.Vector3()) => { const r = 1 + 0.09 * n.y + 0.045 * Math.pow(Math.max(0, -n.y), 5) - groove(n); return out.set(n.x * r, n.y * r * 0.95, n.z * r * 0.94); };
function fruitGeo(seg = 96) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.72)), p = g.attributes.position, nn = g.attributes.normal, dir = new Float32Array(p.count * 3), gr = new Float32Array(p.count), n = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), t1 = V(0, 0, 0), t2 = V(0, 0, 0), e = 0.012;
  for (let i = 0; i < p.count; i++) {
    n.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); dir.set([n.x, n.y, n.z], i * 3); gr[i] = groove(n);
    t1.set(n.z, 0, -n.x); if (t1.lengthSq() < 1e-6) t1.set(1, 0, 0); t1.normalize(); t2.crossVectors(n, t1).normalize();
    const pa = shapeAt(a.copy(n).addScaledVector(t1, e).normalize(), V(0, 0, 0)), pb = shapeAt(a.copy(n).addScaledVector(t1, -e).normalize(), V(0, 0, 0)), pc = shapeAt(a.copy(n).addScaledVector(t2, e).normalize(), V(0, 0, 0)), pd = shapeAt(a.copy(n).addScaledVector(t2, -e).normalize(), V(0, 0, 0));
    b.crossVectors(pa.sub(pb), pc.sub(pd)).normalize(); if (b.dot(n) < 0) b.negate(); nn.setXYZ(i, b.x, b.y, b.z); shapeAt(n, a); p.setXYZ(i, a.x, a.y, a.z);
  }
  g.setAttribute('aDir', new THREE.BufferAttribute(dir, 3)); g.setAttribute('aGr', new THREE.BufferAttribute(gr, 1)); return g;
}
const CRACK = `uniform float uSplit; uniform float uGash; uniform float uEnd; float chTri(float x){ return abs(fract(x) - 0.5) * 4.0 - 1.0; }
float chAzc(float phi){ return 0.055 * chTri(phi * 1.3 + 0.2) + 0.03 * chTri(phi * 4.1 + 0.6) + 0.012 * chTri(phi * 11.0); }
float chEnd(){ return mix(0.5, uEnd, smoothstep(0.0, 0.62, uSplit)); }
/* distance (on the unit fruit) outside the open tear; negative inside it */
float chCrack(vec3 n){ float phi = acos(clamp(n.y, -1.0, 1.0)), az = atan(n.x, n.z) - chAzc(phi), pe = chEnd(), u = clamp((phi - 0.1) / (pe - 0.1), 0.0, 1.0);
  float w = 0.125 * uGash * smoothstep(0.02, 0.62, uSplit) * pow(max(sin(3.14159 * pow(u, 0.8)), 0.0), 0.8) * (1.0 + 0.22 * chTri(phi * 6.3 + 0.3) + (uGash > 1.5 ? 0.16 * chTri(phi * 3.1 + 0.7 * step(0.0, az)) : 0.0)); float d = abs(az) * sin(phi) - w; if (phi > pe) d = max(d, (phi - pe)) + 0.0; if (phi < 0.1) d = max(d, 0.1 - phi); return uSplit < 0.02 ? 1.0 : d; }
`;
const FLOW = 'float chFlow(vec2 uv, float sp){ float p0 = fract(uT * sp), p1 = fract(uT * sp + 0.5); return mix(chN3(vec3(uv.x, uv.y - p0 * 1.6, 1.0)), chN3(vec3(uv.x + 3.1, uv.y - p1 * 1.6, 5.0)), abs(1.0 - 2.0 * p0)); }\n';
/** The flesh under the skin, seen through the tear: pale in the middle, red under the skin, with juice that wells up from the low end and flows. */
function fleshMat() {
  const u = { uEm: { value: 0.28 }, uSplit: { value: 0 }, uGash: { value: 1 }, uEnd: { value: 2.2 }, uJuice: { value: 0 }, uT: { value: 0 }, cCore: { value: C('#f8d8a8') }, cRim: { value: C('#d42a3a') }, cJuice: { value: C('#b00c1e') } };
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = `attribute vec3 aDir; varying vec3 vDir;\n${sh.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vDir = aDir;');
    sh.fragmentShader = `uniform float uEm; uniform float uJuice; uniform float uT; uniform vec3 cCore; uniform vec3 cRim; uniform vec3 cJuice; varying vec3 vDir; float chFill = 0.0;\n${NOISE3}${CRACK}${FLOW}${sh.fragmentShader}`
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 n = normalize(vDir); float ins = -chCrack(n), phi = acos(clamp(n.y, -1.0, 1.0)), az = atan(n.x, n.z), pe = chEnd(); vec3 c = mix(cRim, cCore, smoothstep(0.0, 0.085, ins)); c *= 0.88 + 0.24 * chN3(vec3(phi * 46.0, az * 7.0, 3.0));
          float top = pe - (pe - 0.15) * uJuice * 0.62; chFill = smoothstep(top - 0.12, top + 0.12, phi + 0.08 * chN3(vec3(az * 30.0, uT * 0.7, 1.0))) * step(0.01, uJuice);
          c = mix(c, cJuice * (0.7 + 0.8 * chFlow(vec2(az * 26.0, phi * 9.0), 0.45)), 0.8 * chFill); diffuseColor.rgb = c; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughness, 0.2, chFill);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uEm;');
  };
  m.customProgramCacheKey = () => 'ch-flesh'; m.userData.u = u; return m;
}
/** The skin of a detailed cherry. Uniforms in material.userData.u. */
function skinMat() {
  const u = { uSplit: { value: 0 }, uGash: { value: 1 }, uEnd: { value: 2.2 }, uSwell: { value: 0 }, uSugar: { value: 0 }, uWet: { value: 0 }, uShine: { value: 0 }, uT: { value: 0 }, uSeed: { value: 0 }, uLight: { value: 1 }, cA: { value: C('#d2101e') }, cB: { value: C('#7a0616') }, cDark: { value: C('#3a020a') }, cEdge: { value: C('#ffb9a0') }, cSugar: { value: C('#ff5a1e') } };
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.24, metalness: 0 }); m.defines = { ...(m.defines || {}), GLOW: 'chGlow' };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = `attribute vec3 aDir; attribute float aGr; uniform float uSwell; varying vec3 vDir; varying vec3 vOp; varying vec3 vOv;\n${CRACK}${sh.vertexShader}`
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed = transformed * (1.0 + 0.18 * uSwell) + aDir * aGr * 0.55 * uSwell; vDir = aDir;
        { float d = chCrack(aDir), open = smoothstep(0.02, 0.5, uSplit), lip = exp(-max(d, 0.0) / 0.075) * open; float phi = acos(clamp(aDir.y, -1.0, 1.0)), sg = sign(atan(aDir.x, aDir.z) - chAzc(phi)); vec3 tz = normalize(vec3(aDir.z, 0.0, -aDir.x) + 1e-5);
          transformed += objectNormal * 0.05 * lip + tz * sg * 0.035 * lip; }
        vOp = transformed; vOv = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz - transformed;`);
    sh.fragmentShader = `uniform float uSwell; uniform float uSugar; uniform float uWet; uniform float uShine; uniform float uT; uniform float uSeed; uniform float uLight; uniform vec3 cA; uniform vec3 cB; uniform vec3 cDark; uniform vec3 cEdge; uniform vec3 cSugar; varying vec3 vDir; varying vec3 vOp; varying vec3 vOv; float chGlow = 0.0; float chRo = 0.0;\n${NOISE3}${CRACK}${FLOW}${sh.fragmentShader}`
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 n = normalize(vDir); float d = chCrack(n); if (d < 0.0) discard; float phi = acos(clamp(n.y, -1.0, 1.0)), az = atan(n.x, n.z), open = smoothstep(0.02, 0.5, uSplit);
          float nz = chN3(n * 3.1 + uSeed) * 0.6 + chN3(n * 9.0 + uSeed * 2.0) * 0.4; vec3 c = mix(cA, cB, clamp(0.2 + 0.75 * nz - 0.25 * n.y, 0.0, 1.0));
          float saz = az - ${SUT_AZ.toFixed(2)}; saz = mod(saz + 3.14159, 6.28318) - 3.14159; float sut = exp(-pow(saz * sin(phi) / 0.07, 2.0)) * smoothstep(2.9, 1.6, phi), bowl = exp(-pow(phi / 0.4, 2.0));
          c = mix(c, cDark, clamp(0.55 * sut + 0.75 * bowl, 0.0, 1.0) * (1.0 - 0.45 * uSwell));
          vec3 cq = floor(n * 34.0 + uSeed); float sp = step(0.9, chH(cq)) * smoothstep(0.32, 0.1, length(fract(n * 34.0 + uSeed) - 0.5)); c = mix(c, c * 1.5 + vec3(0.1, 0.03, 0.02), 0.6 * sp);
          c = mix(c, cSugar, 0.2 * uSugar); c *= 1.0 + 0.12 * uSwell + 0.1 * uShine;
          float pe = chEnd(), run = smoothstep(0.58, 0.86, uSplit), taz = (az - chAzc(pe)) * sin(phi), tw = uGash > 1.5 ? 0.075 : 0.035, trail = (1.0 - smoothstep(tw, tw + 0.035, abs(taz + 0.025 * sin(phi * 14.0)))) * step(pe - 0.05, phi) * step(phi, pe + (3.05 - pe) * run) * step(0.58, uSplit);
          float fl = chFlow(vec2(az * 26.0, phi * 9.0), 0.45), riv = 0.35 * uWet * smoothstep(0.6, 0.78, chFlow(vec2(az * 9.0, phi * 3.2), 0.3)) * smoothstep(0.25, 0.7, phi);
          c = mix(c, cDark * (1.2 + 1.6 * fl), 0.8 * trail); chRo = max(trail, 0.8 * riv); c *= 1.0 - 0.12 * riv;
          c = mix(c, cDark, (1.0 - smoothstep(0.0, 0.06, d)) * open * 0.85); c = mix(c, cEdge, (1.0 - smoothstep(0.0, uGash > 1.5 ? 0.05 : 0.016, d)) * open); diffuseColor.rgb = c; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(mix(0.26, 0.1, max(max(uSwell, uWet), uShine)), 0.05, chRo);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 vv = normalize(vViewPosition); float nv = clamp(dot(normal, vv), 0.0, 1.0); vec3 ov = normalize(vOv); float sp = 0.0;
          for (int l = 0; l < 3; l++) { float fl = float(l); vec3 q = (vOp - ov * (0.1 + 0.14 * fl)) * (13.0 + 5.0 * fl) + uSeed + fl * 7.7, ce = floor(q), f = fract(q) - 0.5; float h = chH(ce); vec3 o = vec3(chH(ce + 1.3), chH(ce + 2.7), chH(ce + 4.1)) - 0.5;
            float tw = 0.5 + 0.5 * sin(uT * (4.0 + 5.0 * h) + h * 40.0); sp += step(0.66, h) * smoothstep(0.17, 0.02, length(f - o * 0.6)) * tw * (1.0 - 0.22 * fl); }
          sp *= uSugar * smoothstep(0.1, 0.5, nv); totalEmissiveRadiance += cSugar * uSugar * (0.06 + 0.3 * pow(nv, 1.6)) + vec3(1.0, 0.8, 0.42) * sp * 2.4; chGlow = clamp(sp * 0.85, 0.0, 1.0);
          totalEmissiveRadiance += diffuseColor.rgb * 0.2 * uLight + vec3(1.0) * chRo * uLight * 0.22 * pow(max(dot(normal, normalize(vec3(-0.2, 0.6, 0.77))), 0.0), 3.0);
          float soft = pow(max(dot(normal, normalize(vec3(-0.38, 0.72, 0.58))), 0.0), 7.0), bx = max(dot(normal, normalize(vec3(0.5, 0.3, 0.8))), 0.0), bar = 0.45 * pow(bx, 16.0) + 0.7 * pow(bx, 120.0);
          totalEmissiveRadiance += uLight * (vec3(1.0, 0.93, 0.92) * soft * (0.2 + 0.25 * max(uSwell, uShine)) + vec3(1.0) * bar * (0.12 + 0.5 * uShine + 0.25 * uWet)); }`);
  };
  m.customProgramCacheKey = () => 'ch-skin'; m.userData.u = u; return m;
}
/** Clear water: fresnel edge, a window highlight, a small one. */
function waterMat() {
  return blendKeepAlpha(new THREE.ShaderMaterial({ uniforms: { uLight: { value: 1 } }, side: THREE.DoubleSide, vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 p = vec4(position, 1.0); vec3 n = normal;\n#ifdef USE_INSTANCING\n p = instanceMatrix * p; n = mat3(instanceMatrix) * n;\n#endif\n vec4 mv = modelViewMatrix * p; vN = normalize(normalMatrix * n); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uLight; varying vec3 vN; varying vec3 vV; void main(){ vec3 N = normalize(vN), V = normalize(vV); if (dot(N, V) < 0.0) N = -N; float nv = clamp(dot(N, V), 0.0, 1.0), fr = pow(1.0 - nv, 2.2); float s1 = pow(max(dot(N, normalize(vec3(-0.38, 0.72, 0.58))), 0.0), 60.0), s2 = pow(max(dot(N, normalize(vec3(0.45, 0.4, 0.8))), 0.0), 18.0) * 0.35; vec3 c = vec3(0.82, 0.93, 1.0) * (0.25 + 0.9 * fr) + vec3(1.0) * (s1 * 2.2 + s2); gl_FragColor = vec4(c * uLight, clamp(0.1 + 0.6 * fr + s1 + s2, 0.0, 0.95)); }' }));
}
let LEAFG = null;
/** A long cupped leaf hanging from its base (origin), tip at -y. */
function leafMesh(len = 0.3, mat) {
  LEAFG ||= (() => { const g = new THREE.PlaneGeometry(0.46, 1, 6, 12).translate(0, -0.5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 0.23, y = -p.getY(i); p.setZ(i, 0.07 * x * x - 0.16 * y * y + 0.02 * Math.sin(y * 9) * x); } g.computeVertexNormals(); return g; })();
  const m = new THREE.Mesh(LEAFG, mat); m.scale.setScalar(len); m.castShadow = true; m.receiveShadow = true; return noRay(m);
}
const leafMat = () => { const m = new THREE.MeshStandardMaterial({ map: leafHiTex(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.42, metalness: 0 }); m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * (gl_FrontFacing ? 0.16 : 0.4);'); }; m.customProgramCacheKey = () => 'ch-leafhi'; return m; };
const bowlY = (s) => 0.95 * ((1.09 - BOWL) * (1 + 0.18 * s) + BOWL * 0.55 * s);
const onFruit = (phi, az, s, out = new THREE.Vector3()) => { const n = V(Math.sin(phi) * Math.sin(az), Math.cos(phi), Math.sin(phi) * Math.cos(az)), g = groove(n); return shapeAt(n, out).multiplyScalar(1 + 0.18 * s).addScaledVector(n, g * 0.55 * s); };
const tri = (x) => Math.abs(x - Math.floor(x) - 0.5) * 4 - 1, azc = (phi) => 0.055 * tri(phi * 1.3 + 0.2) + 0.03 * tri(phi * 4.1 + 0.6) + 0.012 * tri(phi * 11.0);

/**
 * One detailed cherry of radius r hanging from its stem bowl (group origin); the stem rises to stemTop (local).
 * userData.set({ puddle, sugar, swell, split, wet, shine, T, light, fall }) keeps what is not named; userData.juiceDrop (Vector3, group space);
 * userData.centre() -> Vector3 (group space).
 */
function fruit({ r = 0.045, seg = 48, seed = 1, stem = [[0, 0, 0], [0.12, 0.9, 0.02], [0.45, 2.1, 0.05], [0.7, 3.3, 0]], puddle = false, beads = 14, star = false, gash = 1, end = 2.2 } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(), mat = skinMat(), u = mat.userData.u; u.uSeed.value = seed * 3.7; body.scale.setScalar(r); g.add(body);
  const geo = fruitGeo(seg), skin = new THREE.Mesh(geo, mat); skin.castShadow = true; skin.receiveShadow = true; body.add(skin);
  const fleshM = fleshMat(); { const f = fleshM.userData.u; f.uGash.value = u.uGash.value = gash; f.uEnd.value = u.uEnd.value = end; if (gash > 1.5) { u.cEdge.value = C('#4a0410'); f.cCore.value = C('#e8a78c'); f.cRim.value = C('#b8303c'); f.uEm.value = 0.1; fleshM.roughness = 0.9; } }
  const flesh = new THREE.Mesh(fruitGeo(Math.max(28, seg / 2)), fleshM); flesh.scale.setScalar(0.95); body.add(flesh);
  const juiceM = new THREE.MeshStandardMaterial({ color: '#a80a1c', roughness: 0.04, emissive: '#6a0410', emissiveIntensity: 0.55 }), bead = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), juiceM); body.add(noRay(bead));
  const stemPts = stem.map(([x, y, z]) => V(x * r, y * r, z * r)), sg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stemPts), 20, r * 0.075, 7, false); { const p = sg.attributes.position, col = new Float32Array(p.count * 3), top = stemPts[stemPts.length - 1].y; for (let i = 0; i < p.count; i++) { const k = clamp01(p.getY(i) / top), c = C('#9db43c').lerp(C('#7a6a30'), sm(0.75, 1, k)); col.set([c.r, c.g, c.b], i * 3); } sg.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
  const st = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })); st.castShadow = true; g.add(st);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(r * 0.13, 10, 8), new THREE.MeshStandardMaterial({ color: '#6a5a2c', roughness: 0.7 })); knob.position.copy(stemPts[stemPts.length - 1]); g.add(knob);
  const wm = waterMat(); let pud = null, prof = null;
  if (puddle) { const N2 = 40, pts = []; for (let i = 0; i <= N2; i++) { const q = i / N2, rr = 0.05 + 0.95 * q; pts.push(new THREE.Vector2(rr, 0.1 * (Math.exp(-(1 - q) / 0.1) + 0.9 * Math.exp(-q / 0.07)))); } pud = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), wm); pud.geometry.computeVertexNormals(); pud.renderOrder = 4; g.add(noRay(pud));
    prof = Array.from({ length: 60 }, (_, i) => { const phi = (i / 59) * 0.5, p = onFruit(phi, 0, 0); return [Math.hypot(p.x, p.z), p.y]; }); }
  const bd = beads ? new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 7), wm, beads) : null; if (bd) { bd.frustumCulled = false; bd.renderOrder = 4; body.add(noRay(bd)); }
  let sprite = null; if (star) { sprite = new THREE.Sprite(blendKeepAlpha(new THREE.SpriteMaterial({ map: starTex(), color: '#ffffff', depthTest: false }), true)); sprite.renderOrder = 8; body.add(noRay(sprite)); }
  const S = { puddle: 0, sugar: 0, swell: 0, split: 0, wet: 0, shine: 0, T: 0, light: 1, fall: 0 }, mx = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V(0, 0, 0), up = V(0, 1, 0), drop = V(0, 0, 0);
  g.userData.juiceDrop = drop; g.userData.state = S; g.userData.stemTop = stemPts[stemPts.length - 1].clone(); g.userData.r = r;
  g.userData.centre = (out = new THREE.Vector3()) => out.set(0, body.position.y, 0);
  g.userData.set = (o = {}) => {
    for (const k of Object.keys(S)) if (o[k] !== undefined) S[k] = k === 'T' || k === 'fall' ? o[k] : clamp01(o[k]);
    const s = S.swell, sp = S.split; u.uSplit.value = sp; u.uSwell.value = s; u.uSugar.value = S.sugar; u.uWet.value = S.wet; u.uShine.value = S.shine; u.uT.value = S.T; u.uLight.value = S.light; wm.uniforms.uLight.value = lerp(0.35, 1, S.light);
    body.position.y = -bowlY(s) * r; flesh.scale.setScalar(0.95 * (1 + 0.18 * s)); flesh.visible = sp > 0.02; { const fu = fleshM.userData.u; fu.uSplit.value = sp; fu.uJuice.value = sm(0.28, 0.72, sp) * (gash > 1.5 ? 0.42 : 1); fu.uT.value = S.T; }
    // the juice: wells up at the low end of the tear, runs down the skin, hangs under the fruit, falls
    const pe = lerp(0.5, end, sm(0, 0.62, sp)), well = sm(0.32, 0.6, sp), run = sm(0.58, 0.86, sp), fall = sm(0.88, 1, sp), phi = lerp(pe, Math.PI, run), az = azc(pe); onFruit(Math.min(phi, 3.1), az, s, p);
    const br = 0.13 * well * (1 - 0.25 * fall); bead.visible = sp > 0.3; const n = p.clone().normalize(); bead.position.copy(p).addScaledVector(n, br * 0.45); bead.position.y -= 0.2 * sm(0.84, 0.9, sp) + (3.6 * fall * fall) + S.fall / r; bead.scale.set(br * (1 - 0.2 * fall), br * (1.15 + 0.5 * sm(0.8, 0.92, sp)), br * (1 - 0.2 * fall));
    drop.copy(bead.position).multiplyScalar(r); drop.y += body.position.y;
    if (pud) { const lv = S.puddle, level = prof[0][1] + (prof[prof.length - 1][1] - prof[0][1]) * 0.78 * Math.pow(lv, 0.6); let rad = 0.02; for (const [rr, y] of prof) if (y <= level) rad = rr; pud.visible = lv > 0.01; const k = 1 + 0.18 * s; pud.scale.set(rad * r * k, r * 0.45 * Math.min(1, lv * 3), rad * r * k); pud.position.y = (level - prof[0][1]) * r * k * 0.98 + 0.001; }
    if (bd) { for (let i = 0; i < beads; i++) { const ph = 0.5 + 1.5 * hash(i, seed + 3), a2 = hash(i, seed + 4) * TAU, sz = (0.035 + 0.06 * hash(i, seed + 5)) * sm(hash(i, seed + 6) * 0.6, hash(i, seed + 6) * 0.6 + 0.4, S.wet); onFruit(ph, a2, s, p); const nn = p.clone().normalize(); q.setFromUnitVectors(up, nn); mx.compose(p, q, V(sz, sz * 0.62, sz)); bd.setMatrixAt(i, mx); } bd.instanceMatrix.needsUpdate = true; bd.visible = S.wet > 0.02; }
    if (sprite) { onFruit(0.95, 0.42, s, p); sprite.position.copy(p).multiplyScalar(1.02); const k = S.shine * (0.9 + 0.12 * Math.sin(S.T * 5 + seed)); sprite.scale.setScalar(1.9 * k); sprite.visible = k > 0.02; sprite.material.opacity = Math.min(1, k * 1.2) * lerp(0.4, 1, S.light); }
  };
  g.userData.set({}); return g;
}

/**
 * The macro cherry (radius 0.06 m) on its stem, with a twig and leaves above it (twig: false = only the fruit and its stem). Origin at the stem bowl; the tear faces +z.
 * userData.set({ puddle, sugar, swell, split, wet, T, light, fall }): all 0..1 except T (film time, for the twinkle) and fall (extra metres the loose drop has fallen).
 */
export function heroCherry({ twig = true } = {}) {
  const r = 0.06, g = fruit({ r, seg: 128, seed: 2, puddle: true, beads: 26, stem: [[0, -0.02, 0], [0.1, 0.9, 0.03], [0.42, 2.2, 0.08], [0.72, 3.5, 0.02]] }), top = g.userData.stemTop; if (!twig) return g; const lm = leafMat();
  const tw = new THREE.Mesh(taperTube([V(top.x - 0.36, top.y + 0.035, -0.03), V(top.x - 0.12, top.y + 0.012, 0.0), V(top.x + 0.02, top.y + 0.012, 0.005), V(top.x + 0.3, top.y + 0.06, -0.04)], 0.017, 0.011, { radial: 8, tub: 12 }), barkMat()); tw.castShadow = true; g.add(tw);
  const spur = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), barkMat({ vertexColors: false })); spur.position.set(top.x, top.y + 0.008, top.z); spur.scale.set(1.1, 0.8, 1); g.add(spur);
  for (const [x, y, z, len, rx, ry, rz] of [[top.x - 0.07, top.y + 0.01, -0.012, 0.33, 0.2, 0.5, 0.5], [top.x + 0.16, top.y + 0.035, -0.03, 0.3, 0.35, -0.5, -0.55], [top.x - 0.25, top.y + 0.025, -0.03, 0.27, 0.5, 0.2, 0.25]]) { const l = leafMesh(len, lm); l.position.set(x, y, z); l.rotation.set(rx, ry, rz); g.add(l); }
  return g;
}

/**
 * A fruiting branch about 1.1 m long along x (origin at its middle) with n detailed cherries (radius 0.045 m) in bunches of three and long leaves.
 * userData.set(i, { swell, split, wet, shine, T, light }), userData.all((i) => ({...})), userData.at(i) -> Vector3 (branch space, the cherry's centre now),
 * userData.sway(T, k) (k 0..1.5: wind), userData.n.
 */
export function cherryBranch({ n = 9, seed = 1 } = {}) {
  const g = new THREE.Group(), R = rng(seed * 13 + 5), lm = leafMat(), bm = barkMat(), bm2 = barkMat({ vertexColors: false }), yAt = (x) => 0.03 - 0.12 * x * x - 0.05 * x;
  const tw = new THREE.Mesh(taperTube([-0.56, -0.3, 0, 0.3, 0.56].map((x) => V(x, yAt(x), 0.02 * Math.sin(x * 5))), 0.02, 0.011, { radial: 8, tub: 16 }), bm); tw.castShadow = true; g.add(tw);
  const nb = Math.ceil(n / 3), F = [], piv = [], OFF = [[-0.066, -0.168, 0.03], [0.058, -0.192, 0.045], [0.004, -0.15, -0.062]];
  for (let b = 0; b < nb; b++) {
    const x = nb === 1 ? 0 : -0.36 + (0.72 * b) / (nb - 1) + (R() - 0.5) * 0.05, pv = new THREE.Group(); pv.position.set(x, yAt(x) - 0.012, 0.012); pv.rotation.y = (R() - 0.5) * 0.5; pv.userData.ph = R() * TAU; pv.userData.ry = pv.rotation.y; g.add(pv); piv.push(pv);
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), bm2); sp.scale.set(1, 0.8, 1); pv.add(sp);
    for (let k = 0; k < 3 && F.length < n; k++) { const o = OFF[k], c = V(o[0] * (0.92 + 0.2 * R()), o[1] * (0.9 + 0.25 * R()), o[2] * (0.92 + 0.2 * R())), r = 0.045, by = bowlY(0) * r, bw = c.clone().add(V(0, by, 0));
      const f = fruit({ r, seg: 44, seed: seed * 10 + F.length + 1, star: true, beads: 10, gash: 2.5, end: 1.85, stem: [[0, -0.02, 0], [-bw.x * 0.1 / r, -bw.y * 0.35 / r, -bw.z * 0.1 / r], [-bw.x * 0.55 / r, -bw.y * 0.75 / r, -bw.z * 0.55 / r], [-bw.x / r, -bw.y / r, -bw.z / r]] });
      f.position.copy(bw); f.userData.pivot = pv; f.userData.rest = c.clone(); pv.add(f); F.push(f); }
  }
  // leaves hang behind the fruit (tilted away from the +z side) or stand up above the twig: never between the lens and a front cherry
  const leaves = []; for (let i = 0; i < 13; i++) {
    const x = -0.53 + (1.06 * i) / 12 + (R() - 0.5) * 0.04, above = i % 4 === 2, l = leafMesh(above ? 0.2 + 0.06 * R() : 0.27 + 0.1 * R(), lm), sd = i % 2 ? 1 : -1;
    const r0 = above ? [-0.15 - 0.3 * R(), (R() - 0.5) * 0.6, sd * (2.0 + 0.5 * R())] : [0.5 + 0.35 * R(), (R() - 0.5) * 0.5, sd * (0.2 + 0.7 * R())];
    l.position.set(x, yAt(x) + (above ? 0.012 : 0.0), above ? -0.008 : -0.035); l.rotation.set(...r0); l.userData.r0 = r0; l.userData.ph = R() * TAU; g.add(l); leaves.push(l);
  }
  g.userData.n = F.length; g.userData.fruits = F;
  g.userData.set = (i, o) => { if (F[i]) F[i].userData.set(o); };
  g.userData.all = (fn) => F.forEach((f, i) => f.userData.set(typeof fn === 'function' ? fn(i) : fn));
  g.userData.at = (i, out = new THREE.Vector3()) => { const f = F[i], pv = f.userData.pivot; return out.copy(f.userData.rest).applyEuler(pv.rotation).add(pv.position); };
  g.userData.sway = (T, k = 0) => {
    for (const pv of piv) { const ph = pv.userData.ph; pv.rotation.set((0.035 + 0.22 * k) * Math.sin(T * (2.3 + 4.5 * Math.min(1, k)) + ph), pv.userData.ry, (0.045 + 0.26 * k) * Math.sin(T * (1.9 + 5.2 * Math.min(1, k)) + ph * 1.7) + 0.3 * k); }
    for (const l of leaves) { const [a, b, c] = l.userData.r0, ph = l.userData.ph; l.rotation.set(a + Math.sign(a) * (0.04 + 0.25 * k) * (0.5 + 0.5 * Math.sin(T * (3.1 + 14 * Math.min(1, k)) + ph)), b + (0.03 + 0.2 * k) * Math.sin(T * (2.3 + 11 * Math.min(1, k)) + ph * 2.1), c + (0.03 + 0.2 * k) * Math.sin(T * 2.7 + ph * 1.3) + 0.25 * k); }
  };
  g.userData.sway(0, 0); return g;
}
