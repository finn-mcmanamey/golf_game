# Playtest: the fighter (autopilot `-pilot fighter`)

Runs: `Docs/playtest/runs/fighter-1` (full campaign, empty save, `-pilotNights 4`, default seed, 12.3 min wall clock)
and `Docs/playtest/runs/fighter-2` (repro, `-pilotNights 2 -pilotSeed 7`). Build 0.1.0+ff72d28, Intel Iris Xe,
1280x720 windowed. **Four copies of the game ran at once on this PC (4-way load): every fps number below is under that load.**
I looked at 46 screenshots (every push, card, endcard, dawn, lost, driftwarn, lodgerarrives, phase and the final shot,
plus a spread of every-5 s shots in each night). No code or project files were changed.

## Summary

1. **Blocker: one Enter on the night-1 dawn card skips night 2.** The save goes from night 1 to night 3 (`progress.sav` "night":"3"); night 2 is never played. Reproduced 2 of 2 (fighter-1 and fighter-2, different seeds).
2. **Night 1 fighting is trivial; nights 3-4 are a wall.** Night 1: 104 kills, 104 swings, 0 hits on Theo, Nerve never below 100, dawn, with 4 shoves on Wren stopped only by the night-1 guard. Nights 3-4: six tries, six falls down the stairs in 13-35 s, all from exactly 3 shoves.
3. **Killing is easy but doesn't protect her.** Every swing hit and every hit killed (light enemies); the shoves that land come from a second enemy while Theo is 2-6 tiles away killing the first. 22 of the 24 shoves (Push cues) in the run landed with Theo 2+ tiles from her.
4. **Combat readability in first person is poor at the moment it matters.** At most push screenshots the 3D view shows a wall, the ceiling or a black void; the enemy that shoved her is not on screen. The HUD (ring, "1 STEP · INTO THE STAIRS", chevrons) is the only read. Kills themselves read well (paper burst and pink sparks).
5. Performance under 4-way load: 20 fps average on night 1, 14-28 on nights 3-4, and a 1.0-2.6 s freeze at the start of every night (10 of 10 loads across both runs). No flat-grey view in either run (0 of 2 launches, 0 of 133 view-checks flat). No errors or exceptions in Player.log.

## Bugs

### B1. Enter on the dawn end card advances two nights (night 2 skipped) — blocker
- **Repro:** empty save, start night 1, reach dawn (Wren slept through), on the end card press **Enter** once (the "Next night" button has focus).
- **Seen:** the next scene is night 3 (HUD "WREN · NIGHT 3", sleepwalking, 2 pursuers). `progress.sav` already says `"night":"3"` with last_time "Night 1, hour 3: Wren slept through." Night 2 and its new-enemy introduction (the Unsent card, the Lodger) are never played; the Unsent rule card instead pops up on night 3 at the moment she falls (`shots/0149_n3_0608s_lost.png`).
- **Expected:** night 2.
- **Evidence:** fighter-1 `events.jsonl` line 1417 (night-end night 1, Dawn) then line 1422 (`scene` night 3); shots `0135_n1_0570s_endcard-later.png` then `0136_n3_0572s_phase-night.png`. Repro run fighter-2 (seed 7): line 1468 (night-end night 1, Dawn), line 1475 (`scene` night 3), `runs/fighter-2/save/progress.sav` `"night":"3"`.
- **Likely cause (for whoever fixes it; I did not change code):** the same Enter press is handled twice in one frame. `NightDirector.Update` (Phase.Over) calls `Restart()` on `Act.Restart` (Enter), and the end card's focused `btnTryAgain` button also fires `clicked` on Enter (UI Toolkit submit), which calls `D.Restart()` again (`Hud.cs` line 49). `Restart()` does `Progress.CurrentNight = ++NightNumber` while the phase is still Over and the outcome still Dawn, so it counts twice before the scene reloads. On a loss the same double call runs `TryAgain()` twice, which is harmless, so it only shows after a dawn. `E` (Let morning come) on the loss card went 3 → 4 correctly, because that button isn't focused.

### B2. Two shoves in 0.6 s and three in 3.5 s: the "3 steps per 4 s" push budget equals the distance to the stairs — major (balance)
- **Repro:** fighter-1, night 4, first try (lines 1715-1777). Four enemies spawn together at 5 s (tick 300: four `Spawned` cues + `MiteArrives`, snap shows `enemies:4,pursuing:2`). Shoves at 672.77, 673.40 and 676.27: (1,1) → (1,2) → (2,2) → (3,2) = the stairs. Lost at 13 s.
- **Seen:** two pursuers each land a shove 0.63 s apart, and Wren goes from the bed to the stairs in 3.5 s. Every loss on nights 3-4 (6 of 6) took exactly 3 steps (`pushes:3`). The bed is 3 steps from the stairs, so the director's cap (3 steps in any 4 s, `Docs/MORNING.md` N14) never protects her. The N14 rule "back off when she is a step from the red" is still rules-core groundwork (MORNING.md says it does not change play yet), and it shows: the third shove always came with her on (2,2), one step from the red.
- **Expected (STATE.md / ch02):** `SHOVE_TOKENS` 1 (one shove wind-up on her at a time) and pressure that a bodyguard can answer. Two separate shoves landing 0.63 s apart looks like two wind-ups overlapping, or the token freeing as soon as the first dive lands.
- **Screenshot:** `shots/0178_n4_0673s_push.png`, `0179_n4_0673s_push.png` (two pushes the same second), `0183_n4_0676s_lost.png`.

### B3. The weapon draws over the rule card — minor
- **Seen:** night 4 rule card "Hits on you never move her" (`shots/0194_n4_0695s_card.png`, line 1841): Theo's bat is drawn on top of the card, and the card is faded and low contrast, so the diagram and its text are hard to read.
- **Expected:** cards draw above the first-person view model, at full opacity.

### B4. Freeze of 1.0-2.6 s at the start of every night — minor (performance)
- Every scene load logged an `anomaly hitch`: 1975 ms (line 1427), 1351, 1583, 1495, 1467, 1047 ms, plus 311 ms in mid-night 1 (line 1350). fighter-2: 2552, 2228, 1505 ms at night starts (line 1480 first) and six 270-317 ms hitches during night 1 (lines 208, 727, 922, 953, 965, 1180). The first second of each night runs at 5-7 fps. With a 75 s night and enemies at 5 s this eats into the opening. (4-way load makes it worse; it happened on every load, so it is likely shader/asset warm-up on first frame.)

### B5. The danger banner and the push caption disagree for a moment — minor
- `shots/0098_n1_0440s_push.png` (line 1034-1036): caption "THUD · SHE SWAYS BUT HOLDS", ring "1 STEP · INTO THE STAIRS", banner "1 STEP FROM THE STAIRS", and the log shows she moved (2,2) → (1,2) (the night-1 guard pulled her back to the bed side). Two seconds later the banner says "2 STEPS FROM THE STAIRS". A player sees "into the stairs" and "holds" at the same time.

## Confusing moments

- **Night 4 exists although every card says "Night 1 of 3".** The night-1 hour cards say "Help Wren rest. *Night 1 of 3*", the intro says "Night 1 of 3"; after the skip the player sees Night 3 and then a Night 4 with no explanation.
- **"LodgerArrives" never shows a Lodger.** Both lodgerarrives screenshots (`0145_n3_0602s_lodgerarrives.png`, `0205_n4_0719s_lodgerarrives.png`) show a wall or a hallway; no arrival is visible and no caption names it.
- **Wren and the Lodger are huge and the camera ends up inside them.** `0015_n1_0059s_card.png`, `0099_n1_0442s_card.png`, `0142_n3_0590s_driftwarn.png`, `0149_n3_0608s_lost.png`: the whole screen is a pair of legs. In `0149` it is hard to tell which giant figure is Wren.
- **The end card map puts Wren's marker on the bed while the "WREN" label sits on the stairs** (`0201_n4_0705s_endcard.png`, `0216_n4_0736s_final.png`), so "She fell on the stairs" and the picture disagree at a glance (the replay may simply be at its first frame).
- **Prompts that never leave:** "Hold R: shut your eyes, see the real room" stayed on screen through most of nights 3 and 4 (every 5 s shot from 0155 to 0205) because the fighter never peeks; it sits over the bottom-centre of the view during fights.
- **Spawned cue `at` is Theo's tile, not the enemy's**, so the log can't tell where enemies arrive (pilot/logging, not game).

## Not-fun moments

- **Night 1 combat is a farm, not a fight.** A Mite arrives about every 4 s by the door (tile (7,3)-(8,3)); the fighter dashes over and kills it in one swing. 104 swings, 104 strikes, 104 kills, 0 misses, 0 hits taken, 0 parries needed in 9 minutes. Nothing ever threatens Theo, so parry and block are never tested. Kills pay lucidity, which sat at the 300 cap from 172 s on (the fighter never spends it).
- **Fighting doesn't feel like it matters on night 1 either:** 9 enemies reached her anyway, and she only "slept through" because the night-1 guard caught her at the edge 4 times ("Tonight the dream caught her at every edge", end card `0134_n1_0567s_endcard.png`). The dawn is given by the guard, not earned by the fight.
- **Nights 3-4: chasing is the losing strategy, and the game tells you so only after.** With 2 pursuers and Wren 3 steps from the stairs, any 4 s spent killing something away from her loses the night. The fighter killed 1-7 enemies per try and lost every try in 13-35 s. The dominant strategy for a fighter is to stop being one: stand at her bed and only hit what comes within reach. That is the intended bodyguard lesson, but the step from night 1 (nothing can go wrong) to night 3 (one lapse = loss) has no middle; night 2 being skipped (B1) makes it worse.
- **The Lodger soaks hits but doesn't matter:** on night 3 the fighter spent 4 swings across 3.5 s on a multi-hit enemy at (9,3) (t 604-608, Strike without Kill; most likely the Lodger) while the pursuer shoved Wren into the stairs. Multi-hit enemies far from her are pure distraction for an aggressive player.
- **Stir never moved:** 0 pips in the whole run. Every loss was the stairs before Stir could matter.

## Balance numbers

fighter-1, one row per try. "Far pushes" = Push cues (incl. night-1 "caught") with Theo 2+ tiles (Chebyshev) from her tile.
fps = average / worst one-second sample during the Night phase, **under 4-way load**.

| Night (try) | events line | Outcome | Seconds | Kills | Swings/strikes | Parries | Hits on Theo | Lowest Nerve | Pushes on Wren (steps) | Shoves landed (blows) | Far pushes / Push cues | Stir pips | fps avg / worst | worst frame |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1417 | **Dawn** | 540 | 104 | 104 / 104 | 0 | 0 | 100 | 5 (4 more caught by the guard) | 9 | 7 / 9 | 0 | 20.4 / 8 | 311 ms |
| 3 (1) | 1556 | Stairs | 35 | 7 | 15 / 17 | 0 | 0 | 100 | 3 (2 shoves + 1 drift) | 2 | 2 / 2 | 0 | 14.2 / 5 | 1975 ms |
| 3 (2) | 1614 | Stairs | 13 | 1 | 1 / 1 | 0 | 0 | 100 | 3 | 3 | 3 / 3 | 0 | 15.2 / 7 | 1351 ms |
| 3 (3) | 1709 | Stairs | 22 | 4 | 8 / 9 | 0 | 0 | 100 | 3 (2 + drift) | 2 | 2 / 2 | 0 | 14.5 / 6 | 1583 ms |
| 4 (1) | 1777 | Stairs | 13 | 2 | 2 / 2 | 1 | 1 | 96 | 3 | 3 | 3 / 3 | 0 | 14.6 / 7 | 1495 ms |
| 4 (2) | 1887 | Stairs | 19 | 5 | 10 / 10 | 1 | 1 | 96 | 3 | 3 | 3 / 3 | 0 | 19.8 / 6 | 1467 ms |
| 4 (3) | 1998 | Stairs | 21 | 7 | 11 / 12 | 2 | 1 | 98 | 3 (2 + drift) | 2 | 2 / 2 | 0 | 27.7 / 16 | 1047 ms |

After 3 losses on night 3 the pilot took "Let morning come" (night 3 → 4, correct); after 3 on night 4 the campaign ended (line 2004-2005).
Night 2: never played (B1).

Other numbers:
- **Time to kill:** light enemies (Mites, Unsent) die to one strike, every time (104/104 on night 1). From spawn to kill: about 2 s when the fighter is free (e.g. spawn 44.76 → kill 46.79), median about 6 s across night 1 (FIFO match of Spawned/Kill cues, rough). The Lodger takes several strikes (night 3 try 1: 17 strikes for 7 kills).
- **Wind-up to shove (Telegraph → Push):** 0.51-0.74 s, typically 0.55-0.65 s; one 0.27 s (night 3, overlapping wind-ups). ch02's floor is 0.34 s.
- **Enemy reached her while the fighter fought elsewhere:** 22 of 24 Push cues in the run (92%); on nights 3-4, 15 of 15.
- **Hits on Theo never moved her:** 3 Hurt cues in the run (night 4), none on the same tick as a Push (e.g. Hurt tick 583 vs Pushes 567 and 598). The bodyguard rule held.
- **Pursuer present:** a pursuer was on her in 220 of 546 one-second samples on night 1 (40%).
- **Spawns:** night 1 one Mite about every 4 s; nights 3-4 open with 3-4 enemies at 5 s (two pursuers at once), a Lodger at 10 s and 30 s.

fighter-2 (repro, seed 7, `-pilotNights 2`), same format:

| Night (try) | events line | Outcome | Seconds | Kills | Parries | Hits on Theo | Lowest Nerve | Pushes on Wren | Shoves landed | Far pushes | Stir pips | fps avg / worst | worst frame |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1468 | **Dawn** | 540 | 102 | 0 | 0 | 100 | 8 | 14 | 12 | 0 | 20.0 / 8 | 317 ms |
| 3 (1) | 1566 | Stairs | 21 | 4 | 0 | 0 | 100 | 3 | 2 | 2 | 0 | 16.9 / 5 | 2552 ms |
| 3 (2) | 1663 | Stairs | 20 | 4 | 0 | 0 | 100 | 3 | 2 | 2 | 0 | 15.7 / 6 | 2228 ms |
| 3 (3) | 1755 | Stairs | 20 | 4 | 0 | 0 | 100 | 3 | 2 | 1 | 0 | 15.7 / 8 | 1505 ms |

Same shape with another seed: a trivial night-1 dawn (0 hits on Theo), then night 3 (not 2) lost three times in about 20 s, 3 steps each time.

## Performance

All under a 4-way load (three other copies of the game playing at the same time), Intel Iris Xe, 1280x720 windowed:
- Night 1: 20.4 fps average, worst one-second sample 8 fps, worst single frame 311 ms (one `hitch` anomaly, line 1350).
- Nights 3-4: 14-28 fps average; the first second of every night drops to 5-8 fps with a 1.0-2.6 s freeze (B4).
- The 3D view was never flat grey: 0 of 2 launches, 0 `"flat":true` of 133 view-checks (69 in fighter-1, 64 in fighter-2). I could not reproduce the grey-screen report.
- Player.log: no exceptions, errors or warnings beyond the URP note "Reduced additional punctual light shadows resolution by 4 to make 24 shadow maps fit in the 2048x2048 shadow atlas" at startup.
- No out-of-world, in-wall, stuck-clock, stuck-menu or end-card-ignored anomalies.

## Pilot limits

- The fighter always chases the nearest enemy and never peeks, steers (Q), blocks or stands guard; lucidity sat at the 300 cap unused for most of night 1. Its losses on nights 3-4 are partly that choice; the game's part is how little room the bed-to-stairs distance and the double pursuers leave (B2).
- It aims at flying enemies, so many screenshots look at the ceiling or into a wall at close range; some of the "can't see the enemy" darkness is the pilot's camera, not the scene. The ones that are the game's: enemies are small and dark against a dark house, and they come from behind or the side (amber chevrons on screen in `0139`, `0156`, `0178`, `0212`).
- It parries only when an enemy is within 3.5 m of Theo and winding up, so its 0 parries on night 1 mean nothing attacked Theo, not that parry failed.
- The double `scene` lines on every load (e.g. lines 1422-1423) are the pilot's logger firing twice; the retry loads stayed on the same night, so they are not two scene loads.
- Screenshot numbers skip (0216 numbered, 190 files): tagged shots overwrite or skip numbers; nothing is missing from the event list.
