// PH014 — chunk visibility: frustum culling, portal visibility and instanced draw batching.
// Only visible chunks produce draws, so culled geometry is never submitted.

export interface Aabb {min: readonly [number, number, number]; max: readonly [number, number, number]}
export type Plane = [number, number, number, number];

/** Six normalised planes from a column-major view-projection matrix (Three.js / WebGL layout). */
export function frustumPlanes(m: ArrayLike<number>): Plane[] {
  const r = (i: number) => [m[i]!, m[4 + i]!, m[8 + i]!, m[12 + i]!];
  const [r0, r1, r2, r3] = [r(0), r(1), r(2), r(3)];
  const comb = (a: number[], s: number): Plane => {
    const p = r3!.map((v, k) => v + s * a[k]!) as Plane, n = Math.sqrt(p[0] ** 2 + p[1] ** 2 + p[2] ** 2);
    return p.map((v) => v / n) as Plane;
  };
  return [comb(r0!, 1), comb(r0!, -1), comb(r1!, 1), comb(r1!, -1), comb(r2!, 1), comb(r2!, -1)];
}

/** Conservative test: false only when the box is fully outside one plane. */
export const boxVisible = (planes: Plane[], b: Aabb) => planes.every(([a, c, e, d]) =>
  a * (a > 0 ? b.max[0] : b.min[0]) + c * (c > 0 ? b.max[1] : b.min[1]) + e * (e > 0 ? b.max[2] : b.min[2]) + d >= 0);

/** Portal graph for interiors (carriages, stations): cells connect through door/window portals. */
export interface Portal {to: string; box: Aabb}
export interface Cell {id: string; box: Aabb; portals: Portal[]}

/** Cells reachable from `start` through portals that are themselves in view. */
export function visibleCells(cells: ReadonlyMap<string, Cell>, start: string, planes: Plane[]) {
  const seen = new Set([start]), queue = [start];
  for (let id; (id = queue.shift());) for (const p of cells.get(id)?.portals ?? [])
    if (!seen.has(p.to) && boxVisible(planes, p.box)) { seen.add(p.to); queue.push(p.to); }
  return seen;
}

export interface Instance {mesh: string; material: string; lod: number; chunk: string}
export interface Draw {key: string; count: number}

/** Group visible instances into one instanced draw per mesh+material+LOD. */
export function batchDraws(instances: Iterable<Instance>, visibleChunks: ReadonlySet<string>): Draw[] {
  const counts = new Map<string, number>();
  for (const i of instances) if (visibleChunks.has(i.chunk)) {
    const k = `${i.mesh}|${i.material}|${i.lod}`; counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return [...counts].sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, count]) => ({key, count}));
}
