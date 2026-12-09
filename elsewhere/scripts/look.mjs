// Lighting check: HUD-free screenshots of fixed views at four times of day, plus frame times per view.
// SHOTS=/tmp/after node scripts/look.mjs   (software GL: compare frame times between runs, not with real GPUs)
import {chromium} from 'playwright-core';
const out = process.env.SHOTS ?? '/tmp/look';
const b = await chromium.launch({executablePath: process.env.ELSEWHERE_CHROMIUM ?? '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const p = await b.newPage({viewport: {width: 1280, height: 720}});
const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
await p.goto(new URL('../dist/elsewhere.html', import.meta.url).href);
await p.waitForTimeout(600); await p.click('.card'); await p.waitForTimeout(1500);
await p.addStyleTag({content: 'body{visibility:hidden} #scene{visibility:visible}'});

const views = {
  'noon-platform': {pos: [40, 1, -4], yaw: Math.PI / 2, hour: 12},
  'morning-hills': {pos: [124, 1, 30], yaw: -Math.PI / 2, hour: 9},
  'golden-hour':   {pos: [0, 1, 26], yaw: Math.PI / 2, hour: 19.6},
  'night-lamps':   {pos: [0, 1, 26], yaw: 0, hour: 23},
};
// first dry day for every view, so weather doesn't differ between runs
const day = await p.evaluate((hours) => { const E = __elsewhere; for (let d = 1; ; d++) if (hours.every((h) => !E.S.raining(E.s.seed, d * 1440 + h * 60))) return d; }, Object.values(views).map((v) => v.hour));
for (const [name, v] of Object.entries(views)) {
  await p.evaluate(([v, day]) => { const E = __elsewhere; Object.assign(E.s, {pos: v.pos, yaw: v.yaw, minute: day * 1440 + v.hour * 60, pace: 0}); }, [v, day]);
  const times = [];
  for (const q of [1, 0]) {
    await p.evaluate((q) => { __elsewhere.governor.frame = () => q; }, q); // pin quality so runs compare
    await p.waitForTimeout(2500);
    const ms = await p.evaluate(() => new Promise((done) => {
      const t = []; let last = performance.now();
      const f = (now) => { t.push(now - last); last = now; t.length < 40 ? requestAnimationFrame(f) : done(t.sort((a, b) => a - b)); };
      requestAnimationFrame(f);
    }));
    if (q === 1) await p.screenshot({path: `${out}/${name}.png`});
    times.push(`q${q}: median ${ms[20].toFixed(0)} ms, p95 ${ms[38].toFixed(0)} ms`);
  }
  console.log(name.padEnd(14), times.join(' | '));
}
console.log('errors', errs);
await b.close();
