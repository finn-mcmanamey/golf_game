# Guardian playtest (autopilot `-pilot guardian`)

Played 2026-12-10, build 0.1.0, Intel Iris Xe (D3D11; Unity refuses D3D12 on this GPU), 1280x720 windowed.
I looked at 85 screenshots: about 60 opened one at a time and the rest on 2x2 contact sheets. I read every `cue`, `steer`, `night-end` and
`anomaly` line, and all three Player.logs.

| Run | Folder | Command (besides the usual size / out / save / log arguments) | What it covered |
|---|---|---|---|
| 1 | `Docs/playtest/runs/guardian-1` | `-pilot guardian -pilotNights 4`, empty save | the "full campaign": it played nights **1, 3, 5** (see bug 1) in 12.5 min |
| 2 | `Docs/playtest/runs/guardian-2` | `-pilotNights 3 -pilotSeed 7`, empty save | repro: again went 1 → 3 |
| 3 | `Docs/playtest/runs/guardian-3-night2` | `-shotNight 2 -pilotMinutes 6 -pilotSeed 11` | night 2, the night the campaign skips, played 4 times. `-shotNight` is a dev argument: it forces night 2 on every load, so the run repeats night 2 |

## Summary

1. **Blocker: one Enter on the dawn card moves the story on two nights.** Night 1 goes to 3, and 3 goes to 5. With a keyboard, nights 2 and 4 are never played. Seen in 2 of 2 campaign runs.
2. For a careful guardian the game is **never in danger**. Across 9 nights (7 different ones counted by number) Wren was never pushed or drifted closer than **2 steps from the red**. Stir stayed at **0 pips** and every night ended at dawn. Theo lost at most 8 Nerve.
3. **Night 1 is 9 minutes in which nothing reaches her.** She was hit 0 times and moved 0 steps, and the pilot killed 102 Unsent. Rules 2-5 (push, aim, parry, stir) were never taught on night 1 because none of their triggers happened. Rule 2 first showed up mid-fight on night 2 or 5.
4. **Rugs exist but never catch her.** Two are set in the scene: the night-1 teaching rug at (2,2) and a rug at (3,4). They show as gold dotted squares, not as rugs. There were 0 `Rug` cues in 9 nights. The night-2+ rug at (3,4) is off her bed→stairs path, and **prep is not player-facing**: nothing in the game lets you place one. Yet the dawn card says *"Get it ready"* and the Rule 2 card says *"A rug on her way to the red catches her there."*
5. Drift warning, Steer and the "2 STEPS FROM THE STAIRS" banner work and read well. **Peek barely changes the view.** Performance under a 4-way load was 13-23 fps on average, with a 1.3-2.1 s freeze at the start of every night. The flat-grey view happened **0 times** in 3 launches (169 view-checks).

## Bugs

### 1. Enter on the dawn card skips a night (it advances two): **blocker**
- **Repro:** use an empty save and play night 1 to dawn (or any night). On the end card, which says "ENTER NEXT NIGHT", press Enter once.
- **Seen:** the scene loads twice about 0.04 s apart and the next night is **3** (then **5**). The HUD and the save agree: `progress.sav` ends with `"night":"5","best":"5"` after 3 dawns. Nights 2 and 4 never ran. The pilot stopped after "night 5" because it thought it had passed `-pilotNights 4`.
- **Expected:** one press → night 2.
- **Evidence:** `runs/guardian-1/events.jsonl` L1287 (night-end, night 1), L1292-1293 (two `scene` events, both `night:3`). L1573 → L1579-1580 (`night:5`). Repro in `runs/guardian-2/events.jsonl` L1301 → L1306-1307. Screenshot `runs/guardian-1/shots/0152_n1_0568s_endcard.png` shows the focused **Next night** button plus "ENTER NEXT NIGHT".
- **Likely cause (read, not changed):** `Hud.cs:740` focuses `btnTryAgain`. Enter then fires both the button's `clicked` (`Hud.cs:49` → `D.Restart()`) and `Act.Restart` (Enter) in `NightDirector.Update` L217 → `Restart()` again. Each call does `++NightNumber`. After a *loss* the same double call runs `TryAgain()` twice, which is harmless. In the night-2 run (bug repeats harmlessly there: L256-257, L497-498, L756-757 are double loads) the night stayed 2 only because `-shotNight` forced it. A pad (Square/X = Restart, Cross = submit) probably doesn't double-fire, but I didn't test that.

### 2. A 3-step Wardrobe slam goes in a straight line, not along her drift path: **minor** (rules don't match STATE.md)
- **Repro:** night 2 (run 3, first attempt). Wren is on her bed (1,1) and the Lodger/Wardrobe slam lands at 0:65.
- **Seen:** she went (1,1) → (1,2) → (1,3) → (1,4), straight down the wall, and ended no closer to the stairs (3 steps away either way). `NearHazard` fired mid-slide. Screenshot: `runs/guardian-3-night2/shots/0021_n2_0066s_push.png` ("THUD · WREN STUMBLES 3 STEPS").
- **Expected (STATE.md, "What a shove does"):** "drags her toward the nearest red along her own drift path (1 step, the Wardrobe 3)". Along her drift path, (1,2) → (2,2) → (3,2) is the stairs, so this slam should have **ended the night**.
- **Evidence:** `runs/guardian-3-night2/events.jsonl` L169-171. `House.Push` repeats one direction for every step (`Rules/House.cs`, `Push`). Either the doc or the rule is wrong, and right now the Wardrobe is much less dangerous from the bed than designed.

### 3. The teaching prompts contradict each other about where diamonds come from: **minor**
- The Steer card says *"Diamonds come from parries. Spend one to bring her back."* (`runs/guardian-1/shots/0162_n3_0598s_guide.png`). The "Gone" prompt says *"Every nightmare you destroy builds lucidity"* (`0168_n3_0614s_every5s.png`).
- The data agrees with the second one: night 1 filled all 3 diamonds (300) from **102 kills and 0 parries** (`guardian-1/events.jsonl` L180, first `LucidityFull` with `parries:0`).

### 4. Rule cards arrive mid-fight, faint and under the weapon: **minor** (needs a human look)
- Rule 2 ("Red is where she gets hurt. Gold catches her.") first appears ~1 s after the first push. For a guardian that was night 5 in run 1 and night 2 in run 3. Both screenshots show the card at low opacity, drawn **behind** Theo's first-person weapon, with combat VFX over it: `runs/guardian-1/shots/0197_n5_0688s_card.png`, `runs/guardian-3-night2/shots/0081_n2_0260s_card.png`.
- These may be fade-in frames (the pilot shoots on the cue). Even so, the card is layered under the view model.

### 5. Small text and number issues: **minor**
- Drift caption grammar: "THE STAIRS **IS** 3 STEPS AWAY" (`0159_n3_0591s_driftwarn.png`).
- Night 1's dawn card says *"Tonight the dream caught her at every edge"* when she was never moved (`0152_n1_0568s_endcard.png`). It also says *"Tomorrow evening you'll be in her house before she sleeps. Get it ready."*, but there is no prep phase (known gap, still confusing).
- The "Next time" line on nights 2, 3 and 5 is always *"The next night is longer, and the Unsent come in numbers."*, but every night after night 1 is 75 s.
- The hour card says *"Help Wren rest. Night 1 of 3"*, yet the campaign carries on to "NIGHT 5" (with bug 1, night 5 is only the third night you play).
- The end-card map crowds HER BED / YOU / WREN / STAIRS into the same top-left corner (`0215_n5_0741s_endcard.png`).
- The night-end stat `pushes` counts drift steps too (night 3: `pushes:3`, 0 Push cues). Analytics only.
- **Pilot logging, not the game:** 5 of 218 screenshots are logged but missing (two shots in the same frame, e.g. `0051_n1_0190s_chime.png`).

## Confusing moments

- **Peek (R) hardly changes anything.** In the 7 frames caught *during* a peek (e.g. `guardian-1/shots/0021_n1_0076s_every5s.png`, `0166_n3_0609s_every5s.png`, `0191_n5_0679s_every5s.png`) the view is the same room with the same red hatching and gold dots, because Ghost-lite now always draws those. The weapon is hidden, enemies stay visible, and there is no "real house" tint or label. The prompt promises "The blue trail is her safe way back to bed". On her bed there's no trail, and I never caught a frame with one. Peek does give readable information, but you can't tell you're peeking.
- **"Q · STEER HER ONE STEP HOME" shows all night 1 with 3 full diamonds** while she is asleep on her bed, where Steer does nothing (`0092_n1_0342s_every5s.png`).
- **Where is Wren?** Body-blocking means facing the threat with her behind you, so in most night-3/5 shots she is off-screen and a giant Lodger mannequin fills the view (`0161_n3_0594s_peek.png`, `0213_n5_0739s_every5s.png`). The red banner "2 STEPS FROM THE STAIRS" is what tells you how close she is, and it works. It's missing on the very frame she steps (`0169_n3_0615s_nearhazard.png`) but there a moment later (`0162_n3_0598s_guide.png`). The small ring label ("1 STEP · OPEN FLOOR · STAIRS: TO YOUR RIGHT") is about the *next push*, and next to the banner it's easy to misread as her distance.
- **Rugs read as gold dotted outlines** on the floor (`0003_n1_0004s_peek.png`, near the stairs in most shots), not as rugs. The end-card map shows them as dotted squares. Nothing ties them to the word "rug" except the Rule 2 card.
- **Drift warning: clearly noticeable.** A top-centre caption "[WREN MURMURS] · SHE'S ABOUT TO WALK · THE STAIRS IS 3 STEPS AWAY" appears exactly 3 s before every step (DriftWarn at ticks 1020/2220/3420, Drift at 1200/2400/3600, every night). **Steer: visibly helps.** "Guide" puts her back on the bed the same frame, and the banner disappears.

## Not-fun moments

- **Night 1 (9:00) is a shooting gallery with no stakes for a guardian:** 54 waves of single Unsent, 102 swings, 102 kills, 0 hits on anyone. The every-5 s shots (`0011…0148_n1_*`) are the same view of the stair rail for nine minutes. The night-1 grace means a careless player can't lose either. The teaching rug sat beside her the whole time and was never needed.
- **Drift nights are solved by one rule:** steer whenever she's off the bed. She steps every 20 s, the stairs are 3 steps away, and one Steer costs ~10 kills of lucidity. She never got past (1,2). Without any steer she'd reach the stairs at exactly 0:60 of 1:15, so the whole drift threat is "remember to press Q once".
- With poorer parrying (run 2, 1 parry), lucidity was the limit and she sat 1 step off bed for 17-18 s waiting for a diamond (`guardian-2/events.jsonl` L1308-1575). That was still never dangerous.
- Stir never moved. Nothing in 9 nights put two shoves on her close together, so the eye in the corner is decoration for this style.

## Balance numbers

Lucidity earned = steers × 100 + lucidity left at dawn (night 1 was capped at 300). "Closest" = fewest walkable steps to any red tile.

| Run · night | Outcome | Seconds (game / real) | Shoves that reached her | Drift steps | Steers used / lucidity earned | Closest to red | Stir pips | Kills / parries / hits on Theo | fps avg (min) |
|---|---|---|---|---|---|---|---|---|---|
| 1 · N1 | Dawn | 540 / 563 | 0 | 0 (drift off) | 0 / 300 (capped) | 3 (bed) | 0 | 102 / 0 / 0 | 19.2 (8) |
| 1 · N3 | Dawn | 75 / 80 | 0 | 3 | 3 / ~510 | 2 (stairs) ×3 | 0 | 21 / 6 / 0 | 14.8 (5) |
| 1 · N5 | Dawn | 75 / 83 | 1 (1 step) | 3 | 4 / ~610 | 2 (stairs) ×4 | 0 | 31 / 6 / 0 | 22.8 (6) |
| 2 · N1 (seed 7) | Dawn | 540 / 563 | 0 | 0 | 0 / 300 | 3 | 0 | 102 / 0 / 0 | 22.7 (6) |
| 2 · N3 | Dawn | 75 / 79 | 0 | 3 | 2 / ~260 | 2 ×3 (ended off bed) | 0 | 21 / 1 / 1 | 64.2 (34)* |
| 3 · N2 #1 | Dawn | 75 / 82 | 1 (**3-step slam**) | – | 3 / ~400 | 2 (passed (1,2) mid-slam) | 0 | 17 / 4 / 1 | 15.6 (7) |
| 3 · N2 #2 | Dawn | 75 / 85 | 0 | – | 0 / 300 | 3 | 0 | 17 / 4 / 0 | 13.0 (5) |
| 3 · N2 #3 | Dawn | 75 / 90 | 1 (1 step) | – | 1 / ~400 | 2 | 0 | 17 / 4 / 0 | 13.0 (5) |
| 3 · N2 #4 | Dawn | 75 / 83 | 1 (1 step) | – | 1 / ~350 | 2 | 0 | 17 / 2 / 0 | 15.2 (6) |

\* the other playtesters' copies had finished, so this night ran nearly alone.

There were 0 Rug, 0 Caught, 0 StirPip and 0 Lost cues, and nothing ended in "let morning come". Night 2 isn't a wall for a guardian: 17 Unsent and 2 Lodger visits, 0-1 shoves.

## Performance

- **Load:** runs 1-2 shared the PC with 3-4 other pilot copies (the 4-way load). Runs 2 and 3 also ran at the same time as each other, so up to 6 copies. The fps numbers are under load, not what one player would see.
- Night averages were 13-23 fps and minimum snaps 5-8 fps. 148 of 546 night-1 snaps had a frame over 100 ms. With the load gone (run 2, night 3) it averaged 64 fps, minimum 34.
- **Freeze at every night start:** 1.3-2.1 s on tick 2-4 after the scene reload (`guardian-1` L1297 1868 ms, L1584 1860 ms; `guardian-2` L1311 1280 ms; `guardian-3-night2` L261/L502/L761 1.9-2.1 s). It happens every time, so it's probably first-use shader/asset work rather than load spikes.
- The other "hitch" anomalies were 250-570 ms, scattered, and probably caused by the load.
- **Flat-grey view: 0 of 3 launches.** 169 view-checks all came back `flat:false` (72 + 64 + 33).
- Player.log has no errors or exceptions. Its only warning is the shadow atlas: "Reduced additional punctual light shadows resolution by 4 … 24 shadow maps".

## Pilot limits

- The `peek` screenshot is taken on the **press** frame, before the peek view renders, so all 53 `peek` shots show the normal dream view. I judged peek from the 7 every-5 s frames that happened to land inside a 1.5 s peek.
- The pilot steers the instant a diamond is full and she's off the bed. A human would hesitate, so drift will be more dangerous for people than these numbers suggest.
- The pilot aims at flying Unsent and often stares at the ceiling (`0015_n1_0050s_every5s.png`). It stands so close to the Lodger that the mannequin fills the frame. Those are pilot framing choices.
- The pilot can't do prep: no rug-moving or day phase exists to test. It also never presses Steer on the bed, so it can't tell whether a wasted Q costs anything.
- Nights 2 and 4 in the campaign were only reachable with the `-shotNight` dev argument, and night 4 wasn't played at all. Night 5 isn't a designed Home 1 night: the hour card says the home has 3.
- Event shots fire on the cue frame, so banners that appear a frame later (the "2 STEPS" banner, card fade-ins) can be missing or faint in them.
