# SLEEPWALKER: Design Brief (greybox v0.1)

**Assumptions** (not asked; the user wants something playable fast): PC browser plus the Tauri Windows app; mouse and keyboard;
sessions of 10–15 min; for players who like action games but not Souls-hard; single player; tone is cosy-creepy (a kid's nightmare, not gore).
Graphics come last, so this is a greybox. It replaces ELSEWHERE's train, worlds and economy.

## Pitch
Like a top-down arena brawler (Hades, Enter the Gungeon), **except every hit you take shoves your sleeping body one step around your real house**, which means you fight with one eye on the stairs and pick where to get hit.
- Nearest neighbours: *Hades* (arena fights, no outside body), *Into the Breach* (knockback onto hazards, but you push enemies, not yourself), *Don't Starve* (prep by day, survive the night, no body-in-two-places).
  None of them make **your own knockback a steering wheel** for a second, helpless you.
- Also considered: "parry to sleep deeper" (role swap; less readable) and "the house rearranges itself each night" (situation generator; kept as a later layer).

## Player fantasy
You are a kid fighting nightmares in your own house, keeping your sleeping body safe by where you choose to take the hits, and it feels like defending someone you love who is also you.

## Pillars (ranked)
1. **Two places at once.** Every fight decision reads in both worlds. Beats Variety.
2. **Your prep is your armour.** Day choices visibly change the night. Beats Freedom.
3. **Short and sharp.** A night is ~75 s. Beats Depth.

## Not this
- No weapon tiers or loot: the push rule is the depth, so the blade never improves.
- No open world or economy: one house, three nights in the greybox, seven in v1.
- No body health bar during the night: the body only has hazards, so danger is about *where*, not *how much*.
- No random knockback: every push direction is readable before it happens.

## Core verb: take the hit on purpose (or don't)
Move, swing, dash, block. The twist is that every hit you take moves the **body** one tile in the direction of the hit
(attacker → you, snapped to the nearest of 4 directions). Teeth push the body the way **you** were moving.
- Toy test: swinging at paper bats with a dash and parry is fine with nothing at stake. The body ghost turns every hit into a choice of angle.
- Range: bad play gets hit from random sides and the body drifts to the stairs. Good play dodges everything. Clever play *takes* a weak hit
  from the stair side on purpose to shove the body back toward bed, or parries to bank lucidity.
- Reads in 10 s: the body is a pale glowing figure on the floor, hazards pulse red, and a white arrow on the body shows where the **next** hit would push it.

## Feel (numbers live here only)
| Name | Start | Why |
|---|---|---|
| MOVE_SPEED | 4.2 tiles/s | crosses a room in ~1.5 s |
| DASH_SPEED / DASH_TIME | 11 tiles/s / 0.16 s | ~1.8 tiles, clears a slam ring |
| DASH_IFRAMES / DASH_COOLDOWN | 0.20 s / 0.55 s | one dodge per telegraph |
| SWING_RANGE / SWING_ARC / SWING_COOLDOWN | 1.5 tiles / 110° / 0.32 s | bats die in 1, Wardrobe in 6 |
| PARRY_WINDOW | 0.20 s before impact | generous; parry = no damage, no push, +34 lucidity |
| BLOCK | held: half damage, push still happens | blocking is safe for HP, not for the body |
| LUCIDITY_COST | 100 (3 parries, or 10 kills) | spend with E: body steps 1 tile toward the bed |
| HITSTOP light / heavy | 50 ms / 130 ms | Bills vs Wardrobe |
| TELEGRAPH bill dive / wardrobe slam / tooth shadow | 0.45 s / 0.9 s / 1.0 s | all ≥ 340 ms |
| BODY_STEP_TIME | 0.14 s per tile | you see the slide happen |
| DREAM_HP | 100 − 15 × sleep debt | bad nights make the next one harder |

## Core loop
- **Seconds:** read the next push arrow, dodge or take the hit from the safe side, swing.
- **Night (~75 s):** survive to the alarm with the body off every hazard. Waves escalate. Every DRIFT_PERIOD (20 / 12 / 10 s for nights 1–3) the body **drifts** one step toward the nearest reachable hazard (the sleepwalk), unless it lies on a rug, so standing still loses.
- **Day (~30 s):** spend 3 prep points, then choose a bed. The family tidies up each morning, so prep is fresh every day.
- **Arc (3 nights in greybox):** each clean night reveals a clue about the nightmare's cause. 3 injuries ends the run.

## Systems map
| System | Produces | Consumes | Modifies |
|---|---|---|---|
| Dream fight | hits (pushes), lucidity | dream HP | body position |
| Body | hazard events, injuries | pushes, drift | next night's HP (debt), run end |
| Day prep | doors, rugs, pillows | prep points | dream walls, mud, push rules, drift path |
| Bed choice | body start | none | which hazards are near |
**Combos:** a locked door is a dream wall, so it blocks enemies, you *and* the body (a push into a wall does nothing, so fight with the body against a wall).
A rug catches the body (it ends a multi-step push and stops drift while the body lies on it) but is mud in the dream (everyone at 55% speed), so a rug by the stairs protects the body and traps *you*.
Locking doors cuts the drift path, so the body drifts to a different hazard.
**Loops:** sleep debt is a positive loop (bad night → less HP → bad night), capped at 3 debt; a clean night removes 1 debt (comeback).
**Situation generator:** the night's enemy mix, the bed you picked, and your prep. Invariant: every bed has a hazard reachable within 4 tiles, so no prep makes a night unlosable.
**Every night pays:** a clue line, win or lose (a lost night gives a vaguer clue).

## Decisions
- **Day:** 3 points across lock door (1), rug (1), pillows on stairs (1), tend injury (2). Lock everything and the body is safe from the door and stove, but you fight in one cramped room with the stairs. Tend an injury and the house is bare.
- **Bed:** the loft bed (stairs 3 tiles away, far from the front door) or the couch (hearth 2 tiles away, front door 7).
- **Fight:** dodge (no hit), block (half HP, body still moves), parry (perfect, banks lucidity), or take a hit from the right side to steer.
- **Triangle:** turtling behind blocks loses to drift and teeth; dash-dodging everything loses to the Wardrobe chasing you around the body; parry hunting loses to swarms.

## Difficulty and failure
| Failure | Telegraph | Counter | Result |
|---|---|---|---|
| Body falls down the stairs | red pulse + push arrow pointing at it | rug in front, hit from the stair side, lucidity | 2 injuries (1 with pillows), wake |
| Body touches the stove or hearth | same | lock the kitchen, rug | 1 injury, wake |
| Body walks out the front door | same | lock the hall door | no injury, +1 sleep debt, wake |
| Dream HP hits 0 | HP bar | dodge, parry, eat less damage | +1 sleep debt, wake |
Failure to next day is one click. Target: night 1 cleared first try by most players, night 3 in 2–3 attempts.
Assist (always available on the pause menu): **Slow dream** (game speed 75%).

## A first session, beat by beat
1. Title, one click: Day 1. The house plan is lit and warm. "3 prep points" glows. (decision)
2. Lay a rug by the stairs, lock the kitchen door, pick the loft bed. (decision)
3. Lights out: the walls fade to ghost outlines, the body lies on the bed, and a single paper bat flutters in. (surprise)
4. It hits you: the body slides one tile. The arrow makes the rule click. (feeling: oh no)
5. A trio of bats: you start circling to keep them on the stairs side. (decision)
6. First parry: lucidity ticks a third. (feeling)
7. Drift: the body shuffles toward the stairs on its own. You spend lucidity to pull it back. (decision)
8. Alarm at 75 s: clean night, clue #1. (relief)
9. Day 2: the Wardrobe is announced. You rethink the rug. (decision)
10. Night 2: one slam shoves the body 3 tiles; the rug catches it one tile from the stairs. (retellable moment)

## Break it
- **Lock every door around the bed:** the loft bed still has the stairs inside the room, and drift goes there.
- **Stand in a corner and block:** blocks still push, and drift still runs.
- **Never get hit:** that's mastery, and it's fine. Teeth punish running toward hazards.

## Quality gates (this build)
| Gate | Threshold | Check |
|---|---|---|
| First input | 1 click to Day 1 | smoke run |
| Teaching | controls on screen night 1 only; first enemy alone | watch a newcomer |
| Response | movement on next frame | code: input read in the same tick |
| Frame rate | 60 fps, < 150 draw calls | greybox is ~120 boxes |
| Readability | push arrow white, hazards red, enemies magenta, you cyan; shape differs too | greyscale screenshot |
| Sound | a blip per swing, hit, parry, dash, push, alarm, hazard | play muted / eyes shut |
| Respect | no paid anything; quit any time | n/a |

## Scope
- **MVP (this greybox):** one house, 3 nights, Bills, Wardrobe, Tooth Rain, prep, two beds, drift, lucidity, injuries, sleep debt.
- **v1:** Mirror You, 7 nights, sibling who can wake you, hunger, a second house.
- **Cut first:** clue text, then Tooth Rain.

## MVP content
| Enemy | Numbers | Question |
|---|---|---|
| Unpaid Bill | 1 HP, 3.6 t/s, dive 0.45 s windup, 4 dmg, push 1 | can you keep a swarm on the safe side? |
| Wardrobe | 6 HP, 1.3 t/s, slam 0.9 s windup radius 1.8, 16 dmg, push 3 | will you dodge, or let it shove you toward the wall? |
| Tooth Rain | shadow 1.0 s, radius 0.6, 6 dmg, push 1 along *your* movement | can you move without moving the body toward danger? |

| Night | Length | Waves |
|---|---|---|
| 1 | 70 s | 1 bill, then trios every 12 s |
| 2 | 75 s | bills + a Wardrobe at 10 s and 45 s |
| 3 | 80 s | all + teeth every 3 s after 15 s |
Consequence: night 3 throws 6 bill trios (18 dives) + 2 slams + 21 teeth. If half the bill dives land that's 9 pushes, plus up to 8 drift steps (80 ÷ 10 s): the body moves ~17 times unless a rug anchors it, so steering is the whole night. Tuning lever: DRIFT period first (halve or double), then trio interval.

## Features
| ID | Feature | Status | Pri | Depends on | Note |
|---|---|---|---|---|---|
| S-001 | Push-the-body combat | building | P0 | — | this brief |
| S-002 | Day prep → dream terrain | building | P0 | S-001 | doors, rugs, pillows |
| S-003 | Drift + lucidity | building | P1 | S-001 | |
| S-004 | Mirror You | idea | P2 | S-001 | copies you 1 s late; bait it into enemies |
| S-005 | Sibling wakes you | idea | P2 | S-001 | ends the night early but saves you |
| S-006 | Clue arc, 7 nights, new houses | idea | P2 | S-002 | roguelite layer |
| — | Train, worlds, economy (ELSEWHERE) | cut | — | — | replaced by this concept |

## Open decisions
1. **Camera:** top-down (recommended; push directions must read) vs third person (prettier, worse reading).
2. **Body danger model:** hazards only (recommended) vs a body HP bar too.
3. **Arc length:** 3 nights for the greybox, 7 in v1 (recommended).

## Bot results (greybox v0.1, `test/sleepwalker.test.mjs`, 20 seeds × 3 nights)
| Bot | Clean nights |
|---|---|
| Stands still | 0 / 60 |
| Frame-perfect fighter, no prep | 12 / 60 |
| Same fighter with a rug on the drift path, pillows, one lock | 54 / 60 |
Prep is the biggest lever, which is pillar 2 working. The bot dodges perfectly (≈0.5 hits a night); humans will take far more, so tune against a human playtest, not this.
