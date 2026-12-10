# Sleepwalker (Unity): how to work in this folder

The repo-root `CLAUDE.md` describes the golf game (Voxel Links). Its build steps, file layout and npm commands
**do not apply here**. This folder is a separate Unity 6 project (6000.6.12f1, URP, Input System).

## Six rules (pack ch09)

1. **Scored logic lives in `Sleepwalker.Rules`** (pure C#, `noEngineReferences`), in whole numbers on 60 Hz ticks.
   MonoBehaviours only read rules state and draw it. Never `Time.deltaTime`, `UnityEngine.Random` or floats in rules.
2. **Same seed, same night.** Randomness comes from `Rng` (mulberry32) seeded per night. Never change what an old
   rules version does: bump `HouseSim.RulesVersion` and keep old tapes refusing cleanly.
3. **Every rule change has a test** in `Assets/Sleepwalker/Tests` (EditMode). Run them with `tools/pc/run_tests.ps1`.
4. **Input goes through `Runtime/Controls.cs`.** No `Keyboard.current` / `Mouse.current` anywhere else.
5. **Every file has a row in `LEDGER.csv`** (source and licence). `tools/ledger_add_missing.ps1` adds own-work rows.
6. **Saves go through `Saves/SaveStore.cs`** (versioned, atomic). No new PlayerPrefs keys for progress.

## Commands

| What | Command |
|---|---|
| Tests | `powershell -File tools/pc/run_tests.ps1` |
| Build the player | `unity run . -- -executeMethod Sleepwalker.EditorTools.NightSceneBuilder.BuildFromCli -logFile Logs/build.log` |
| The build | `Builds/Windows/Sleepwalker.exe` |

## Working rules

- One roadmap item at a time (pack `Docs/pack/14_unity_build_plan.md`), tests first, a local commit per green item.
- The person who owns this project does not run git. Never ask them to; explain what changed in plain words.
- Choices made without them go in `Docs/DECISIONS.md`; overnight results in `Docs/MORNING.md`.
- Never mark a human playtest as passed: write "awaiting playtest".
