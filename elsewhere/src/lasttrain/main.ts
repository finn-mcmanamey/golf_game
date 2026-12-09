// Last Train greybox: drawing, input, sound and screens around the rules in rules.ts.
import * as THREE from 'three';
import * as R from './rules';

const $ = (id: string) => document.getElementById(id)!;
const SAVE = 'elsewhere.lasttrain.v1';
type Save = {greyhaven: string[]; best: number; runs: number};
const loadSave = (): Save => { try { return {greyhaven: [], best: 0, runs: 0, ...JSON.parse(localStorage.getItem(SAVE) || '{}')}; } catch { return {greyhaven: [], best: 0, runs: 0}; } };
const save = loadSave();
const WORLD: Record<R.WorldRule, {name: string; ground: number; sky: number; rule: string}> = {
  fog: {name: 'Fog Steppe', ground: 0x6f7a6a, sky: 0xaab4ad, rule: 'Thick fog: you can only see about 30 m'},
  gale: {name: 'Gale Flats', ground: 0xa89a6c, sky: 0x9fb8c9, rule: 'A steady gale pushes you one way'},
  dark: {name: 'Lampless', ground: 0x2a2f3a, sky: 0x05070c, rule: 'Night: only the crates and people glow'},
};
const COLOR: Record<R.Kind, number> = {coal: 0x2b2b2b, cargo: 0xd9822b, person: 0x5aa0e6};

// --- renderer and fixed scene -------------------------------------------------------
const canvas = $('scene') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(75, 1, 0.1, 600);
const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
addEventListener('resize', resize); resize();
const hemi = new THREE.HemisphereLight(0xffffff, 0x444433, 1.6), sun = new THREE.DirectionalLight(0xffffff, 1.2);
sun.position.set(40, 80, 20); scene.add(hemi, sun);
const mat = (color: number, emissive = 0) => new THREE.MeshStandardMaterial({color, emissive, roughness: 0.9});

const ground = new THREE.Mesh(new THREE.CircleGeometry(1, 96), mat(0x777777));
ground.rotation.x = -Math.PI / 2; scene.add(ground);
const edge = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 14, 96, 1, true),
  new THREE.MeshBasicMaterial({color: 0xff5ad2, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false}));
edge.position.y = 7; scene.add(edge);
const platform = new THREE.Mesh(new THREE.BoxGeometry(60, 0.4, 7), mat(0x8c8c88)); platform.position.set(0, 0.2, -1); scene.add(platform);
const train = new THREE.Group();
([[-21, 0x3a3f4a, 9], [-7, 0x5b2f2a, 13], [7, 0x5b2f2a, 13], [21, 0x5b2f2a, 13]] as const).forEach(([x, c, w]) => {
  const car = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, 4, 3.4), mat(c)); car.position.set(x, 2.4, -4.4); train.add(car);
});
const door = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.8, 0.2), mat(0xffd36b, 0xffb020)); door.position.set(0, 1.8, -2.6); train.add(door);
scene.add(train);
const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 60, 6), new THREE.MeshBasicMaterial({color: 0xffd36b, transparent: true, opacity: 0.5}));
beacon.position.set(0, 30, -2); scene.add(beacon);

// --- per-stop objects ---------------------------------------------------------------
let props = new THREE.Group(), meshes = new Map<number, THREE.Object3D>();
const poleGeo = new THREE.CylinderGeometry(0.06, 0.06, 5, 5);
function thingMesh(t: R.Thing, glow: boolean) {
  const g = thingBody(t, glow), pole = new THREE.Mesh(poleGeo, new THREE.MeshBasicMaterial({color: COLOR[t.kind] || 0x999999}));
  pole.position.y = 3.5; if (t.kind === 'coal') (pole.material as THREE.MeshBasicMaterial).color.setHex(0xdddddd);
  g.add(pole); return g;
}
function thingBody(t: R.Thing, glow: boolean) {
  const e = glow ? COLOR[t.kind] : 0;
  if (t.kind !== 'person') { const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.9), mat(COLOR[t.kind], e)); m.position.y = 0.4; const g = new THREE.Group(); g.add(m); return g; }
  const g = new THREE.Group(), b = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 1.3, 10), mat(COLOR.person, e)), h = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), mat(0xf0d2b0, e));
  b.position.y = 0.65; h.position.y = 1.55; g.add(b, h); return g;
}
function buildStop(run: R.Run) {
  scene.remove(props); props = new THREE.Group(); meshes = new Map();
  const w = WORLD[run.stop.world], rand = R.rng(run.seed + run.index * 101);
  const glow = run.stop.world === 'dark' || run.perks.includes('lookout');
  (ground.material as THREE.MeshStandardMaterial).color.setHex(w.ground);
  scene.background = new THREE.Color(w.sky);
  const sight = (run.stop.world === 'fog' ? 32 : run.stop.world === 'dark' ? 45 : 400) * (run.upgrades.includes('lamp') ? 1.4 : 1);
  scene.fog = new THREE.Fog(w.sky, Math.min(8, sight / 3), sight);
  hemi.intensity = run.stop.world === 'dark' ? 0.25 : 1.6; sun.intensity = run.stop.world === 'dark' ? 0.1 : 1.2;
  for (let i = 0; i < 70; i++) { // landmark rocks and pillars so distance and direction read without a map
    const a = rand() * Math.PI * 2, d = 18 + rand() * 120, h = 1 + rand() * (rand() < 0.15 ? 12 : 3);
    const m = new THREE.Mesh(new THREE.BoxGeometry(1 + rand() * 3, h, 1 + rand() * 3), mat(new THREE.Color(w.ground).multiplyScalar(0.7).getHex()));
    m.position.set(Math.cos(a) * d, h / 2, Math.sin(a) * d); m.rotation.y = rand() * 3; props.add(m);
  }
  for (const t of run.stop.things) { const m = thingMesh(t, glow); meshes.set(t.id, m); props.add(m); }
  scene.add(props);
}

// --- sound: tiny synth, unlocked by the Play click ------------------------------------
let ac: AudioContext | undefined, hum: GainNode | undefined;
function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.2, slide = 0) {
  if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
}
function startAudio() {
  if (ac) return; ac = new AudioContext(); hum = ac.createGain(); hum.gain.value = 0;
  const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 55; o.connect(hum).connect(ac.destination); o.start();
}
const SFX: Partial<Record<R.Event['type'], () => void>> = {
  pickup: () => tone(330, 0.12, 'square', 0.08), load: () => { tone(660, 0.15, 'triangle'); setTimeout(() => tone(990, 0.2, 'triangle'), 90); },
  follow: () => tone(520, 0.2, 'triangle', 0.12, 1.3), wait: () => tone(400, 0.3, 'triangle', 0.12, 0.7),
  lost: () => tone(200, 0.6, 'sawtooth', 0.1, 0.4), shove: () => tone(90, 0.4, 'square', 0.3, 0.5),
  whistle: () => { tone(880, 0.9, 'sine', 0.25); tone(1108, 0.9, 'sine', 0.18); }, unravel: () => tone(110, 1.5, 'sawtooth', 0.15, 0.5),
  depart: () => tone(70, 1.2, 'square', 0.2, 0.6), burn: () => tone(150, 0.5, 'sawtooth', 0.15),
};

// --- input -----------------------------------------------------------------------------
const keys = new Set<string>(); let yaw = 0, pitch = 0, playing = false;
// pointer lock can be refused inside an embedded frame, so dragging the mouse also looks around
const lock = () => { try { (canvas.requestPointerLock() as unknown as Promise<void> | undefined)?.catch?.(() => {}); } catch { /* refused */ } };
addEventListener('keydown', (e) => { keys.add(e.code); if (e.code === 'KeyE' && playing && !e.repeat) handle(R.interact(run)); if (e.code === 'Escape' && playing) pause(true); });
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('mousemove', (e) => { if (document.pointerLockElement !== canvas && !(e.buttons & 1)) return; yaw -= e.movementX * 0.0022; pitch = Math.max(-1.4, Math.min(1.4, pitch - e.movementY * 0.0022)); });
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && playing) pause(true); });
canvas.addEventListener('click', () => { if (playing) lock(); });

// --- screens and HUD -------------------------------------------------------------------
let run: R.Run, toastT = 0;
function toast(text: string) { $('toast').textContent = text; $('toast').classList.add('show'); toastT = 3.2; }
function handle(events: R.Event[]) { for (const e of events) { SFX[e.type]?.(); toast(e.text); } }
function show(id: string | null) { for (const s of ['start', 'between', 'end', 'paused']) $(s).hidden = s !== id; }
function pause(on: boolean) { playing = !on; show(on ? 'paused' : null); if (!on) lock(); }
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function beginStop() {
  buildStop(run); yaw = Math.PI; pitch = 0; show(null); playing = true; lock();
  const w = WORLD[run.stop.world]; toast(`Stop ${run.index + 1} of ${R.TUNE.STOPS}: ${w.name}. ${w.rule}.`);
}
function newRun() {
  const seed = Number(new URLSearchParams(location.search).get('seed')) || (Date.now() % 1e9);
  run = R.newRun(seed, save.greyhaven); startAudio(); beginStop();
}
function tally() {
  const by = (k: R.Kind, st: R.ThingState) => run.stop.things.filter((t) => t.kind === k && t.state === st).length;
  return `<p>Loaded: ${by('coal', 'loaded')} coal, ${by('cargo', 'loaded')} cargo, ${by('person', 'loaded')} people. Lost to the edge: ${run.stop.things.filter((t) => t.state === 'lost').length}.</p>`;
}
function between() {
  playing = false; document.exitPointerLock(); show('between');
  const next = WORLD[run.worlds[(run.index + 1) % run.worlds.length]!];
  $('between-body').innerHTML = `${tally()}<p>Coal ${run.coal} (the next jump burns ${R.jumpCost(run)}) · Fares ${run.fares}</p>
    <p>Next world: <b>${next.name}</b>. ${next.rule}.</p><div class="shop">${(Object.keys(R.UPGRADES) as R.Upgrade[]).map((u) =>
    `<button data-u="${u}" ${run.fares < R.UPGRADES[u].cost ? 'disabled' : ''}>${R.UPGRADES[u].text} <b>${R.UPGRADES[u].cost}</b></button>`).join('')}</div>`;
  $('between-body').querySelectorAll<HTMLButtonElement>('button[data-u]').forEach((b) => b.onclick = () => { R.buy(run, b.dataset.u as R.Upgrade); tone(700, 0.1, 'triangle'); between(); });
}
function end() {
  playing = false; document.exitPointerLock(); show('end');
  save.greyhaven = [...new Set([...save.greyhaven, ...run.rescued])]; save.runs++;
  const score = run.fares + 25 * run.rescued.length + (run.outcome === 'arrived' ? 50 : 0), best = score > save.best;
  save.best = Math.max(save.best, score); localStorage.setItem(SAVE, JSON.stringify(save));
  const head = {arrived: 'You reached Greyhaven', stranded: 'Stranded', stalled: 'Stalled between worlds'}[run.outcome!];
  $('end-body').innerHTML = `<h2>${head}</h2>${tally()}<p>Score ${score}${best ? ' · new best!' : ` · best ${save.best}`}</p>
    <p>${run.rescued.length ? `Rescued: ${run.rescued.join(', ')}. They're safe in Greyhaven now, whatever happened to you.` : 'Nobody rescued this run.'}</p>
    <p class="dim">Greyhaven has ${save.greyhaven.length} of 80 passengers.</p>`;
}

function hud() {
  const left = R.timeLeft(run), h = R.held(run), d = Math.hypot(run.px, run.pz), rad = R.radius(run);
  $('timer').textContent = fmt(left); $('timer').className = left <= R.TUNE.WHISTLE_1 ? 'urgent' : left <= R.TUNE.UNRAVEL_AT ? 'warn' : '';
  $('stats').innerHTML = `Coal <b>${run.coal}</b>/${R.jumpCost(run)} · Fares <b>${run.fares}</b> · Rescued <b>${run.rescued.length}</b>`;
  const following = run.stop.things.filter((t) => t.state === 'following').length;
  $('carry').textContent = [h ? `Carrying ${h.kind}${h.kind === 'cargo' ? ` (${h.value})` : ''}` : '', following ? `${following} following` : ''].filter(Boolean).join(' · ');
  const [wx, wz] = run.stop.wind, arrows = '↑↗→↘↓↙←↖';
  const rel = Math.atan2(wx, -wz) + yaw, wind = wx || wz ? ` · wind ${arrows[((Math.round(rel / (Math.PI / 4)) % 8) + 8) % 8]}` : '';
  $('train').textContent = (d < R.TUNE.DOOR_R ? 'At the door' : `Train ${Math.round(d)} m · edge ${Math.max(0, Math.round(rad - d))} m away`) + wind;
  const near = run.stop.things.find((t) => (t.state === 'world' || t.state === 'waiting') && Math.hypot(t.x - run.px, t.z - run.pz) < R.TUNE.REACH);
  $('hint').textContent = h && d < R.TUNE.DOOR_R ? 'E  load it' : h ? 'E  drop' : near ? `E  ${near.kind === 'person' ? `ask ${near.name} to follow` : 'pick up'}` : '';
}

// --- loop: fixed 60 Hz rules step, drawing every frame ---------------------------------
let last = performance.now(), acc = 0;
const fwd = new THREE.Vector3();
function frame(now: number) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (playing && run && !run.stop.done) {
    acc += dt;
    while (acc >= 1 / 60) { acc -= 1 / 60; step(1 / 60); if (run.stop.done) break; }
    hud();
  }
  if (run) draw();
  if ((toastT -= dt) <= 0) $('toast').classList.remove('show');
  renderer.render(scene, camera);
}
function step(dt: number) {
  const f = (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0), s = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0);
  const speed = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? R.TUNE.SPRINT : R.TUNE.WALK) * (R.held(run) ? R.carryMult(run) : 1);
  const len = Math.hypot(f, s) || 1, sin = Math.sin(yaw), cos = Math.cos(yaw);
  run.px += ((-sin * f + cos * s) / len * speed + run.stop.wind[0]) * dt;
  run.pz += ((-cos * f - sin * s) / len * speed + run.stop.wind[1]) * dt;
  if (run.pz < -1.5 && Math.abs(run.px) < 31) run.pz = -1.5; // the train is solid
  handle(R.tick(run, dt));
  if (run.stop.done) setTimeout(() => (run.outcome ? end() : between()), 1200);
}
function draw() {
  const rad = R.radius(run), d = Math.hypot(run.px, run.pz);
  ground.scale.setScalar(rad); edge.scale.set(rad, 1, rad);
  (edge.material as THREE.MeshBasicMaterial).opacity = R.timeLeft(run) <= R.TUNE.UNRAVEL_AT ? 0.55 : 0.15;
  if (hum) hum.gain.value = Math.max(0, 1 - (rad - d) / 25) * 0.08;
  camera.position.set(run.px, 1.7 + Math.sin(performance.now() / 160) * 0.03 * (keys.size ? 1 : 0), run.pz);
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
  for (const t of run.stop.things) {
    const m = meshes.get(t.id)!; m.visible = t.state !== 'loaded' && t.state !== 'lost';
    if (t.state === 'held') { camera.getWorldDirection(fwd); m.position.set(run.px + fwd.x * 1.1, 0.4, run.pz + fwd.z * 1.1); }
    else m.position.set(t.x, 0, t.z);
  }
}

$('play').onclick = newRun; $('again').onclick = newRun; $('resume').onclick = () => pause(false);
$('continue').onclick = () => { R.nextStop(run); beginStop(); };
$('greyhaven').textContent = save.greyhaven.length ? `Greyhaven: ${save.greyhaven.length} of 80 passengers rescued · best score ${save.best}` : '';
requestAnimationFrame(frame);
(window as unknown as {__lt: unknown}).__lt = {get run() { return run; }, R, step};
