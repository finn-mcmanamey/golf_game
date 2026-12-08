// Performance probe: per view, frame times, CPU split, draw calls, triangles, lights and shader count;
// then a walk with the live quality governor, reporting hitches. Software GL: compare runs, not hardware.
// OUT=/tmp/perf-before.json node scripts/perf.mjs
import {chromium} from 'playwright-core';
import {writeFileSync} from 'node:fs';
const b = await chromium.launch({executablePath: process.env.ELSEWHERE_CHROMIUM ?? '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const p = await b.newPage({viewport: {width: Number(process.env.W ?? 960), height: Number(process.env.H ?? 540)}});
const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
await p.goto(new URL('../dist/elsewhere.html', import.meta.url).href);
await p.waitForTimeout(600); await p.click('.card'); await p.waitForTimeout(2000);
await p.evaluate(() => { const r = __elsewhere.renderer; r.info.autoReset = false; });

const views = {
  'start-platform': {pos: [40, 1, -4], yaw: Math.PI / 2, hour: 12},
  'town-noon':      {pos: [0, 1, 26], yaw: Math.PI / 2, hour: 12},
  'hills-morning':  {pos: [124, 1, 30], yaw: -Math.PI / 2, hour: 9},
  'town-night':     {pos: [0, 1, 26], yaw: 0, hour: 23},
  'woods':          {pos: [200, 1, 120], yaw: 0, hour: 14},
  'emberline':      {pos: [650, 1, 0], yaw: Math.PI / 2, hour: 14},
  'far-overgrowth': {pos: [-1100, 1, 1160], yaw: Math.PI, hour: 12},
  'far-unwritten':  {pos: [100, 1, 1160], yaw: Math.PI, hour: 12},
};
const measure = (n) => p.evaluate((n) => new Promise((done) => {
  const E = __elsewhere, r = E.renderer, P = E.prof, t = [], calls = [], tris = [];
  Object.assign(P, {sim: 0, scene: 0, render: 0, n: 0});
  let last = performance.now();
  const f = (now) => {
    t.push(now - last); last = now; calls.push(r.info.render.calls); tris.push(r.info.render.triangles); r.info.reset();
    if (t.length < n) return requestAnimationFrame(f);
    const sorted = [...t].sort((a, b) => a - b), med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
    let lights = 0, meshes = 0, vis = 0, shadow = 0;
    E.world.scene.traverse((o) => { if (o.isLight) lights++; if (o.isMesh) { meshes++; if (o.visible) vis++; if (o.castShadow) shadow++; } });
    done({median: +sorted[n >> 1].toFixed(1), p95: +sorted[Math.floor(n * 0.95)].toFixed(1), max: +sorted[n - 1].toFixed(1),
      cpu: {sim: +(P.sim / P.n).toFixed(2), scene: +(P.scene / P.n).toFixed(2), render: +(P.render / P.n).toFixed(2)},
      calls: med(calls), tris: med(tris), programs: r.info.programs.length, geometries: r.info.memory.geometries, textures: r.info.memory.textures, lights, meshes, shadowCasters: shadow});
  };
  r.info.reset(); requestAnimationFrame(f);
}), n);

const day = await p.evaluate((hours) => { const E = __elsewhere; for (let d = 1; ; d++) if (hours.every((h) => !E.S.raining(E.s.seed, d * 1440 + h * 60))) return d; }, Object.values(views).map((v) => v.hour));
const result = {views: {}, walk: null, errors: errs};
for (const [name, v] of Object.entries(process.env.WALK_ONLY ? {} : views)) {
  await p.evaluate(([v, day]) => { const E = __elsewhere; Object.assign(E.s, {pos: v.pos, yaw: v.yaw, minute: day * 1440 + v.hour * 60, pace: 0}); E.governor.frame = () => 1; }, [v, day]);
  await p.waitForTimeout(2500);
  result.views[name] = await measure(Number(process.env.N ?? 40));
  console.log(name.padEnd(15), JSON.stringify(result.views[name]));
}
// Walk: live governor, moving camera, time running. Hitches = frames over 3× the median.
await p.evaluate(([day]) => { const E = __elsewhere; delete E.governor.frame; Object.assign(E.s, {pos: [40, 1, -4], yaw: Math.PI / 2, minute: day * 1440 + 17 * 60, pace: 20}); }, [day]);
await p.waitForTimeout(1500);
result.walk = await p.evaluate(() => new Promise((done) => {
  const E = __elsewhere, t = [], events = []; let last = performance.now(), prog = E.renderer.info.programs.length, q = E.governor.q, i = 0;
  const f = (now) => {
    const s = E.s; s.pos[0] -= 0.35; s.pos[2] += 0.2; s.yaw += 0.01; // walk west through town
    const dt = now - last; last = now; t.push(dt);
    const pr = E.renderer.info.programs.length; if (pr !== prog) { events.push(`f${i}: +${pr - prog} shaders ${E.renderer.info.programs.slice(prog).map((x) => x.name).join('/')} (${dt.toFixed(0)} ms)`); prog = pr; }
    if (E.governor.q !== q) { events.push(`f${i}: q ${q}→${E.governor.q} (${dt.toFixed(0)} ms)`); q = E.governor.q; }
    if (++i < 300) requestAnimationFrame(f);
    else { const s2 = [...t].sort((a, b) => a - b), med = s2[150]; done({median: +med.toFixed(1), p95: +s2[285].toFixed(1), max: +s2[299].toFixed(1), hitches: t.filter((x) => x > med * 3).length, spikes: t.map((x, k) => x > med * 3 ? `f${k}:${x.toFixed(0)}` : '').filter(Boolean).join(' '), events}); }
  };
  requestAnimationFrame(f);
}));
console.log('walk', JSON.stringify(result.walk));
console.log('errors', errs.slice(0, 5));
if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(result, null, 1));
await b.close();
