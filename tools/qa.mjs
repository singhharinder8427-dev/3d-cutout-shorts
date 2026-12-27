#!/usr/bin/env node
// QA by arithmetic + locks (20 Dec 2026, user): measure every beat with numbers, fix only what fails, and LOCK what passes so a
// later pass can never silently change an approved beat.
//
//   node tools/qa.mjs videos/<slug>                  measure the UNLOCKED beats (locked beats are only verified, cheaply)
//   node tools/qa.mjs videos/<slug> --beats 6,11     measure just these beats
//   node tools/qa.mjs videos/<slug> --all            measure every beat, locked or not
//   node tools/qa.mjs videos/<slug> --anatomy        measure the horse's proportions against real-horse ratios
//   node tools/qa.mjs lock videos/<slug> --beats 3,4 lock beats that pass (refuses a failing beat); stores 3 frame hashes + the beat's source hash
//   node tools/qa.mjs unlock videos/<slug> --beats 3  release a lock (only when the user asks for a change to that beat)
//   node tools/qa.mjs verify videos/<slug>           re-render the locked beats' frames and compare to the lock: LOCK BROKEN if an edit changed one
//   node tools/qa.mjs camera videos/<slug>           the whole film's camera path only (under a minute): fails if the lens bobs up and down (Standing Order 27)
// Needs CHROME=<headless shell> in the cloud (see CLAUDE.md). Writes out/qa_report.md and out/qa_raw.json.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const cmd = ['lock', 'unlock', 'verify', 'camera'].includes(argv[0]) ? argv.shift() : 'run';
const has = (k) => argv.includes(`--${k}`);
const arg = (k, d) => { const i = argv.indexOf(`--${k}`); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const VIDEO = path.resolve(argv.find((a) => !a.startsWith('--') && fs.existsSync(path.join(path.resolve(a), 'scene.js'))) || '');
if (!fs.existsSync(path.join(VIDEO, 'scene.js'))) { console.error('usage: node tools/qa.mjs [lock|unlock|verify] videos/<slug> [--beats 1,2] [--all] [--anatomy]'); process.exit(1); }
const OUT = path.join(VIDEO, 'out'); fs.mkdirSync(OUT, { recursive: true });
const LOCKF = path.join(VIDEO, 'lock.json');
const lock = fs.existsSync(LOCKF) ? JSON.parse(fs.readFileSync(LOCKF, 'utf8')) : { version: 1, beats: {} };
const sha = (b) => createHash('sha1').update(b).digest('hex').slice(0, 16);
const renderer = (args) => { const r = spawnSync('node', [path.join(KIT, 'tools', 'render-sw.mjs'), VIDEO, ...args], { encoding: 'utf8', env: process.env, maxBuffer: 1 << 28 }); if (r.status) { console.error(r.stdout + r.stderr); process.exit(r.status); } return r.stdout; };

// ---------------------------------------------------------------- the rules (every one is a number with a limit)
export const RULES = {
  framing: { 'head-cut': 0, 'body-cut': 0, 'in-band': 0, hidden: 0, 'body-hidden': 0, small: 0 },   // counts of bad samples away from the hidden moves at each end
  clipInside: 0,            // samples with the camera inside a solid
  minClear: 0.22,           // m: nearest surface to the lens (near-plane smear)
  peakSpeedMax: 70,         // m/s: faster than this is a teleport (a hard cut in disguise), not a camera move
  staticMax: 1.3,           // s: longest stretch with the camera still (the camera never stops)
  openingMove: { m: 0.5, deg: 8 },   // every one of the first 4 s of the film: the camera moves this much (metres or degrees)
  panExempt: 25,            // deg/s: framing is not judged while the camera pans faster than this (a pan in motion hides an edge-crossing head for a frame or two)
  moveExempt: 8,            // m/s: same for a camera travelling faster than this
  boundary: { pos: 0.3, deg: 4 },    // camera at the end of beat n vs the start of beat n+1 (one continuous camera)
  floatMax: 0.08, sinkMax: -0.7,     // m: feet above / below the support under them
  overlapMax: 0.28,                  // share of the smaller head covered by another head
  dominantMax: 0.62, dominantMaxWide: 0.78,   // share of one colour in the frame (an empty frame)
  busyMin: 0.035,           // share of pixels with an edge (a frame with nothing in it)
  faceLumaMin: 0.25,        // mean luma of a face (0..1)
  animalLumaMin: 0.20, animalSatMax: 0.78,   // a coat is never neon (HSV saturation)
  animalBlueRedMax: 1.35,   // animals must not read navy-dark
  keyHitMin: 0.8,           // share of key words that have a camera event within [-0.55, +0.1] s
  anatomy: { legFrac: [0.44, 0.56], lenRatio: [0.9, 1.25], pollRatio: [1.15, 1.45], legThick: [0.04, 0.09], hoofGap: [0, 0.02], hoofSpread: [0, 0.02] },
};
function judge(m, prevEnd, nextStart) {
  const fails = [], notes = [], R = RULES;
  for (const [k, lim] of Object.entries(R.framing)) { const n = m.framing[k] || 0; if (n > lim) fails.push(`framing ${k}: ${n} samples (limit ${lim})`); }
  if (m.clip.inside > R.clipInside) fails.push(`camera inside solid geometry in ${m.clip.inside} samples`);
  if (m.clip.minClear < R.minClear) fails.push(`lens ${m.clip.minClear.toFixed(2)} m from a surface (min ${R.minClear})`);
  if (m.cam.peakSpeed > R.peakSpeedMax) fails.push(`camera peaks at ${m.cam.peakSpeed.toFixed(0)} m/s (max ${R.peakSpeedMax}): that is a cut, not a move`);
  if (m.cam.staticMax > R.staticMax) fails.push(`camera still for ${m.cam.staticMax.toFixed(2)} s (max ${R.staticMax})`);
  if (m.beat === 1) m.cam.perSecond.forEach((p, s) => { if (p.m < R.openingMove.m && p.deg < R.openingMove.deg) fails.push(`opening second ${s}-${s + 1}: camera moved only ${p.m} m / ${p.deg}° (needs ${R.openingMove.m} m or ${R.openingMove.deg}°)`); });
  if (prevEnd) { const d = Math.hypot(...m.cam.start.pos.map((v, i) => v - prevEnd.pos[i])), a = Math.acos(Math.min(1, Math.max(-1, m.cam.start.dir.reduce((s, v, i) => s + v * prevEnd.dir[i], 0)))) * 180 / Math.PI; if (d > R.boundary.pos || a > R.boundary.deg) fails.push(`starts ${d.toFixed(2)} m / ${a.toFixed(1)}° from where beat ${m.beat - 1} ended (one continuous camera)`); }
  if (m.feet.maxFloat > R.floatMax) fails.push(`a card floats ${m.feet.maxFloat.toFixed(2)} m above its support (max ${R.floatMax})`);
  if (m.feet.minGap < R.sinkMax) fails.push(`a card sinks ${m.feet.minGap.toFixed(2)} m (limit ${R.sinkMax})`);
  if (m.overlapMax > R.overlapMax) fails.push(`heads overlap by ${(m.overlapMax * 100).toFixed(0)}% (max ${R.overlapMax * 100}%)`);
  for (const [name, a] of Object.entries(m.asserts)) if (a.bad) fails.push(`story assertion "${name}" false in ${a.bad}/${a.ok + a.bad} samples`);
  for (const f of m.focus) { if (f.area < f.need) fails.push(`${f.name} fills ${(f.area * 100).toFixed(1)}% of the frame at t=${f.t} (needs ${(f.need * 100).toFixed(1)}%)`); else if (Math.abs(f.cx) > 0.95 || Math.abs(f.cy) > 0.95) notes.push(`${f.name} centred near the frame edge at t=${f.t}`); }
  // a note, not a failure, in films with a calm.json (26 Dec 2026): this rule asked for a push on every key word, and that made the Elephant fence film jerky. The people act on the word; the lens stays calm.
  if (m.keyHits.length) { const hit = m.keyHits.filter((k) => k.event >= 0.6).length / m.keyHits.length; if (hit < R.keyHitMin) (fs.existsSync(path.join(OUT, '..', 'calm.json')) ? notes : fails).push(`only ${(hit * 100).toFixed(0)}% of key words have a camera move on them (${m.keyHits.map((k) => `${k.t}s:${k.event.toFixed(1)}`).join(' ')})`); }
  for (const n of m.needs || []) if (n.px && n.water !== undefined && n.px.water < n.water) fails.push(`${n.name || 'water'} at t=${n.t}: water covers ${(n.px.water * 100).toFixed(0)}% of the frame (needs ${(n.water * 100).toFixed(0)}%)`);
  for (const p of m.pixels) {
    const dom = m.wide ? R.dominantMaxWide : R.dominantMax;
    if (p.dominant > dom) fails.push(`frame t=${p.t}: one colour fills ${(p.dominant * 100).toFixed(0)}% (max ${dom * 100}%): an empty frame`);
    if (p.busy < R.busyMin) fails.push(`frame t=${p.t}: only ${(p.busy * 100).toFixed(1)}% of pixels carry detail (min ${R.busyMin * 100}%)`);
    for (const h of p.heads) if (h.luma < R.faceLumaMin && !(m.wide && h.crowd)) fails.push(`frame t=${p.t}: face ${h.name} luma ${h.luma} (min ${R.faceLumaMin})`);
    for (const a of p.animals) { if (a.luma < R.animalLumaMin) fails.push(`frame t=${p.t}: ${a.name} luma ${a.luma} (min ${R.animalLumaMin}): navy-dark`); if (a.sat > R.animalSatMax) fails.push(`frame t=${p.t}: ${a.name} saturation ${a.sat} (max ${R.animalSatMax}): neon, not a coat`); if (a.blueRed > R.animalBlueRedMax) fails.push(`frame t=${p.t}: ${a.name} blue/red ${a.blueRed} (max ${R.animalBlueRedMax}): reads blue`); }
  }
  return { fails: [...new Set(fails)], notes };
}

// ---------------------------------------------------------------- per-beat source hash (a locked beat's own code must not change)
function beatSource(n) { const src = fs.readFileSync(path.join(VIDEO, 'scene.js'), 'utf8'), m = src.match(new RegExp(`function b${n}\\(s\\) \\{[\\s\\S]*?\\n\\}\\n`)); return m ? m[0] : ''; }
const sharedHash = () => sha(['props.js', 'ce-base.js'].map((f) => (fs.existsSync(path.join(VIDEO, f)) ? fs.readFileSync(path.join(VIDEO, f)) : '')).join('|') + fs.readFileSync(path.join(KIT, 'kit', 'card.js')));
const lockTimes = (m) => [0.25, 0.55, 0.85].map((u) => +(m.from + m.len * u).toFixed(2));
/** Render the lock frames of the given beats ({beat: [t...]}) at 0.25 scale and return { beat: [hash,...] }. */
function frameHashes(map) {
  const out = {}, times = [], owner = [];
  for (const [b, ts] of Object.entries(map)) ts.forEach((t) => { times.push(t); owner.push(b); });
  const dir = path.join(OUT, 'stills'); fs.rmSync(dir, { recursive: true, force: true });
  renderer(['--stills', times.join(','), '--scale', '0.25', '--workers', arg('workers', '4')]);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.png')).sort();
  files.forEach((f, i) => { (out[owner[i]] ||= []).push(sha(fs.readFileSync(path.join(dir, f)))); });
  return out;
}
const parseBeats = (all) => (arg('beats', '') ? arg('beats', '').split(',').map(Number) : all);
function allBeats() { const src = fs.readFileSync(path.join(VIDEO, 'scene.js'), 'utf8'); return [...src.matchAll(/function b(\d+)\(s\)/g)].map((m) => +m[1]); }

// ---------------------------------------------------------------- commands
if (has('anatomy')) {
  console.log(renderer(['--anatomy']).split('\n').find((l) => l.startsWith('ANATOMY')));
  const a = JSON.parse(fs.readFileSync(path.join(OUT, 'anatomy.json'), 'utf8')); let bad = 0;
  for (const [k, [lo, hi]] of Object.entries(RULES.anatomy)) { const ok = a[k] >= lo && a[k] <= hi; if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  horse ${k} = ${a[k]}  (real horse ${lo}..${hi})`); }
  process.exit(bad ? 1 : 0);
}
// ---------------------------------------------------------------- bobbing (26 Dec 2026, user: "it should never happen again")
// Measured on films the user liked: Milk packet 2.2 height turns and 6.7 tilt turns per 10 s, Manali 2.0 and 3.9. The Second Lamp, which bobbed: 7.1 and 9.4.
export const BOB = { height: 3, tilt: 7, run: 4, runS: 3 };   // turns per 10 s; and never `run` height turns inside `runS` seconds (a steady wobble)
// ---------------------------------------------------------------- calm (26 Dec 2026, user on the first Elephant fence draft: "too much jitter and shakes")
// Every older rule passed that film. What it had: small shakes added on purpose, and 90 moves squeezed into 0.2-0.6 s. Its numbers: jolt 239, tremble 0.76, 4.7 stops per 10 s; after the fix: 27, 0.2, 1.8.
export const CALM = { jolt: 60, tremble: 0.45, stops: 3, turn: 160 };   // m/s2 at the lens; degrees of motion faster than ~1.5 Hz; stop-and-go per 10 s; degrees per s. A film may set its own in calm.json (a chase, a crash).
function calmRows(P0) {
  // the samples restart at every beat, so they are not evenly spaced at the joins: put them on an even 1/30 s grid first (a real jump at a join still shows)
  const P = [], end = P0[P0.length - 1][0]; for (let i = 0, k = 0; i / 30 <= end; i++) { const t = i / 30; while (k < P0.length - 2 && P0[k + 1][0] <= t) k++; const u = Math.min(1, Math.max(0, (t - P0[k][0]) / Math.max(1e-6, P0[k + 1][0] - P0[k][0]))); P.push(P0[k].map((v, d) => v + (P0[k + 1][d] - v) * u)); }
  const own = path.join(OUT, '..', 'calm.json'), L = { ...CALM, ...(fs.existsSync(own) ? JSON.parse(fs.readFileSync(own, 'utf8')) : {}) }, n = P.length, deg = 180 / Math.PI, T = n / 30, at = (i) => P[i][0].toFixed(1);
  const g = (a, sg = 3) => a.map((_, i) => { let s = 0, w = 0; for (let k = -9; k <= 9; k++) { const j = Math.min(n - 1, Math.max(0, i + k)), q = Math.exp(-0.5 * (k / sg) ** 2); s += q * (a[j] ?? a[a.length - 1]); w += q; } return s / w; });
  let y0 = 0; const yaw = P.map((p, i) => { let y = Math.atan2(-p[4], -p[6]) * deg; if (i) { while (y - y0 > 180) y -= 360; while (y - y0 < -180) y += 360; } return (y0 = y); }), pit = P.map((p) => Math.asin(Math.max(-1, Math.min(1, p[5]))) * deg);
  let jolt = 0, jt = 0; for (let i = 1; i < n - 1; i++) { const a = 900 * Math.hypot(...[1, 2, 3].map((k) => P[i + 1][k] - 2 * P[i][k] + P[i - 1][k])); if (a > jolt) { jolt = a; jt = i; } }
  const gy = g(yaw), gp = g(pit), tr = Math.sqrt(yaw.reduce((s, v, i) => s + (v - gy[i]) ** 2 + (pit[i] - gp[i]) ** 2, 0) / n);
  let turn = 0, tt = 0; const sp = []; for (let i = 1; i < n; i++) { const w = 30 * Math.hypot((yaw[i] - yaw[i - 1]) * Math.cos(pit[i] / deg), pit[i] - pit[i - 1]), v = 30 * Math.hypot(...[1, 2, 3].map((k) => P[i][k] - P[i - 1][k])); sp.push(w + 8 * v); if (w > turn) { turn = w; tt = i; } }
  const s = g(sp); let stops = 0; for (let i = 3; i < s.length - 3; i++) if (s[i] === Math.min(...s.slice(i - 3, i + 4)) && s[i] < 0.5 * Math.min(Math.max(...s.slice(Math.max(0, i - 20), i + 1)), Math.max(...s.slice(i, i + 20)))) stops++;
  return [['no jolts', jolt <= L.jolt, `hardest ${jolt.toFixed(0)} m/s2 at ${at(jt)} s (max ${L.jolt})`], ['no trembling', tr <= L.tremble, `${tr.toFixed(2)} deg (max ${L.tremble})`], ['no stop-and-go', (stops / T) * 10 <= L.stops, `${((stops / T) * 10).toFixed(1)} per 10 s (max ${L.stops})`], ['no whips', turn <= L.turn, `fastest turn ${turn.toFixed(0)} deg/s at ${at(tt)} s (max ${L.turn})`]];
}
function cameraCheck() {
  renderer(['--camera', '--half']); const P = JSON.parse(fs.readFileSync(path.join(OUT, 'camera_path.json'), 'utf8')), T = P.length / 30;
  const turns = (a, tol) => { let hi = a[0], lo = a[0], d = 0; const at = []; a.forEach((v, i) => { hi = Math.max(hi, v); lo = Math.min(lo, v); if (d >= 0 && v < hi - tol) { if (d) at.push(P[i][0]); d = -1; lo = v; } else if (d <= 0 && v > lo + tol) { if (d) at.push(P[i][0]); d = 1; hi = v; } }); return at; };
  const h = turns(P.map((p) => p[2]), 0.04), tl = turns(P.map((p) => Math.asin(Math.max(-1, Math.min(1, p[5]))) * 180 / Math.PI), 1.5), per = (a) => a.length / T * 10;
  const runs = h.filter((t, i) => i >= BOB.run - 1 && t - h[i - BOB.run + 1] <= BOB.runS), rows = [
    ['camera height changes direction', per(h) <= BOB.height, `${per(h).toFixed(1)} per 10 s (max ${BOB.height})`], ['camera tilt changes direction', per(tl) <= BOB.tilt, `${per(tl).toFixed(1)} per 10 s (max ${BOB.tilt})`],
    ['no steady up-and-down wobble', !runs.length, runs.length ? `wobbles near ${runs.slice(0, 12).map((t) => t.toFixed(1)).join(', ')} s` : 'none']];
  // opt-in: these fail only a film that has a calm.json ({} = the limits above); for every other film they are printed as notes
  const calm = fs.existsSync(path.join(OUT, '..', 'calm.json')), cr = calmRows(P); if (calm) rows.push(...cr); else for (const [n, ok, v] of cr) console.log(`note  ${n}: ${v}${ok ? '' : ' (over)'}`);
  for (const [n, ok, v] of rows) console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}: ${v}`); return rows.filter((r) => !r[1]).length;
}
if (cmd === 'camera') process.exit(cameraCheck() ? 1 : 0);
const metrics = (beats) => { if (!beats.length) return []; renderer(['--qa', '--beats', beats.join(','), '--step', arg('step', '0.1')]); return JSON.parse(fs.readFileSync(path.join(OUT, 'qa_raw.json'), 'utf8')); };
function report(data, allData) {
  const lines = ['# QA report (numbers, 20 Dec 2026)', '', `Rules: tools/qa.mjs RULES. Locked beats: ${Object.keys(lock.beats).join(', ') || 'none'}.`, ''];
  let nFail = 0; const byBeat = new Map(allData.map((m) => [m.beat, m]));
  for (const m of data) {
    const prev = byBeat.get(m.beat - 1)?.cam.end ?? null, { fails, notes } = judge(m, prev);
    nFail += fails.length ? 1 : 0;
    lines.push(`## Beat ${m.beat} (${m.from}s +${m.len}s${m.wide ? ', wide' : ''}): ${fails.length ? 'FAIL' : 'PASS'}`);
    lines.push(`camera: peak ${m.cam.peakSpeed} m/s, still ≤ ${m.cam.staticMax}s, clear ≥ ${m.clip.minClear.toFixed(2)} m | heads ${m.headMin > 8 ? '-' : (m.headMin * 100).toFixed(0) + '–' + (m.headMax * 100).toFixed(0) + '%'} | overlap ${(m.overlapMax * 100).toFixed(0)}% | float ${m.feet.maxFloat > -9 ? m.feet.maxFloat.toFixed(2) : '-'} m | frames: ${m.pixels.map((p) => `dom ${(p.dominant * 100).toFixed(0)}% busy ${(p.busy * 100).toFixed(0)}%`).join(', ')}`);
    for (const f of fails) lines.push(`- FAIL ${f}`);
    if (fails.length && m.who) lines.push(`  who: ${Object.entries(m.who).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k}×${v}@${(m.whoT?.[k] || []).join('/')}${m.whoH?.[k] ? ' head ' + JSON.stringify(m.whoH[k]) + ' ' + JSON.stringify(m.whoD?.[k]) : ''}`).join(', ')}`);
    if (fails.length && m.clipWho) lines.push(`  lens: ${Object.entries(m.clipWho).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k}×${v}`).join(' | ')}`);
    for (const f of notes) lines.push(`- note ${f}`);
    lines.push('');
  }
  fs.writeFileSync(path.join(OUT, 'qa_report.md'), lines.join('\n'));
  console.log(lines.join('\n')); return nFail;
}

if (cmd === 'verify' || cmd === 'run') {
  // locked beats are never re-measured by default; they are verified (3 frames each) so an edit that changed one is caught
  const lockedBeats = Object.keys(lock.beats).map(Number);
  if (lockedBeats.length) {
    const info = lockedBeats.map((b) => [b, lock.beats[b]]);
    const stale = info.filter(([b, L]) => L.srcHash !== sha(beatSource(b)));
    stale.forEach(([b]) => console.log(`LOCK WARNING  beat ${b}: its code in scene.js was edited after it was locked (unlock it first if the user asked for a change)`));
    const times = Object.fromEntries(info.map(([b, L]) => [b, L.times]));
    const got = frameHashes(times); let broken = 0;
    for (const [b, L] of info) { const ok = JSON.stringify(got[b]) === JSON.stringify(L.frames); if (!ok) { broken++; console.log(`LOCK BROKEN   beat ${b}: its frames changed (shared code or props edited). Revert that edit or fix it so beat ${b} renders as locked.`); } }
    console.log(broken ? `${broken} locked beat(s) changed: fix before anything else` : `LOCK OK: ${lockedBeats.length} locked beat(s) render exactly as approved`);
    if (cmd === 'verify') process.exit(broken || stale.length ? 1 : 0);
  } else if (cmd === 'verify') { console.log('no locked beats'); process.exit(0); }
  const todo = arg('beats', '') ? parseBeats([]) : has('all') ? allBeats() : allBeats().filter((b) => !lock.beats[b]);
  const bob = arg('beats', '') ? 0 : cameraCheck();      // the whole film's camera, on every full run
  // a film whose scene.js is not written as `function b1(s)`, `b2(s)` ... has no beats this tool can find: never call that a pass (27 Dec 2026, duck army: it said "every beat is locked" and had measured nothing)
  if (!todo.length && !Object.keys(lock.beats).length) { console.log('NOTHING MEASURED: no beats found in scene.js. Name them: --beats 1,2,3,... (every beat of the film)'); process.exit(1); }
  if (!todo.length) { console.log('every beat is locked'); process.exit(bob ? 1 : 0); }
  const data = metrics(todo);
  const nFail = report(data, data);
  if (bob) console.log('\nCAMERA BOBS: fix the camera path first (Standing Order 27). Do not render.');
  console.log(nFail ? `\n${nFail} beat(s) FAIL. Fix only those, then run again.` : '\nall measured beats PASS. Lock them: node tools/qa.mjs lock ' + path.relative(process.cwd(), VIDEO) + ' --beats ' + todo.join(','));
  process.exit(nFail || bob ? 1 : 0);
}
if (cmd === 'lock') {
  const beats = parseBeats([]); if (!beats.length) { console.error('lock needs --beats'); process.exit(1); }
  const data = metrics(beats), prevBeats = metrics(beats.map((b) => b - 1).filter((b) => b >= 1 && !beats.includes(b)));
  const all = [...data, ...prevBeats]; let bad = 0;
  for (const m of data) { const prev = all.find((x) => x.beat === m.beat - 1)?.cam.end ?? null, { fails } = judge(m, prev); if (fails.length) { bad++; console.log(`REFUSED beat ${m.beat}: ${fails.length} failing rule(s)\n  - ${fails.join('\n  - ')}`); } }
  if (bad) process.exit(1);
  const times = Object.fromEntries(data.map((m) => [m.beat, lockTimes(m)])), hashes = frameHashes(times);
  for (const m of data) lock.beats[m.beat] = { lockedAt: new Date().toISOString().slice(0, 10), times: times[m.beat], frames: hashes[m.beat], srcHash: sha(beatSource(m.beat)), sharedHash: sharedHash() };
  fs.writeFileSync(LOCKF, JSON.stringify(lock, null, 1)); console.log(`locked beats ${beats.join(', ')} -> ${path.relative(process.cwd(), LOCKF)}`);
}
if (cmd === 'unlock') { for (const b of parseBeats([])) delete lock.beats[b]; fs.writeFileSync(LOCKF, JSON.stringify(lock, null, 1)); console.log('unlocked; now locked: ' + Object.keys(lock.beats).join(', ')); }
