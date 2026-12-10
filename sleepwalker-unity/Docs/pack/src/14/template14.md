# 14 · Unity build plan

**Chapter owner:** build plan. **Status:** v1.1 (refresh), 9 Dec 2026. **Binding canon:** `00_CANON.md` v1.3.
**Reader:** the Unity thread that works on the user's Windows PC (Unity **6000.6.12f1**, Personal) through a remote session, tonight and after.
On the PC this file arrives as `sleepwalker-unity/Docs/pack/14_unity_build_plan.md`.

Paths in this chapter are relative to `sleepwalker-unity/Assets/Sleepwalker/` unless they start with `sleepwalker-unity/` or `/mnt`.
Test kinds use chapter 10b's letters: **A** automated (Unity Test Runner in batch mode, or `dotnet test`), **B** seeded bot run, **C** capture for human review, **H** human playtest, **M** manual check.

> **Changes in v1.1 (refresh)**
> - **Starts from the PC build (ruling 16).** The Unity thread's PC build already has an intro card, a UI Toolkit HUD, glowing hazards, a gentle night 1, an end screen with tips, a dressed dream house (moon shafts, floating furniture, a ceiling table), head-bob, particles, synth audio, settings and saves. None of them is rebuilt: {{N_UPGRADES}} items ({{UPGRADES}}) are now marked **upgrade**, say what already exists and give only the gap (§1.2). T01 now inventories those features first.
> - **Tonight follows chapter 12 §7**, now published: each of its 16 v1 changes maps to an item (§4.1). New items: **T13** pause and journal (split out of T06), **T14** prompt queue, **T15** Stir as one pure meter, **T16** title screen and settings basics, and **N25** drift warning (in Next, because drift is off on nights 1–2). Tonight is listed in ch12's priority order, not ID order; T02 moves up because the cards and prompts print its key names.
> - **Rulings 13–15 applied.** Night 1 has no prep and the first Waking Hour is day 2 (T04, N06, N22, N23); the prologue is about 6 minutes (L06); Peek is prompted on night 2 (T14); the journal map follows ch04 through `house.txt` (T13, N16); Stir is ch02's three pips, written once for the greybox (T15) and the core (N03, which also asks for `src/09` to match); drift and walk-back are 8-way with the corner rule (N04). Every row of §1.4 now names the ruling or owner that settles it, and eight new rows were added.
> - **Teach-night guard** (ch12 decision 6) added: Home 1 night 1 can't be lost. T04 and T15 build it on the greybox, N15 moves it into the rules, N19 gates it with bots.
> - **Renamed, same IDs:** T06 "UI Toolkit HUD and the pause journal" → "HUD to chapter 12's spec" (pause moved to T13); T09, T10, T11 and T12 retitled to their new scope; N03 "Stir: chapter 02's three-pip model" → "Stir in the core: NightSim uses T15's meter"; N15 adds "the teach-night guard"; N22 adds "(first day before night 2)". No ID was removed or reused.
> - **Estimates re-checked.** Tonight 14 → {{H_TONIGHT}} h: four new items (+6 h), wider scope from ch12 on T01, T02, T04, T05, T09 and T12 (+2.75 h), credit for what exists on T06, T10 and T11 (−1.75 h). Next 72 → {{H_NEXT}} h (N25 +1.5, N15 and N16 +0.5 each, N03 −1 now that T15 writes the meter, N21 −1 for the existing dressing). Then 45.5 → {{H_THEN}} h (P09, P11, P12 −1 each: audio, saves and settings exist). To v1: 131.5 → {{H_V1}} h.

## Decisions first

| # | Decision | Why |
|---|---|---|
| 1 | **Conform the sibling project; don't restart.** This is chapter 10's P000 answer: *port pieces*. | It opens in 6000.6.12f1, builds a Windows player and passes its 7 tests on the PC. Its folders, asmdefs, importer and "gameplay moves bodies" rule already match ch09 and ch11. |
| 2 | **Start from what the PC build already has** (ruling 16). Eleven features exist; {{N_UPGRADES}} items extend them and state only the gap. | Redoing a working HUD, end screen or dream house costs hours and loses work the user has seen. T01 inventories the files first. |
| 3 | **Tonight is chapter 12's v1 list on the existing greybox** ({{N_TONIGHT}} items, {{H_TONIGHT}} h), in ch12's priority order, before any rules port. Must-haves: {{MUST}} ({{MUST_H}} h). | Canon 11 makes onboarding the top v1 priority and ch12 owns it. Everything Tonight is UI, data or presentation that survives the port: the ring, prompts, cards and ghost-lite read a `ForecastAdapter`, which N16 points at the new core; Stir and the prompt queue are pure code the core reuses. |
| 4 | **Next moves the night into the deterministic core from `pack/src/09`**, then builds Home 1 as 14 Gull Lane and Waking Hour v0 ({{N_NEXT}} items, {{H_NEXT}} h). | Replays, checkpoints, Try again and bots all need integer rules on ticks (ch09). Each item is small and has a headless test. |
| 5 | **Then** adds the look (URP tiers, fog, Tether and ghost shaders, light), an audio wrapper and saves ({{N_THEN}} items, {{H_THEN}} h). **Later** is Homes 2–8, the hub, FMOD and Steam (chapter 10's schedule). | Look and sound sit on stable rules and scenes, so they are not redone. |
| 6 | **Home 1 is rebuilt from text data** (`house.txt`, ch04 §5.1). A checked draft of the upper floor is in §5.1. The 16 × 11 greybox house stays only as a test fixture. | The greybox map breaks ch04's bed invariant (stairs 2 steps from the bed) and isn't Wren's house. |
| 7 | **Characters stay code-built in Blender** (canon 9). Stand-ins until P07: Mite plays the Unsent, Lodger plays the Wardrobe; Reacher and Bailiff sit out Home 1. | No paid Meshy. The generator already runs in the cloud (`characters/src/build.py`). |
| 8 | **Where chapters disagree, canon's rulings decide, then the owner** (§1.4): rulings 13–15 for the first Waking Hour, Peek, the journal map, Stir and 8-way drift; ch12 for teaching order and text; ch02 for controls and camera; ch03 for injuries; ch04 for the Home 1 plan; canon for the Unity version and characters. | One rule, so the PC thread never has to choose. |
| 9 | **Work rules on the PC** (§2): one item at a time in list order, A tests first, a local commit per green item, never ask the user to run git, never mark an H test passed. | The user will not run git commands, and the run is unattended. |
| 10 | **v1 = Home 1 playable end to end at greybox-plus quality** (§8), with all scored logic deterministic and tested. | It is the smallest thing that proves onboarding, the push, the day and the night together. |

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

{{BUILT_TABLE}}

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
- **Estimates** are focused hours for Claude on the PC with Unity open, including test runs, excluding human playtests. Tonight adds up to {{H_TONIGHT}} h, more than one 8-hour run. **Run 1: the must-haves, {{MUST}} ({{MUST_H}} h):** ch12's first five changes, the safety net, and the build. If that run runs short, T10 waits (the hazards already glow). **Run 2: the rest of Tonight in list order.** T12 always runs last (tests, build, morning note).

---

## 3. Build order at a glance

![Dependency graph of the {{N_TONIGHT}} Tonight items and {{N_NEXT}} Next items, laid out by dependency depth, with the longest chain by hours in red](img/14_build_order.png)
*Tonight (amber) runs on the existing greybox; Next (teal) builds the deterministic night and Home 1. A dashed box is an upgrade of something the PC build already has; a ★ marks ch12's must-haves. The longest chain, {{CHAIN_SHORT}}, is {{CHAIN_H}} h of estimate.*

**Tonight: onboarding v1 (chapter 12 §7), in priority order**

{{SUM_TONIGHT}}

**Next: the deterministic night, Home 1 and Waking Hour v0**

{{SUM_NEXT}}

**Then: look, audio, saves**

{{SUM_THEN}}

**Later: Homes 2+, the hub, Steam**

{{SUM_LATER}}

Totals: **{{N_ALL}} items**. Tonight {{H_TONIGHT}} h, Next {{H_NEXT}} h, Then {{H_THEN}} h: about **{{H_V1}} h to v1** (§8). The longest chain is {{CHAIN}} ({{CHAIN_H}} h). Later follows chapter 10 (about 35 dev-days per home).

---

## 4. Tonight: onboarding v1 and clarity

The playtest said the loop is good but the game doesn't say what to do. Each item below makes one of three things visible: **the goal** (keep her asleep until dawn),
**the threat** (where this hit will shove her, before it lands) or **the consequence** (what just happened to her, and why).
None of it waits for the rules port, and none of it redoes what the PC build already has.

### 4.1 Chapter 12's v1 changes, item by item

Every change in ch12 §7 has an item. Left out of Tonight on purpose: v1-13 (drift warning, N25), because nights 1–2 have no drift. The deterministic halves of v1-10 (N15) and v1-14 (N03) and v1-16's full rebinding (P12) also come later, because they need the rules core or the save format first.

{{CH12_TABLE}}

### 4.2 What night 1 looks like after Tonight

The H checks in §9.3 follow this. Times follow ch12 §3 from the moment the lights-out card appears.

| Time | What happens | Item |
|---|---|---|
| 0:00 | Lights-out card (the intro card, reworded): "Wren Ashby, 12 · asleep in her room" / "Keep her asleep and safe till dawn" / "Night 1 of 3"; any key after 1 s | T07 |
| 0:04 | HUD top left: "WREN · NIGHT 1 · HOUR 1 OF 3", "Keep Wren asleep till the clock strikes" and the hour bar. Wren lies on her bed in the dressed room, giant and candle-white; `WREN · ASLEEP` when she is first in view; the Tether runs from your hand to her; red hatching on the stairs and the ladder gap, Jo's rug in gold | T06, T10, T11 |
| 0:04–0:44 | Quiet: no enemies. The wardrobe creaks in its corner | T04 |
| 0:44 | One Unsent in front of you, 6–12 m away, winds up slowly (≈ 0.67 s): amber glow, the ring's outline arrow, then the freeze and a solid arrow at the lock | T04, T05, T08 |
| First hit | A thud from her side; she shuffles one cell in 0.3 s; a floor chevron; the tag reads "1 step · off her bed"; the **Rule 1** card, the dream at 10% | T07, T10, T11 |
| Second wind-up | Notches appear (red toward the ladder, gold toward the rug); Rule 2 as a side note, then the **Rule 2** card after the hit | T07, T08 |
| A push toward red | The teach-night guard: she stops one step short, brink pose, orange Tether, "[Wren grabs the rail]" once | T04 |
| 3:00 | The clock strikes: **chime card** ("She slept through the hour", what you learned, what hour 2 brings); E carries on | T07 |
| Hour 2 | Prompts one at a time: dash, then step round; **Rule 3** when you turn a red forecast safe; the white flash (a 0.30 s teach window, said on screen) and **Rule 4** on the first parry; the Steer note at the first full diamond | T04, T05, T07, T14 |
| Hour 3 | Three Unsent, one attacking at a time; the Stir eye appears at 30 points with **Rule 5**; at 2 pips she turns over instead of waking | T15 |
| Dawn | "Wren slept." · "From tonight, she can wake." Night 1 can't be lost, so "How it happened" is checked on `NightTest.asset` | T07, T09 |
| Night 2 (after N22) | The Peek prompt, 5 s into hour 1 | T14 |

### 4.3 Items

{{DET_TONIGHT}}

---

## 5. Next: the deterministic night, Home 1 and Waking Hour v0

### 5.1 Draft: 14 Gull Lane, upper floor (`H01_Unsent/Rules/house.txt`)

Drawn from ch04's plan (`img/04_plan_home1_gull_lane.png`) on 0.8 m cells and **checked against the src/09 core** for this chapter (`pack/src/14/GullLaneDraftTests.cs`).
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

{{DET_NEXT}}

---

## 6. Then: look, audio, saves

These sit on stable rules and scenes, so nothing here is redone later. The PC's own GPU is the test bed; min-spec checks (GTX 1060) wait for chapter 10's hardware pass.

{{DET_THEN}}

---

## 7. Later: Homes 2+, the hub, Steam

Chapter 10b's phases take over from here; the hours are its dev-days × 7.

{{DET_LATER}}

---

## 8. Definition of done for v1

v1 is **Home 1, *The Unsent*, playable from the title to the Rest Beat** at greybox-plus quality. All of these must hold:

1. **Flow.** Title → lights-out card → night 1 (no prep) → dawn → Waking Hour (day 2) → night 2 → dawn → Waking Hour (day 3) → night 3's Wardrobe climax → the Rest Beat → an end card (ruling 13). Each night is 3 dream hours with chimes. No dead end, no soft-lock, no console errors.
2. **Onboarding.** Night 1 follows §4.2 and ch12 §3 (Rules 1–5 on night 1, Rule 6 on day 2, Peek on night 2), with one prompt at a time. Night 1 can't be lost (B: random input, 0 losses). Ch12 §8.2's thresholds, headed by 4 of 5 new players naming the goal after night 1 (H, recorded by people, never self-marked). The session log (T12) shows the first push within 90 s of lights out.
3. **Readability.** Every hit is telegraphed in amber with a 0.15 s frozen lock; the ring, notches, ghost-lite and Tether always agree with what happens (B `PreviewTruth` 100% over 10,000 hits).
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
| 5 | First wind-up | In front of you, slow, amber, and the ring shows an outline arrow |
| 6 | The lock | The enemy freezes for an instant and the arrow turns solid; moving after that doesn't change where she goes |
| 7 | First hit | A thud from her side; she shuffles exactly one cell, along the arrow; a chevron on the floor; the Rule 1 card appears, the dream crawls (10%) while it is up, and it is in the journal (Tab) afterwards |
| 8 | Notches | On the second wind-up the Rule 2 side note appears, then the card after the hit. Standing so the stairs are behind you shows a red notch; circling moves it; the two-line tag names the result |
| 9 | Guard | Let a hit push her toward red: she stops one step short and grabs the rail. Night 1 never ends in a loss |
| 10 | Prompts | Hour 2: one prompt at a time, with your actual keys (or pad glyphs after touching the pad); dash, then step round; the white-flash prompt says the window is wider tonight |
| 11 | Parry | Block on the white flash: no push, a bright ring sound, a diamond fills by half, Rule 4 |
| 12 | Chime | At 3:00 the chime card appears ("She slept through the hour"); E carries on into hour 2, Tab opens the journal |
| 13 | Stir | Hour 3: bunched hits bring up the Stir eye with Rule 5; at 2 pips she turns over instead of waking |
| 14 | Pause (Esc) | The night clock stops; the Tonight page shows the five goals, the rules learned and the house map; Resume, Restart this hour, Settings (the existing screen), Quit to title all work |
| 15 | End | Dawn: "Wren slept." and "From tonight, she can wake." Then load `NightTest.asset` and lose on purpose: "How it happened" within 2 s (header, title, WHAT / WHY / NEXT TIME, the replay map) and Try again from the hour |
| 16 | Logs | `Player.log` (in `%USERPROFILE%\AppData\LocalLow\<Company>\<Product>\`) has no errors; the session CSV has one row per push and the first-time events |

---

## Decisions made

1. The sibling Unity project is conformed, not restarted (ch10 P000: port pieces), and the plan starts from what the PC build already has (ruling 16): {{N_UPGRADES}} items are upgrades that state only the gap.
2. Build order: Tonight (onboarding v1, {{N_TONIGHT}} items) → Next (deterministic core, Home 1, Waking Hour v0, {{N_NEXT}}) → Then (look, audio, saves, {{N_THEN}}) → Later ({{N_LATER}}). {{N_ALL}} items, about {{H_V1}} h to v1.
3. Tonight is ch12 §7's v1 list in ch12's priority order; every one of its 16 changes maps to an item (§4.1). Must-haves first: {{MUST}}.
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
8. **Tonight is now about {{H_TONIGHT}} h**, two unattended runs rather than one. Recommended: run 1 the must-haves, then let the user play before run 2, since ch12's H checks are about exactly those items.

## Challenge to canon

None. Notes for the integrator:

1. **`src/09` still has the old Stir meter** (`NightSim.cs`: `StirStep = 6, StirHeavy = 8, StirBump = 4`, decay 3 a second, pips drawn at 34/67/100), though ruling 15 says the core must match ch02. This plan writes ch02's meter once (T15) and swaps it in at N03; the cloud copy of `src/09` should take the same change so the two never differ.
2. **Ch12 B6's first wind-up** uses a 0.50 s base; ch05 gives the Unsent 0.45 s. With ch02's multipliers the right figure is 0.45 × 1.15 × 1.3 ≈ 0.67 s (§1.4), which T04 uses.
3. **Ch04 §5.1 still puts the first Steer on night 2**; ch12 B11 gives it on night 1 as a reward. This plan follows ch12 (canon 11).
