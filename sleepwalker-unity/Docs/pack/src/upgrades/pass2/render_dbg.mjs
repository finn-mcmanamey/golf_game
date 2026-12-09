// Usage: node /home/user/render/render.mjs <scene.html> <out.png> [w=1600] [h=900]
// Serves /home/user over HTTP so scenes can import three via the import map below.
// A scene sets window.__done = true when its frame is drawn.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const [scene, out, w = 1600, h = 900] = process.argv.slice(2);
const root = '/home/user', types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(res => srv.listen(0, res));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: +w, height: +h } });
pg.on('console', m => m.type() === 'error' && console.error('[page]', m.text())); pg.on("pageerror", e => console.error("[page]", e.stack));
await pg.goto(`http://localhost:${srv.address().port}${path.resolve(scene).replace(root, '')}`);
await pg.waitForFunction('window.__done === true', null, { timeout: 180000 });
await pg.screenshot({ path: out }); await b.close(); srv.close(); console.log('wrote', out);
