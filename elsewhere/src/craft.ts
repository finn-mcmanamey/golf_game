// Tier A crafting and shelter (PH097, PH102, PH128). Recipes respect parts, time and place.
import {give, item, type State, type ItemId} from './sim';

export interface Recipe {id: ItemId; parts: Partial<Record<ItemId, number>>; minutes: number; why: string}
export const RECIPES: Recipe[] = [
  {id: 'leanto', parts: {wood: 4}, minutes: 60, why: 'Drop it outdoors to pitch a shelter you can sleep and dry out in. It goes wherever its field goes.'},
  {id: 'rations', parts: {apple: 2, bread: 1}, minutes: 30, why: 'Dried and wrapped: never spoils, ideal for a night crossing.'},
  // PH128: one invention needs both worlds: ember ore from the Beneath, stone from the valley
  {id: 'stove', parts: {ember: 1, stone: 2}, minutes: 90, why: 'An ember-glass stove: burns ember ore, works in the rain, cooks and boils six at once.'},
];
export const canMake = (s: State, r: Recipe) => Object.entries(r.parts).every(([k, n]) => (s.inv[k as ItemId] ?? 0) >= n!);
/** Spend the parts and make one. The caller advances time by `minutes`. */
export function make(s: State, id: ItemId): string {
  const r = RECIPES.find((x) => x.id === id)!;
  if (!canMake(s, r)) return `You need ${Object.entries(r.parts).map(([k, n]) => `${n} ${item(k as ItemId).name}`).join(' and ')}.`;
  for (const [k, n] of Object.entries(r.parts)) give(s, k as ItemId, -n!);
  give(s, id, 1);
  return `You make a ${item(id).name.toLowerCase()}.`;
}
/** A pitched lean-to within 3 m counts as shelter (PH102). */
export const sheltered = (s: State, x: number, z: number) => s.drops.some((d) => d.item === 'leanto' && Math.hypot(d.x - x, d.z - z) < 3);
