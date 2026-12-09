# ELSEWHERE: Last Train (design brief)

Assumptions: desktop browser, mouse and keyboard, first person. Runs take 15 to 25 minutes. Made for newcomers who like tense, short runs. Single player. Hosting online is allowed. Chosen by the user on 2026-12-09 to replace the "midnight sandbox" pitch.

## Pitch
**Like a scavenging roguelite, except the level is a world stuck to your train for one stop, and it unravels from the edge inward until the whistle. You can bring back whatever you grab, but anyone still outside is gone.** You feel a sprint and a greedy gamble every minute.

- Nearest neighbours: *FTL* (a ship hops between stops and you manage it between them), *Lethal Company* (grab loot and get back in time), *60 Seconds!* (a grab under a countdown). None of them makes **the level itself shrink toward your exit**, so distance turns into risk you can see. None of them makes **people a cargo** that competes with fuel and money for the same pair of hands.
- Also considered: *Seven Midnights* (a time loop) and *Stationmaster* (you choose the world).

## Not this
- **No open-ended sandbox days.** Every minute sits under the clock, which is what fixes the "nothing to do" problem.
- **No needs meters** (food, water, warmth). The only resources are coal, fares and people.
- **No combat.** The danger is the edge and the clock, which keeps the world peaceful (CR-007).
- **No town-building screen yet.** Greyhaven is the run's destination, and the people you rescue live there.

## Core verb: **grab and run back**
- Toy test: sprinting out, grabbing a crate and making it back as the doors close is fun without any score.
- Range: a clean run takes the far crate first and walks the near ones in late. A greedy run detours for one more and dives through the door. A clever run lures a passenger along a route that passes the coal.
- Readable without text: the train is at the centre, the edge is a glowing wall that moves inward, the crates are coloured by type, and the whistle is a sound.

## Rules
- A stop lasts `STOP_S`. The world has radius `R0` until `UNRAVEL_AT` seconds are left, then shrinks steadily to `R_MIN` at departure.
- You carry **one crate** at a time, which slows you to `CARRY_MULT`. Drop it at the door (E) to load it.
- Passengers follow you once you talk to them (E). If you get more than `LEASH` away, they stop and wait.
- When the edge reaches you, it shoves you `SHOVE` inwards and you drop your crate into the void. A passenger or crate it reaches is lost.
- Whistles sound at `WHISTLE_1` and `WHISTLE_2` seconds left. At 0 the doors shut: if you're within `DOOR_R`, you're aboard. Otherwise you're stranded and the run ends.
- Each jump burns `JUMP_COAL`. If you're short, each missing coal burns `BURN_FARES` of your cargo money. If you're still short, the train stalls and the run ends.
- Run = `STOPS` stops, then Greyhaven. Passengers you rescued always reach Greyhaven, even if the run fails. That's the meta reward.

## Numbers (single home)
| Name | Start | Rationale |
|---|---|---|
| STOP_S | 360 s | ~10 round trips (see below): more crates than trips, so every trip is a choice |
| UNRAVEL_AT | 240 s left | 2 calm minutes to plan, then the pressure |
| R0 / R_MIN | 140 m / 10 m | far edge is a 20 s sprint |
| WALK / SPRINT | 5 / 7 m/s | |
| CARRY_MULT | 0.65 | a crate trip home costs ~1.5× the outbound |
| LEASH | 14 m | escorting is slower than running solo |
| PASSENGER_SPEED | 5.5 m/s | sprinting loses them |
| SHOVE | 8 m | a lesson, not a death |
| WHISTLE_1 / _2 | 60 / 20 s left | the last trip decision |
| DOOR_R | 4 m | |
| JUMP_COAL | 2 | each stop must give back at least 2 coal |
| START_COAL | 2 | enough for the first jump only |
| BURN_FARES | 25 fares per missing coal | lets you recover a mistake, at a cost |
| STOPS | 3 | a run of ~20 minutes |
| Crates per stop | 4 coal, 8 cargo (6–20 fares), 3 passengers | |

Worked example: a round trip to 100 m takes 100 ÷ 7 + 100 ÷ (7 × 0.65) = 14 + 22 = 36 s, so 360 s gives about 10 trips for 15 things. A crate at 130 m is lost at 240 × (130 − 10) ÷ 130 = 221 s left, which is 139 s in. **Tuning lever:** if it's too tight, raise `STOP_S` first. If it's too loose, lower `UNRAVEL_AT`.

## Decisions: the triangle
- **Coal first**: safe, but you arrive poor. It beats the stall.
- **Cargo greed**: fares buy upgrades, but you risk the stall and the edge.
- **People**: perks and the Greyhaven meta, but escorting is slow. Perks make later stops easier, which beats greed over a whole run.

Passenger perks: **Stoker** (each jump costs 1 coal less, minimum 1), **Porter** (carry multiplier +0.1), **Lookout** (crates glow through fog and dark), **Conductor** (+20 s per stop).
Between stops, fares buy: Longer platform (`R_MIN` +6 m) 30, Straps (carry +0.1) 25, Early whistle (+15 s) 35, Lamp (sight +40%) 20.

## Situation generator
Each stop is seeded and has one **world rule**, which changes the right answer:
| World | Rule | Question it asks |
|---|---|---|
| Fog Steppe | sight ~30 m | do you go out without knowing what's there? |
| Gale Flats | a steady wind pushes you 1.6 m/s in one direction | which side is cheap to reach, and which costs double to come back from? |
| Lampless | night: only crates glow | do you trust the glow or your memory? |
Invariant: every coal crate sits 40–120 m from the door, so an average run can always reach `JUMP_COAL`.

## First session, beat by beat
1. 0:00 Click Play. You're on a platform in fog and the train hisses. A crate glows 20 m away.
2. 0:10 You grab it and feel the slowdown. You load it at the door, and the fares tick up.
3. 0:40 A passenger waves. You talk, and she follows. You learn that people cost time.
4. 2:00 The edge starts to glow and moves inward. *Oh.*
5. 3:00 The far coal is the last one. Do you risk it?
6. 5:00 First whistle. One more trip?
7. 6:00 The doors shut, maybe with you diving in. Results: coal, fares, people, and what was lost.
8. 6:20 Spend fares and pick a perk. The next world rule is shown: gale.
9. ~20:00 You arrive at Greyhaven. Your rescued passengers are on the roster and your best run is saved.

## Quality gates (from 12_QUALITY_GATES.md)
Playing in one click; the first failure (being shoved by the edge) shows its cause; 60 fps on a mid laptop; whistle and edge have sounds **and** visuals; pause (Esc) anywhere.

## Keeps / cuts from the existing build
**Keeps:** three.js, the look stack (later), the passengers roster, the convergence idea, the departure board (it becomes the route picker), the deterministic seeded RNG, and sound.
**Cuts (parked, not deleted):** needs, jobs, the market, the day beats and the town sim. The old game stays at `dist/elsewhere.html`.

## MVP (greybox, this branch)
3 stops, 3 world rules, 4 crate types (coal, cargo, passenger, plus the void), 4 perks, 4 upgrades, best-run save. Blockout art only. Output: `dist/lasttrain.html`.

## Open decisions
1. **What a failed run costs.** Recommended: you keep the rescued passengers and lose the upgrades.
2. **Longer runs later** (5 to 7 stops with a route map). Recommended: yes, after the playtest.
3. **Where Greyhaven fits.** Recommended: a hub between runs where your rescued people unlock new lines.
