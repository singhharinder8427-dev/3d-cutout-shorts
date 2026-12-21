#!/usr/bin/env node
// Phenomenon bank (ideas/phenomena.json): list, rank and gate-check phenomenon-first ideas (SCRIPT_GENERATOR.md, Route 3).
//   node tools/ideas.mjs                 ranked list with gate results
//   node tools/ideas.mjs show <id>       one idea in full (story wrapper, sources, caveats)
//   node tools/ideas.mjs --area cars     filter by area;  --kind moral  filter by kind
// Kinds: science (a fact), history-story (a real event), moral / behavior (a lesson, parable or mind trap: the moral is the phenomenon,
// the story is staging and never claimed as true). Moral ideas need a one-line moral; a number is optional.
// Gates: 2 sources on different hosts; a real number; the story wrapper filled in (subject, objective, mocker, taunt, test);
// 5 scores. "pagesRead" must be true before a script is written: until then the sources come from search summaries only.
import fs from 'node:fs';
const file = new URL('../ideas/phenomena.json', import.meta.url);
const bank = JSON.parse(fs.readFileSync(file, 'utf8'));
const argv = process.argv.slice(2);
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, '').replace(/^en\./, ''); } catch { return u; } };
const gates = (p) => {
  const g = [], hosts = new Set((p.sources || []).map(host));
  const moral = p.kind === 'moral' || p.kind === 'behavior';
  if (moral) { if (!p.moral) g.push('no moral line'); if (p.sources?.length && hosts.size < 2) g.push('sources<2 hosts'); }
  else {
    if (hosts.size < 2) g.push('sources<2 hosts');
    if (!p.number || /^none/i.test(p.number)) g.push('no number');
  }
  for (const k of ['subject', 'objective', 'mocker', 'taunt', 'test']) if (!p[k]) g.push('no ' + k);
  if (Object.keys(p.scores || {}).length < 5) g.push('scores');
  if (!p.pagesRead) g.push('pages not read');
  return g;
};
const total = (p) => Object.values(p.scores || {}).reduce((a, b) => a + b, 0);
if (argv[0] === 'show') {
  const p = bank.find((x) => x.id === argv[1]);
  if (!p) { console.error('no such id'); process.exit(2); }
  console.log(JSON.stringify({ ...p, total: total(p), open: gates(p) }, null, 2)); process.exit(0);
}
const area = argv.includes('--area') ? argv[argv.indexOf('--area') + 1] : null;
const kind = argv.includes('--kind') ? argv[argv.indexOf('--kind') + 1] : null;
const rows = bank.filter((p) => (!area || p.area === area) && (!kind || p.kind === kind)).sort((a, b) => total(b) - total(a));
console.log(`${rows.length} phenomena (score /25 · open gates)`);
for (const p of rows) console.log(`${String(total(p)).padStart(2)}  ${p.id.padEnd(22)} ${p.area.padEnd(8)} ${p.kind.padEnd(13)} ${p.title}\n      open: ${gates(p).join(', ') || 'none'}${p.status !== 'candidate' ? '  [' + p.status + ']' : ''}`);
