// SLEEPWALKER greybox: draws the rules in rules.ts with Three.js and turns input into ticks.
// Drawing only: everything here reads game state and never changes the rules' outcome.
import * as THREE from 'three';
import * as R from './rules';
import {Sfx} from './sfx';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = $<HTMLCanvasElement>('scene');
const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
const CAM = new THREE.Vector3(R.W / 2, 15.5, R.H / 2 + 9.5), LOOK = new THREE.Vector3(R.W / 2, 0, R.H / 2 + 0.6);
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(4, 10, 6); scene.add(sun);
const amb = new THREE.HemisphereLight(0xffffff, 0x404050, 1.2); scene.add(amb);
const sfx = new Sfx();

// ---- palette: you cyan, body pale gold, nightmares magenta/white, hazards red ----
const C = {
  dayFloor: 0xc9b089, dayWall: 0xe9e2d4, dayBg: 0xf4ead8, dreamFloor: 0x1d1530, dreamBg: 0x0c0818, ghost: 0xb9a6ff,
  me: 0x4ff0ff, body: 0xffe2a8, bill: 0xf6efe0, wardrobe: 0x3a1d4d, eye: 0xff3fa4, hazard: 0xff3b3b, rugDay: 0xb2473e, rugDream: 0x4a3420, locked: 0x8a5cff,
};
const mat = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.85, ...extra});
const box = (w: number, h: number, d: number, m: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number): T => (o.position.set(x, y, z), o);

// ---- state ----
type Mode = 'title' | 'day' | 'night' | 'report' | 'end';
let mode: Mode = 'title', run = R.newRun((Date.now() % 100000) + 1), night: R.Night | null = null;
let paused = false, slow = false, shake = 0, hover: {x: number; y: number} | null = null;
const keys = new Set<string>(), edge = {swing: false, dash: false, lucid: false};
let mouseBlock = false, aim = 0;

// ---- the house mesh, rebuilt when the mode or prep changes ----
let house = new THREE.Group();
function buildHouse(dream: boolean) {
  scene.remove(house); house = new THREE.Group(); scene.add(house);
  const p = run.prep;
  scene.background = new THREE.Color(dream ? C.dreamBg : C.dayBg);
  scene.fog = dream ? new THREE.Fog(C.dreamBg, 14, 34) : null;
  amb.intensity = dream ? 0.5 : 1.2; sun.intensity = dream ? 0.5 : 2.2; amb.color.set(dream ? 0x9a7cff : 0xffffff);
  const floorM = mat(dream ? C.dreamFloor : C.dayFloor), wallM = mat(C.dayWall), ghostM = new THREE.LineBasicMaterial({color: C.ghost, transparent: true, opacity: 0.3});
  const ghost = (m: THREE.Mesh) => { const l = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), ghostM); l.position.copy(m.position); house.add(l); };
  const solidOrGhost = (m: THREE.Mesh) => (dream ? ghost(m) : house.add(m));
  for (let y = 0; y < R.H; y++) for (let x = 0; x < R.W; x++) {
    const t = R.tileAt(x, y), cx = x + 0.5, cz = y + 0.5, k = R.key(x, y);
    if (t !== '#' && t !== 'f') { const f = box(0.98, 0.04, 0.98, floorM); at(f, cx, -0.02, cz); house.add(f); }
    if (t === '#') solidOrGhost(at(box(1, 1.1, 1, wallM), cx, 0.55, cz));
    if (t === 't') solidOrGhost(at(box(0.9, 0.7, 0.9, mat(0x8c6a4a)), cx, 0.35, cz));
    if (t === 'd') {
      const locked = p.locked.includes(k);
      if (locked) house.add(at(box(1, 1.1, 1, dream ? mat(C.locked, {emissive: C.locked, emissiveIntensity: 0.6}) : mat(0x6b4a2b)), cx, 0.55, cz));
      else if (!dream) house.add(at(box(0.96, 0.02, 0.96, mat(0xa58358)), cx, 0.01, cz));
    }
    if (t === 's') { // stairs: a dark well with steps going down
      const well = at(box(0.98, 0.05, 0.98, mat(dream ? 0x050308 : 0x3a2c20)), cx, -0.01, cz); house.add(well);
      for (let i = 0; i < 3; i++) house.add(at(box(0.98, 0.03, 0.12, mat(dream ? 0x2a1f40 : 0x8c6a4a)), cx, 0.02, y + 0.15 + i * 0.33));
      if (p.pillows) house.add(at(box(0.7, 0.18, 0.5, mat(0xf5f2ff)), cx, 0.12, cz));
    }
    if (t === 'k') house.add(at(box(0.95, 0.9, 0.95, mat(0x6d7178, {emissive: 0xff5a1a, emissiveIntensity: dream ? 0.5 : 0.15})), cx, 0.45, cz));
    if (t === 'h') house.add(at(box(0.95, 0.8, 0.95, mat(0x5a2c22, {emissive: 0xff7a1a, emissiveIntensity: dream ? 0.7 : 0.3})), cx, 0.4, cz));
    if (t === 'f') house.add(at(box(0.9, 1.1, 0.25, mat(dream ? 0x1a3a2a : 0x2f6a4a, {emissive: dream ? 0x2aff8a : 0, emissiveIntensity: 0.25})), cx, 0.55, y + 0.15));
    if (t === 'b') house.add(at(box(1.9, 0.35, 0.95, mat(dream ? 0x3d3460 : 0xe8ecff)), cx + 0.5, 0.18, cz));
    if (t === 'c' && R.tileAt(x, y - 1) !== 'c') house.add(at(box(0.95, 0.45, 1.9, mat(dream ? 0x3a2a30 : 0x8a5a4a)), cx, 0.22, cz + 0.5));
    if (p.rugs.includes(k)) house.add(at(box(0.94, 0.03, 0.94, mat(dream ? C.rugDream : C.rugDay)), cx, 0.02, cz));
    if (R.HAZARD[t]) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.44, 32), new THREE.MeshBasicMaterial({color: C.hazard, transparent: true, opacity: 0.8}));
      ring.rotation.x = -Math.PI / 2; at(ring, cx, 0.06, t === 'f' ? y + 0.25 : cz); ring.userData.hazard = true;
      house.add(ring);
    }
  }
}

// ---- moving things ----
const meM = mat(C.me, {emissive: C.me, emissiveIntensity: 0.6});
const meMesh = new THREE.Group();
meMesh.add(at(new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.45, 4, 10), meM), 0, 0.45, 0));
const nose = at(box(0.12, 0.12, 0.4, meM), 0, 0.55, 0.3); meMesh.add(nose);
const shield = at(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 6, 24, Math.PI), new THREE.MeshBasicMaterial({color: 0xffffff})), 0, 0.45, 0); meMesh.add(shield);
const bodyMesh = new THREE.Group();
bodyMesh.add(at(new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.5, 4, 10), mat(C.body, {emissive: C.body, emissiveIntensity: 0.35, transparent: true, opacity: 0.85})), 0, 0.25, 0));
bodyMesh.children[0]!.rotation.x = Math.PI / 2;
const bodyGlow = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24), new THREE.MeshBasicMaterial({color: C.body, transparent: true, opacity: 0.25}));
bodyGlow.rotation.x = -Math.PI / 2; bodyGlow.position.y = 0.03; bodyMesh.add(bodyGlow);
const arrow = new THREE.Group(); // where the next hit would push the body
arrow.add(at(box(0.12, 0.04, 0.5, new THREE.MeshBasicMaterial({color: 0xffffff})), 0, 0.08, 0.25));
const head = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.35, 3), new THREE.MeshBasicMaterial({color: 0xffffff})); head.rotation.x = Math.PI / 2; at(head, 0, 0.08, 0.6); arrow.add(head);
const target = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.96), new THREE.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0.25}));
target.rotation.x = -Math.PI / 2;
const swingArc = new THREE.Mesh(new THREE.RingGeometry(0.35, R.TUNE.SWING_RANGE, 24, 1, -R.TUNE.SWING_ARC / 2, R.TUNE.SWING_ARC), new THREE.MeshBasicMaterial({color: 0xfff6b0, transparent: true, opacity: 0.6, side: THREE.DoubleSide}));
swingArc.rotation.x = -Math.PI / 2;
const drift = new THREE.Group(), hoverTile = target.clone(); hoverTile.material = new THREE.MeshBasicMaterial({color: 0x2266ff, transparent: true, opacity: 0.3});
scene.add(meMesh, bodyMesh, arrow, target, swingArc, drift, hoverTile);

const enemyMeshes = new Map<number, THREE.Group>();
function enemyMesh(e: R.Enemy): THREE.Group {
  let g = enemyMeshes.get(e.id);
  if (g) return g;
  g = new THREE.Group();
  if (e.kind === 'bill') {
    const paper = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.1, 3), mat(C.bill, {emissive: 0xff9ad8, emissiveIntensity: 0.25}));
    paper.position.y = 0.7; g.add(paper);
  } else {
    g.add(at(box(0.9, 1.8, 0.6, mat(C.wardrobe)), 0, 0.9, 0));
    for (const s of [-0.18, 0.18]) g.add(at(box(0.12, 0.08, 0.05, new THREE.MeshBasicMaterial({color: C.eye})), s, 1.45, 0.31));
  }
  const tele = new THREE.Mesh(e.kind === 'bill' ? new THREE.PlaneGeometry(0.18, 1) : new THREE.RingGeometry(R.TUNE.WARDROBE.radius - 0.08, R.TUNE.WARDROBE.radius, 40),
    new THREE.MeshBasicMaterial({color: C.eye, transparent: true, opacity: 0.6, side: THREE.DoubleSide}));
  tele.rotation.x = -Math.PI / 2; tele.position.y = 0.05; tele.name = 'tele'; g.add(tele);
  scene.add(g); enemyMeshes.set(e.id, g); return g;
}
const teethPool: THREE.Group[] = [];
function toothMesh(i: number) {
  if (!teethPool[i]) {
    const g = new THREE.Group();
    const sh = new THREE.Mesh(new THREE.CircleGeometry(R.TUNE.TOOTH.radius, 24), new THREE.MeshBasicMaterial({color: 0x000000, transparent: true, opacity: 0.5}));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.04; g.add(sh);
    g.add(at(box(0.22, 0.32, 0.22, mat(0xfffdf0, {emissive: 0xffffff, emissiveIntensity: 0.3})), 0, 3, 0));
    scene.add(g); teethPool[i] = g;
  }
  return teethPool[i];
}

// ---- body slide animation (drawing only) ----
const bodyDraw = {x: 0, y: 0, fx: 0, fy: 0, t: 1};
function syncBody(snapNow = false) {
  const b = night ? night.body : {x: R.BEDS[run.bed].x, y: R.BEDS[run.bed].y};
  if (snapNow) { Object.assign(bodyDraw, {x: b.x, y: b.y, fx: b.x, fy: b.y, t: 1}); return; }
  if (b.x !== bodyDraw.x || b.y !== bodyDraw.y) { const k = Math.min(1, bodyDraw.t); bodyDraw.fx += (bodyDraw.x - bodyDraw.fx) * k; bodyDraw.fy += (bodyDraw.y - bodyDraw.fy) * k; bodyDraw.x = b.x; bodyDraw.y = b.y; bodyDraw.t = 0; }
}

function drawDrift(from: {x: number; y: number}, prep: R.Prep, faint: boolean) {
  drift.clear();
  const onRug = prep.rugs.includes(R.key(from.x, from.y));
  const path = R.driftPath(prep, from);
  path.forEach((p, i) => {
    const last = i === path.length - 1;
    const dot = new THREE.Mesh(new THREE.CircleGeometry(last ? 0.22 : 0.13, 12), new THREE.MeshBasicMaterial({color: last ? C.hazard : (mode === 'day' ? 0x6a2fd0 : C.ghost), transparent: true, opacity: faint || onRug ? 0.4 : 1}));
    dot.rotation.x = -Math.PI / 2; at(dot, p.x + 0.5, 0.07, p.y + 0.5); drift.add(dot);
  });
}

// ---- HUD and screens ----
function toast(text: string, ms = 2200) {
  const t = $('toast'); t.textContent = text; t.classList.add('show');
  clearTimeout((toast as any).h); (toast as any).h = setTimeout(() => t.classList.remove('show'), ms);
}
function show(id: string | null) { for (const s of ['title', 'report', 'end', 'pause']) $(s).hidden = s !== id; }
function pips(n: number, max: number, on: string, off = '·') { return on.repeat(n) + off.repeat(Math.max(0, max - n)); }
function statusLine() { return `Night ${Math.min(run.night + 1, R.NIGHTS)} of ${R.NIGHTS} · Injuries ${pips(run.injuries, R.TUNE.MAX_INJURIES, '✚')} · Sleep debt ${pips(run.debt, R.TUNE.MAX_DEBT, '●')}`; }

function renderDayPanel() {
  const p = run.prep, el = $('day');
  const doorBtns = R.DOORS.map((d, i) => `<button data-a="lock" data-i="${i}" class="${p.locked.includes(R.key(d.x, d.y)) ? 'on' : ''}">🔒 Lock ${d.name}<b>1</b></button>`).join('');
  el.innerHTML = `
    <h2>Day ${run.night + 1}</h2>
    <p class="dim">${statusLine()}</p>
    <p class="pts">${pips(run.points, R.TUNE.PREP_POINTS, '◆', '◇')} ${run.points} prep point${run.points === 1 ? '' : 's'} left</p>
    <div class="list">
      ${doorBtns}
      <button data-a="pillows" class="${p.pillows ? 'on' : ''}">🛏 Pillows on the stairs (a fall hurts less)<b>1</b></button>
      <button data-a="tend" ${run.injuries && run.points >= 2 ? '' : 'disabled'}>🩹 Tend an injury<b>2</b></button>
    </div>
    <p class="dim">Click a floor tile to lay a rug (<b>1</b>). A rug catches your body and stops it sleepwalking, but it's mud in the dream. Click a door to lock it: in the dream it's a wall.</p>
    <p>Sleep in the:</p>
    <div class="beds">${(Object.keys(R.BEDS) as R.Bed[]).map((b) => `<button data-bed="${b}" class="${run.bed === b ? 'on' : ''}">${R.BEDS[b].name}</button>`).join('')}</div>
    <p class="dim">The dotted line is where your body will sleepwalk. The red dot is where it ends up.</p>
    <button class="go" id="sleep">Go to sleep</button>`;
  el.querySelectorAll<HTMLButtonElement>('button[data-a]').forEach((b) => b.onclick = () => {
    const a = b.dataset.a!;
    const ok = R.prep(run, a === 'lock' ? {kind: 'lock', door: Number(b.dataset.i)} : {kind: a as 'pillows' | 'tend'});
    sfx.ui(ok); refreshDay();
  });
  el.querySelectorAll<HTMLButtonElement>('button[data-bed]').forEach((b) => b.onclick = () => { run.bed = b.dataset.bed as R.Bed; sfx.ui(true); refreshDay(); });
  $('sleep').onclick = startNight;
}
function refreshDay() { resize(); buildHouse(false); syncBody(true); drawDrift(R.BEDS[run.bed], run.prep, false); renderDayPanel(); }

function startDay() {
  mode = 'day'; night = null; document.body.classList.add('day'); show(null); $('day').hidden = false; $('hud').hidden = true;
  for (const g of enemyMeshes.values()) scene.remove(g); enemyMeshes.clear();
  for (const g of teethPool) g.visible = false;
  meMesh.visible = false; arrow.visible = false; target.visible = false; swingArc.visible = false;
  refreshDay();
  if (run.night === 0) toast('By day you prepare the house. Tonight, every hit you take shoves your sleeping body one step.', 6000);
}
function startNight() {
  night = R.startNight(run); mode = 'night'; document.body.classList.remove('day'); $('day').hidden = true; $('hud').hidden = false; hoverTile.visible = false;
  resize(); buildHouse(true); syncBody(true); meMesh.visible = true; sfx.unlock(); sfx.night(true);
  const hint = [
    'WASD move · Click swing · Space dash · Right-click (or Shift) block · tap block just before a hit to parry · E spends lucidity',
    'Tonight: the Wardrobe. Its slam shoves your body three steps. Dash out of the ring.',
    'Tonight: Tooth Rain. A tooth shoves your body the way YOU were moving.',
  ][run.night];
  $('hint').textContent = hint ?? ''; $('hint').classList.add('show'); setTimeout(() => $('hint').classList.remove('show'), run.night === 0 ? 14000 : 7000);
  toast('Keep your body (the gold glow) off the stairs, the stove, the hearth and the front door until the alarm.', 5000);
}
function finishNight() {
  const n = night!, rep = R.endNight(run, n);
  sfx.night(false); mode = 'report';
  $('report-title').textContent = rep.title;
  $('report-body').innerHTML = rep.lines.map((l) => `<p>${l}</p>`).join('') + `<p class="dim">${statusLine()}</p>`;
  if (run.over) {
    const won = run.injuries < R.TUNE.MAX_INJURIES;
    $('end-body').innerHTML = `<h2>${won ? 'Three nights.' : 'You woke up in hospital.'}</h2>
      <p>${won ? `You slept through ${run.clean} of ${R.NIGHTS} nights.` : 'Too many injuries. The house wins this time.'}</p>
      ${run.clean === R.NIGHTS ? '<p class="tag">The bills, the coat, the teeth. Tomorrow you tell Mum about the dreams.</p>' : '<p class="dim">Each clean night reveals a clue about what is causing the nightmares.</p>'}`;
    show('report'); $('next').textContent = 'See how it ended';
    $('next').onclick = () => show('end');
  } else { show('report'); $('next').textContent = `Wake up (Day ${run.night + 1})`; $('next').onclick = startDay; }
}

// ---- input ----
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'escape' && mode === 'night') { paused = !paused; show(paused ? 'pause' : null); return; }
  if (!keys.has(k)) { if (k === ' ') edge.dash = true; if (k === 'e') edge.lucid = true; if (k === 'j') edge.swing = true; }
  keys.add(k); if (k === ' ') e.preventDefault();
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => { keys.clear(); mouseBlock = false; });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), mouse = new THREE.Vector2(), hit = new THREE.Vector3();
function groundAt(e: PointerEvent) {
  mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, camera); return ray.ray.intersectPlane(ground, hit) ? hit : null;
}
canvas.addEventListener('pointermove', (e) => {
  const g = groundAt(e); if (!g) return;
  if (night) aim = Math.atan2(g.z - night.me.y, g.x - night.me.x);
  hover = {x: Math.floor(g.x), y: Math.floor(g.z)};
});
canvas.addEventListener('pointerdown', (e) => {
  sfx.unlock();
  if (mode === 'night') { if (e.button === 0) edge.swing = true; if (e.button === 2) mouseBlock = true; return; }
  if (mode !== 'day') return;
  const g = groundAt(e); if (!g) return;
  const x = Math.floor(g.x), y = Math.floor(g.z), t = R.tileAt(x, y);
  const door = R.DOORS.findIndex((d) => d.x === x && d.y === y);
  const ok = door >= 0 ? R.prep(run, {kind: 'lock', door}) : t === '.' ? R.prep(run, {kind: 'rug', x, y}) : false;
  sfx.ui(ok); if (ok) refreshDay(); else if (t === '.') toast('No prep points left. Click a rug or lock to undo it.');
});
addEventListener('pointerup', (e) => { if (e.button === 2) mouseBlock = false; });
function readInput(): R.Input {
  const k = (a: string, b: string) => keys.has(a) || keys.has(b);
  const inp = {mx: (k('d', 'arrowright') ? 1 : 0) - (k('a', 'arrowleft') ? 1 : 0), my: (k('s', 'arrowdown') ? 1 : 0) - (k('w', 'arrowup') ? 1 : 0), aim,
    swing: edge.swing, dash: edge.dash, block: mouseBlock || keys.has('shift') || keys.has('k'), lucid: edge.lucid};
  edge.swing = edge.dash = edge.lucid = false;
  return inp;
}

// ---- reacting to rule events with sound, shake and toasts ----
let lastWarn = 0;
function react(n: R.Night) {
  for (const f of n.fx) {
    sfx.play(f.kind, f.heavy);
    if (f.kind === 'hit' || f.kind === 'block') shake = Math.max(shake, f.heavy ? 0.9 : 0.45);
    if (f.kind === 'slam') shake = Math.max(shake, 0.5);
    if (f.kind === 'push' && n.t - lastWarn > 4) { lastWarn = n.t; toast('Your body was shoved!', 1200); }
    if (f.kind === 'drift' && n.t - lastWarn > 4) { lastWarn = n.t; toast('Your body sleepwalks toward danger…', 1600); }
    if (f.kind === 'rug') toast('The rug caught you.', 1400);
    if (f.kind === 'bump') toast('Bumped a wall. Safe.', 900);
    if (f.kind === 'parry') toast('Parry! +lucidity', 900);
    if (f.kind === 'lucid') toast('You will your body back toward bed.', 1400);
  }
}

// ---- drawing ----
function draw(dt: number, now: number) {
  syncBody(); bodyDraw.t += dt / R.TUNE.BODY_STEP_TIME;
  const k = Math.min(1, bodyDraw.t), bx = bodyDraw.fx + (bodyDraw.x - bodyDraw.fx) * k, by = bodyDraw.fy + (bodyDraw.y - bodyDraw.fy) * k;
  const onBed = 'bc'.includes(R.tileAt(Math.round(bx), Math.round(by)));
  bodyMesh.position.set(bx + 0.5, onBed ? 0.36 : 0, by + 0.5); // lie on top of the bed, not inside it
  bodyGlow.scale.setScalar(1 + Math.sin(now * 3) * 0.1);
  house.children.forEach((c) => { if (c.userData.hazard) ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.5 + Math.sin(now * 5) * 0.3; });
  if (mode === 'day') {
    hoverTile.visible = !!hover && (R.tileAt(hover.x, hover.y) === '.' || R.tileAt(hover.x, hover.y) === 'd');
    if (hover) hoverTile.position.set(hover.x + 0.5, 0.06, hover.y + 0.5);
  }
  const n = night;
  if (n) {
    const me = n.me;
    meMesh.position.set(me.x, 0, me.y); meMesh.rotation.y = -me.aim + Math.PI / 2;
    meM.emissiveIntensity = me.iframes > 0 ? 1.6 : 0.6; shield.visible = me.blocking;
    swingArc.visible = me.swingT > 0; swingArc.position.set(me.x, 0.08, me.y); swingArc.rotation.z = -me.aim;
    const seen = new Set<number>();
    for (const e of n.enemies) {
      const g = enemyMesh(e); seen.add(e.id);
      g.position.set(e.x, e.kind === 'bill' ? Math.sin(now * 8 + e.id) * 0.08 : 0, e.y);
      if (e.kind === 'bill') g.children[0]!.rotation.y = e.state === 'dive' ? Math.atan2(e.dx, e.dy) : now * 4 + e.id;
      if (e.kind === 'wardrobe') g.children[0]!.scale.y = e.state === 'windup' ? 1 + (1 - e.t / R.TUNE.WARDROBE.windup) * 0.2 : 1;
      const tele = g.getObjectByName('tele') as THREE.Mesh;
      tele.visible = e.state === 'windup' || e.state === 'stun';
      (tele.material as THREE.MeshBasicMaterial).color.set(e.state === 'stun' ? 0x88ffee : C.eye);
      if (e.kind === 'bill') { tele.position.set(e.dx * 1.4, 0.05, e.dy * 1.4); tele.scale.set(1, 2.8, 1); tele.rotation.z = Math.atan2(-e.dx, -e.dy); }
      else if (e.state === 'windup') tele.scale.setScalar(0.3 + 0.7 * (1 - e.t / R.TUNE.WARDROBE.windup));
    }
    for (const [id, g] of enemyMeshes) if (!seen.has(id)) { scene.remove(g); enemyMeshes.delete(id); }
    teethPool.forEach((g) => (g.visible = false));
    n.teeth.forEach((th, i) => {
      const g = toothMesh(i); g.visible = true; g.position.set(th.x, 0, th.y);
      g.children[0]!.scale.setScalar(1.2 - th.t * 0.7); g.children[1]!.position.y = Math.max(0.2, th.t * 4);
    });
    // where the next hit would push the body, and whether that tile is a hazard
    const np = R.nextPush(n);
    arrow.visible = target.visible = !!np;
    if (np) {
      arrow.position.set(bx + 0.5, 0.1, by + 0.5); arrow.rotation.y = Math.atan2(np.dir[0], np.dir[1]);
      let tx = n.body.x, ty = n.body.y, danger = false;
      for (let i = 0; i < np.steps; i++) {
        const nx = tx + np.dir[0], ny = ty + np.dir[1], t = R.tileAt(nx, ny);
        if (R.solid(n.prep, nx, ny) && t !== 'f') break;
        tx = nx; ty = ny; if (R.HAZARD[t]) { danger = true; break; } if (n.prep.rugs.includes(R.key(nx, ny))) break;
      }
      target.position.set(tx + 0.5, 0.07, ty + 0.5);
      (target.material as THREE.MeshBasicMaterial).color.set(danger ? C.hazard : 0xffffff);
      (target.material as THREE.MeshBasicMaterial).opacity = danger ? 0.5 + Math.sin(now * 12) * 0.25 : 0.2;
      (head.material as THREE.MeshBasicMaterial).color.set(danger ? C.hazard : 0xffffff);
    }
    if (Math.floor(now * 4) % 2 === 0 || drift.children.length === 0) drawDrift(n.body, n.prep, true);
    // HUD
    $('time').style.width = `${(100 * n.t) / n.len}%`;
    $('hp').style.width = `${(100 * Math.max(0, me.hp)) / R.TUNE.HP_BASE}%`;
    $('hpcap').style.width = `${(100 * me.maxHp) / R.TUNE.HP_BASE}%`;
    $('luc').style.width = `${me.lucidity}%`;
    $('luc-label').textContent = me.lucidity >= R.TUNE.LUCIDITY_COST ? 'Lucid! Press E to pull your body toward bed' : 'Lucidity (parry or banish nightmares)';
    $('luc-label').classList.toggle('ready', me.lucidity >= R.TUNE.LUCIDITY_COST);
    $('status').textContent = statusLine();
    $('clock').textContent = `${Math.max(0, Math.ceil(n.len - n.t))} s to the alarm`;
  }
  shake *= Math.pow(0.02, dt);
  const s = shake * shake * 0.25;
  camera.position.set(CAM.x + (Math.random() - 0.5) * s, CAM.y, CAM.z + (Math.random() - 0.5) * s); camera.lookAt(LOOK);
  renderer.render(scene, camera);
}

function resize() {
  renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight;
  // by day the prep panel covers the right of the screen, so slide the picture left to keep the house clear
  const panel = mode === 'day' ? $('day').offsetWidth : 0;
  if (panel) camera.setViewOffset(innerWidth, innerHeight, panel / 2, 0, innerWidth, innerHeight); else camera.clearViewOffset();
  // keep the whole house in frame on narrow screens by backing the camera off
  const back = Math.max(1, 1.55 / ((innerWidth - panel) / innerHeight)); CAM.set(R.W / 2, 15.5 * back, R.H / 2 + 9.5 * back);
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

let acc = 0, last = performance.now();
function frame(nowMs: number) {
  const dt = Math.min(0.1, (nowMs - last) / 1000); last = nowMs;
  if (mode === 'night' && night && !paused) {
    acc += dt * (slow ? 0.75 : 1);
    while (acc >= R.DT && !night.outcome) { R.step(night, readInput()); react(night); acc -= R.DT; }
    if (night.outcome) { acc = 0; const n = night; setTimeout(() => { if (night === n) finishNight(); }, n.outcome!.kind === 'dawn' ? 600 : 1100); mode = 'report'; }
  }
  draw(dt, nowMs / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- buttons ----
$('play').onclick = () => { sfx.unlock(); startDay(); };
$('again').onclick = () => { run = R.newRun((Date.now() % 100000) + 1); startDay(); };
$('resume').onclick = () => { paused = false; show(null); };
const slowBtn = $('slow'), muteBtn = $('mute');
slowBtn.onclick = () => { slow = !slow; slowBtn.textContent = `Slow dream (assist): ${slow ? 'on' : 'off'}`; };
muteBtn.onclick = () => { sfx.muted = !sfx.muted; muteBtn.textContent = `Sound: ${sfx.muted ? 'off' : 'on'}`; };
buildHouse(false); syncBody(true);
(window as any).__sleepwalker = {R, get run() { return run; }, get night() { return night; }, get mode() { return mode; }};
