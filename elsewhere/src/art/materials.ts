// Surface materials: a palette colour times a procedural detail map. Cached per (surface, colour).
import * as THREE from 'three';
import * as T from './tex';

export type Surface = keyof typeof MAPS;
const MAPS = {plaster: T.plaster, brick: T.brick, planks: T.planks, tiles: T.tiles, rock: T.rock, bark: T.bark, gravel: T.gravel, metal: T.metal, grass: T.grass};
const ROUGH: Partial<Record<Surface, number>> = {metal: 0.55, tiles: 0.8};
const cache = new Map<string, THREE.MeshStandardMaterial>();

/** Textured standard material; UVs are expected in metres (see geo.ts), so one tile ≈ 2 m. */
export function surface(kind: Surface, color: number, extra: THREE.MeshStandardMaterialParameters = {}) {
  const key = kind + color + JSON.stringify(extra);
  let m = cache.get(key);
  if (!m) cache.set(key, m = new THREE.MeshStandardMaterial({color, map: MAPS[kind](), roughness: ROUGH[kind] ?? 0.9, metalness: kind === 'metal' ? 0.4 : 0, ...extra}));
  return m;
}
/** Flat-shaded vertex-coloured material for foliage, rocks and props (stylised low-poly, research §5). */
export const flatColour = (extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({vertexColors: true, flatShading: true, roughness: 0.92, ...extra});
