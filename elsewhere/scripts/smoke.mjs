import {chromium} from 'playwright-core';
const b = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const p = await b.newPage({viewport: {width: 1280, height: 720}});
const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
await p.goto('file:///home/user/elsewhere/dist/elsewhere.html');
await p.waitForTimeout(800); await p.screenshot({path: '/tmp/shots/0-start.png'});
await p.click('.card'); await p.waitForTimeout(1500); await p.screenshot({path: '/tmp/shots/1-carriage.png'});
// walk out of the door
await p.keyboard.down('KeyW'); await p.waitForTimeout(2500); await p.keyboard.up('KeyW'); await p.waitForTimeout(300);
console.log('after walk', await p.evaluate(() => __elsewhere.s.pos.map((v) => v.toFixed(2))));
await p.screenshot({path: '/tmp/shots/2-platform.png'});
const tele = (x, z, yaw, minute) => p.evaluate(([x, z, yaw, minute]) => { const s = __elsewhere.s; s.pos = [x, 30, z]; s.yaw = yaw; if (minute) s.minute = minute; }, [x, z, yaw, minute]);
await tele(0, 45, 0, 1440 * 0 + 12 * 60); await p.waitForTimeout(1500); await p.screenshot({path: '/tmp/shots/3-town.png'});
await tele(160, 0, 0, 1430); await p.evaluate(() => { const E = __elsewhere; E.handle(E.S.tick(E.s, 15, E.ctxNow())); }); await p.waitForTimeout(500);
console.log('after midnight', await p.evaluate(() => JSON.stringify({z: __elsewhere.s.zones, st: __elsewhere.s.stranded, h: __elsewhere.s.history})));
for (const w of ['overgrowth', 'still', 'drowned', 'unwritten', 'beneath']) {
  await p.evaluate((w) => { const E = __elsewhere; E.s.zones.east = w; E.world.setZones(E.s.zones, 9); E.s.pos = [150, 0, 8]; E.s.yaw = -Math.PI / 2; E.s.minute = 1440 + 11 * 60; }, w);
  await p.waitForTimeout(2500); await p.screenshot({path: `/tmp/shots/4-${w}.png`});
}
await p.evaluate(() => { const E = __elsewhere; E.s.pos = [-20, 0, 37]; E.s.yaw = 0; E.s.minute = 1440 + 22 * 60; });
await p.waitForTimeout(2000); await p.screenshot({path: '/tmp/shots/6-night-street.png'});
await p.keyboard.press('KeyJ'); await p.waitForTimeout(300); await p.screenshot({path: '/tmp/shots/5-journal.png'});
console.log('errors', errs);
await b.close();
