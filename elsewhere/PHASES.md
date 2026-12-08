# Phase log

What this build implements against the v2.1 pack roadmap. Graphics and art phases are deferred to the end by the
user's decision (2026-12-08). Every human playtest gate is recorded as **NOT RUN — requires human playtesters**;
per GD-08 a milestone cannot be formally accepted until one runs.

| Milestone | Phases | Status | Evidence |
|---|---|---|---|
| M1 Onboarding | GD-06, QG-02, QG-03, QG-14 | Implemented | 6-step prologue, objective tracker, waypoint, compass, map (M), tutorial cards |
| M2 Greybox loop | GX01–GX05 | Implemented | Familiar + Emberline (The Beneath); beats and wait; deterministic midnight; forecast odds; Midnight Service; trader; shortage; stranding with 3 recovery routes; featured passengers |
| M3 Movement and objects | PH031–PH040 | Implemented (greybox) | Remappable keys, FOV/sensitivity/invert (saved apart from games), crouch, hinged doors with real collision, 25 kg carry limit, lodging chest, drop and pick up persisting in saves, coat wear and mending, oil lamp with fuel. PH039 rigid-body props deferred |
| M4 Survival | PH041–PH050 | Implemented (greybox) | 12:1 clock tested; river water and raw trout cause illness hours later, boiling and cooking at a fire make them safe; food freshness with a cooler chest; wetness, wind, seasons, oilskin cape, work ability scaling wages; sleep quality; sprains, cuts, burns, bandages, tonic, illness that worsens when dehydrated; river in spate, ice slips, forest fire, hard landings, all shown in the HUD; wildlife with routines and a logistic population, never aggressive; collapse restores the exact checkpoint and names the cause; scripted 24-hour solo run. GATE-05 human playtest NOT RUN |
| M5 People | PH051–PH060 | Implemented (greybox) | All 79 other passengers are accounted for (resident, stranded, lost or along the line); 20 residents with needs, packs and hourly utility choices shaped by temperament and routine; conserved shopping at both markets, orchard and cave-fungus foraging; crowd steering through train doors (tested, not yet driving the prologue animation); episodic memory limited to what people saw; trust, reputation, better-paid errands, refusals and friends sharing food; dialogue from memory; the jammed yard points as a witnessed rail job; active/remote tiers keep identity. GATE-06 human playtest NOT RUN |
| M6 Convergence | PH061–PH070 | Implemented (greybox) | Stable world, region and gateway IDs; one idempotent commit per midnight with a checksummed journal; fault injection at every commit step rolls back exactly; gateways (lifts, West Cut) follow the seeded schedule; one region per point so nobody is split; seam walk checked headless; bold residents ride the Midnight Service when the board favours a good world, then sell what they bring back; route closures change supply and prices in both markets; drops leave with their field and return with that world. Three-cycle travel test. NIGHT_SALT (F-002, user decision 2026-12-08): every midnight roll hashes the salt; loading a save dated after the last commit and before the 23:30 lock advances it once and journals it; saves close 23:30–00:30. F-003 boards: authored zone weights, public odds = true weights ±15 rounded to 5% and refreshed every 2 h, tips from rail workers (₥2.50, free from a rescued rail worker) show the true weights, a last-night line with the odds the result had; the board provably cannot leak the outcome. GATE-07 human playtest NOT RUN |
| Greybox specs | F-004–F-006 (CR-042) | Partly implemented | F-004: the Midnight Service departs 23:20 (whistle 23:15) and holds riders aboard at the halt, inside East Fields, through midnight until 00:30. F-005: every sale explains its price; spoiled goods sell at 25%. PRICE_IMPACT, freight slots, crates and currencies F/B are not adopted yet (the current economy uses stock-scarcity pricing). F-006: the West Cut never fails two nights running (the board shows it as scheduled); Emberline has a slag-shift job; the Reveal explains the failure and lists the routes home. F-007 tonight-only zones: only the existing tonight-only trader, not the six-zone pool. The spec's slot and dead-stub geography is not adopted, since this build migrates fields between worlds. |
| M7a Atlas, transport, economy (Tier A) | PH071–PH100 (foot and rail only) | Implemented (greybox), partial | Landmark network across four districts (station quarter, market street, freight yard, countryside) plus East Fields, North Hollow and Emberline; time-aware route planner over walks, railcar, West Cut shuttle, freight lifts and the service tunnel, shown on the board; building wear with upkeep (180-day test); 12-seat Midnight Service; brief §9 numbers adopted: PRICE_IMPACT 4% per sale with 25% daily recovery, 10% exchange spread, +5%/day experience pay capped at +50%. Deferred to Tier B: road vehicles, boats, aviation, Overgrowth/Still/Drowned/Unwritten regions, crafting (PH097). GATE-08/09/10 playtests NOT RUN |
| M7b Tier A systems | PH097, PH102, PH112, PH117, PH119–120, PH128, PH143–146 | Implemented (greybox), partial | Workbench recipes (lean-to kit, trail rations, ember stove needing Beneath ore and valley stone); pitched lean-to counts as shelter and migrates with its field; kin stranded together come home together; a daily shortage rumour (60% right) that residents hoard on and then trust less or more; a town chronicle explaining changes; 60-day same-seed replay identical, other seeds differ; versioned saves with validation, migration, refusal reasons and a kept backup; reduced-motion setting; smoke run fails on any external request; 30-day soak conserves people, money and save size. Deferred: full construction grid and utilities (PH101–110 beyond the lean-to), governments, institutions and budgets (PH113–116, PH118), research trees beyond one cross-world invention, audio graph, seasons visuals and the graphics phases (by the user's order, graphics come last). GATE-11..15 playtests NOT RUN |
| PH148 pacing audit | PH148 | Automated part run | `npm run bot`: a headless bot follows the objective tracker for 3 game days. It found two real defects, both fixed: (1) sleeping while hungry, thirsty or cold could kill you in your sleep and loop on the restored checkpoint, so sleep now wakes you first; (2) autosaves could capture a freezing state, so they now only save safe moments. Latest run: 0 collapses, 8 rescued, no non-optional objective stuck over 8 game hours. Human pacing audit NOT RUN |
| — | GX06 / PT-GX | NOT RUN — requires human playtesters | |

Automated checks: `npm test` (deterministic sim tests), `node scripts/smoke.mjs` (headless browser run).


## GATE-A status (Tier A)

All Tier A logic phases have a greybox implementation with automated tests (84 node tests, a headless smoke run with an offline check and a seam walk, and the play bot). **GATE-A cannot be accepted:** every PT gate (PT-GX, PT-05 to PT-15, PT-A) is NOT RUN because no human playtesters were available, and the graphics phases (PH010–PH030 visuals, PH131–PH142) were deferred to the end by the user's direction.
## Art pass (procedural, licence-free) — 2026-12-08
CC0 asset sites are blocked by the environment's network policy, so all art is generated in code (`src/art/`). No image or model files; bundle 709 KB → 729 KB.

| Step | Commit | What |
|---|---|---|
| 1 | 5b42ff2 | Canvas textures (tex.ts), surface materials, metre-UV boxes, gable tiled roofs, windows, seeded trees and boulders, grass detail map |
| 2 | 98da79c | Jointed people with seeded looks and walk cycle (figure.ts); animal bodies per species (beasts.ts) |
| 3 | 9cc1f80 | Ballast, plank sleepers, arched roofs and bogies |
| 4 | 732e3d4 | Streaming grass tufts (grass.ts); autosave skips strain and rest<10 (bot-found collapse loop) |
| 5 | d2e55b7 | Overgrowth giants, Still ice shards, brick ruins, rock caverns |
| 6 | 08a6f4b | Fences, benches, barrels, lamp cages, plank furniture |

Lighting, fog, sky, shadows and post stay with look.ts (separate thread). Visual PT gate: NOT RUN.

## Tier B (full canon), run overnight 2026-12-08 without questions
The user asked for Tier B to run unattended, with Claude taking its own recommended option at every choice. Each choice is listed below as **[DECIDED-BY-CLAUDE]** so it can be reviewed and reversed.

| Milestone | What | Status |
|---|---|---|
| B1 | far.ts: four permanent far regions (Thornwald/Overgrowth, Highcold/Still, Saltmere/Drowned, the Lattice/Unwritten); road carrier, ferry and two airships on a shared timetable; nightly links; 400 far residents on routines (600 people in all); hub markets; institution shifts; Crossing Office research (4 recipes); waystation construction; settled passengers and the registry bounty; save v3 | Implemented, 11 tests (T-B-*) |
| B2 | Far wildlife (stag, ibex, heron herds in their home regions); departures board lists far links; objectives lead to far worlds and, once there, give far-only next steps (warm up, settled passengers, sell imports, shift, catch the last ride home, sleep by the fire); institution firesides; 5-minute boarding window; play bot extended to 5 days with voyages, reunions and shifts; 30-day Tier B soak test | Implemented, 96 tests, bot PASS 4/4 |

Decisions **[DECIDED-BY-CLAUDE]**:
1. **Far worlds are separate regions, not bigger fields.** The two migrating fields stay as they are (user decision 1). Each far world also has a fixed 300 m home region (placed at z≈1200 in world space) with a hub town.
2. **Links follow the Convergence.** A far world is reachable tonight if either field became it, and at least every 3rd night regardless (so nobody is stranded for long by luck, like the F-006 tunnel rule). If the link closes while you're away, you stay until it reopens.
3. **Transport modes:** road = Thornwald carrier (from the depot by the orchard), boat = Saltmere ferry (river jetty), air = airships Kestrel (Highcold) and Merlin (the Lattice) from masts on the south rise. Trips are timed (50–80 min) and run on one timetable: 06:30, 09:30, 12:30, 15:30, 18:30 and 21:00. Nothing crosses the midnight lock. Fares are ₥3.80–₥9.50.
4. **600 people:** 80 passengers, 120 Tier A residents and 400 far residents (100 per world). The far residents follow routines (home, work, square) rather than the full M5 utility agents, to keep the cost of each tick flat.
5. **Scatter (GD-04 rule 2):** a passenger left stranded at midnight in a field that was a far world settles in that world's institution. Finding them pays a ₥15 registry bounty from the Crossing Office.
6. **Economy:** each hub sells its own good at 0.6× base and pays 1.9× for three valley imports (★). This makes valley-to-far carrying the Tier B trade loop. Far money uses one new `far` account, and money is conserved.
7. **Institutions:** each hub has one institution (Lodge, Refuge, Exchange, Archive) offering one 2-hour shift per day between 07:00 and 18:00, paid in marks plus a sample. The Crossing Office in Greyhaven runs research and the registry.
8. **Research:** four researches, one per far good (one also needs ember). Each unlocks a workbench recipe: resin torch, thermal pack, brine-cured trout, and a lattice lens that shows the true Convergence odds.
10. **Firesides [DECIDED-BY-CLAUDE]:** every institution has a free fire (+60 warmth, dries you) and lets travellers sleep there. Without this, the play bot froze to death in Highcold (-20 °C) every time it visited.
11. **Objectives in far worlds** put the far world's own steps ahead of valley errands, so the tracker never sends you to a valley trader you can't reach.
9. **Construction:** one waystation per far hub (6 firewood and 4 stone carried from the valley). It gives a roof, a bunk and a place to sleep.

### GATE-15 audit (Tier B), 2026-12-08
- **Automated:** 96 node tests pass, including 12 T-B-* (population 600, link guarantee, voyages, geography, routines, settling, markets, shifts, research, waystations, save migration, and a 30-day soak with money conservation). The smoke run passes with no external requests. The 5-day play bot passes 4 of 4 runs and makes real voyages, reunions, shifts and return trips.
- **Not done, so the gate can't be accepted yet:** PT-15 is **NOT RUN** because it needs human playtesters.
- **Gaps against the full canon:** vehicles run on timetables and you can't drive or fly them yourself. Far residents follow routines instead of using full M5 agents. Far-world art is procedural greybox-plus. The 720-case catalogue is specified but not executed. Aviation means scheduled airships only.
