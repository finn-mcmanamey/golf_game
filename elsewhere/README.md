# ELSEWHERE · first playable (v0.2)

Open `dist/elsewhere.html` in a desktop browser with WebGL2. It runs offline; no network needed.

## The loop
Midnight is the heartbeat. By day you keep fed, watered, warm and rested, earn money and trade. At dusk you choose where to stand.
At 00:00 the Convergence swaps **East Fields** and **North Hollow** for pieces of two other worlds. Where they go is deterministic from the seed, but nobody can know it in advance.
- **Crossing bet:** if you stand inside a field at midnight, you cross with it, and its resources yield double for you that day.
- **Stakes:** each midnight strands 4 train passengers in the new land. Find and talk to them before the next midnight, or they are lost elsewhere for good.
- **Trade:** each world has a resource (resin, thermal cells, salvage, lattice glass, ember ore) worth far more than valley goods at Cedar Market.

## What's in
- **Start:** pick one of the 80 roster passengers on the 16:37 train. Their occupation gives a small perk.
- **World:** walkable valley with a station, train, town, market, lodging, orchard, woods, quarry, river and freight yard.
- **Survival:** condition-based needs (food, water, warmth, rest). There is no HP bar. If a need runs out you build strain, and a collapse reloads your last checkpoint.
- **Sources:** the pump is clean and the river risks illness. Rain and wading chill you. A coat, fire or thermal cell warms you.
- **Economy:** money is integer minor units and every transfer is double-entry, so the total is conserved (tested). Prices move with stock, and the townsfolk buy and restock every hour.
- **Freight job:** haul crates to the shed for wages.
- **Sleep:** sleeping fast-forwards time, and the Convergence still happens while you sleep.
- **Five migratory biomes:** each has its own temperature, fog, light, hazard and resources. The Still and The Drowned have shelter or water hazards.
- **NPC routines:** 14 townsfolk keep deterministic daily routines and say context-aware lines.
- **Saves:** autosave plus manual save, with export and import as JSON.
- **Time scale:** T toggles 1×, 10× or 60×. 1× is the canonical speed.

## Scope cuts (deliberate, vs. the 150-phase spec)
- Blockout visuals only. There is no photoreal pipeline, Rapier physics or authored assets.
- The map is a 450 m valley, not 8 km × 8 km. There are two migratory zones, not 48.
- Only one currency (the Greyhaven mark). The six currencies, banking, businesses and property are cut.
- Only 14 visible townsfolk. Stranded passengers come from the roster, and there is no full 600-person census.
- Only one job, and there is no construction, research, vehicles or seasons.
- Other worlds exist only as migrating zones. You can't travel to the full worlds.
- Collision is AABB-based and simple. The fixed collision of the PH030 benchmark is not met.

## Build
```sh
npm ci && npm run typecheck && npm run build && npm test
```
`src/sim.ts` is the deterministic simulation (no rendering), `world.ts` the valley and zones, `npc.ts` routines, `main.ts` input/UI/glue.
