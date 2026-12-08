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
| M6 Convergence | PH061–PH070 | Implemented (greybox) | Stable world, region and gateway IDs; one idempotent commit per midnight with a checksummed journal; fault injection at every commit step rolls back exactly; gateways (lifts, West Cut) follow the seeded schedule; one region per point so nobody is split; seam walk checked headless; bold residents ride the Midnight Service when the board favours a good world, then sell what they bring back; route closures change supply and prices in both markets; drops leave with their field and return with that world. Three-cycle travel test. GATE-07 human playtest NOT RUN |
| — | GX06 / PT-GX | NOT RUN — requires human playtesters | |

Automated checks: `npm test` (deterministic sim tests), `node scripts/smoke.mjs` (headless browser run).
