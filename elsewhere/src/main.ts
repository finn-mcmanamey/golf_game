// ELSEWHERE first playable: glue between simulation, world, people, input and UI.
import * as THREE from 'three';
import * as S from './sim';
import {State, ItemId, ZoneId} from './sim';
import {World, height, zoneAt, Tag, WATER_Y} from './world';
import {People, passenger} from './npc';

const $ = (id: string) => document.getElementById(id)!;
const SAVE = 'elsewhere.save.v1';

// --- renderer ---------------------------------------------------------------
const canvas = $('scene') as HTMLCanvasElement;
const gl = canvas.getContext('webgl2');
if (!gl) { $('start').innerHTML = '<h1>ELSEWHERE</h1><p>This browser has no WebGL2. Try a recent desktop Chrome, Firefox or Safari.</p>'; throw new Error('no webgl2'); }
const renderer = new THREE.WebGLRenderer({canvas, context: gl, antialias: true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const camera = new THREE.PerspectiveCamera(72, 1, 0.08, 900);
const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
addEventListener('resize', resize); resize();

// --- game state ----------------------------------------------------------------
let s: State, world: World, people: People, checkpoint = '';
let timeScale = 1, paused = true, sleeping = false, third = false, shiftFx = 0, flash = 0, lastHour = -1;
const vel = new THREE.Vector3(), keys = new Set<string>();
let pitch = 0, onGround = false;
const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.7, 12), new THREE.MeshStandardMaterial({color: 0x7a5a3a}));
const crate = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.6), new THREE.MeshStandardMaterial({color: 0x8a6a3e}));
crate.position.set(0.25, -0.45, -0.7); camera.add(crate);

const perk = (re: RegExp) => re.test(passenger(s.pid).occupation);
const crateWage = () => (perk(/rail|engineer|porter|driver|mechanic|conductor|guard/) ? 240 : 180);

// --- log & UI -------------------------------------------------------------------
function log(msg: string) {
  if (!msg) return;
  const el = document.createElement('div'); el.textContent = msg; $('log').prepend(el);
  setTimeout(() => el.remove(), 9000);
  while ($('log').children.length > 5) $('log').lastChild!.remove();
}
function openPanel(html: string) { $('panel').innerHTML = `<button class="x" data-a="close">✕</button>${html}`; $('panel').hidden = false; paused = true; document.exitPointerLock?.(); }
function closePanel() { $('panel').hidden = true; paused = false; }
const bar = (label: string, v: number) => `<div class="need${v < 20 ? ' low' : ''}"><span>${label}</span><i style="width:${v}%"></i></div>`;

function hud() {
  const here = zoneAt(s.pos[0], s.pos[2]);
  const w = here && here.t > 0.3 ? s.zones[here.zone] : 'familiar';
  const place = here ? `${S.ZONES[here.zone].name} · ${S.WORLDS[w].name}` : `Greyhaven Valley · The Familiar`;
  const toMid = 1440 - (s.minute % 1440), ctx = ctxNow();
  $('clock').textContent = `${S.clock(s.minute)}${timeScale > 1 ? `  ⏩${timeScale}×` : ''}`;
  $('place').textContent = `${place} · ${S.envTemp(s, ctx)}°C${S.raining(s.seed, s.minute) ? ' · rain' : ''}`;
  $('money').textContent = S.money(s.accounts.player);
  $('needs').innerHTML = bar('Food', s.needs.food) + bar('Water', s.needs.water) + bar('Warmth', s.needs.warmth) + bar('Rest', s.needs.rest);
  $('cond').textContent = S.conditions(s).join(' · ');
  $('conv').textContent = `Convergence in ${Math.floor(toMid / 60)}h ${String(Math.floor(toMid % 60)).padStart(2, '0')}m`;
  $('conv').classList.toggle('soon', toMid < 120);
  const stranded = Object.keys(s.stranded).length;
  $('goal').textContent = `Passengers found ${s.rescued.length} · lost ${s.lost.length}${stranded ? ` · ${stranded} stranded nearby` : ''}`;
}

// --- persistence --------------------------------------------------------------------
const snapshot = () => JSON.stringify(s);
function save(manual = false) {
  checkpoint = snapshot();
  try { localStorage.setItem(SAVE, checkpoint); } catch { /* sandboxed: in-memory checkpoint only */ }
  if (manual) log('Game saved.');
}
function load(json: string) {
  const d = JSON.parse(json) as State;
  if (d.v !== 1 || typeof d.minute !== 'number') throw new Error('Not an ELSEWHERE save');
  start(d);
}
const storedSave = () => { try { return localStorage.getItem(SAVE); } catch { return null; } };
function exportSave() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([snapshot()], {type: 'application/json'}));
  a.download = `elsewhere-day${S.day(s) + 1}.json`; a.click();
}
function importSave() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.json';
  i.onchange = async () => { try { load(await i.files![0]!.text()); closePanel(); } catch (e) { log(String(e)); } };
  i.click();
}

// --- audio ------------------------------------------------------------------------
let audio: {ctx: AudioContext; wind: GainNode; rain: GainNode; drone: GainNode} | null = null;
function initAudio() {
  if (audio) return;
  const ctx = new AudioContext(), len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const chain = (type: BiquadFilterType, f: number) => {
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const flt = ctx.createBiquadFilter(); flt.type = type; flt.frequency.value = f;
    const g = ctx.createGain(); g.gain.value = 0; src.connect(flt).connect(g).connect(ctx.destination); src.start(); return g;
  };
  const drone = ctx.createGain(); drone.gain.value = 0; drone.connect(ctx.destination);
  for (const f of [41, 61.7, 82.4]) { const o = ctx.createOscillator(); o.frequency.value = f; o.type = 'sawtooth'; const lp = ctx.createBiquadFilter(); lp.frequency.value = 180; o.connect(lp).connect(drone); o.start(); }
  audio = {ctx, wind: chain('lowpass', 420), rain: chain('highpass', 2500), drone};
}
function blip(f = 660) {
  if (!audio) return;
  const o = audio.ctx.createOscillator(), g = audio.ctx.createGain(), t = audio.ctx.currentTime;
  o.frequency.value = f; g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  o.connect(g).connect(audio.ctx.destination); o.start(); o.stop(t + 0.3);
}

// --- player physics ---------------------------------------------------------------------
const R = 0.35, STEP = 0.55, EYE = 1.62;
function groundAt(x: number, z: number, feet: number) {
  let g = height(x, z);
  for (const b of world.colliders()) if (x > b.minX - 0.1 && x < b.maxX + 0.1 && z > b.minZ - 0.1 && z < b.maxZ + 0.1 && b.maxY <= feet + STEP) g = Math.max(g, b.maxY);
  return g;
}
function collide(p: THREE.Vector3) {
  for (const b of world.colliders()) {
    if (b.maxY <= p.y + STEP || b.minY >= p.y + 1.75) continue;
    const cx = Math.max(b.minX, Math.min(p.x, b.maxX)), cz = Math.max(b.minZ, Math.min(p.z, b.maxZ));
    const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 >= R * R) continue;
    if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (R - d) / d; p.x += dx * k; p.z += dz * k; }
    else {
      const pen = [p.x - b.minX + R, b.maxX - p.x + R, p.z - b.minZ + R, b.maxZ - p.z + R], m = Math.min(...pen);
      [() => (p.x -= m), () => (p.x += m), () => (p.z -= m), () => (p.z += m)][pen.indexOf(m)]!();
    }
  }
}
function waterLevel(x: number, z: number) {
  const zn = zoneAt(x, z), zw = zn && world.zoneWater[zn.zone];
  return Math.max(WATER_Y, zw ?? -Infinity);
}
function ctxNow(): S.Ctx {
  const [x, , z] = s.pos, zn = zoneAt(x, z);
  return {
    zone: zn?.zone ?? null, world: zn && zn.t > 0.3 ? s.zones[zn.zone] : 'familiar', indoors: world.isIndoors(x, z),
    wading: s.pos[1] < waterLevel(x, z) - 0.25, sprinting: keys.has('ShiftLeft') && vel.lengthSq() > 4 && !sleeping, sleeping,
  };
}
function movePlayer(dt: number) {
  const p = new THREE.Vector3(...s.pos), c = ctxNow();
  const f = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
  const r = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0);
  if (keys.has('ArrowLeft')) s.yaw += dt * 2; if (keys.has('ArrowRight')) s.yaw -= dt * 2;
  const tired = s.needs.rest < 10 ? 0.6 : 1;
  const speed = (keys.has('ShiftLeft') ? 6.2 : 3.4) * tired * (c.wading ? 0.5 : 1) * (s.carrying ? 0.75 : 1);
  const want = new THREE.Vector3(r, 0, -f).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), s.yaw).multiplyScalar(speed);
  const k = 1 - Math.exp(-dt * (onGround ? 12 : 2));
  vel.x += (want.x - vel.x) * k; vel.z += (want.z - vel.z) * k;
  if (keys.has('Space') && onGround) { vel.y = 4.8; onGround = false; }
  vel.y -= 18 * dt;
  p.x += vel.x * dt; p.z += vel.z * dt; collide(p);
  p.x = Math.max(-226, Math.min(226, p.x)); p.z = Math.max(-226, Math.min(226, p.z));
  p.y += vel.y * dt;
  const g = groundAt(p.x, p.z, p.y);
  if (p.y <= g) { p.y = g; vel.y = 0; onGround = true; } else onGround = p.y - g < 0.05;
  s.pos = [p.x, p.y, p.z];
}

// --- interaction --------------------------------------------------------------------------
const ray = new THREE.Raycaster();
function lookTarget(): {tag: Tag; id: string} | null {
  ray.setFromCamera(new THREE.Vector2(0, 0), camera);
  ray.far = third ? 7 : 3.4;
  const hit = ray.intersectObjects(world.targets, false).find((h) => h.object.visible);
  if (!hit) return null;
  const tag = hit.object.userData.tag as Tag;
  return {tag, id: tag.kind === 'tree' ? `tree${hit.instanceId}` : tag.id};
}
function label(t: {tag: Tag; id: string}) {
  const k = t.tag.kind;
  if (k === 'npc') return s.stranded[t.id] ? `Guide ${passenger(t.id).name} home` : `Talk to ${passenger(t.id).name}`;
  if ((k === 'tree' || k === 'node') && !S.ready(s, t.id)) return '';
  if (k === 'crate' && s.carrying) return '';
  if (k === 'shed' && !s.carrying) return '';
  return t.tag.label;
}
function interact() {
  const t = lookTarget();
  if (!t || !label(t)) return;
  const k = t.tag.kind;
  blip();
  if (k === 'tree') { const n = perk(/farm|garden|cook|baker|chef|orchard/) ? 3 : 2; S.give(s, 'apple', n); S.cool(s, t.id, 360); log(`You pick ${n} apples.`); }
  else if (k === 'node') {
    const zone = t.id.startsWith('zone:') ? (t.id.split(':')[1] as ZoneId) : null, n = zone && s.crossed === zone ? 2 : 1;
    S.give(s, t.tag.res as ItemId, n); S.cool(s, t.id, zone ? 1e9 : 240); s.needs.rest = Math.max(0, s.needs.rest - 2);
    log(`+${n} ${S.item(t.tag.res as ItemId).name}${n > 1 ? ' (you crossed with this land: double yield)' : ''}`);
  }
  else if (k === 'river') {
    s.needs.water = Math.min(100, s.needs.water + 25);
    if (S.hash(s.seed, Math.floor(s.minute)) < 0.4 && !perk(/doctor|nurse|paramedic|medic/)) { s.ill = 360; log('You drink. Your stomach turns: the river was not clean.'); }
    else log('You drink from the river. Cold, and a little silty.');
  }
  else if (k === 'pump') { s.needs.water = Math.min(100, s.needs.water + 35); if ((s.inv.water ?? 0) < 3) S.give(s, 'water', 1); log('Clean pump water. You fill a flask.'); }
  else if (k === 'market') marketPanel();
  else if (k === 'bed') sleep();
  else if (k === 'crate') { s.carrying = true; log('You shoulder a crate. Take it to the freight shed south of the platform.'); }
  else if (k === 'shed') { s.carrying = false; log(S.pay(s, crateWage(), 'crate haul') ? `Crate delivered. +${S.money(crateWage())}` : 'The rail fund cannot pay.'); }
  else if (k === 'npc') talk(t.id);
}

function talk(pid: string) {
  const p = passenger(pid);
  if (s.stranded[pid]) { log(`${p.name}: "Where is the station? The ground just... changed." ${S.rescue(s, pid)}`); return; }
  const last = s.history.at(-1), i = Number(pid.slice(1)), m = Math.floor(s.minute / 90);
  const lines = [
    `I'm a ${p.occupation}. Right now I mean to ${p.immediateGoal}.`,
    last ? `${last.replace(/^Day \d+: /, '')} Nobody can say what comes tonight.` : 'The Meridian people swore something happens at midnight. Nobody will say what.',
    'Stand inside a changing field at midnight and you cross with it. What grows there afterwards is richer for those who did.',
    'The pump by the street is clean. I would not drink from the river.',
    'Freight yard pays for every crate you carry to the shed.',
    `Cedar Market pays ${S.money(S.sellPrice(s, 'lattice'))} for lattice glass. Imagine.`,
    'If the land turns cold, you will want a coat, or a fire.',
    Object.keys(s.stranded).length ? 'There are people out in the changed fields. If no one fetches them before midnight, they go with it.' : 'Some of us never made it off the platform that first night.',
  ];
  log(`${p.name}: "${lines[(i + m) % lines.length]}"`);
}

function sleep() {
  if (s.needs.rest > 85) { log('You are not tired enough to sleep.'); return; }
  save(); sleeping = true;
  let slept = 0, ev: S.SimEvent[] = [];
  while (slept < 540 && s.needs.rest < 99 && !ev.includes('collapse')) { ev = handle(S.tick(s, 10, ctxNow())); slept += 10; }
  sleeping = false;
  if (!ev.includes('collapse')) log(`You sleep ${Math.round(slept / 60)} hours. ${S.clock(s.minute)}.`);
}

function marketPanel() {
  const rows = (Object.keys(s.market) as ItemId[]).map((id) => {
    const m = s.market[id]!, have = s.inv[id] ?? 0, d = S.item(id);
    return `<tr><td>${d.name}</td><td>${m.stock}</td><td>${S.money(S.price(s, id))}</td><td>${d.unsellable ? '—' : S.money(S.sellPrice(s, id))}</td><td>${have}</td>
      <td><button data-a="buy" data-i="${id}" ${m.stock ? '' : 'disabled'}>Buy</button> <button data-a="sell" data-i="${id}" ${have && !d.unsellable ? '' : 'disabled'}>Sell</button></td></tr>`;
  }).join('');
  openPanel(`<h2>Cedar Market</h2><p>Your purse: <b>${S.money(s.accounts.player)}</b> · prices follow stock</p>
    <table><tr><th>Good</th><th>Stock</th><th>Buy</th><th>Sell</th><th>You</th><th></th></tr>${rows}</table>`);
}
function invPanel() {
  const rows = (Object.entries(s.inv) as [ItemId, number][]).map(([id, n]) => `<tr><td>${S.item(id).name}${id === 'coat' && s.wearing ? ' (worn)' : ''}</td><td>${n}</td><td><button data-a="use" data-i="${id}">Use</button></td></tr>`).join('');
  const p = passenger(s.pid);
  openPanel(`<h2>${p.name}, ${p.age}</h2><p>${p.occupation} · ${p.temperament}. Keepsake: ${p.carriedItem}.</p>
    <table>${rows || '<tr><td>Empty pockets.</td></tr>'}</table>${s.carrying ? '<p>Carrying a freight crate.</p>' : ''}`);
}
function journalPanel() {
  const names = (ids: string[]) => ids.map((i) => passenger(i).name).join(', ') || 'none';
  const stranded = Object.entries(s.stranded).map(([pid, z]) => `${passenger(pid).name} (${S.ZONES[z].name})`).join(', ') || 'none';
  openPanel(`<h2>Journal</h2>
    <p><b>Goal:</b> the first midnight scattered the train's passengers. Find those stranded in the changed fields before the next Convergence carries them off.</p>
    <p><b>Stranded:</b> ${stranded}</p><p><b>Found:</b> ${names(s.rescued)}</p><p><b>Lost elsewhere:</b> ${names(s.lost)}</p>
    <h3>Convergence record</h3><p>${s.history.slice().reverse().join('<br>') || 'No Convergence witnessed yet.'}</p>
    <h3>Recent ledger</h3><p class="mono">${s.ledger.slice(-8).reverse().map((t) => `${S.clock(t.t)} ${t.from}→${t.to} ${S.money(t.amt)} ${t.memo}`).join('<br>')}</p>`);
}
function pausePanel() {
  openPanel(`<h2>Paused</h2><p><button data-a="resume">Resume</button> <button data-a="save">Save</button> <button data-a="export">Export save</button> <button data-a="import">Import save</button> <button data-a="new">New game</button></p>${HELP}`);
}
const HELP = `<h3>How to play</h3><p class="help"><b>Click</b> to look with the mouse (or drag) · <b>WASD</b> move · <b>Shift</b> run · <b>Space</b> jump · <b>E</b> interact · <b>I</b> inventory · <b>J</b> journal · <b>V</b> camera · <b>T</b> time speed · <b>Esc</b> pause</p>
<p>Keep fed, watered, warm and rested; if one runs out you strain, and collapse returns you to your last checkpoint. Sleep at Rowan Lodging, drink at the pump, pick apples in the orchard, haul freight for wages, trade at Cedar Market.</p>
<p>Every midnight the <b>Convergence</b> swaps East Fields and North Hollow for pieces of other worlds. Stand in a field at midnight to cross with it and double its harvest. Passengers stranded there must be found before the next midnight.</p>`;

$('panel').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button'); if (!b) return;
  const a = b.dataset.a, id = b.dataset.i as ItemId;
  if (a === 'close' || a === 'resume') closePanel();
  else if (a === 'buy') { log(S.buy(s, id)); marketPanel(); }
  else if (a === 'sell') { log(S.sell(s, id)); marketPanel(); }
  else if (a === 'use') { log(S.use(s, id, ctxNow())); invPanel(); }
  else if (a === 'save') { save(true); }
  else if (a === 'export') exportSave();
  else if (a === 'import') importSave();
  else if (a === 'new') location.reload();
  hud();
});

// --- events from the simulation ------------------------------------------------------------
function handle(ev: S.SimEvent[]) {
  for (const e of ev) {
    if (e === 'convergence') {
      flash = 1; world.setZones(s.zones, s.history.length); blip(110);
      log(`Midnight. The Convergence. ${s.history.at(-1)!.replace(/^Day \d+: /, '')}`);
      if (s.crossed) log(`You crossed with ${S.ZONES[s.crossed].name}. Its harvest is doubled for you today.`);
      if (s.lost.length) log(`${s.lost.length} passenger(s) now lost elsewhere.`);
      if (!s.needs.strain) save();
    } else if (e === 'collapse') {
      log('You collapse. You come to at your last checkpoint.');
      start(JSON.parse(checkpoint || JSON.stringify(S.newGame(s.seed, s.pid))) as State);
      for (const k of ['food', 'water', 'warmth', 'rest'] as const) s.needs[k] = Math.max(s.needs[k], 30);
      s.needs.strain = 0;
      return ev;
    } else if (e === 'hour') {
      const h = Math.floor(S.hourOf(s));
      if (h === 20) log('Four hours to midnight. Where will you stand when the land changes?');
      if (h === 23) log('The air is thickening. One hour.');
      if ((h % 3 === 0 || h === 23) && s.needs.strain === 0) save();
    }
  }
  return ev;
}

// --- loop -------------------------------------------------------------------------------
const clockT = new THREE.Clock();
function frame() {
  requestAnimationFrame(frame);
  const real = clockT.getDelta(), dt = Math.min(real, 0.05);
  if (!s) return;
  if (!paused) {
    movePlayer(dt);
    handle(S.tick(s, dt * S.GAME_MIN_PER_REAL_SEC * timeScale, ctxNow()));
  }
  const m = s.minute % 1440;
  shiftFx = m > 1410 ? (m - 1410) / 30 : m < 30 ? 1 - m / 30 : 0;
  flash = Math.max(0, flash - real * 0.5);
  $('flash').style.opacity = String(flash);
  const [x, y, z] = s.pos, eye = new THREE.Vector3(x, y + EYE, z);
  camera.rotation.set(pitch, s.yaw, 0, 'YXZ');
  if (third) camera.position.copy(eye).add(new THREE.Vector3(0, 0.6, 3.6).applyEuler(camera.rotation));
  else camera.position.copy(eye);
  body.visible = third; body.position.set(x, y + 0.85, z);
  crate.visible = s.carrying && !third;
  world.update(s, camera.position, dt, shiftFx);
  people.update(s);
  const t = !paused && lookTarget(), l = t ? label(t) : '';
  $('prompt').textContent = l ? `E · ${l}` : '';
  if (audio) {
    const c = ctxNow(), out = c.indoors ? 0.2 : 1;
    audio.wind.gain.value = 0.05 * out + shiftFx * 0.25;
    audio.rain.gain.value = S.raining(s.seed, s.minute) ? 0.05 * out : 0;
    audio.drone.gain.value = shiftFx * 0.12;
  }
  if (Math.floor(performance.now() / 250) !== lastHour) { lastHour = Math.floor(performance.now() / 250); hud(); }
  renderer.render(world.scene, camera);
}

function start(state: State) {
  s = state;
  if (!world || world.seed !== s.seed) {
    world?.scene.clear();
    world = new World(s.seed); world.scene.add(body, camera); people = new People(world);
  }
  world.setZones(s.zones, s.history.length);
  vel.set(0, 0, 0);
  $('start').hidden = true; $('hud').hidden = false; closePanel();
  save();
}

// --- input ------------------------------------------------------------------------------
addEventListener('keydown', (e) => {
  if (!s || $('start').hidden === false) return;
  if (e.code === 'Escape' || e.code === 'KeyP') { $('panel').hidden ? pausePanel() : closePanel(); return; }
  if (!$('panel').hidden) { if (['KeyI', 'KeyJ', 'Tab'].includes(e.code)) { closePanel(); e.preventDefault(); } return; }
  keys.add(e.code);
  if (e.code === 'KeyE') interact();
  if (e.code === 'KeyI' || e.code === 'Tab') { e.preventDefault(); invPanel(); }
  if (e.code === 'KeyJ') journalPanel();
  if (e.code === 'KeyV') third = !third;
  if (e.code === 'KeyT') { timeScale = timeScale === 1 ? 10 : timeScale === 10 ? 60 : 1; log(`Time runs at ${timeScale}× (canon is 1×).`); }
  if (e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
canvas.addEventListener('click', () => { initAudio(); if (!paused) canvas.requestPointerLock?.()?.catch?.(() => {}); });
addEventListener('mousemove', (e) => {
  if (paused || !(document.pointerLockElement === canvas || e.buttons & 1)) return;
  s.yaw -= e.movementX * 0.0025; pitch = Math.max(-1.45, Math.min(1.45, pitch - e.movementY * 0.0025));
});

// --- start screen: choose one of the 80 passengers -------------------------------------------------
let seed = (Date.now() % 1e9) | 0;
function startScreen() {
  const pool = S.PASSENGERS.filter((p) => !S.TOWNSFOLK.includes(p.id));
  const picks = [0, 1, 2, 3, 4, 5].map((k) => pool[Math.floor(S.hash(seed, k) * pool.length)]!).filter((p, i, a) => a.indexOf(p) === i);
  const saved = storedSave();
  $('choices').innerHTML = picks.map((p) => `<button class="card" data-p="${p.id}"><b>${p.name}</b>, ${p.age}<br><span>${p.occupation}</span><br><small>${p.temperament} · carries ${p.carriedItem}</small></button>`).join('')
    + `<p><button data-a="reroll">Other passengers</button>${saved ? ' <button data-a="continue">Continue saved game</button>' : ''} <button data-a="import">Import save</button></p>`;
}
$('choices').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button'); if (!b) return;
  initAudio();
  if (b.dataset.p) { start(S.newGame(seed, b.dataset.p)); log(`16:37. The train has stopped at Greyhaven Central and will not go on. You are ${passenger(s.pid).name}.`); log('Step off through the open door (WASD, click to look). Press Esc for help.'); }
  else if (b.dataset.a === 'reroll') { seed = (seed * 7 + 13) | 0; startScreen(); }
  else if (b.dataset.a === 'continue') load(storedSave()!);
  else if (b.dataset.a === 'import') importSave();
});
startScreen();
frame();
Object.assign(window, {__elsewhere: {get s() { return s; }, get world() { return world; }, S, start, handle, ctxNow, interact}});
