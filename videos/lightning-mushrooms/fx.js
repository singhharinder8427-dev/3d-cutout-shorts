// Small effects, each to its end: steam from struck logs, the flame that is blown out, the breath, the bubble at his nose, bark flakes, drips, the moth.
import * as THREE from 'three';
import { blendKeepAlpha, softSprite } from 'cutout';
import { clamp01, E, hash, lerp, noRay, SD, sm, TAU, V, W } from './base.js';
import { EV, PILE } from './map.js';
import { keep } from './land.js';
import { onLog, lean } from './logs.js';
export function fx(s, w) {
  const zero = new THREE.Matrix4().makeScale(0, 0, 0), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), S = V(1, 1, 1), P = V(0, 0, 0), NP = 170, puff = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), blendKeepAlpha(new THREE.MeshBasicMaterial({ map: softSprite(), color: '#c4d4f4', transparent: true, opacity: 0.17, depthWrite: false, fog: false })), NP); puff.renderOrder = 5; puff.name = 'steam'; s.add(keep(puff));
  const NB = 150, bit = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.35, 0.7), SD('#ffffff', { roughness: 1 }), NB), col = new THREE.Color(); for (let i = 0; i < NB; i++) bit.setColorAt(i, col.set(i % 3 ? '#7d8c98' : '#c4d0d6')); bit.name = 'bark flakes'; bit.castShadow = true; s.add(keep(bit));
  const ND = 60, drop = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 6), SD('#dff0ff', { roughness: 0.05, emissive: '#a9ccf4', emissiveIntensity: 0.5 }), ND); drop.name = 'drops'; s.add(keep(drop));
  // the tiny flame on the log
  const fl = new THREE.Group(), fg = new THREE.SphereGeometry(1, 14, 12), fp = fg.attributes.position; for (let i = 0; i < fp.count; i++) { const y = fp.getY(i), k = y > 0 ? (1 - y) ** 0.8 * 0.9 + 0.02 : 1; fp.setXYZ(i, fp.getX(i) * k, y > 0 ? y * 2.1 : y, fp.getZ(i) * k); } const m1 = new THREE.MeshBasicMaterial({ fog: false }), m2 = new THREE.MeshBasicMaterial({ fog: false }); m1.color.setRGB(1.5, 1.9, 4.2); m2.color.setRGB(3.4, 3.1, 2.4); const f1 = new THREE.Mesh(fg, m1), f2 = new THREE.Mesh(fg, m2); f1.scale.setScalar(0.042); f2.scale.setScalar(0.024); f2.position.set(0, -0.006, 0.02); fl.add(f1, f2); fl.name = 'flame'; fl.userData.popOk = 'flame'; s.add(noRay(fl)); const FP = V(1.20, 1.09, -2.52), spot = new THREE.Mesh(new THREE.CircleGeometry(0.05, 14), SD('#1b2230', { roughness: 1 })); spot.position.copy(FP).add(V(0, -0.035, 0.02)); spot.rotation.x = -0.7; spot.name = 'burnt spot'; s.add(noRay(spot));
  // steam sources: [T0, place, how many, how strong]
  const SRC = []; for (const [t, k] of [[EV.bolt1, 1], [EV.crack, 1.3], [EV.z2, 0.9], [EV.z3, 0.9], [EV.z50, 1.5]]) for (let i = 0; i < 9; i++) { const L = lean(PILE, i), o = onLog(L, 0.35 + 0.6 * hash(i, t)); SRC.push([t + 0.04 + 0.25 * hash(i, 3), o.p, k * (0.7 + 0.6 * hash(i, 5))]); }
  const FLK = []; for (let i = 0; i < NB; i++) { const L = lean(PILE, i % 9), o = onLog(L, 0.15 + 0.8 * hash(i, 11), 1.6 * (hash(i, 12) - 0.5)); FLK.push({ p: o.p, n: o.n, t: i < 24 ? EV.crack + 0.02 + 0.1 * hash(i, 13) : EV.burst + 0.1 + 2.4 * hash(i, 13), v: 0.6 + 1.1 * hash(i, 14) }); }
  return (T) => {
    const cam = w.camera; let n = 0; const put = (p, k) => { if (n >= NP || k <= 0.01) return; mx.compose(p, cam.quaternion, S.set(k, k, k)); puff.setMatrixAt(n++, mx); };
    for (const [t, p, k] of SRC) for (let j = 0; j < 4; j++) { const u = (T - t - j * 0.16) / 1.7; if (u < 0 || u > 1) continue; const a = hash(j, t) * TAU; put(P.set(p.x + 0.12 * Math.cos(a) * u + 0.10 * u, p.y + 0.05 + 0.95 * u * (0.7 + 0.5 * hash(j, 7)), p.z + 0.05 + 0.1 * u), k * (0.10 + 0.62 * Math.sqrt(u)) * Math.min(1, (1 - u) * 2.6)); }
    // flame, breath, smoke
    { const on = T > EV.bolt1 + 0.12 && T < EV.fan + 0.22, bl = sm(EV.fan, EV.fan + 0.18, T); fl.visible = on; fl.position.copy(FP); fl.rotation.z = 1.15 * bl + 0.12 * Math.sin(T * 17); const k = sm(EV.bolt1 + 0.12, EV.bolt1 + 0.4, T) * (1 - 0.95 * sm(EV.fan + 0.1, EV.fan + 0.22, T)); fl.scale.set(k * (1 + 0.1 * Math.sin(T * 23)), k * (1.1 + 0.18 * Math.sin(T * 29)), k); spot.visible = T > EV.bolt1 + 0.1 && T < W(26); const sc = Math.min(1, Math.max(0.01, T - EV.bolt1)); spot.scale.setScalar(sc);
      if (T > EV.fan - 0.02 && T < EV.fan + 0.5) for (let i = 0; i < 7; i++) { const u = (T - EV.fan + 0.02 - i * 0.03) / 0.28; if (u < 0 || u > 1) continue; const mo = w.mouth || V(1.7, 1.25, -2.0); put(P.copy(mo).lerp(FP, u).add(V(0, 0.03 * Math.sin(i * 3), 0.04)), 0.05 + 0.13 * u); }
      for (let i = 0; i < 9; i++) { const u = (T - EV.fan - 0.2 - i * 0.07) / 1.1; if (u < 0 || u > 1) continue; put(P.set(FP.x - 0.05 * u + 0.035 * Math.sin(u * 9 + i), FP.y + 0.62 * u, FP.z), (0.05 + 0.16 * u) * Math.min(1, (1 - u) * 3)); } }
    for (let i = n; i < NP; i++) puff.setMatrixAt(i, zero); puff.count = Math.max(1, n); puff.visible = n > 0; puff.instanceMatrix.needsUpdate = true;
    // bark flakes jump off and stay on the ground until the scene changes
    let any = false; FLK.forEach((f, i) => { const u = T - f.t, gone = i < 24 ? E(149) + 0.8 : W(182); if (u < 0 || T > gone) { bit.setMatrixAt(i, zero); return; } any = true; const vy = 1.2 + 1.2 * hash(i, 15), y = f.p.y + vy * u - 4.9 * u * u, tl = (vy + Math.sqrt(vy * vy + 19.6 * f.p.y)) / 9.8, v = Math.min(u, tl); q.setFromEuler(new THREE.Euler(v * 9 + i, v * 7, v * 5)); if (u > tl) q.setFromEuler(new THREE.Euler(0.1, i, 0)); const k = 0.012 + 0.016 * hash(i, 16); mx.compose(P.set(f.p.x + f.n.x * f.v * v, Math.max(0.012, y), f.p.z + Math.max(0.2, f.n.z) * f.v * v), q, S.set(k, k, k)); bit.setMatrixAt(i, mx); }); bit.visible = any; bit.instanceMatrix.needsUpdate = true;
    // drips from the wet logs, the popped bubble, the dew on the sleepy cap
    let d = 0; const dp = (x, y, z, k) => { if (d < ND && y > 0) { mx.makeScale(k, k * 1.3, k).setPosition(x, y, z); drop.setMatrixAt(d++, mx); } }; if (T > W(137) - 0.3 && T < W(150)) for (let i = 0; i < 6; i++) { const L = lean(PILE, i + 1), u = ((T * 0.9 + hash(i, 21)) % 1), y = 0.92 - 4.9 * Math.max(0, u - 0.45) ** 2 * 1.6; dp(L.b.x, y, PILE[1] + 0.16, 0.014 * Math.min(1, u * 3)); }
    if (w.bubble && T > EV.popB && T < EV.popB + 0.5) { const u = T - EV.popB; for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; dp(w.bubble.x + Math.cos(a) * (0.1 + 0.9 * u), w.bubble.y + Math.sin(a) * (0.1 + 0.9 * u) - 3 * u * u, w.bubble.z + 0.05, 0.012 * (1 - u * 2)); } }
    for (let i = d; i < ND; i++) drop.setMatrixAt(i, zero); drop.visible = d > 0; drop.count = Math.max(1, d); drop.instanceMatrix.needsUpdate = true;
  };
}
void clamp01; void lerp;
