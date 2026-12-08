// Geometry helpers whose UVs are in world metres, so textures keep their scale on any size of mesh.
import * as THREE from 'three';

const TILE = 2; // metres per texture repeat
const boxes = new Map<string, THREE.BoxGeometry>();

/** Box of real size w×h×d with UVs scaled per face (BoxGeometry face order: ±x, ±y, ±z). */
export function boxUV(w: number, h: number, d: number) {
  const key = [w, h, d].map(v => v.toFixed(2)).join();
  let g = boxes.get(key);
  if (g) return g;
  g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv!, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let i = 0; i < uv.count; i++) { const [a, b] = dims[Math.floor(i / 4)] as [number, number]; uv.setXY(i, uv.getX(i) * a / TILE, uv.getY(i) * b / TILE); }
  boxes.set(key, g); return g;
}

/** Gable roof over a w×d footprint, ridge along the longer side, with eaves overhang. Origin at eaves centre. */
export function gableRoof(w: number, d: number, rise: number, over = 0.45) {
  const alongX = w >= d, L = (alongX ? w : d) / 2 + over, S = (alongX ? d : w) / 2 + over;
  const slope = Math.hypot(S, rise) / TILE, len = (2 * L) / TILE;
  const P = (u: number, y: number, v: number) => [u, y, v]; // built along x, rotated after (keeps winding)
  const pos: number[] = [], uvs: number[] = [];
  const quad = (a: number[], b: number[], c: number[], e: number[], uv: number[][]) => {
    for (const [p, t] of [[a, uv[0]], [b, uv[1]], [c, uv[2]], [a, uv[0]], [c, uv[2]], [e, uv[3]]] as const) { pos.push(...p!); uvs.push(...t!); }
  };
  quad(P(-L, 0, S), P(L, 0, S), P(L, rise, 0), P(-L, rise, 0), [[0, 0], [len, 0], [len, slope], [0, slope]]);
  quad(P(L, 0, -S), P(-L, 0, -S), P(-L, rise, 0), P(L, rise, 0), [[0, 0], [len, 0], [len, slope], [0, slope]]);
  for (const s of [-1, 1]) { // gable ends
    const tri = [P(s * L, 0, S * s), P(s * L, 0, -S * s), P(s * L, rise, 0)];
    for (const p of tri) pos.push(...p);
    uvs.push(0, 0, S / TILE * 2, 0, S / TILE, rise / TILE);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  if (!alongX) g.rotateY(Math.PI / 2);
  g.computeVertexNormals();
  return g;
}
