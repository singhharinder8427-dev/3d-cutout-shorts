// The kit's puffy normal map (kit/card.js), copied so the kit stays untouched.
import { GEO, LIT } from 'cutout';
const R = GEO.R, CX = GEO.CX, CY = GEO.CY, OUTLINE = 0.023 * 2 * R;
const HEAD_SHADE_R = R + OUTLINE * 1.8, HEAD_SHADE_K = 0.78;
const smoothstepJS = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
export function normalFromAlpha(alpha, w, h, radius = LIT.card.dome, strength = LIT.card.domeK, HX = CX, HY = CY) {
  // two-pass chamfer distance to the nearest transparent pixel
  const INF = 1e9, d = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) d[i] = alpha[i] > 127 ? INF : 0;
  const A = 1, B = 1.4142;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!d[i]) continue; let v = d[i];
    if (x > 0) v = Math.min(v, d[i - 1] + A);
    if (y > 0) { v = Math.min(v, d[i - w] + A); if (x > 0) v = Math.min(v, d[i - w - 1] + B); if (x < w - 1) v = Math.min(v, d[i - w + 1] + B); }
    if (x === 0 || y === 0 || x === w - 1) v = Math.min(v, 1);
    d[i] = v;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; if (!d[i]) continue; let v = d[i];
    if (x < w - 1) v = Math.min(v, d[i + 1] + A);
    if (y < h - 1) { v = Math.min(v, d[i + w] + A); if (x < w - 1) v = Math.min(v, d[i + w + 1] + B); if (x > 0) v = Math.min(v, d[i + w - 1] + B); }
    d[i] = v;
  }
  // rounded profile: a quarter circle of `radius` px (part 3: radius ≥ a body's half-width, so the whole card is a dome)
  const hgt = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { const t = Math.min(d[i], radius) / radius; hgt[i] = Math.sqrt(1 - (1 - t) * (1 - t)) * radius; }
  // part 3: smooth the height field (three box passes ≈ a gaussian) so the chamfer distance's star creases vanish
  const tmp = new Float32Array(w * h), br = 7;
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) { let acc = 0; const r0 = y * w;
      for (let x = -br; x <= br; x++) acc += hgt[r0 + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) { tmp[r0 + x] = acc / (2 * br + 1); acc += hgt[r0 + Math.min(w - 1, x + br + 1)] - hgt[r0 + Math.max(0, x - br)]; } }
    for (let x = 0; x < w; x++) { let acc = 0;
      for (let y = -br; y <= br; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) { hgt[y * w + x] = acc / (2 * br + 1); acc += tmp[Math.min(h - 1, y + br + 1) * w + x] - tmp[Math.max(0, y - br) * w + x]; } }
  }
  for (let i = 0; i < w * h; i++) if (alpha[i] <= 127) hgt[i] = 0;
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    const hx = hgt[y * w + Math.min(w - 1, x + 1)] - hgt[y * w + Math.max(0, x - 1)];
    const hy = hgt[Math.min(h - 1, y + 1) * w + x] - hgt[Math.max(0, y - 1) * w + x];
    // tangent space: +x right, +y up (canvas y is down)
    let nx = -hx * 0.5 * strength, ny = hy * 0.5 * strength, nz = 1;
    // the head (and the hat on it) is shaded as its own sphere: the outline-distance dome joins the head to the body at the
    // neck, which left a bright crease up from the chin and a flat plateau in the middle of the face
    const hr = Math.hypot(x - HX, y - HY) / HEAD_SHADE_R;
    if (hr <= 1 && alpha[i] > 127) {
      const sx = ((x - HX) / HEAD_SHADE_R) * HEAD_SHADE_K, sy = (-(y - HY) / HEAD_SHADE_R) * HEAD_SHADE_K;
      const a = smoothstepJS(0.9, 1.0, hr);            // blend into the outline dome at the very rim
      const ol = Math.hypot(nx, ny, 1), ox = nx / ol, oy = ny / ol; nx = sx * (1 - a) + ox * a; ny = sy * (1 - a) + oy * a; nz = Math.sqrt(Math.max(0.06, 1 - nx * nx - ny * ny));
    }
    const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    out[i * 4] = (nx * 0.5 + 0.5) * 255; out[i * 4 + 1] = (ny * 0.5 + 0.5) * 255; out[i * 4 + 2] = (nz * 0.5 + 0.5) * 255; out[i * 4 + 3] = 255;
  }
  return out;
}
