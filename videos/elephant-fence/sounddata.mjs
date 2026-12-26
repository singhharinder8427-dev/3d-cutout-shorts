// Measures, from the film's own motion, what the sound needs: every elephant footfall (time, distance to the lens, side), how far the bee cloud, the hives and each
// elephant are from the lens, and how fast the lens turns (for whooshes).  Run: node --import <hook that resolves three> sounddata.mjs  ->  sound_data.json
import fs from 'node:fs';
const P = new URL('.', import.meta.url).pathname, m = await import(P + 'map.js'), b = await import(P + 'base.js'), wk = await import(P + 'walk.js');
const { W, LEN, track, sm } = b, r3 = (x) => +x.toFixed(3);
const cam = (T) => { const c = m.camAt(T); return { p: [c[0], c[1], c[2]], f: [-Math.sin(c[3]) * Math.cos(c[4]), Math.sin(c[4]), -Math.cos(c[3]) * Math.cos(c[4])], r: [Math.cos(c[3]), 0, -Math.sin(c[3])] }; };
const rel = (T, x, y, z) => { const c = cam(T), d = [x - c.p[0], y - c.p[1], z - c.p[2]], n = Math.hypot(...d) || 1e-6; return { d: n, pan: (d[0] * c.r[0] + d[2] * c.r[2]) / n, front: (d[0] * c.f[0] + d[1] * c.f[1] + d[2] * c.f[2]) / n }; };
const who = [['big', m.E2, true, 0, W(222)], ['old', m.E1, false, 0, 99], ...m.HERD.map((h, i) => ['herd' + i, h.segs, true, W(83), W(222)])];
const steps = [], bodies = {};
for (const [name, segs, keep, t0, t1] of who) {
  let prev = null; bodies[name] = [];
  for (let T = Math.max(0, t0); T < Math.min(LEN, t1); T += 1 / 120) {
    const st = wk.walkAt(segs, T, keep); if (!st) { prev = null; continue; }
    if (Math.round(T * 120) % 12 === 0) { const q = rel(T, st.p.x, 1.8, st.p.z); bodies[name].push([r3(T), r3(q.d), r3(q.pan), r3(st.v), r3(q.front)]); }
    if (prev) st.feet.forEach((f, k) => { if (prev[k] > 0.8 && f.down < 0.2 && st.v > 0.12) { const q = rel(T, f.x, 0, f.z); steps.push({ t: r3(T), who: name, foot: k, d: r3(q.d), pan: r3(q.pan), v: r3(st.v), front: r3(q.front) }); } });
    prev = st.feet.map((f) => f.down);
  }
}
steps.sort((a, c) => a.t - c.t);
// the bee cloud: its centre (the same tracks as scene.js), how much of it is out, how far from the lens
const cen = [track([[W(137), -9.75], [W(142), -9.45], [W(144), -9.2], [W(146), -8.3], [W(155), -7.8], [W(162), -7.9], [W(164), -8.8], [W(166), -10.2]]), track([[W(137), 1.5], [W(140), 1.9], [W(142), 3.05], [W(144), 2.95], [W(146), 2.6], [W(155), 2.65], [W(166), 2.8]]), track([[W(137), 0.45], [W(140), 0.1], [W(142), -1.6], [W(144), -1.2], [W(146), 1.0], [W(155), 0.8], [W(159), -1.7], [W(163), -2.6], [W(166), -4.0]])];
const cloud = []; for (let T = m.EV.pour - 0.2; T < W(165) + 2.4; T += 0.1) { const out = sm(m.EV.pour, m.EV.pour + 1.6, T) * (1 - sm(W(165) + 0.3, W(165) + 2.2, T)), q = rel(T, cen[0](T), cen[1](T), cen[2](T)); cloud.push([r3(T), r3(q.d), r3(out), r3(q.pan)]); }
const hive = (x) => { const o = []; for (let T = 0; T < LEN; T += 0.1) { const q = rel(T, x, 1.2, 0.4); o.push([r3(T), r3(q.d), r3(q.pan), r3(q.front)]); } return o; };
const turn = []; for (let T = 0; T < LEN - 1 / 30; T += 1 / 30) { const a = cam(T), c = cam(T + 1 / 30), w = Math.acos(Math.min(1, a.f[0] * c.f[0] + a.f[1] * c.f[1] + a.f[2] * c.f[2])) * 57.3 * 30, v = Math.hypot(c.p[0] - a.p[0], c.p[1] - a.p[1], c.p[2] - a.p[2]) * 30; turn.push([r3(T), Math.round(w), r3(v)]); }
fs.writeFileSync(P + 'sound_data.json', JSON.stringify({ LEN, steps, bodies, cloud, hives: { h2: hive(-9.8), h0: hive(-1.8), h4: hive(-17.8) }, turn, EV: m.EV }));
console.log(steps.length, 'footfalls |', Object.entries(bodies).map(([k, v]) => k + ':' + v.length).join(' '), '| cloud', cloud.length);
