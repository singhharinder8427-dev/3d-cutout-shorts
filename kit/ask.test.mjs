// Numbers only, no film frame: node kit/ask.test.mjs   (the like and subscribe button of kit/ask.js on an empty world)
import { createRequire } from 'node:module'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end('<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/","cutout":"/kit/index.js"}}</script>'); } const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', f.endsWith('js') ? 'text/javascript' : 'application/octet-stream'); r.end(fs.readFileSync(f)); }).listen(0, '127.0.0.1');
const b = await chromium.launch(), p = await b.newPage(); let bad = 0; p.on('pageerror', (e) => { bad++; console.log('ERROR', e.message); });
await p.goto(`http://127.0.0.1:${srv.address().port}/`);
const out = await p.evaluate(async () => {
  const f = new FontFace('Montserrat', 'url(/fonts/montserrat-latin-900-normal.woff2)', { weight: '900' }); await f.load(); document.fonts.add(f);
  const K = await import('cutout'), W = 540, H = 960, words = Array.from({ length: 20 }, (_, i) => ({ w: `w${i}`, start: i * 0.3, end: i * 0.3 + 0.2 }));
  const make = (ask) => K.film({ words, ask, caption: false, shots: [{ from: 0, to: 6.5, build: () => new K.World({}) }] })(document.createElement('canvas'), { width: W, height: H, present: false });
  const plain = await make(), like = await make({ kind: 'like', word: 5, text: 'Like if she saved them' }), sub = await make({ kind: 'subscribe', at: 4, text: 'More true stories' });
  const diff = (film, t) => { const a = plain.render(t).pixels.slice(), c = film.render(t).pixels; let n = 0, x0 = W, x1 = -1, y0 = H, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (Math.abs(a[i] - c[i]) + Math.abs(a[i + 1] - c[i + 1]) + Math.abs(a[i + 2] - c[i + 2]) > 6) { n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, H - 1 - y); y1 = Math.max(y1, H - 1 - y); } } return n ? { n, box: [x0 / W, y0 / H, x1 / W, y1 / H].map((v) => +v.toFixed(3)) } : { n: 0 }; };
  const px = (film, t) => { const s = film.render(t).pixels, q = K.askTimes({ kind: 'like', at: 0, text: 'x' })[0]; return [q.x, q.y] && s; };
  const blue = (film, t) => { const s = px(film, t); let n = 0; for (let i = 0; i < s.length; i += 4) if (s[i] < 60 && s[i + 1] > 70 && s[i + 1] < 110 && s[i + 2] > 190) n++; return n; };
  return { before: diff(like, 1.4), popping: diff(like, 1.6), up: diff(like, 2.1), pressed: diff(like, 2.6), leaving: diff(like, 3.8), after: diff(like, 3.95), blueBefore: blue(like, 2.0), blueAfter: blue(like, 3.0), subUp: diff(sub, 5), dims: [K.ASK.w / 1080, K.ASK.h / 1920] };
});
await b.close(); srv.close();
const ok = (n, c, v) => { if (!c) bad++; console.log(c ? 'PASS' : 'FAIL', n, JSON.stringify(v)); };
ok('nothing before', out.before.n === 0, out.before); ok('nothing after', out.after.n === 0, out.after); ok('on screen', out.up.n > 5000 && out.pressed.n > 5000, [out.popping, out.up, out.pressed]);
ok('clear of both edges, the top bar and the captions', [out.up, out.pressed, out.subUp].every((d) => d.box[0] > 0.04 && d.box[2] < 0.86 && d.box[1] > 0.11 && d.box[3] < 0.6), [out.up.box, out.subUp.box]);
ok('grey, then blue when pressed', out.blueBefore === 0 && out.blueAfter > 300, [out.blueBefore, out.blueAfter]);
console.log(bad ? 'FAILED' : 'OK'); process.exit(bad ? 1 : 0);
