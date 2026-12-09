# 14 · Unity build plan

**Chapter owner:** build plan. **Status:** v1.0, 9 Dec 2026. **Binding canon:** `00_CANON.md` v1.2.
**Reader:** the Unity thread that works on the user's Windows PC (Unity **6000.6.12f1**, Personal) through a remote session, tonight and after.
On the PC this file arrives as `sleepwalker-unity/Docs/pack/14_unity_build_plan.md`.

Paths in this chapter are relative to `sleepwalker-unity/Assets/Sleepwalker/` unless they start with `sleepwalker-unity/` or `/mnt`.
Test kinds use chapter 10b's letters: **A** automated (Unity Test Runner in batch mode, or `dotnet test`), **B** seeded bot run, **C** capture for human review, **H** human playtest, **M** manual check.

## Decisions first

| # | Decision | Why |
|---|---|---|
| 1 | **Conform the sibling project; don't restart.** This is chapter 10's P000 answer: *port pieces*. | It opens in 6000.6.12f1, builds a Windows player and passes its 7 tests on the PC. Its folders, asmdefs, importer and "gameplay moves bodies" rule already match ch09 and ch11. |
| 2 | **Tonight fixes onboarding and clarity on the existing greybox** (12 items, about 14 h of estimate), before any rules port. | Canon 11 makes onboarding the top v1 priority. The user liked the fight-and-push loop but had "no real understanding of what to do". Everything Tonight is UI, data or presentation that survives the port: the ring, prompts, cards and ghost-lite read a `ForecastAdapter`, which N16 points at the new core. |
| 3 | **Next moves the night into the deterministic core from `pack/src/09`**, then builds Home 1 as 14 Gull Lane and Waking Hour v0 (24 items, 72 h). | Replays, checkpoints, Try again and bots all need integer rules on ticks (ch09). Each item is small and has a headless test. |
| 4 | **Then** adds the look (URP tiers, fog, Tether and ghost shaders, light), an audio wrapper and saves (13 items, 45.5 h). **Later** is Homes 2–8, the hub, FMOD and Steam (chapter 10's schedule). | Look and sound sit on stable rules and scenes, so they are not redone. |
| 5 | **Home 1 is rebuilt from text data** (`house.txt`, ch04 §5.1). A checked draft of the upper floor is in §5.1. The 16 × 11 greybox house stays only as a test fixture. | The greybox map breaks ch04's bed invariant (stairs 2 steps from the bed) and isn't Wren's house. |
| 6 | **Characters stay code-built in Blender** (canon 9). Stand-ins until P07: Mite plays the Unsent, Lodger plays the Wardrobe; Reacher and Bailiff sit out Home 1. | No paid Meshy. The generator already runs in the cloud (`characters/src/build.py`). |
| 7 | **Where chapters disagree, the owner wins** (§1.4): ch02 for Stir numbers, controls and camera; ch03 for injuries; ch04 for the Home 1 plan; canon for the Unity version and characters. | One rule, so the PC thread never has to choose. |
| 8 | **Work rules on the PC** (§2): one item at a time in ID order, A tests first, a local commit per green item, never ask the user to run git, never mark an H test passed. | The user will not run git commands, and the run is unattended. |
| 9 | **v1 = Home 1 playable end to end at greybox-plus quality** (§8), with all scored logic deterministic and tested. | It is the smallest thing that proves onboarding, the push, the day and the night together. |

---

## 1. Current state of the Unity project

Read from branch `claude/project-thread-404h4r`, commit `5e7ee62` (the branch head on 9 Dec, the same commit chapter 09 read), plus what the PC session reported the same day:
the project opens in 6000.6.12f1, 7 EditMode tests pass, and `Builds/Windows/Sleepwalker.exe` builds and runs. The PC cannot push to GitHub yet, so its working copy holds files the branch does not (§1.5).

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

### 1.2 What is greybox

Works, but is a placeholder: the house is grey boxes on a single storey, and it is not Wren's house; a night is 75 seconds; enemies are a box (Bill) and a tall box (Wardrobe) unless the dolls load; the Sleeper is a glowing capsule at human size; the Tether is a three-point line; the HUD is `OnGUI` text with the controls written across the top; tells flash red; the post profile uses ACES and URP's film grain; there is no sound, no day layer, no saves, no title screen and no pause.

### 1.3 What contradicts the pack

| # | Project today | Pack | Fixed by |
|---|---|---|---|
| 1 | Scored logic lives in MonoBehaviours with `Time.deltaTime`, `Vector3` and float timers | All scored logic in `Sleepwalker.Rules`, integers on 60 Hz ticks (09 §4.1, §21 #1) | N08–N10, N18 |
| 2 | Hitstop sets `Time.timeScale = 0.05`, which also slows the night clock | Hitstop counted in rules ticks; the bridge runs on unscaled time (09 §4.3) | N08 |
| 3 | `House.Snap` is 4-way on floats; `Rng.Next()` returns a float (the purity lint fails on both lines) | `Fix.Snap8` with axis bias; `SwRng` returns integers (canon 2) | N01, N04 |
| 4 | 75-second nights, no Stir, no chimes | 3 dream hours of ~3 min with chimes; Stir with 3 pips (canon 3–4) | N03, N15 |
| 5 | Hazards: stairs, stove, hearth, front door | Plus window, water and the drop (Wren's ladder gap) | N04 |
| 6 | `ProjectSettings/`, `Packages/` and `.meta` files are not on the branch; FBX files are not in LFS | Commit them; Force Text; LFS (09 §3) | T01 (local), L01 (push) |
| 7 | Night 1: Bill trios from 0:05, two Wardrobe attacks, drift every 20 s | Home 1 night 1: one Unsent at a time, the Wardrobe only heard, no drift (04 §5.1; 02 §7.2; 05 §3) | T04 |
| 8 | The push is recomputed from positions at contact, while the arrow shows the live direction of the soonest threat; nothing locks | The direction locks 0.15 s before impact and the locked forecast is exactly what happens (02 §6.3; canon 12) | T05 |
| 9 | Tells flash red | Amber #FFA23A, with a frozen lock hold (canon 12; 11 §6.1) | T05 |
| 10 | Q peeks, E spends lucidity, R restarts; keys read from devices directly | R peeks, Q spends lucidity, E interacts; Input System actions, rebindable (02 §17; 09 §12) | T02, P12 |
| 11 | `fieldOfView` 75 (Unity's value is vertical: about 106° horizontal at 16:9); eye 1.6 m | 90° horizontal; eye 1.25 m for Theo at nine (02 §8) | T03 |
| 12 | `OnGUI` HUD with a controls text line; no Stir, no ring | UI Toolkit; the Lull ring, Stir pips, lucidity diamonds (02 §10) | T06, T08, N03 |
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

| Topic | One chapter says | Another says | This plan follows |
|---|---|---|---|
| Stir | 09 §5.2 and `src/09`: one meter 0–100, pips drawn at 34/67/100, +6 a step, +8 heavy, +4 bump, −3 a second | 02 §7.4, §12: three pips of 100; +10, +15, +6, +30 knock; −4 a second after 3 s calm; set pips last all night | **Ch02**, which owns the numbers (canon 4). N03 changes the core. |
| Drift neighbours | `src/09` `DriftPlanner`: 4-way | 03 §14.1: the grid is 8-connected; 04 §5.1's distances (ladder 3, stairs 7) are 8-way. On the Gull Lane draft, 4-way gives 5 and 11 | **8-way, no corner cutting** (N04). Prototyped for this chapter: 27/27 tests pass. |
| Ladder fall | 04 §5.1 plan: "Top bunk · fall 1" (an injury) | 03 §8.3 and 02 §7.3: ladder slip, no injury, wakes her | **Ch03**, which owns injuries |
| Wren's bed | 02 §15: Wren sleeps on the top bunk | Canon 12 and 04 §5.1: the single bed; the top bunk is the hazard | **Canon** |
| Spawns near the bed | 04 §5.1: the shoebox under the bed and the wardrobe are spawn portals | 04 §8.1: no spawn within 5 steps of a bed | Near-bed portals are sound and glimpse only (LURK) on nights 1–2; the Unsent come in from the landing and the box room; the night-3 Wardrobe is a scripted boss and exempt |
| Unity version | 07 and 09: 6.3 LTS | Canon 10: 6000.6.12f1 | **Canon**; 6.3 LTS notes stay as the fallback |
| Characters | 09 §11, 11 §11: the Meshy pipeline | Canon 9: code-built in Blender | **Canon**; the importer and Animator contract are unchanged |
| Eye height in the dream | 02 §8: 1.25 m at nine | 04 §8.1: 1.40 dream metres | **Ch02**, which owns the camera |
| Teaching by text | 02 §15: nothing is taught by text except the peek prompt | Canon 11, the playtest and ch12's beat images: a lights-out card, numbered rule cards at the moment of need, chime cards | **Ch12**, which owns onboarding (T07). Rule cards are short, slow the dream rather than stop it, and are kept in the journal |
| When peek arrives | 02 §15: peek is taught in hour 2 of night 1 | Ch12's first-30-minutes flow: peek comes on night 2 | **Ch12** for teaching order; the R binding exists from T02, it just isn't prompted on night 1 |
| Upstairs layout | 04 §5.1: Wren's room and the box room off one landing, as in §5.1's draft | Ch12's journal map (pause, Tonight tab) draws the rooms in a different arrangement | **Ch04**, which owns levels. The journal map is drawn from `house.txt`, so it follows whatever ch04 says |

### 1.5 What the cloud can't see

- **The PC's working copy.** It holds the URP project files Unity created (`ProjectSettings/`, `Packages/`, `Library/`), the built `Night.unity`, generated prefabs and materials, and `.meta` files. None are on the branch. T01 records them and commits them locally.
- **Unity compile errors and PlayMode behaviour.** Only the PC sees them. Every A test in this plan runs on the PC through `tools/pc/run_tests.ps1` (§9.2).
- **The path between them.** The cloud pushes the pack to `sleepwalker-unity/Docs/pack/` for the PC to pull. PC commits can't reach GitHub until L01, so the cloud learns results from `Docs/MORNING.md` and what the PC session reports.

---

## 2. How to work through this list

- **Order.** Tonight, then Next, then Then. Inside a group, IDs are a valid build order: every dependency points to an earlier item.
- **Done means green.** Write the A test first when the item has one. The item is done when its tests and every earlier test pass and the project still opens and builds.
- **Commit locally after each green item.** Message: the ID, what changed and why, for example `T04: Night 1 teaching script: one Unsent at a time, no drift (ch04 §5.1)`. Never leave the tree broken at the end of a run.
- **The user does not run git.** Never ask them to. The morning note says what was done and what to play.
- **Never mark an H test passed.** Write "awaiting playtest" in `Docs/MORNING.md`.
- **Blocked?** (a download refused, a licence prompt, an install that wants admin rights): log it in `MORNING.md` and move on to the next item that doesn't depend on it.
- **Needs the user's yes, so never on an unattended run:** new accounts or licences (FMOD, Steamworks, Asset Store), anything that costs money, system installs that ask for admin.
- **Estimates** are focused hours for Claude on the PC with Unity open, including test runs, excluding human playtests. Tonight adds up to 14 h. If an 8-hour run runs short: **T01–T09 are the onboarding core (11 h); T10–T11 add clarity; T12 always runs last** (tests, build, morning note).

---

## 3. Build order at a glance

![Dependency graph of the 12 Tonight items and 24 Next items, laid out by dependency depth, with the longest chain by hours in red](img/14_build_order.jpg)
*Tonight (amber) runs on the existing greybox; Next (teal) builds the deterministic night and Home 1. The longest chain, T01 → N19, is 27.5 h of estimate.*

**Tonight: onboarding v1 and clarity**

| ID | Item | After | Hours |
|---|---|---|---|
| **T01** | Safety net and house rules for the run | none | 0.5 |
| **T02** | Controls per chapter 02 on an Input Actions asset | T01 | 1 |
| **T03** | Camera comfort defaults | T01 | 0.5 |
| **T04** | Night 1 teaching script | T01 | 1 |
| **T05** | Honest forecast: amber tell, 0.15 s lock, frozen lock pose | T01 | 1 |
| **T06** | UI Toolkit HUD and the pause journal (OnGUI removed) | T02 | 2 |
| **T07** | Lights-out card, rule cards and chime cards | T02, T04, T06 | 2 |
| **T08** | Lull ring: push arrow, hazard notches, outcome tag, off-screen chevrons | T05, T06 | 2 |
| **T09** | "How it happened" and dawn cards with Try again | T06 | 1 |
| **T10** | Ghost-lite always on, floor chevrons, Tether colours | T05 | 1.5 |
| **T11** | The Sleeper reads as the one to protect | T01 | 1 |
| **T12** | Playtest probe, Windows build and morning note | T07, T09 | 0.5 |
| | **12 items** | | **14** |

**Next: the deterministic night, Home 1 and Waking Hour v0**

| ID | Item | After | Hours |
|---|---|---|---|
| **N01** | Drop in the rules core from pack/src/09 | T01 | 1.5 |
| **N02** | dotnet tests and the purity lint on the PC | N01 | 1 |
| **N03** | Stir: chapter 02's three-pip model | N01 | 2 |
| **N04** | 8-way drift, hazard ties, the drop hazard, snap tables | N01 | 2.5 |
| **N05** | Content as text: house, home, nights and tune loaders | N01 | 2.5 |
| **N06** | Home 1 rules data: 14 Gull Lane | N04, N05 | 2 |
| **N07** | One input frame per tick | T02, N01 | 1.5 |
| **N08** | NightRunner bridge on unscaled time | N05, N07 | 3 |
| **N09** | DreamerSim: Theo inside the rules | N08 | 5 |
| **N10** | Enemy brains and attack data | N09 | 5 |
| **N11** | The Unsent | N10 | 2 |
| **N12** | The Wardrobe | N10, N06 | 3 |
| **N13** | Crossings-Out | N10 | 4 |
| **N14** | Rules Director for Home 1 | N11, N12, N13 | 3 |
| **N15** | Dream hours, chimes and Try again | N03, N08 | 3 |
| **N16** | Ring, ghost-lite and Tether read the rules | N10, T08, T10 | 2.5 |
| **N17** | Steer, the first lucidity power | N09 | 1.5 |
| **N18** | Views follow the rules; the MonoBehaviour rules retire | N11, N12, N16 | 4 |
| **N19** | Bots and gates for Home 1 | N14, N15 | 3 |
| **N20** | Home 1 real house scene, built from data | N06 | 3 |
| **N21** | Home 1 dream scene at ×2 | N20 | 5 |
| **N22** | Waking Hour v0 and the three-night run | N15, N20 | 4 |
| **N23** | Listen and the first prep | N22 | 4 |
| **N24** | Night 3 climax: the Bottomless Wardrobe (phase 1) and Rest Beat v0 | N12, N21 | 4 |
| | **24 items** | | **72** |

**Then: look, audio, saves**

| ID | Item | After | Hours |
|---|---|---|---|
| **P01** | URP quality tiers and Volume profiles | N21 | 2 |
| **P02** | SW Final full-screen pass | P01 | 2 |
| **P03** | Volumetric fog Renderer Feature | P01 | 6 |
| **P04** | Tether tube mesh and shader | N16 | 3 |
| **P05** | Ghost-lite shader and the Peek overlay | N16, N21 | 5 |
| **P06** | Lighting: baked lightmaps and Adaptive Probe Volumes | N21, P01 | 4 |
| **P07** | Character pass in the Blender generator | N18 | 6 |
| **P08** | First-person hands v0 | P07 | 4 |
| **P09** | Audio wrapper and placeholder sounds | N18 | 3 |
| **P10** | Captions for body sounds and speech | P09 | 1.5 |
| **P11** | Saves and mid-night resume | N15, N22 | 4 |
| **P12** | Settings, rebinding and the reduced-motion preset | T06, P11 | 3 |
| **P13** | Performance pass on the PC | P03, P06 | 2 |
| | **13 items** | | **45.5** |

**Later: Homes 2+, the hub, Steam**

| ID | Item | After | Hours |
|---|---|---|---|
| **L01** | Get PC commits to GitHub, then CI | N02 | 3 |
| **L02** | Split sleepwalker-unity into its own repository | L01 | 2 |
| **L03** | Home 1 complete: Wardrobe phases 2-3, Echoes, Read, Dream Door, keepsake | N24, P07 | 40 |
| **L04** | Home 2 Last Orders | L03 | 250 |
| **L05** | Homes 3-8 in canon order | L04 | 1500 |
| **L06** | Ward 3 hub, Night Town and the prologue | L03 | 60 |
| **L07** | FMOD and Steam Audio behind IAudio | P09 | 20 |
| **L08** | Steamworks.NET, depots and the store page | L01 | 24 |
| **L09** | Localisation and the rest of accessibility | P12 | 30 |
| | **9 items** | | **1929** |

Totals: **58 items**. Tonight 14 h, Next 72 h, Then 45.5 h: about **131.5 h to v1** (§8). Later follows chapter 10 (about 35 dev-days per home).

---

## 4. Tonight: onboarding v1 and clarity

The playtest said the loop is good but the game doesn't say what to do. Each item below makes one of three things visible: **the goal** (keep her asleep until dawn),
**the threat** (where this hit will shove her, before it lands) or **the consequence** (what just happened to her, and why).
None of it waits for the rules port.

**What night 1 looks like after Tonight** (the H checks in §9.3 follow this):

| Time | What happens | Item |
|---|---|---|
| 0:00 | Lights out. Lights-out card: THIS HOME "Help Wren rest · Night 1 of 3", TONIGHT "Keep her asleep until dawn"; any key closes it | T07 |
| 0:03 | HUD top left: "WREN · NIGHT 1 · HOUR 1 OF 3", "Keep Wren asleep till the clock strikes" and the hour bar. The giant, glowing Sleeper lies on her bed; the Tether runs from your hand to her; red hatching marks the stairs and the ladder gap | T06, T10, T11 |
| 0:00–0:40 | Quiet: no enemies. The wardrobe creaks in its corner | T04 |
| 0:40 | One Unsent winds up, slowly (×1.3): amber glow, the ring's outline arrow, then the freeze at the lock | T04, T05, T08 |
| ~0:50 | First hit: a short slow-down, a thud from her side, she shuffles one cell in 0.3 s. **Rule 1** card: "When you're hit, she moves." | T07, T11 |
| Second wind-up | **Rule 2** card: "Red is where she gets hurt. Step round until the red is in front of you." The ring's two-line tag names the result ("1 STEP · ONTO THE RUG (IT CATCHES HER)") | T07, T08 |
| 3:00 | The clock strikes. **Chime card**: "She slept through the hour", what you learned, what hour 2 brings; E carries on | T07 |
| Hour 2 | **Rule 3** (dodge to aim) and **Rule 4** (parry, on the first white flash); a **Steer [Q]** card once a pip is full. Peek waits for night 2 | T04, T07 |
| End | Dawn card, or "How it happened": headline, WHAT / WHY / NEXT TIME, the replay map and Try again from the hour | T09 |

#### T01 · Safety net and house rules for the run
*0.5 h · after nothing · pack: 09 §3, §3.2, §21 #6 #10; 10 §3 (execution rules); canon 10*

- **Files:** sleepwalker-unity/CLAUDE.md (new), sleepwalker-unity/.gitattributes (new), ProjectSettings/EditorSettings.asset, sleepwalker-unity/tools/pc/run_tests.ps1 (new), sleepwalker-unity/Docs/MORNING.md (new)
- **Work:** Diff the PC working copy against branch head 5e7ee62 and record what exists only on the PC (ProjectSettings, Packages, scene, .meta files). Force Text + Visible Meta Files. A folder CLAUDE.md with ch09's six rules, saying the repo-root CLAUDE.md (the golf game) does not apply here. A PowerShell script that runs EditMode and PlayMode tests in batch mode. Commit locally.
- **Accept:** A: `tools/pc/run_tests.ps1` reports EditMode 7/7 and writes `Logs/tests/*.xml`. M: `git status` clean after the commit; `ProjectVersion.txt` = 6000.6.12f1.

#### T02 · Controls per chapter 02 on an Input Actions asset
*1 h · after T01 · pack: 02 §3, §17; 09 §12; 03 §2.2 (Day map later)*

- **Files:** Input/SleepwalkerControls.inputactions (new, generated C# class), Runtime/InputRouter.cs (new), Runtime/DreamPlayer.cs, Runtime/NightDirector.cs, Runtime/Sleepwalker.asmdef
- **Work:** Dream map: Move WASD/LS, Look mouse/RS, Swing LMB/RT, Block RMB/LT, Dash Space/A, Sprint Shift/L3, **Peek R**/LB, **Lucidity Q**/RB, **Interact E**/B, Journal Tab/View, Pause Esc/Menu. Every read goes through `InputRouter`. Restart leaves R (R is Peek) and moves to the end card (T09).
- **Accept:** A EditMode `ControlsTests.DreamMapHasEveryVerbBound` (each action has a keyboard/mouse and a gamepad binding; Peek = R, Lucid = Q). A `NoDirectDeviceReads`: `Keyboard.current`/`Mouse.current` appear only in InputRouter.cs. M: one night on a gamepad.

#### T03 · Camera comfort defaults
*0.5 h · after T01 · pack: 02 §8; 04 §8.1*

- **Files:** Runtime/DreamPlayer.cs (or Runtime/PlayerCamera.cs new), Editor/NightSceneBuilder.cs
- **Work:** Unity's `fieldOfView` is vertical: today's 75 is about 106° horizontal at 16:9. Set it from 90° horizontal with `Camera.HorizontalToVerticalFieldOfView(90, aspect)` whenever the aspect changes. Eye height 1.25 m (Theo at nine), so the ×2 house looms. Camera shake becomes ch02's trauma model at 60%, roll 0.
- **Accept:** A PlayMode `CameraDefaults`: horizontal FOV 90 ± 0.5° at 16:9 and 21:9; eye 1.25 ± 0.01 m above the floor; roll 0 after 100 frames of hits.

#### T04 · Night 1 teaching script
*1 h · after T01 · pack: 12 (12_first_30_minutes_flow.png); 04 §1.4, §5.1 (night 1 Teach); 02 §6.4 (FIRST_SEEN_MULT), §7.2 (drift off H1 n1-2), §15; 05 §3 Home 1, §6.2 (1 token in H1)*

- **Files:** Runtime/NightDirector.cs, Runtime/NightScript.cs (new ScriptableObject), Content/Homes/H01_Unsent/Night1.asset (new), Runtime/Nightmare.cs
- **Work:** Replace the hard-coded schedule (a trio of Bills every 14 s from 0:05, two Wardrobes, drift every 20 s) with a data script of 3 dream hours of 3 min each (the rules chimes come in N15; until then the hour end only shows T07's chime card). Each hour opens with 40 s Quiet (the Wardrobe only creaks in its corner). Hour 1: one Unsent (Mite model) at a time, the first 3 wind-ups ×1.3. Hour 2: two Unsent, still one attacking. Hour 3: three. No drift, no Wardrobe attack. Start prep puts a rug on the bed-to-stairs path: the greybox loft bed is 2 steps (8-way) from the stairs, which breaks ch04's bed invariant.
- **Accept:** A EditMode `Night1ScriptTests`: 0 Wardrobe attacks, drift off, at most 1 attacking Unsent, first wind-up = 0.45 × 1.3 s, 3 hours of 180 s. A PlayMode `Night1Smoke`: 120 s of idle input gives at least 1 push, no exceptions, and the Wardrobe never enters Windup.

#### T05 · Honest forecast: amber tell, 0.15 s lock, frozen lock pose
*1 h · after T01 · pack: 02 §6.3-6.4; 05 §1.1 (AWAY, RADIAL); 11 §6.1 (lock hold); canon 12 (lock 0.15 s, amber)*

- **Files:** Runtime/Nightmare.cs, Runtime/NightDirector.cs (BlowLanded takes a locked Tile), Runtime/SleeperView.cs
- **Work:** Today the arrow shows the soonest threat's live direction, but the push on impact is recomputed from positions at contact, so the two can disagree. Each Nightmare stores `LockedDir` 0.15 s (9 ticks) before impact (Unsent: its dive line; Wardrobe: from the slam centre through Theo) and the blow uses it. After the lock the enemy holds still (shiver only). Tell glow is amber #FFA23A, solid at the lock, not a red flash.
- **Accept:** A PlayMode `ForecastHonesty`: 50 seeded hits with Theo moving after the lock; the direction shown at the lock equals the push direction 50/50; tell colour at the lock is amber.

#### T06 · UI Toolkit HUD and the pause journal (OnGUI removed)
*2 h · after T02 · pack: 12 (12_goal_hierarchy.png, 12_journal_pause.png, beat mockups); 02 §10; 06 HUD type; 09 §21 #8*

- **Files:** UI/HUD.uxml, UI/HUD.uss, UI/Pause.uxml (new), Runtime/UI/HudController.cs, Runtime/UI/PauseMenu.cs (new), Runtime/NightDirector.cs (OnGUI removed)
- **Work:** Top left, as ch12 draws it: "WREN · NIGHT 1 · HOUR 1 OF 3", the hour's objective "Keep Wren asleep till the clock strikes" and an hour bar with time left. Bottom left: Nerve (below 50% only) and an empty Stir slot (filled in N03). Bottom centre: 3 lucidity diamonds. No controls text wall. Esc or Tab pauses into the journal's Tonight page ("PAUSED · THE DREAM WAITS"): the goal ladder (story, this home, tonight, this hour, right now), rules learned so far, and a top-down map of the real upstairs with Wren, you, red hazards and gold catches; buttons Resume, Restart this hour, Settings (stub), Quit to title. Pausing sets a `Game.Paused` flag the greybox scripts check. Text at least 18 px at 1080p.
- **Accept:** A EditMode `NoOnGuiLeft` (no `OnGUI(` under Runtime/). A PlayMode `HudBinds`: labels update within 1 frame; pause leaves the night clock unchanged over 60 frames; the journal lists exactly the rules seen so far.

#### T07 · Lights-out card, rule cards and chime cards
*2 h · after T02, T04, T06 · pack: canon 11; 12 (12_beat1-4, 12_goal_hierarchy.png, 12_first_30_minutes_flow.png); 02 §15; 03 §21; 10 §4.3 RT-5*

- **Files:** Runtime/UI/TutorialDirector.cs (new), UI/LightsOutCard.uxml, UI/RuleCard.uxml, UI/ChimeCard.uxml, Content/Homes/H01_Unsent/Night1Rules.asset, Runtime/Services/Progress.cs (new; rules seen, PlayerPrefs until P12)
- **Work:** Lights-out card (THIS HOME "Help Wren rest · Night 1 of 3", TONIGHT "Keep her asleep until dawn"; any key). Numbered **rule cards** that slow the dream while read and go into the journal: Rule 1 on the first hit ("When you're hit, she moves. One step, the way the blow was going." with the Unsent → you → Wren diagram); Rule 2 on the second wind-up ("Red is where she gets hurt. Step round until the red is in front of you."; gold catches her); Rule 3 in hour 2 (dodge to aim); Rule 4 on the first white flash (parry); a Steer [Q] card on the first full diamond. Fail-safes from ch12: Unsent keep coming until one hits you; a rug always sits on her path; the Steer card waits for a pip. **Chime card** at each hour end: "She slept through the hour", this home, tonight (hours left), you learned (ticks), next hour, Wren's state; E carry on, Tab journal. Keys come from the actions asset. The greybox slows the dream with `Time.timeScale` 0.25 while a card is up; N08 replaces that with the runner's speed.
- **Accept:** A EditMode `TutorialDirectorTests`: events Hit, Telegraph, DodgeHour2, ParryWindow, LucidityFull give Rules 1-4 and Steer in order, each once per save, never two cards at once; a chime card at every hour end. A PlayMode: the objective line is visible within 1 s of the lights-out card closing. H (awaiting playtest): a first-time player says the goal within 30 s and Rule 1 within 3 min.

#### T08 · Lull ring: push arrow, hazard notches, outcome tag, off-screen chevrons
*2 h · after T05, T06 · pack: 02 §2 (decisions 2-3), §6.3, §6.4 (off-screen rule), §10; 12 (12_goal_hierarchy.png, 12_beat3); 05 §7*

- **Files:** UI/Ring.uxml, UI/Ring.uss, Runtime/UI/LullRing.cs (new), Runtime/Forecast/ForecastAdapter.cs (new; dry runs on a cloned House, moved onto NightSim in N16)
- **Work:** A ring at the crosshair (70 px at 1080p): outline arrow during the wind-up, solid after the lock, turned into view space; 8 notches from 8 dry-run 3-step pushes (red: ends in a hazard; gold: caught by a rug or bed; grey: wall at step 1); words under it, never colour alone, such as "1 STEP · ONTO THE RUG (IT CATCHES HER)" with a second line "LADDER: UP AND RIGHT" (12_beat3); an amber timer arc; edge chevrons for wind-ups outside the view. The floating 3D arrow cylinder goes.
- **Accept:** A EditMode `NotchTests` on the greybox map: Sleeper at (1,2), the east notch is red ("STAIRS AT 2"), west is grey (wall at step 1); a rug at (1,3) turns south gold; dry runs never change `House.Body` or `Outcome`. A PlayMode: the ring shows in every telegraph; a chevron shows when the attacker is outside the frustum.

#### T09 · "How it happened" and dawn cards with Try again
*1 h · after T06 · pack: 12 (12_how_it_happened.png); 02 §9 (failure card and counter lines); 04 decisions (Try again, Let morning come); 11 §5.1 (ending within 1.5 s)*

- **Files:** UI/EndCard.uxml, UI/EndCard.uss, Runtime/UI/EndCard.cs, Runtime/UI/PushHistory.cs (new), Runtime/NightDirector.cs (EndNight)
- **Work:** Within 2 s of the end, laid out as ch12 draws it: a headline ("She slipped at the bunk ladder."), WHAT ("An Unsent hit you from the window side. She went 1 step, onto the ladder foot."), WHY ("The red was behind you, so the hit pushed her toward it."), NEXT TIME (one counter), a stats line (time asleep, hits, parries), and a top-down map of the real room with her path and each numbered hit; buttons Try again (restarts the hour on the same seed; for now the night), Watch again, Let morning come (stub). Dawn card: "Wren slept through", steps moved, parries. Replaces the verdict text and "press R".
- **Accept:** A EditMode `EndCardText`: a cause and a counter for every Outcome × Hazard (stairs, stove, hearth, front door, Panic, Dawn). A PlayMode: a forced hazard shows the card within 2.0 s; Try again reloads with the same seed.

#### T10 · Ghost-lite always on, floor chevrons, Tether colours
*1.5 h · after T05 · pack: 02 §2 (ghost-lite), §7.1 (Brink); 07 §3.2 (colours), §3.3 (Tether states); 06 §8*

- **Files:** Editor/NightSceneBuilder.cs (BuildGhostHouse), Runtime/GhostLite.cs (new), Runtime/SleeperView.cs, Materials/Ghost*.mat
- **Work:** Hazard cells always show on the dream floor (red #FF4F45 hatch at low alpha, pulsing at 2 Hz when she is 1 step away); rugs gold #FFC46B; beds; the forecast path as floor chevrons (chalk, red on the last cell if it ends in a hazard). Peek (R) still adds the walls. Tether: held #5FD3D0, brink #FF7A2E, locked into a hazard #FF4F45. Greybox materials now; shaders in P04 and P05.
- **Accept:** A EditMode `TetherColourFor` (a pure function over states). A PlayMode: hazard decals active with Peek off; chevron count equals the forecast path length.

#### T11 · The Sleeper reads as the one to protect
*1 h · after T01 · pack: 03 §4 (drawn ×2, about 3.0 m for Wren); 11 §5.1 (0.30 s a step, snap past 2 cells); 02 §8 (push lurch), §10 (body sounds)*

- **Files:** Runtime/SleeperView.cs, Editor/NightSceneBuilder.cs (BuildSleeper), Runtime/Audio/BodySounds.cs (new; AudioSource placeholder)
- **Work:** Draw her at ×2 (about 3 m), candle white #FFE9C4, lying when on a bed. Replace the exponential glide with 0.30 s per cell along the path (0.15 s when steps queue; a 0.1 s fade-snap past 2 cells behind). Each push step: a low thud panned to her, a -2° FOV lurch for 0.12 s and a caption such as "[thud · ahead]". Brink: glow pulses at 0.5 Hz.
- **Accept:** A PlayMode `SleeperStepTiming`: a 3-step push reaches the last cell in 0.90 s ± 1 frame through each cell centre; the view is never more than 2 cells behind.

#### T12 · Playtest probe, Windows build and morning note
*0.5 h · after T07, T09 · pack: 10b P010 (telemetry, probes); 10 §4.3 RT-1, RT-5*

- **Files:** Runtime/Services/PlaytestLog.cs (new; CSV in persistentDataPath), Editor/NightSceneBuilder.cs (BuildFromCli), sleepwalker-unity/Docs/MORNING.md
- **Work:** Log per session: build, seed, time to first telegraph, first hit, first parry, first Steer, each push (cause, steps, end), outcome. Run every test, build `Builds/Windows/Sleepwalker.exe`, commit, and write MORNING.md (what changed, how to play, what to watch for). Runs last even when items are cut.
- **Accept:** A PlayMode: a scripted 60 s night writes a CSV with the header and at least 1 push row. M: the build opens on the lights-out card; Player.log has no errors.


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
- **Accept:** A Unity EditMode 25/25 (18 core + 7 House). The same merged set was run for this chapter under dotnet 8: 25/25 pass.

#### N02 · dotnet tests and the purity lint on the PC
*1 h · after N01 · pack: 09 §3.1, §4.1, §18, §19.4*

- **Files:** sleepwalker-unity/dotnet/** (from src/09), sleepwalker-unity/tools/ci/lint_rules.sh, sleepwalker-unity/tools/pc/lint_rules.ps1 (new), tools/pc/run_tests.ps1
- **Work:** Install the .NET 8 SDK on the PC if it is missing. Lint scope: Rules/Core, Rules/Content, Rules/Night, Saves. House.cs fails the lint on two float lines, which is correct until it is retired.
- **Accept:** A `dotnet test dotnet/Tests`: 25 pass. A lint passes on the core and fails on a planted `float` (self-test).

#### N03 · Stir: chapter 02's three-pip model
*2 h · after N01 · pack: canon 4; 02 §7.4, §12 (STIR_*), §14.6; 03 §8.1; 09 §5.2 (differs)*

- **Files:** Rules/Night/NightSim.cs (RulesTune, StirPoints, StirPip, UpdateStir), Tests/EditMode/StirTests.cs, UI/HUD.uxml (Stir eye and pips)
- **Work:** src/09 ships one 0-100 meter (pips drawn at 34/67/100; +6 a step, +8 heavy, +4 bump, -3 a second). Chapter 02 owns the numbers: a current pip 0-99 (+10 a step, +15 heavy, +6 bump, +30 knock) that drains 4 a second after 3 s calm; at 100 it sets a pip and restarts; set pips last all night; the current pip empties at each chime; the third pip wakes her. House noise calls `StirPip(cause)`.
- **Accept:** A `ThreeSlamsFourSecondsApartSetExactlyOnePip`, `EightLungesNineSecondsApartSetNone`, `ChimeEmptiesCurrentKeepsPips`, `ThirdPipWakes`.

#### N04 · 8-way drift, hazard ties, the drop hazard, snap tables
*2.5 h · after N01 · pack: canon 2; 02 §7.2 (ties), §14.5, §14.8; 03 §14.1 (8-connected grid), §8.3; 04 §5.1*

- **Files:** Rules/Night/NightSim.cs (DriftPlanner), Rules/Content/HouseMap.cs (HazardKind.Drop = 6 appended, legend 'L', tie-rank table), Tests/EditMode/PushTableTests.cs
- **Work:** Drift's breadth-first search uses 4 neighbours today, but ch03's grid is 8-connected and ch04's Home 1 distances (ladder 3, stairs 7) are 8-way. Use the 8 directions with no corner cutting, in a fixed order. Break ties with an explicit rank (stairs = drop, then water, fire, window, door), not enum order. Add 'L', the bunk ladder gap: ending, wakes, no injury (03 §8.3). The walk-back loop in `FirstStep` must switch to 8 neighbours too (and respect the corner rule), or it never ends: found while prototyping this item (`pack/src/14/N04_drift8_prototype.diff`).
- **Accept:** A `Snap8MatchesThe360Table` (boundaries at 27.5°), `RegisterCommutesWithSnap` (θ 0/90/180/270), `DriftNeverCutsCorners`, `DropBeatsWaterOnATie`, `GullLaneDraftTests` (in src/14). The 25 existing tests stay green (the prototype: 27/27) (rules v2 has not shipped, so there is no golden replay to keep).

#### N05 · Content as text: house, home, nights and tune loaders
*2.5 h · after N01 · pack: 09 §7.1-7.3; 02 §12; 04 §8.4*

- **Files:** Rules/Content/HomeLoader.cs (new), Content/Shared/Rules/tune.json, Runtime/Content/TuneAsset.cs (Inspector in seconds, saves ticks), Rules/Sleepwalker.Rules.asmdef (+ Newtonsoft.Json.dll precompiled; still noEngineReferences)
- **Work:** One loader both Unity and dotnet use. TuneAsset shows seconds and writes ticks, rounding up in the player's favour.
- **Accept:** A `LoadsHomeFolder`, `TuneSecondsBecomeTicksRoundedUp`, `ValidatorRunsOnEveryHome`.

#### N06 · Home 1 rules data: 14 Gull Lane
*2 h · after N04, N05 · pack: 04 §5.1 (plan and checks), §8.1 (bed invariant); 03 §6.5 (Jo), §9 (day 1); 02 §7.3*

- **Files:** Content/Homes/H01_Unsent/Rules/house.txt, home.json, nights.json (n1, n2 drift off; n3 drift 45 s; 3 hours of 10,800 ticks), zones.json (all θ = 0: one storey, I8)
- **Work:** Author the upper floor (draft in §5.1, checked against the core), the bedside rug and Jo's landing rug as fixed prep, Wren's bed spot, and Jo's checks (22:00 closes Wren's door; 02:00 walks her back if she is out of bed). The ground floor (front door, cooker) is only reachable down the stairs, which already end the night, so the rules map is the upper floor.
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
- **Work:** Move 4.0 m/s, sprint 6.0, dash 2.7 m in 0.18 s with 13 i-frame ticks and a 0.60 s cooldown, light swing, block (half damage, the push still happens), parry 12 ticks before impact plus 2 late, whiff lock 0.35 s, Nerve 100, lucidity in points (parry 50, dodge 25, swarm kill 5). Integers only.
- **Accept:** A `DashIframesAre13Ticks`, `ParryAt12TicksBeforeImpactNot13`, `ParryLateGraceTwoTicks`, `WhiffLockStopsMashing`, `BlockStillPushes`; lint clean.

#### N10 · Enemy brains and attack data
*5 h · after N09 · pack: 02 §6.1-6.4, §14.4; 05 §6.1; 09 §9; 11 §6.2 (AttackData in ticks)*

- **Files:** Rules/Enemies/EnemyBrain.cs, Rules/Enemies/AttackData.cs, Content/Shared/Rules/enemies/*.json, Tests/EditMode/FairnessTests.cs
- **Work:** States DORMANT, LURK, STALK, APPROACH, TELEGRAPH, LOCKED, STRIKE, RECOVER, STAGGER. Lock at 9 ticks; attack tokens; telegraph floor 21 ticks; first-seen ×1.3 for 3 wind-ups; drift waits while any attack is locked; push direction by class.
- **Accept:** A `EveryWindupAtLeast21Ticks`, `NoMoreTelegraphsThanTokens`, `LockedForecastEqualsRealisedPath` (1,000 seeded hits), `DriftWaitsForTheLock`.

#### N11 · The Unsent
*2 h · after N10 · pack: 05 §3 Home 1 #1; 11 §6.4, §11.6 (Mite stands in)*

- **Files:** Content/Shared/Rules/enemies/unsent.json, Rules/Enemies/Brains/Diver.cs, Runtime/Views/EnemyView.cs
- **Work:** HP 1, 3.6 m/s, Dive: Strike, wind-up 0.45 s (27 ticks), 5 Nerve, 1 AWAY; groups of 3-5 share one token and dive 0.25 s apart; circle at 2-4 m; kill pays 5.
- **Accept:** A `DiveLocksItsLine`, `GroupSharesOneToken`, `OneSwingKills`.

#### N12 · The Wardrobe
*3 h · after N10, N06 · pack: 05 §3 Home 1 #3; 11 §6.1-6.2 (slam row); 04 §5.1*

- **Files:** Content/Shared/Rules/enemies/wardrobe.json, Rules/Enemies/Brains/Slammer.cs, Runtime/Views/EnemyView.cs (Lodger model)
- **Work:** HP 6, 1.3 m/s. Slam: wind-up 0.90 s (54 ticks), ring 1.8 m, 16 Nerve, 3 RADIAL. Door shove under 1.2 m: 0.50 s, 5 Nerve, 1 AWAY. Tokens 2. Nights 1-2: DORMANT and LURK only (heard, glimpsed).
- **Accept:** A `SlamIsRadialFromCentreThroughTheo`, `NeverAttacksOnNights1And2`, `BedsideRugCatchesTheSlam` (Gull Lane: a slam from the bed side stops on the rug, short of the ladder).

#### N13 · Crossings-Out
*4 h · after N10 · pack: 05 §3 Home 1 #2; 02 §6.1 (Sweep, WORLD)*

- **Files:** Content/Shared/Rules/enemies/crossings_out.json, Rules/Enemies/Brains/Nib.cs, Rules/Dreamer/DreamGrid.cs (stroke walls, Theo only), Runtime/Views/StrokeView.cs (line decal, no rig)
- **Work:** Nib HP 2, 2.0 m/s; strokes up to 4 m, at most 3, 10 s each, grey guide line first; wind-up 0.60 s, 8 Nerve on the line, 1 WORLD in the stroke's direction; a swing rubs out 1 m; killing the nib fades its lines in 2 s; strokes never block the Sleeper.
- **Accept:** A `StrokeBlocksTheoNotSleeper`, `SwingErasesOneMetre`, `PushFollowsTheDrawDirection`.

#### N14 · Rules Director for Home 1
*3 h · after N11, N12, N13 · pack: 05 §6.2; 09 §9; 04 §4.4, §8.1 (SPAWN_BED_MIN 5)*

- **Files:** Rules/Director/RulesDirector.cs, Content/Homes/H01_Unsent/Rules/nights.json (waves)
- **Work:** Hour phases BUILD, PRESSURE, PEAK, RELAX; tokens 1 on nights 1-2 and 2 on the climax; push budget 3 enemy steps per 4 s; hazard mercy (tokens -1 for 5 s when she is 1 step from a hazard); Stir guard; spawns at least 5 steps from the bed and 3 cells from Theo; seeded.
- **Accept:** B 100 seeded bot hours: `PushBudgetHolds`, `NoSpawnNearBedOrTheo`, `AtMostOneHazardwardPushLocked`.

#### N15 · Dream hours, chimes and Try again
*3 h · after N03, N08 · pack: canon 3; 04 §1.4; 02 §9, §14.7; 09 §5.3, §13.1*

- **Files:** Rules/Night/NightSim.cs (QUIET, WAVE, AFTERMATH, CHIME), Runtime/Bridge/Checkpoint.cs (new), Runtime/UI/EndCard.cs
- **Work:** 3 dream hours of 10,800 ticks for Home 1. At each chime Nerve refills, the current Stir pip empties and the checkpoint stores the inputs so far. Try again re-simulates to the hour's chime and skips the Quiet beat. Let morning come is not offered on climax nights.
- **Accept:** A `CheckpointResumeMatchesHash`, `TwoChimesThenDawn`, `TryAgainRestoresStirAndLucidity`. PlayMode: Try again lands at the hour's wave in under 1 s.

#### N16 · Ring, ghost-lite and Tether read the rules
*2.5 h · after N10, T08, T10 · pack: 02 §6.3, §10, §14.5; 10 §4.3 RT-8*

- **Files:** Runtime/Forecast/ForecastAdapter.cs (now NightSim.Forecast), Runtime/UI/LullRing.cs, Runtime/GhostLite.cs, Runtime/SleeperView.cs
- **Work:** Swap the Tonight adapter from House.cs dry runs to `NightSim.Forecast` and the notches to ch02 §14.5's 8 dry runs.
- **Accept:** B `PreviewTruth`: over 10,000 seeded hits the preview's landing cell equals the resolved cell, 100%. A Gull Lane notches match a hand-made table.

#### N17 · Steer, the first lucidity power
*1.5 h · after N09 · pack: 02 §5, §12 (LUC_*), §16; 04 §5.1 (first Steer on night 2)*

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
- **Work:** Idle, fighter, fighter+prep and sloppy bots, 20 seeds × 3 nights, under dotnet and in Unity.
- **Accept:** B idle at most 10% clean; fighter 10-50%; fighter+prep at least 80%; prep lift at least 25 points; sloppy+prep 40-75%; Stir wakes at most 25% of losses.

#### N20 · Home 1 real house scene, built from data
*3 h · after N06 · pack: 04 §8.1-8.4 (metrics, kit, colour code), §5.1; 03 §14.6; 09 §4.2*

- **Files:** Editor/HouseSceneBuilder.cs (from NightSceneBuilder), Scenes/H01_Real.unity, Prefabs/Kit/*
- **Work:** True scale on 0.8 m cells: 0.12 m walls, 0.8 × 2.0 m doors, the bunk with its ladder gap, the single bed, the wardrobe, a 13-riser stair turning at the foot, bath, box room, night-light; greybox colour code (grey structure, red hazard, green prep slot, cyan Sleeper, magenta spawn, yellow night-light).
- **Accept:** A EditMode `RealSceneMatchesHouseTxt` (every cell's collider or marker agrees with house.txt). M: a screenshot from the landing.

#### N21 · Home 1 dream scene at ×2
*5 h · after N20 · pack: 04 §5.1 (letters, pop-up rooms, loop door), §4.2, §8.3 (dream kit); 03 §14.2-14.4; 06b (vertical slice)*

- **Files:** Editor/DreamSceneBuilder.cs, Scenes/H01_Dream.unity, Prefabs/Dream/*
- **Work:** The same plan ×2 (1.6 m cells, as `Grid.Size` already is): letter-page walls (code-made text textures), the stairs as stacked envelopes dropping into dark water, the ladder gap as an edge into black, spawn portals (letterbox, shoebox, wardrobe), one looping-door set piece as a Fold zone (no Sleeper cells).
- **Accept:** A `DreamPointsAreTwiceRealPoints` (every cell maps; θ = 0), `EveryHazardHasALandmark`. M: screenshots.

#### N22 · Waking Hour v0 and the three-night run
*4 h · after N15, N20 · pack: 03 §2.1-2.3, §8.2-8.3, §9 (Home 1 day 1); 04 §1.2; 09 §4.2*

- **Files:** Scenes/WakingHour.unity, Runtime/Day/DraughtController.cs, Runtime/Day/DayClock.cs, Rules/Run/RunState.cs (injuries, Rest, sleep debt), UI/DawnReport.uxml
- **Work:** By day (Day map): walk or glide at 3.2/4.5 m/s, eye 1.25 m, 75° FOV. Home 1's clock runs 20:30-21:30 and moves only when Theo acts. Lights out (a 10 s fly-through) starts the night with tonight's prep. Dawn report (Rest 0-3, injuries, debt, one clue line), then the next day. Three nights.
- **Accept:** A `RestTableMatchesCh03`, `InjuriesCarryAcrossNights`, `ThreeNightsThenHomeDone`. PlayMode: day, night, dawn, day with no exceptions.

#### N23 · Listen and the first prep
*4 h · after N22 · pack: 03 §2.2 (Listen, Nudge, placement, undo), §5.1 rows 1 and 3, §6.5 (Jo), §9*

- **Files:** Runtime/Day/Listen.cs, Runtime/Day/PrepPlacer.cs, Rules/Run/PrepPlan.cs, UI/DayHud.uxml (clock, Weight pips)
- **Work:** Listen (hold Q 1 s, standing still): hazard rings and the drift trail from `DriftPlanner` under the current prep (day 1 shows the drop at the ladder gap). Nudge: drag the rug (1 Weight, 3 min), close a door (1, 1). The ghost preview snaps to 0.8 m, green or red with a reason. Free undo within 3 m. 4 Weight.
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
- **Work:** Fork the MIT URP volumetric-light project ch07 names; add height fog and density volumes; temporal blend later. If the download is blocked on the PC, tune URP exponential fog plus a height term as the fallback.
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
*3 h · after N18 · pack: canon 7; 09 §14; 08 §2.3 (telegraph grammar), §8 (event list)*

- **Files:** Runtime/Audio/IAudio.cs, UnityAudio.cs, NullAudio.cs, AudioDirector.cs, Audio/Placeholder/* (pack/audio/08_*.wav + synth)
- **Work:** Built-in Unity audio behind `IAudio` now; FMOD later (L07) without touching callers. Three dry ticks for a strike wind-up, a rising creak for heavies, a thud per push step, bump, rug catch, chime, Stir pip.
- **Accept:** A every SimEvent kind maps to an audio event id; tests run on NullAudio.

#### P10 · Captions for body sounds and speech
*1.5 h · after P09 · pack: 02 §10, §13a; 08 §12*

- **Files:** UI/Captions.uxml, Runtime/UI/Captions.cs
- **Work:** "[Wren murmurs · above left]", at most 40 characters × 2 lines, with direction.
- **Accept:** A every body-sound event has a caption key. M: muted run.

#### P11 · Saves and mid-night resume
*4 h · after N15, N22 · pack: 09 §13; 10b P009; pack/src/09 SaveCodec*

- **Files:** Runtime/Services/SaveService.cs, Saves/SaveCodec.cs (exists)
- **Work:** 3 slots, autosave at dusk and dawn in a ring of 3, last-good backup, atomic `File.Replace`, `checkpoint.swr` at every chime; quitting mid-night resumes at the last chime.
- **Accept:** A src/09 codec tests + `KillDuringWriteKeepsLastGood` (200 kills). PlayMode: quit mid-night, resume, same hash at dawn.

#### P12 · Settings, rebinding and the reduced-motion preset
*3 h · after T06, P11 · pack: 02 §8, §13a, §17; 09 §12, §13.3; 10b P007-P008*

- **Files:** Runtime/Services/Settings.cs (settings.json), UI/Options.uxml, Runtime/UI/Rebinding.cs
- **Work:** FOV 70-110, sensitivity, invert, head-bob, shake, reduced motion (one switch), captions, every action rebindable with conflict warnings; replaces Tonight's PlayerPrefs flags.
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
*60 h · after L03 · pack: 04 §3; 01*

- **Files:** Scenes/Ward3.unity, Scenes/NightTown.unity
- **Work:** Theo's bed as the hub between homes.
- **Accept:** M: prologue to Home 1 with no dead time over 30 s.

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

1. **Flow.** Title → lights-out card → three days and nights in order (Waking Hour v0, then a night of 3 dream hours with chimes) → night 3's Wardrobe climax → the Rest Beat → an end card. No dead end, no soft-lock, no console errors.
2. **Onboarding.** Night 1 follows §4's table and ch12's rule-card order. A first-time player can say the goal within 30 s and Rule 1 (the push) within 3 minutes (H, recorded, never self-marked). The probe log (T12) shows the first push within 90 s.
3. **Readability.** Every hit is telegraphed in amber with a 0.15 s frozen lock; the ring, notches, ghost-lite and Tether always agree with what happens (B `PreviewTruth` 100% over 10,000 hits).
4. **Rules.** All scored logic is in `Sleepwalker.Rules` (lint clean, `noEngineReferences`). Same inputs give the same state hash at 30 and 144 fps, in Unity and under `dotnet`. Stir is ch02's 3-pip model. Drift is 8-way. Nights 1–2 have no drift; night 3 drifts every 45 s.
5. **Home 1 data.** Gull Lane passes the validator and bed invariant. The Unsent, Crossings-Out and the Wardrobe match ch05's stat lines.
6. **Bots.** Home 1's gates pass (N19): idle ≤ 10% clean nights, fighter+prep ≥ 80%, prep lift ≥ 25 points, sloppy+prep 40–75%.
7. **Day.** Listen shows the drift trail under the current prep; a rug placed by day is tonight's rug; Jo's checks happen at 22:00 and 02:00.
8. **Failure.** Every loss shows a cause, a counter and Try again from the hour's chime; quitting mid-night resumes at the last chime with the same hash (P11).
9. **Look and sound.** URP Medium profile per ch07 (Neutral tonemap, own grain), fog, the Tether and ghost-lite shaders, baked light; a placeholder sound for every rules event, through `IAudio`; captions for body sounds.
10. **Controls and comfort.** Ch02's bindings on keyboard and mouse and on a gamepad, all rebindable; 90° horizontal FOV; a one-switch reduced-motion preset.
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

From N02 on, also run `dotnet test "$proj\dotnet\Tests"` and `tools\pc\lint_rules.ps1`. Expected today: EditMode 7/7. After N01: 25/25.

### 9.3 Play Home 1, night 1

Start `Builds\Windows\Sleepwalker.exe` (or Play in the editor). Tick each line; anything wrong goes in `MORNING.md` with the item ID.

| # | Check | Expected |
|---|---|---|
| 1 | First 6 seconds | The lights-out card appears; after a key, the HUD reads "WREN · NIGHT 1 · HOUR 1 OF 3" with the objective and hour bar. No controls text wall |
| 2 | Camera | Wide but not fish-eyed (90° horizontal); a child's eye height; no roll |
| 3 | The Sleeper | Large, candle-white, on her bed; the Tether runs from your hand to her; hazard cells glow red on the floor |
| 4 | 0:00–0:40 | No attacks. The wardrobe only creaks |
| 5 | First wind-up | Slow, amber, and the ring shows an outline arrow; a prompt names dash and block with your actual keys |
| 6 | The lock | The enemy freezes for an instant and the arrow turns solid; moving after that doesn't change where she goes |
| 7 | First hit | A thud from her side; she shuffles exactly one cell, along the arrow; the Rule 1 card appears, the dream slows while it is up, and it is in the journal (Tab) afterwards |
| 8 | Notches | On the second wind-up the Rule 2 card appears. Standing so the stairs are behind you shows a red notch; circling moves it; the two-line tag names the result |
| 9 | Parry | Block just before impact: no push, a bright ring sound, a diamond fills by half |
| 10 | Chime | At 3:00 the chime card appears ("She slept through the hour"); E carries on into hour 2, Tab opens the journal |
| 11 | Pause (Esc) | "PAUSED · THE DREAM WAITS"; the night clock stops; the Tonight tab shows the goals, rules learned and the house map; Resume, Restart this hour, Settings, Quit to title all work |
| 12 | End | Dawn card on survival; on a loss, "How it happened" within 2 s: headline, WHAT / WHY / NEXT TIME, the replay map, Try again from the hour |
| 13 | Logs | `Player.log` (in `%USERPROFILE%\AppData\LocalLow\<Company>\<Product>\`) has no errors; the probe CSV has one row per push |

---

## Decisions made

1. The sibling Unity project is conformed, not restarted (ch10 P000: port pieces).
2. Build order: Tonight (onboarding v1 and clarity, 12 items) → Next (deterministic core, Home 1, Waking Hour v0, 24) → Then (look, audio, saves, 13) → Later (9). 58 items, about 131.5 h to v1.
3. Tonight works on the existing greybox through a `ForecastAdapter`, so the ring, prompts, cards and ghost-lite survive the port.
4. Home 1 is 14 Gull Lane's upper floor in `house.txt`, with the draft in §5.1; the bedside and landing rugs are fixed prep.
5. Stir follows ch02's three-pip model; drift is 8-way with no corner cutting; the ladder gap is a new `Drop` hazard with no injury; hazard ties use an explicit rank table.
6. The src/09 core goes in beside `House.cs`; the old test asmdef goes; explicit aliases cover the `Outcome`/`Prep` name clash until `House.cs` retires.
7. Built-in Unity audio behind `IAudio` until the user agrees to FMOD.
8. Work happens on the PC one item at a time with local commits; the user never runs git; H tests are never self-marked.
9. v1's definition of done is §8.

## Open questions

1. **Chapter 12's text** (onboarding, goals and UX) was not published when this chapter was finished; only its images were. Tonight (T04, T06–T09) follows those images: the HUD wording, the rule cards, the chime card, "How it happened" and the pause journal. When the text lands, re-check T07's card wording and ch12's prioritised v1 change list against §4, and add any item it lists that this plan lacks.
2. **Getting PC commits to GitHub** (L01) without the user running git: a credential set up once through the remote session is the likely route. Until then the cloud only sees `MORNING.md`.
3. **Asset budget** (canon, open): it decides P03's fallback (MIT fork vs a paid fog asset) and how far P07's code-built characters go.
4. **Small dream rooms:** Wren's rooms are 4.0 × 4.8 m, so 8 × 9.6 m in the dream, near ch04's fight-room minimum. Keep ×2 and add a Fold zone (ch03 open question 6), as N21 assumes?
5. **Rules v1 replays:** none have been recorded, so `House.cs` can be deleted at N18 rather than kept as rules v1. Recommended: delete.
6. **Prompts after Home 1:** should the just-in-time prompts switch off after Home 1, or stay available as an assist?

## Challenge to canon

None. Two notes for the integrator: ch02 and ch09 disagree on Stir (§1.4; this plan follows ch02 as canon 4 implies), and `src/09`'s drift is 4-way while ch03 and ch04 assume 8-way. Both are fixed in Next (N03, N04).
