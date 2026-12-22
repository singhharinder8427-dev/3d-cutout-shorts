// One camera path for the whole film (Standing Orders 4b): a single list of keys on film time, so no beat can ever start anywhere but where the last
// one ended. A key's place may ride with something that moves: 'H' the trucker's cab, 'R' the rival's cab, 'G' the girl, 'W' the still world.
// Between keys the path is a smooth curve through them (no stop at each key); 'h' marks a key where the lens settles onto its subject.
import { ground, heroPose, heroX, heroZ, rivalX, rivalZ, W } from './motion.js';

/** keys: [T, frame, [x, y, z], [lookX, lookY, lookZ], fov, 'h'?, lookFrame?] */
export function pathCamera(keys, frames, { wobble = 0.1 } = {}) {
  const K = keys.map(([t, f, pos, look, fov = 56, hold, lf]) => ({ t, f, pos, look, fov, hold: hold === 'h', lf: lf || f }));
  const at = (f, t) => frames[f](t), add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  // a key's state at time t: x, y, z, yaw, pitch, distance, fov (its frames keep moving)
  const stateRaw = (k, t) => { const p = add(at(k.f, t), k.pos), l = add(at(k.lf, t), k.look), d = [l[0] - p[0], l[1] - p[1], l[2] - p[2]], h = Math.hypot(d[0], d[2]); return [p[0], p[1], p[2], Math.atan2(d[0], d[2]), Math.atan2(d[1], h), Math.hypot(h, d[1]), k.fov]; };
  // unwrap the yaw along the list so every pan takes the short way
  const TAU = Math.PI * 2, turn = []; let acc = 0, last = null; K.forEach((k, i) => { const y = stateRaw(k, k.t)[3]; if (last !== null) { while (y + acc - last > Math.PI) acc -= TAU; while (y + acc - last < -Math.PI) acc += TAU; } turn[i] = acc; last = y + acc; });
  const state = (i, t) => { const s = stateRaw(K[i], t), y0 = stateRaw(K[i], K[i].t)[3]; let y = s[3]; while (y - y0 > Math.PI) y -= TAU; while (y - y0 < -Math.PI) y += TAU; s[3] = y + turn[i]; return s; };
  // tangents at each key, limited per axis so the curve never overshoots
  const tan = K.map((k, i) => { if (k.hold || !i || i === K.length - 1) return [0, 0, 0, 0, 0, 0, 0]; const t = k.t, a = state(i - 1, t), b = state(i, t), c = state(i + 1, t), h0 = t - K[i - 1].t, h1 = K[i + 1].t - t; return b.map((v, j) => { const m0 = (v - a[j]) / h0, m1 = (c[j] - v) / h1; if (m0 * m1 <= 0) return 0; const s = Math.sign(m0); return s * Math.min((Math.abs(m0) * h1 + Math.abs(m1) * h0) / (h0 + h1), 3 * Math.abs(m0), 3 * Math.abs(m1)); }); });
  const S = (t) => { let i = 0; while (i < K.length - 2 && K[i + 1].t <= t) i++; const a = state(i, t), b = state(i + 1, t), h = K[i + 1].t - K[i].t, u = Math.min(1, Math.max(0, (t - K[i].t) / h)), u2 = u * u, u3 = u2 * u; return a.map((v, j) => v * (2 * u3 - 3 * u2 + 1) + tan[i][j] * h * (u3 - 2 * u2 + u) + b[j] * (3 * u2 - 2 * u3) + tan[i + 1][j] * h * (u3 - u2)); };
  const deg = Math.PI / 180, w = (t, f, p) => Math.sin(t * f * TAU + p);
  const fn = (t, cam) => { const s = S(t), cp = Math.cos(s[4]); cam.position.set(s[0], s[1], s[2]); cam.up.set(0, 1, 0); cam.lookAt(s[0] + Math.sin(s[3]) * cp, s[1] + Math.sin(s[4]), s[2] + Math.cos(s[3]) * cp); cam.rotateY(wobble * deg * (0.6 * w(t, 0.43, 1) + 0.4 * w(t, 1.07, 2))); cam.rotateX(wobble * deg * (0.6 * w(t, 0.51, 3) + 0.4 * w(t, 1.31, 4))); cam.rotateZ(wobble * 0.5 * deg * w(t, 0.37, 5)); if (Math.abs(cam.fov - s[6]) > 1e-4) { cam.fov = s[6]; cam.updateProjectionMatrix(); } };
  fn.state = S; return fn;
}
export const FRAMES = {
  W: () => [0, 0, 0],
  H: (t) => [heroX(t), heroPose(t).y, heroZ(t)],
  R: (t) => [rivalX(t), 0, rivalZ(t)],
  I: (t) => [rivalX(t), ground(rivalX(t) - 2, rivalZ(t), Math.min(t, 47.5)), rivalZ(t)],        // rides the ice under the rival
};
void W;
