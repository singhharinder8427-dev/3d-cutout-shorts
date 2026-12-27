// The horse of the Dutch waterline film (real proportions, measured there), with the skeleton it needs; colours are given by the caller.
import * as THREE from 'three';
import { colorTex, fbm, rng } from 'cutout';
import { SD as SD0, V } from './base.js';
const TAU = Math.PI * 2, SD = SD0, M = (g, m, c = true, r = true) => { const o = new THREE.Mesh(g, m); o.castShadow = c; o.receiveShadow = r; return o; };
const rgb = (h) => { const c = new THREE.Color(h); return [c.r * 255, c.g * 255, c.b * 255]; }, lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const tube = (pts, r, mat, seg = 16) => M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, 8), mat);
export function quadruped({ len = 1.6, hip = 0.8, wid = 0.5, upper = 0.42, lower = 0.4, legR = 0.07, body, coat, belly, hoof = '#2a2420', head, tailLen = 0.7, tuft = '#2a1e14', tailRest = -0.25, name = 'animal' }) {
  const g = new THREE.Group(); g.name = name;
  const root = new THREE.Group(); g.add(root);                 // body root at hip height (moves with crouch and bob)
  const torso = new THREE.Group(); root.add(torso); body(torso);
  const legs = [];
  const legMat = coat, footMat = SD(hoof, { roughness: 0.6 });
  for (const [fx, side] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {   // FL, FR, BL, BR (side +1 = +z)
    const hp = new THREE.Group(); hp.position.set(fx * len * 0.36, -0.06, side * wid * 0.36); root.add(hp);
    hp.add(M(new THREE.CylinderGeometry(legR * 1.7, legR, upper, 12).translate(0, -upper / 2, 0), legMat), M(new THREE.SphereGeometry(legR * 1.9, 12, 10).scale(1.2, 1.3, 1).translate(0, 0.02, 0), legMat));
    const kn = new THREE.Group(); kn.position.y = -upper; hp.add(kn);
    kn.add(M(new THREE.SphereGeometry(legR * 1.05, 10, 8), legMat), M(new THREE.CylinderGeometry(legR, legR * 0.85, lower, 10).translate(0, -lower / 2, 0), legMat));
    kn.add(M(new THREE.CylinderGeometry(legR * 1.05, legR * 1.15, 0.09, 10).translate(0, -lower + 0.03, 0), footMat));
    legs.push({ hp, kn, front: fx > 0, side });
  }
  // head on a neck pivot at the front
  const neck = new THREE.Group(); neck.position.set(len * 0.5, 0.18, 0); root.add(neck);
  const hd = new THREE.Group(); neck.add(hd); const faceApi = head(hd);
  // tail: two segments from the back
  const tl = new THREE.Group(); tl.position.set(-len * 0.52, 0.12, 0); root.add(tl);
  tl.add(M(new THREE.CylinderGeometry(0.025, 0.02, tailLen, 6).translate(0, -tailLen / 2, 0), coat));
  tl.add(M(new THREE.SphereGeometry(0.07, 8, 6).scale(0.8, 1.6, 0.8).translate(0, -tailLen - 0.05, 0), SD(tuft)));
  tl.rotation.z = tailRest;
  const L0 = upper + lower;
  let crouchK = 0, bob = 0, hips = [0, 0, 0, 0], knees = [0, 0, 0, 0];
  const apply = () => {
    let hsum = 0;
    legs.forEach((l, i) => {
      const c = crouchK, sgn = l.front ? -1 : 1;              // front knees bend back, hind knees (hocks) bend forward
      const ch = sgn * -1.1 * c, ck = sgn * 2.2 * c;
      l.hp.rotation.z = hips[i] + ch; l.kn.rotation.z = knees[i] * sgn + ck;
      const a = l.hp.rotation.z, b = a + l.kn.rotation.z;
      if (i === 0 || i === 2) hsum += upper * Math.cos(a) + lower * Math.cos(b);
    });
    root.position.y = hsum / 2 + 0.06 + bob;
  };
  g.userData.gait = (phase, amp = 0.35, lift = 0.6) => {
    const off = [0.0, 0.5, 0.5, 0.0];                          // trot-like diagonal pairs: FL+BR, FR+BL
    legs.forEach((l, i) => {
      const ph = TAU * (phase + off[i]), s = Math.sin(ph);
      hips[i] = amp * s;
      knees[i] = lift * Math.max(0, Math.cos(ph)) * Math.min(1, amp * 4);   // bend only while the leg swings forward
    });
    bob = 0.02 * Math.abs(Math.sin(TAU * phase)) * Math.min(1, amp * 3);
    apply();
  };
  g.userData.crouch = (k) => { crouchK = k; apply(); };
  g.userData.stride = (amp, period) => (4 * L0 * Math.sin(amp)) / period;
  g.userData.look = (yaw = 0, pitch = 0) => { neck.rotation.y = yaw; neck.rotation.z = pitch; };
  g.userData.face = faceApi;
  g.userData.tail = (a) => { tl.rotation.x = a; };
  g.userData.root = root; g.userData.neck = neck; g.userData.legs = legs; g.userData.torso = torso; g.userData.head = hd;
  g.userData.gait(0, 0, 0);
  return g;
}
export function cartoonEyes(hd, { at = [0.2, 0.1], sep = 0.11, r = 0.065, lidColor = '#ffffff', fwd = 0.35, mouth } = {}) {
  const white = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.2 }), ink = SD('#111111', { roughness: 0.3 }), lid = SD(lidColor);
  const eyes = [];
  for (const s of [1, -1]) {
    const e = new THREE.Group(); e.position.set(at[0], at[1], s * sep); e.rotation.y = -s * fwd; hd.add(e);
    e.add(M(new THREE.SphereGeometry(r, 16, 12).scale(0.55, 1.15, 1), white, false));
    const pupil = M(new THREE.SphereGeometry(r * 0.5, 12, 10).scale(0.4, 1.1, 1), ink, false); e.add(pupil);
    const glint = M(new THREE.SphereGeometry(r * 0.15, 8, 6), white, false); e.add(glint);
    const top = M(new THREE.SphereGeometry(r * 1.08, 16, 12).scale(0.62, 1.18, 1.06), lid, false); e.add(top);
    const brow = M(new THREE.CapsuleGeometry(r * 0.16, r * 1.1, 4, 8).rotateX(Math.PI / 2), ink, false); brow.position.set(0.01, r * 1.55, 0); e.add(brow);
    eyes.push({ e, pupil, glint, top, brow, s });
  }
  let st = {};
  return (o = {}) => {
    st = { ...st, ...o }; const { lids = 0, brow = 0, pupil = [0, 0], browY = 0, squash = 1 } = st;
    for (const E of eyes) {
      E.e.scale.set(1, squash, 1);
      E.pupil.position.set(r * 0.5, pupil[1] * r * 0.45, -E.s * pupil[0] * r * 0.45 * -1);
      E.glint.position.set(r * 0.62, pupil[1] * r * 0.45 + r * 0.3, -E.s * pupil[0] * r * 0.45 * -1 + r * 0.18);
      // lids: 0 open (lid folded above the eye) → 1 shut; the cap rotates down over the eye
      E.top.visible = lids > 0.02; E.top.position.set(0.004, r * 2.36 * (1 - lids), 0);   // a lid sphere slides down over the eye
      // brow: + = inner end down (angry / squint), − = inner end up (worried)
      E.brow.rotation.x = E.s * brow; E.brow.position.y = r * (1.55 + browY);
    }
    if (mouth) mouth(st);
  };
}
export function horse({ coat = '#cfc6b8', dark = '#a49a8c', mane = '#4a423a', blaze = true, seed = 1 } = {}) {
  const ct = colorTex(`rs-horse-${coat}`, 256, 256, (u, v, x, y) => { const n = fbm(u * 7, v * 7, 401 + seed, 3), s = 0.97 + 0.03 * Math.sin(y * 0.35 + n * 5); return lerp3(rgb(dark), rgb(coat), 0.62 + 0.38 * n).map((k) => k * s); });
  const body = SD('#ffffff', { map: ct, roughness: 0.78, emissive: '#8a98b0', emissiveMap: ct, emissiveIntensity: 0.9 }), legM = SD('#ffffff', { map: ct, roughness: 0.78, emissive: coat, emissiveMap: ct, emissiveIntensity: 0.28 }), sock = SD('#e8e2d4', { roughness: 0.8 }), maneM = SD(mane, { roughness: 0.9 }), skin = SD('#3a2a24', { roughness: 0.6 });
  let eyeFace = null;
  const g = quadruped({
    name: 'horse', len: 2.1, wid: 0.62, upper: 0.44, lower: 0.46, legR: 0.075, coat: legM, hoof: '#1e1812', tailLen: 0.95, tuft: mane, tailRest: -0.18,
    body(t) {
      const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 12, 28).rotateZ(Math.PI / 2);
      t.add(M(cap(0.4, 0.84).scale(1, 1.0, 0.82).translate(0.0, 0.3, 0), body));                                   // deep barrel
      t.add(M(new THREE.SphereGeometry(0.4, 26, 18).scale(1.12, 1.05, 0.8).translate(0.56, 0.34, 0), body));        // chest and shoulders
      t.add(M(new THREE.SphereGeometry(0.44, 26, 18).scale(1.1, 0.98, 0.84).translate(-0.6, 0.38, 0), body));      // croup and haunches (one smooth mass)
      t.add(M(new THREE.CylinderGeometry(0.14, 0.22, 0.55, 14).rotateZ(Math.PI / 2).translate(0.28, 0.5, 0).scale(1, 0.8, 1), body));  // withers ridge
      for (let i = 0; i < 12; i++) t.add(tube([[0.46 + i * 0.045, 0.78 + i * 0.045, 0.0], [0.48 + i * 0.045, 0.68 + i * 0.045, 0.05 - (i % 3) * 0.04], [0.48 + i * 0.045, 0.52 + i * 0.045, 0.08 - (i % 3) * 0.05]], 0.014, maneM, 4));
      const R = rng(seed + 9); for (let i = 0; i < 9; i++) t.add(tube([[-1.1, 0.66, (R() - 0.5) * 0.12], [-1.24, 0.4, (R() - 0.5) * 0.2], [-1.22 - 0.05 * R(), -0.2 - 0.3 * R(), (R() - 0.5) * 0.28]], 0.016, maneM, 6));
    },
    head(hd) {
      hd.position.set(0.0, 0.0, 0.0);
      // arched neck from the withers (back and below the pivot) up to the poll, built here so it turns with look()
      hd.add(M(new THREE.CylinderGeometry(0.19, 0.3, 0.95, 18).translate(0, 0, 0).rotateZ(-0.78).translate(-0.14, 0.36, 0), body));
      hd.add(M(new THREE.SphereGeometry(0.2, 14, 12).scale(1.0, 1.0, 0.8).translate(0.2, 0.84, 0), body));
      const head = new THREE.Group(); head.position.set(0.22, 0.88, 0); head.rotation.z = -0.95; hd.add(head);
      head.add(M(new THREE.SphereGeometry(0.17, 18, 14).scale(1.1, 0.95, 0.78), body));
      head.add(M(new THREE.CapsuleGeometry(0.075, 0.34, 8, 14).rotateZ(Math.PI / 2).scale(1, 1, 0.9).translate(0.3, -0.01, 0), body));
      head.add(M(new THREE.SphereGeometry(0.085, 12, 10).scale(1.0, 0.85, 0.95).translate(0.5, -0.02, 0), skin));            // muzzle
      for (const s of [1, -1]) {
        head.add(M(new THREE.SphereGeometry(0.014, 6, 5).translate(0.56, 0.0, s * 0.04), SD('#0a0806')));                     // nostrils
        const ear = M(new THREE.ConeGeometry(0.04, 0.17, 8).translate(0, 0.085, 0), body); ear.position.set(-0.06, 0.15, s * 0.07); ear.rotation.z = 0.3; ear.rotation.x = -s * 0.15; head.add(ear);
      }
      if (blaze) head.add(M(new THREE.CapsuleGeometry(0.02, 0.3, 4, 8).rotateZ(Math.PI / 2).translate(0.22, 0.06, 0), sock));
      for (let i = 0; i < 6; i++) head.add(tube([[-0.08 - i * 0.015, 0.14, 0.0], [-0.14 - i * 0.02, 0.1, 0.02 * (i % 2 ? 1 : -1)], [-0.18 - i * 0.02, 0.0, 0.03 * (i % 2 ? 1 : -1)]], 0.012, maneM, 4));   // forelock
      eyeFace = cartoonEyes(head, { at: [0.12, 0.06], sep: 0.115, r: 0.05, lidColor: coat, fwd: 0.5 });
      return eyeFace;
    },
  });
  // white socks on the lower legs
  g.userData.legs.forEach((l, i) => { if (i % 2 === 0) l.kn.add(M(new THREE.CylinderGeometry(0.078, 0.082, 0.2, 10).translate(0, -0.33, 0), sock)); });
  g.userData.hairMat = maneM;
  /** Anatomy ratios in the standing pose, in units of the back height (a real horse: belly at ~0.50, body length ~1.0-1.15, poll ~1.2-1.4). */
  g.userData.measure = () => {
    g.userData.gait(0, 0, 0); g.userData.crouch(0); g.updateMatrixWorld(true);
    const box = (root, skip) => { const b = new THREE.Box3(); root.traverse((o) => { if (o.isMesh && o.material !== skip) b.expandByObject(o); }); return b; };
    const tor = box(g.userData.torso, maneM), hd = box(g.userData.head, maneM), up = g.userData.legs[0].hp, lowLen = 0.46, upLen = 0.44, hoofs = g.userData.legs.map((l) => box(l.hp, maneM).min.y);
    const back = tor.max.y, belly = tor.min.y, len = tor.max.x - tor.min.x;
    return { backTop: +back.toFixed(3), legFrac: +(belly / back).toFixed(3), lenRatio: +(len / back).toFixed(3), pollRatio: +(hd.max.y / back).toFixed(3), legThick: +(0.075 / (upLen + lowLen)).toFixed(3), hoofGap: +Math.max(...hoofs.map(Math.abs)).toFixed(3), hoofSpread: +(Math.max(...hoofs) - Math.min(...hoofs)).toFixed(3) };
  };
  g.userData.face({ lids: 0.3 });
  return g;
}
