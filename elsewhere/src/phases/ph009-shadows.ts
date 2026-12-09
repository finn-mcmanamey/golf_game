// PH009: cascaded sun/moon shadows that don't shimmer, plus contact shading that keeps objects grounded.
// Quality is one adaptive scalar q in 0..1 (PH029: no low/high presets). Drawing only.
import {penumbraWidth, type LightState, type Vec3} from './ph008-lighting';

export interface Camera { pos: Vec3; forward: Vec3; fovY: number; aspect: number; near: number; far: number }
export interface ShadowSettings { cascades: number; mapSize: number; distance: number; pcfTexels: number; contactSteps: number }
export interface Cascade { near: number; far: number; center: Vec3; radius: number; texel: number; depthBias: number; normalBias: number }
export interface ShadowLight { dir: Vec3; strength: number; penumbraPerMetre: number }
export interface ContactShading { length: number; distance: number; steps: number }

const D = Math.PI / 180, clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
const add = (...vs: Vec3[]): Vec3 => vs.reduce((s, v) => [s[0] + v[0], s[1] + v[1], s[2] + v[2]], [0, 0, 0] as Vec3);
const norm = (a: Vec3): Vec3 => { const l = Math.hypot(...a); if (!(l > 1e-9)) throw new RangeError('zero-length vector'); return scale(a, 1 / l); };

export const MIN_SHADOW_ELEVATION = 3 * D; // lower suns would cast endless, aliased shadows
export const CONTACT_DISTANCE = 25;         // metres; where grounding is judged by the eye

/** Settings for quality q (0..1). Contact shading is never switched off, only cheapened. */
export function shadowSettings(q: number): ShadowSettings {
  const t = clamp(Number.isFinite(q) ? q : 0), tier = Math.round(2 * t); // resolution and reach rise together
  return {
    cascades: 2 + tier, mapSize: 1024 << tier, distance: [60, 120, 200][tier]!,
    pcfTexels: 1 + tier, contactSteps: Math.round(lerp(6, 16, t)),
  };
}

/** Practical split scheme: blend of logarithmic (detail near) and uniform (reach far). */
export function cascadeSplits(near: number, far: number, count: number, lambda = 0.75): number[] {
  if (!(near > 0 && far > near && count >= 1)) throw new RangeError('bad split range');
  return Array.from({length: count + 1}, (_, i) => {
    const f = i / count;
    return i === 0 ? near : i === count ? far : lerp(near + (far - near) * f, near * (far / near) ** f, lambda);
  });
}

/** Orthonormal light basis; falls back to world z when the light is straight overhead. */
export function lightBasis(dir: Vec3): [Vec3, Vec3, Vec3] {
  const z = norm(dir), ref: Vec3 = Math.abs(z[1]) > 0.999 ? [0, 0, 1] : [0, 1, 0];
  const x = norm(cross(ref, z));
  return [x, cross(z, x), z];
}

/** Bounding sphere of a frustum slice. Its radius ignores rotation, so turning the camera can't resize the map. */
function sliceSphere(n: number, f: number, cam: Camera): [number, number] {
  const k2 = Math.tan(cam.fovY / 2) ** 2 * (1 + cam.aspect ** 2);
  const z = Math.min(f, ((f + n) / 2) * (1 + k2));
  return [z, Math.ceil(Math.sqrt((f - z) ** 2 + f * f * k2) * 16) / 16]; // rounded so float noise can't jitter it
}

/** Cascades for this frame. Centres snap to whole shadow texels so moving the camera can't make edges crawl. */
export function shadowCascades(cam: Camera, lightDir: Vec3, q: number): Cascade[] {
  const s = shadowSettings(q), fwd = norm(cam.forward), [lx, ly] = lightBasis(lightDir);
  const far = Math.min(cam.far, s.distance);
  const splits = cascadeSplits(cam.near, Math.max(far, cam.near * 2), s.cascades);
  return splits.slice(1).map((f, i) => {
    const n = splits[i]!, [z, radius] = sliceSphere(n, f, cam), texel = (2 * radius) / s.mapSize;
    const c = add(cam.pos, scale(fwd, z)), u = dot(c, lx), v = dot(c, ly);
    const snap = (a: number) => Math.round(a / texel) * texel;
    const center = add(c, scale(lx, snap(u) - u), scale(ly, snap(v) - v));
    return {near: n, far: f, center, radius, texel, depthBias: texel * 0.5, normalBias: texel * 1.5};
  });
}

/** Which cascade shades a pixel at view depth, and how far to blend into the next (or fade out after the last). */
export function cascadeAt(depth: number, cascades: Cascade[], band = 0.1): {index: number; blend: number} {
  const i = cascades.findIndex((c) => depth < c.far);
  if (i < 0) return {index: cascades.length - 1, blend: 1};
  const c = cascades[i]!, start = c.far - (c.far - c.near) * band;
  return {index: i, blend: smooth(start, c.far, depth)};
}

/** The caster for this moment: sun or moon, lifted off the horizon and faded as it gets dim or low. */
export function shadowLight(light: LightState): ShadowLight {
  const src = light[light.key], [x, y, z] = src.dir, flat = Math.hypot(x, z) || 1;
  const el = Math.max(Math.asin(clamp(y, -1, 1)), MIN_SHADOW_ELEVATION);
  const dir: Vec3 = [(x / flat) * Math.cos(el), Math.sin(el), (z / flat) * Math.cos(el)];
  const strength = smooth(0, 6 * D, Math.asin(clamp(y, -1, 1))) * smooth(-2, 0, Math.log10(Math.max(src.illuminanceLux, 1e-9)));
  return {dir, strength, penumbraPerMetre: penumbraWidth(1, src.angularRadius)};
}

/** Contact shadows cover the gap that shadow-map bias opens under feet and wheels. */
export function contactShading(cascades: Cascade[], q: number): ContactShading {
  const near = cascades.filter((c) => c.near < CONTACT_DISTANCE);
  const gap = Math.max(...near.map((c) => c.depthBias + c.normalBias));
  return {length: Math.max(0.1, 2 * gap), distance: CONTACT_DISTANCE, steps: shadowSettings(q).contactSteps};
}
