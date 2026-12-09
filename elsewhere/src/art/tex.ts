// Procedural, seeded surface textures drawn on canvases at load: no image files, no licences, ~0 bytes.
// Each is a tiling detail map near mid-grey so vertex and material colours keep the palette (research §6).
import * as THREE from 'three';

const N = 256;
/** Tileable value noise with octaves, in 0..1. */
function fbm(seed: number, oct = 4, base = 8) {
  const out = new Float32Array(N * N);
  for (let o = 0, amp = 0.5, f = base; o < oct; o++, amp *= 0.5, f *= 2) {
    const g = new Float32Array(f * f);
    for (let i = 0; i < g.length; i++) g[i] = ((Math.sin(i * 12.9898 + seed * 78.233 + o * 37.7) * 43758.5453) % 1 + 1) % 1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const gx = (x / N) * f, gy = (y / N) * f, x0 = Math.floor(gx), y0 = Math.floor(gy), tx = gx - x0, ty = gy - y0;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const at = (a: number, b: number) => g[((b % f) * f + (a % f))]!;
      const v = at(x0, y0) * (1 - sx) * (1 - sy) + at(x0 + 1, y0) * sx * (1 - sy) + at(x0, y0 + 1) * (1 - sx) * sy + at(x0 + 1, y0 + 1) * sx * sy;
      out[y * N + x] = out[y * N + x]! + v * amp;
    }
  }
  return out;
}
type Painter = (g: CanvasRenderingContext2D, n: Float32Array) => void;
const cache = new Map<string, THREE.Texture>();
function make(key: string, seed: number, paint: Painter, repeat = 1, contrast = 90) {
  let t = cache.get(key);
  if (t) return t;
  const c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d')!, n = fbm(seed), img = g.createImageData(N, N);
  for (let i = 0; i < N * N; i++) { const v = 195 - contrast / 2 + n[i]! * contrast; img.data.set([v, v, v, 255], i * 4); }
  g.putImageData(img, 0, 0); paint(g, n);
  t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.repeat.set(repeat, repeat);
  cache.set(key, t); return t;
}
const rnd = (i: number) => ((Math.sin(i * 91.17) * 43758.5453) % 1 + 1) % 1;
/** Plaster: soft mottling with faint streaks below sills. */
export const plaster = () => make('plaster', 1, (g) => { g.globalAlpha = 0.06; for (let i = 0; i < 40; i++) { g.fillStyle = '#000'; g.fillRect(rnd(i) * N, rnd(i + 9) * N, 2, 20 + rnd(i + 3) * 60); } }, 1, 30);
/** Brick courses with mortar lines. */
export const brick = () => make('brick', 2, (g) => {
  g.globalAlpha = 0.35; g.fillStyle = '#3a2a22';
  for (let r = 0; r < 16; r++) { g.fillRect(0, r * 16, N, 2); for (let c = 0; c < 9; c++) g.fillRect(((c * 32 + (r % 2) * 16) % N), r * 16, 2, 16); }
  g.globalAlpha = 0.12; for (let i = 0; i < 120; i++) { g.fillStyle = rnd(i) < 0.5 ? '#000' : '#fff'; g.fillRect(Math.floor(rnd(i + 1) * 8) * 32, Math.floor(rnd(i + 2) * 16) * 16 + 2, 30, 14); }
});
/** Planks for doors, platforms and sleepers. */
export const planks = () => make('planks', 3, (g) => {
  g.globalAlpha = 0.4; g.fillStyle = '#2a1d14';
  for (let i = 0; i < 8; i++) g.fillRect(0, i * 32, N, 2);
  g.globalAlpha = 0.08; for (let i = 0; i < 200; i++) g.fillRect(rnd(i) * N, Math.floor(rnd(i + 5) * 8) * 32 + rnd(i + 7) * 30, 30 + rnd(i + 2) * 80, 1);
});
/** Clay roof tiles in overlapping rows. */
export const tiles = () => make('tiles', 4, (g) => {
  g.globalAlpha = 0.45; g.fillStyle = '#1b1210';
  for (let r = 0; r < 12; r++) { g.fillRect(0, r * 21, N, 3); for (let c = 0; c < 12; c++) g.fillRect((c * 21 + (r % 2) * 10) % N, r * 21, 2, 21); }
});
/** Field grass: blade flecks over soil-tinted mottling. */
export const grass = () => make('grass', 5, (g) => {
  g.globalAlpha = 0.18;
  for (let i = 0; i < 2500; i++) { g.fillStyle = rnd(i) < 0.5 ? '#000' : '#fff'; const x = rnd(i + 1) * N, y = rnd(i + 2) * N; g.fillRect(x, y, 1, 3 + rnd(i + 3) * 5); }
}, 1, 55);
/** Rock: cracks and lichen-ish speckle. */
export const rock = () => make('rock', 6, (g) => {
  g.globalAlpha = 0.3; g.strokeStyle = '#000'; g.lineWidth = 1.2;
  for (let i = 0; i < 18; i++) { g.beginPath(); let x = rnd(i) * N, y = rnd(i + 4) * N; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd(i * 7 + k) - 0.5) * 40; y += (rnd(i * 5 + k) - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
});
/** Bark: vertical furrows. */
export const bark = () => make('bark', 7, (g) => { g.globalAlpha = 0.35; g.fillStyle = '#000'; for (let i = 0; i < 60; i++) g.fillRect(rnd(i) * N, 0, 1 + rnd(i + 1) * 3, N); });
/** Gravel ballast. */
export const gravel = () => make('gravel', 8, (g) => { g.globalAlpha = 0.5; for (let i = 0; i < 1800; i++) { g.fillStyle = rnd(i) < 0.5 ? '#222' : '#ddd'; g.beginPath(); g.arc(rnd(i + 1) * N, rnd(i + 2) * N, 1 + rnd(i + 3) * 2.5, 0, 7); g.fill(); } });
/** Painted metal with rust bloom. */
export const metal = () => make('metal', 9, (g) => { g.globalAlpha = 0.15; g.fillStyle = '#5a2a10'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(rnd(i) * N, rnd(i + 1) * N, 4 + rnd(i + 2) * 14, 0, 7); g.fill(); } });
