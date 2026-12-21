// Props and the one room for "The Night Black Came Up 26 Times": the roulette salon of the Monte Carlo casino, 18 August 1913.
// Units are metres. The roulette table runs along x (the TOP HAT's red end at x < 0, the OLD MAN's black end at x > 0) with the wheel at
// the origin; players stand on the +z side, the croupier on the -z side, the tall windows on the back wall (z = -6) look onto the night
// harbour. Every beat builds this same room at the same coordinates, so the camera can travel through it as one continuous journey.
// Everything that moves is a pure function of CHAPTER time (the scene passes s.from + t).
import * as THREE from 'three';
import { aimSun, fitSun, glow, merge, paintedTexture, place, rng, roundedBox, woodTexture } from 'cutout';

export const TAU = Math.PI * 2;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SD = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
export const M = (geo, mat, cast = true, recv = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
export const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
export const lerp = (a, b, u) => a + (b - a) * u;
const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const woodM = (hex, rep = [1, 1], o = {}) => { const t = woodTexture().clone(); t.needsUpdate = true; t.repeat.set(...rep); return SD(hex, { map: t, roughness: 0.55, ...o }); };
const GOLD = () => SD('#c9a24a', { metalness: 0.75, roughness: 0.32, emissive: '#3a2a08', emissiveIntensity: 0.25 });
const BRASS = () => SD('#b8913a', { metalness: 0.8, roughness: 0.28 });

// ================================================================ the map
export const MAP = {
  felt: 0.86,                       // table top (felt) height
  wheelY: 0.925,                    // the wheel's rim (its local y = 0) sits on the surround's top
  wheel: [0, 0],                    // wheel centre (x, z)
  table: { x0: -2.5, x1: 2.5, z0: -0.7, z1: 0.7 },
  topHat: [-1.75, 0.95],            // the top hat's spot (red end)
  oldMan: [1.95, 1.0],              // the old man's spot (black end)
  croupier: [0.15, -1.05],          // behind the wheel
  board: [1.05, -1.75],             // the streak board on its brass stand (behind the croupier, his left)
  red: [-1.35, 0.25],               // the big red diamond on the felt (the tower stands here)
  black: [1.4, 0.25],               // the black diamond (the old man's single chip)
  chandelier: [0, 4.3, 0],
  windows: [-4.2, 0, 4.2],          // window centres along the back wall (x)
  backZ: -6, sideX: 9, frontZ: 9, ceil: 6.2,
  calendar: [1.91, 2.05, -5.88],    // the wall calendar between the middle window's drape and the gilt pilaster
  cat: [2.15, 0.0, 0.45],            // the black cat sits on the table rail at the old man's end (y set by the rail)
};
export const HEAD = 1.45;           // a standing card's head centre above its feet (1.75 m card)

// ================================================================ the roulette wheel
// The real single-zero wheel order, clockwise from zero.
export const ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const colourOf = (n) => (n === 0 ? 'green' : RED.has(n) ? 'red' : 'black');
const POCKET = TAU / 37;
const R_POCKET = 0.262, R_TRACK = 0.445, BALL_R = 0.016;
const C = { red: '#b3201c', black: '#141214', green: '#1f7a3a' };
/** A ring of `n` wedges between r0 and r1 at height y, each coloured by col(i). One geometry with vertex colours. */
function wedgeRing(r0, r1, y0, y1, n, col, { start = 0, seg = 3 } = {}) {
  const list = [];
  for (let i = 0; i < n; i++) {
    const g = new THREE.RingGeometry(r0, r1, seg, 1, start + i * (TAU / n), TAU / n).rotateX(-Math.PI / 2);
    const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const r = Math.hypot(p.getX(k), p.getZ(k)); p.setY(k, lerp(y0, y1, (r - r0) / (r1 - r0))); }
    g.computeVertexNormals();
    const c = new THREE.Color(col(i)), a = new Float32Array(p.count * 3); for (let k = 0; k < p.count; k++) a.set([c.r, c.g, c.b], k * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    list.push(g);
  }
  return merge(list);
}
const numberRingTex = () => paintedTexture('mc-number-ring', 1024, 1024, (ctx, w) => {
  ctx.fillStyle = '#2a1a10'; ctx.fillRect(0, 0, w, w);
  const c = w / 2; ctx.translate(c, c);
  for (let i = 0; i < 37; i++) {
    const n = ORDER[i], a = (i + 0.5) * POCKET;   // ring geometry: angle a measured in the XZ plane; texture u = x, v = z (rotated)
    ctx.save(); ctx.rotate(-a);
    ctx.fillStyle = C[colourOf(n)]; ctx.beginPath(); ctx.arc(0, 0, c * 0.998, -POCKET / 2, POCKET / 2); ctx.arc(0, 0, c * 0.918, POCKET / 2, -POCKET / 2, true); ctx.fill();
    ctx.fillStyle = '#f4ecd8'; ctx.font = `900 ${Math.round(c * 0.05)}px Montserrat, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.translate(c * 0.958, 0); ctx.rotate(Math.PI / 2); ctx.fillText(String(n), 0, 0); ctx.restore();
  }
  ctx.strokeStyle = '#d8b25a'; ctx.lineWidth = 4; for (const r of [0.918, 0.997]) { ctx.beginPath(); ctx.arc(0, 0, c * r, 0, TAU); ctx.stroke(); }
}, { repeat: false });

/** The wheel: a mahogany bowl with a sloped ivory-wood ball track, a spinning rotor (37 pockets with brass frets, the numbered ring, the
 *  cone and a brass turret), and the ivory ball. `api.set(T)` places everything for chapter time T from the spin schedule. */
export function wheel({ spins = [] } = {}) {
  const g = new THREE.Group(), maho = woodM('#5a2414', [2, 2]), track = woodM('#d8c29a', [3, 1], { roughness: 0.35 });
  // the bowl: a lathe from the rim down to the pocket level
  const prof = [[0.53, 0.0], [0.53, 0.035], [0.5, 0.05], [0.47, 0.045], [0.44, 0.01], [0.36, -0.035], [0.34, -0.04]].map(([r, y]) => new THREE.Vector2(r, y));
  g.add(M(new THREE.LatheGeometry(prof, 72), maho, false, true));
  const tr = new THREE.LatheGeometry([[0.468, 0.044], [0.44, 0.01], [0.36, -0.034]].map(([r, y]) => new THREE.Vector2(r, y)), 72); g.add(M(tr, track, false, true));
  // eight brass diamonds (deflectors) on the track
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2, d = M(new THREE.OctahedronGeometry(0.014, 0).scale(1.8, 0.6, 1), BRASS()); d.position.set(Math.cos(a) * 0.405, 0.002, Math.sin(a) * 0.405); d.rotation.y = -a; g.add(d); }
  // the rotor
  const rotor = new THREE.Group(); g.add(rotor);
  rotor.add(M(wedgeRing(0.215, 0.345, -0.05, -0.04, 37, (i) => C[colourOf(ORDER[i])], { start: 0 }), SD('#ffffff', { vertexColors: true, roughness: 0.4 }), false, true));
  const nr = new THREE.RingGeometry(0.345, 0.375, 74, 1).rotateX(-Math.PI / 2); nr.translate(0, -0.036, 0);
  { const uv = nr.attributes.uv, p = nr.attributes.position; for (let k = 0; k < p.count; k++) uv.setXY(k, 0.5 + p.getX(k) / 0.75, 0.5 - p.getZ(k) / 0.75); }   // r 0.375 -> the canvas edge
  rotor.add(M(nr, SD('#ffffff', { map: numberRingTex(), roughness: 0.45 }), false, true));
  const frets = []; for (let i = 0; i < 37; i++) { const a = i * POCKET; frets.push(place(box(0.12, 0.009, 0.003), [Math.cos(a) * 0.282, -0.04, -Math.sin(a) * 0.282], [0, a, 0])); }
  rotor.add(M(merge(frets), SD('#e0bc62', { metalness: 0.35, roughness: 0.35, emissive: '#4a3a10', emissiveIntensity: 0.5 }), false, false));
  rotor.add(M(new THREE.CylinderGeometry(0.06, 0.215, 0.06, 48).translate(0, -0.02, 0), woodM('#7a3a1c', [2, 1]), false, true));
  rotor.add(M(new THREE.CylinderGeometry(0.03, 0.05, 0.05, 24).translate(0, 0.03, 0), BRASS()));
  for (let i = 0; i < 4; i++) { const arm = M(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 8).rotateZ(Math.PI / 2).translate(0.1, 0.06, 0), BRASS()); arm.rotation.y = (i / 4) * TAU; rotor.add(arm); const knob = M(new THREE.SphereGeometry(0.016, 10, 8).translate(0.2, 0.06, 0), BRASS()); knob.rotation.y = (i / 4) * TAU; rotor.add(knob); }
  rotor.add(M(new THREE.CylinderGeometry(0.006, 0.006, 0.08, 8).translate(0, 0.08, 0), BRASS()), M(new THREE.SphereGeometry(0.014, 10, 8).translate(0, 0.125, 0), BRASS()));
  // the ball
  const ball = M(new THREE.SphereGeometry(BALL_R, 16, 12), SD('#f6f0e2', { roughness: 0.25 })); g.add(ball);
  const rotorAt = (T) => 0.9 * T;                                  // rotor turns slowly counter-clockwise (rad)
  const pocketAngle = (i) => (i + 0.5) * POCKET;                   // angle of pocket i on the rotor
  const api = { group: g, rotor, ball, spins };
  /** Ball position for chapter time T. A spin {t0, tDrop, pocket} races round the track (clockwise, slowing), rattles over the diamonds
   *  and frets for the last 2.2 s (small hops), and settles in `pocket` (an index into ORDER) at tDrop, then rides the rotor. */
  api.ballAt = (T) => {
    let sp = null; for (const s of spins) if (T >= s.t0) sp = s;
    if (!sp) return { pos: [R_TRACK, 0.02, 0], landed: false };
    const land = rotorAt(sp.tDrop) + pocketAngle(sp.pocket);
    if (T >= sp.tDrop) { const a = rotorAt(T) + pocketAngle(sp.pocket); return { pos: [Math.cos(a) * R_POCKET, -0.028, -Math.sin(a) * R_POCKET], landed: true, angle: a }; }
    const d = sp.tDrop - T;                                         // seconds before the drop
    const a = land + 2.2 * d + 1.1 * d * d;                          // clockwise means the ball's angle was larger earlier (it slows to the drop)
    const fall = smooth(2.2, 0, d);                                  // 0 on the track .. 1 at the pocket
    const r = lerp(R_TRACK, R_POCKET, fall), hop = d < 2.2 ? 0.018 * Math.abs(Math.sin(d * 9.5)) * smooth(0, 0.6, d) : 0;
    const y = lerp(0.02, -0.028, fall) + hop;
    return { pos: [Math.cos(a) * r, y, -Math.sin(a) * r], landed: false, angle: a, hop };
  };
  api.set = (T) => { rotor.rotation.y = rotorAt(T); const b = api.ballAt(T); ball.position.set(...b.pos); ball.visible = T >= (spins[0]?.t0 ?? 0) - 99; return b; };
  return api;
}
/** Index of a black pocket for a landing (any black number; `n` picks which). */
export const blackPocket = (n = 26) => ORDER.indexOf(n);

// ================================================================ the table
const feltTex = () => paintedTexture('mc-felt', 2048, 576, (ctx, w, h) => {
  const R = rng(11);
  ctx.fillStyle = '#1f6a3c'; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { ctx.fillStyle = `rgba(${R() > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + R() * 0.04})`; ctx.fillRect(R() * w, R() * h, 2, 2); }
  const gold = '#e6cf8a';
  const layout = (x0, flip) => {           // one French layout (half the table) with its numbers grid, the diamonds and the words
    ctx.save(); ctx.translate(x0, 0); if (flip) { ctx.translate(w * 0.38, h); ctx.rotate(Math.PI); }
    const gx = 40, gy = 70, cw = 46, ch = 50;
    ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.font = '900 26px Montserrat, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let col = 0; col < 12; col++) for (let row = 0; row < 3; row++) {
      const n = col * 3 + (3 - row), x = gx + 60 + col * cw, y = gy + row * ch; ctx.strokeRect(x, y, cw, ch);
      ctx.fillStyle = RED.has(n) ? '#c8302a' : '#161418'; ctx.beginPath(); ctx.arc(x + cw / 2, y + ch / 2, 17, 0, TAU); ctx.fill(); ctx.fillStyle = '#f4ecd8'; ctx.fillText(String(n), x + cw / 2, y + ch / 2 + 1);
    }
    ctx.strokeRect(gx, gy, 60, ch * 3); ctx.fillStyle = '#f4ecd8'; ctx.fillText('0', gx + 30, gy + ch * 1.5);
    const by = gy + ch * 3 + 16, bw = (cw * 12) / 6;
    ['MANQUE', 'PAIR', '', '', 'IMPAIR', 'PASSE'].forEach((t, i) => { const x = gx + 60 + i * bw; ctx.strokeRect(x, by, bw, 92); if (t) { ctx.fillStyle = gold; ctx.font = '900 22px Montserrat, sans-serif'; ctx.fillText(t, x + bw / 2, by + 46); } });
    ctx.restore();
  };
  layout(60, false); layout(w - 60 - w * 0.38, true);
  // the two big diamonds that carry the story: RED at the top hat's end, BLACK at the old man's end
  const diamond = (cx, cy, s, col) => { ctx.fillStyle = col; ctx.strokeStyle = gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - s * 1.5, cy); ctx.lineTo(cx, cy - s); ctx.lineTo(cx + s * 1.5, cy); ctx.lineTo(cx, cy + s); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  diamond(w * (MAP.red[0] - MAP.table.x0) / 5, h * (MAP.red[1] - MAP.table.z0) / 1.4, 44, '#c8302a');
  diamond(w * (MAP.black[0] - MAP.table.x0) / 5, h * (MAP.black[1] - MAP.table.z0) / 1.4, 44, '#161418');
  ctx.strokeStyle = gold; ctx.lineWidth = 4; ctx.strokeRect(10, 10, w - 20, h - 20);
}, { repeat: false });
function table() {
  const g = new THREE.Group(), { x0, x1, z0, z1 } = MAP.table, L = x1 - x0, W = z1 - z0, y = MAP.felt;
  const maho = woodM('#4a1c10', [3, 1]);
  // felt top with the painted layout (a hole for the wheel is hidden by the wheel's rim)
  const top = new THREE.PlaneGeometry(L, W).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  g.add(M(top, SD('#ffffff', { map: feltTex(), roughness: 0.95 }), false, true));
  // the padded leather rail and the mahogany apron and legs
  const rails = [box(L + 0.2, 0.07, 0.12, (x0 + x1) / 2, y + 0.02, z1 + 0.04), box(L + 0.2, 0.07, 0.12, (x0 + x1) / 2, y + 0.02, z0 - 0.04), box(0.12, 0.07, W, x0 - 0.04, y + 0.02, 0), box(0.12, 0.07, W, x1 + 0.04, y + 0.02, 0)];
  g.add(M(merge(rails), SD('#3a1a12', { roughness: 0.45 })));
  g.add(M(box(L + 0.1, 0.16, W + 0.1, (x0 + x1) / 2, y - 0.1, 0), maho));
  const legs = []; for (const lx of [x0 + 0.2, (x0 + x1) / 2 - 0.9, (x0 + x1) / 2 + 0.9, x1 - 0.2]) for (const lz of [z0 + 0.15, z1 - 0.15]) legs.push(new THREE.CylinderGeometry(0.05, 0.035, y - 0.18, 12).translate(lx, (y - 0.18) / 2, lz));
  g.add(M(merge(legs), maho));
  // the wheel's mahogany surround: an open octagonal collar from the felt up to the wheel's rim, with a flat top ring (no lid over the bowl)
  const sy = MAP.wheelY - y;
  g.add(M(new THREE.CylinderGeometry(0.6, 0.62, sy, 8, 1, true).translate(0, y + sy / 2, 0), maho, false, true));
  g.add(M(new THREE.RingGeometry(0.5, 0.6, 8, 1).rotateX(-Math.PI / 2).translate(0, MAP.wheelY - 0.001, 0), maho, false, true));
  return g;
}

// ================================================================ chips, the tower, the board, the rake, money
const chipEdgeTex = (key, a, b) => paintedTexture(`mc-chip-${key}`, 64, 256, (ctx, w, h) => { for (let i = 0; i < 64; i++) { ctx.fillStyle = i % 2 ? a : '#f2ead8'; ctx.fillRect(0, i * 4, w, 3); ctx.fillStyle = b; ctx.fillRect(0, i * 4 + 3, w, 1); for (let k = 0; k < 4; k++) { ctx.fillStyle = i % 2 ? '#f2ead8' : a; ctx.fillRect(k * 16 + 4, i * 4, 6, 3); } } });
const CHIP_R = 0.032, CHIP_H = 0.009;
/** A stack of n chips as one cylinder with a striped edge (the texture repeats one band per chip). Origin at the stack's base. */
export function chipStack(n = 10, colour = '#b3201c', key = 'red') {
  const t = chipEdgeTex(key, colour, '#1a1210').clone(); t.needsUpdate = true; t.repeat.set(1, n / 64);
  const side = SD('#ffffff', { map: t, roughness: 0.5 }), cap = SD(colour, { roughness: 0.45 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(CHIP_R, CHIP_R, 1, 20, 1).translate(0, 0.5, 0), [side, cap, cap]); m.castShadow = true; m.receiveShadow = true;
  m.scale.y = n * CHIP_H; m.userData.n = n; m.userData.tex = t;
  m.userData.setH = (h) => { m.scale.y = Math.max(0.0001, h); t.repeat.y = Math.max(1, h / CHIP_H) / 64; };   // keep one stripe band per chip as it grows
  return m;
}
/** The top hat's tower: a 3×3 block of stacks on the red diamond. api.set(h, swept) grows it (h = tower height in metres) and sweeps it
 *  off the felt toward the croupier's bank (swept 0..1: it slides, topples and sinks out of sight). */
export function tower() {
  const g = new THREE.Group(), stacks = [], cols = [['#b3201c', 'red'], ['#e8dcc0', 'ivory'], ['#1f4aa0', 'blue'], ['#c9a24a', 'gold']];
  for (let i = 0; i < 9; i++) { const [c, k] = cols[i % 4], s = chipStack(20, c, k); s.position.set(((i % 3) - 1) * 0.068, 0, (Math.floor(i / 3) - 1) * 0.068); s.userData.k = 0.8 + 0.4 * hash(i, 3); g.add(s); stacks.push(s); }
  g.position.set(MAP.red[0], MAP.felt + 0.001, MAP.red[1]);
  const home = g.position.clone();
  g.userData.set = (h, swept = 0) => {
    stacks.forEach((s, i) => { const hh = h * s.userData.k; s.userData.setH(hh); s.visible = h > 0.004; const tip = smooth(0.15 + 0.05 * (i % 3), 0.7, swept); s.rotation.z = -1.2 * tip * (0.6 + 0.4 * hash(i, 9)); s.rotation.x = 0.5 * tip * (hash(i, 4) - 0.5); });
    const u = smooth(0, 1, swept); g.position.set(lerp(home.x, -0.55, u), home.y - 0.25 * smooth(0.65, 1, swept), lerp(home.z, -0.45, u)); g.visible = swept < 0.999;
  };
  g.userData.set(0, 0); return g;
}
/** Scattered crowd stacks on the red side; api.set(k) shows the first k·n of them (the crowd's money piling onto red). */
export function crowdChips({ n = 34, seed = 5 } = {}) {
  const R = rng(seed), g = new THREE.Group(), list = [], cols = [['#b3201c', 'red'], ['#e8dcc0', 'ivory'], ['#1f4aa0', 'blue'], ['#c9a24a', 'gold'], ['#2f7a3a', 'green']];
  for (let i = 0; i < n; i++) { const [c, k] = cols[i % 5], s = chipStack(3 + Math.floor(R() * 12), c, k); const a = R() * TAU, r = 0.12 + R() * 0.34; s.position.set(MAP.red[0] + 0.15 + Math.cos(a) * r * 1.4, MAP.felt + 0.001, MAP.red[1] - 0.02 + Math.sin(a) * r * 0.55); g.add(s); list.push(s); }
  // banknotes and gold coins among them
  const note = SD('#d8c8a0', { roughness: 0.9 }), coin = SD('#d8b24a', { metalness: 0.8, roughness: 0.3 });
  for (let i = 0; i < 10; i++) { const m = M(new THREE.PlaneGeometry(0.16, 0.08).rotateX(-Math.PI / 2), note); m.position.set(MAP.red[0] + 0.2 + (R() - 0.5) * 0.9, MAP.felt + 0.004 + i * 0.0004, MAP.red[1] + (R() - 0.5) * 0.35); m.rotation.y = R() * TAU; g.add(m); list.push(m); }
  for (let i = 0; i < 12; i++) { const m = M(new THREE.CylinderGeometry(0.018, 0.018, 0.004, 14), coin); m.position.set(MAP.red[0] + (R() - 0.3) * 0.8, MAP.felt + 0.003, MAP.red[1] + (R() - 0.5) * 0.4); g.add(m); list.push(m); }
  const order = list.map((m, i) => [hash(i, 17), m]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  g.userData.set = (k, swept = 0) => { const on = Math.round(k * order.length); order.forEach((m, i) => { m.visible = i < on && swept < 0.98; }); g.position.x = lerp(0, 0.7, smooth(0, 1, swept)); g.position.z = lerp(0, -0.6, smooth(0, 1, swept)); };
  g.userData.set(0); return g;
}
/** One chip lying flat (the old man's). Origin at its base. */
export const chip = (colour = '#161418', key = 'black') => { const s = chipStack(1, colour, key); return s; };

const boardTex = (n) => paintedTexture(`mc-board-${n}`, 256, 128, (ctx, w, h) => {
  ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#d8b25a'; ctx.lineWidth = 6; ctx.strokeRect(4, 4, w - 8, h - 8);
  ctx.fillStyle = '#f2e6c4'; ctx.font = '900 30px Montserrat, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NOIR', w / 2, 30);
  ctx.font = '900 64px Montserrat, sans-serif'; ctx.fillStyle = n ? '#ffffff' : '#7a6a50'; ctx.fillText(String(n), w / 2, 86);
}, { repeat: false });
/** The croupier's streak board on a brass stand: 26 marker slots in two rows of 13, a "NOIR" plate with the count. api.set(n, wipe)
 *  shows n black markers; wipe 0..1 sweeps them off left to right (the croupier's glove). Front face toward +z. */
export function streakBoard() {
  const g = new THREE.Group(), maho = woodM('#3a1a10', [1, 1]);
  const W = 1.5, H = 0.62, y0 = 1.55;
  g.add(M(roundedBox(W, H, 0.05, 0.02).translate(0, y0 + H / 2, 0), maho));
  g.add(M(new THREE.PlaneGeometry(W - 0.1, H - 0.1).translate(0, y0 + H / 2, 0.027), SD('#1f5a34', { roughness: 0.95 }), false, true));
  const frame = []; for (const [w, h, x, yy] of [[W + 0.04, 0.035, 0, y0 + H + 0.01], [W + 0.04, 0.035, 0, y0 - 0.01], [0.035, H + 0.04, -W / 2 - 0.01, y0 + H / 2], [0.035, H + 0.04, W / 2 + 0.01, y0 + H / 2]]) frame.push(box(w, h, 0.06, x, yy, 0));
  g.add(M(merge(frame), GOLD()));
  // the stand: two brass legs and feet
  const st = []; for (const x of [-0.55, 0.55]) { st.push(new THREE.CylinderGeometry(0.02, 0.025, y0, 10).translate(x, y0 / 2, -0.02), box(0.36, 0.03, 0.08, x, 0.015, -0.02)); }
  g.add(M(merge(st), BRASS()));
  // the count plate above the board
  const plate = M(new THREE.PlaneGeometry(0.42, 0.21).translate(0, y0 + H + 0.15, 0.03), SD('#ffffff', { map: boardTex(0), roughness: 0.5 }), false, false); g.add(plate);
  g.add(M(roundedBox(0.46, 0.25, 0.03, 0.01).translate(0, y0 + H + 0.15, 0.0), GOLD()));
  // markers: 26 black discs with a white rim, in two rows of 13
  const mk = []; for (let i = 0; i < 26; i++) {
    const m = new THREE.Group(), row = Math.floor(i / 13), col = i % 13;
    m.add(M(new THREE.CylinderGeometry(0.038, 0.038, 0.016, 20).rotateX(Math.PI / 2), SD('#f2ead8', { roughness: 0.4 })), M(new THREE.CylinderGeometry(0.031, 0.031, 0.02, 20).rotateX(Math.PI / 2), SD('#121014', { roughness: 0.35 })));
    m.position.set(-W / 2 + 0.13 + col * ((W - 0.26) / 12), y0 + H - 0.17 - row * 0.25, 0.04); g.add(m); mk.push(m);
  }
  let shown = -1;
  g.userData.markers = mk; g.userData.plate = plate;
  g.userData.set = (n, wipe = 0, pop = 1) => {
    mk.forEach((m, i) => { const col = i % 13, gone = wipe > (col + 0.5) / 13; const on = i < n && !gone; m.visible = on; const last = i === n - 1; m.scale.setScalar(on && last ? lerp(1.6, 1, pop) : 1); });
    const k = wipe > 0.5 ? 0 : n; if (k !== shown) { plate.material.map = boardTex(k); plate.material.needsUpdate = true; shown = k; }
  };
  g.userData.set(0); g.position.set(MAP.board[0], 0, MAP.board[1]); return g;
}
/** The croupier's rake: a long wooden stick with a flat T at the end. Origin at the grip, long axis along +y. */
export function rake() {
  const g = new THREE.Group(), wd = woodM('#a8743a', [1, 3]);
  g.add(M(new THREE.CylinderGeometry(0.011, 0.012, 1.25, 8).translate(0, 0.45, 0), wd));
  g.add(M(box(0.22, 0.03, 0.012, 0, 1.08, 0), wd));
  return g;
}
/** A fan of banknotes (borrowed money). Origin at the grip. */
export function notes() {
  const g = new THREE.Group(), m = SD('#e2d4a8', { roughness: 0.9, side: THREE.DoubleSide });
  for (let i = 0; i < 5; i++) { const p = M(new THREE.PlaneGeometry(0.11, 0.2).translate(0, 0.1, 0), m, false, false); p.rotation.z = (i - 2) * 0.18; p.position.z = i * 0.002; g.add(p); }
  return g;
}

// ================================================================ the black cat (a seated cat, sculpted: no tube legs)
const furTex = () => paintedTexture('mc-cat-fur', 256, 256, (ctx, w, h) => {
  const R = rng(21); ctx.fillStyle = '#1b191d'; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const x = R() * w, y = R() * h, l = 5 + R() * 9, a = Math.PI / 2 + (R() - 0.5) * 0.5; ctx.strokeStyle = R() > 0.5 ? 'rgba(70,64,72,0.45)' : 'rgba(8,6,10,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke(); }
});
/** A black cat sitting upright, facing +z: haunches, chest, front legs and paws, a head with ears, muzzle, whiskers and gold eyes with slit
 *  pupils, the tail curled round the paws. About 0.36 m tall to the ear tips. api.update(t): breathing (a purr), ear twitches, blinks,
 *  the tail tip flicking, the head turning to `lookAt` (radians). Origin between the paws on the surface it sits on. */
export function blackCat() {
  const g = new THREE.Group(), fur = SD('#ffffff', { map: furTex(), roughness: 0.62, metalness: 0.05, emissive: '#120f14', emissiveIntensity: 0.6 }), inner = SD('#5a3a44', { roughness: 0.7 });
  const body = new THREE.Group(); g.add(body);
  body.add(M(new THREE.SphereGeometry(0.1, 24, 18).scale(1.05, 0.95, 1.25).translate(0, 0.095, -0.06), fur));      // haunches
  body.add(M(new THREE.SphereGeometry(0.075, 24, 18).scale(0.95, 1.45, 0.95).translate(0, 0.17, 0.0), fur));       // chest and torso, upright
  for (const x of [-0.032, 0.032]) {
    body.add(M(new THREE.CapsuleGeometry(0.019, 0.12, 6, 12).translate(x, 0.075, 0.04), fur));                    // front legs
    body.add(M(new THREE.SphereGeometry(0.024, 14, 10).scale(1, 0.6, 1.35).translate(x, 0.012, 0.055), fur));     // paws
    body.add(M(new THREE.SphereGeometry(0.045, 16, 12).scale(0.8, 0.9, 1.4).translate(x * 2.2, 0.035, -0.02), fur)); // hind feet tucked
  }
  const head = new THREE.Group(); head.position.set(0, 0.275, 0.025); body.add(head);
  head.add(M(new THREE.SphereGeometry(0.062, 24, 18).scale(1.12, 0.95, 1.0), fur));
  head.add(M(new THREE.SphereGeometry(0.03, 16, 12).scale(1.25, 0.8, 1).translate(0, -0.022, 0.048), fur));         // muzzle
  head.add(M(new THREE.SphereGeometry(0.008, 10, 8).scale(1.2, 0.8, 1).translate(0, -0.012, 0.075), SD('#3a2a30', { roughness: 0.4 })));   // nose
  const ears = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.04, 0.045, -0.005); e.rotation.z = -s * 0.32; head.add(e); e.add(M(new THREE.ConeGeometry(0.026, 0.055, 4).rotateY(Math.PI / 4).scale(1, 1, 0.45).translate(0, 0.024, 0), fur)); e.add(M(new THREE.ConeGeometry(0.016, 0.038, 4).rotateY(Math.PI / 4).scale(1, 1, 0.3).translate(0, 0.02, 0.006), inner)); ears.push(e); }
  const eyes = [], lids = []; for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.026, 0.008, 0.052); head.add(e);
    e.add(new THREE.Mesh(new THREE.SphereGeometry(0.0145, 16, 12).scale(1.1, 1, 0.55), glow(new THREE.MeshBasicMaterial({ color: '#e8c23a' }), 0.35)));
    e.add(new THREE.Mesh(new THREE.SphereGeometry(0.0146, 16, 12).scale(0.28, 0.92, 0.56).translate(0, 0, 0.0008), new THREE.MeshBasicMaterial({ color: '#0a0806' })));
    const lid = M(new THREE.SphereGeometry(0.0158, 16, 12, 0, TAU, 0, Math.PI / 2).scale(1.12, 1, 0.62), fur, false, false); lid.rotation.x = -Math.PI / 2 - 0.2; e.add(lid); lids.push(lid);
    eyes.push(e);
  }
  const wh = new THREE.LineBasicMaterial({ color: '#d8d2c8', transparent: true, opacity: 0.8 });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const geo = new THREE.BufferGeometry().setFromPoints([V(s * 0.02, -0.024, 0.07), V(s * 0.095, -0.016 + (k - 1) * 0.012, 0.06)]); head.add(new THREE.Line(geo, wh)); }
  // the tail: a tapered tube from the rump round the right side to lie over the paws, tip free to flick
  const tailPts = (flick) => [V(0.02, 0.03, -0.16), V(0.1, 0.02, -0.12), V(0.12, 0.014, 0.0), V(0.07, 0.014, 0.075), V(0.0 + 0.02 * flick, 0.02 + 0.03 * Math.abs(flick), 0.095)];
  const tailMesh = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tailPts(0)), 24, 0.017, 8), fur); g.add(tailMesh);
  let lastFlick = null;
  g.userData.update = (t, w, { lookAt = 0, purr = 1 } = {}) => {
    const br = 1 + 0.025 * purr * Math.sin(t * TAU * 1.1); body.scale.set(br, 1 + 0.012 * Math.sin(t * TAU * 1.1), br);
    head.rotation.y = lookAt + 0.08 * Math.sin(t * 0.7); head.rotation.z = 0.06 * Math.sin(t * 0.5);
    ears.forEach((e, i) => { const tw = (t * 1.7 + i * 0.9) % 4.3 < 0.18 ? 0.35 : 0; e.rotation.x = -tw; });
    const blink = (t + 0.6) % 3.7 < 0.14 ? 1 : 0; lids.forEach((l) => { l.rotation.x = blink ? -0.15 : -Math.PI / 2 - 0.2; });
    const flick = Math.round(Math.sin(t * 2.3) * 4) / 4;
    if (flick !== lastFlick) { tailMesh.geometry.dispose(); tailMesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tailPts(flick)), 24, 0.017, 8); lastFlick = flick; }
  };
  return g;
}

// ================================================================ the salon
const carpetTex = () => paintedTexture('mc-carpet', 512, 512, (ctx, w, h) => {
  ctx.fillStyle = '#7a1418'; ctx.fillRect(0, 0, w, h); const R = rng(31);
  for (let i = 0; i < 6000; i++) { ctx.fillStyle = `rgba(${R() > 0.5 ? '160,40,40' : '60,6,10'},0.25)`; ctx.fillRect(R() * w, R() * h, 2, 2); }
  ctx.strokeStyle = 'rgba(214,170,90,0.75)'; ctx.lineWidth = 5;
  for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) { const cx = w / 4 + i * w / 2, cy = h / 4 + k * h / 2; ctx.beginPath(); ctx.moveTo(cx - 70, cy); ctx.lineTo(cx, cy - 70); ctx.lineTo(cx + 70, cy); ctx.lineTo(cx, cy + 70); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, 24, 0, TAU); ctx.stroke(); }
});
const wallTex = () => paintedTexture('mc-wall', 512, 512, (ctx, w, h) => {
  ctx.fillStyle = '#5a1e1a'; ctx.fillRect(0, 0, w, h); const R = rng(41);
  ctx.fillStyle = 'rgba(200,150,80,0.16)'; for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < w; x += 64) { ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.quadraticCurveTo(x + 18, y + 32, x, y + 54); ctx.quadraticCurveTo(x - 18, y + 32, x, y + 10); ctx.fill(); }
  for (let i = 0; i < 3000; i++) { ctx.fillStyle = `rgba(0,0,0,${R() * 0.05})`; ctx.fillRect(R() * w, R() * h, 3, 3); }
});
const harbourTex = () => paintedTexture('mc-harbour', 2048, 1024, (ctx, w, h) => {
  const R = rng(51), sky = ctx.createLinearGradient(0, 0, 0, h * 0.62); sky.addColorStop(0, '#060a1c'); sky.addColorStop(1, '#1c2a52'); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 500; i++) { ctx.fillStyle = `rgba(255,255,240,${0.3 + R() * 0.7})`; ctx.fillRect(R() * w, R() * h * 0.5, 1.5, 1.5); }
  ctx.fillStyle = '#f6f0d8'; ctx.beginPath(); ctx.arc(w * 0.78, h * 0.16, 26, 0, TAU); ctx.fill();
  // the hills of Monaco with lit villas
  ctx.fillStyle = '#0c1226'; ctx.beginPath(); ctx.moveTo(0, h * 0.5); for (let x = 0; x <= w; x += 32) ctx.lineTo(x, h * (0.38 + 0.08 * Math.sin(x / 210) + 0.04 * Math.sin(x / 67))); ctx.lineTo(w, h * 0.62); ctx.lineTo(0, h * 0.62); ctx.fill();
  for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(255,${190 + R() * 50},${110 + R() * 60},${0.5 + R() * 0.5})`; ctx.fillRect(R() * w, h * (0.45 + R() * 0.16), 3, 3); }
  // the sea with the reflections of the harbour lights, yachts with masts and portholes
  const sea = ctx.createLinearGradient(0, h * 0.62, 0, h); sea.addColorStop(0, '#0e1a3a'); sea.addColorStop(1, '#04081a'); ctx.fillStyle = sea; ctx.fillRect(0, h * 0.62, w, h * 0.38);
  for (let i = 0; i < 400; i++) { const x = R() * w, y = h * (0.64 + R() * 0.34); ctx.fillStyle = `rgba(255,${180 + R() * 60},100,${0.15 + R() * 0.3})`; ctx.fillRect(x, y, 6 + R() * 20, 2); }
  for (let k = 0; k < 7; k++) { const x = 120 + k * 290 + R() * 60, y = h * (0.7 + R() * 0.08), L = 160 + R() * 90; ctx.fillStyle = '#e8e2d2'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + L, y); ctx.lineTo(x + L - 22, y + 26); ctx.lineTo(x + 18, y + 26); ctx.fill(); ctx.fillStyle = '#2a2a36'; ctx.fillRect(x + L * 0.45, y - 120, 4, 120); ctx.fillStyle = '#ffd890'; for (let p = 0; p < 5; p++) ctx.fillRect(x + 26 + p * (L - 60) / 4, y + 9, 6, 6); }
  // the lit casino square: lamp posts and a glowing facade on the right
  ctx.fillStyle = '#2a2a40'; ctx.fillRect(w * 0.62, h * 0.42, w * 0.3, h * 0.2); ctx.fillStyle = '#ffd890'; for (let i = 0; i < 18; i++) ctx.fillRect(w * 0.63 + i * w * 0.016, h * 0.47, w * 0.008, h * 0.05);
  for (let i = 0; i < 9; i++) { const x = w * 0.05 + i * w * 0.11; ctx.fillStyle = 'rgba(255,220,140,0.9)'; ctx.beginPath(); ctx.arc(x, h * 0.6, 7, 0, TAU); ctx.fill(); }
}, { repeat: false });
const paintingTex = (seed) => paintedTexture(`mc-painting-${seed}`, 256, 192, (ctx, w, h) => {
  const R = rng(seed), g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ['#c8a86a', '#7a8aa8', '#a87a5a'][seed % 3]); g.addColorStop(1, '#3a2a1a'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(${40 + R() * 80},${50 + R() * 60},${30 + R() * 40},0.5)`; ctx.beginPath(); ctx.ellipse(R() * w, h * (0.5 + R() * 0.5), 20 + R() * 60, 10 + R() * 30, 0, 0, TAU); ctx.fill(); }
});
const calendarTex = () => paintedTexture('mc-calendar', 256, 320, (ctx, w, h) => {
  ctx.fillStyle = '#f4ecd6'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#a8201c'; ctx.fillRect(0, 0, w, 74);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff'; ctx.font = '900 44px Montserrat, sans-serif'; ctx.fillText('AOÛT', w / 2, 40);
  ctx.fillStyle = '#1a1410'; ctx.font = '900 150px Montserrat, sans-serif'; ctx.fillText('18', w / 2, 175); ctx.font = '900 52px Montserrat, sans-serif'; ctx.fillText('1913', w / 2, 278);
}, { repeat: false });

/** One crystal chandelier: a brass hoop with arms, glowing candle bulbs, hanging crystal drops and a warm point light. Origin at the hoop. */
function chandelier() {
  const g = new THREE.Group(), brass = BRASS(), bulbM = glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd89a').multiplyScalar(1.6) }), 1), crystal = glow(new THREE.MeshStandardMaterial({ color: '#fff4dc', roughness: 0.05, metalness: 0.2, emissive: '#5a4a2a', emissiveIntensity: 0.8 }), 0.4);
  g.add(M(new THREE.TorusGeometry(0.75, 0.025, 8, 48).rotateX(Math.PI / 2), brass, false, false), M(new THREE.TorusGeometry(0.45, 0.02, 8, 36).rotateX(Math.PI / 2).translate(0, 0.35, 0), brass, false, false));
  g.add(M(new THREE.CylinderGeometry(0.02, 0.02, 2.0, 8).translate(0, 1.0, 0), brass, false, false));
  const bulbs = [], drops = [];
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; bulbs.push(new THREE.SphereGeometry(0.04, 10, 8).scale(1, 1.4, 1).translate(Math.cos(a) * 0.75, 0.1, Math.sin(a) * 0.75)); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; bulbs.push(new THREE.SphereGeometry(0.035, 10, 8).scale(1, 1.4, 1).translate(Math.cos(a) * 0.45, 0.44, Math.sin(a) * 0.45)); }
  g.add(new THREE.Mesh(merge(bulbs), bulbM));
  for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, r = i % 2 ? 0.75 : 0.6; drops.push(new THREE.OctahedronGeometry(0.03, 0).scale(0.7, 1.6, 0.7).translate(Math.cos(a) * r, -0.12 - 0.12 * (i % 3), Math.sin(a) * r)); }
  drops.push(new THREE.OctahedronGeometry(0.09, 0).scale(0.8, 2.2, 0.8).translate(0, -0.45, 0));
  g.add(M(merge(drops), crystal, false, false));
  const pl = new THREE.PointLight('#ffcf8a', 26, 14, 1.6); pl.position.y = -0.1; g.add(pl);
  return g;
}
/** The salon with its lights. Returns { sun, chand, items }. */
export function salon(w, { seed = 1 } = {}) {
  const s = w.scene, { backZ, sideX, frontZ, ceil } = MAP;
  w.grade = 'interior';
  s.background = new THREE.Color('#0a0608');
  s.fog = new THREE.Fog('#1a0e0a', 16, 42);
  // floor: parquet border round a red carpet
  const fl = new THREE.PlaneGeometry(sideX * 2, frontZ - backZ).rotateX(-Math.PI / 2).translate(0, 0, (frontZ + backZ) / 2);
  s.add(M(fl, woodM('#6a3a1c', [10, 8], { roughness: 0.4 }), false, true));
  const ct = carpetTex().clone(); ct.needsUpdate = true; ct.repeat.set(6, 5);
  s.add(M(new THREE.PlaneGeometry(13, 11).rotateX(-Math.PI / 2).translate(0, 0.006, 0.5), SD('#ffffff', { map: ct, roughness: 0.95 }), false, true));
  // walls with damask, a dark wainscot and gilded pilasters; the back wall has three tall arched windows
  const wt = wallTex().clone(); wt.needsUpdate = true; wt.repeat.set(6, 2); const wallM = SD('#ffffff', { map: wt, roughness: 0.9 });
  const wallGeos = [];
  const W2 = 1.15, WIN_Y0 = 1.0, WIN_H = 3.6;
  // back wall built around the window openings
  let x = -sideX; for (const wx of MAP.windows) { wallGeos.push(box(wx - W2 - x, ceil, 0.2, (x + wx - W2) / 2, ceil / 2, backZ)); wallGeos.push(box(2 * W2, WIN_Y0, 0.2, wx, WIN_Y0 / 2, backZ), box(2 * W2, ceil - WIN_Y0 - WIN_H, 0.2, wx, (WIN_Y0 + WIN_H + ceil) / 2, backZ)); x = wx + W2; }
  wallGeos.push(box(sideX - x, ceil, 0.2, (x + sideX) / 2, ceil / 2, backZ));
  wallGeos.push(box(0.2, ceil, frontZ - backZ, -sideX, ceil / 2, (frontZ + backZ) / 2), box(0.2, ceil, frontZ - backZ, sideX, ceil / 2, (frontZ + backZ) / 2), box(sideX * 2, ceil, 0.2, 0, ceil / 2, frontZ));
  // one mesh per wall (QA tests bounding boxes: a merged room shell would 'contain' the camera)
  const nBack = wallGeos.length - 3; s.add(M(merge(wallGeos.slice(0, nBack)), wallM, false, true)); for (const g of wallGeos.slice(nBack)) s.add(M(g, wallM, false, true));
  const wainM = woodM('#3a1a0c', [8, 1]);
  for (const g of [box(sideX * 2, 1.0, 0.06, 0, 0.5, backZ + 0.12), box(0.06, 1.0, frontZ - backZ, -sideX + 0.12, 0.5, (frontZ + backZ) / 2), box(0.06, 1.0, frontZ - backZ, sideX - 0.12, 0.5, (frontZ + backZ) / 2)]) s.add(M(g, wainM, false, true));
  const gilt = [], giltSide = [];
  for (const px of [-8, -6.1, -2.3, 2.3, 6.1, 8]) gilt.push(box(0.34, ceil, 0.16, px, ceil / 2, backZ + 0.16), box(0.48, 0.3, 0.22, px, 0.15, backZ + 0.16), box(0.48, 0.3, 0.22, px, ceil - 0.15, backZ + 0.16));
  for (const pz of [-3, 1, 5]) for (const sx of [-1, 1]) giltSide.push(box(0.16, ceil, 0.34, sx * (sideX - 0.16), ceil / 2, pz));
  gilt.push(box(sideX * 2, 0.22, 0.3, 0, ceil - 0.11, backZ + 0.2), box(sideX * 2, 0.06, 0.1, 0, 1.03, backZ + 0.16));
  for (const wx of MAP.windows) { gilt.push(box(2 * W2 + 0.2, 0.12, 0.2, wx, WIN_Y0 - 0.02, backZ + 0.12), box(0.12, WIN_H, 0.2, wx - W2 - 0.04, WIN_Y0 + WIN_H / 2, backZ + 0.12), box(0.12, WIN_H, 0.2, wx + W2 + 0.04, WIN_Y0 + WIN_H / 2, backZ + 0.12), box(2 * W2 + 0.2, 0.12, 0.2, wx, WIN_Y0 + WIN_H, backZ + 0.12)); gilt.push(box(0.05, WIN_H, 0.06, wx, WIN_Y0 + WIN_H / 2, backZ + 0.05)); for (let k = 1; k < 4; k++) gilt.push(box(2 * W2, 0.04, 0.06, wx, WIN_Y0 + (WIN_H * k) / 4, backZ + 0.05)); }
  const goldM = GOLD(); s.add(M(merge(gilt), goldM, false, true)); for (const sx of [-1, 1]) s.add(M(merge(giltSide.filter((g) => { g.computeBoundingBox(); return Math.sign(g.boundingBox.min.x) === sx; })), goldM, false, true));
  // the ceiling: coffered with gilt bands
  s.add(M(new THREE.PlaneGeometry(sideX * 2, frontZ - backZ).rotateX(Math.PI / 2).translate(0, ceil, (frontZ + backZ) / 2), SD('#4a2a1c', { roughness: 0.9 }), false, false));
  const beams = []; for (let bx = -8; bx <= 8; bx += 2.7) beams.push(box(0.14, 0.16, frontZ - backZ, bx, ceil - 0.08, (frontZ + backZ) / 2)); for (let bz = backZ + 2; bz < frontZ; bz += 2.7) beams.push(box(sideX * 2, 0.16, 0.14, 0, ceil - 0.08, bz));
  s.add(M(merge(beams), GOLD(), false, false));
  // red velvet drapes at each window
  const drape = SD('#8a1018', { roughness: 0.85, emissive: '#2a0406', emissiveIntensity: 0.4 }); const dr = [];
  for (const wx of MAP.windows) for (const sx of [-1, 1]) { const geo = new THREE.CylinderGeometry(0.3, 0.42, WIN_H + 0.5, 16, 1, false, 0, Math.PI); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * 0.35 + 0.03 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 9)); geo.computeVertexNormals(); dr.push(geo.translate(wx + sx * (W2 + 0.12), WIN_Y0 + (WIN_H + 0.5) / 2 - 0.1, backZ + 0.32)); }
  s.add(M(merge(dr), drape, false, true));
  // the night harbour beyond the windows (a painted backdrop, self-lit, no fog)
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(36, 18).translate(0, 4.5, backZ - 10), new THREE.MeshBasicMaterial({ map: harbourTex(), fog: false }));
  s.add(bd);
  // paintings on the side walls, sconces with glowing bulbs, the wall calendar
  for (const [px, pz, ry, k] of [[-sideX + 0.14, -2.2, Math.PI / 2, 1], [-sideX + 0.14, 3.2, Math.PI / 2, 2], [sideX - 0.14, -2.2, -Math.PI / 2, 3], [sideX - 0.14, 3.2, -Math.PI / 2, 4]]) {
    const p = new THREE.Group(); p.add(M(roundedBox(2.0, 1.5, 0.08, 0.03), GOLD()), new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3).translate(0, 0, 0.045), SD('#ffffff', { map: paintingTex(k), roughness: 0.9 })));
    p.position.set(px, 2.9, pz); p.rotation.y = ry; s.add(p);
  }
  const sconceM = glow(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd89a').multiplyScalar(1.5) }), 1), sc = [];
  for (const px of [-6.1, -2.3, 2.3, 6.1]) sc.push(new THREE.SphereGeometry(0.07, 10, 8).scale(1, 1.3, 1).translate(px, 2.6, backZ + 0.35));
  for (const pz of [-3, 1, 5]) for (const sx of [-1, 1]) sc.push(new THREE.SphereGeometry(0.07, 10, 8).scale(1, 1.3, 1).translate(sx * (sideX - 0.35), 2.6, pz));
  s.add(new THREE.Mesh(merge(sc), sconceM));
  const cal = new THREE.Group(); cal.add(M(roundedBox(0.62, 0.76, 0.04, 0.01), GOLD()), new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.68).translate(0, 0, 0.025), SD('#ffffff', { map: calendarTex(), roughness: 0.8, emissive: '#ffffff', emissiveMap: calendarTex(), emissiveIntensity: 0.25 })));
  cal.position.set(...MAP.calendar); cal.scale.setScalar(0.55); s.add(cal);
  // two more roulette tables further back, dressed with chips (a busy room)
  const far = []; for (const [fx, fz] of [[-5.6, -3.2], [5.6, -3.2]]) { far.push(box(3.4, 0.12, 1.2, fx, 0.8, fz)); for (const lx of [-1.5, 1.5]) for (const lz of [-0.45, 0.45]) far.push(new THREE.CylinderGeometry(0.04, 0.03, 0.75, 8).translate(fx + lx, 0.37, fz + lz)); }
  { const fm = woodM('#4a1c10', [2, 1]), half = far.length / 2; s.add(M(merge(far.slice(0, half)), fm), M(merge(far.slice(half)), fm)); }
  for (const [fx, fz] of [[-5.6, -3.2], [5.6, -3.2]]) s.add(M(new THREE.PlaneGeometry(3.3, 1.1).rotateX(-Math.PI / 2).translate(fx, 0.865, fz), SD('#1f6a3c', { roughness: 0.95 }), false, true));
  // potted palms by the walls: tapered trunks and arching fronds
  const palmM = SD('#3f6a2a', { roughness: 0.8, side: THREE.DoubleSide }), potM = SD('#c9b48a', { roughness: 0.6 }), trunkM = woodM('#6a4a2a');
  for (const [px, pz] of [[-7.6, -4.6], [7.6, -4.6], [-7.6, 6.5], [7.6, 6.5]]) {
    s.add(M(new THREE.CylinderGeometry(0.32, 0.24, 0.6, 16).translate(px, 0.3, pz), potM), M(new THREE.CylinderGeometry(0.05, 0.08, 1.5, 8).translate(px, 1.35, pz), trunkM));
    const fr = []; for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, geo = new THREE.PlaneGeometry(0.25, 1.3, 1, 6).translate(0, 0.65, 0); const p = geo.attributes.position; for (let k = 0; k < p.count; k++) { const yy = p.getY(k); p.setZ(k, -0.35 * (yy / 1.3) ** 2); p.setX(k, p.getX(k) * (1 - yy / 1.5)); } geo.rotateX(-0.9).rotateY(a).translate(px, 2.05, pz); fr.push(geo); }
    const fm = merge(fr); fm.computeVertexNormals(); s.add(M(fm, palmM, true, true));
  }
  // the table, the chandelier
  s.add(table());
  const ch = chandelier(); ch.position.set(...MAP.chandelier); s.add(ch);
  // light: a warm key from the chandelier side (cards take their key from w.sun), a warm hemisphere fill, window moonlight
  const sun = new THREE.DirectionalLight('#ffe2b8', 3.2); sun.userData.dir = V(0.25, 0.85, 0.45).normalize(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  s.add(sun, sun.target); fitSun(sun, [0, 0.4], 7, 0); w.sun = sun;
  s.add(new THREE.HemisphereLight('#ffe6c8', '#4a2418', 0.85));
  const moon = new THREE.DirectionalLight('#8aa0d8', 0.5); moon.position.set(0, 4, -20); s.add(moon);
  return { sun, chand: ch, backdrop: bd, calendar: cal };
}
/** Aim the key for a shot: from the front-side of the camera, high (the chandelier side), fitted round [x, z]. */
export function lightShot(w, [x, z], r = 6, key = null, o = {}) { fitSun(w.sun, [x, z], r, 0); if (key) { aimSun(w.sun, key.pos, key.look, { az: 2.5, el: 0.95, ...o }); fitSun(w.sun, [x, z], r, 0); } }
