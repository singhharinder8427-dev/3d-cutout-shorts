// node brand/small-tales/make-social.mjs : draws the Facebook and Instagram pictures into brand/small-tales/social/.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const root = path.resolve(import.meta.dirname, '../..'), { chromium } = createRequire('/opt/')('playwright');
const type = { '.js': 'text/javascript', '.woff2': 'font/woff2' };
const srv = http.createServer((q, s) => {
  if (q.url === '/') { s.setHeader('content-type', 'text/html'); return s.end('<meta charset=utf-8>'); }
  const f = path.join(root, decodeURIComponent(q.url)); if (!f.startsWith(root) || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); }
  s.setHeader('content-type', type[path.extname(f)] || 'text/plain'); s.end(fs.readFileSync(f));
}).listen(0, '127.0.0.1');
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.error(e)); await p.goto(`http://127.0.0.1:${srv.address().port}/`);
const out = path.join(import.meta.dirname, 'social'); fs.mkdirSync(out, { recursive: true });
for (const [f, mod, call] of [['profile', 'brand', "avatar('book', 1080)"], ['facebook-cover', 'social', 'cover()'], ['first-post', 'social', 'intro()'],
  ...['horror', 'mystery', 'stories'].map((k) => [`highlight-${k}`, 'social', `highlight('${k}')`])]) {
  const d = await p.evaluate(`import('/brand/small-tales/${mod}.js').then((m) => m.${call}.toDataURL('image/png'))`);
  fs.writeFileSync(path.join(out, `${f}.png`), Buffer.from(d.split(',')[1], 'base64'));
}
await b.close(); srv.close();
