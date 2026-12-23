// node brand/small-tales/make.mjs [book|match|bubble] : draws every Small Tales picture into this folder. Needs `npm install` first.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const root = path.resolve(import.meta.dirname, '../..'), kind = process.argv[2] || 'book', { chromium } = createRequire('/opt/')('playwright');
const type = { '.js': 'text/javascript', '.woff2': 'font/woff2' };
const srv = http.createServer((q, s) => {
  if (q.url === '/') { s.setHeader('content-type', 'text/html'); return s.end('<meta charset=utf-8><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>'); }
  const f = path.join(root, decodeURIComponent(q.url)); if (!f.startsWith(root) || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); }
  s.setHeader('content-type', type[path.extname(f)] || 'text/plain'); s.end(fs.readFileSync(f));
}).listen(0, '127.0.0.1');
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.error(e)); await p.goto(`http://127.0.0.1:${srv.address().port}/`);
for (const [f, call] of [['options', 'options()'], ['logo', `avatar('${kind}')`], ['banner', `banner('${kind}')`], ['watermark', `watermark('${kind}')`], ['preview', `preview('${kind}')`]]) {
  const d = await p.evaluate(`import('/brand/small-tales/brand.js').then((m) => m.${call}.toDataURL('image/png'))`);
  fs.writeFileSync(path.join(import.meta.dirname, `${f}.png`), Buffer.from(d.split(',')[1], 'base64'));
}
await b.close(); srv.close();
