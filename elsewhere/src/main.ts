// ELSEWHERE: glue between simulation, world, people, input and UI.
import * as THREE from 'three';
import * as S from './sim';
import {Fauna} from './fauna';
import {Grass} from './art/grass';
import * as F from './far';
import * as B from './survival';
import * as Soc from './society';
import * as At from './atlas';
import * as Cr from './craft';
import * as Sv from './saves';
import {State, ItemId, ZoneId} from './sim';
import {World, height, zoneAt, Tag, WATER_Y, riverX} from './world';
import {People, passenger} from './npc';
import {NOTES, ZONE_NOTE, BEATS, beatAt, goals, adapted, objective} from './content';
import {updateGuide, drawMap} from './guide';
import {QualityGovernor} from './phases';
import {Look} from './look';
import {Sound, Surface} from './sound';
import {Drive, DriveView} from './drive';

const $ = (id: string) => document.getElementById(id)!;
const SAVE = 'elsewhere.save.v1';
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

// --- renderer ---------------------------------------------------------------
const canvas = $('scene') as HTMLCanvasElement;
const gl = canvas.getContext('webgl2', {antialias: false, stencil: false, depth: false, powerPreference: 'high-performance'}); // post owns AA and depth
if (!gl) { $('start').innerHTML = '<h1>ELSEWHERE</h1><p>This browser has no WebGL2. Try a recent desktop Chrome, Firefox or Safari.</p>'; throw new Error('no webgl2'); }
const renderer = new THREE.WebGLRenderer({canvas, context: gl});
renderer.info.autoReset = false; // counted per frame across every pass, for the F3 readout
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
let look: Look | undefined; // lighting, shadows and post (look.ts); rebuilt with each world
const camera = new THREE.PerspectiveCamera(80, 1, 0.08, 1000);
queueMicrotask(() => { camera.fov = settings.fov; camera.updateProjectionMatrix(); });
const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); look?.resize(); };
addEventListener('resize', resize); resize();

// --- session state ---------------------------------------------------------------
let s: State, world: World, people: People, fauna: Fauna, grass: Grass, checkpoint = '';
let paused = true, sleeping = false, third = false, shiftFx = 0, flash = 0, lastHud = -1, lastBoard = -1, lastBeat = '';
const vel = new THREE.Vector3(), keys = new Set<string>();
let pitch = 0, onGround = false, crouching = false;
const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.7, 12), new THREE.MeshStandardMaterial({color: 0x7a5a3a}));
const crate = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.6), new THREE.MeshStandardMaterial({color: 0x8a6a3e}));
crate.position.set(0.25, -0.45, -0.7); camera.add(crate);
const lamp = new THREE.PointLight(0xffc98a, 0, 18, 1.6); lamp.position.set(0.3, -0.2, -0.3); camera.add(lamp);
const RAIL_G = height(0, -10);

// --- settings and remappable controls (PH031, QG-13): kept apart from saves --------------------
const ACTIONS = {forward: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', run: 'ShiftLeft', jump: 'Space', crouch: 'KeyC', interact: 'KeyE',
  wait: 'KeyZ', inventory: 'KeyI', journal: 'KeyJ', map: 'KeyM', lamp: 'KeyL', camera: 'KeyV', pace: 'KeyT'};
type Action = keyof typeof ACTIONS;
const settings = {fov: 80, sens: 1, invertY: false, calm: false, keys: {...ACTIONS} as Record<Action, string>};
try { Object.assign(settings, JSON.parse(localStorage.getItem('elsewhere.settings') ?? '{}')); settings.keys = {...ACTIONS, ...settings.keys}; } catch { /* defaults */ }
const saveSettings = () => { try { localStorage.setItem('elsewhere.settings', JSON.stringify(settings)); } catch { /* sandboxed */ } };
const down = (a: Action) => keys.has(settings.keys[a]);
const is = (e: KeyboardEvent, a: Action) => e.code === settings.keys[a];
let rebinding: Action | null = null;
const keyName = (code: string) => code.replace(/^Key|^Digit/, '').replace('Left', ' L').replace('Right', ' R');

const perk = (re: RegExp) => re.test(passenger(s.pid).occupation);
/** Hauling pays less when you are cold, soaked, hurt or ill (PH044 occupational ability). */
const crateWage = () => Math.round((perk(/rail|engineer|porter|driver|mechanic|conductor|guard/) ? 240 : 180) * B.ability(s) * S.experience(s) / 5) * 5;

// --- log & UI ---------------------------------------------------------------------
function log(msg: string) {
  if (!msg) return;
  const el = document.createElement('div'); el.textContent = msg; $('log').prepend(el);
  setTimeout(() => el.remove(), 9000);
  while ($('log').children.length > 5) $('log').lastChild!.remove();
}
function banner(title: string, sub: string) {
  $('beat').innerHTML = `<b>${esc(title)}</b><span>${esc(sub)}</span>`;
  $('beat').classList.remove('show'); void $('beat').offsetWidth; $('beat').classList.add('show');
}
function openPanel(html: string) { $('panel').innerHTML = `<button class="x" data-a="close">✕</button>${html}`; $('panel').hidden = false; paused = true; document.exitPointerLock?.(); audio?.open(); }
function closePanel() { $('panel').hidden = true; paused = false; }
const bar = (label: string, v: number) => `<div class="need${v < 20 ? ' low' : ''}"><span>${label}</span><i style="width:${v}%"></i></div>`;

function hud() {
  const here = zoneAt(s.pos[0], s.pos[2]);
  const w = here && here.t > 0.3 ? s.zones[here.zone] : 'familiar';
  const fw = F.farAt(s.pos[0], s.pos[2]);
  const place = fw ? `${F.FAR[fw].hub} · ${S.WORLDS[fw].name}` : s.pos[0] > 500 ? 'Emberline · The Beneath' : here ? `${S.ZONES[here.zone].name} · ${S.WORLDS[w].name}` : 'Greyhaven Valley · The Familiar';
  const toMid = 1440 - (s.minute % 1440);
  $('clock').textContent = `${S.clock(s.minute)} · ${beatAt(s.minute)[1]}${s.pace !== 5 ? `  ⏩${s.pace}×` : ''}`;
  $('place').textContent = `${place} · ${S.envTemp(s, ctxNow())}°C${S.raining(s.seed, s.minute) ? ' · rain' : ''} · ${B.seasonName(s)}`;
  $('money').textContent = S.money(s.accounts.player) + (s.accounts.pscrip ? ` · ${S.scrip(s.accounts.pscrip)}` : '');
  $('needs').innerHTML = bar('Food', s.needs.food) + bar('Water', s.needs.water) + bar('Warmth', s.needs.warmth) + bar('Rest', s.needs.rest);
  const c = ctxNow(), nearRiver = Math.abs(s.pos[0] - riverX(s.pos[2])) < 25;
  $('cond').textContent = [...S.conditions(s), ...B.hazards(s, c, nearRiver).filter((h) => !h.startsWith('soaked'))].join(' · ');
  $('conv').textContent = `Convergence in ${Math.floor(toMid / 60)}h ${String(Math.floor(toMid % 60)).padStart(2, '0')}m`;
  $('conv').classList.toggle('soon', toMid < 150);
}

// --- persistence --------------------------------------------------------------------
const snapshot = () => JSON.stringify(s);
function save(manual = false) {
  // saves close from 23:30 until the Reveal ends at 00:30, so midnight can't be watched and reloaded
  if (S.saveLocked(s.minute)) { if (manual) log('Saves are closed from 23:30 until 00:30. The night is already in motion.'); return; }
  // autosaves only capture safe moments, so a collapse never restores you into a death spiral (PH049, PH148)
  if (!manual && (s.needs.strain > 0 || s.needs.rest < 10 || (['food', 'water', 'warmth'] as const).some((k) => s.needs[k] < 25))) return; // never checkpoint on the brink
  checkpoint = snapshot();
  try {
    const prev = localStorage.getItem(SAVE);
    if (prev && Sv.parse(prev).ok) localStorage.setItem(SAVE + '.backup', prev);   // keep the last good save
    localStorage.setItem(SAVE, checkpoint);
  } catch { /* sandboxed viewer: in-memory checkpoint only */ }
  if (manual) log('Game saved.');
}
/** Older saves lack newer fields: fill them from a fresh game. */
function upgrade(d: State): State {
  const base = S.newGame(d.seed, d.pid) as unknown as Record<string, unknown>;
  for (const [k, v] of Object.entries(base)) if (!(k in d)) (d as unknown as Record<string, unknown>)[k] = v;
  return d;
}
function load(json: string) {
  const r = Sv.parse(json);
  if (!r.ok) throw new Error(`This save can't be loaded: ${r.reason}. Your current game is untouched.`);
  if (r.note) log(r.note);
  const st = r.state;
  if (S.onLoad(st)) log('Tonight is not written yet. The odds are the same; the roll is new.');
  start(st);
}
const storedSave = () => { try { return localStorage.getItem(SAVE); } catch { return null; } };
function exportSave() {
  navigator.clipboard?.writeText(snapshot()).then(() => log('Save copied to the clipboard.'), () => log('Clipboard unavailable.'));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([snapshot()], {type: 'application/json'}));
  a.download = `elsewhere-day${S.day(s) + 1}.json`; a.click();
}
function importSave() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.json';
  i.onchange = async () => { try { load(await i.files![0]!.text()); } catch (e) { log(String(e)); } };
  i.click();
}

// --- audio: all procedural (sound.ts), started on the first click ----------------------------
let audio: Sound | null = null;
function initAudio() { if (audio) audio.resume(); else try { audio = new Sound(); } catch { /* no WebAudio: play silent */ } }
/** Old call sites ask for a tone by pitch; they keep working through the new engine. */
function blip(f = 660, len = 0.25, type: OscillatorType = 'sine') { audio?.tone(f * (0.95 + Math.random() * 0.1), len, 0.08, type); }
const coin = () => audio?.coin();
const chime = () => audio?.chime();
let stepDist = 0;
/** What the ground under your feet sounds like. */
function surfaceAt(c: S.Ctx): Surface {
  if (c.wading) return 'water';
  if (c.world === 'still') return 'snow';
  if (c.world === 'beneath' || c.world === 'unwritten') return 'stone';
  if (c.indoors || Math.abs(s.pos[2] + 10) < 6) return 'wood';
  return c.world === 'drowned' ? 'water' : 'grass';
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
  if (F.farAt(x, z) === 'drowned') return F.FAR_WATER;
  if (z > 1000) return -Infinity;
  const zn = zoneAt(x, z), zw = zn && world.zoneWater[zn.zone];
  return Math.max(WATER_Y, zw ?? -Infinity);
}
function ctxNow(): S.Ctx {
  const [x, , z] = s.pos, zn = zoneAt(x, z), rc = S.railcar(s.minute);
  return {
    zone: riding === 'railcar' && rc.leg === 5 ? 'east' : zn?.zone ?? null, underground: x > 500,
    world: F.farAt(x, z) ?? (x > 500 ? 'beneath' : zn && zn.t > 0.3 ? s.zones[zn.zone] : 'familiar'), indoors: !!riding || !!s.far.voyage || world.isIndoors(x, z) || Cr.sheltered(s, x, z),
    wading: !riding && s.pos[1] < waterLevel(x, z) - 0.25, sprinting: down('run') && vel.lengthSq() > 9 && !sleeping, sleeping,
  };
}
function movePlayer(dt: number) {
  if (s.far.voyage) return; // aboard a carrier, ferry or airship: the trip is timed, not driven
  const p = new THREE.Vector3(...s.pos), c = ctxNow();
  const f = (down('forward') || keys.has('ArrowUp') ? 1 : 0) - (down('back') || keys.has('ArrowDown') ? 1 : 0);
  const r = (down('right') ? 1 : 0) - (down('left') ? 1 : 0);
  if (keys.has('ArrowLeft')) s.yaw += dt * 2.2; if (keys.has('ArrowRight')) s.yaw -= dt * 2.2;
  const tired = s.needs.rest < 10 ? 0.65 : 1;
  crouching = down('crouch');
  const speed = (crouching ? 2 : down('run') ? 7.5 : 4.3) * tired * (c.wading ? 0.55 : 1) * (s.carrying ? 0.8 : 1) * (S.overloaded(s) ? 0.6 : 1) * B.gait(s);
  const want = new THREE.Vector3(r, 0, -f).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), s.yaw).multiplyScalar(speed);
  const k = 1 - Math.exp(-dt * (onGround ? 18 : 3));
  vel.x += (want.x - vel.x) * k; vel.z += (want.z - vel.z) * k;
  if (down('jump') && onGround && !crouching) { vel.y = 5; onGround = false; }
  vel.y -= 18 * dt;
  p.x += vel.x * dt; p.z += vel.z * dt; collide(p);
  const fw = F.farAt(p.x, p.z);
  if (fw) [p.x, p.z] = F.clampFar(fw, p.x, p.z);
  else if (p.x < 500) { p.x = Math.max(-226, Math.min(226, p.x)); p.z = Math.max(-226, Math.min(226, p.z)); }
  p.y += vel.y * dt;
  const g = groundAt(p.x, p.z, p.y);
  if (p.y <= g) { const m = !riding && B.fall(s, -vel.y); if (m) { log(m); blip(140, 0.3, 'square'); } p.y = g; vel.y = 0; onGround = true; } else onGround = p.y - g < 0.05;
  // footsteps: one every stride, louder when running
  if (onGround) { stepDist += Math.hypot(p.x - s.pos[0], p.z - s.pos[2]); if (stepDist > (down('run') ? 1.5 : 1.1)) { stepDist = 0; audio?.step(surfaceAt(c), down('run')); } }
  s.pos = [p.x, p.y, p.z];
  if (!s.flags.offTrain && !(Math.abs(p.z + 10) < 1.6 && Math.abs(p.x) < 45)) { s.flags.offTrain = true; banner('Greyhaven Central', 'The line beyond the West Cut is gone. Nobody knows why.'); }
}

// --- vehicles: the Midnight Service railcar and the West Cut shuttle -------------------------
type Vehicle = 'railcar' | 'shuttle';
let riding: Vehicle | null = null, inTunnel = false;
const STOP_NAME: Record<string, string> = {G: 'Greyhaven', E: 'East Fields Halt', W: 'Greyhaven west platform', B: 'Emberline'};
function veh(v: Vehicle): {x: number | null; at: string | null; y: number; next: number | null; name: string} {
  if (v === 'railcar') {
    const r = S.railcar(s.minute), leg = r.at ? S.nextDeparture(s.minute, r.at as 'G' | 'E') : null;
    return {x: r.x, at: r.at, y: RAIL_G, next: leg ? leg[0] : null, name: leg ? `${leg[3]} to ${STOP_NAME[leg[2]]}` : S.LEGS[r.leg]![3]};
  }
  const sh = S.shuttle(s.minute), from = sh.at as 'W' | 'B' | null;
  return {x: sh.x, at: sh.at, y: sh.x !== null && sh.x > 500 ? 0 : RAIL_G, next: from ? S.nextShuttle(s.minute, from) : null, name: from ? `West Cut shuttle to ${from === 'W' ? 'Emberline' : 'Greyhaven'}` : 'West Cut shuttle'};
}
const railStatus = (v: Vehicle = riding ?? 'railcar') => {
  const r = veh(v);
  return r.at ? `at ${STOP_NAME[r.at]} · next: ${r.name} at ${S.clock(r.next!).slice(-5)}` : `${r.name} under way`;
};
function rideStep() {
  const v = veh(riding!);
  // the Midnight Service keeps its passengers aboard at the halt through the crossing until the Reveal ends (F-004)
  const m = s.minute % 1440, holding = riding === 'railcar' && (m >= 1400 || m < S.REVEAL_END);
  if (v.at && s.flags.departed && !holding) { alight(); return; }
  if (!v.at) { if (!s.flags.departed) audio?.whistle(); s.flags.departed = true; }
  inTunnel = v.x === null;
  if (v.x !== null) s.pos = [v.x - 2.5, v.y + 0.95, -10];
}
function alight() {
  const v = veh(riding!);
  riding = null; inTunnel = false; s.flags.riding = false; s.flags.rideShuttle = false; s.flags.departed = false;
  s.pos = [v.x ?? s.pos[0], v.y + 0.9, -5.5]; s.yaw = Math.PI; vel.set(0, 0, 0);
  log(`You step down at ${STOP_NAME[v.at ?? 'G']}.`);
}
function board(kind: Vehicle = 'railcar') {
  const v = veh(kind);
  if (!v.at) return;
  if (kind === 'shuttle' && !s.tunnel) { log('The West Cut shuttle is suspended: the tunnel did not hold at midnight.'); return; }
  if (!S.buyFare(s)) { log(`The fare is ${S.money(S.FARE)}. You can't afford it.`); return; }
  riding = kind; s.flags.riding = kind === 'railcar'; s.flags.rideShuttle = kind === 'shuttle'; s.flags.departed = false; coin();
  log(`Fare paid. You take a window seat. ${v.name} departs ${S.clock(v.next!).slice(-5)}. Press Z to wait, E to step off.`);
}

// --- at the helm of a far-world vehicle (drive.ts) ---------------------------------------------
let drive: Drive | null = null, driveView: DriveView | null = null;
function driveStep(dt: number) {
  const v = s.far.voyage!, d = F.FAR[v.w];
  if (!drive || drive.w !== v.w || drive.home !== v.home) {
    drive?.dispose(); drive = new Drive(world.scene, v.w, v.home);
    if (d.mode === 'boat') audio?.horn(98); else if (d.mode === 'air') audio?.horn(147); else audio?.horn(196);
  }
  const sched = Math.max(0, Math.min(1, 1 - (v.arrive - s.minute) / d.minutes));
  const c = {
    throttle: (down('forward') || keys.has('ArrowUp') ? 1 : 0) - (down('back') || keys.has('ArrowDown') ? 1 : 0),
    steer: (down('right') || keys.has('ArrowRight') ? 1 : 0) - (down('left') || keys.has('ArrowLeft') ? 1 : 0),
    climb: (down('jump') ? 1 : 0) - (down('crouch') ? 1 : 0),
  };
  driveView = drive.step(c, dt, sched, () => audio?.thud());
  s.pos = [driveView.pos.x, driveView.pos.y, driveView.pos.z]; s.yaw = driveView.yaw + Math.PI; pitch = 0;
  if (driveView.done && v.arrive > s.minute) { log(F.pilotBonus(s, v.w, drive.hits, v.arrive - s.minute)); v.arrive = s.minute; }
}
function drivePrompt() {
  const v = s.far.voyage!, d = F.FAR[v.w], ahead = drive && driveView ? Math.round((drive.progress - (1 - (v.arrive - s.minute) / d.minutes)) * d.minutes) : 0;
  const keysHelp = `W/S throttle · A/D steer${d.mode === 'air' ? ' · Space/C climb' : ''} · Z let the crew drive`;
  return `${d.vehicle} to ${v.home ? 'Greyhaven' : d.hub} · ${ahead > 0 ? `${ahead} min ahead of the timetable` : `due ${S.clock(v.arrive).slice(-5)}`}${drive?.hits ? ` · ${drive.hits} knock${drive.hits > 1 ? 's' : ''}` : ''} · ${keysHelp}`;
}

// --- interaction ------------------------------------------------------------------------------
const ray = new THREE.Raycaster();
function lookTarget(): {tag: Tag; id: string} | null {
  ray.setFromCamera(new THREE.Vector2(0, 0), camera);
  ray.far = third ? 7.5 : 3.6;
  for (const hit of ray.intersectObjects(world.targets, false)) {
    let o: THREE.Object3D | null = hit.object, vis = true;
    while (o) { vis &&= o.visible; o = o.parent; }
    if (!vis) continue;
    const tag = hit.object.userData.tag as Tag;
    return {tag, id: tag.kind === 'tree' ? `tree${hit.instanceId}` : tag.id};
  }
  return null;
}
function label(t: {tag: Tag; id: string}) {
  const k = t.tag.kind;
  if (k === 'npc') return s.stranded[t.id] ? `Guide ${passenger(t.id).name} home` : `Talk to ${passenger(t.id).name}${S.knows(s, t.id) ? ' (you know them)' : ''}`;
  if ((k === 'tree' || k === 'node') && !S.ready(s, t.id)) return '';
  if (k === 'door') return s.flags[t.id] ? 'Close the door' : 'Open the door';
  if (k === 'drop') { const d = s.drops.find((x) => x.id === t.id); return d ? `Pick up ${S.item(d.item).name}` : ''; }
  if (k === 'crate' && s.carrying) return '';
  if (k === 'shed' && !s.carrying) return '';
  if (k === 'railcar' || k === 'shuttle') return veh(k).at ? `${t.tag.label} (${S.money(S.FARE)}) · ${railStatus(k)}` : '';
  if (k === 'lift') return liftTarget() ? `Ride the lift up to ${S.ZONES[liftTarget()!].name}` : 'Vertical Freight Lift (sealed tonight)';
  if (k === 'lift-up') return 'Ride the freight lift down to Emberline';
  if (k === 'farterm' || k === 'farhome') { const w = t.id as F.FarId; return `${t.tag.label} · ${F.linked(s, w) ? `next ${S.clock(F.nextDeparture(s.minute) ?? 1830).slice(-5)}` : 'not linked tonight'}`; }
  if (k === 'farnpc') { const [w, i] = t.id.split(':'); return `Talk to ${F.folk(w as F.FarId)[Number(i)]!.name}`; }
  if (k === 'settled') return s.far.reunited.includes(t.id) ? `Talk to ${passenger(t.id).name}` : `${passenger(t.id).name}? Someone from the train`;
  return t.tag.label;
}
function interact() {
  if (riding) { if (veh(riding).at) alight(); return; }
  const t = lookTarget();
  if (!t || !label(t)) return;
  perform(t);
}
/** Act on a world target. Split from interact so the headless play bot can drive it (PH148). */
function perform(t: {tag: Tag; id: string}) {
  const k = t.tag.kind;
  blip(520 + Math.random() * 200, 0.15);
  if (k === 'tree') { const n = perk(/farm|garden|cook|baker|chef|orchard/) ? 3 : 2; S.give(s, 'apple', n); S.cool(s, t.id, 360); log(`You pick ${n} apples.`); }
  else if (k === 'node') {
    const zone = t.id.startsWith('zone:') ? (t.id.split(':')[1] as ZoneId) : null, n = zone && s.crossed === zone ? 2 : 1;
    S.give(s, t.tag.res as ItemId, n); S.cool(s, t.id, zone ? 1e9 : 240); s.needs.rest = Math.max(0, s.needs.rest - 2);
    log(`+${n} ${S.item(t.tag.res as ItemId).name}${n > 1 ? ' (you crossed with this land: double yield)' : ''}${B.edges(s, t.tag.res as ItemId)}`);
  }
  else if (k === 'river') riverPanel();
  else if (k === 'pump') { s.needs.water = Math.min(100, s.needs.water + 35); s.flags.fed = true; if ((s.inv.water ?? 0) < 3) S.give(s, 'water', 1); log('Clean pump water. You fill a flask.'); }
  else if (k === 'market') marketPanel();
  else if (k === 'kiosk') kioskPanel();
  else if (k === 'board') boardPanel();
  else if (k === 'trader') traderPanel();
  else if (k === 'note') readNote(t.id);
  else if (k === 'bed') sleep();
  else if (k === 'bench') benchPanel();
  else if (k === 'door') { s.flags[t.id] = !s.flags[t.id]; blip(s.flags[t.id] ? 300 : 220, 0.2, 'square'); }
  else if (k === 'drop') log(S.pickUp(s, t.id));
  else if (k === 'stash') stashPanel();
  else if (k === 'railcar' || k === 'shuttle') board(k);
  else if (k === 'deep') deepPanel();
  else if (k === 'exchange') exchangePanel();
  else if (k === 'slag') { run(60); coin(); log(S.slagShift(s)); }
  else if (k === 'seep') { s.needs.water = Math.min(100, s.needs.water + 40); s.flags.fed = true; log('Cold groundwater, filtered through rock. Safe.'); }
  else if (k === 'lift') { const z = liftTarget(); if (!z) log('The cage rises thirty metres and stops at a sealed hatch. No field above is Beneath tonight.'); else { const r = S.ZONES[z]; s.pos = [(r.minX + r.maxX) / 2 + 4, height((r.minX + r.maxX) / 2 + 4, (r.minZ + r.maxZ) / 2) + 1, (r.minZ + r.maxZ) / 2]; log(`The lift grinds upward and opens in ${r.name}.`); } }
  else if (k === 'lift-up') { s.pos = [741, 0.2, 58]; log('The lift drops into the dark and opens in Emberline.'); }
  else if (k === 'deepwalk') deepWalk(t.id === 'deepwalk-b');
  else if (k === 'crate') { s.carrying = true; log('You shoulder a crate. Carry it to the freight shed south of the platform.'); }
  else if (k === 'shed') { s.carrying = false; if (S.pay(s, crateWage(), 'crate haul')) { coin(); s.flags.earned = true; S.worked(s); Soc.witness(s, 'haul', null); log(`Crate delivered. +${S.money(crateWage())}`); } }
  else if (k === 'points') { if (Soc.pointsFault(s)) { run(30); coin(); } log(Soc.repairPoints(s)); }
  else if (k === 'npc') talk(t.id);
  else if (k === 'farterm' || k === 'farhome') terminalPanel(t.id as F.FarId, k === 'farhome');
  else if (k === 'farhub') hubPanel(t.id as F.FarId);
  else if (k === 'office') officePanel();
  else if (k === 'farbed') { if (F.built(s, t.id as F.FarId)) sleep(); else hubPanel(t.id as F.FarId); }
  else if (k === 'farnpc') { const [w, i] = t.id.split(':'); log(F.folkLine(s, F.folk(w as F.FarId)[Number(i)]!)); s.flags.talked = true; }
  else if (k === 'settled') { const m = F.reunite(s, t.id); log(m || `${passenger(t.id).name}: "${S.me(s).name.split(' ')[0]}. I'm staying. This place needs people."`); if (m) coin(); }
}

// --- Tier B: far worlds -------------------------------------------------------------------------
function terminalPanel(w: F.FarId, home: boolean) {
  const d = F.FAR[w], dep = F.nextDeparture(s.minute);
  const when = !F.linked(s, w) ? `<b>Not linked tonight.</b> ${S.WORLDS[w].name} links when a field becomes it, and at least every ${F.GUARANTEE} nights.` : dep === null ? 'No more departures today. First at 06:30.' : `Next departure <b>${S.clock(dep).slice(-5)}</b> · ${d.minutes} min · fare ${S.money(d.fare)}`;
  openPanel(`<h2>${d.vehicle} · ${home ? `${d.hub} to Greyhaven` : `Greyhaven to ${d.hub}`}</h2><p>${when}</p>
    <p class="dim">Departures ${F.DEPARTURES.map((t) => S.clock(t).slice(-5)).join(' · ')} from both ends. If the link closes at midnight while you are away, you wait there for it to return.</p>
    <p><button data-a="voyage" data-i="${w}" data-h="${home ? 1 : 0}" ${F.linked(s, w) && dep !== null && dep - s.minute <= 0.5 ? '' : 'disabled'}>Board</button> <button data-a="voywait" data-i="${w}" data-h="${home ? 1 : 0}" ${F.linked(s, w) && dep !== null && dep > s.minute ? '' : 'disabled'}>Wait for it and board</button></p>`);
}
function hubPanel(w: F.FarId) {
  const d = F.FAR[w], m = s.far.mk[w];
  const goods = [...new Set([...Object.keys(m), ...Object.keys(s.inv)])] as ItemId[];
  const rows = goods.map((id) => `<tr><td>${S.item(id).name}</td><td>${m[id] ?? 0}</td><td>${m[id] ? S.money(F.farBuyPrice(s, w, id)) : '—'}</td><td>${S.item(id).unsellable ? '—' : S.money(F.farSellPrice(s, w, id))}${d.imports.includes(id) ? ' ★' : ''}</td><td>${s.inv[id] ?? 0}</td>
    <td><button data-a="fbuy" data-w="${w}" data-i="${id}" ${m[id] ? '' : 'disabled'}>Buy</button> <button data-a="fsell" data-w="${w}" data-i="${id}" ${s.inv[id] && !S.item(id).unsellable ? '' : 'disabled'}>Sell</button></td></tr>`).join('');
  openPanel(`<h2>${d.institution} · ${d.hub}</h2><p>Your purse: <b>${S.money(s.accounts.player)}</b> · ★ valley goods they pay well for</p>
    <table><tr><th>Good</th><th>Stock</th><th>Buy</th><th>Sell</th><th>You</th><th></th></tr>${rows}</table>
    <p><button data-a="fwarm" data-w="${w}">Sit by the fire (30 min, free)</button> <button data-a="fsleep">Sleep by the fire</button></p>
    <p><button data-a="fshift" data-w="${w}">Work a shift: ${d.shift.what} (2 h · ${S.money(d.shift.pay)})</button></p>
    <p>${F.built(s, w) ? 'Your waystation stands at the edge of the square: a bunk and a roof.' : `<button data-a="fbuild" data-w="${w}">Raise a waystation (6 Firewood, 4 Quarry stone)</button>`}</p>`);
}
function officePanel() {
  const rows = F.RESEARCH.map((r) => `<tr><td><b>${r.name}</b><br><span class="dim">${r.why}</span></td><td>${Object.entries(r.needs).map(([k, n]) => `${n} ${S.item(k as ItemId).name} (${s.inv[k as ItemId] ?? 0})`).join('<br>')}</td>
    <td>${s.far.known.includes(r.unlocks) ? 'Done' : `<button data-a="research" data-i="${r.id}">Hand in samples</button>`}</td></tr>`).join('');
  const lost = Object.keys(s.far.settled).length;
  openPanel(`<h2>Crossing Office · Greyhaven</h2><p>Registry: ${s.far.reunited.length} of ${lost} passengers known to have settled in far worlds found. Each one found pays ${S.money(F.REUNION_BOUNTY)}.</p>
    <p class="dim">Far worlds visited: ${F.FAR_IDS.filter((w) => s.visited.includes(w)).map((w) => F.FAR[w].hub).join(', ') || 'none yet'}. Linked tonight: ${F.FAR_IDS.filter((w) => F.linked(s, w)).map((w) => `${F.FAR[w].hub} (${F.FAR[w].mode})`).join(', ') || 'none'}.</p>
    <h3>Research desk</h3><table>${rows}</table>`);
}

const liftTarget = () => (['east', 'north'] as ZoneId[]).find((z) => s.zones[z] === 'beneath') ?? null;
/** Always-available recovery route between the valley and Emberline: slow and draining (GD-03). */
function deepWalk(out: boolean) {
  log('You set off through the old service tunnel, lamp in hand.');
  run(360);
  s.needs.water = Math.max(0, s.needs.water - 15); s.needs.rest = Math.max(0, s.needs.rest - 20);
  s.pos = out ? [-205, height(-205, 8) + 0.5, 8] : [570, 0.2, 40]; s.yaw = out ? -Math.PI / 2 : Math.PI / 2;
  log(out ? 'Six hours later you climb out beside the West Cut tunnel, filthy and parched.' : 'Six hours later the tunnel opens into a red-lit cavern: Emberline.');
}

function readNote(id: string) {
  const zone = id.startsWith('znote:') ? (id.split(':')[1] as ZoneId) : null;
  const text = zone ? ZONE_NOTE[s.zones[zone]] : NOTES[Number(id.slice(4))]!;
  if (!s.notes.includes(id)) s.notes.push(id);
  chime();
  openPanel(`<h2>A note</h2><blockquote>${esc(text)}</blockquote><p class="dim">Meridian notes read: ${s.notes.filter((n) => n.startsWith('note')).length}/${NOTES.length}</p>`);
}

function talk(pid: string) {
  const p = passenger(pid), first = p.name.split(' ')[0];
  s.flags.talked = true;
  const known = S.knows(s, pid);
  if (known && !s.met.includes(pid)) s.met.push(pid);
  if (s.stranded[pid]) {
    log(`${p.name}: "${known ? `${S.me(s).name.split(' ')[0]}! Thank God.` : 'Where is the station? The ground just... changed.'} I'll head for Greyhaven." ${S.rescue(s, pid)}`);
    chime(); return;
  }
  // a shared apple teaches that needs can be met through people (Fix A)
  if (!s.flags.shared && S.day(s) === 0) { s.flags.shared = true; S.give(s, 'apple', 1); log(`${p.name}: "You look done in. Here, take an apple. I'm ${first}, by the way."`); return; }
  if (RAIL_JOB.test(p.occupation) && !tipped() && !s.flags[`chat:${pid}`] && S.hourOf(s) < 23.5) { tipPanel(pid); return; }
  delete s.flags[`chat:${pid}`];
  const gift = Soc.share(s, pid);
  if (gift) { log(`${first}: ${gift}`); return; }
  const e = s.errands.find((x) => x.npc === pid);
  if (e) {
    const r = S.completeErrand(s, e);
    if (r) { coin(); s.flags.earned = true; log(`${first}: "You found them! Thank you." ${r}`); }
    else log(`${first}: "Still need ${e.n} ${S.item(e.want).name}, if you come across them."`);
    return;
  }
  const key = `errand:${pid}:${S.day(s)}`;
  const said = Soc.remark(s, pid), heard = `heard:${pid}:${s.agents[pid]?.mem.at(-1)?.when}`;
  if (said && !s.flags[heard]) { s.flags[heard] = true; log(`${first}: "${said}"`); return; }
  if (!Soc.willAsk(s, pid)) { log(`${first} looks away. "I'd rather ask someone else."`); return; }
  if (!s.flags[key] && s.errands.length < 3 && S.hash(s.seed, Number(pid.slice(1)), S.day(s)) < 0.75) {
    s.flags[key] = true;
    const ne = S.errandFor(s, pid); s.errands.push(ne);
    log(`${first}: "Could you bring me ${ne.n} ${S.item(ne.want).name}? I'll pay ${S.money(ne.reward)}." (added to your journal)`);
    return;
  }
  const last = s.history.at(-1), i = Number(pid.slice(1)), m = Math.floor(s.minute / 60);
  const tr = S.trader(s), fc = S.forecast(s).east[0]!;
  const lines = [
    `I'm a ${p.occupation}. Right now I'm ${Soc.doing(s, pid)}, but what I really mean to do is ${p.immediateGoal}.`,
    Soc.pointsFault(s) ? 'The yard points have jammed again. The foreman pays anyone who can free them.' : `Folk here think ${Soc.reputation(s) > 15 ? 'well of you' : Soc.reputation(s) < -10 ? 'you are not to be relied on' : 'you are still a stranger'}.`,
    last ? `${last.replace(/^Day \d+: /, '')}` : 'The Meridian people swore something happens at midnight. Nobody will say what.',
    `The board reckons East Fields will turn to ${S.WORLDS[fc.world].place} tonight. ${fc.p}%, it says. I wouldn't bet the house.`,
    'Stand inside a changing field at midnight, or ride the last railcar, and you cross with it. What grows there after is richer for those who did.',
    tr ? `There's a trader in ${S.ZONES[tr.zone].name} paying silly money for ordinary things. Gone at midnight, mind.` : 'Freight yard pays for every crate you carry to the shed.',
    known ? `You and I go back. I ${adapted(s, pid)}.` : 'If the land turns cold, you will want a coat, or a fire.',
    Object.keys(s.stranded).length ? 'There are people out in the changed fields. If no one fetches them before midnight, they go with it.' : 'Some of us never made it off the platform that first night.',
  ];
  log(`${p.name}: "${lines[(i + m) % lines.length]}"`);
}

function sleep() {
  if (s.needs.rest > 85) { log('You are not tired enough to sleep. Press Z to wait instead.'); return; }
  save(); sleeping = true;
  let slept = 0, ev: S.SimEvent[] = [];
  // the body wakes you before hunger, thirst or cold can kill you in your sleep (found by the PH148 play bot)
  const urgent = () => (['food', 'water', 'warmth'] as const).find((k) => s.needs[k] < 8);
  while (slept < 540 && s.needs.rest < 99 && !urgent() && !ev.includes('collapse')) { ev = handle(S.tick(s, 10, ctxNow())); slept += 10; }
  sleeping = false;
  const why = urgent();
  if (!ev.includes('collapse')) log(`You sleep ${Math.round(slept / 60)} hours. ${S.clock(s.minute)}.${why ? ` You wake ${({food: 'starving', water: 'parched', warmth: 'shivering'} as const)[why]}: see to it first.` : ''}`);
}
/** Skip to the next beat boundary (Gap C). Never skips past midnight. */
function wait() {
  if (s.far.voyage) { run(s.far.voyage.arrive - s.minute + 0.5); return; }
  const m = s.minute % 1440;
  const target = m >= 1410 ? 1439 : BEATS.map(([t]) => t).find((t) => t > m) ?? 1439;
  if (target <= m + 1) return;
  if (riding && veh(riding).at) {
    const until = (veh(riding).next! - m + 1440) % 1440;
    run(Math.min(until, (target - m + 1440) % 1440) + 0.5); log(`You wait. ${S.clock(s.minute).slice(-5)}.`); return;
  }
  const t = lookTarget(), dep = t && (t.tag.kind === 'farterm' || t.tag.kind === 'farhome') ? F.nextDeparture(s.minute) : null;
  if (dep !== null && dep > s.minute) { run(dep - s.minute + 0.1); log(`You wait for the ${S.clock(s.minute).slice(-5)} departure.`); return; }
  run((target - m + 1440) % 1440); log(`You wait until ${S.clock(s.minute).slice(-5)}.`);
}
function run(minutes: number) {
  for (let done = 0; done < minutes; done += 5) {
    const ev = handle(S.tick(s, Math.min(5, minutes - done), ctxNow()));
    if (riding) rideStep();
    if (ev.includes('collapse')) return;
  }
}

// --- panels -----------------------------------------------------------------------------------
function marketPanel() {
  const rows = (Object.keys(s.market) as ItemId[]).map((id) => {
    const m = s.market[id]!, have = s.inv[id] ?? 0, d = S.item(id);
    return `<tr><td>${d.name}</td><td>${m.stock}</td><td>${S.money(S.price(s, id))}</td><td>${d.unsellable ? '—' : S.money(S.sellPrice(s, id))}</td><td>${have}</td>
      <td><button data-a="buy" data-i="${id}" ${m.stock ? '' : 'disabled'}>Buy</button> <button data-a="sell" data-i="${id}" ${have && !d.unsellable ? '' : 'disabled'}>Sell</button></td></tr>`;
  }).join('');
  openPanel(`<h2>Cedar Market</h2><p>Your purse: <b>${S.money(s.accounts.player)}</b> · prices follow stock</p>
    <table><tr><th>Good</th><th>Stock</th><th>Buy</th><th>Sell</th><th>You</th><th></th></tr>${rows}</table>
    <p>${s.inv.coat ? `Tailor: <button data-a="repair">Mend coat (${Math.round(s.coatCond)}%) · ${S.money(S.REPAIR)}</button>` : ''}</p>`);
}
function stashPanel() {
  const ids = [...new Set([...Object.keys(s.inv), ...Object.keys(s.stash)])] as ItemId[];
  openPanel(`<h2>Your chest at Rowan Lodging</h2><p class="dim">Carrying ${S.load(s).toFixed(1)} / ${S.CAPACITY} kg</p><table><tr><th>Item</th><th>Carried</th><th>In chest</th><th></th></tr>${ids.map((id) => `<tr><td>${S.item(id).name}</td><td>${s.inv[id] ?? 0}</td><td>${s.stash[id] ?? 0}</td><td><button data-a="stashin" data-i="${id}" ${s.inv[id] ? '' : 'disabled'}>Store</button> <button data-a="stashout" data-i="${id}" ${s.stash[id] ? '' : 'disabled'}>Take</button></td></tr>`).join('')}</table>`);
}
function deepPanel() {
  const rows = (Object.keys(s.deepMarket) as ItemId[]).map((id) => {
    const m = s.deepMarket[id]!, have = s.inv[id] ?? 0;
    return `<tr><td>${S.item(id).name}</td><td>${m.stock}</td><td>${S.scrip(S.deepPrice(s, id))}</td><td>${S.scrip(S.deepSellPrice(s, id))}</td><td>${have}</td>
      <td><button data-a="dbuy" data-i="${id}" ${m.stock ? '' : 'disabled'}>Buy</button> <button data-a="dsell" data-i="${id}" ${have ? '' : 'disabled'}>Sell</button></td></tr>`;
  }).join('');
  openPanel(`<h2>Deep Quarry Market</h2><p>Prices in ember scrip (§). Your scrip: <b>${S.scrip(s.accounts.pscrip)}</b>. Food and firewood are precious down here; ore and stone are cheap.</p>
    <table><tr><th>Good</th><th>Stock</th><th>Buy</th><th>Sell</th><th>You</th><th></th></tr>${rows}</table>`);
}
function exchangePanel() {
  const r = S.scripRate(s);
  openPanel(`<h2>Exchange desk</h2><p>Today: ₥1.00 = ${S.scrip(Math.round(100 * r))}. The rate shifts every day.</p>
    <p>You hold ${S.money(s.accounts.player)} and ${S.scrip(s.accounts.pscrip)}.</p>
    <p><button data-a="ex" data-i="500">₥5 → scrip</button> <button data-a="ex" data-i="2000">₥20 → scrip</button> <button data-a="exb" data-i="500">§5 → marks</button> <button data-a="exb" data-i="2000">§20 → marks</button></p>`);
}
function kioskPanel() {
  openPanel(`<h2>Platform kiosk</h2><p>"Tea's hot, buns are yesterday's. Same price as the market."</p>
    <p><button data-a="kbuy" data-i="water">Tea in a flask · ${S.money(S.price(s, 'water'))}</button> <button data-a="kbuy" data-i="bread">Bun · ${S.money(S.price(s, 'bread'))}</button></p>
    <p class="dim">Your purse: ${S.money(s.accounts.player)}. Use food from your pockets with I.</p>`);
}
/** PH088: fastest itineraries from where you stand to the places people ask about. */
function routes() {
  const from = At.nearest(s.pos[0], s.pos[2]);
  return (['deepMarket', 'halt', 'quarry', 'lodging'] as At.Node[]).filter((n) => n !== from).map((n) => {
    const p = At.plan(s, from, n);
    return `<b>${At.LANDMARKS[n].name}</b>: ${p ? At.describe(p).join(' → ') : 'no route today'}`;
  }).join('<br>');
}
const tipped = () => !!s.flags[`tip:${S.day(s)}`];
const RAIL_JOB = /rail|signal|conductor|dispatch/;
function tipPanel(pid: string) {
  const p = passenger(pid), free = s.rescued.includes(pid);
  openPanel(`<h2>${esc(p.name)} · ${esc(p.occupation)}</h2><p>"I see the signal office's sheets before they reach the board. Real odds, mind, not answers."</p>
    <p><button data-a="tip" data-i="${pid}">${free ? 'Ask for a tip (free, for an old friend)' : `Buy a tip (${S.money(S.TIP_COST)})`}</button> <button data-a="chat" data-i="${pid}">Just chat</button></p>`);
}
function boardPanel() {
  s.flags.board = true;
  const fc = S.forecast(s), tr = S.trader(s);
  const row = (z: ZoneId) => `<tr><td>${S.ZONES[z].name}<br><span class="dim">now ${S.WORLDS[s.zones[z]].name}</span></td><td>${fc[z].slice(0, 3).map((f) => `${S.WORLDS[f.world].name} <b>${f.p}%</b>`).join('<br>')}</td></tr>`;
  const legs = S.LEGS.map(([t, a, b, n]) => `<tr><td>${S.clock(t).slice(-5)}</td><td>${n}</td><td>${a === 'G' ? 'Greyhaven' : 'East Fields Halt'} → ${b === 'G' ? 'Greyhaven' : 'East Fields Halt'}</td></tr>`).join('');
  openPanel(`<h2>Departures · Greyhaven Central</h2>
    <h3>Tonight's Convergence forecast · ${tipped() ? 'Tip: the signal office\'s true figures' : 'Public odds, refreshed every 2 hours'}</h3>
    <p class="dim">${tipped() ? 'These are the real odds. The outcome is still a roll.' : `Public odds wobble by up to ${S.BOARD_NOISE} points. A rail worker will sell you the true figures for ${S.money(S.TIP_COST)}.`}</p>
    <table>${row('east')}${row('north')}<tr><td>West Cut tunnel to Emberline<br><span class="dim">now ${s.tunnel ? 'open' : 'closed'}</span></td><td>${S.tunnelForecast(s) >= 100 ? 'Scheduled to hold' : `holds tonight <b>${S.tunnelForecast(s)}%</b>`}</td></tr></table>
    <h3>Far links today</h3><p>${F.FAR_IDS.map((w) => `${F.FAR[w].vehicle} to ${F.FAR[w].hub}: ${F.linked(s, w) ? '<b>running</b>' : 'not linked'}`).join('<br>')}</p>
    ${s.lastOdds ? `<p><b>Last night:</b> East Fields went to ${S.WORLDS[s.lastOdds.east.world].name} (it had ${s.lastOdds.east.p}%), North Hollow to ${S.WORLDS[s.lastOdds.north.world].name} (${s.lastOdds.north.p}%).</p>` : ''}
    ${s.shortage ? `<p><b>Shortage:</b> ${S.item(s.shortage).name} is scarce at Cedar Market today. Prices are high.</p>` : ''}
    <p>West Cut shuttle to Emberline from the west platform: 08:00, 13:00, 20:00. Back from Emberline: 10:00, 15:00, 22:00. The tunnel may not hold at midnight.</p>
    <h3>Routes from here</h3><p>${routes()}</p>
    <h3>Railcar timetable · fare ${S.money(S.FARE)}</h3><table>${legs}</table>
    <p><b>Midnight Service seats:</b> ${Soc.seatsTaken(s)} of ${S.SEATS} taken by townsfolk tonight.</p>
    <p>The <b>Midnight Service</b> crosses during the Convergence. Riders arrive in whatever East Fields becomes, and its harvest is doubled for them.</p>
    ${tr ? `<h3>Notice</h3><p>A trader from ${S.WORLDS[tr.world].name} has set up in ${S.ZONES[tr.zone].name} until midnight. Wanted: ${Object.keys(tr.wants).filter((k) => tr.wants[k as ItemId]).map((k) => S.item(k as ItemId).name).join(', ')}.</p>` : ''}`);
}
function traderPanel() {
  const tr = S.trader(s)!;
  const rows = (Object.entries(tr.wants) as [ItemId, number][]).filter(([, m]) => m).map(([id, m]) =>
    `<tr><td>${S.item(id).name}</td><td>${S.money(Math.round(S.item(id).base * m / 5) * 5)}</td><td>market ${S.money(S.sellPrice(s, id))}</td><td>${s.inv[id] ?? 0}</td><td><button data-a="tsell" data-i="${id}" ${s.inv[id] ? '' : 'disabled'}>Sell</button></td></tr>`).join('');
  openPanel(`<h2>Trader from ${S.WORLDS[tr.world].name}</h2><p>"Things are scarce where I'm from. I leave at midnight." Bought tonight: ${s.traded}/${S.TRADER_CAP}</p>
    <table><tr><th>Wants</th><th>Pays</th><th>vs</th><th>You</th><th></th></tr>${rows}</table>
    <p><button data-a="tbuy">Buy ${S.item(tr.sells).name} · ${S.money(Math.round(S.item(tr.sells).base * 0.55 / 5) * 5)}</button></p>`);
}
function benchPanel() {
  openPanel(`<h2>Workbench · Rowan Lodging</h2><table>${Cr.RECIPES.map((r) => `<tr><td><b>${S.item(r.id).name}</b><br><span class="dim">${r.why}</span></td><td>${Object.entries(r.parts).map(([k, n]) => `${n} ${S.item(k as ItemId).name} (${s.inv[k as ItemId] ?? 0})`).join('<br>')}<br><span class="dim">${r.minutes} min</span></td><td><button data-a="make" data-i="${r.id}" ${Cr.canMake(s, r) ? '' : 'disabled'}>Make</button></td></tr>`).join('')}</table>`);
}
function riverPanel() {
  const spate = B.inSpate(s);
  openPanel(`<h2>The river</h2><p class="dim">${spate ? 'In spate after the rain: brown and fast. Wait for it to drop.' : 'River water can make you ill hours later. Boil it at a fire (use firewood) to make it safe.'}</p>
    <p><button data-a="rdrink" ${spate ? 'disabled' : ''}>Drink</button> <button data-a="rfill" ${spate ? 'disabled' : ''}>Fill a flask</button> <button data-a="rfish" ${spate ? 'disabled' : ''}>Fish for 30 minutes</button></p>
    <p class="dim">Fish bite best at dawn and dusk. Raw trout is risky: cook it at a fire. Food spoils over days; your chest at Rowan Lodging keeps it longer.</p>`);
}
function invPanel() {
  const rows = (Object.entries(s.inv) as [ItemId, number][]).map(([id, n]) => `<tr><td>${S.item(id).name}${id === 'coat' ? ` (${Math.round(s.coatCond)}%${s.wearing ? ', worn' : ''})` : id === 'lamp' ? ` (fuel ${Math.round(s.lampFuel)}%${s.lampOn ? ', lit' : ''})` : id === 'oilskin' && s.cape ? ' (worn)' : B.SHELF_H[id] ? ` (${Math.round(B.freshness(s, id) * 100)}% fresh)` : ''}</td><td>${n}</td><td><button data-a="use" data-i="${id}">Use</button> <button data-a="drop" data-i="${id}">Drop</button></td></tr>`).join('');
  const p = passenger(s.pid);
  openPanel(`<h2>${p.name}, ${p.age}</h2><p>${p.occupation} · ${p.temperament}. Keepsake: ${p.carriedItem}.</p>
    <p class="dim">Carrying ${S.load(s).toFixed(1)} / ${S.CAPACITY} kg${S.overloaded(s) ? ' · overloaded, you move slowly' : ''}. Leave things in the chest at Rowan Lodging.</p>
    <table>${rows || '<tr><td>Empty pockets.</td></tr>'}</table>${s.carrying ? '<p>Carrying a freight crate.</p>' : ''}`);
}
function journalPanel() {
  const g = goals(s), li = (x: {text: string; done: boolean}[]) => x.map((q) => `<li class="${q.done ? 'done' : ''}">${esc(q.text)}</li>`).join('') || '<li class="dim">Nothing pressing.</li>';
  const names = (ids: string[]) => ids.map((i) => passenger(i).name).join(', ') || 'none';
  const known = S.PASSENGERS.filter((p) => S.knows(s, p.id));
  openPanel(`<h2>Journal · ${esc(S.me(s).name)}</h2>
    <div class="cols"><div><h3>Today</h3><ul>${li(g.short)}</ul></div><div><h3>This week</h3><ul>${li(g.medium)}</ul></div><div><h3>Always</h3><ul>${li(g.long)}</ul></div></div>
    <h3>People you know</h3><p>${known.map((p) => `${p.name} (${p.occupation}) · ${s.met.includes(p.id) ? 'found' : s.lost.includes(p.id) ? 'lost elsewhere' : s.stranded[p.id] ? `stranded in ${S.ZONES[s.stranded[p.id]!].name}` : 'whereabouts unknown'}`).join('<br>') || 'Nobody aboard knew you.'}</p>
    <p><b>Found:</b> ${names(s.rescued)}<br><b>Lost elsewhere:</b> ${names(s.lost)}</p>
    <h3>Standing in town</h3><p>Reputation ${Soc.reputation(s)} · Trust you most: ${names(Soc.residents(s).filter((p) => Soc.trust(s, p) >= 20).sort((a, b) => Soc.trust(s, b) - Soc.trust(s, a)).slice(0, 6))}</p>
    <h3>Town chronicle</h3><p class="dim">${s.chronicle.slice(-8).reverse().join('<br>') || 'Nothing has happened yet.'}</p>
    ${s.rumour ? `<p><b>Talk in town:</b> ${S.item(s.rumour.good).name} will run short tomorrow. Maybe.</p>` : ''}
    <h3>Convergence record</h3><p>${s.history.slice().reverse().join('<br>') || 'No Convergence witnessed yet.'}</p>
    <p class="dim">The game saves at every change of beat. This is a good place to stop.</p>`);
}
function mapPanel() {
  openPanel('<h2>Greyhaven Valley</h2><canvas id="map" width="560" height="560"></canvas><p class="dim">Yellow arrow: you. Yellow ring: your objective. Dots in the fields: stranded passengers (gold if you know them). Pink: the trader.</p>');
  drawMap($('map') as HTMLCanvasElement, s, world, objective(s));
}
function settingsPanel() {
  const rows = (Object.keys(ACTIONS) as Action[]).map((a) => `<tr><td>${a}</td><td><button data-a="bind" data-i="${a}">${rebinding === a ? 'press a key…' : keyName(settings.keys[a])}</button></td></tr>`).join('');
  openPanel(`<h2>Settings</h2>
    <p>Field of view <button data-a="fov" data-i="-5">−</button> <b>${settings.fov}°</b> <button data-a="fov" data-i="5">+</button>
    · Mouse <button data-a="sens" data-i="-0.1">−</button> <b>${settings.sens.toFixed(1)}×</b> <button data-a="sens" data-i="0.1">+</button>
    · <button data-a="invert">${settings.invertY ? 'Inverted Y' : 'Normal Y'}</button>
    · <button data-a="calm">${settings.calm ? 'Reduced motion: on' : 'Reduced motion: off'}</button></p>
    <h3>Controls</h3><table>${rows}</table><p>F3 shows the frame rate. <button data-a="resetkeys">Reset controls</button> <button data-a="resume">Back to game</button></p>`);
}
function pausePanel() {
  openPanel(`<h2>Paused</h2><p><button data-a="resume">Resume</button> <button data-a="save">Save</button> <button data-a="export">Export save</button> <button data-a="import">Import save</button> <button data-a="settings">Settings and controls</button> <button data-a="new">New game</button></p>
    <p>Pace: <button data-a="pace" data-i="1">1× canon (2 h day)</button> <button data-a="pace" data-i="5">5× story (24 min day)</button> <button data-a="pace" data-i="20">20× fast</button> · now ${s.pace}×</p>${HELP}`);
}
const HELP = `<h3>How to play</h3><p class="help"><b>Click</b> to look (or drag) · <b>WASD</b> move · <b>Shift</b> run · <b>Space</b> jump · <b>E</b> interact · <b>C</b> crouch · <b>Z</b> wait to next beat · <b>L</b> lamp · <b>I</b> inventory · <b>J</b> journal · <b>M</b> map · <b>V</b> camera · <b>Esc</b> pause</p>
<p>Every midnight the <b>Convergence</b> turns East Fields and North Hollow into pieces of other worlds. Read the station board for the odds. Stand in a field, or ride the <b>Midnight Service</b> railcar, to cross with it and double its harvest. Each crossing brings a <b>tonight-only trader</b> who pays well for valley cargo, and strands passengers who must be found before the next midnight.</p>
<p>Keep fed, watered, warm and rested. Run errands for townsfolk, haul freight, trade at Cedar Market, and read the Meridian notes scattered around the valley.</p>`;

$('panel').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button'); if (!b) return;
  audio?.click();
  const a = b.dataset.a, id = b.dataset.i as ItemId;
  const say = (m: string) => { log(m); if (/Bought|Sold|pays/.test(m)) coin(); if (/Sold|pays/.test(m)) s.flags.earned = true; };
  if (a === 'close' || a === 'resume') closePanel();
  else if (a === 'buy') { say(S.buy(s, id)); marketPanel(); }
  else if (a === 'sell') { say(S.sell(s, id)); marketPanel(); }
  else if (a === 'kbuy') { say(S.buy(s, id)); kioskPanel(); }
  else if (a === 'dbuy') { say(S.deepBuy(s, id)); deepPanel(); }
  else if (a === 'dsell') { say(S.deepSell(s, id)); deepPanel(); }
  else if (a === 'ex' || a === 'exb') { log(S.exchange(s, Number(b.dataset.i), a === 'ex')); exchangePanel(); }
  else if (a === 'tsell') { say(S.sellToTrader(s, id)); traderPanel(); }
  else if (a === 'tbuy') { say(S.buyFromTrader(s)); traderPanel(); }
  else if (a === 'tip') { const m = S.buyTip(s, s.rescued.includes(b.dataset.i!)); log(m); closePanel(); if (/pencil/.test(m)) { coin(); drawBoard(); } }
  else if (a === 'chat') { closePanel(); s.flags[`chat:${b.dataset.i}`] = true; talk(b.dataset.i!); }
  else if (a === 'voyage') { closePanel(); log(F.board(s, id as unknown as F.FarId, b.dataset.h === '1')); }
  else if (a === 'voywait') { closePanel(); const dep = F.nextDeparture(s.minute); if (dep !== null) run(dep - s.minute + 0.1); log(F.board(s, id as unknown as F.FarId, b.dataset.h === '1')); }
  else if (a === 'fbuy' || a === 'fsell') { const w = b.dataset.w as F.FarId; say(a === 'fbuy' ? F.farBuy(s, w, id) : F.farSell(s, w, id)); hubPanel(w); }
  else if (a === 'fsleep') { closePanel(); sleep(); }
  else if (a === 'fwarm') { const w = b.dataset.w as F.FarId; closePanel(); run(30); log(F.fireside(s, w)); }
  else if (a === 'fshift') { const w = b.dataset.w as F.FarId; const m = F.farShift(s, w); if (/two hours/.test(m)) { closePanel(); run(F.SHIFT_MIN); coin(); } log(m); }
  else if (a === 'fbuild') { const w = b.dataset.w as F.FarId; const m = F.build(s, w); if (/raise/.test(m)) { closePanel(); run(120); world.syncFar(s); } log(m); }
  else if (a === 'research') { log(F.contribute(s, id as unknown as string)); officePanel(); }
  else if (a === 'make') { const r = Cr.RECIPES.find((x) => x.id === id)!; if (Cr.canMake(s, r)) { closePanel(); run(r.minutes); } log(Cr.make(s, id)); }
  else if (a === 'rdrink') { log(B.drinkRiver(s, perk(/doctor|nurse|paramedic|medic/))); s.flags.fed = true; riverPanel(); }
  else if (a === 'rfill') { log(B.fillFlask(s)); riverPanel(); }
  else if (a === 'rfish') { closePanel(); run(30); log(B.fish(s)); }
  else if (a === 'use') { const m = S.use(s, id, ctxNow()); if (/have the/.test(m)) s.flags.fed = true; log(m); invPanel(); }
  else if (a === 'pace') { s.pace = Number(b.dataset.i); pausePanel(); }
  else if (a === 'save') save(true);
  else if (a === 'settings') settingsPanel();
  else if (a === 'bind') { rebinding = b.dataset.i as Action; settingsPanel(); }
  else if (a === 'resetkeys') { settings.keys = {...ACTIONS}; saveSettings(); settingsPanel(); }
  else if (a === 'fov') { settings.fov = Math.max(60, Math.min(110, settings.fov + Number(b.dataset.i))); camera.fov = settings.fov; camera.updateProjectionMatrix(); saveSettings(); settingsPanel(); }
  else if (a === 'sens') { settings.sens = Math.max(0.25, Math.min(4, +(settings.sens + Number(b.dataset.i)).toFixed(2))); saveSettings(); settingsPanel(); }
  else if (a === 'calm') { settings.calm = !settings.calm; saveSettings(); settingsPanel(); }
  else if (a === 'invert') { settings.invertY = !settings.invertY; saveSettings(); settingsPanel(); }
  else if (a === 'stashin' || a === 'stashout') { S.stashMove(s, id, a === 'stashin'); stashPanel(); }
  else if (a === 'drop') { log(S.drop(s, id, s.pos)); invPanel(); }
  else if (a === 'repair') { log(S.repairCoat(s)); marketPanel(); }
  else if (a === 'export') exportSave();
  else if (a === 'import') importSave();
  else if (a === 'new') { try { localStorage.removeItem(SAVE); } catch { /* ignore */ } location.reload(); }
  hud();
});

// --- events from the simulation ------------------------------------------------------------
function handle(ev: S.SimEvent[]) {
  const arrived = F.voyageTick(s);
  if (arrived) { s.pos = [arrived.x, groundAt(arrived.x, arrived.z, 60) + 0.05, arrived.z]; vel.set(0, 0, 0); log(arrived.msg); banner(F.farAt(arrived.x, arrived.z) ? F.FAR[F.farAt(arrived.x, arrived.z)!].hub : 'Greyhaven', arrived.msg); }
  for (const e of ev) {
    if (e === 'convergence') { const fw = F.farAt(s.pos[0], s.pos[2]); if (fw && !F.linked(s, fw)) log(`${S.WORLDS[fw].name} is no longer linked to the valley. You are here until it links again: at most ${F.GUARANTEE} nights. The ${F.FAR[fw].institution} has shifts, and the hub sells food.`); }
    if (e === 'convergence') {
      flash = settings.calm ? 0.25 : 1; world.setZones(s.zones, s.history.length); audio?.convergence();
      const ridingService = riding === 'railcar';
      if (ridingService) s.rides++;
      banner('The Convergence', s.history.at(-1)!.replace(/^Day \d+: /, ''));
      if (s.lastOdds) log(`East Fields became ${S.WORLDS[s.zones.east].name} (it had ${s.lastOdds.east.p}% on the board); North Hollow became ${S.WORLDS[s.zones.north].name} (${s.lastOdds.north.p}%).`);
      if (!s.tunnel) log(s.pos[0] > 500 ? 'The West Cut failed (a true 30% chance) and you are in Emberline. Ways home: the service tunnel walk (6 hours), the lift if a field turns Beneath, or wait: the engineers always reopen it by the next night. The slag yard pays scrip meanwhile.' : 'The West Cut failed tonight (a true 30% chance). It always reopens by the next night.');
      if (s.crossed) log(`You crossed with ${S.ZONES[s.crossed].name}${ridingService ? ' aboard the Midnight Service' : ''}. Its harvest is doubled for you today.`);
      else log('You stayed in the valley. The fields changed without you.');
      const tr = S.trader(s); if (tr) log(`Lantern light in ${S.ZONES[tr.zone].name}: a trader from ${S.WORLDS[tr.world].name} has arrived, until midnight.`);
      if (s.lost.length) log(`${s.lost.length} passenger(s) are now lost elsewhere.`);
      if (!s.needs.strain) save();
    } else if (e === 'slip') { log('Your feet go from under you on the ice. A sprain. Walk, don\'t run, on the snowfield.'); blip(140, 0.3, 'square'); }
    else if (e === 'sick') { log('Cramps and fever: something you ate or drank has made you ill. Drink clean water, rest, or take a tonic.'); blip(180, 0.6, 'triangle'); }
    else if (e === 'collapse') {
      // PH049: restore the exact last checkpoint (taken when you were safe) and say what killed you
      const why = B.cause(s);
      const back = upgrade(JSON.parse(checkpoint || JSON.stringify(S.newGame(s.seed, s.pid))) as State);
      S.onLoad(back); start(back);
      openPanel(`<h2>You collapsed</h2><p>Cause: <b>${why}</b>.</p><p>You are back at your last checkpoint, ${S.clock(s.minute)}. Nothing since then happened.</p>
        <p class="dim">Clean water from the pump or a boiled flask, food before it spoils, a dry coat and a bed indoors keep you alive.</p><p><button data-a="resume">Carry on</button></p>`);
      return ev;
    }
  }
  const m = s.minute % 1440;
  for (const [t, msg] of [[1380, 'The Midnight Service is boarding at the east end of the platform. Doors close at 23:20.'], [1395, 'A whistle: five minutes until the Midnight Service doors close.'], [1410, 'Saves are closed until 00:30. Wherever you are now is your bet.'], [1434, 'Six minutes. The air is thickening.'], [1438, 'Two minutes. Hold on.']] as const)
    if (m >= t && !s.flags[`warn${t}:${S.day(s)}`]) { s.flags[`warn${t}:${S.day(s)}`] = true; log(msg); blip(330, 0.6, 'triangle'); }
  const beat = beatAt(s.minute);
  if (beat[1] !== lastBeat) {
    if (lastBeat && beat[1] !== 'Reveal') banner(beat[1], beat[2]);
    lastBeat = beat[1];
    if (!s.needs.strain && !sleeping) save();
  }
  if (s.pos[0] > 500 && !s.flags.emberline) { s.flags.emberline = true; banner('Emberline', 'The Beneath. Heat, red light and the smell of stone.'); }
  const zn = zoneAt(s.pos[0], s.pos[2]);
  if (zn && zn.t > 0.5 && s.zones[zn.zone] !== 'familiar' && !s.visited.includes(s.zones[zn.zone])) {
    s.visited.push(s.zones[zn.zone]); banner(S.WORLDS[s.zones[zn.zone]].name, `You stand in ${S.WORLDS[s.zones[zn.zone]].place}.`);
  }
  return ev;
}

function drawBoard() {
  const fc = S.forecast(s), tr = S.trader(s);
  const pct = (z: ZoneId) => fc[z].slice(0, 3).map((f) => `${S.WORLDS[f.world].name.replace('The ', '')} ${f.p}%`).join('  ');
  const [t, , to, name] = S.nextDeparture(s.minute, 'G');
  world.drawBoard([
    [`GREYHAVEN CENTRAL      ${S.clock(s.minute).slice(-5)}`, '#ffd27a'],
    [`${S.clock(t).slice(-5)}  ${name.toUpperCase()}  → ${to === 'E' ? 'EAST FIELDS HALT' : 'GREYHAVEN'}`],
    ['23:20  MIDNIGHT SERVICE → EAST FIELDS (CROSSES 00:00)'],
    [''],
    [tipped() ? 'TONIGHT · TIP: TRUE ODDS' : s.lastOdds && s.minute % 1440 < 720 ? `LAST NIGHT: EAST → ${S.WORLDS[s.lastOdds.east.world].name.replace('The ', '').toUpperCase()} (${s.lastOdds.east.p}%)` : 'TONIGHT · PUBLIC ODDS', '#9fd6ff'],
    [`EAST FIELDS:   ${pct('east')}`, '#cfe8ff'],
    [`NORTH HOLLOW:  ${pct('north')}`, '#cfe8ff'],
    [''],
    [`WEST CUT TO EMBERLINE: ${s.tunnel ? 'RUNNING' : 'SUSPENDED'} · ${S.tunnelForecast(s) >= 100 ? 'SCHEDULED' : `HOLDS TONIGHT ${S.tunnelForecast(s)}%`}`, s.tunnel ? '#9fe39a' : '#ff8a6a'],
    [Soc.pointsFault(s) ? 'YARD POINTS JAMMED · REPAIR PAYS ₥3.00' : '', '#ff8a6a'],
    [tr ? `TRADER IN ${S.ZONES[tr.zone].name.toUpperCase()} UNTIL MIDNIGHT` : s.shortage ? `SHORTAGE AT CEDAR MARKET: ${S.item(s.shortage).name.toUpperCase()}` : '', tr ? '#ff9ad5' : '#ffd27a'],
  ]);
}

// --- loop -------------------------------------------------------------------------------
const clockT = new THREE.Clock(), governor = new QualityGovernor(20, 30, 0.125, 17.5); // hold 50+ fps; 60 Hz frames (16.7 ms) count as fast
const prof = {sim: 0, scene: 0, render: 0, n: 0, calls: 0, tris: 0}; // frame-time split, read by scripts/perf.mjs
// F3: frame-rate readout, so players can check speed on their own machine (quality q is the governor's 0..1 level)
const fps = Object.assign(document.createElement('div'), {id: 'fps', hidden: true}); document.body.append(fps);
let fpsFrames = 0, fpsWorst = 0, fpsAt = performance.now();
function fpsTick(ms: number) {
  fpsFrames++; fpsWorst = Math.max(fpsWorst, ms);
  const now = performance.now();
  if (fps.hidden || now - fpsAt < 500) return;
  fps.textContent = `${Math.round(fpsFrames * 1000 / (now - fpsAt))} fps · worst ${fpsWorst.toFixed(0)} ms\nquality ${governor.q.toFixed(2)} · ${prof.calls} draws`;
  fpsFrames = 0; fpsWorst = 0; fpsAt = now;
}
addEventListener('keydown', (e) => { if (e.code === 'F3') { fps.hidden = !fps.hidden; e.preventDefault(); } });
function frame() {
  requestAnimationFrame(frame);
  const real = clockT.getDelta(), dt = Math.min(real, 0.05);
  if (!s) return;
  const t0 = performance.now();
  if (!paused) {
    if (s.far.voyage) driveStep(dt); else if (riding) rideStep(); else movePlayer(dt);
    handle(S.tick(s, dt * S.GAME_MIN_PER_REAL_SEC * s.pace, ctxNow()));
  }
  const t1 = performance.now();
  const m = s.minute % 1440;
  shiftFx = (m > 1410 ? (m - 1410) / 30 : m < 30 ? 1 - m / 30 : 0) * (settings.calm ? 0.3 : 1); // PH146 reduced motion
  flash = Math.max(0, flash - real * 0.5);
  $('flash').style.opacity = String(flash);
  const [x, y, z] = s.pos, eye = new THREE.Vector3(x, y + (riding ? 1.25 : crouching ? 1.05 : EYE), z);
  camera.rotation.set(pitch, s.yaw, 0, 'YXZ');
  if (third) camera.position.copy(eye).add(new THREE.Vector3(0, 0.6, 3.6).applyEuler(camera.rotation));
  else camera.position.copy(eye);
  if (!s.far.voyage && drive) { drive.dispose(); drive = null; driveView = null; }
  if (driveView) { camera.position.copy(driveView.cam); camera.lookAt(driveView.target); }
  if (shiftFx > 0.6) camera.position.add(new THREE.Vector3((Math.random() - 0.5) * 0.04, (Math.random() - 0.5) * 0.04, 0).multiplyScalar(shiftFx));
  body.visible = third; body.position.set(x, y + 0.85, z);
  crate.visible = s.carrying && !third;
  const rc = S.railcar(s.minute), tr = S.trader(s);
  const sh = S.shuttle(s.minute);
  world.update(s, camera.position, dt, shiftFx, rc.x, tr, s.tunnel ? sh.x : null);
  world.syncDoors(s); world.syncDrops(s.drops); world.syncFar(s);
  world.animateFar(F.farAt(x, z), performance.now() / 1000, real, camera.position);
  look!.setQuality(governor.frame(real * 1000));
  fpsTick(real * 1000);
  lamp.intensity = s.lampOn ? 14 : 0;
  people.calm = settings.calm; people.update(s); fauna.update(s); grass.update(s.pos[0], s.pos[2], s.pos[0] < 500 && s.pos[2] < 1000); world.setFlood(B.flood(s.seed, s.minute)); world.setPoints(Soc.pointsFault(s));
  updateGuide(s, camera, !!riding, height);
  const t = !paused && !riding && lookTarget(), l = t ? label(t) : '';
  $('prompt').textContent = riding ? (veh(riding).at ? `E · Step off   Z · Wait for departure · ${railStatus()}` : '') : l ? `E · ${l}` : '';
  $('fade').style.opacity = inTunnel ? '0.92' : '0';
  if (s.far.voyage) $('prompt').textContent = drivePrompt();
  if (audio) {
    const c = ctxNow(), inValley = x < 500 && z < 235;
    audio.update({
      world: c.world, hour: m / 60, indoors: c.indoors && !s.far.voyage, raining: S.raining(s.seed, s.minute), shift: shiftFx,
      nearWater: inValley ? Math.max(0, 1 - Math.abs(x - riverX(z)) / 40) : 0,
      rail: riding && !veh(riding).at ? 0.35 : !rc.at ? Math.max(0, 0.25 - Math.abs(rc.x - x) / 200) : 0,
      engine: drive ? F.FAR[drive.w].mode : null, throttle: driveView?.throttle ?? 0,
    }, real);
  }
  const tick = Math.floor(performance.now() / 250);
  if (tick !== lastHud) { lastHud = tick; hud(); }
  const bm = Math.floor(s.minute / 5);
  if (bm !== lastBoard) { lastBoard = bm; drawBoard(); }
  const t2 = performance.now();
  look!.render(real, world.exposure);
  prof.sim += t1 - t0; prof.scene += t2 - t1; prof.render += performance.now() - t2; prof.n++;
  prof.calls = renderer.info.render.calls; prof.tris = renderer.info.render.triangles; renderer.info.reset(); // whole frame, all passes
}

function start(state: State) {
  s = state;
  if (!world || world.seed !== s.seed) {
    world?.scene.clear();
    world = new World(s.seed); look?.dispose(); look = new Look(renderer, world, camera); world.scene.add(body, camera); people = new People(world); fauna = new Fauna(world.scene); grass = new Grass(world.scene, height, world.grassy);
    look.precompile();
  }
  world.setZones(s.zones, s.history.length);
  vel.set(0, 0, 0); riding = s.flags.riding ? 'railcar' : s.flags.rideShuttle ? 'shuttle' : null; lastBeat = beatAt(s.minute)[1];
  $('start').hidden = true; $('hud').hidden = false; closePanel();
  save();
}

// --- input ------------------------------------------------------------------------------
addEventListener('keydown', (e) => {
  if (!s || $('start').hidden === false) return;
  if (e.code === 'Escape' || e.code === 'KeyP') { $('panel').hidden ? pausePanel() : closePanel(); return; }
  if (rebinding) { settings.keys[rebinding] = e.code; rebinding = null; saveSettings(); settingsPanel(); e.preventDefault(); return; }
  if (!$('panel').hidden) { if (is(e, 'inventory') || is(e, 'journal') || is(e, 'map') || is(e, 'interact') || e.code === 'Tab') { closePanel(); e.preventDefault(); } return; }
  keys.add(e.code);
  if (is(e, 'interact')) interact();
  if (is(e, 'wait')) wait();
  if (is(e, 'inventory') || e.code === 'Tab') { e.preventDefault(); invPanel(); }
  if (is(e, 'journal')) journalPanel();
  if (is(e, 'map')) mapPanel();
  if (is(e, 'camera')) third = !third;
  if (is(e, 'lamp')) { if (s.inv.lamp) log(S.use(s, 'lamp', ctxNow())); else log('You have no lamp. Cedar Market sells them.'); }
  if (is(e, 'pace')) { s.pace = s.pace === 1 ? 5 : s.pace === 5 ? 20 : 1; log(`Pace ${s.pace}× (canon is 1×).`); }
  if (e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
canvas.addEventListener('click', () => { initAudio(); if (!paused) canvas.requestPointerLock?.()?.catch?.(() => {}); });
addEventListener('mousemove', (e) => {
  if (paused || !(document.pointerLockElement === canvas || e.buttons & 1)) return;
  const k = 0.0024 * settings.sens;
  s.yaw -= e.movementX * k; pitch = Math.max(-1.45, Math.min(1.45, pitch - e.movementY * k * (settings.invertY ? -1 : 1)));
});

// --- start screen: six featured passengers (GD-06), any of 80 on request --------------------
const FEATURED = ['P045', 'P002', 'P006', 'P059', 'P052', 'P068'];
let seed = (Date.now() % 1e9) | 0, showAll = false;
function startScreen() {
  const pool = showAll ? S.PASSENGERS.filter((p) => !S.TOWNSFOLK.includes(p.id)) : S.PASSENGERS.filter((p) => FEATURED.includes(p.id));
  const saved = storedSave();
  $('choices').innerHTML = pool.map((p) => {
    const knows = p.relationships.map((r) => passenger(r).name.split(' ')[0]).join(', ');
    return `<button class="card" data-p="${p.id}"><b>${esc(p.name)}</b>, ${p.age}<br><span>${esc(p.occupation)}</span><br><small>Wants to ${esc(p.immediateGoal)}. Knows ${esc(knows)}.</small></button>`;
  }).join('')
    + `<p>${saved ? '<button data-a="continue">Continue saved game</button> ' : ''}<button data-a="all">${showAll ? 'Featured passengers' : 'Show all passengers'}</button> <button data-a="import">Import save</button></p>`;
}
$('choices').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button'); if (!b) return;
  initAudio();
  if (b.dataset.p) {
    start(S.newGame(seed, b.dataset.p));
    banner('16:37 · Greyhaven Central', `You are ${passenger(s.pid).name}. The train will not go on.`);
    log('Click to look around. WASD to move. Step off through the open door.');
  }
  else if (b.dataset.a === 'all') { showAll = !showAll; startScreen(); }
  else if (b.dataset.a === 'continue') {
    try { load(storedSave()!); }
    catch (e) {   // PH144: a damaged save falls back to the last good one, never to nothing
      let bk: string | null = null; try { bk = localStorage.getItem(SAVE + '.backup'); } catch { /* ignore */ }
      if (bk && Sv.parse(bk).ok) { load(bk); log('Your latest save was damaged, so the previous good save was loaded.'); } else { b.textContent = String(e).replace(/^Error: /, ''); }
    }
  }
  else if (b.dataset.a === 'import') importSave();
});
startScreen();
frame();
Object.assign(window, {__elsewhere: {get s() { return s; }, get drive() { return drive; }, get world() { return world; }, get look() { return look; }, get people() { return people; }, renderer, prof, governor, S, F, start, handle, ctxNow, interact, perform, wait, run, board, objective: () => objective(s), closePanel, save}});
