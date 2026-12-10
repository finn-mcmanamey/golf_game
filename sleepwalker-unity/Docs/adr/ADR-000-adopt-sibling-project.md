# ADR-000: Adopt the sibling Unity project (phase P000)

**Status:** accepted · 9 Dec 2026 · decided by Claude overnight under "take the recommended option" (see DECISIONS.md).

## Decision

**Adopt.** `sleepwalker-unity/` becomes the Sleepwalker Unity project. P001–P012 conform it in place; nothing is restarted.

## Evidence (tests from 10b, P000)

| Test | Result |
|---|---|
| `T-BLD-000-1` A: opens and builds a Windows x64 player in batch mode | **Pass.** Unity 6000.6.12f1 (the canon v1.2 pin), URP 17.6. `NightSceneBuilder.BuildFromCli` builds `Builds/Windows/Sleepwalker.exe` with 0 errors. The player runs at 99–100 fps at 1600×900 on Iris Xe (DevShot perf line). Backend is Mono for now; IL2CPP moves to P001/P002 |
| `T-SIM-000-2` A: greybox golden cases | **Pass, 15/15 (100 %).** `Tests/GreyboxGoldenTests.cs` ports the greybox (`elsewhere/test/sleepwalker.test.mjs`, branch `claude/project-thread-phrhoq`): same map and doors, wall/rug/hazard, a bed always 1–4 steps from a hazard with every door locked, plus 12 single pushes covering each hazard and blocker. The whole EditMode suite is 27/27 |
| `T-ART-000-3` M: every Meshy character has a ledger row or is marked | **Marked.** All six characters (Sleeper, Theo, Mite, Lodger, Reacher, Bailiff) were **code-built in Blender** by the project's character generator (commit 5e7ee62's import; generator in the project files under `sleepwalker/characters/src/`), not by Meshy (canon v1.2 ruling 9). They get ledger rows as "own work" in P001. No Meshy asset is in the project |
| `T-BLD-000-4` M: ADR with days saved | This file. See the estimate below |

## What already conforms

- `Sleepwalker.Rules` assembly with `noEngineReferences: true`, unit-tested, deterministic (mulberry32, same as the greybox).
- Force Text serialisation (`m_SerializationMode: 2`), Visible Meta Files, every asset has a `.meta`, and the editor is pinned in `ProjectVersion.txt`.
- Input System, URP, UI Toolkit HUD, Sleeper animated from rules state with root motion off.
- Batch build and test from the command line.

## Gaps, and the phase that closes each

| Gap | Phase |
|---|---|
| Rules use `float` in `Rng.Next`, `Snap` and `NightPlan`; ch09 wants integer and fixed-point maths | P003 / P004 |
| 4-way `Snap` → 8-way `snap8` with axis bias (`DIAG_RATIO` 5206/10000) and no corner cutting | P003 |
| Rules tick on `Time.deltaTime` in `NightDirector`; need our own 60 Hz clock and named RNG streams | P004 |
| No input tape, state hash, bot harness or `dotnet test` project | P005 / P006 |
| No `.gitattributes`, licence ledger, `build_info.json` or version stamp | P001 / P002 |
| No CI workflow (and no credentials to push one tonight) | P002 |
| Settings lack FOV, head-bob toggle (default off) and camera shake; no rebinding | P007 / P008 |
| Progress is in PlayerPrefs, not a versioned atomic save | P009 |
| No debug overlay or telemetry | P010 |
| Namespace `Sleepwalker` and type `Tile` vs ch09's `Sleepwalker.Rules` / `Cell` | Kept on purpose: renaming touches every file for no player benefit. Revisit at G0 |

## Days

The pack budgets 35 dev-days for P000–P012. Adopting saves about **6–8 days**: P001 mostly done, P007 half done, and the scene/HUD/feel work already exists. Re-forecast at G0 from actual days, as section 1 of chapter 10 says.

## Version note

Chapter 07 and chapter 09 still name Unity 6.3 LTS. Canon v1.2 and chapter 11 name **6000.6.12f1**, which is what's installed. The canon wins, and 6000.6 is the pin.
