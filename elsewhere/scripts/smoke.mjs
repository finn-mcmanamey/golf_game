// Headless browser smoke run: start, ride the Midnight Service across a Convergence, visit the trader.
import {chromium} from 'playwright-core';
const out = process.env.SHOTS ?? '/tmp/shots';
const b = await chromium.launch({executablePath: process.env.ELSEWHERE_CHROMIUM ?? '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const p = await b.newPage({viewport: {width: 1280, height: 720}});
const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
// PH145: the game must make zero external requests
p.on('request', (q) => { if (!/^(file|data|blob):/.test(q.url())) errs.push(`external request: ${q.url()}`); });
const shot = (n) => p.screenshot({path: `${out}/${n}.png`});
const ev = (f, a) => p.evaluate(f, a);
await p.goto(new URL('../dist/elsewhere.html', import.meta.url).href);
await p.waitForTimeout(600); await shot('0-start');
await p.click('.card'); await p.waitForTimeout(1500); await shot('1-carriage');
// station hall, looking at the board
await ev(() => { const E = __elsewhere; E.s.pos = [0, 1, 6]; E.s.yaw = Math.PI; }); await p.waitForTimeout(1500); await shot('2-board');
// board the railcar at Greyhaven at 23:30, wait for departure, cross midnight
await ev(() => { const E = __elsewhere; E.s.minute = 1380; E.s.pos = [62, 1, -6]; E.board(); E.wait(); });
await p.waitForTimeout(1200); await shot('3-riding');
await ev(() => { const E = __elsewhere; E.run(60); });
await p.waitForTimeout(1500); await shot('4-arrived');
console.log(await ev(() => { const s = __elsewhere.s; return JSON.stringify({pos: s.pos.map(Math.round), rides: s.rides, crossed: s.crossed, zones: s.zones, trader: __elsewhere.S.trader(s), stranded: s.stranded}); }));
await ev(() => { const E = __elsewhere, t = E.S.trader(E.s); E.s.pos = [t.x, 0, t.z + 6]; E.s.yaw = 0; E.s.minute = 1440 + 9 * 60; });
await p.waitForTimeout(2000); await shot('5-trader');
await ev(() => { const E = __elsewhere; E.s.minute = 1440 + 22.5 * 60; E.s.pos = [0, 0, 26]; E.s.yaw = 0; });
await p.waitForTimeout(2000); await shot('6-aurora');
await p.keyboard.press('KeyJ'); await p.waitForTimeout(300); await shot('7-journal');
// PH064: walk across the East Fields seam: no teleport, no jump in height
await p.keyboard.press('Escape');
await ev(() => { const E = __elsewhere; E.s.minute = 1440 + 10 * 60; E.s.pos = [124, E.s.pos[1], 30]; E.s.yaw = -Math.PI / 2; });
await p.waitForTimeout(500);
const ys = []; await p.keyboard.down('KeyW');
for (let i = 0; i < 80; i++) { await p.waitForTimeout(100); ys.push(await ev(() => __elsewhere.s.pos.slice())); }
await p.keyboard.up('KeyW');
const jump = Math.max(...ys.slice(1).map((q, i) => Math.hypot(q[0] - ys[i][0], q[1] - ys[i][1], q[2] - ys[i][2])));
console.log('seam walk', ys[0].map(Math.round), '->', ys.at(-1).map(Math.round), 'largest step', jump.toFixed(2));
if (!(ys.at(-1)[0] > 132) || jump > 3) errs.push('seam walk failed');
console.log('errors', errs);
await b.close();
