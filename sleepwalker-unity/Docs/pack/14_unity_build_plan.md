# 14 · Unity build plan

**Chapter owner:** build plan. **Status:** v1.4 (bodyguard rule), 10 Dec 2026; v1.1 (refresh), 9 Dec 2026. **Binding canon:** `00_CANON.md` v1.4.
**Reader:** the Unity thread that works on the user's Windows PC (Unity **6000.6.12f1**, Personal) through a remote session, tonight and after.
On the PC this file arrives as `sleepwalker-unity/Docs/pack/14_unity_build_plan.md`.

Paths in this chapter are relative to `sleepwalker-unity/Assets/Sleepwalker/` unless they start with `sleepwalker-unity/` or `/mnt`.
Test kinds use chapter 10b's letters: **A** automated (Unity Test Runner in batch mode, or `dotnet test`), **B** seeded bot run, **C** capture for human review, **H** human playtest, **M** manual check.

> **Changes in v1.4: bodyguard rule (2026-12-10)**
> - **The Unity build already did it.** The user playtested two Unity builds and changed the core rule (canon ruling 18): nightmares go for the Sleeper, a nightmare that reaches her shoves her,
>   hits on Theo only hurt Theo. The PC build has it **merged** (branch `experiment/bodyguard`; the branch was not on GitHub when this plan was regenerated, so the plan trusts the user's report).
>   It is now row 12 of the "already on the PC" table, and nothing here rebuilds it.
> - **New item T17** (Tonight, right after T01): read the merged bodyguard code, record how it decides each of ch02 §6.0's rows in `STATE.md`, keep the PC's playtested numbers (and report them),
>   and add only what is missing: one pursuer on Home 1 night 1, want-lines, hit-stagger and 3 s aggro, Theo's body blocking a dive, dodges not protecting her. It maps to ch12's new **v1-17**. T04 and T05 now come after it.
> - **Replaced the items built around "a hit on Theo pushes her":** T05 locks the shove's direction from the attacker to her; T07's Rule 1 is "Keep them off her" and Rule 3 "Get in the way"; T08's ring adds pursuer ticks;
>   T09 names the attacker and Theo's position; T12 logs shoves and intercepts; T14's P-dash and P-aim become P-guard and P-hitfirst; T15's Stir is fed by shoves on her only;
>   N09 retires `BlockStillPushes` for `BlockInTheLineStopsTheShove` and `DodgeLetsTheShoveThrough`; N10 gains targeting, pursue tokens and aggro (+1 h); N11 and N12 shove her; N14's push budget caps shoves on her; N19's bots are dodge-only and guard bots.
> - Estimates: Tonight 21 → 22.75 h (T17 1.5, T08 +0.25); Next 72.5 → 73.5 h (N10 +1); to v1 136 → 138.75 h. Upgrade items: 13 (T17 added).

> **Changes in v1.1 (refresh)**
> - **Starts from the PC build (ruling 16).** The Unity thread's PC build already has an intro card, a UI Toolkit HUD, glowing hazards, a gentle night 1, an end screen with tips, a dressed dream house (moon shafts, floating furniture, a ceiling table), head-bob, particles, synth audio, settings and saves. None of them is rebuilt: 12 items (T04, T11, T06, T10, T07, T09, T16, T03, N21, P09, P11, P12) are now marked **upgrade**, say what already exists and give only the gap (§1.2). T01 now inventories those features first.
> - **Tonight follows chapter 12 §7**, now published: each of its 16 v1 changes maps to an item (§4.1). New items: **T13** pause and journal (split out of T06), **T14** prompt queue, **T15** Stir as one pure meter, **T16** title screen and settings basics, and **N25** drift warning (in Next, because drift is off on nights 1–2). Tonight is listed in ch12's priority order, not ID order; T02 moves up because the cards and prompts print its key names.
> - **Rulings 13–15 applied.** Night 1 has no prep and the first Waking Hour is day 2 (T04, N06, N22, N23); the prologue is about 6 minutes (L06); Peek is prompted on night 2 (T14); the journal map follows ch04 through `house.txt` (T13, N16); Stir is ch02's three pips, written once for the greybox (T15) and the core (N03, which also asks for `src/09` to match); drift and walk-back are 8-way with the corner rule (N04). Every row of §1.4 now names the ruling or owner that settles it, and eight new rows were added.
> - **Teach-night guard** (ch12 decision 6) added: Home 1 night 1 can't be lost. T04 and T15 build it on the greybox, N15 moves it into the rules, N19 gates it with bots.
> - **Renamed, same IDs:** T06 "UI Toolkit HUD and the pause journal" → "HUD to chapter 12's spec" (pause moved to T13); T09, T10, T11 and T12 retitled to their new scope; N03 "Stir: chapter 02's three-pip model" → "Stir in the core: NightSim uses T15's meter"; N15 adds "the teach-night guard"; N22 adds "(first day before night 2)". No ID was removed or reused.
> - **Estimates re-checked.** Tonight 14 → 21 h: four new items (+6 h), wider scope from ch12 on T01, T02, T04, T05, T09 and T12 (+2.75 h), credit for what exists on T06, T10 and T11 (−1.75 h). Next 72 → 72.5 h (N25 +1.5, N15 and N16 +0.5 each, N03 −1 now that T15 writes the meter, N21 −1 for the existing dressing). Then 45.5 → 42.5 h (P09, P11, P12 −1 each: audio, saves and settings exist). To v1: 131.5 → 136 h.

## Decisions first

| # | Decision | Why |
|---|---|---|
| 1 | **Conform the sibling project; don't restart.** This is chapter 10's P000 answer: *port pieces*. | It opens in 6000.6.12f1, builds a Windows player and passes its 7 tests on the PC. Its folders, asmdefs, importer and "gameplay moves bodies" rule already match ch09 and ch11. |
| 2 | **Start from what the PC build already has** (ruling 16). Eleven features exist; 13 items extend them and state only the gap. | Redoing a working HUD, end screen or dream house costs hours and loses work the user has seen. T01 inventories the files first. |
| 3 | **Tonight is chapter 12's v1 list on the existing greybox** (17 items, 22.75 h), in ch12's priority order, before any rules port. Must-haves: T01, T17, T04, T11, T06, T05, T08, T10, T12 (11.25 h). | Canon 11 makes onboarding the top v1 priority and ch12 owns it. Everything Tonight is UI, data or presentation that survives the port: the ring, prompts, cards and ghost-lite read a `ForecastAdapter`, which N16 points at the new core; Stir and the prompt queue are pure code the core reuses. |
| 4 | **Next moves the night into the deterministic core from `pack/src/09`**, then builds Home 1 as 14 Gull Lane and Waking Hour v0 (25 items, 73.5 h). | Replays, checkpoints, Try again and bots all need integer rules on ticks (ch09). Each item is small and has a headless test. |
| 5 | **Then** adds the look (URP tiers, fog, Tether and ghost shaders, light), an audio wrapper and saves (13 items, 42.5 h). **Later** is Homes 2–8, the hub, FMOD and Steam (chapter 10's schedule). | Look and sound sit on stable rules and scenes, so they are not redone. |
| 6 | **Home 1 is rebuilt from text data** (`house.txt`, ch04 §5.1). A checked draft of the upper floor is in §5.1. The 16 × 11 greybox house stays only as a test fixture. | The greybox map breaks ch04's bed invariant (stairs 2 steps from the bed) and isn't Wren's house. |
| 7 | **Characters stay code-built in Blender** (canon 9). Stand-ins until P07: Mite plays the Unsent, Lodger plays the Wardrobe; Reacher and Bailiff sit out Home 1. | No paid Meshy. The generator already runs in the cloud (`characters/src/build.py`). |
| 8 | **Where chapters disagree, canon's rulings decide, then the owner** (§1.4): rulings 13–15 for the first Waking Hour, Peek, the journal map, Stir and 8-way drift; ch12 for teaching order and text; ch02 for controls and camera; ch03 for injuries; ch04 for the Home 1 plan; canon for the Unity version and characters. | One rule, so the PC thread never has to choose. |
| 9 | **Work rules on the PC** (§2): one item at a time in list order, A tests first, a local commit per green item, never ask the user to run git, never mark an H test passed. | The user will not run git commands, and the run is unattended. |
| 10 | **v1 = Home 1 playable end to end at greybox-plus quality** (§8), with all scored logic deterministic and tested. | It is the smallest thing that proves onboarding, the bodyguard rule, the day and the night together. |

---

## 1. Current state of the Unity project

Read from branch `claude/project-thread-404h4r`, commit `5e7ee62` (the branch head on 9 Dec, the same commit chapter 09 read), plus what the PC session reported the same day:
the project opens in 6000.6.12f1, 7 EditMode tests pass, and `Builds/Windows/Sleepwalker.exe` builds and runs. The PC cannot push to GitHub yet, so its working copy holds files the branch does not (§1.5).
§1.1 describes the branch; §1.2 adds what the Unity thread has built on the PC since, which this plan extends rather than redoes (ruling 16).

### 1.1 What exists

| File | What it does | Verdict |
|---|---|---|
| `Rules/House.cs` | Pure C#: the 16 × 11 greybox map as a `string[]`, 4-way `Snap(float, float)`, `Push` (wall bump, rug catch, hazard ends), breadth-first `Drift`, `GuideHome`, a float mulberry32 | Replaced by the src/09 core (N01, N04); kept only as rules v1 or deleted (N18) |
| `Rules/Sleepwalker.Rules.asmdef` | `noEngineReferences: true` | Keep |
| `Runtime/NightDirector.cs` | The night: a `Time.deltaTime` clock to 75 s, a hard-coded spawn schedule, a drift timer, hitstop via `Time.timeScale`, the verdict text and an `OnGUI` HUD | Split up: script T04, HUD T06, end card T09, clock and rules N08, N14, N15 |
| `Runtime/DreamPlayer.cs` | First-person move, look, dash, swing, block, parry and lucidity, read straight from `Keyboard.current` / `Mouse.current`, in floats | Input T02, camera T03, rules N09; becomes `PlayerRig` |
| `Runtime/Nightmare.cs` | Bill (dive) and Wardrobe (slam) state machines with float timers; damage on contact | Lock fix T05; rules N10–N12; becomes `EnemyView` (N18) |
| `Runtime/SleeperView.cs` | The Sleeper's glide, a 3-point `LineRenderer` Tether, a floating 3D arrow for the next push, the ghost house while peeking | T08, T10, T11; shaders P04, P05 |
| `Runtime/CharacterRig.cs` | Animator bridge: `Speed` plus triggers `Telegraph Attack Hit Stagger Die`; ignores missing parameters | Phase + PhaseT (N18) |
| `Runtime/Grid.cs` | Tile ↔ world at 1.6 m a tile | Keep: it is already 0.8 m × 2 |
| `Runtime/Tune.cs` | Every number as a float in seconds on the Inspector | `tune.json` + `TuneAsset` (N05) |
| `Editor/NightSceneBuilder.cs` | Builds `Night.unity` from `House.Map` by code: boxes, lamps, fog, a post profile, ghost house, player, Sleeper, enemy prefabs; a CLI build | Keep the pattern: `HouseSceneBuilder` and `DreamSceneBuilder` (N20, N21); post moves to P01 |
| `Editor/MeshyAnimators.cs` | `AssetPostprocessor`: Humanoid for Sleeper, Theo, Bailiff; Generic for the rest; root XZ locked; one controller per character | Keep; Phase + PhaseT (N18, P07) |
| `Tests/HouseTests.cs` + asmdef | 7 EditMode tests | Folded into `Tests/EditMode` (N01) |
| `Characters/*/*.fbx` | 6 code-built dolls, 67 clips, `Armature\|<clip>` takes, about 11 MB, not in LFS | Keep; regenerated in P07 |
| `README.md`, `.gitignore` | "Create a Unity 6 project with the URP template in this folder" | A folder `CLAUDE.md` and README update (T01) |

### 1.2 What is greybox, and what the PC has added since

**At `5e7ee62`** it worked but was a placeholder: the house is grey boxes on a single storey, and it is not Wren's house; a night is 75 seconds; enemies are a box (Bill) and a tall box (Wardrobe) unless the dolls load; the Sleeper is a glowing capsule at human size; the Tether is a three-point line; the HUD is `OnGUI` text with the controls written across the top; tells flash red; the post profile uses ACES and URP's film grain; there is no sound, no day layer, no saves, no title screen and no pause.

**Since then, on the PC** (reported by the Unity thread on 9 Dec; not on GitHub yet, so this plan trusts the description and T01 records the files): an intro card, a UI Toolkit HUD, glowing hazards, a gentle night 1, an end screen with tips, a dressed dream house (moon shafts, floating furniture, a ceiling table), head-bob, particles, synth audio, settings and saves. Each is extended by the items below and never rebuilt; each upgrade item's "Already on the PC" line says what it starts from.

| Already on the PC | Extended by (never rebuilt) |
|---|---|
| Intro card | T07 |
| UI Toolkit HUD | T06, T15 |
| Glowing hazards | T10 |
| Gentle night 1 | T04 |
| End screen with tips | T09 |
| Dressed dream house (moon shafts, floating furniture, a ceiling table) | T11, N21, P03 |
| Head-bob | T03 |
| Particles | N21 |
| Synth audio | T11, P09 |
| Settings | T16, P12 |
| Saves | T07, T16, P11 |
| Bodyguard rule (branch experiment/bodyguard, merged on the PC; reported 10 Dec) | T17, N10 |

**Still missing, as far as reported:** the locked forecast and the ring; rule and chime cards; prompts; pause and the journal; Stir; the teach-night guard; the title screen; and the whole deterministic core.

### 1.3 What contradicts the pack

| # | Project today | Pack | Fixed by |
|---|---|---|---|
| 1 | Scored logic lives in MonoBehaviours with `Time.deltaTime`, `Vector3` and float timers | All scored logic in `Sleepwalker.Rules`, integers on 60 Hz ticks (09 §4.1, §21 #1) | N08–N10, N18 |
| 2 | Hitstop sets `Time.timeScale = 0.05`, which also slows the night clock | Hitstop counted in rules ticks; the bridge runs on unscaled time (09 §4.3) | N08 |
| 3 | `House.Snap` is 4-way on floats; `Rng.Next()` returns a float (the purity lint fails on both lines) | `Fix.Snap8` with axis bias; `SwRng` returns integers (canon 2) | N01, N04 |
| 4 | 75-second nights, no Stir, no chimes | 3 dream hours of ~3 min with chimes; Stir with ch02's 3 pips (canon 3–4, ruling 15) | T04, T15, N03, N15 |
| 5 | Hazards: stairs, stove, hearth, front door | Plus window, water and the drop (Wren's ladder gap) | N04 |
| 6 | `ProjectSettings/`, `Packages/` and `.meta` files are not on the branch; FBX files are not in LFS | Commit them; Force Text; LFS (09 §3) | T01 (local), L01 (push) |
| 7 | Night 1: Bill trios from 0:05, two Wardrobe attacks, drift every 20 s (the PC's gentle night 1 has since softened this) | Home 1 night 1 per ch12 §3: 3 hours with a Quiet each, one Unsent at a time in view, the Wardrobe only heard, no drift, and it can't be lost (04 §5.1; 02 §7.2; 05 §3; 12 decision 6) | T04, T15 |
| 8 | The push is recomputed from positions at contact, while the arrow shows the live direction of the soonest threat; nothing locks | The direction locks 0.15 s before impact and the locked forecast is exactly what happens (02 §6.3; canon 12) | T05 |
| 9 | Tells flash red | Amber #FFA23A, with a frozen lock hold (canon 12; 11 §6.1) | T05 |
| 10 | Q peeks, E spends lucidity, R restarts; keys read from devices directly | R peeks, Q spends lucidity, E interacts; Input System actions, rebindable (02 §17; 09 §12) | T02, P12 |
| 11 | `fieldOfView` 75 (Unity's value is vertical: about 106° horizontal at 16:9); eye 1.6 m | 90° horizontal; eye 1.25 m for Theo at nine (02 §8) | T03 |
| 12 | `OnGUI` HUD with a controls text line; no Stir, no ring (the PC now has a UI Toolkit HUD) | UI Toolkit to ch12 §5.1–5.2; the Lull ring, Stir pips, lucidity diamonds (02 §10) | T06, T08, T15 |
| 13 | The ghost house shows only while peeking | Ghost-lite (hazards, rugs, beds, the Sleeper) always on; walls only in Peek (02 §2; 07 §3.2) | T10, P05 |
| 14 | The Sleeper is a capsule at human scale with an exponential glide | Drawn ×2 (about 3 m for Wren), 0.30 s a step (03 §4; 11 §5.1) | T11, P07 |
| 15 | Post: ACES tonemapping and URP Film Grain | Neutral tonemapping; our own 24 Hz grain (07 §2.8) | P01, P02 |
| 16 | Animator triggers fire from MonoBehaviour state; clips play freely | Phase + PhaseT scrubbed from rules state (11 §1, §8) | N18, P07 |
| 17 | Enemy kinds Bill and Wardrobe; numbers in `Tune` | Unsent, Crossings-Out and the Wardrobe (05 §3); numbers in json | N11–N13 |
| 18 | Lucidity: 34 a parry, 10 a kill, `GuideHome` for 100 | 50 a parry, 25 a perfect dodge, 5 a swarm kill; Steer refuses hazard steps (02 §12, §16) | N09, N17 |
| 19 | Namespace `Sleepwalker`, type `Tile` | `Sleepwalker.Rules`, `Cell` (09 §21 #9) | N01, N18 |
| 20 | Theo's stand-in wears a hospital gown; Reacher and Bailiff dolls | Striped pyjamas; the Reacher is not in ch05 (11 §11.6) | P07 |
| 21 | It lives in `golf_game`, whose root `CLAUDE.md` describes the golf game | A folder `CLAUDE.md` now, its own repository later (09 open question 1) | T01, L02 |

### 1.4 Where the pack disagrees with itself, and what this plan follows

Canon v1.3's rulings 13–15 settle seven of these; ch13's consistency pass settled two more in the chapters themselves. Rows marked *new* were found in this refresh.

| Topic | One chapter says | Another says | This plan follows |
|---|---|---|---|
| Stir | 09 §5.2 and `src/09`: one meter 0–100, pips drawn at 34/67/100, +6 a step, +8 heavy, +4 bump, −3 a second | 02 §7.4, §12: three pips of 100; +10, +15, +6, +30 knock; −4 a second after 3 s calm; set pips last all night | **Ch02, by ruling 15.** One pure meter (T15) serves the greybox now and the core later (N03). `src/09` still has the old meter and must be updated to match |
| Drift neighbours | `src/09` `DriftPlanner` and its walk-back: 4-way | 03 §14.1: the grid is 8-connected; 04 §5.1's distances (ladder 3, stairs 7) are 8-way. On the Gull Lane draft, 4-way gives 5 and 11 | **8-way with the corner rule, for drift and walk-back, by ruling 15** (N04). Prototyped for this chapter: 27/27 tests pass |
| Ladder fall | 04 §5.1 plan (v1.0): "Top bunk · fall 1" (an injury) | 03 §8.3 and 02 §7.3: ladder slip, no injury, wakes her | **Ch03**, which owns injuries. Settled: ch13's pass made 04 §5.1 agree |
| Wren's bed | 02 §15 (v1.0): Wren sleeps on the top bunk | Canon 12 and 04 §5.1: the single bed; the top bunk is the hazard | **Canon 12.** Settled: ch13's pass fixed 02 §15 |
| Spawns near the bed | 04 §5.1: the shoebox under the bed and the wardrobe are spawn portals | 04 §8.1: no spawn within 5 steps of a bed | Near-bed portals are sound and glimpse only (LURK) on nights 1–2; the Unsent come in from the landing and the box room, each hour's first one 6–12 m in front of Theo (ch12 `FIRST_SPAWN_*`); the night-3 Wardrobe is a scripted boss and exempt |
| Unity version | 07 and 09 (v1.0): 6.3 LTS | Canon 10: 6000.6.12f1 | **Canon 10**; 6.3 LTS notes stay as the fallback |
| Characters | 09 §11, 11 §11 (v1.0): the Meshy pipeline | Canon 9: code-built in Blender | **Canon 9**; the importer and Animator contract are unchanged |
| Eye height in the dream | 02 §8: 1.25 m at nine | 04 §8.1: 1.40 dream metres | **Ch02**, which owns the camera |
| Teaching by text | 02 §15: nothing is taught by text except the peek prompt | Canon 11 and ch12: a lights-out card, numbered rule cards at the moment of need, chime cards, one prompt at a time | **Ch12**, which owns onboarding (canon 11; ruling 14 confirms ch12 over 02 §15). T07, T14 |
| When Peek arrives | 02 §15: peek is taught in hour 2 of night 1 | Ch12 B18: Peek on night 2, 5 s into hour 1 | **Ch12, by ruling 14.** R is bound from T02; T14's P-peek fires only on night 2 |
| Upstairs layout | 04 §5.1: Wren's room and the box room off one landing, as in §5.1's draft | Ch12's journal image draws the rooms in a different arrangement | **Ch04, by ruling 14.** The journal map is drawn from the rules map (T13), from `house.txt` once N16 lands |
| First Waking Hour *(new)* | Canon 3: each night is preceded by a Waking Hour; 03 §9 has a Home 1 day 1 | Ch12 decision 5: night 1 follows the prologue; the first Waking Hour is the evening before night 2 | **Ch12, by ruling 13.** N22 runs night 1, day 2, night 2, day 3, night 3; day 1's content (rug, shoebox) moves to day 2 |
| Prologue length *(new)* | 04 §2.2: about 20 minutes (hub opening + walk-in) | Ch12: about 6 minutes, first push by 6:30 | **Ch12, by ruling 13** (L06) |
| First Steer *(new)* | 04 §5.1: the first Steer on night 2 | Ch12 B11: at the first full diamond on night 1, as a reward | **Ch12** (canon 11): T07's Steer note, N17 |
| Stir on the greybox *(new)* | Ch12 v1-14: add Stir to `House.cs` now | Ch14 v1.0: Stir only in the core (N03) | **Both, written once:** T15 is a pure integer meter in `Sleepwalker.Rules`; N03 plugs it into NightSim |
| Rule-card slow-down *(new)* | Ch14 v1.0 T07: `Time.timeScale` 0.25 while a card is up | Ch12 §5.4, §5.12: 10% for at most 6 s, 0.4 s grace, never during a locked forecast or within 1.5 s of impact | **Ch12** (T07) |
| Night 1's first wind-up *(new)* | Ch12 B6: 0.50 s × 1.3 × 1.15 ≈ 0.75 s; ch14 v1.0 T04: 0.45 × 1.3 s | Ch05 §3: the Unsent's wind-up is 0.45 s; ch02 §11.1: Home 1's `TELE_MULT` is 1.15; `FIRST_SEEN_MULT` 1.3 | **Ch05 for the base, ch02 for the multipliers:** 0.45 × 1.15 × 1.3 ≈ 0.67 s (40 ticks). A note for ch12 |
| The teaching Unsent *(new)* | Ch05 §3: HP 1, one swing kills | Ch12 B6 fail-safe: the first teaching Unsent takes 2 hits | **Ch12** for that one Unsent on night 1 (T04); ch05's stat line stands everywhere else |
| Can night 1 be lost? *(new)* | 02 §7, 04 §5.1: an ending hazard ends any night | Ch12 decision 6: the teach-night guard; Home 1 night 1 can't be lost | **Ch12** (canon 11): T04 and T15 on the greybox, N15 in the rules, N19's bot gate |

### 1.5 What the cloud can't see

- **What the PC built since `5e7ee62`.** Known only from the Unity thread's description (§1.2). T01's inventory confirms it; if a feature is more or less complete than described, the upgrade items' hours move, not their scope.
- **The PC's working copy.** It holds the URP project files Unity created (`ProjectSettings/`, `Packages/`, `Library/`), the built `Night.unity`, generated prefabs and materials, and `.meta` files. None are on the branch. T01 records them and commits them locally.
- **Unity compile errors and PlayMode behaviour.** Only the PC sees them. Every A test in this plan runs on the PC through `tools/pc/run_tests.ps1` (§9.2).
- **The path between them.** The cloud pushes the pack to `sleepwalker-unity/Docs/pack/` for the PC to pull. PC commits can't reach GitHub until L01, so the cloud learns results from `Docs/MORNING.md` and what the PC session reports.

---

## 2. How to work through this list

- **Order.** Tonight, then Next, then Then. Inside a group, **list order** (the # column in §3) is the build order: every dependency points to an earlier item. Tonight's list order is ch12 §7's priority. IDs are kept from v1.0, so they are not always in sequence.
- **Upgrade items** extend a feature the PC build already has (ruling 16). Open `Docs/STATE.md` (T01) first, work in the existing feature's files, keep what works, and close only the gap. If the feature already meets a line of the gap, tick it in `MORNING.md` and move on.
- **Done means green.** Write the A test first when the item has one. The item is done when its tests and every earlier test pass and the project still opens and builds.
- **Commit locally after each green item.** Message: the ID, what changed and why, for example `T04: Night 1 to ch12's script: 3 hours, Quiet, teach-night guard (ch12 §3)`. Never leave the tree broken at the end of a run.
- **The user does not run git.** Never ask them to. The morning note says what was done and what to play.
- **Never mark an H test passed.** Write "awaiting playtest" in `Docs/MORNING.md`.
- **Blocked?** (a download refused, a licence prompt, an install that wants admin rights): log it in `MORNING.md` and move on to the next item that doesn't depend on it.
- **Needs the user's yes, so never on an unattended run:** new accounts or licences (FMOD, Steamworks, Asset Store), anything that costs money, system installs that ask for admin.
- **Estimates** are focused hours for Claude on the PC with Unity open, including test runs, excluding human playtests. Tonight adds up to 22.75 h, more than one 8-hour run. **Run 1: the must-haves, T01, T17, T04, T11, T06, T05, T08, T10, T12 (11.25 h):** ch12's first five changes, the safety net, the bodyguard check (T17) and the build. If that run runs short, T10 waits (the hazards already glow). **Run 2: the rest of Tonight in list order.** T12 always runs last (tests, build, morning note).

---

## 3. Build order at a glance

![Dependency graph of the 17 Tonight items and 25 Next items, laid out by dependency depth, with the longest chain by hours in red](img/14_build_order.jpg)
*Tonight (amber) runs on the existing greybox; Next (teal) builds the deterministic night and Home 1. A dashed box is an upgrade of something the PC build already has; a ★ marks ch12's must-haves. The longest chain, T01 → N19, is 29 h of estimate.*

**Tonight: onboarding v1 (chapter 12 §7), in priority order**

| # | ID | Item | Start | ch12 §7 | After | Hours |
|---|---|---|---|---|---|---|
| 1 | **T01** | Safety net, house rules and an inventory of what the PC build has | new |  | none | 1 |
| 2 | **T17** | Bodyguard rule: check the PC build against chapter 02 §6.0; want-lines and the pursuit cap | upgrade | v1-17 | T01 | 1.5 |
| 3 | **T04** | Night 1 to chapter 12's script, with the teach-night guard | upgrade | v1-1, v1-4, v1-10 | T01, T17 | 1.5 |
| 4 | **T11** | Wren asleep on her bed, drawn ×2; Theo starts safe | upgrade | v1-2 | T01 | 0.75 |
| 5 | **T06** | HUD to chapter 12's spec: objective line, hour bar, priorities | upgrade | v1-3 | T01 | 1 |
| 6 | **T05** | Honest forecast: amber tell, 0.15 s lock, white parry flash | new | v1-5, v1-7 | T01, T17 | 1.25 |
| 7 | **T08** | Lull ring: shove arrow, pursuer ticks, hazard notches, outcome tag, off-screen chevrons | new | v1-4, v1-5 | T05, T06 | 2.25 |
| 8 | **T10** | Ghost-lite: hatched hazards, gold rugs, push chevrons, Tether colours | upgrade | v1-2, v1-6 | T05 | 1 |
| 9 | **T02** | Controls per chapter 02 on an Input Actions asset, with glyphs | new | v1-12 | T01 | 1.5 |
| 10 | **T07** | Lights-out card, rule cards and chime cards | upgrade | v1-6, v1-10 | T02, T04, T06 | 2 |
| 11 | **T09** | "How it happened": push log, cause table, replay map, Try again | upgrade | v1-8, v1-10 | T06 | 1.5 |
| 12 | **T14** | One prompt at a time: the prompt queue | new | v1-9 | T02, T07 | 1.5 |
| 13 | **T13** | Pause and the journal's Tonight page | new | v1-11 | T02, T06, T07 | 1.5 |
| 14 | **T15** | Stir: chapter 02's three pips as a pure meter | new | v1-14 | T06, T07 | 2 |
| 15 | **T16** | Title screen; settings to chapter 12's basics | upgrade | v1-16 | T02, T14 | 1 |
| 16 | **T03** | Camera comfort defaults | upgrade |  | T01 | 0.5 |
| 17 | **T12** | Session log, Windows build and morning note | new | v1-15 | T09, T14, T15 | 1 |
| | | **17 items** | | | | **22.75** |

**Next: the deterministic night, Home 1 and Waking Hour v0**

| # | ID | Item | Start | ch12 §7 | After | Hours |
|---|---|---|---|---|---|---|
| 1 | **N01** | Drop in the rules core from pack/src/09 | new |  | T01 | 1.5 |
| 2 | **N02** | dotnet tests and the purity lint on the PC | new |  | N01 | 1 |
| 3 | **N03** | Stir in the core: NightSim uses T15's meter (ruling 15) | new | v1-14 | N01, T15 | 1 |
| 4 | **N04** | 8-way drift, hazard ties, the drop hazard, snap tables | new |  | N01 | 2.5 |
| 5 | **N05** | Content as text: house, home, nights and tune loaders | new |  | N01 | 2.5 |
| 6 | **N06** | Home 1 rules data: 14 Gull Lane | new |  | N04, N05 | 2 |
| 7 | **N07** | One input frame per tick | new |  | T02, N01 | 1.5 |
| 8 | **N08** | NightRunner bridge on unscaled time | new |  | N05, N07 | 3 |
| 9 | **N09** | DreamerSim: Theo inside the rules | new |  | N08 | 5 |
| 10 | **N10** | Enemy brains and attack data | new | v1-17 | N09, T17 | 6 |
| 11 | **N11** | The Unsent | new |  | N10 | 2 |
| 12 | **N12** | The Wardrobe | new |  | N10, N06 | 3 |
| 13 | **N13** | Crossings-Out | new |  | N10 | 4 |
| 14 | **N14** | Rules Director for Home 1 | new |  | N11, N12, N13 | 3 |
| 15 | **N15** | Dream hours, chimes, Try again and the teach-night guard | new | v1-10 | N03, N08 | 3.5 |
| 16 | **N16** | Ring, ghost-lite and Tether read the rules | new |  | N06, N10, T08, T10 | 3 |
| 17 | **N25** | Drift warning: murmur, dotted chevron, ring tick | new | v1-13 | N04, N16 | 1.5 |
| 18 | **N17** | Steer, the first lucidity power | new |  | N09 | 1.5 |
| 19 | **N18** | Views follow the rules; the MonoBehaviour rules retire | new |  | N11, N12, N16 | 4 |
| 20 | **N19** | Bots and gates for Home 1 | new |  | N14, N15 | 3 |
| 21 | **N20** | Home 1 real house scene, built from data | new |  | N06 | 3 |
| 22 | **N21** | Home 1 dream scene at ×2 | upgrade |  | N20 | 4 |
| 23 | **N22** | Waking Hour v0 and the three-night run (first day before night 2) | new |  | N15, N20 | 4 |
| 24 | **N23** | Listen and the first prep | new |  | N22 | 4 |
| 25 | **N24** | Night 3 climax: the Bottomless Wardrobe (phase 1) and Rest Beat v0 | new |  | N12, N21 | 4 |
| | | **25 items** | | | | **73.5** |

**Then: look, audio, saves**

| # | ID | Item | Start | ch12 §7 | After | Hours |
|---|---|---|---|---|---|---|
| 1 | **P01** | URP quality tiers and Volume profiles | new |  | N21 | 2 |
| 2 | **P02** | SW Final full-screen pass | new |  | P01 | 2 |
| 3 | **P03** | Volumetric fog Renderer Feature | new |  | P01 | 6 |
| 4 | **P04** | Tether tube mesh and shader | new |  | N16 | 3 |
| 5 | **P05** | Ghost-lite shader and the Peek overlay | new |  | N16, N21 | 5 |
| 6 | **P06** | Lighting: baked lightmaps and Adaptive Probe Volumes | new |  | N21, P01 | 4 |
| 7 | **P07** | Character pass in the Blender generator | new |  | N18 | 6 |
| 8 | **P08** | First-person hands v0 | new |  | P07 | 4 |
| 9 | **P09** | Audio wrapper and placeholder sounds | upgrade |  | N18 | 2 |
| 10 | **P10** | Captions for body sounds and speech | new |  | P09 | 1.5 |
| 11 | **P11** | Saves and mid-night resume | upgrade |  | N15, N22 | 3 |
| 12 | **P12** | Settings, rebinding and the reduced-motion preset | upgrade | v1-16 | T16, P11 | 2 |
| 13 | **P13** | Performance pass on the PC | new |  | P03, P06 | 2 |
| | | **13 items** | | | | **42.5** |

**Later: Homes 2+, the hub, Steam**

| # | ID | Item | Start | ch12 §7 | After | Hours |
|---|---|---|---|---|---|---|
| 1 | **L01** | Get PC commits to GitHub, then CI | new |  | N02 | 3 |
| 2 | **L02** | Split sleepwalker-unity into its own repository | new |  | L01 | 2 |
| 3 | **L03** | Home 1 complete: Wardrobe phases 2-3, Echoes, Read, Dream Door, keepsake | new |  | N24, P07 | 40 |
| 4 | **L04** | Home 2 Last Orders | new |  | L03 | 250 |
| 5 | **L05** | Homes 3-8 in canon order | new |  | L04 | 1500 |
| 6 | **L06** | Ward 3 hub, Night Town and the prologue | new |  | L03 | 60 |
| 7 | **L07** | FMOD and Steam Audio behind IAudio | new |  | P09 | 20 |
| 8 | **L08** | Steamworks.NET, depots and the store page | new |  | L01 | 24 |
| 9 | **L09** | Localisation and the rest of accessibility | new |  | P12 | 30 |
| | | **9 items** | | | | **1929** |

Totals: **64 items**. Tonight 22.75 h, Next 73.5 h, Then 42.5 h: about **138.75 h to v1** (§8). The longest chain is T01 → N01 → N05 → N08 → N09 → N10 → N13 → N14 → N19 (29 h). Later follows chapter 10 (about 35 dev-days per home).

---

## 4. Tonight: onboarding v1 and clarity

The playtest said the loop is good but the game doesn't say what to do. Each item below makes one of three things visible: **the goal** (keep her asleep until dawn; keep them off her),
**the threat** (who is going for her, and where its shove would send her, before it lands) or **the consequence** (what just happened to her, and why).
None of it waits for the rules port, and none of it redoes what the PC build already has.

### 4.1 Chapter 12's v1 changes, item by item

Every change in ch12 §7 has an item. Left out of Tonight on purpose: v1-13 (drift warning, N25), because nights 1–2 have no drift. The deterministic halves of v1-10 (N15) and v1-14 (N03) and v1-16's full rebinding (P12) also come later, because they need the rules core or the save format first.

| ch12 §7 | Change | Item(s) |
|---|---|---|
| v1-1 | Make the first night learnable and winnable | T04 |
| v1-2 | Her asleep in her bed; hazards drawn; Theo starts safe | T11, T10 |
| v1-3 | Objective line, hour bar, readable HUD | T06 |
| v1-4 | Spawn in view; warn when you can't see it | T04, T08 |
| v1-5 | The ring at the crosshair, locked before impact | T05, T08 |
| v1-6 | First-shove rule card + push chevron | T10, T07 |
| v1-7 | Amber tells, white parry flash, red only for hazards | T05 |
| v1-8 | Failure card with cause and replay | T09 |
| v1-9 | One prompt at a time | T14 |
| v1-10 | Hours and chimes | T04, T07, T09, N15 |
| v1-11 | Pause and journal | T13 |
| v1-12 | Input actions, gamepad and glyphs | T02 |
| v1-13 | Drift telegraph | N25 |
| v1-14 | Stir replaces dream health | T15, N03 |
| v1-15 | Session log for playtests | T12 |
| v1-16 | Title screen and settings basics | T16, P12 |
| v1-17 | Want-lines and the pursuit cap (v1.4) | T17, N10 |

### 4.2 What night 1 looks like after Tonight

The H checks in §9.3 follow this. Times follow ch12 §3 from the moment the lights-out card appears.

| Time | What happens | Item |
|---|---|---|
| 0:00 | Lights-out card (the intro card, reworded): "Wren Ashby, 12 · asleep in her room" / "Keep her asleep and safe till dawn" / "Night 1 of 3"; any key after 1 s | T07 |
| 0:04 | HUD top left: "WREN · NIGHT 1 · HOUR 1 OF 3", "Keep Wren asleep till the clock strikes" and the hour bar. Wren lies on her bed in the dressed room, giant and candle-white; `WREN · ASLEEP` when she is first in view; the Tether runs from your hand to her; red hatching on the stairs and the ladder gap, Jo's rug in gold | T06, T10, T11 |
| 0:04–0:44 | Quiet: no enemies. The wardrobe creaks in its corner | T04 |
| 0:44 | One Unsent in front of you, 6–12 m away, turns to **her**: a dashed want-line to her bed and a tick on the ring's rim; beside her it winds up slowly (≈ 0.67 s): amber glow, the ring's outline arrow, then the freeze and a solid arrow at the lock | T04, T05, T08, T17 |
| First shove | If it reaches her: a thud from her side; she shuffles one cell in 0.3 s; a floor chevron; the tag reads "1 step · off her bed". If Theo got there first: it thumps into him or reels from his swing. Either way the **Rule 1** card ("Keep them off her"), the dream at 10% | T07, T10, T11, T17 |
| Second wind-up | Notches appear (red toward the ladder, gold toward the rug); Rule 2 as a side note, then the **Rule 2** card after the shove | T07, T08 |
| A shove toward red | The teach-night guard: she stops one step short, brink pose, orange Tether, "[Wren grabs the rail]" once | T04 |
| 3:00 | The clock strikes: **chime card** ("She slept through the hour", what you learned, what hour 2 brings); E carries on | T07 |
| Hour 2 | Prompts one at a time: step into its line, then hit it first; **Rule 3** ("Get in the way") when you stop a red-forecast shove; the white flash (a 0.30 s teach window, said on screen) and **Rule 4** on the first parry; the Steer note at the first full diamond | T04, T05, T07, T14 |
| Hour 3 | Three Unsent, one going for her at a time; the Stir eye appears at 30 points with **Rule 5**; at 2 pips she turns over instead of waking | T15 |
| Dawn | "Wren slept." · "From tonight, she can wake." Night 1 can't be lost, so "How it happened" is checked on `NightTest.asset` | T07, T09 |
| Night 2 (after N22) | The Peek prompt, 5 s into hour 1 | T14 |

### 4.3 Items

#### T01 · Safety net, house rules and an inventory of what the PC build has
*1 h · after nothing · pack: 09 §3, §3.2, §21 #6 #10; 10 §3 (execution rules); canon 10, 16*

- **Files:** sleepwalker-unity/CLAUDE.md (new), sleepwalker-unity/.gitattributes (new), ProjectSettings/EditorSettings.asset, sleepwalker-unity/tools/pc/run_tests.ps1 (new), sleepwalker-unity/Docs/STATE.md (new), sleepwalker-unity/Docs/MORNING.md (new)
- **Work:** Diff the PC working copy against branch head 5e7ee62 and record what exists only on the PC (ProjectSettings, Packages, scenes, .meta files). **Inventory the eleven features built since** (intro card, UI Toolkit HUD, glowing hazards, gentle night 1, end screen with tips, dressed dream house, head-bob, particles, synth audio, settings, saves): for each, its files, the class that owns it, and the upgrade item in §1.2 that extends it, in `Docs/STATE.md`. If a feature already meets part of an item's gap, note it there and shorten that item. Force Text + Visible Meta Files. A folder CLAUDE.md with ch09's six rules plus "extend what exists, never rebuild it" (ruling 16), saying the repo-root CLAUDE.md (the golf game) does not apply here. A PowerShell script that runs EditMode and PlayMode tests in batch mode. Commit locally.
- **Accept:** A: `tools/pc/run_tests.ps1` reports every existing EditMode test green and writes `Logs/tests/*.xml`. M: `git status` clean after the commit; `ProjectVersion.txt` = 6000.6.12f1; `STATE.md` names a file and an owning class for all eleven features.

#### T17 · Bodyguard rule: check the PC build against chapter 02 §6.0; want-lines and the pursuit cap
*1.5 h · after T01 · **upgrade** · ch12 v1-17 · pack: canon 18; 02 §6.0-6.1, §12 (SHOVE_REACH, AGGRO_TIME, PURSUERS, SHOVE_TOKENS, THEO_RADIUS, KNOCK_*), §14.3-14.4; 05 §2 (targets), §6.1 (LOITER, PURSUE, HUNT); 12 §7 v1-17*

- **Already on the PC:** The bodyguard rule, merged on the PC (branch `experiment/bodyguard`, playtested by the user): nightmares go for the Sleeper, a nightmare that reaches her shoves her, hits on Theo cost dream health only. The work below is the gap; don't rebuild what exists.
- **Files:** Runtime/Nightmare.cs, Runtime/NightDirector.cs, Runtime/DreamPlayer.cs, Runtime/Tune.cs, Runtime/WantLine.cs (new), Tests/EditMode/BodyguardTests.cs (new), sleepwalker-unity/Docs/STATE.md
- **Work:** The rule is already in; this item reads it, records it and closes the gaps, without redoing it. **Read** the merged code and write in `STATE.md` how it decides each of ch02 §6.0's rows: what a nightmare targets, when it counts as reaching her, whether Theo's body blocks a shove, whether a hit staggers, knocks back or turns an enemy, how many may go for her, and every new `Tune` number. Where the PC's playtested number differs from ch02 §12, keep the PC's and report it (the cloud updates ch02); where the PC has no rule yet, add ch02's: Home 1 night 1 is one pursuer and one shove wind-up at a time; a hit on an Unsent in wind-up cancels it and turns it on Theo for 3 s; Theo's body (0.45 m) stops a dive whose line passes through him; i-frames don't. **Want-lines:** each pursuer draws a dashed ink line on the dream floor to her (amber from wind-up, white at the lock); loiterers draw none. **Never through her:** a hit on Theo or a knockback never calls the push. The lock (T05) and the ring (T08) read the shove on her, not the blow on Theo.
- **Accept:** A EditMode `BodyguardTests`: `HitsOnTheoNeverMoveHer` (100 scripted blows on Theo leave `House.Body` unchanged), `DiveThroughTheoLandsOnTheo`, `DodgeLetsDiveThrough`, `OnePursuerOnNight1`, `HitTurnsUnsentFor3s`. A PlayMode: every pursuer has a want-line and no loiterer does. M: `STATE.md` lists each §6.0 row as "PC does X" with the class and field that does it.

#### T04 · Night 1 to chapter 12's script, with the teach-night guard
*1.5 h · after T01, T17 · **upgrade** · ch12 v1-1, v1-4, v1-10 · pack: 12 §3 B5-B12, §5.12 (QUIET_TIME, FIRST_SPAWN_*, TEACH_PARRY_WINDOW), §7 v1-1, v1-4, v1-10; 04 §1.4, §5.1; 02 §6.4, §7.2, §11.1 (TELE_MULT 1.15); 05 §3 Home 1; canon 13*

- **Already on the PC:** A gentle night 1 (its exact numbers are in T01's inventory). The work below is the gap; don't rebuild what exists.
- **Files:** Runtime/NightDirector.cs, Runtime/NightScript.cs (new ScriptableObject), Content/Homes/H01_Unsent/Night1.asset (new), Content/Test/NightTest.asset (new; guard off), Runtime/Nightmare.cs
- **Work:** Keep the gentle night, move its numbers into a data script, then close the gaps to ch12: **3 dream hours of 180 s** (`HOUR 1 OF 3`); each hour opens with 40 s Quiet (the Wardrobe only creaks); hour 1 one Unsent at a time, hour 2 two, hour 3 three, never more than one going for her (pursuers 1, tokens 1, cooldown 0.4 s; the others loiter); each hour's first spawn in front of Theo, 6-12 dream metres away and within ±60° of the view; the first 3 wind-ups take 0.45 × 1.15 × 1.3 ≈ 0.67 s (40 ticks); the teaching Unsent takes 2 hits the first time; a second Unsent comes if 90 s pass with no landed hit; hour 2's parry window is 0.30 s. No drift, no Wardrobe attack. **Teach-night guard** (the same for every player, never announced): a shove that would end in a hazard stops one step short (brink pose, orange Tether, "[Wren grabs the rail]" once), and Nerve stops at 1; the Stir half is in T15. No player prep before night 1 (ruling 13): Jo's bedside rug is fixed dressing on the bed-to-stairs path, because the greybox loft bed is 2 steps (8-way) from the stairs, which breaks ch04's bed invariant. `NightTest.asset` is the same night with the guard off, for T09.
- **Accept:** A EditMode `Night1ScriptTests`: 3 × 180 s; no spawn before 40 s; 0 Wardrobe attacks; drift off; at most 1 attacking Unsent; first wind-up 40 ± 1 ticks; first spawn within ±60° at 6-12 m. B `TeachNightGuard`: 200 seeded random-input runs of Night1.asset, 0 losses (ch12 §9). A PlayMode `Night1Smoke`: 120 s of idle input gives at least 1 shove on her (an idle Theo guards nothing), no exceptions, and the Wardrobe never enters Windup.

#### T11 · Wren asleep on her bed, drawn ×2; Theo starts safe
*0.75 h · after T01 · **upgrade** · ch12 v1-2 · pack: 12 B5, §5.12 (NAME_TAG_TIME), §7 v1-2; 03 §4 (drawn ×2, about 3.0 m for Wren); 11 §5.1 (0.30 s a step, snap past 2 cells); 02 §8 (push lurch), §10 (body sounds)*

- **Already on the PC:** The dressed dream house (moon shafts, floating furniture, a ceiling table), particles and synth sounds. The work below is the gap; don't rebuild what exists.
- **Files:** Runtime/SleeperView.cs, Editor/NightSceneBuilder.cs (BuildSleeper, player spawn), Runtime/Audio/BodySounds.cs (new; plays the existing synth thud)
- **Work:** Inside the existing dressed room, change only the Sleeper, the spawn and the steps. She lies on her bed (on the mattress top), drawn ×2 (about 3 m), candle white #FFE9C4, breathing. Theo spawns at (5,3) facing the bed, with no hazard at the spawn. The first time she is in the crosshair a name tag reads `WREN · ASLEEP` for 3 s. Replace the exponential glide with 0.30 s per cell along the path (0.15 s when steps queue; a 0.1 s fade-snap past 2 cells behind). Each shove step: a low thud from the existing synth, panned to her; a -2° FOV lurch for 0.12 s; a caption such as "[thud · ahead]". Brink: her glow pulses at 0.5 Hz.
- **Accept:** A EditMode `SpawnIsSafe`: no hazard at the spawn, path spawn to bed at least 2. A PlayMode `SleeperStepTiming`: a 3-step push reaches the last cell in 0.90 s ± 1 frame through each cell centre; the view is never more than 2 cells behind; she lies flat while on the bed cell. M: a screenshot from the spawn shows the bed, Wren and the stairs.

#### T06 · HUD to chapter 12's spec: objective line, hour bar, priorities
*1 h · after T01 · **upgrade** · ch12 v1-3 · pack: 12 §5.1, §5.2, §5.12, §7 v1-3; 02 §10; 06 HUD type; 09 §21 #8*

- **Already on the PC:** A UI Toolkit HUD (what it shows today is in T01's inventory). The work below is the gap; don't rebuild what exists.
- **Files:** UI/HUD.uxml, UI/HUD.uss, Runtime/UI/HudController.cs, Runtime/NightDirector.cs (any `OnGUI` left goes)
- **Work:** Keep the existing HUD and bring its contents to ch12 §5.1-5.2. Top left: a small DM Mono line "WREN · NIGHT 1 · HOUR 1 OF 3", a big line "Keep Wren asleep till the clock strikes", a 2 px hour bar and the time left (the last 10 s tick softly). The big line changes only at a chime or a scripted goal, never during a wind-up. Bottom left: Nerve (renamed from dream health; shown below 50% only) and an empty Stir slot (T15). Bottom centre: 3 lucidity diamonds. No controls text. Priorities P0-P3: at most 4 HUD changes a second, 0.25 s fades, an element unused for 20 s dims to 50%, nothing above P1 in the centre 30% of the screen. Text at least 18 px at 1080p.
- **Accept:** A EditMode `NoOnGuiLeft` (no `OnGUI(` under Runtime/). A PlayMode `HudBinds`: labels update within 1 frame; every label at least 18 px at 1080p; nothing above P1 inside the centre 30%; the big line never changes while a wind-up is active.

#### T05 · Honest forecast: amber tell, 0.15 s lock, white parry flash
*1.25 h · after T01, T17 · ch12 v1-5, v1-7 · pack: 02 §6.3-6.4; 05 §1.1 (AWAY, RADIAL); 11 §6.1 (lock hold); 12 §7 v1-5, v1-7; canon 12 (lock 0.15 s, amber)*

- **Files:** Runtime/Nightmare.cs, Runtime/NightDirector.cs (the shove-landed call takes a locked Tile), Runtime/SleeperView.cs
- **Work:** Check first how the bodyguard build (T17) computes a shove's direction. If it is recomputed from positions at contact, the arrow and the shove can disagree. Each Nightmare stores `LockedDir` 0.15 s (9 ticks) before impact, measured from the attacker to **her** (Unsent: its dive line toward her; Wardrobe: from the slam centre through her), and the shove uses it. After the lock the enemy holds still (shiver only). The tell glow is amber #FFA23A, solid at the lock; in the parry window before impact it flashes white once (hour 2's 0.30 s teach window comes from T04's script). Red is kept for hazards only: the PC's glowing hazards stay red, tells never are.
- **Accept:** A PlayMode `ForecastHonesty`: 50 seeded shoves on her with the attacker and Theo moving after the lock; the direction shown at the lock equals the shove direction 50/50; the tell is amber at the lock; the white flash starts exactly one parry window before impact. A EditMode `NoRedTells`: no telegraph material or colour is red.

#### T08 · Lull ring: shove arrow, pursuer ticks, hazard notches, outcome tag, off-screen chevrons
*2.25 h · after T05, T06 · ch12 v1-4, v1-5 · pack: 02 §2 (decisions 2-3), §6.3, §6.4 (off-screen rule), §10; 12 B6-B7, §5.1, §7 v1-4, v1-5; 05 §7*

- **Files:** UI/Ring.uxml, UI/Ring.uss, Runtime/UI/LullRing.cs (new), Runtime/UI/EdgeChevron.cs (new), Runtime/Forecast/ForecastAdapter.cs (new; dry runs on a cloned House, moved onto NightSim in N16)
- **Work:** A ring at the crosshair (70 px at 1080p) for the soonest **shove on her in wind-up**: an outline arrow during the wind-up (where she goes if it lands), a tick on the rim at each pursuer's bearing (filled while it winds up), solid after the lock, turned into view space; 8 notches from 8 dry-run 3-step pushes (red: ends in a hazard; gold: caught by a rug or bed; grey: wall at step 1); words under it, never colour alone, in ch12's style: "1 step · onto the rug (it catches her)" with a second line "⚠ ladder: up and right"; an amber timer arc. A wind-up whose attacker is more than 53° off the view draws an amber chevron on that screen edge. The floating 3D arrow cylinder goes.
- **Accept:** A EditMode `NotchTests` on the greybox map: Sleeper at (1,2), the east notch is red (stairs at 2), west is grey (wall at step 1); a rug at (1,3) turns south gold; dry runs never change `House.Body` or `Outcome`. A PlayMode: the ring shows in every shove wind-up; one rim tick per pursuer; a chevron shows in the same frame when the attacker is more than 53° off the view.

#### T10 · Ghost-lite: hatched hazards, gold rugs, push chevrons, Tether colours
*1 h · after T05 · **upgrade** · ch12 v1-2, v1-6 · pack: 02 §2 (ghost-lite), §7.1 (Brink); 07 §3.2 (colours), §3.3 (Tether states); 06 §8; 12 §5.9 (never colour alone), §7 v1-2, v1-6*

- **Already on the PC:** Glowing hazards on the dream floor. The work below is the gap; don't rebuild what exists.
- **Files:** Editor/NightSceneBuilder.cs (BuildGhostHouse), Runtime/GhostLite.cs (new or the existing hazard glow script), Runtime/SleeperView.cs, Materials/Ghost*.mat
- **Work:** Keep the glow and add what makes it readable without colour: hazard cells hatched in red #FF4F45 with a ⚠ mark, pulsing at 2 Hz when she is 1 step away; rugs gold #FFC46B with a dotted edge; beds; the forecast path as chalk floor chevrons (red on the last cell if it ends in a hazard); after each push, a chevron from her old cell to the new one for 1.5 s (ch12 v1-6). Peek (R) still adds the walls. Tether: held #5FD3D0, brink #FF7A2E, locked into a hazard #FF4F45. Greybox materials now; shaders in P04 and P05.
- **Accept:** A EditMode `TetherColourFor` (a pure function over states). A PlayMode: hazard hatching visible with Peek off; chevron count equals the forecast path length; a push leaves a chevron for 1.5 s ± 1 frame.

#### T02 · Controls per chapter 02 on an Input Actions asset, with glyphs
*1.5 h · after T01 · ch12 v1-12 · pack: 02 §3, §17; 09 §12; 12 §5.11, §7 v1-12; 03 §2.2 (Day map later)*

- **Files:** Input/SleepwalkerControls.inputactions (new, generated C# class), Runtime/InputRouter.cs (new), Runtime/UI/Glyphs.cs (new), Runtime/DreamPlayer.cs, Runtime/NightDirector.cs, Runtime/Sleepwalker.asmdef
- **Work:** Dream map: Move WASD/LS, Look mouse/RS, Swing LMB/RT, Block RMB/LT, Dash Space/A, Sprint Shift/L3, **Peek R**/LB, **Lucidity Q**/RB, **Interact E**/B, Journal Tab/View, Pause Esc/Menu. Every read goes through `InputRouter`; if the PC's settings already store sensitivity or invert, the router reads them there (no second store). Restart leaves R (R is Peek) and moves to the end card (T09). `Glyphs` gives each action's binding for the last-used device (Input System display names, so AZERTY shows Z Q S D; Xbox letters or PlayStation shapes), switching on that device's first input, never mid-hold. This item moves ahead of ch12's order because cards and prompts print its key names.
- **Accept:** A EditMode `ControlsTests.DreamMapHasEveryVerbBound` (each action has a keyboard/mouse and a gamepad binding; Peek = R, Lucid = Q). A `NoDirectDeviceReads`: `Keyboard.current`/`Mouse.current` appear only in InputRouter.cs. A `GlyphsFollowLastDevice`. M: one night on a gamepad with no keyboard, no exceptions.

#### T07 · Lights-out card, rule cards and chime cards
*2 h · after T02, T04, T06 · **upgrade** · ch12 v1-6, v1-10 · pack: canon 11; 12 B5-B11, B13, §5.4, §5.12 (RULE_CARD_*, LIGHTS_OUT_CARD), §7 v1-6, v1-10; 03 §21; 10 §4.3 RT-5*

- **Already on the PC:** An intro card at the start of the night. The work below is the gap; don't rebuild what exists.
- **Files:** Runtime/UI/TutorialDirector.cs (new), UI/LightsOutCard.uxml (from the intro card), UI/RuleCard.uxml, UI/ChimeCard.uxml, Content/Homes/H01_Unsent/Night1Rules.asset, Runtime/Services/Progress.cs (new; rules seen, stored through the existing save)
- **Work:** Turn the intro card into B5's lights-out card ("Wren Ashby, 12 · asleep in her room" / "Keep her asleep and safe till dawn" / "Night 1 of 3"; 4 s, any key after 1 s). Numbered **rule cards** on Wren's letter paper (#E6DCC6, ink #1E2433, a Gloock title, at most 30 words, one small diagram): shown 0.3 s after the event, the dream at 10% for at most 6 s, inputs ignored for the first 0.4 s, back to full speed over 0.5 s; never during a locked forecast or within 1.5 s of an impact (the card waits). Rule 1 "Keep them off her" on the first shove on her, landed or stopped (B6 text); Rule 2 as a side note without slow-down on the second wind-up, then as a card after that shove (B7); Rule 3 "Get in the way" on the first red-forecast shove the player stops in hour 2 (B9); Rule 4 on the first parry (B10); a Steer note, not a card, at the first full diamond (B11); Rule 5 comes with T15. If hour 1 ends with no shove, the chime card shows Rule 1. **Chime card** at each hour end as B8 (THE CLOCK STRIKES ONE · SAVED; She slept through the hour; this home; tonight with hours left; you learned; next hour; Wren's state; [E] carry on, [Tab] journal, [Esc] rest here); the dream waits for carry on. Dawn after night 1 adds "From tonight, she can wake." (B13). Rules seen are kept in the existing save, not PlayerPrefs. The greybox slows the dream with `Time.timeScale` 0.1; N08 replaces that with the runner's speed.
- **Accept:** A EditMode `TutorialDirectorTests`: events Shove (landed or stopped), Telegraph, StoppedRedHour2, Parry, LucidityFull give Rules 1-4 and the Steer note in order, each once per save, never two cards at once, none while a forecast is locked or within 1.5 s of impact; a chime card at every hour end. A PlayMode: the objective line is visible within 1 s of the lights-out card closing; time scale is back to 1 within 0.5 s of a card closing. H (awaiting playtest): ch12 §8.1 Q1-Q3 at chime 1, 4 of 5.

#### T09 · "How it happened": push log, cause table, replay map, Try again
*1.5 h · after T06 · **upgrade** · ch12 v1-8, v1-10 · pack: 12 §5.5 (cause table), §7 v1-8, v1-10; 02 §9; 04 decisions (Try again, Let morning come); 11 §5.1 (ending within 1.5 s)*

- **Already on the PC:** An end screen with tips. The work below is the gap; don't rebuild what exists.
- **Files:** UI/EndCard.uxml, UI/EndCard.uss, Runtime/UI/EndCard.cs (the existing end screen), Rules/PushLog.cs (new, pure), Runtime/UI/ReplayMap.cs (new), Runtime/NightDirector.cs (EndNight, the hour-start snapshot)
- **Work:** Keep the end screen and its tips; feed it from a pure `PushLog` (tick, attacker, class, side, from and to cell, direction, steps, outcome, Theo's cell, and whether he dodged). Within 2 s of a loss, as ch12 §5.5: a red header ("Wren woke · night 1 · hour 2 of 3"), a plain title ("She slipped at the bunk ladder."), WHAT, WHY (the first matching row of ch12's cause table), NEXT TIME (one counter, in gold), a stats line, and a 4 s top-down replay loop drawn from the house map (not a camera) with numbered hits and the fatal one in red. Buttons: Try again (restores the hour-start snapshot: body cell, lucidity, set pips; N15 makes it deterministic), Watch again, Let morning come (stub; hidden on climax nights). After a second loss of the same hour, one line offers assists. Night1.asset can't be lost (T04's guard), so the card is tested on NightTest.asset. Dawn card on survival.
- **Accept:** A EditMode `EndCardText`: a cause and a counter for every Outcome × Hazard and for drift, Stir and Nerve; a scripted drift loss says "walked there in her sleep"; a shove loss names the attacker and whether Theo dodged, was out of the line or was too far. A PlayMode on NightTest.asset: a forced hazard shows the card within 2.0 s; lose in hour 2, Try again, and `Body` equals its value at chime 1.

#### T14 · One prompt at a time: the prompt queue
*1.5 h · after T02, T07 · ch12 v1-9 · pack: 12 §5.3, §5.11, §7 v1-9; canon 14 (Peek on night 2)*

- **Files:** Rules/Tutorial/PromptQueue.cs (new, pure, no UnityEngine), Runtime/UI/PromptView.cs (new), UI/Prompt.uxml, Runtime/DreamPlayer.cs (hooks)
- **Work:** A pure queue holding ch12 §5.3's table (v1.4): P-move, P-guard, P-hitfirst, P-parry (with the teach-window line), P-steer, **P-peek (night 2, 5 s into hour 1; ruling 14)** and P-journal; P-listen and P-rugnudge wait for the day (N23). One prompt on screen; it waits while a rule card shows; each retires after its count and re-shows only on its evidence rule. Text through T02's glyphs, verb first, at most 8 words a line and 2 lines. Setting: tutorial prompts full / reduced / off (T16).
- **Accept:** A EditMode `PromptQueueTests`: never two at once; retire and re-show rules hold; P-peek never fires on night 1; nothing shows while a card is up; reduced shows only re-shows.

#### T13 · Pause and the journal's Tonight page
*1.5 h · after T02, T06, T07 · ch12 v1-11 · pack: 12 §5.6, §7 v1-11 (12_journal_pause.png); canon 14 (the map follows ch04)*

- **Files:** UI/Pause.uxml (new), Runtime/UI/PauseMenu.cs (new), Runtime/UI/JournalMap.cs (new)
- **Work:** Esc/Menu pauses and Tab/View opens the journal; both stop the dream fully (a `Game.Paused` flag the greybox scripts check) and unlock the cursor. The Tonight page: the five goals (story at the top, right now in red mono at the bottom); the rules learned, with dimmed placeholders for the night's others ("2 of 5 tonight"); and the real floor plan on the step grid, drawn from the rules map (the greybox `House.Map` now, `house.txt` from N16, so it follows ch04: ruling 14), with Wren, Theo and his view cone, red hazards, gold rugs and Jo's note. Buttons: Resume, Restart this hour, Settings (opens the PC build's existing settings screen), Quit to title (T16). The ▶ watch clips wait for N15's replays.
- **Accept:** A PlayMode `PauseStopsTheNight`: the night clock is unchanged over 60 frames; no input reaches the player while paused; the cursor state is right both ways; the journal lists exactly the rules seen so far.

#### T15 · Stir: chapter 02's three pips as a pure meter
*2 h · after T06, T07 · ch12 v1-14 · pack: canon 4, 15; 02 §7.4, §12 (STIR_*); 12 B12, §5.12 (STIR_TEACH_AT), §7 v1-14*

- **Files:** Rules/Stir/StirMeter.cs (new; integers on 60 Hz ticks, no UnityEngine, namespace `Sleepwalker.Rules` so NightSim takes it unchanged in N03), Tests/EditMode/StirTests.cs, Runtime/NightDirector.cs (calls it on every shove on her and bump; never on a hit on Theo), UI/HUD.uxml (the eye and pips)
- **Work:** Ch02's model, written once for both the greybox and the core: a current pip 0-99 fed only by shoves on her (+10 a step, +15 extra for a push of 2 or more, +6 a bump, +30 a soft knock) that drains 4 a second after 3 s calm; at 100 it sets a pip and restarts; set pips last all night; the current pip empties at each chime; the third pip wakes her. "Dream health → woke screaming" goes. The Stir eye stays hidden until the current pip first reaches 30 in hour 3, then fades in with **Rule 5** (B12 text, through T07). Teach-night guard (b): on Night1.asset the third pip cannot set; at 2 pips she turns over and the Surfacing dim shows.
- **Accept:** A `ThreeSlamsFourSecondsApartSetExactlyOnePip`, `EightLungesNineSecondsApartSetNone`, `ChimeEmptiesCurrentKeepsPips`, `ThirdPipWakes`, `GuardStopsTheThirdPip`; no `float` in Rules/Stir (the lint, once N02 lands).

#### T16 · Title screen; settings to chapter 12's basics
*1 h · after T02, T14 · **upgrade** · ch12 v1-16 · pack: 12 §5.7, §5.8, §7 v1-16; 02 §8*

- **Already on the PC:** Settings and saves. The work below is the gap; don't rebuild what exists.
- **Files:** Scenes/Title.unity (new, built by code), UI/Title.uxml, Runtime/UI/TitleMenu.cs, the existing settings screen and store
- **Work:** Begin / Continue / Settings / Quit on a dark background (key art later). Begin is focused on first launch; with a save (the existing saves), Continue is focused and names the place ("Wren · Night 1 · Hour 2 of 3"). One press from the menu to control. Check the existing settings against ch12's basics and add only what is missing: mouse and pad sensitivity, invert Y, FOV 70-110 (90), head-bob 0-100% (50), shake 0-100% (60), subtitle size S / M / L / XL, tutorial prompts full / reduced / off; all kept through the existing store. Full rebinding and the reduced-motion preset stay in P12.
- **Accept:** A PlayMode `BeginReachesControlInOnePress`; `SettingsPersist` (change each value, reload, values kept).

#### T03 · Camera comfort defaults
*0.5 h · after T01 · **upgrade** · pack: 02 §8; 04 §8.1; 12 §5.8 (Camera row)*

- **Already on the PC:** Head-bob. The work below is the gap; don't rebuild what exists.
- **Files:** Runtime/DreamPlayer.cs (or Runtime/PlayerCamera.cs new), Editor/NightSceneBuilder.cs
- **Work:** Unity's `fieldOfView` is vertical: the greybox's 75 is about 106° horizontal at 16:9. Set it from 90° horizontal with `Camera.HorizontalToVerticalFieldOfView(90, aspect)` whenever the aspect changes (and from the FOV setting, T16). Eye height 1.25 m (Theo at nine), so the ×2 house looms. Camera shake becomes ch02's trauma model at 60%, roll 0. Keep the existing head-bob, defaulting to 50% and scaled by its setting.
- **Accept:** A PlayMode `CameraDefaults`: horizontal FOV 90 ± 0.5° at 16:9 and 21:9; eye 1.25 ± 0.01 m above the floor; roll 0 after 100 frames of hits; head-bob 0 when its setting is 0.

#### T12 · Session log, Windows build and morning note
*1 h · after T09, T14, T15 · ch12 v1-15 · pack: 12 §7 v1-15, §8.3 (logged events); 10b P010 (telemetry, probes); 10 §4.3 RT-1, RT-5*

- **Files:** Runtime/Services/SessionLog.cs (new; CSV in persistentDataPath), Editor/NightSceneBuilder.cs (BuildFromCli), sleepwalker-unity/Docs/MORNING.md
- **Work:** One CSV per session with the build, the seed and ch12 §8.3's events: t_control, t_first_move, t_first_windup, t_first_push, rule_card_shown/closed, prompt_shown/retired, shove (source, class, dir, steps, outcome, forecast_was_red, stopped_by, theo_dist, onscreen), aggro, dash (let_shove_through), parry (success, early/late ms), steer, stir_pip, hazard_near_miss, hour_end, retry, journal_open, setting_changed, quit; events the greybox can't raise yet (t_thread_given, t_reach_no14) stay empty. Run every test, build `Builds/Windows/Sleepwalker.exe`, commit, and write MORNING.md (what changed, how to play, what to watch for, H checks awaiting playtest). Runs last even when items are cut.
- **Accept:** A PlayMode: a scripted 60 s night writes a CSV with the header and at least 1 shove row. M: the build opens on the title screen; Player.log has no errors.


---

## 5. Next: the deterministic night, Home 1 and Waking Hour v0

### 5.1 Draft: 14 Gull Lane, upper floor (`H01_Unsent/Rules/house.txt`)

Drawn from ch04's plan (`img/04_plan_home1_gull_lane.jpg`) on 0.8 m cells and **checked against the src/09 core** for this chapter (`pack/src/14/GullLaneDraftTests.cs`).
Only the upper floor is in the rules: the front door and cooker are down the stairs, which already end the night.

```
# 0.8 m cells. # wall . floor t blocks the body (bunk, Jo's bed, wardrobe) b Wren's bed
# L bunk ladder gap (drop: ends the night, wakes her, no injury) d door s stairs
#############
#.....#tL..t#      Jo's room (x 1-5) | Wren's room (x 7-11): bunk x7, ladder gap (8,1), wardrobe (11,1)
#.t...#t....#
#.t...#t...b#      Wren's single bed (11,3)-(11,4); her pillow end (11,3) is the sleep spot
#.....#....b#
#.....#.....#
#.....#.....#
###d####d####      doors: Jo's (3,7), Wren's (8,7)
#..#.......##      landing x 4-10
#..d.......##      bath door (3,9); the bath (x 1-2) is the night-lit safe room
#..####s#d###      stair head (7,10); box room door (9,10)
#..####s#...#
#..####s#...#
#############
```

`home.json` (excerpt): `"beds": { "wren": [11,3] }`, `"doors": [[3,7],[8,7],[3,9],[9,10]]`, fixed prep `"rugs": [[9,2],[10,2],[9,3],[10,3]]` (Wren's bedside rug) and `[[6,8],[7,8],[6,9],[7,9]]` (Jo's landing rug).

| Check (ch04 §5.1, §8.1) | Today's core (4-way, no `L`) | After N04 (8-way, `L` = drop) |
|---|---|---|
| Bed → ladder gap | no hazard within 6 steps: **the validator rejects the house** | **3** steps |
| Bed → stair head | 11 | **7** |
| First drift step toward the ladder | n/a | lands on the bedside rug, which catches her and pauses drift |
| Any test regressions | 25/25 | **27/27** (25 + 2 Gull Lane tests) |

The prototype change is `pack/src/14/N04_drift8_prototype.diff`. It is only a proof: N04 must still add the explicit tie-rank table (the prototype leaves `Drop` last by enum order) and apply the corner rule in the walk-back.

### 5.2 Items

#### N01 · Drop in the rules core from pack/src/09
*1.5 h · after T01 · pack: 09 §1.2, §3, §5.2, §20.1 steps 2-3*

- **Files:** Rules/Core/Math.cs, Rules/Content/HouseMap.cs, Rules/Night/NightSim.cs, Saves/SaveCodec.cs + Sleepwalker.Saves.asmdef, Tests/EditMode/* (move HouseTests.cs in; delete Tests/Sleepwalker.Tests.asmdef), sleepwalker-unity/Packages/manifest.json (+ com.unity.nuget.newtonsoft-json 3.2.x)
- **Work:** Copy the tested files in beside the sibling's House.cs. Two asmdefs named Sleepwalker.Tests would not compile, so the old one goes. **Name clash:** House.cs (namespace `Sleepwalker`) and the core (`Sleepwalker.Rules`) both define `Outcome` and `Prep`; code inside `namespace Sleepwalker` binds to the old types even with `using Sleepwalker.Rules;`. Use explicit aliases until N18 retires House.cs.
- **Accept:** A Unity EditMode: the 25 (18 core + 7 House) plus Tonight's tests all pass. The 25 were run for this chapter under dotnet 8: 25/25.

#### N02 · dotnet tests and the purity lint on the PC
*1 h · after N01 · pack: 09 §3.1, §4.1, §18, §19.4*

- **Files:** sleepwalker-unity/dotnet/** (from src/09), sleepwalker-unity/tools/ci/lint_rules.sh, sleepwalker-unity/tools/pc/lint_rules.ps1 (new), tools/pc/run_tests.ps1
- **Work:** Install the .NET 8 SDK on the PC if it is missing. Lint scope: Rules/Core, Rules/Content, Rules/Night, Saves. House.cs fails the lint on two float lines, which is correct until it is retired.
- **Accept:** A `dotnet test dotnet/Tests`: 25 pass. A lint passes on the core and fails on a planted `float` (self-test).

#### N03 · Stir in the core: NightSim uses T15's meter (ruling 15)
*1 h · after N01, T15 · ch12 v1-14 · pack: canon 4, 15; 02 §7.4, §12 (STIR_*), §14.6; 03 §8.1; 09 §5.2 (superseded)*

- **Files:** Rules/Night/NightSim.cs (RulesTune, AddStir, UpdateStir → StirMeter; StirPip(cause) kept), Rules/Stir/StirMeter.cs (from T15), Tests/EditMode/StirTests.cs
- **Work:** Ruling 15: Stir follows ch02 and the core in `pack/src/09` must match. As of this refresh, src/09's NightSim still ships the old single 0-100 meter (StirStep 6, StirHeavy 8, StirBump 4, decay 3 a second, pips drawn at 34/67/100). Replace AddStir and UpdateStir with T15's `StirMeter`, delete the old tune fields, keep `StirPip(cause)` for house noise. If the cloud has updated src/09 by then, drop that in instead and run T15's tests against it. Put the diff in `Docs/MORNING.md` so the cloud copy can match.
- **Accept:** A T15's five Stir tests pass against NightSim; `dotnet test` green; the old field names no longer exist.

#### N04 · 8-way drift, hazard ties, the drop hazard, snap tables
*2.5 h · after N01 · pack: canon 2; 02 §7.2 (ties), §14.5, §14.8; 03 §14.1 (8-connected grid), §8.3; 04 §5.1*

- **Files:** Rules/Night/NightSim.cs (DriftPlanner), Rules/Content/HouseMap.cs (HazardKind.Drop = 6 appended, legend 'L', tie-rank table), Tests/EditMode/PushTableTests.cs
- **Work:** Drift's breadth-first search uses 4 neighbours today, but ch03's grid is 8-connected and ch04's Home 1 distances (ladder 3, stairs 7) are 8-way. Use the 8 directions with no corner cutting, in a fixed order. Break ties with an explicit rank (stairs = drop, then water, fire, window, door), not enum order. Add 'L', the bunk ladder gap: ending, wakes, no injury (03 §8.3). Ruling 15 makes drift **and** walk-back 8-way with the corner rule: the walk-back loop in `FirstStep` must switch to 8 neighbours too, or it never ends: found while prototyping this item (`pack/src/14/N04_drift8_prototype.diff`).
- **Accept:** A `Snap8MatchesThe360Table` (boundaries at 27.5°), `RegisterCommutesWithSnap` (θ 0/90/180/270), `DriftNeverCutsCorners`, `DropBeatsWaterOnATie`, `GullLaneDraftTests` (in src/14). The 25 existing tests stay green (the prototype: 27/27) (rules v2 has not shipped, so there is no golden replay to keep).

#### N05 · Content as text: house, home, nights and tune loaders
*2.5 h · after N01 · pack: 09 §7.1-7.3; 02 §12; 04 §8.4*

- **Files:** Rules/Content/HomeLoader.cs (new), Content/Shared/Rules/tune.json, Runtime/Content/TuneAsset.cs (Inspector in seconds, saves ticks), Rules/Sleepwalker.Rules.asmdef (+ Newtonsoft.Json.dll precompiled; still noEngineReferences)
- **Work:** One loader both Unity and dotnet use. TuneAsset shows seconds and writes ticks, rounding up in the player's favour.
- **Accept:** A `LoadsHomeFolder`, `TuneSecondsBecomeTicksRoundedUp`, `ValidatorRunsOnEveryHome`.

#### N06 · Home 1 rules data: 14 Gull Lane
*2 h · after N04, N05 · pack: 04 §5.1 (plan and checks), §8.1 (bed invariant); 03 §6.5 (Jo), §9 (day 1); 02 §7.3*

- **Files:** Content/Homes/H01_Unsent/Rules/house.txt, home.json, nights.json (n1, n2 drift off; n3 drift 45 s; 3 hours of 10,800 ticks; n1 has no player prep and the teach-night guard on), zones.json (all θ = 0: one storey, I8)
- **Work:** Author the upper floor (draft in §5.1, checked against the core), the bedside rug and Jo's landing rug as fixed prep, Wren's bed spot, and Jo's checks (22:00 closes Wren's door; 02:00 walks her back if she is out of bed). Night 1 has no player prep: the first Waking Hour is day 2, before night 2 (ruling 13). The ground floor (front door, cooker) is only reachable down the stairs, which already end the night, so the rules map is the upper floor.
- **Accept:** A `GullLaneDistances`: bed to ladder 3, bed to stairs 7 (8-way); `GullLaneMeetsBedInvariant`; `BedsideRugCatchesFirstDriftStep`.

#### N07 · One input frame per tick
*1.5 h · after T02, N01 · pack: 09 §4.3, §12; 02 §14.2*

- **Files:** Runtime/Bridge/InputRouter.cs (T02's router + SampleFrame), Rules/Night/NightSim.cs (InputFrame exists)
- **Work:** Sample the Dream map once per tick into a packed `InputFrame`: move to -127..127, yaw to a binary angle, buttons to bits. Mouse deltas between ticks add up.
- **Accept:** A `InputFramesPackAndReplayExactly` (exists), `YawQuantisesToBinaryAngle`, `MouseDeltaAccumulatesBetweenTicks`.

#### N08 · NightRunner bridge on unscaled time
*3 h · after N05, N07 · pack: 09 §4.3, §20.1 step 4, §21 #1-2; 02 §14.0, §14.2*

- **Files:** Runtime/Bridge/NightRunner.cs (new), Runtime/Bridge/SimEvents.cs (new), Runtime/NightDirector.cs (becomes the scene bootstrap)
- **Work:** Its own accumulator (at most 6 ticks a frame); hitstop counted in rules ticks, never `Time.timeScale`; Slow dream and Peek run fewer ticks a second; events fan out to views; the replay is recorded.
- **Accept:** A PlayMode `SameHashAt30And144Fps` (fixed deltas, 600 ticks, identical `StateHash`), `HitstopDoesNotSlowTheClock`.

#### N09 · DreamerSim: Theo inside the rules
*5 h · after N08 · pack: 02 §3, §12, §14.3; 09 §5.1 (Q10 plane)*

- **Files:** Rules/Dreamer/DreamerSim.cs (new), Rules/Dreamer/DreamGrid.cs (walk grid = house.txt ×2), Runtime/Player/PlayerRig.cs (was DreamPlayer: the camera follows the sim)
- **Work:** Move 4.0 m/s, sprint 6.0, dash 2.7 m in 0.18 s with 13 i-frame ticks and a 0.60 s cooldown, light swing (knockback 1.2 m, heavy 3.0 m), block (half damage; held in a shove's line it stops the shove), body-block circle 0.45 m, parry 12 ticks before impact plus 2 late, whiff lock 0.35 s, Nerve 100, lucidity in points (parry 50, dodge 25, intercept 10, swarm kill 5). Hits on Theo cost Nerve only. Integers only.
- **Accept:** A `DashIframesAre13Ticks`, `ParryAt12TicksBeforeImpactNot13`, `ParryLateGraceTwoTicks`, `WhiffLockStopsMashing`, `BlockInTheLineStopsTheShove`, `DodgeLetsTheShoveThrough`, `HitOnTheoNeverCallsPush`; lint clean. (v1.1's `BlockStillPushes` is retired with the old rule.)

#### N10 · Enemy brains and attack data
*6 h · after N09, T17 · ch12 v1-17 · pack: 02 §6.1-6.4, §14.4; 05 §6.1; 09 §9; 11 §6.2 (AttackData in ticks)*

- **Files:** Rules/Enemies/EnemyBrain.cs, Rules/Enemies/AttackData.cs, Content/Shared/Rules/enemies/*.json, Tests/EditMode/FairnessTests.cs
- **Work:** States DORMANT, LURK, LOITER, PURSUE, HUNT, TELEGRAPH, LOCKED, STRIKE, RECOVER, STAGGER (05 §6.1). Targets Seeker / Fixated / Hunter; pursue tokens (`PURSUERS`) to the loiterer nearest her, ties by id; one shove token; aggro 3 s; contact tests Theo's circle first, then her; hit-stagger, knockback, swallowed on a hazard stain (ch02 §6.0). Lock at 9 ticks; attack tokens; telegraph floor 21 ticks; first-seen ×1.3 for 3 wind-ups; drift waits while any attack is locked; shove direction by class, from the attacker to her. Carries T17's greybox rules into the core.
- **Accept:** A `EveryWindupAtLeast21Ticks`, `NoMoreTelegraphsThanTokens`, `PursuerCapHolds`, `TokenGoesToNearestLoiterer`, `AggroReturnsAfter3s`, `KnockOntoStainSwallows`, `LockedForecastEqualsRealisedPath` (1,000 seeded shoves), `HitsOnTheoNeverMoveHer` (1,000 seeded hours), `DriftWaitsForTheLock`.

#### N11 · The Unsent
*2 h · after N10 · pack: 05 §3 Home 1 #1; 11 §6.4, §11.6 (Mite stands in)*

- **Files:** Content/Shared/Rules/enemies/unsent.json, Rules/Enemies/Brains/Diver.cs, Runtime/Views/EnemyView.cs
- **Work:** Seeker. HP 1, 3.6 m/s, Dive at her: Strike, wind-up 0.45 s (27 ticks), 5 Nerve if it lands on Theo, 1 AWAY on her; groups of 3-5 share one token and dive 0.25 s apart; circle her bed at 2-4 m; kill pays 5.
- **Accept:** A `DiveLocksItsLineToHer`, `DiveThroughTheoLandsOnTheo`, `GroupSharesOneToken`, `OneSwingKills`.

#### N12 · The Wardrobe
*3 h · after N10, N06 · pack: 05 §3 Home 1 #3; 11 §6.1-6.2 (slam row); 04 §5.1*

- **Files:** Content/Shared/Rules/enemies/wardrobe.json, Rules/Enemies/Brains/Slammer.cs, Runtime/Views/EnemyView.cs (Lodger model)
- **Work:** Fixated (hits don't turn it). HP 6, 1.3 m/s, always toward her. Slam with her inside the ring: wind-up 0.90 s (54 ticks), ring 1.8 m, 16 Nerve to Theo if he is inside, 3 RADIAL on her; a heavy in the wind-up cancels it; a parry from inside the ring lands it on no one. Door shove at her under 1.2 m: 0.50 s, 5 Nerve, 1 AWAY. Tokens 2. Nights 1-2: DORMANT and LURK only (heard, glimpsed).
- **Accept:** A `SlamIsRadialFromCentreThroughHer`, `ParriedSlamLandsOnNoOne`, `HeavyCancelsSlam`, `NeverAttacksOnNights1And2`, `BedsideRugCatchesTheSlam` (Gull Lane: a slam from the bed side stops on the rug, short of the ladder).

#### N13 · Crossings-Out
*4 h · after N10 · pack: 05 §3 Home 1 #2; 02 §6.1 (Sweep, WORLD)*

- **Files:** Content/Shared/Rules/enemies/crossings_out.json, Rules/Enemies/Brains/Nib.cs, Rules/Dreamer/DreamGrid.cs (stroke walls, Theo only), Runtime/Views/StrokeView.cs (line decal, no rig)
- **Work:** Nib HP 2, 2.0 m/s, seeking her; strokes up to 4 m, at most 3, 10 s each, grey guide line first; wind-up 0.60 s, 8 Nerve to Theo on the line, 1 WORLD on her if the stroke crosses her step (Theo standing on that crossing stops it); a swing rubs out 1 m; killing the nib fades its lines in 2 s; strokes never block the Sleeper.
- **Accept:** A `StrokeBlocksTheoNotSleeper`, `SwingErasesOneMetre`, `PushFollowsTheDrawDirection`.

#### N14 · Rules Director for Home 1
*3 h · after N11, N12, N13 · pack: 05 §6.2; 09 §9; 04 §4.4, §8.1 (SPAWN_BED_MIN 5); 12 §5.12*

- **Files:** Rules/Director/RulesDirector.cs, Content/Homes/H01_Unsent/Rules/nights.json (waves)
- **Work:** Hour phases BUILD, PRESSURE, PEAK, RELAX; pursuers and tokens 1 on nights 1-2 and 2 on the climax; push budget 3 shove steps on her per 4 s; hazard mercy (pursuers and tokens -1 for 5 s when she is 1 step from a hazard); Stir guard; spawns at least 5 steps from the bed and 3 cells from Theo; each hour's first spawn 6-12 dream metres in front of Theo within ±60° of the view (ch12 FIRST_SPAWN_*); seeded.
- **Accept:** B 100 seeded bot hours: `PushBudgetHolds`, `NoSpawnNearBedOrTheo`, `AtMostOneHazardwardPushLocked`.

#### N15 · Dream hours, chimes, Try again and the teach-night guard
*3.5 h · after N03, N08 · ch12 v1-10 · pack: canon 3; 04 §1.4; 02 §9, §14.7; 09 §5.3, §13.1; 12 §3 (teach-night guard), §5.5*

- **Files:** Rules/Night/NightSim.cs (QUIET, WAVE, AFTERMATH, CHIME), Runtime/Bridge/Checkpoint.cs (new), Runtime/UI/EndCard.cs
- **Work:** 3 dream hours of 10,800 ticks for Home 1. At each chime Nerve refills, the current Stir pip empties and the checkpoint stores the inputs so far. Try again re-simulates to the hour's chime and skips the Quiet beat. Let morning come is not offered on climax nights. The teach-night guard becomes a night flag (Home 1 night 1): an ending push stops one step short, Nerve floors at 1, the third pip can't set (T04 and T15 did this on the greybox).
- **Accept:** A `CheckpointResumeMatchesHash`, `TwoChimesThenDawn`, `TryAgainRestoresStirAndLucidity`, `GuardNightCannotBeLost` (1,000 random-input seeds). PlayMode: Try again lands at the hour's wave in under 1 s.

#### N16 · Ring, ghost-lite and Tether read the rules
*3 h · after N06, N10, T08, T10 · pack: 02 §6.3, §10, §14.5; 10 §4.3 RT-8*

- **Files:** Runtime/Forecast/ForecastAdapter.cs (now NightSim.Forecast), Runtime/UI/LullRing.cs, Runtime/GhostLite.cs, Runtime/SleeperView.cs, Runtime/UI/JournalMap.cs, Runtime/UI/ReplayMap.cs
- **Work:** Swap the Tonight adapter from House.cs dry runs to `NightSim.Forecast` and the notches to ch02 §14.5's 8 dry runs; rim ticks and want-lines read the sim's pursue tokens. The journal map (T13) and the replay map (T09) draw from `house.txt`, so they follow ch04's plan (ruling 14).
- **Accept:** B `PreviewTruth`: over 10,000 seeded shoves the preview's landing cell equals the resolved cell, 100%. A Gull Lane notches match a hand-made table.

#### N25 · Drift warning: murmur, dotted chevron, ring tick
*1.5 h · after N04, N16 · ch12 v1-13 · pack: 12 §7 v1-13, §5.5 (drift row); 02 §7.2, §12 (DRIFT_WARN 3.0 s); 04 §5.1 (drift on night 3 only)*

- **Files:** Rules/Night/NightSim.cs (Stirring event 180 ticks before a drift step), Runtime/UI/LullRing.cs (ring tick), Runtime/GhostLite.cs (dotted chevron), Runtime/Audio/BodySounds.cs (murmur + caption)
- **Work:** New in v1.1, for ch12's v1-13. Nights 1-2 have no drift, so this waits for the rules core rather than going on the greybox. 3 s before each drift step the sim raises `Stirring(dir)`: Wren murmurs (captioned with direction), a dotted chevron shows on the floor toward her next cell, and the ring ticks once. The failure card's drift row (T09) quotes it.
- **Accept:** A EditMode `EveryDriftStepWarned180TicksAhead`, `NoWarningOnNights1And2`. A PlayMode: on Gull Lane night 3 the chevron is visible at least 3 s before each drift step.

#### N17 · Steer, the first lucidity power
*1.5 h · after N09 · pack: 02 §5, §12 (LUC_*), §16; 12 B11 (the first Steer is a night 1 reward; ch12 wins over 04 §5.1's night 2)*

- **Files:** Rules/Dreamer/Powers.cs (new), UI/HUD.uxml (diamond + "STEER [Q]")
- **Work:** 100 points buy one Steer: one step toward the bed along the safe field; refuses hazard and drop steps; 2 s cooldown. Anchor, Hush and Call come with later homes.
- **Accept:** A `SteerMovesOneStepHome`, `SteerRefusesTheLadder`, `SteerCosts100AndCoolsDown`.

#### N18 · Views follow the rules; the MonoBehaviour rules retire
*4 h · after N11, N12, N16 · pack: 11 §1 (decisions 1-2), §8, §10; 09 §11.2, §20.1 step 5*

- **Files:** Runtime/Views/EnemyView.cs (Phase + PhaseT, scrubbed), Runtime/SleeperView.cs (from SimEvents), Editor/MeshyAnimators.cs (Phase int, PhaseT float), Runtime/Nightmare.cs (deleted), Rules/House.cs (to Rules/V1/ or deleted)
- **Work:** Every view interpolates between ticks with the runner's alpha. Animator parameters come from rules state; no animation event calls rules.
- **Accept:** A PlayMode `ViewMatchesSim` (every view within 0.5 m of its sim position), `NoAnimationEventCallsRules` (clip events only name Audio.* or VFX.*); the lint passes on all of Rules/.

#### N19 · Bots and gates for Home 1
*3 h · after N14, N15 · pack: 09 §18.2; 02 §14.8; 10 §5 (QG-16)*

- **Files:** Rules.Bots/** (new pure asmdef), sleepwalker-unity/dotnet/Bots/Program.cs, Content/Homes/H01_Unsent/Rules/bot_gates.json, Tests/EditMode/BotGateTests.cs
- **Work:** Idle, dodge-only, guard (stands between her and the nearest pursuer, hits first, blocks), guard+prep and sloppy bots, 20 seeds × 3 nights, under dotnet and in Unity (ch02 §14.8, v1.4).
- **Accept:** B night 1 (guard on): random input loses 0 of 20 seeds; later nights: idle at most 10% clean; dodge-only at most 30% clean (dodging lets shoves through); guard 10-50%; guard+prep at least 80%; prep lift at least 25 points; sloppy+prep 40-75%; Stir wakes at most 25% of losses.

#### N20 · Home 1 real house scene, built from data
*3 h · after N06 · pack: 04 §8.1-8.4 (metrics, kit, colour code), §5.1; 03 §14.6; 09 §4.2*

- **Files:** Editor/HouseSceneBuilder.cs (from NightSceneBuilder), Scenes/H01_Real.unity, Prefabs/Kit/*
- **Work:** True scale on 0.8 m cells: 0.12 m walls, 0.8 × 2.0 m doors, the bunk with its ladder gap, the single bed, the wardrobe, a 13-riser stair turning at the foot, bath, box room, night-light; greybox colour code (grey structure, red hazard, green prep slot, cyan Sleeper, magenta spawn, yellow night-light).
- **Accept:** A EditMode `RealSceneMatchesHouseTxt` (every cell's collider or marker agrees with house.txt). M: a screenshot from the landing.

#### N21 · Home 1 dream scene at ×2
*4 h · after N20 · **upgrade** · pack: 04 §5.1 (letters, pop-up rooms, loop door), §4.2, §8.3 (dream kit); 03 §14.2-14.4; 06b (vertical slice)*

- **Already on the PC:** A dressed dream house: moon shafts, floating furniture, a ceiling table, particles. The work below is the gap; don't rebuild what exists.
- **Files:** Editor/DreamSceneBuilder.cs, Scenes/H01_Dream.unity, Prefabs/Dream/*
- **Work:** Lift the existing dressing (moon shafts, floating furniture, the ceiling table, particles) into a reusable dream kit, then lay it on the same plan ×2 (1.6 m cells, as `Grid.Size` already is), adding: letter-page walls (code-made text textures), the stairs as stacked envelopes dropping into dark water, the ladder gap as an edge into black, spawn portals (letterbox, shoebox, wardrobe), one looping-door set piece as a Fold zone (no Sleeper cells).
- **Accept:** A `DreamPointsAreTwiceRealPoints` (every cell maps; θ = 0), `EveryHazardHasALandmark`. M: screenshots.

#### N22 · Waking Hour v0 and the three-night run (first day before night 2)
*4 h · after N15, N20 · pack: 03 §2.1-2.3, §8.2-8.3, §9 (Home 1 day 1, now day 2); 04 §1.2; 09 §4.2; 12 B13-B17; canon 13*

- **Files:** Scenes/WakingHour.unity, Runtime/Day/DraughtController.cs, Runtime/Day/DayClock.cs, Rules/Run/RunState.cs (injuries, Rest, sleep debt), UI/DawnReport.uxml
- **Work:** Ruling 13: night 1 follows the prologue with no prep, so the run is night 1, dawn, day 2, night 2, dawn, day 3, night 3; ch03 §9's Home 1 day 1 content (rug, shoebox) is day 2's. By day (Day map): walk or glide at 3.2/4.5 m/s, eye 1.25 m, 75° FOV, objective line "Before 21:30, make her room safer". Home 1's clock runs 20:30-21:30 and moves only when Theo acts. Lights out (a 10 s fly-through ending on the player's rug) starts the night with tonight's prep. Dawn report (Rest 0-3, injuries, debt, one clue line; after night 1, "From tonight, she can wake."). Progress goes through the existing saves (P11 adds slots and chime checkpoints).
- **Accept:** A `FirstDayComesAfterNight1`, `RestTableMatchesCh03`, `InjuriesCarryAcrossNights`, `ThreeNightsThenHomeDone`. PlayMode: day, night, dawn, day with no exceptions.

#### N23 · Listen and the first prep
*4 h · after N22 · pack: 03 §2.2 (Listen, Nudge, placement, undo), §5.1 rows 1 and 3, §6.5 (Jo), §9; 12 B14-B15 (Rule 6, P-listen, P-rugnudge)*

- **Files:** Runtime/Day/Listen.cs, Runtime/Day/PrepPlacer.cs, Rules/Run/PrepPlan.cs, UI/DayHud.uxml (clock, Weight pips)
- **Work:** Listen (hold Q 1 s, standing still): hazard rings and the drift trail from `DriftPlanner` under the current prep (day 2: drift is off on night 2, so it shows the rings and the drop at the ladder gap, no trail). Nudge: drag the rug (1 Weight, 3 min), close a door (1, 1). The ghost preview snaps to 0.8 m, green or red with a reason. Free undo within 3 m. 4 Weight. Rule 6 on the first placement on a step Listen marks; prompts P-listen and P-rugnudge join T14's queue.
- **Accept:** A `ListenTrailEqualsDriftPlanner`, `DayPrepIsTonightsPrep`, `RugRefusedOnStairs`, `UndoIsFree`.

#### N24 · Night 3 climax: the Bottomless Wardrobe (phase 1) and Rest Beat v0
*4 h · after N12, N21 · pack: 05 §4 B1; 04 §5.1 (night 3, Rest Beat); 02 §7.2 (drift 45 s)*

- **Files:** Content/Shared/Rules/enemies/wardrobe_boss.json, Rules/Enemies/Brains/BossWardrobe.cs, Runtime/RestBeat/LanternRestBeat.cs
- **Work:** Phase 1 only (Slam 1.00 s, ring 2.4 m, 3 RADIAL; Door sweep 0.80 s, 1 WORLD; Unsent from the coats). Then the doors open on nine-year-old Wren with Theo's lantern (placeholder), then the Rest Beat: hold the paper lantern on the black-water floor for about 40 s while the last Unsent try to knock it over. A slip restarts the Rest Beat, never the night.
- **Accept:** A `BossPhase1Ends`, `RestBeatCannotLoseTheNight`. B fighter+prep clears night 3 in at least 70% of 20 seeds.


---

## 6. Then: look, audio, saves

These sit on stable rules and scenes, so nothing here is redone later. The PC's own GPU is the test bed; min-spec checks (GTX 1060) wait for chapter 10's hardware pass.

#### P01 · URP quality tiers and Volume profiles
*2 h · after N21 · pack: canon 6; 07 §0 (decisions 6, 9), §2.8, §4.1*

- **Files:** Settings/URP_Low|Medium|High|Ultra.asset, Settings/Volumes/SW_Base, H01_Real, H01_Dream profiles, Editor/NightSceneBuilder.cs (stops making NightPost.asset)
- **Work:** Neutral tonemapping (ACES out), bloom threshold 1.05, vignette 0.38-0.45, chromatic aberration 0.06, URP Film Grain off (ours is in P02), a LUT slot per home.
- **Accept:** A EditMode `ProfilesFollowCh07` (Neutral, no FilmGrain override, four tiers that differ). C: screenshot pair.

#### P02 · SW Final full-screen pass
*2 h · after P01 · pack: 07 §2.8 (24 Hz grain, peripheral desaturation, Peek drain)*

- **Files:** Rendering/SWFinalFeature.cs, Shaders/SWFinal.shader
- **Work:** One Renderer Feature: luminance-weighted grain that changes at 24 Hz, 0.25 desaturation at the edges, the Peek drain.
- **Accept:** A: at 120 fps, 10 frames show at most 3 grain patterns. C: capture.

#### P03 · Volumetric fog Renderer Feature
*6 h · after P01 · pack: 07 §2.5; 06 (fog as art)*

- **Files:** sleepwalker-unity/Packages/com.sleepwalker.fog/** (MIT fork + LICENSE), Runtime/Rendering/FogVolume.cs
- **Work:** Check first how the PC's moon shafts are made: they are the look target, and fog must keep them. Fork the MIT URP volumetric-light project ch07 names; add height fog and density volumes; temporal blend later. If the download is blocked on the PC, tune URP exponential fog plus a height term as the fallback.
- **Accept:** C screenshot; GPU time within ch07 §4.2's fog budget at Medium on the PC; LICENSE file present.

#### P04 · Tether tube mesh and shader
*3 h · after N16 · pack: 07 §3.3*

- **Files:** Runtime/Views/TetherRenderer.cs, Shaders/SG_Tether.shadergraph, Shaders/Include/Tether.hlsl
- **Work:** A static tube mesh placed on the curve by the vertex shader (core, halo, hidden-behind at 25%) replaces the LineRenderer.
- **Accept:** A colour by state. C: readable at 7 m and at grazing angles.

#### P05 · Ghost-lite shader and the Peek overlay
*5 h · after N16, N21 · pack: 07 §3.2; 02 §2; 03 §14.4*

- **Files:** Shaders/SG_Ghost.shadergraph, Shaders/Include/Ghost.hlsl, Editor/GhostMeshImporter.cs (UV2 barycentrics), Prefabs/Decals/Chevron.prefab
- **Work:** Hatched pulsing hazards, dotted gold rugs, candle-white Sleeper ghost, chalk walls in Peek only; anything behind dream geometry dithered to 25%, never invisible.
- **Accept:** A importer writes UV2 on every ghost mesh. C: greyscale and colour-blind captures (RT-6).

#### P06 · Lighting: baked lightmaps and Adaptive Probe Volumes
*4 h · after N21, P01 · pack: canon 6; 07 §2.2-2.3*

- **Files:** Scenes/H01_Real.unity, Scenes/H01_Dream.unity (lighting settings), APV baking set, scenarios Real and Dream
- **Work:** One cold key, at most 3 warm shadowed practicals (spots), the Sleeper's glow the brightest warm thing.
- **Accept:** M bake succeeds. A no realtime GI on Low or Medium. C: captures.

#### P07 · Character pass in the Blender generator
*6 h · after N18 · pack: 11 §5.2 (Sleeper clips), §6.1-6.2, §8, §11.6; canon 9*

- **Files:** /mnt/project-files/sleepwalker/characters/src/{cast,moves,build}.py (cloud, bpy), Characters/<Name>/<Name>.fbx, Editor/MeshyAnimators.cs
- **Work:** Generated in the cloud and copied to the PC as files: Wren as the Sleeper (child proportions; drawn ×2), Theo in striped pyjamas, the Unsent re-made as folded paper, the Wardrobe slam with a 9-tick hold, Sleeper clips (shove_1/2/3, caught_rug, brink_teeter, end_drop, wake_gasp); SleeperBase and EnemyBase controllers with Phase and PhaseT.
- **Accept:** A `ClipCoverage` (every attack phase and every Sleeper state has a clip). M: line-up sheet.

#### P08 · First-person hands v0
*4 h · after P07 · pack: 11 §3; 07 §5*

- **Files:** Characters/TheoHands/*, Runtime/Player/Viewmodel.cs, Shaders/ViewmodelLit
- **Work:** Code-built arms with a Tether socket on the left wrist; idle, swing, block, parry, peek (hands to eyes).
- **Accept:** A PlayMode: the Tether starts at the wrist socket within 1 cm. C: no clipping at 70-110° FOV.

#### P09 · Audio wrapper and placeholder sounds
*2 h · after N18 · **upgrade** · pack: canon 7; 09 §14; 08 §2.3 (telegraph grammar), §8 (event list)*

- **Already on the PC:** Synth audio. The work below is the gap; don't rebuild what exists.
- **Files:** Runtime/Audio/IAudio.cs, UnityAudio.cs, NullAudio.cs, AudioDirector.cs, Audio/Placeholder/* (pack/audio/08_*.wav + synth)
- **Work:** Put the existing synth audio behind `IAudio` (built-in Unity audio now; FMOD later, L07, without touching callers) and fill the gaps from the event list. Three dry ticks for a strike wind-up, a rising creak for heavies, a thud per shove step, bump, rug catch, chime, Stir pip; v1.4: intercept thud on Theo, pursuer hunt loop, aggro snap, swallow.
- **Accept:** A every SimEvent kind maps to an audio event id; tests run on NullAudio.

#### P10 · Captions for body sounds and speech
*1.5 h · after P09 · pack: 02 §10, §13a; 08 §12*

- **Files:** UI/Captions.uxml, Runtime/UI/Captions.cs
- **Work:** "[Wren murmurs · above left]", at most 40 characters × 2 lines, with direction.
- **Accept:** A every body-sound event has a caption key. M: muted run.

#### P11 · Saves and mid-night resume
*3 h · after N15, N22 · **upgrade** · pack: 09 §13; 10b P009; pack/src/09 SaveCodec*

- **Already on the PC:** Saves. The work below is the gap; don't rebuild what exists.
- **Files:** Runtime/Services/SaveService.cs, Saves/SaveCodec.cs (exists)
- **Work:** Move the existing saves onto `SaveCodec` (keeping old saves readable once), then add what is missing: 3 slots, autosave at dusk and dawn in a ring of 3, last-good backup, atomic `File.Replace`, `checkpoint.swr` at every chime; quitting mid-night resumes at the last chime.
- **Accept:** A src/09 codec tests + `KillDuringWriteKeepsLastGood` (200 kills). PlayMode: quit mid-night, resume, same hash at dawn.

#### P12 · Settings, rebinding and the reduced-motion preset
*2 h · after T16, P11 · **upgrade** · ch12 v1-16 · pack: 02 §8, §13a, §17; 09 §12, §13.3; 10b P007-P008; 12 §5.8*

- **Already on the PC:** Settings (T16 brings them to ch12's basics). The work below is the gap; don't rebuild what exists.
- **Files:** Runtime/Services/Settings.cs (settings.json), UI/Options.uxml, Runtime/UI/Rebinding.cs
- **Work:** The rest of ch12 §5.8 on top of the existing settings: every action rebindable with conflict warnings (glyphs follow, T02), hold or toggle per hold, the reduced-motion preset (one switch), roll, dream sway, UI scale, colour-blind presets, rule cards on/off and tutorial pace; one `settings.json` behind the existing screen.
- **Accept:** A settings round-trip; rebinding survives a restart. M: ch10b T-ACC-007-1, T-ACC-008-1.

#### P13 · Performance pass on the PC
*2 h · after P03, P06 · pack: canon (1080p 60 at Medium); 07 §4; 09 §18.4*

- **Files:** Runtime/Services/PerfOverlay.cs (F3), Tests/PlayMode/PerfFlythrough.cs
- **Work:** A scripted fly-through of both H01 scenes in a development build.
- **Accept:** p99 frame time at most 16.7 ms at 1080p Medium on the user's PC; 0 B GC a frame in a night after warm-up.


---

## 7. Later: Homes 2+, the hub, Steam

Chapter 10b's phases take over from here; the hours are its dev-days × 7.

#### L01 · Get PC commits to GitHub, then CI
*3 h · after N02 · pack: 09 §19; memory: the user will not run git commands*

- **Files:** sleepwalker-unity/.github/workflows/ci.yml (dotnet job first), credential set up through the PC session
- **Work:** Needs a credential the user approves once (for example a GitHub sign-in done through the remote session). Then the dotnet rules job on every push; GameCI later.
- **Accept:** A: a pushed commit runs the dotnet job green.

#### L02 · Split sleepwalker-unity into its own repository
*2 h · after L01 · pack: 09 §3, Open question 1*

- **Files:** new repository (git subtree split keeps history)
- **Work:** Removes the golf game's CLAUDE.md and build rules from the Unity project's context.
- **Accept:** M: fresh clone opens and builds.

#### L03 · Home 1 complete: Wardrobe phases 2-3, Echoes, Read, Dream Door, keepsake
*40 h · after N24, P07 · pack: 05 §4 B1; 04 §5.1, §6; 03 §3*

- **Files:** Rules/Enemies/Brains/BossWardrobe.cs, Runtime/Day/Read.cs, Content/Homes/H01_Unsent/*
- **Work:** The rest of the vertical slice content (ch10 P049-P064).
- **Accept:** ch10 G2 criteria (human tests stay awaiting playtest).

#### L04 · Home 2 Last Orders
*250 h · after L03 · pack: 04 §5.2; 03 §6 (household, Unease, Whisper); 05 §3 Home 2; 10b P081-P083*

- **Files:** Content/Homes/H02_LastOrders/**
- **Work:** Kit and Brandy, Unease, the full prep economy, Unpaid Bills, the Final Notice.
- **Accept:** ch10 home definition of done.

#### L05 · Homes 3-8 in canon order
*1500 h · after L04 · pack: canon 1; 04 §5.3-5.8; 05; 10b P084-P101*

- **Files:** Content/Homes/H03..H08/**
- **Work:** One new mechanic per home, as ch10 schedules (about 35 dev-days each).
- **Accept:** ch10 home definition of done; G4.

#### L06 · Ward 3 hub, Night Town and the prologue
*60 h · after L03 · pack: 04 §3; 01; 12 §3 B1-B4; canon 13*

- **Files:** Scenes/Ward3.unity, Scenes/NightTown.unity
- **Work:** Theo's bed as the hub between homes. The prologue to Home 1 runs about 6 minutes (ruling 13; ch12 B1-B4: Ward 3, the Hydro corridors, the Lantern Steps, Gull Lane); the cut story beats go to the first hub return.
- **Accept:** M: prologue to Home 1 with no dead time over 30 s; H: median first landed push by 7:30 (ch12 §8.2).

#### L07 · FMOD and Steam Audio behind IAudio
*20 h · after P09 · pack: canon 7; 08 §10*

- **Files:** Assets/Plugins/FMOD, fmod/Sleepwalker.fspro
- **Work:** Needs the user's yes to an FMOD account and licence; callers do not change.
- **Accept:** A same event ids; audio CPU under 1.5 ms on the PC.

#### L08 · Steamworks.NET, depots and the store page
*24 h · after L01 · pack: 09 §16; 10 §10; 10b P012*

- **Files:** Steam/** (own asmdef), steam/*.vdf
- **Work:** Needs the user's Steamworks account and the US$100 app fee: their decision.
- **Accept:** M ch10b T-STM-012-1: starts with and without Steam.

#### L09 · Localisation and the rest of accessibility
*30 h · after P12 · pack: 09 §15; 02 §13a; 08 §12*

- **Files:** Localization/**, loc/strings.csv
- **Work:** String tables, pseudo-locale, the remaining assists.
- **Accept:** A every UI string has a key; pseudo-locale capture.


---

## 8. Definition of done for v1

v1 is **Home 1, *The Unsent*, playable from the title to the Rest Beat** at greybox-plus quality. All of these must hold:

1. **Flow.** Title → lights-out card → night 1 (no prep) → dawn → Waking Hour (day 2) → night 2 → dawn → Waking Hour (day 3) → night 3's Wardrobe climax → the Rest Beat → an end card (ruling 13). Each night is 3 dream hours with chimes. No dead end, no soft-lock, no console errors.
2. **Onboarding.** Night 1 follows §4.2 and ch12 §3 (Rules 1–5 on night 1, Rule 6 on day 2, Peek on night 2), with one prompt at a time. Night 1 can't be lost (B: random input, 0 losses). Ch12 §8.2's thresholds, headed by 4 of 5 new players naming the goal after night 1 (H, recorded by people, never self-marked). The session log (T12) shows the first shove on her, or the first intercept, within 90 s of lights out.
3. **Readability.** Every shove on her is telegraphed in amber with a 0.15 s frozen lock; the want-lines, ring, notches, ghost-lite and Tether always agree with what happens (B `PreviewTruth` 100% over 10,000 shoves), and no hit on Theo moves her.
4. **Rules.** All scored logic is in `Sleepwalker.Rules` (lint clean, `noEngineReferences`). Same inputs give the same state hash at 30 and 144 fps, in Unity and under `dotnet`. Stir is ch02's 3-pip model in one meter (ruling 15). Drift and walk-back are 8-way with the corner rule. Nights 1–2 have no drift; night 3 drifts every 45 s, each step warned 3 s ahead (N25).
5. **Home 1 data.** Gull Lane passes the validator and bed invariant. The Unsent, Crossings-Out and the Wardrobe match ch05's stat lines.
6. **Bots.** Home 1's gates pass (N19): idle ≤ 10% clean nights, fighter+prep ≥ 80%, prep lift ≥ 25 points, sloppy+prep 40–75%.
7. **Day.** The first Waking Hour comes before night 2. Listen shows the hazard rings and the drift trail under the current prep; a rug placed by day is tonight's rug; Jo's checks happen at 22:00 and 02:00.
8. **Failure.** Every loss from night 2 on shows ch12's What / Why / Next time with the replay map, and Try again from the hour's chime; quitting mid-night resumes at the last chime with the same hash (P11).
9. **Look and sound.** URP Medium profile per ch07 (Neutral tonemap, own grain), fog, the Tether and ghost-lite shaders, baked light; a placeholder sound for every rules event, through `IAudio`; captions for body sounds.
10. **Controls and comfort.** Ch02's bindings on keyboard and mouse and on a gamepad, all rebindable, with glyphs that follow the last device; ch12 §5.8's settings; 90° horizontal FOV; a one-switch reduced-motion preset; one press from the title to control.
11. **Performance.** p99 ≤ 16.7 ms at 1080p Medium on the user's PC; no GC allocations per frame in a night after warm-up.
12. **Tests.** Every A test green on the PC (EditMode and PlayMode) and under `dotnet test`; each item's commit is in local history with its ID.

Out of v1: Wardrobe phases 2–3, Echoes and Read, the Dream Door, the hub, other homes, FMOD, Steam, localisation.

---

## 9. How to verify on the PC

Run by the PC session, never by the user. **Close the Unity editor first:** batch mode can't open a project that the editor has open.

```powershell
$Unity = "C:\Program Files\Unity\Hub\Editor\6000.6.12f1\Editor\Unity.exe"   # default Hub path; check Unity Hub > Installs if different
$proj  = "C:\Users\61403\Downloads\New folder\golf_game\sleepwalker-unity"   # as reported from the PC; quote it (the path has a space)
```

### 9.1 Build

```powershell
& $Unity -batchmode -projectPath $proj -executeMethod Sleepwalker.EditorTools.NightSceneBuilder.BuildFromCli -quit -logFile "$proj\Logs\build.log" | Out-Null
Select-String -Path "$proj\Logs\build.log" -Pattern "Sleepwalker build:"    # expect: Sleepwalker build: Succeeded
```

`| Out-Null` makes PowerShell wait for Unity to finish. `BuildFromCli` rebuilds `Night.unity` from code first, so hand edits to that scene are lost (the scene builders are the source).

### 9.2 Run the tests

`tools/pc/run_tests.ps1` (made in T01):

```powershell
# Runs every Unity test in batch mode and prints the totals. Exit code 1 if anything failed.
param([string]$Unity = "C:\Program Files\Unity\Hub\Editor\6000.6.12f1\Editor\Unity.exe")
$proj = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)          # tools\pc -> project root
$out  = Join-Path $proj "Logs\tests"; New-Item -ItemType Directory -Force $out | Out-Null
$failed = $false
foreach ($mode in "EditMode", "PlayMode") {
  # -runTests quits by itself when done; adding -quit would stop it before the tests run
  & $Unity -batchmode -projectPath $proj -runTests -testPlatform $mode -testResults "$out\$mode.xml" -logFile "$out\$mode.log" | Out-Null
  if (-not (Test-Path "$out\$mode.xml")) { "${mode}: no results (compile error? see $out\$mode.log)"; $failed = $true; continue }
  $run = ([xml](Get-Content "$out\$mode.xml")).'test-run'
  "{0}: {1} passed, {2} failed, {3} total" -f $mode, $run.passed, $run.failed, $run.total
  if ([int]$run.failed -gt 0) { $failed = $true }
}
if ($failed) { exit 1 }
```

From N02 on, also run `dotnet test "$proj\dotnet\Tests"` and `tools\pc\lint_rules.ps1`. Expected before Tonight: every existing test green (7 at `5e7ee62`, plus any the PC has added). After N01: the 25 core and House tests plus Tonight's.

### 9.3 Play Home 1, night 1

Start `Builds\Windows\Sleepwalker.exe` (or Play in the editor). Tick each line; anything wrong goes in `MORNING.md` with the item ID.

| # | Check | Expected |
|---|---|---|
| 1 | Title | Begin is focused; one press reaches the lights-out card ("Wren Ashby, 12 · asleep in her room"); after a key the HUD reads "WREN · NIGHT 1 · HOUR 1 OF 3" with the objective and hour bar. No controls text wall |
| 2 | Camera | Wide but not fish-eyed (90° horizontal); a child's eye height; no roll; head-bob as set |
| 3 | Wren | Large, candle-white, lying on her bed in the dressed room; the name tag the first time she's in view; the Tether runs from your hand to her; hazard cells hatched red with ⚠, Jo's rug gold |
| 4 | The first 40 s | No attacks. The wardrobe only creaks |
| 5 | First wind-up | An Unsent turns to her: a dashed want-line to her bed and a tick on the ring's rim. Beside her it winds up slow and amber, and the ring shows an outline arrow |
| 6 | The lock | The enemy freezes for an instant and the arrow turns solid; moving after that doesn't change where she goes |
| 7 | First shove | Let it reach her: a thud from her side; she shuffles exactly one cell, along the arrow (away from the Unsent); a chevron on the floor; the Rule 1 card ("Keep them off her") appears, the dream crawls (10%) while it is up, and it is in the journal (Tab) afterwards |
| 8 | Notches | On the second wind-up the Rule 2 side note appears, then the card after the hit. Notches follow the attacker's side of her, not yours: an Unsent between her and the stairs shows a red notch; stepping into its line stops it; the two-line tag names the result. Hitting Theo never moves her |
| 9 | Guard | Let a shove send her toward red: she stops one step short and grabs the rail. Night 1 never ends in a loss. Stand in an Unsent's path: it thumps into you, not her; hit it: it turns on you for about 3 s |
| 10 | Prompts | Hour 2: one prompt at a time, with your actual keys (or pad glyphs after touching the pad); step into its line, then hit it first; the white-flash prompt says the window is wider tonight |
| 11 | Parry | Stand in the line and block on the white flash: no shove, a bright ring sound, a diamond fills by half, Rule 4 |
| 12 | Chime | At 3:00 the chime card appears ("She slept through the hour"); E carries on into hour 2, Tab opens the journal |
| 13 | Stir | Hour 3: bunched shoves on her bring up the Stir eye with Rule 5; at 2 pips she turns over instead of waking |
| 14 | Pause (Esc) | The night clock stops; the Tonight page shows the five goals, the rules learned and the house map; Resume, Restart this hour, Settings (the existing screen), Quit to title all work |
| 15 | End | Dawn: "Wren slept." and "From tonight, she can wake." Then load `NightTest.asset` and lose on purpose: "How it happened" within 2 s (header, title, WHAT / WHY / NEXT TIME, the replay map) and Try again from the hour |
| 16 | Logs | `Player.log` (in `%USERPROFILE%\AppData\LocalLow\<Company>\<Product>\`) has no errors; the session CSV has one row per shove on her, one per intercept, and the first-time events |

---

## Decisions made

1. The sibling Unity project is conformed, not restarted (ch10 P000: port pieces), and the plan starts from what the PC build already has (ruling 16): 13 items are upgrades that state only the gap.
2. Build order: Tonight (onboarding v1, 17 items) → Next (deterministic core, Home 1, Waking Hour v0, 25) → Then (look, audio, saves, 13) → Later (9). 64 items, about 138.75 h to v1.
3. Tonight is ch12 §7's v1 list in ch12's priority order; every one of its 17 changes maps to an item (§4.1). Must-haves first: T01, T17, T04, T11, T06, T05, T08, T10, T12.
4. Tonight works on the existing greybox through a `ForecastAdapter`, so the ring, prompts, cards and ghost-lite survive the port; Stir and the prompt queue are pure code the core reuses.
5. Home 1 is 14 Gull Lane's upper floor in `house.txt`, with the draft in §5.1; the bedside and landing rugs are fixed house dressing, not player prep.
6. Night 1 has no prep and can't be lost (the teach-night guard); the first Waking Hour is day 2 (ruling 13). Peek is prompted on night 2 (ruling 14).
7. Stir follows ch02's three-pip model, written once (T15, N03; ruling 15); drift and walk-back are 8-way with the corner rule; the ladder gap is a new `Drop` hazard with no injury; hazard ties use an explicit rank table.
8. The src/09 core goes in beside `House.cs`; the old test asmdef goes; explicit aliases cover the `Outcome`/`Prep` name clash until `House.cs` retires.
9. The existing synth audio goes behind `IAudio` until the user agrees to FMOD.
10. Work happens on the PC one item at a time with local commits; the user never runs git; H tests are never self-marked.
11. v1's definition of done is §8.

## Open questions

1. ~~Chapter 12's text was not published.~~ **Resolved in v1.1:** ch12 is published; its 16 v1 changes map to items in §4.1, and T07's card wording follows its beats.
2. **Getting PC commits to GitHub** (L01) without the user running git: a credential set up once through the remote session is the likely route. Until then the cloud only sees `MORNING.md`.
3. **Asset budget** (canon, open): it decides P03's fallback (MIT fork vs a paid fog asset) and how far P07's code-built characters go.
4. **Small dream rooms:** Wren's rooms are 4.0 × 4.8 m, so 8 × 9.6 m in the dream, near ch04's fight-room minimum. Keep ×2 and add a Fold zone (ch03 open question 6), as N21 assumes?
5. **Rules v1 replays:** none have been recorded, so `House.cs` can be deleted at N18 rather than kept as rules v1. Recommended: delete.
6. **Prompts after Home 1:** should the just-in-time prompts switch off after Home 1, or stay available as an assist? (Ch12's *tutorial prompts: full / reduced / off* setting, T16, covers the player's side.)
7. **The PC's existing features** are known only from the Unity thread's description. If T01's inventory finds one is further along or thinner than described, which way should hours move? Recommended: keep each item's scope and acceptance tests, change only its hours, and note it in `MORNING.md`.
8. **Tonight is now about 22.75 h**, two unattended runs rather than one. Recommended: run 1 the must-haves, then let the user play before run 2, since ch12's H checks are about exactly those items.

## Challenge to canon

None. Notes for the integrator:

1. **`src/09` still has the old Stir meter** (`NightSim.cs`: `StirStep = 6, StirHeavy = 8, StirBump = 4`, decay 3 a second, pips drawn at 34/67/100), though ruling 15 says the core must match ch02. This plan writes ch02's meter once (T15) and swaps it in at N03; the cloud copy of `src/09` should take the same change so the two never differ.
2. **Ch12 B6's first wind-up** uses a 0.50 s base; ch05 gives the Unsent 0.45 s. With ch02's multipliers the right figure is 0.45 × 1.15 × 1.3 ≈ 0.67 s (§1.4), which T04 uses.
3. **Ch04 §5.1 still puts the first Steer on night 2**; ch12 B11 gives it on night 1 as a reward. This plan follows ch12 (canon 11).
