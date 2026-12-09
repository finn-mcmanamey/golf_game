# ELSEWHERE · first playable (v0.3)

Open `dist/elsewhere.html` in a desktop browser with WebGL2. It runs offline; no network needed.

## The loop (v0.3)
Midnight is the heartbeat. Each game day runs in beats: Reveal, Rest, Exploit, Work, Position, Midnight. Press **Z** to wait for the next beat, and the game autosaves at every beat change. At the default 5× story pace a day lasts 24 real minutes; 1× is the canonical 2 hours.

- **Forecast board** in the station hall gives the odds for what each field becomes tonight. They're probabilities, not promises.
- **Midnight Service:** a railcar runs between Greyhaven and East Fields Halt. The 23:52 service crosses during the Convergence. Riding it, or standing in a field at midnight, doubles that land's harvest for you.
- **Tonight-only trader:** each crossing brings a trader who pays several times the market price for valley cargo (firewood in the snow, apples in the cavern…). They leave at the next midnight.
- **Stranded passengers:** each midnight strands 4 passengers, and the first one always includes someone you know. Find them before the next midnight or they're lost.
- **Errands:** townsfolk ask for goods and pay for them. Freight hauling and Cedar Market trade still work.
- **Journal (J):** shows today's, this week's and long-term goals, including a personal ambition from your occupation, the people you know and 8 Meridian notes to find.
- **Prologue:** you start with 6 featured passengers. Hints walk you through stepping off the train, talking, eating, reading the board and choosing where to be at midnight.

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
