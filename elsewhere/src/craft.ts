// Tier A crafting and shelter (PH097, PH102, PH128). Recipes respect parts, time and place.
import {give, item, type State, type ItemId} from './sim';

export interface Recipe {id: ItemId; parts: Partial<Record<ItemId, number>>; minutes: number; why: string; research?: boolean}
export const RECIPES: Recipe[] = [
  {id: 'leanto', parts: {wood: 4}, minutes: 60, why: 'Drop it outdoors to pitch a shelter you can sleep and dry out in. It goes wherever its field goes.'},
  {id: 'rations', parts: {apple: 2, bread: 1}, minutes: 30, why: 'Dried and wrapped: never spoils, ideal for a night crossing.'},
  // PH128: one invention needs both worlds: ember ore from the Beneath, stone from the valley
  {id: 'stove', parts: {ember: 1, stone: 2}, minutes: 90, why: 'An ember-glass stove: burns ember ore, works in the rain, cooks and boils six at once.'},
  // Tier B: unlocked by research at the Crossing Office (far.ts)
  {id: 'resintorch', parts: {resin: 1, wood: 1}, minutes: 20, why: 'Burns hot and long: warmth anywhere.', research: true},
  {id: 'thermalpack', parts: {thermal: 1, oil: 1}, minutes: 40, why: 'A body warmer that beats the Still\'s cold.', research: true},
  {id: 'curedfish', parts: {fish: 2, salvage: 1}, minutes: 45, why: 'Brine-cured trout: never spoils.', research: true},
  {id: 'lens', parts: {lattice: 1, stone: 1}, minutes: 60, why: 'Shows the true Convergence odds on any board.', research: true},
];
export const unlocked = (s: State, r: Recipe) => !r.research || !!s.far?.known.includes(r.id);
export const canMake = (s: State, r: Recipe) => unlocked(s, r) && Object.entries(r.parts).every(([k, n]) => (s.inv[k as ItemId] ?? 0) >= n!);
/** Spend the parts and make one. The caller advances time by `minutes`. */
export function make(s: State, id: ItemId): string {
  const r = RECIPES.find((x) => x.id === id)!;
  if (!unlocked(s, r)) return `Nobody knows how to make a ${item(id).name.toLowerCase()} yet. Research it at the Crossing Office.`;
  if (!canMake(s, r)) return `You need ${Object.entries(r.parts).map(([k, n]) => `${n} ${item(k as ItemId).name}`).join(' and ')}.`;
  for (const [k, n] of Object.entries(r.parts)) give(s, k as ItemId, -n!);
  give(s, id, 1);
  return `You make a ${item(id).name.toLowerCase()}.`;
}
/** A pitched lean-to within 3 m counts as shelter (PH102). */
export const sheltered = (s: State, x: number, z: number) => s.drops.some((d) => d.item === 'leanto' && Math.hypot(d.x - x, d.z - z) < 3);
