# 10. Production roadmap, gates, risks, budget and launch plan

**Chapter owner:** production. **Version:** 1.2, 9 December 2026. **Binding:** [00_CANON.md](00_CANON.md) v1.2.
**Companions:** [10b_phase_table.md](10b_phase_table.md) (all 152 phases with their tests) and [10c_roadmap.json](10c_roadmap.json) (the same data for tools and Claude Code). Characters and animation: chapter 11. Art pipeline: chapter 06. Audio: chapter 08.

> **Changes in v1.4: bodyguard rule (2026-12-10).** Canon ruling 18: nightmares go for the Sleeper; one that reaches her shoves her; hits on Theo only hurt Theo.
> Dates, phases and gates are unchanged. Wording fixed: the fallback ladder and RT-1/RT-8 count **shoves on her**, RT-5's teach-back question asks what the nightmares want,
> and risk R01 now also covers "who is going for her" (want-lines, ch02 §6.0). The new rule already runs on the PC build (ch14 T17), so G1 tests it, not the old one.

## Changes in v1.2

| Area | v1.1 | v1.2 |
|---|---|---|
| Engine version | Unity 6 LTS (newest at P000) | **Unity 6000.6.12f1** (the version on the user's PC, Personal licence; canon ruling 10). Unity 6.3 LTS is the fallback if 6000.6 blocks a gate |
| Characters | Meshy on a paid plan | **Code-built in Blender** by the generator in `/mnt/project-files/sleepwalker/characters/src/` (`rig.py`, `cast.py`, `moves.py`, `build.py`) plus CC0 (MPFB core, Quaternius). Meshy's free plan is optional, needs a CC BY 4.0 credit and is never on the critical path (canon ruling 9). Phase IDs, days and dates are unchanged; P011a, P056, P079a and P126a now use the generator |
| Costs | Meshy ~$600–900 | **$0** for characters. B+ cash for art is **$1,500–4,500**; all-in **$6,200–13,600**; break-even **about 620–1,360 copies** |
| Voice and audio | Open question 6 | Chapter 08's **Lean tier** (about 12 roles, key lines only, $2k–6k) is the recommended scope and matches this chapter's budget (ruling 12) |

The v1.1 table below is kept as a record.

## Changes in v1.1

| Area | v1.0 | v1.1 |
|---|---|---|
| Engine | Godot 4 Forward+, GDScript, GUT, GodotSteam, fmod-gdextension | **Unity 6 LTS (URP), C#** (user decision, canon v1.1): GameCI + Unity Test Framework in CI, an engine-free C# rules assembly also tested with `dotnet test`, Input System, Addressables, **Steamworks.NET**, **FMOD for Unity + Steam Audio** |
| Phases | 148 (P001–P148) | **152**. New: **P000** evaluate the sibling Unity project (branch `claude/project-thread-404h4r`); **P011a** Meshy character pipeline proof; **P079a** Meshy character batch for Homes 2–8; **P126a** final character and animation pass. v1.0 IDs and test IDs are unchanged |
| Characters | Hand-made or CC0 bodies inside the art passes | **Meshy** (paid plan) generates characters and enemies; Blender cleans them; chapter 11 specifies the motion. Per-home art passes are 3 days shorter because characters moved to the batch phases |
| Cast and order | Home 8 named "Theo's hospital room and his mother's house"; homes unnamed | Ruling 1: every home phase names ch01's home, dreamer and the mechanic it introduces. Ruth Marsh; Ward 3, Bed 4; three endings |
| Rules | 4-way snap implied, "segments" | 0.8 m grid, ×2 dream, quarter-turn rooms, **8-way push with axis bias**; nights of **3–5 dream hours** with chimes; **29 nights** (3,3,4,4,4,4,4,3); one **Stir** meter |
| Tiers | Low/Medium/High/Ultra, Deck 30–40 fps | Low = **Steam Deck 800p/40**; baked lightmaps + Adaptive Probe Volumes on every tier (ruling 6) |
| Days and dates | 585 dev-days; launch Tue 13 Nov 2029 | **585 dev-days** (additions and savings balance, section 1); **launch still Tue 13 Nov 2029**. Early gates move 11–31 days later (G0 16 Feb 2027, G2 12 Nov 2027, G4b 6 Jan 2029) |
| Tests | 452 phase tests | **468** phase tests + 17 gate tests |
| Costs | No engine cost | Unity licence facts verified (section 9.3): Personal is free up to $200k revenue and funding; Pro is $2,310 a seat a year above that. Meshy ~$600–900 over the project |
| Risks | 15; R09 "Godot performance" | **17**: R09 is now Unity/URP performance; new **R16** Unity terms or price change and **R17** Meshy characters off-model |
| Fixes | P134 labelled "GATE G6: Beta" with a 30k wishlist check | P134 is **G5**, checked against the 7,000 pre-Fest target |
| Images | Gantt, ladder, heat map, budget and pyramid named Godot or v1.0 numbers | All five re-rendered |

## Decisions first

1. **Launch target: Tuesday 13 November 2029**, about 35 months from a start on Monday 14 December 2026. This rests on one developer working about 31 focused hours (4.4 days) a week with Claude Code, plus 15 % contingency. At 20 hours a week the date moves to about mid-2031 (section 11).
2. **Engine: Unity 6000.6.12f1 with URP, in C#** (canon v1.2, ruling 10; Unity 6.3 LTS is the fallback). The first phase, **P000**, audits the sibling Unity project already being built on branch `claude/project-thread-404h4r` and records an ADR: adopt it, port pieces of it, or restart. Nothing else starts until that decision exists.
3. **152 phases in 11 blocks and 10 gates.** Every phase has an ID, goal, dependencies, deliverable, estimate, dates and 3 or 4 tests: **468 phase tests**, plus 17 quality-gate tests run at every gate.
4. **The first big bet is tested first.** Gate **G1 "Push reads"** (28 April 2027) asks whether players can predict the first-person push. It comes before any final art, story or extra homes. If it fails, we change the readability solution, not the schedule.
5. **Characters are code-built in Blender, proven before they're relied on.** The generator in `characters/src/` builds rigged bodies and 30 fps clips from code, on CC0 bases (MPFB core, Quaternius). P011a takes one generated Sleeper all the way into Unity before G0; P056 makes Home 1's cast; P079a and P126a make everyone else. If the generator can't hold one look, the fallback (hand-adjusted MPFB bodies) is decided now (risk R17). Meshy's free plan is optional and never on the critical path (canon ruling 9).
6. **The milestones run in the order asked for:** vertical slice of Home 1 (Nov 2027), alpha (Nov 2028), beta (Sep 2029), Steam Next Fest demo (Oct 2029), launch (Nov 2029). A **public demo** goes live early (Jan 2029) to build wishlists. It is rebuilt on beta code for Next Fest.
7. **Asset budget: option B+** (canon ruling 8, still the user's decision). CC0 and procedural art, free Megascans, **code-built characters ($0)**, about $1,000–2,000 of paid packs, and one commissioned capsule art. Cash for art: **$1,500–4,500**. Revisit freelancers (option C) at G4 if wishlists pass 15,000.
8. **Wishlist plan:** 7,000 before Next Fest (Steam's "Popular Upcoming" threshold), 12,000 after it, and **25,000 at launch** as the goal. Below 10,000 six weeks before launch triggers the delay review.
9. **Price: $19.99.** In psychological horror, 16.3 % of games priced $15–19.99 reach 1,000 reviews, against 1.7 % of those under $5. That figure is a correlation, not proof that price causes it.

![Roadmap Gantt chart v1.2: 11 blocks from December 2026 to a November 2029 launch, with gates, a marketing track and the four new Unity and character phases marked (they use the code-built generator)](img/10_gantt_roadmap.jpg)
*The whole plan on one page. Bars are computed from the phase estimates in 10b; diamonds are gates; yellow dots are the phases new in v1.1.*

---

## 1. Planning basis

| Assumption | Value | Why |
|---|---|---|
| Start | Mon 14 Dec 2026 | The pack is due 9 Dec 2026 |
| Team | 1 developer + Claude Code; contractors for voice, translation and capsule art | Canon: one developer working with an AI coding assistant |
| Capacity | 4.4 focused days a week (~31 h), averaged over holidays and sick days | Full-time solo, no crunch (risk R06) |
| Contingency | +15 % on every phase | Typical estimate error for well-scoped work; G2 and G4 re-forecast from actual days |
| Engine | **Unity 6000.6.12f1, URP, C#** (6.3 LTS fallback), Steamworks.NET, FMOD for Unity + Steam Audio (canon v1.2) | User decision. The Godot analysis of v1.0 stays in chapter 09's appendix for the record |
| Starting point | Greybox `rules.ts` (draft PR 13): seeded rules, bots. Idle bot 0/60 clean nights, perfect fighter without prep 12/60, with prep 54/60. **Plus** the sibling Unity project `sleepwalker-unity/` | P003 ports the greybox rules into an engine-free C# assembly and keeps these as golden cases. P000 decides what of the sibling project is reused |
| Rules code | `Sleepwalker.Rules`, a C# assembly with no UnityEngine reference, integer/fixed-point maths, tested in Unity and with plain `dotnet test` | Keeps the push, hazards and drift deterministic and bot-testable without the engine (canon) |
| Campaign length | 29 nights (3,3,4,4,4,4,4,3). Each night = a Waking Hour (~8–10 min) + 3–5 dream hours of ~3 min with chimes and retries (~12–15 min) ≈ 20–25 min; plus the prologue (~30 min) and Ward 3 hub time: **≈ 10.5–13 h** | Canon ruling 3 |
| Per-home cost | Blockout 20–21 dev-days (Home 8: 27) + art/audio 15 (Home 8: 17) ≈ **35–36 dev-days per home**; characters for all homes in two batches (P079a 5 + P126a 5) | Checked by the P080 mini-home dry run before the homes are built |

**The derived total.** The v1.1 changes add 23 dev-days (P000 +2, P011a +3, P002 +1 for Unity CI, P056 +1, P079a +5, P126a +5, and +1 on each of the six Home 3–8 dream blockouts for the extra nights) and save 23 (art passes −3 per home because characters moved to the batches, Home 8 −3, and P074 −2 by using Yarn Spinner for Unity, MIT-licensed, instead of a hand-made dialogue runner). The total stays **585 dev-days**. × 1.15 = 673 dev-days; ÷ 4.4 days a week = 153 working weeks, from 14 Dec 2026 to mid-November 2029. The biggest lever is still the per-home cost: each extra week per home moves launch by about 8 × 1.15 ÷ 4.4 × 5 ≈ **10 calendar weeks**.

**What P000 can change.** If the sibling project is adopted, parts of P001–P012 shrink (the ADR records the days saved and the plan is re-forecast at G0). If it is restarted, nothing in this plan changes. No phase assumes a saving that P000 hasn't measured.

---

## 2. Milestones and exit criteria

![Milestone ladder v1.1: ten gates from G0 Foundation (Feb 2027) to G8 Launch (13 Nov 2029), each with its key exit criteria](img/10_milestone_ladder.jpg)
*Each rung must pass before the next starts. G1 is the pivot gate.*

A gate is a meeting with yourself, held against a checklist, with evidence linked. A failed criterion is a blocker. The only ways past it are to fix it, or to write an ADR that changes the threshold and gives evidence. A gate never closes by being skipped.

| Gate | Planned date | Closes phase | Exit criteria (all must pass) |
|---|---|---|---|
| **G0 Foundation** | 16 Feb 2027 | P012 | **P000 ADR recorded** (adopt / port / restart the sibling Unity project). Rules core ported to C#, with greybox golden cases identical in Unity EditMode tests **and** `dotnet test`. Same seed + same tape gives the same hash 3 times (QG-16). **GameCI** builds a Windows x64 IL2CPP player and runs the Unity Test Framework suites. The licence ledger check is live (QG-15). Atomic saves. The build starts with and without Steam (Steamworks.NET). **One code-built character imported, rigged and validated (P011a)** |
| **G1 Push reads** (pivot) | 28 Apr 2027 | P026 | In blind round 2 or 3: freeze-probe prediction **≥ 80 %** after 20 min, blame accuracy **≥ 80 %**, no tester calls a push "random", push class told by sound **≥ 90 %**, and the bots find no unreadable push (8-way, axis bias). The decision is recorded as an ADR. If it fails, see "G1 fallback" in section 3 |
| **G2 Vertical slice** | 12 Nov 2027 | P064 | Home 1 *The Unsent* is at ship quality from day to dawn to Rest Beat, with code-built characters for Wren, the Unsent and the Wardrobe. Prediction **≥ 85 %**, median fun **≥ 4/5**, peak fear **≥ 5/7**, and 3 of 5 testers "would wishlist". Quality gates QG-01 to QG-14 pass on min spec. Zero A or B bugs. The art option and the engine ADR are confirmed. The schedule is re-forecast from actual days (±15 %) |
| **G3 Page live** | 6 Dec 2027 | P070 | Capsule set at Steam sizes; the small-capsule squint test passes 6 of 10. Trailer comprehension 6 of 10. The page passes Valve review, with the AI-content survey answered truthfully (only needed if any optional Meshy free-plan asset ships). Wishlists are tracked weekly |
| **G4 Alpha** | 27 Nov 2028 | P104 | All 8 homes and 29 nights playable start to finish with alpha characters (P079a) and placeholder voice. Two internal runs take 10.5–13 h. 100 seeded bot campaigns finish with no soft-lock. Alpha playtest (15 testers): every home has median fun ≥ 3.5 and prediction ≥ 85 %. The cut ladder is applied if the forecast slips more than 8 weeks |
| **G4b Public demo** | 6 Jan 2029 | P112 | The demo (prologue + Home 1, 45–60 min) is live on Steam. In blind tests, quit rate before minute 10 is ≤ 10 %. Median demo playtime ≥ 30 min and finish rate ≥ 40 % (measured 4 weeks after release) |
| **G5 Beta** | 15 Sep 2029 | P134 | Content complete with final art, characters, audio and voice. At least 3 of 5 remote testers finish the campaign, median length 10.5–13 h. Median fun ≥ 4/5. Zero "unfair push" complaints. Zero A bugs and ≤ 10 B bugs. Strings frozen |
| **G6 Next Fest** | 15–22 Oct 2029 (pinned to Valve's dates) | P136 | Registered before Valve's deadline, with the demo rebuilt on beta code. ≥ 7,000 wishlists going in. A hotfix can ship in under 24 h (rehearsed). A post-Fest report with a launch go/no-go within 7 days |
| **G7 Release candidate** | 6 Nov 2029 | P145 | All 17 quality gates pass on the RC, including the Steam Deck Low tier at 40 fps if Deck Verified is in. Zero A or B bugs. 8-hour soak. Valve build and store review approved. The licence ledger (including any CC BY credits) is exported to the credits. A rollback build is kept |
| **G8 Launch** | **Tue 13 Nov 2029** | P146 | Released on a Tuesday–Thursday morning (Pacific). The developer is on call for 72 h. Crash triage within 12 h. The day-7 patch branch is open |

**Bug classes.** **A** = crash, soft-lock or lost save. **B** = blocks progress or breaks a rule (for example, a push with no telegraph). **C** = wrong but playable. **D** = cosmetic.

---

## 3. Phase roadmap

Full table: [10b_phase_table.md](10b_phase_table.md). The summary by block:

| Block | Phases | Dev-days | Window | What it proves or makes | Gate |
|---|---|---|---|---|---|
| FND Foundation and rules core | P000–P012 (14) | 35 | 14 Dec 26 – 16 Feb 27 | Sibling-project ADR, Unity 6000.6 URP project, GameCI, C# rules core and bots, saves, Input System, asset import presets, character generator proof, Steamworks.NET stub | G0 |
| PSH First-person push prototype | P013–P026 (14) | 39 | 16 Feb – 28 Apr 27 | Tether, ghost house, peeking, push preview, Drift, hazards, 8-way push, three readability variants A/B-tested blind; audio middleware spike inside P025 | **G1** |
| CMB Combat, Lucidity and failure | P027–P040 (14) | 35 | 28 Apr – 1 Jul 27 | Melee, parry, 3 archetypes, Lucidity, Stir and outcomes, dream hours and chimes, fear dial, encounter director, bot balance | — |
| DAY Waking Hour | P041–P048 (8) | 15 | 1 Jul – 29 Jul 27 | Day prep (rugs, pillows, locks), household noise into Stir, clues, full-loop greybox playtest | — |
| VS1 Home 1 vertical slice | P049–P064 (16) | 58 | 29 Jul – 12 Nov 27 | *The Unsent* at ship quality; URP lighting (baked + APV), code-built characters and Theo's hands, FMOD audio, UI, performance | **G2** |
| STP Steam page and announce | P065–P070 (6) | 13 | 12 Nov – 6 Dec 27 | Capsule, trailer, store page (with AI disclosure), press kit, wishlist tracking | G3 |
| PRD Production systems | P071–P080 (11) | 34 | 6 Dec 27 – 6 Feb 28 | Home template + validators, surreal architecture kit, narrative system (Yarn Spinner), accessibility, quality tiers, generated character batch, mini-home dry run | — |
| HMB Homes 2–8 blockout | P081–P104 (24) | 161 | 6 Feb – 27 Nov 28 | Each ch01 home: house + hazards, dream + encounters with its new mechanic, story; then the stitch and alpha tests | **G4** |
| DMO Public demo | P105–P112 (8) | 22 | 27 Nov 28 – 6 Jan 29 | Polished demo, onboarding, opt-in telemetry, early release | G4b |
| ART Content passes | P113–P134 (23) | 138 | 6 Jan – 15 Sep 29 | Final environment art, audio and voice per home; final characters and animation (P126a); music; endings; balance; beta test | **G5** |
| REL Next Fest, release, launch | P135–P148 (14) | 35 | 15 Sep – 26 Nov 29 | Next Fest kit and week, localisation, hardware, Deck, soak, RC, launch, patches | G6, G7, G8 |
| **Total** | **152** | **585** | **~35 months** | | **10 gates** |

**What each home introduces** (canon ruling 1; the HMB phases carry these):

| Home (ch01) | Nights | Blockout phases | New mechanic and boss |
|---|---|---|---|
| 1 *The Unsent* · Wren Ashby | 3 | P049–P053 (VS1) | Push, Tether, basic prep; the Wardrobe is the climax |
| 2 *Last Orders* · Mo Pike | 3 | P081–P083 | Full prep economy and household; Unpaid Bills; boss Final Notice |
| 3 *Chalk* · Edith Saltonstall | 4 | P084–P086 | Tooth Rain (MOVE push); boss The Long Smile |
| 4 *A Deer on the Road* · Gordon Dace | 4 | P087–P089 | Ice and slide floors, Highbeams; boss The Oncoming |
| 5 *Six Minutes* · Marta Kowal | 4 | P090–P092 | Water, wet floors, rising damp; boss The Deep End |
| 6 *The Report* · Sgt Frank Ibbotson | 4 | P093–P095 | Mirror You; boss The Vanity |
| 7 *The Sluice* · Neville Crane | 4 | P096–P098 | The house rearranges each night (sluice gates); two Sleepers only if ch01 supports it |
| 8 *Home* · Ruth Marsh, then Theo | 3 | P099–P101 | Ruth's house (the Walkers), then Ward 3, Bed 4 with Theo's own body as the Sleeper; boss The Undertow; three endings |

**The Unity and character phases, in one place:**

| Phase | What it does | Unity / character specifics |
|---|---|---|
| **P000** Evaluate the sibling project | Audit `sleepwalker-unity/` on branch `claude/project-thread-404h4r`; ADR adopt / port / restart | Opens in Unity 6000.6.12f1? Builds in batch mode? Rules code engine-free? Its six code-made stand-ins (imported by `MeshyImport`) checked against ch06 §13.3? |
| P001 Project and repo | Unity 6000.6.12f1 URP project or the conformed sibling | Git LFS, Force Text, visible meta files, UnityYAMLMerge, pinned `ProjectVersion.txt` |
| P002 CI | GameCI `unity-test-runner` + `unity-builder` on GitHub Actions | Unity Test Framework EditMode/PlayMode; Library cache; licence from secrets; ≤ 25 min |
| P003–P006 Rules and bots | C# `Sleepwalker.Rules` with `noEngineReferences`; bots run as a `dotnet` console | No `UnityEngine.Random` or `Time` in rules; 8-way axis-bias golden table |
| P007–P010 | Controller, input, saves, probes | `CharacterController`, Cinemachine, Input System, `File.Replace` atomic saves, `SLEEPWALKER_PROBES` define |
| P011 Asset pipeline | `AssetPostprocessor` presets, BC7/BC5, LOD Groups, Addressables per home | Matches chapter 06 §13.2 |
| **P011a** Character pipeline proof | One Sleeper from the Blender generator (`build.py` → FBX) into Unity as Humanoid; sleepwalk on the 0.8 m grid | `build_report.json` green; source recorded in the ledger; foot sliding ≤ 3 cm |
| P012 Steam stub | Steamworks.NET, `SteamAPI.RestartAppIfNecessary`, SteamPipe depot | — |
| P025 Feel tuning | Includes the 2-week FMOD for Unity + Steam Audio spike (chapter 08 §10) | < 1.5 ms audio CPU on min spec |
| P054, P059, P077 | URP lighting, performance, quality tiers | Baked lightmaps + APV; PSO warm-up; Low = Steam Deck 800p/40 |
| P056 Home 1 characters | Wren, the Unsent, the Wardrobe from the generator; Theo's hands by hand | Chapter 11 clip list; tell frames ±1 frame |
| **P079a** Character batch | All other Sleepers, the Walkers, Theo's body, enemy bases | Line-up silhouette check; ledger |
| **P126a** Final characters | Bosses, Ruth's recognition, Theo aged nine | Tell timing, budgets on min spec |

**Execution rules (for the developer and for Claude Code):**

- **One phase at a time, in ID order.** Suffixed IDs sort right after their base (P011 → P011a → P012), and P000 comes first. Dependencies only point to earlier phases, so ID order is always a valid build order. The only exception is P136 (the Fest week), which is pinned to Valve's dates. P137–P141 fill the gap before it.
- **Tests first** where they are automated (A) or bot (B). A phase is *accepted* when every test passes with evidence in `evidence/Pnnn/` (logs, captures, playtest sheets, ADR links).
- **Claude Code never marks a human test (H) passed.** A phase with an open H test is "awaiting playtest". Work may continue on later phases that don't depend on it, but **no gate closes with an open H test**.
- **Determinism is a standing test.** Every gate re-runs the seeded bot suite (QG-16) on the engine-free rules assembly. A change that alters a replay must bump the rules version and keep the old version replayable.
- **Re-forecast at G0 (after the P000 ADR), G2 and G4** from actual dev-days. If the actual-to-estimate ratio is above 1.15, apply the cut ladder (section 8) before slipping the date.
- **Version pins.** Unity 6000.6.12f1 (6.3 LTS fallback), URP, FMOD and Steam Audio versions are pinned in the repo. Upgrades happen only at a gate, on a branch, with the full test suite green.

**G1 fallback (decided now, so a failure doesn't stall the project).** If prediction stays under 80 % after a third round, pick the variant with the best round-3 score. Then add, in order, until it passes:

1. Make the push-preview marker always on; it becomes standard, not an assist.
2. Add a **"sleeper inset"**: a small picture-in-picture of the real house during a heavy shove's telegraph only (a second URP camera rendering to a small RenderTexture).
3. Add a brief **third-person "peek cut"** on heavy shoves on her only (≤ 600 ms, skippable).

Each costs about 3–6 dev-days, which fits inside contingency. Changing the camera of the whole game is **not** on this list. Canon says first person.

---

## 4. Playtest plan and gates

### 4.1 Rounds

"Blind" means a tester who has never played any build. A **returning panel** of 5 people plays every milestone build, to catch repetition and regression that fresh testers can't see. Five testers find about 85 % of problems, so the plan runs **rounds of 5, fix, retest** rather than single large rounds.

| Round | Phase | Testers | Session | Main question | Pass thresholds |
|---|---|---|---|---|---|
| PT-R1 Push readability | P023 | 5 blind | 30 min, 3 variants counterbalanced | Which readability variant works? | Diagnostic only: ranks the variants |
| PT-R2 Push readability | P024 | 5 blind | 30 min | Does the chosen variant read? | **G1 thresholds** (section 2) |
| PT-C Combat | P040 | 5 blind | 40 min | Is fighting fun while the push stays readable? | Fun ≥ 4/5; prediction ≥ 80 % with enemies active; felt vs measured difficulty within 1 point |
| PT-L Full loop | P048 | 5 blind | 60 min, day + night | Does day prep feel like it matters? | Fun ≥ 4/5; ≥ 2 of 5 retell a "prep saved them" moment |
| PT-VS Vertical slice | P062 | 2 × 5 blind + panel | 75 min, all of Home 1 | Is this a game people want? | Prediction ≥ 85 %; fun ≥ 4/5; peak fear ≥ 5/7; 3 of 5 would wishlist; enemies "unsettling, not goofy" ≥ 4 of 5 (tests the code-built look) |
| PT-K Capsule and trailer | P065, P066 | 10 strangers each | 1 min | Does the page sell the hook? | Small capsule says "horror" + the hook in 6 of 10; trailer push rule understood by 6 of 10 |
| PT-A Alpha | P103 | 3 × 5 blind (Homes 1–4, 3–6, 5–8) + panel | 3–4 h each | Does it stay fresh across homes? | Every home fun ≥ 3.5; "feels like the last home" ≤ 3/5; prediction ≥ 85 % |
| PT-D Demo | P107, P109 | 2 × 5 blind + 3 small streamers | 45–60 min | Does the first 10 minutes hold people? | Quit before min 10 ≤ 10 %; 5 of 5 explain the push; would wishlist ≥ 4/5 |
| PT-E Endings | P114–P126 (×7) | 3 per home | Home ending only | Does each Rest Beat land? | "Moved" ≥ 4/7 |
| PT-B Beta | P131 | 5 remote, full campaign | 10.5–13 h over a week | Can people finish it, and do they want to? | ≥ 3 of 5 finish; fun ≥ 4/5; zero unfair-push reports |

That is **about 86 player testers plus 20 strangers for the page tests** (P126a adds a 5-tester boss check). Recruit them from the devlog mailing list, a Discord server, and Steam's Playtest feature (which needs the page live). Local game-dev meetups add more. Pay $15 a session, or $60 for the beta campaign (section 9).

### 4.2 Fear and fun metrics

Measure felt experience and behaviour **separately**. Ask felt questions only at breaks (chimes, the end of a night), never mid-scare.

| Metric | Instrument | Target | Why this number |
|---|---|---|---|
| Fear at peaks | 1–7 card after each dream hour ("How scared were you just now?") | Median **≥ 5/7** at the planned peak hour | Horror has to deliver its promise |
| Fear at rests | Same card after rest hours and Waking Hours | Median **≤ 3/7** | A flat line of dread numbs. Rests make peaks land (threat on 4–10 % of minutes, from the encounter director, P037) |
| Scare fatigue | Fear for the same scare type on its 1st vs 3rd use | Drop **≤ 1 point** | Repeated hide-or-chase loops wear out fastest |
| Fun / pull | "How much do you want to keep playing?" 1–5, every night | Median **≥ 4/5**; no night < 3 | Predicts whether a session continues |
| Clarity | "Did you understand why the Sleeper moved?" 1–5 | Median **≥ 4/5** | The core rule must feel fair |
| Felt vs measured difficulty | "How hard did that feel?" 1–5 against telemetry fail rate | Within 1 point | Where they differ, fix clarity before numbers |
| Startles | Observer tally (flinch, vocal, lean back) | ≥ 1 per peak hour, 0 in rests | Behaviour backs up the card |
| Dead zones | Observer log: decision, surprise or feeling per 5-min span | No empty 5-min span for ≥ 4 of 5 testers | No dead stretch between scares |
| Retellable moment | End question: "Tell me one thing that happened" | ≥ 3 of 5 retell a push or prep story | The hook makes stories |
| Quit points | Telemetry + observer | No quit cluster (≥ 2 testers at the same spot) | Shows where to fix first |

A heart-rate strap is optional and supplementary. It is never a gate on its own.

### 4.3 Readability tests for the first-person push

These are the tests behind risk R01. Test builds carry the probes (P010, behind the `SLEEPWALKER_PROBES` define). Release builds compile them out.

| ID | Test | How | Threshold |
|---|---|---|---|
| RT-1 | **Freeze probe** | At about 1 in 6 telegraphed shoves on her, the game freezes 300 ms before impact. The tester picks where the Sleeper will go on an 8-way compass (pushes resolve in 8 directions with axis bias). Chance is 12.5 % | ≥ 80 % at G1, ≥ 85 % from G2; ≥ 70 % in the first 10 min |
| RT-2 | **Glance test** | A 1-second screenshot, then "Which hazard is closest to the Sleeper?" | ≥ 80 % |
| RT-3 | **Blame test** | After each injury or waking: "Why did that happen?" in their own words, coded by an observer | ≥ 80 % (G1), ≥ 85 % (G2+); zero "random" |
| RT-4 | **Eyes on the enemy** | Share of correct RT-1 answers where the tester did **not** peek in the 2 s before | ≥ 70 %. Canon: the push must read with eyes on the enemy |
| RT-5 | **Teach-back** | After 10 min: "What are the nightmares after, and what do you do about it?" (v1.4; a pass names her and getting in the way) | 5 of 5 by the demo |
| RT-6 | **Capture suite** | Greyscale + blur, flat-black and 3 colour-blind filters of every telegraph, the Tether and hazards (a URP Renderer Feature applies the filters in test builds) | Every element distinct; colour never the only cue |
| RT-7 | **Muted / eyes-shut** | Light vs heavy push told by sound alone, and by sight alone | ≥ 90 % each |
| RT-8 | **Preview truth** (bot) | The preview's landing cell against the resolved cell over 10,000 shoves | 100 % |

---

## 5. Quality gates

Each gate is pass/fail at every milestone from the one it names. All thresholds are **[PROPOSAL]**. A threshold changes only with an ADR and evidence; a gate is never dropped. The test ID beside each gate is run at every gate review.

| ID | Gate | Threshold | Check | Test | From |
|---|---|---|---|---|---|
| QG-01 | Boot | First frame ≤ 3 s (Unity splash off: optional on Personal in Unity 6); title ≤ 10 s, from a SATA SSD on min spec | 5 cold starts; median and worst | T-QG-01 | G2 |
| QG-02 | First input | Title to control in ≤ 3 inputs (Continue or New → control). New game: in control within 60 s, and any intro skippable | Scripted count | T-QG-02 | G2 |
| QG-03 | Teaching | The push is taught in play with no text wall: one idea at a time, first push with no enemy pressure | 5 newcomers explain the push after 10 min (RT-5) | T-QG-03 | G1 |
| QG-04 | Push readability | RT-1 and RT-3 thresholds; zero pushes without a telegraph (bot) | Section 4.3 | T-QG-04 | G1 |
| QG-05 | Fair failure | No Sleeper loss in Home 1's first 10 min unless the player chooses it. Every loss (hazard or Stir) names its cause and counter. Death or waking to control ≤ 5 s; ≤ 60 s of play replayed (chime checkpoints) | Scripted idle, wrong-move and late-parry runs | T-QG-05 | G2 |
| QG-06 | Response | Look and actions react on the next tick. Press-to-pixel ≤ 50 ms at 60 fps | 240 fps video of a mouse flick and a parry | T-QG-06 | G0 |
| QG-07 | Frame pacing | 95th-percentile frame ≤ 16.7 ms on GTX 1060 6 GB at 1080p Medium and on RTX 3070 at 1440p High; ≤ 25 ms on Steam Deck Low (800p/40). No frame ≥ 100 ms in play, including transitions and Addressables loads. No shader or PSO compile in play | 10-min frame-time logs on each home's heaviest route | T-QG-07 | G2 |
| QG-08 | Stability | No crash or soft-lock in a 2-h soak (G2) or 8-h soak (G7). A kill at any moment loses ≤ 60 s | Soak + 20 random kills (50 at G7) | T-QG-08 | G2 |
| QG-09 | Readability | Hazards, Sleeper, Tether and enemies distinct in greyscale + blur, flat-black and 3 colour-blind filters. Hazard luminance ≥ 3:1 against its surround. One top-tier effect at a time. Dark never hides a hazard | RT-6 capture suite | T-QG-09 | G1 |
| QG-10 | Fear without fatigue | Section 4.2 fear targets: peaks ≥ 5/7, rests ≤ 3/7, fatigue ≤ 1 point, threat on 4–10 % of minutes | Playtest cards + director log | T-QG-10 | G2 |
| QG-11 | Sound | A distinct sound for each verb and state change (including each Stir pip and each chime). Master, effects, music, voice and ambience sliders. Nothing essential by sound alone. Eyes-shut enemy direction within 45° ≥ 70 % | Muted run, then eyes-shut run | T-QG-11 | G2 |
| QG-12 | Text and subtitles | UI text ≥ 18 px at 1080p, scalable to 200 %. Contrast ≥ 4.5:1 on the worst background. Subtitles on by default, ≤ 40 characters × 2 lines, speaker named | Contrast probe on the darkest and foggiest scenes | T-QG-12 | G2 |
| QG-13 | Comfort and access | Full remap on keyboard and gamepad (Input System). Pause anywhere. Head-bob off by default. FOV 70–110° (default 90°). Shake 0–100 %. Flashes ≤ 3 a second, plus a reduced-flash setting. Content warnings with motif toggles. Difficulty and assists changeable any time | One-handed, muted, colour-blind and reduced-flash runs | T-QG-13 | G2 |
| QG-14 | Saves and stopping | Autosave at every chime and at most every 3 min of play. Atomic writes. Steam Cloud. "Could I stop now without losing anything?" answered yes at 10 random moments | Kill tests + the question | T-QG-14 | G2 |
| QG-15 | Licences | 100 % of shipped assets in the ledger with an allowed licence; every generated character records its generator version; any Meshy free-plan asset carries its CC BY 4.0 credit; CI fails otherwise | Ledger check | T-QG-15 | G0 |
| QG-16 | Determinism | Same seed + tape gives the same state hash, in Unity and in `dotnet test`. The seeded bot suite has no soft-lock or divergence | CI suite | T-QG-16 | G0 |
| QG-17 | Respect | No monetisation beyond the purchase. Telemetry opt-in only, nothing sent without consent. No content tied to real dates. AI use disclosed on the store page | Review | T-QG-17 | Always |

---

## 6. Test catalogue summary

**ID scheme (unchanged).** Phase tests are `T-<AREA>-<phase>-<n>`, for example `T-PUSH-019-1`; suffixed phases keep the letter (`T-ART-011a-1`). Gate tests are `T-QG-nn`. Readability probes are `RT-n`, run inside the playtest tests. Every test carries a **kind**:

- **A** automated headless (CI): Unity Test Framework EditMode/PlayMode via GameCI, or `dotnet test` on the engine-free rules assembly
- **B** seeded bot run
- **C** automated capture with human review
- **H** human playtest
- **M** manual checklist

Status starts as *specified*. A run stores build, seed, tape and evidence.

| Area | What it covers | A | B | C | H | M | Total |
|---|---|---|---|---|---|---|---|
| PT | Playtest protocol and gate results | 2 | – | – | 38 | 6 | **46** |
| CMB | Combat, enemies, director, balance | 11 | 17 | 2 | 5 | 8 | **43** |
| ART | Visuals, readability captures, code-built characters, ledger | 13 | – | 23 | 3 | 1 | **40** |
| MKT | Capsule, trailer, page, demo, Fest, launch ops | 1 | – | 1 | 4 | 32 | **38** |
| ACC | Accessibility, settings, UI, comfort | 6 | – | 5 | 3 | 22 | **36** |
| STY | Story, dialogue, subtitles, localisation | 11 | – | – | 12 | 11 | **34** |
| SIM | Rules core, determinism, replays | 13 | 16 | – | – | – | **29** |
| PUSH | Tether, ghost house, peek, preview, probes | 9 | 1 | 4 | 13 | – | **27** |
| REL | Bugs, soak, RC, launch, patches | 3 | – | – | – | 23 | **26** |
| PERF | Frame pacing, memory, load, hardware | 8 | – | 16 | – | 1 | **25** |
| STM | Steam integration, page, Deck, review | 3 | – | – | – | 15 | **18** |
| BLD | Build, CI, ledger, telemetry, sibling-project audit | 9 | – | – | – | 9 | **18** |
| DAY | Waking Hour prep and its balance | 3 | 11 | – | 3 | – | **17** |
| HAZ | Sleeper, Drift, hazards | 6 | 8 | 1 | 1 | – | **16** |
| LVL | Home layouts, validators, mapping | 11 | 1 | – | 2 | 2 | **16** |
| SAVE | Saves, cloud, migration, kill tests | 14 | – | – | – | 1 | **15** |
| AUD | Sound, music, mix | – | – | – | 3 | 11 | **14** |
| LUC | Lucidity earn/spend and its value | 1 | 8 | – | 1 | – | **10** |
| **Total phase tests** | | **124** | **62** | **52** | **88** | **142** | **468** |
| Gate tests | QG-01 to QG-17, re-run at each of the 10 gates | | | | | | **17** |

**Comparison with ELSEWHERE.** That pack specified 720 tests as a base/edge/replay triple per phase, with the same wording repeated. This catalogue has fewer, but each test names its own observable threshold. Determinism and replay are covered once, as standing gate tests (QG-16), instead of being copied into every phase. **40 % of tests (186) run unattended in CI**, and the rest need a person.

---

## 7. Risk register

![Risk heat map v1.2: 17 risks on a 5×5 likelihood by impact grid; R16 (Unity terms) and R17 (characters off-model) are new](img/10_risk_heatmap.jpg)
*R01 and R02 score 20 and are tested earliest: G1 in April 2027, and the P080 dry run in February 2028.*

L = likelihood and I = impact, each scored 1–5.

| ID | Risk | L | I | Score | Mitigation | Early warning | Owner phase |
|---|---|---|---|---|---|---|---|
| R01 | **The push rule doesn't read in first person.** The player is looking at the enemy, but the Sleeper is somewhere else. v1.4 adds: who is going for her must read too | 4 | 5 | 20 | Tested before anything else (G1). Three variants A/B-tested blind. RT-1 to RT-8. Want-lines and rim ticks (ch02 §6.0, §10) answer the v1.4 half. The fallback ladder in section 3 is decided in advance | RT-1 < 70 % in round 1 | P013–P026 |
| R02 | **Scope of 8 homes and 29 nights** (10.5–13 h) beats one developer's capacity | 4 | 5 | 20 | Home template and validators (P071). The mini-home dry run (P080) measures real per-home cost. Re-forecast at G0, G2 and G4. Cut ladder (section 8) | Mini-home takes > 5 days; G2 ratio > 1.15 | P071, P080, P104 |
| R03 | **Art quality with CC0 + code-built characters** looks generic, inconsistent or "AI" | 4 | 4 | 16 | Surreal style suits stylisation. The procedural architecture kit (P072) gives a unique silhouette. One lighting and fog grade unifies sources. Characters built by our own generator to ch06 §13.3's consistency rules, on our CC0 surfaces. Capsule art by a human. Art checklist ≥ 9/11 | VS testers say "asset flip", "cheap" or "AI" | P054–P056, P072, P079a |
| R07 | **Too few wishlists.** Psychological horror is crowded: 2,099 Steam releases in 2025, and 2026 is running 28 % ahead | 4 | 4 | 16 | Page live 2 years before launch. A hook you can see in a 5-second clip. Early demo. Scream Fest. Next Fest. Streamer keys | < 3,000 by G4; < 7,000 by Next Fest | P065–P070, P105–P112 |
| R06 | Solo burnout or illness | 3 | 5 | 15 | 4.4 days a week, never more. 15 % contingency. Gates double as rest points. No crunch before demo or Fest | Actual days < 3.5 a week for 4 weeks | All |
| R04 | Scare fatigue over 10+ hours | 3 | 4 | 12 | Every home must change the right answer (its new mechanic, section 3). Fear ≤ 1-point drop rule. Director rests. Alpha repetition check | Alpha "feels like the last home" ≥ 4/5 | P037, P082–P101 |
| R05 | Combat and the Tether overload attention | 3 | 4 | 12 | RT-4 eyes-on-enemy test. Preview near the screen centre. Audio push classes. Assists | Prediction drops > 10 points when enemies are active | P040 |
| R11 | The story's emotion doesn't land | 3 | 4 | 12 | "Moved" ≥ 4/7 test per Rest Beat. Placeholder voice early. Endings tested in alpha, not first at beta | Rest Beat scores < 4 in alpha | P053, P083–P101 |
| R09 | **Unity URP performance**, shader-variant or PSO stutter, or long import and build times on min spec and Steam Deck | 3 | 3 | 9 | Baked lighting + APV (no realtime GI). Performance gate from the vertical slice. PSO warm-up at load. Tiers with auto-detect. Library cache in CI. Chapter 07's budgets | p95 > 16.7 ms at G2; CI > 25 min | P059, P077 |
| R12 | AI-written code drifts (architecture rot, hidden coupling) | 3 | 3 | 9 | One phase per change. Tests first. The rules assembly has `noEngineReferences` (lint). ADRs. The developer reviews every diff | Phase takes > 2× its estimate | All |
| R15 | Not enough fresh blind testers (about 100 needed) | 3 | 3 | 9 | Mailing list from G3, Discord, Steam Playtest, meetups, paid sessions | A round delayed > 2 weeks | P023, P062, P103 |
| R17 | **Code-built characters come out off-model**: eight dreamers that don't look like one game, too plain or doll-like, bad deformation in sleepwalk poses | 3 | 3 | 9 | Proved at P011a before G0. Cast parameters per home in `cast.py`; triangle budgets checked by `build_report.json`; line-up check per batch (T-ART-079a-2). Fallback decided now: hand-adjusted MPFB (CC0) bodies for people; Meshy free output (CC BY) only for non-critical props | Line-up check fails twice; any character > 2 days of clean-up | P011a, P056, P079a, P126a |
| R13 | Asset licence problem (non-CC0 file, unclear source, Fab terms, a Meshy free-plan asset without its CC BY credit) | 2 | 4 | 8 | Ledger with a CI check (QG-15) that also records each generated asset's generator version and any CC BY credit. Keep source URLs. Read each Fab listing's licence. No ripped assets | Any ledger gap | P001, P011, P011a |
| R08 | Next Fest slot changes. Valve cancelled February 2027 over a review backlog | 2 | 3 | 6 | The plan doesn't depend on one Fest: an early demo plus Scream Fest. Fallback Fest: February 2030, with launch moved to March 2030 | Valve's 2029 calendar | P135 |
| R10 | Determinism breaks, so bots and replays stop being trustworthy | 2 | 3 | 6 | QG-16 at every gate, in Unity and `dotnet test`. Seeded RNG service. Fixed-point rules maths. Version bump on rule changes | Replay hash mismatch | P004–P006 |
| R14 | Motion sickness in first person | 2 | 3 | 6 | Comfort defaults (head-bob off, FOV 90). 10-min nausea check at P007. Shake slider | Any tester nausea > 2/5 | P007 |
| R16 | **Unity changes its terms or prices** (as with the 2023 Runtime Fee, later cancelled) | 2 | 3 | 6 | Stay on a pinned LTS whose terms we accepted. Personal is free up to $200k; budget Pro ($2,310 a seat a year) once revenue passes that. Rules core is plain C# with no engine reference, so it would move to another engine intact | A Unity pricing or terms announcement | P000, P001 |

---

## 8. Scope cuts, in priority order

![Scope pyramid v1.1: Must, Should and Could tiers with their features](img/10_scope_pyramid.jpg)
*Must is about 95 % of planned effort. Cuts come off the top.*

**Never cut:** the readable push (G1), the deterministic rules core, saves, the quality gates, Home 1 at ship quality, and a complete story with ch01's three endings.

When the G2 or G4 re-forecast slips more than 8 weeks, cut in this order until the forecast fits. Stop at the first rung that is enough.

| # | Cut | Saves | Cost to the game | Who decides |
|---|---|---|---|---|
| 1 | Localisation at launch (P137): ship English, add languages in an update | ~4 days + $12k–24k translation | Smaller non-English reach at launch | Developer |
| 2 | Steam Deck Verified (P139): keep the Low tier playable, skip the review | ~2 days | Lose the "Verified" badge | Developer |
| 3 | Night preview by day (P043) | ~2 days | A little less planning help in Story mode | Developer |
| 4 | Cinematic endings (P128): replace with first-person scripted scenes | ~4 days | Less spectacle at the end | Developer |
| 5 | Enemy archetypes 4–6 (P073): ship 3 + per-home variants | ~6 days + art | Fewer new questions in Homes 5–8; repetition risk R04 goes up | Developer |
| 6 | Full voice acting: voice only key lines, the rest text with vocal sounds | ~5 days + $2k–4k | Weaker emotion (R11) | Developer |
| 7 | Bespoke enemy per home: share variants with home-specific motifs (fewer generator variants) | ~10 days | Homes feel more alike | Developer |
| 8 | Trim one night from each 4-night home (29 → 24 nights) | ~20 days | Campaign ≈ 9 h, **below canon's 10+ h** | **User (canon change)** |
| 9 | Merge two homes (8 → 7) | ~35 days | Fewer dreamers; the story is reworked | **User (canon change)** |

Rungs 1–7 save about **33 days**: 33 × 1.15 ÷ 4.4 ≈ 8.6, so roughly 8–9 calendar weeks. Rungs 8–9 change canon and need the user's decision.

---

## 9. Asset budget decision

The canon leaves this **open**, with free CC0 and procedural art as the assumption and **B+** as the recommendation (ruling 8). Here are the three options, plus the recommended variant, updated for Unity and the code-built characters (canon v1.2: no paid Meshy).

![Budget comparison v1.2: four options compared on cash for art, developer weeks spent on art, and art ceiling and style risk; characters are code-built ($0), so B+ no longer includes Meshy](img/10_budget_options.jpg)
*The cash is for art only. Shared costs are in the second table and are the same for every option.*

| | **A. Free CC0 + procedural** | **B. CC0 + paid packs** | **B+. B + code-built characters + capsule art (recommended)** | **C. B + freelance 3D/concept artist** |
|---|---|---|---|---|
| What you get | Poly Haven, ambientCG and Kenney (CC0). Code-made surreal architecture. **Free Quixel Megascans:** free again on Fab since November 2026, under the Fab Standard License, which allows commercial use but not redistribution. MPFB bodies | A + 4–8 interior, prop and creature packs ($30–250 each). With Unity, Asset Store packs are usable as-is (v1.0's Godot EULA worry is gone) | B + **code-built characters and enemies** (Blender generator, $0) + one commissioned capsule art (capsule, library hero, trailer end card) | B + about 8–10 concept pieces (one per home + capsule) and hero 3D models (creatures, Sleeper bodies) |
| Cash for art | **$0–150** | **$500–2,000** | **$1,500–4,500** | **$8,000–35,000** |
| How it is priced | – | – | Paid packs $1,000–2,000 + capsule art $500–2,500 (from environment-concept rates of $250–1,000+ a piece). Characters $0 | Concept: 10 × $250–1,000 = $2.5k–10k. 3D: 120–250 h × $30–80/h = $3.6k–20k. Plus B |
| Developer weeks on art | ~34 | ~28 | **~26** (the plan assumes this; the generator replaces about 3 days of hand character work per home) | ~20, plus ~1 day a week managing contracts |
| Art ceiling | Low for creatures and characters | Medium | Medium-high; the store page looks pro | High |
| Style risk | High: mixed sources | Medium: packs clash | Medium: capsule sets the target; the generator needs the consistency rules (R17) | Low: one artist's hand |
| Effect on schedule | +6 weeks | +2 weeks vs B+ | baseline | −6 to −8 weeks of art work, but contract wait times |

**Shared costs (the same in every option; estimates are labelled as such):**

| Item | Cost | Basis |
|---|---|---|
| Steam Direct fee | $100 per app (demo apps have no extra fee), recoupable after $1,000 in adjusted gross revenue | Steamworks documentation |
| Unity licence | **$0** on Unity Personal while revenue + funding stay ≤ $200k over the last 12 months; then **Pro at $2,310 a seat a year** (section 9.3) | Unity pricing page, checked 9 Dec 2026 |
| FMOD | $0 on the Indie licence under $200k revenue (and under its budget cap); a paid per-title licence above that, priced on fmod.com | Chapter 08 §10; re-check before registering |
| Playtest pay | ~86 sessions × $15 + 5 × $60 for the beta ≈ **$1,600** | Estimate |
| Voice acting (about 12 roles) | **$2,000–6,000** for a minimal cast; chapter 08 prices a full cast at $9k–14.5k non-union | Estimate; Open question 6 |
| Translation (5 languages, Should) | **$12,000–24,000** at an assumed 30–40k words | Estimate; why it is cut rung 1 |
| Min-spec test PC (used GTX 1060 6 GB) | $250–400 | Estimate |
| Steam Deck (test device for the Low tier) | $400–550 | Estimate |
| CI minutes | $0–20 a month (Unity builds are long; a self-hosted runner on the dev PC is the free fallback) | Estimate |
| Trademark search and business setup | $0–1,000 | Estimate; varies by country |

**Recommendation: B+.** The capsule is the store's first impression and the one place where a professional human hand matters most. The code-built generator closes v1.0's biggest art gap (characters and creatures) at no cash cost, on the condition that chapter 06's consistency rules hold. Everything else benefits more from the developer's consistent lighting and fog grade than from mixed bought assets.

- **Without translation, B+ costs about $6,200–13,600 all-in.** At $19.99, the assumed net per copy is about **$10**. That allows for Steam's 30 % share, sales tax, regional pricing, refunds and the launch discount. So B+ breaks even at **about 620–1,360 copies**.
- **If the game passes $200k in a year** (roughly 20,000 copies at $10 net), Unity Pro and a paid FMOD licence become due. That is a good problem; it is budgeted from revenue, not from the dev budget.
- **Option C adds $8k–35k, which is another 800–3,500 copies.** Choose C at G4 only if wishlists pass 15,000 and the alpha art review names characters or creatures as the weakest element even after the generator.

**Revenue figures.** Steam takes 30 % up to $10 M, 25 % on revenue from $10 M to $50 M, and 20 % beyond that. In 2025 Valve paid out 76 % across all non-Valve games, an effective cut of about 24 %.

### 9.3 Engine and tool licences (Unity facts, checked 9 December 2026)

| Item | Fact | What it means for SLEEPWALKER |
|---|---|---|
| **Unity Personal** | Free for customers with **up to $200,000** in revenue and funding (annual threshold, 2026). The "Made with Unity" **splash screen is optional** in Unity 6 | Free from P000 to launch; the user's licence is Personal (canon ruling 10). A solo developer with no funding qualifies |
| **Unity Pro** | **$2,310 a seat a year** prepaid, or $210 a month; required above $200k revenue or funding. Pro and Enterprise rose 5 % from 12 January 2026 | Budget it only after revenue passes $200k in a trailing year |
| **Runtime Fee** | Unity cancelled its per-install Runtime Fee (announced 2023, cancelled in 2024); there is no per-install charge | Risk R16 remains: terms have changed before |
| **LTS support** | Unity 6 LTS releases get about two years of fixes (Enterprise gets three) | Start on **6000.6.12f1**, the version on the user's PC (canon ruling 10); if it blocks a gate, fall back to 6.3 LTS. 6000.6 is a Supported Update release, not an LTS, so plan the one upgrade window at **G2**: move to 6.7 LTS if it passes the test suite (chapters 07 and 09) |
| **CI licence activation** | Unity no longer supports manual activation of Personal licences (since 2023). GameCI's documented route for Personal is to activate locally and store the licence file plus account email and password as repository secrets | P002 follows GameCI's activation guide; a self-hosted runner on the dev PC is the fallback |
| **Steamworks.NET** | Free, open source (MIT) C# wrapper for the Steamworks SDK | P012 |
| **FMOD for Unity / Steam Audio** | FMOD free Indie licence under $200k revenue (budget cap to confirm); Steam Audio is Apache 2.0 | Chapter 08 §10 |
| **Meshy** | Free plan: 100 credits a month, output under **CC BY 4.0**. **Pro $20 a month ($16 billed yearly), 1,000 credits**; Premium $40 ($32); Ultra $100 ($80). Paid plans: private licence, full commercial use, you own the output. Rigging and the base animation set cost 0 credits | Not used on a paid plan (canon ruling 9). Free-plan output is optional, needs a CC BY 4.0 credit in the ledger (QG-15) and is never on the critical path |
| **Steam AI disclosure** | Valve requires developers to disclose pre-generated AI content in the Steamworks content survey | Done at P067 (store page) and re-checked at P144 |

---

## 10. Marketing and Steam page plan

### 10.1 Timeline

| When | Action | Phase |
|---|---|---|
| Dec 2027 (G3) | Page live with capsule, announce trailer, press kit and devlog. Release date shown as "Coming 2029", never an exact date until G5. AI-content disclosure filled in | P065–P070 |
| Monthly from Dec 2027 | Two devlogs a month. Short clips of one push moment, with the body sliding toward the stairs: the hook in under 5 s. Unity and code-built character process posts are good devlog material | Marketing track |
| Oct 2028 | Steam Scream Fest with the page and an updated trailer (no demo yet) | Marketing track |
| Jan 2029 (G4b) | **Public demo** (prologue + Home 1). Two updates from feedback. Feedback form in the pause menu | P105–P112 |
| 2029 | Horror-focused digital showcases (apply about 3 months ahead). Small streamer keys for the demo | Marketing track |
| Sep 2029 | Next Fest registration before Valve's deadline (it was 7 weeks ahead in June 2027). Demo v3 on beta code. Trailer v2 | P135 |
| **15–22 Oct 2029** | **Steam Next Fest** (dates assumed, see below): 3+ livestreams, hotfixes within 24 h | P136 |
| Late Oct 2029 | Launch trailer. Creator keys 2–3 weeks ahead with an embargo. Page shows the price and the release date | P142 |
| **Tue 13 Nov 2029** | **Launch** at $19.99 with a 10 % launch discount | P146 |
| +7 days / +30 days | Day-7 patch; day-30 quality-of-life update | P147–P148 |

**Next Fest facts (checked 9 Dec 2026):**

- Valve **cancelled the February 2027 Fest** because of a review backlog.
- June 2027 runs 14–21 June, with registration closing 25 April.
- Steamworks says October 2027 is planned, but news reports say there is no replacement event in 2027, so treat it as unconfirmed.
- A game can appear in **only one** Next Fest, and must release after the Fest ends.
- **2029 dates are not announced.** This plan assumes mid-October, as in past years. If the October slot moves, use the next Fest and move launch to about 3 weeks after it.

**Why not launch in October with the crowd?** Across 7,019 horror releases since 2023, October has the most releases. Among horror games with ≥ $100k lifetime revenue, it is the third-worst month, and June has the best median. A mid-November launch right after Next Fest keeps the Fest momentum and avoids the October crowd. The Autumn Sale follows the next week.

### 10.2 Capsule

- **Image:** a first-person hand in the foreground with a glowing thread (the Tether) running to a sleeping figure on a dark landing. The landing's staircase folds impossibly into the ceiling. One warm light against cold blue.
- **Rules:**
  - The hook must read at 462 × 174.
  - The logo must be legible at 184 × 69.
  - No text other than the logo.
  - Original art by a human artist; no AI tools in the capsule; no real people.
- **Test:** 10 strangers see the small capsule for 2 s and say the genre and "what you do". Pass at 6 of 10 at G3 and 7 of 10 before the Fest.

### 10.3 Trailer beats (announce trailer, 70 s)

| Time | Beat | Shows |
|---|---|---|
| 0–5 s | Cold open, gameplay at once | A hit lands in the dream; cut to a body sliding across a real floor |
| 5–15 s | The rule in one shot | The Tether goes taut; the Sleeper moves toward the stairs; the player parries in time |
| 15–25 s | The two layers | Peeking: the dream fades and the real house appears around the sleeper |
| 25–40 s | The dread | Surreal rooms, the Undertow's creatures, silence then a sting |
| 40–52 s | The day | Laying a rug by the stove, locking a door: "Prepare by day" |
| 52–62 s | The heart | Helping one dreamer rest; a quiet line of dialogue |
| 62–70 s | Title, "Wishlist on Steam" | Logo, platform, date window |

### 10.4 Wishlist milestones and decision rules

| Date | Target | If below |
|---|---|---|
| G3 + 3 months (Mar 2028) | 1,000 | Rework the capsule and the first 5 s of the trailer |
| G4 Alpha (Nov 2028) | 3,000 | Add showcase applications; post more clips |
| G4b + 6 weeks (Feb 2029) | 5,000 | Demo onboarding fix, demo update, streamer push |
| Before Next Fest (Sep 2029) | **7,000** (Popular Upcoming threshold) | Consider holding the Fest for the next one, if the date allows |
| After Next Fest (Oct 2029) | 12,000 | Benchmark: games entering with 1k–9.9k wishlists gained a median 1,006 during the Fest, and those with 10k–99k gained a median 5,215 |
| Launch − 6 weeks | **10,000 floor** | Delay review: move launch to after the next major Steam event and keep marketing |
| Launch | **25,000 goal**, 50,000 stretch | – |

**What 25,000 wishlists might mean.** One source gives a median first-week conversion of about 15–20 % at 5k–40k wishlists. Another, for recent games with Next Fest demos, measured 1.6–5.5 % within the first month. That is **400–5,000 first-week copies** at 25,000 wishlists. The spread is wide, so the plan treats wishlists as a floor signal, not a sales forecast. Either end of that range covers B+.

---

## 11. Team and time estimates

| Discipline | Dev-days (of 585) | Share | Where Claude Code helps most |
|---|---|---|---|
| Systems code and tools | ~142 | 24 % | C# rules core, bots, validators, Shader Graph and Renderer Features, save/Steam plumbing, GameCI. The biggest speed-up |
| Level and encounter design | ~135 | 23 % | Validators, ScriptableObject data tables, bot balance. Feel and layout stay human calls |
| Art (lighting, set dressing, procedural kit, VFX, code-built characters) | ~133 | 23 % | Procedural geometry, shaders, import scripts, the character generator. Composition, grade and character look stay human calls |
| Story, writing, voice direction | ~50 | 9 % | Drafting and consistency checks; the developer owns voice and tone |
| Audio | ~40 | 7 % | FMOD wrapper, procedural ambience and mix tooling |
| Playtests and QA | ~45 | 8 % | Probe tooling, telemetry analysis. Testers are human |
| Marketing and release | ~40 | 7 % | Page copy, press kit, build scripts |
| **Total** | **585** (673 with contingency) | | ≈ 4,700 focused hours, plus ≈ 4 h a week of community work from G3 (≈ 400 h) |

**People besides the developer:** voice actors (about 12 roles), one capsule artist (B+), translators (if not cut), about 100 playtesters, and optionally a composer and sound designer (chapter 08).

**Calendar at other weekly hours** (same 673 dev-days):

| Focused hours a week | Days a week | Weeks | Launch around |
|---|---|---|---|
| ~31 (plan) | 4.4 | 153 | **Nov 2029** |
| ~20 | 2.8 | 240 | mid-2031 |
| ~10 | 1.4 | 480 | 2036; don't plan this. Cut to rung 9 and rethink scope |

---

## 12. Definition of done

| Level | Done means |
|---|---|
| **Phase** | Deliverable merged to `main`. All its A, B and C tests pass in CI (GameCI), with evidence in `evidence/Pnnn/`. H tests run and recorded by a person. No new A or B bugs. Ledger complete (generator version per character; CC BY credits for any free-plan asset). Licence and determinism checks green. Estimate vs actual days logged |
| **Feature** | Taught in play with no text wall. A sound and a visual for each state. Works on keyboard/mouse and gamepad. Survives save/load mid-action. Covered by accessibility settings. Numbers live in one data table (ScriptableObject or the rules core's tables) |
| **Home** | Validator green: every room reachable, every cell mapped, every hazard reachable. Prep stays a decision (no layout best on > 60 % of nights). Bot dawn rates in band. Prediction ≥ 85 % in its spaces. Rest Beat "moved" ≥ 4/7. Art checklist ≥ 9/11. p95 ≤ 16.7 ms on min spec and 40 fps on Deck Low. Subtitles match voice 100 % |
| **Milestone** | Every exit criterion in section 2 passes, with links. Every quality gate from that milestone passes. Re-forecast written. Rollback tag created |
| **Release** | G7 and G8 criteria pass. Store and build review approved. Licence credits exported. Day-7 patch branch open. Crash triage rota for 72 h |

---

## Decisions made

1. **The schedule:** 152 phases and 585 dev-days, at 4.4 days a week plus 15 % contingency. Start 14 Dec 2026; **launch Tue 13 Nov 2029** (unchanged from v1.0).
2. **Engine: Unity 6000.6.12f1 (6.3 LTS fallback), URP, C#** with GameCI, the Unity Test Framework, an engine-free rules assembly, Addressables, Steamworks.NET, FMOD for Unity and Steam Audio. Versions pinned; upgrades only at gates.
3. **P000 comes first:** the sibling Unity project on `claude/project-thread-404h4r` is audited and an adopt / port / restart ADR is written before P001.
4. **Characters are code-built, a planned pipeline, not a hope:** the Blender generator is proved at P011a (before G0) and used at P056, P079a and P126a, with a hand-adjusted MPFB fallback decided in advance (R17). No paid Meshy (canon ruling 9).
5. **Gate order:** G0 Foundation, **G1 Push reads (pivot)**, G2 vertical slice of Home 1, G3 page live, G4 alpha, G4b public demo, G5 beta, G6 Next Fest, G7 RC, G8 launch.
6. **Readability first.** The push is tested blind with three variants before combat, final art or more homes are built. The fallback ladder is fixed now, and keeps first person.
7. **Human tests can't be waived.** No gate closes with an open H test. Claude Code never marks one passed.
8. **Test scheme:** `T-<AREA>-<phase>-<n>`, with kinds A/B/C/H/M. 468 phase tests plus 17 gate tests. v1.0 IDs unchanged; new phases use P000 and letter suffixes.
9. **Cast and order follow ch01**; 29 nights; one Stir meter; 8-way push; Steam Deck Low tier at 800p/40.
10. **Asset budget: B+** (still the user's decision): about $1,500–4,500 for art (characters $0); revisit C at G4 on evidence. Unity Personal ($0) until revenue passes $200k.
11. **Launch shape:** early public demo (Jan 2029), Next Fest in Oct 2029 after beta, launch about 3 weeks later at $19.99. Not an October launch.
12. **Scope:** the 9-rung cut ladder. Rungs 8–9 need the user because they break the 10+ h canon.

## Open questions

1. **Asset budget (canon's open decision).** Is B+ (~$1,500–4,500 for art; ~$6,200–13,600 all-in without translation) acceptable? *Recommendation: yes.*
2. **Adopt the sibling Unity project?** P000 decides on evidence. *Recommendation: adopt its project setup and its six code-made stand-ins as the pipeline's first test cases, re-mapped to ch05's roster (ch11 §11.6) and checked against chapter 06 §13.3; re-port rules code from the greybox if it isn't engine-free.*
3. **Weekly hours.** Is ~31 focused hours a week realistic? At 20 hours, launch moves to about mid-2031. *Recommendation: confirm before G0, so the dates are honest.*
4. **Who signs Steamworks?** Steamworks needs a legal signatory with bank and tax details, plus a company or sole-trader setup. *Recommendation: settle this before G3 (Dec 2027), since the page can't go live without it.*
5. **Localisation at launch.** It is cut rung 1, and translation would cost $12–24k. *Recommendation: English at launch; pick languages from wishlist geography at G5.*
6. **Voice and audio scope.** Chapter 08 plans a full cast, composer and sound designer (roughly $70k–170k); this chapter budgets only a minimal cast. **Resolved by canon v1.2 ruling 12:** chapter 08's **Lean tier** (about 12 roles, key lines only, $2k–6k; the developer makes music and sound) is the recommended plan and fits this budget. Revisit Mid at G2 only if the vertical slice shows voice is the weak point.
7. **Next Fest slot.** If Valve's October 2029 Fest is confirmed, keep it. If not, the choice is the June 2029 Fest (before beta, with a weaker demo) or February 2030 (launch in March 2030). *Recommendation: February 2030 rather than a weaker demo.*
8. **AI disclosure and audience.** Some horror players react badly to AI-made assets. *Recommendation: disclose plainly, keep the capsule and all writing and voice human-made, and say so; measure the reaction at G3.* With code-built characters (ruling 9) the game ships no generative-AI art unless a Meshy free-plan prop is used; the default is to use none, so the survey answer stays "no".
9. **Which Unity version, and when to upgrade.** **Resolved by canon v1.2 ruling 10:** 6000.6.12f1 on the user's PC; 6.3 LTS is the fallback; one planned upgrade window, to 6.7 LTS at G2 (chapters 07 and 09).

---

### Sources (checked 9 December 2026)

- Unity plans and pricing (Personal $200k threshold, optional splash in Unity 6, Pro $2,310/year or $210/month, 5 % rise from 12 Jan 2026, Runtime Fee cancellation FAQ, Enterprise LTS): [Unity pricing updates](https://unity.com/products/pricing-updates)
- Unity Personal manual activation no longer supported: [Unity Discussions](https://discussions.unity.com/t/unity-no-longer-supports-manual-activation-of-personal-licenses/926760). GameCI activation guide: [game.ci](https://game.ci/docs/github/activation)
- Meshy plans, credits and licences (free CC BY 4.0; paid private licence, you own the output; rigging and base animation 0 credits): [Meshy docs](https://docs.meshy.ai/webapp/pricing). Plan prices (Pro $20 / $16 yearly, 1,000 credits; Premium $40; Ultra $100), checked Nov 2026: [3D AI Studio summary](https://www.3daistudio.com/3d-generator-ai-comparison-alternatives-guide/is-meshy-ai-free)
- FMOD free indie licence (< $200k revenue, budget cap $500k at launch in 2020): [Game Developer](https://www.gamedeveloper.com/audio/small-developers-and-creators-can-now-use-fmod-studio-for-free); current terms: [fmod.com/licensing](https://fmod.com/licensing)
- Steam Next Fest June 2027 rules and dates: [Steamworks](https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest/june_2027). February 2027 cancellation: [GGRecon](https://www.ggrecon.com/articles/steam-next-fest-february-2027-cancelled/), [Steamworks Feb 2027](https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest/feb_2027)
- Steam Direct fee: [Steamworks](https://partner.steamgames.com/doc/gettingstarted/appfee?l=english). Revenue share tiers and the 24 % effective cut: [GameDiscoverCo](https://newsletter.gamediscover.co/p/revealed-the-numbers-behind-steams)
- Next Fest wishlist benchmarks: [How To Market A Game](https://howtomarketagame.com/2025/03/26/benchmarks-how-many-wishlists-can-i-get-from-steam-next-fest/). Wishlist targets and first-week conversion: [presskit.gg](https://presskit.gg/field-guides/how-many-wishlists-to-launch). Conversion for Next Fest demo games: [Alinea Analytics](https://alineaanalytics.substack.com/p/wishlist-to-buyer-conversions-for)
- Psychological horror niche data: [Steam Page Analyzer](https://www.steampageanalyzer.com/niches/psychological-horror). Horror launch months: [How To Market A Game](https://howtomarketagame.com/2026/09/08/horror-games-dont-need-to-launch-in-october/)
- Megascans free again (Fab Standard License): [Digital Production](https://digitalproduction.com/2026/11/13/quixel-megascans-free-again). Example paid pack ($99.99): [Unity Asset Store](https://marketplace.unity.com/packages/3d/environments/fantasy/polygon-horror-mansion-low-poly-3d-art-by-synty-213346). CC0 sources: [Poly Haven licence](https://polyhaven.com/license)
- Freelance rates: environment artists $30–80/h and senior $80–150/h ([Skyroid](https://skyroidwebsite.vercel.app/insights/game-environment-art-cost-pricing-guide)); 3D artists $25–40/h on [Upwork](https://www.upwork.com/hire/3d-artists/cost/); environment concept sketches $250–1,000+ ([RocketBrush](https://rocketbrush.com/blog/environment-concept-art-cost-a-comprehensive-guide))
- Format reference: ELSEWHERE Master Development Pack v2.1 (150-phase roadmap, 720 tests) and its `12_QUALITY_GATES.md`
- Not re-verified for v1.1 and marked as such in the text: Unity LTS support length for non-Enterprise plans ("about two years"), the current FMOD budget cap, Steam Deck and CI costs (estimates)
