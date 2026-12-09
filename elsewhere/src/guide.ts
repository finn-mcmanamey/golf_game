// Onboarding overlays: objective tracker, on-screen waypoint, compass and map. Drawing only.
import * as THREE from 'three';
import * as S from './sim';
import {State} from './sim';
import {objective, Objective, Target} from './content';
import {npcPos} from './npc';
import {World, PALETTE, riverX} from './world';
import {TOWNSFOLK, EMBERFOLK} from './sim';

const $ = (id: string) => document.getElementById(id)!;
let shownTip = '', tipUntil = 0, lastHtml = '';

/** Resolve an objective target to a world position now. */
export function resolve(s: State, t: Target): {x: number; z: number} | null {
  if (!t) return null;
  if ('npc' in t) { const p = npcPos(s, t.npc); return p.inside ? null : {x: p.p[0], z: p.p[1]}; }
  if ('nearestNpc' in t) {
    let best: {x: number; z: number} | null = null, d = Infinity;
    for (const pid of [...TOWNSFOLK, ...EMBERFOLK]) {
      if (pid === s.pid) continue;
      const {p, inside} = npcPos(s, pid), dd = Math.hypot(p[0] - s.pos[0], p[1] - s.pos[2]);
      if (!inside && dd < d) { d = dd; best = {x: p[0], z: p[1]}; }
    }
    return best;
  }
  return t;
}

export function updateGuide(s: State, camera: THREE.PerspectiveCamera, riding: boolean, groundY: (x: number, z: number) => number) {
  const o = objective(s), at = riding ? null : resolve(s, o.target);
  // tracker: the objective, how far, and prologue progress
  const dist = at ? Math.round(Math.hypot(at.x - s.pos[0], at.z - s.pos[2])) : null;
  const html = `<small>${o.step ? `Getting started · step ${o.step} of 6` : 'Objective'}</small><b>${o.text}</b>${dist !== null ? `<span>${dist} m</span>` : ''}`;
  if (html !== lastHtml) { lastHtml = html; $('next').innerHTML = html; }
  // tutorial card: show the hint for a while whenever the objective changes
  if (o.id !== shownTip) { shownTip = o.id; tipUntil = performance.now() + (o.step ? 14000 : 7000); $('tip').textContent = o.hint; }
  $('tip').classList.toggle('show', performance.now() < tipUntil);
  // waypoint marker, clamped to the screen edge when off-screen
  const mk = $('marker');
  if (!at || (dist ?? 0) < 2.5) { mk.hidden = true; } else {
    mk.hidden = false;
    const v = new THREE.Vector3(at.x, groundY(at.x, at.z) + 2, at.z).project(camera);
    let x = v.z > 1 ? -v.x : v.x, y = v.z > 1 ? -v.y : v.y;
    const off = v.z > 1 || Math.abs(x) > 0.9 || Math.abs(y) > 0.82;
    if (off) { const a = Math.atan2(y, x); x = Math.cos(a) * 0.88; y = Math.sin(a) * 0.8; mk.style.setProperty('--rot', `${-a}rad`); }
    mk.style.left = `${(x * 0.5 + 0.5) * innerWidth}px`; mk.style.top = `${(-y * 0.5 + 0.5) * innerHeight}px`;
    mk.querySelector('span')!.textContent = `${dist} m`;
    mk.classList.toggle('edge', off);
  }
  drawCompass(s, at);
  return o;
}

function drawCompass(s: State, at: {x: number; z: number} | null) {
  const c = $('compass') as HTMLCanvasElement, g = c.getContext('2d')!, W = c.width, H = c.height;
  g.clearRect(0, 0, W, H);
  // heading in degrees, 0 = north (-z), clockwise
  const heading = ((-s.yaw * 180) / Math.PI + 360) % 360, span = 120;
  const px = (deg: number) => W / 2 + ((((deg - heading + 540) % 360) - 180) / span) * W;
  g.font = '600 13px system-ui'; g.textAlign = 'center'; g.fillStyle = '#e9e4d4';
  for (let d = 0; d < 360; d += 15) {
    const x = px(d); if (x < 0 || x > W) continue;
    const label = ({0: 'N', 90: 'E', 180: 'S', 270: 'W'} as Record<number, string>)[d];
    if (label) g.fillText(label, x, 17); else { g.fillRect(x, 10, 1, d % 45 ? 4 : 8); }
  }
  if (at) {
    const bearing = (Math.atan2(at.x - s.pos[0], -(at.z - s.pos[2])) * 180) / Math.PI;
    const x = Math.max(6, Math.min(W - 6, px((bearing + 360) % 360)));
    g.fillStyle = '#ffcf5a'; g.beginPath(); g.moveTo(x, 20); g.lineTo(x - 6, 27); g.lineTo(x + 6, 27); g.fill();
  }
}

/** Top-down map of the valley, zones coloured by the world they currently hold. */
export function drawMap(c: HTMLCanvasElement, s: State, world: World, o: Objective) {
  const g = c.getContext('2d')!, W = c.width, k = W / 460, X = (x: number) => (x + 230) * k, Z = (z: number) => (z + 230) * k;
  g.fillStyle = '#4c6634'; g.fillRect(0, 0, W, W);
  g.fillStyle = '#6b6a5c'; g.fillRect(X(-185), Z(-175), 70 * k, 70 * k); // quarry
  g.fillStyle = '#2f4a2c'; g.fillRect(X(-150), Z(120), 260 * k, 85 * k);   // woods
  g.fillStyle = '#5d7d3a'; g.fillRect(X(-100), Z(54), 48 * k, 44 * k);    // orchard
  for (const z of Object.keys(S.ZONES) as S.ZoneId[]) {
    const r = S.ZONES[z];
    g.fillStyle = `#${PALETTE[s.zones[z]].ground.toString(16).padStart(6, '0')}`; g.fillRect(X(r.minX), Z(r.minZ), (r.maxX - r.minX) * k, (r.maxZ - r.minZ) * k);
    g.strokeStyle = '#ffffff88'; g.setLineDash([5, 4]); g.strokeRect(X(r.minX), Z(r.minZ), (r.maxX - r.minX) * k, (r.maxZ - r.minZ) * k); g.setLineDash([]);
  }
  g.strokeStyle = '#4f7f95'; g.lineWidth = 5; g.beginPath();
  for (let z = -230; z <= 230; z += 10) (z === -230 ? g.moveTo : g.lineTo).call(g, X(riverX(z)), Z(z));
  g.stroke();
  g.strokeStyle = '#2a2a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(-214), Z(-10)); g.lineTo(X(201), Z(-10)); g.stroke();
  g.strokeStyle = '#3f3e3b'; g.lineWidth = 6; g.beginPath(); g.moveTo(X(-90), Z(27)); g.lineTo(X(90), Z(27)); g.stroke();
  g.fillStyle = '#b9a98a';
  for (const r of world.indoor) g.fillRect(X(r.minX), Z(r.minZ), (r.maxX - r.minX) * k, (r.maxZ - r.minZ) * k);
  const rc = S.railcar(s.minute); g.fillStyle = '#c0392b'; g.fillRect(X(rc.x - 7), Z(-11.5), 14 * k, 3 * k);
  const tr = S.trader(s); if (tr) dot(g, X(tr.x), Z(tr.z), '#ff9ad5', 6);
  for (const pid of Object.keys(s.stranded)) { const p = npcPos(s, pid).p; dot(g, X(p[0]), Z(p[1]), S.knows(s, pid) ? '#ffd65a' : '#f2f2f2', 4); }
  g.font = '600 12px system-ui'; g.fillStyle = '#fff'; g.textAlign = 'center';
  const labels: [string, number, number][] = [['Greyhaven Central', 0, 4], ['Cedar Market', 35, 12], ['Rowan Lodging', -20, 50], ['Freight yard', 72, -26], ['Orchard', -76, 104], ['Woods', -20, 165], ['North Quarry', -150, -180],
    ['River', -132, -60], [`East Fields · ${S.WORLDS[s.zones.east].name}`, 176, 66], [`North Hollow · ${S.WORLDS[s.zones.north].name}`, 0, -125], ['West Cut tunnel → Emberline', -170, -18], ['East Fields Halt', 178, 6]];
  for (const [t, x, z] of labels) { g.fillStyle = '#000a'; g.fillText(t, X(x) + 1, Z(z) + 1); g.fillStyle = '#fff'; g.fillText(t, X(x), Z(z)); }
  const at = resolve(s, o.target);
  if (at) { g.strokeStyle = '#ffcf5a'; g.lineWidth = 3; g.beginPath(); g.arc(X(at.x), Z(at.z), 9, 0, Math.PI * 2); g.stroke(); }
  // player arrow
  g.save(); g.translate(X(s.pos[0]), Z(s.pos[2])); g.rotate(-s.yaw);
  g.fillStyle = '#ffcf5a'; g.strokeStyle = '#000'; g.beginPath(); g.moveTo(0, -9); g.lineTo(6, 7); g.lineTo(0, 3); g.lineTo(-6, 7); g.closePath(); g.fill(); g.stroke(); g.restore();
}
const dot = (g: CanvasRenderingContext2D, x: number, y: number, c: string, r: number) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 1; g.stroke(); };
