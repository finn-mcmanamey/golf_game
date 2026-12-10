# 09 · Technical architecture

**Chapter owner:** architecture. **Status:** v1.1, 9 Dec 2026. **Binding canon:** `00_CANON.md` v1.2 (consistency pass in chapter 13).
**Engine:** Unity **6000.6.12f1** (the editor on the user's PC, canon ruling 10; **6.3 LTS is the fallback**), URP, C#. Characters are **code-built in Blender plus CC0** (ruling 9); their spec is **chapter 11**, which supersedes the sibling draft `characters/13_characters_animation.md` where they differ.

> **Changes in v1.4: bodyguard rule (2026-12-10).** Canon ruling 18: nightmares go for the Sleeper; one that reaches her shoves her; hits on Theo only hurt Theo.
> Updated: §6's worked event (the slam's direction is from its centre through **her**; contact tests Theo's circle first, then her; dash i-frames protect only Theo), the dream-mapping question and test name,
> navigation (a flow field from her cell for pursuers, one from Theo's for hunters and aggro), the fairness invariants (plus `HitsOnTheoNeverMoveHer`), the telemetry line (intercepts), and §18.2's bots
> (fighter becomes **guard**; a **dodge-only** bot shows dodging alone loses her). Appendix A's Godot sketches stay as they were (superseded, historical). ch02 §14 holds the rules pseudocode.

## Changes in v1.1

- **Engine moved from Godot 4 to Unity 6 URP.** Every section is rewritten for Unity. The Godot sketches are kept, marked superseded, in Appendix A.
- **The rules core is now a pure C# assembly** (`Sleepwalker.Rules`, `noEngineReferences: true`). The same `.cs` files also build under plain `dotnet`, so CI tests the rules **without Unity and without a Unity licence**. The new C# core was compiled and **run here: 25/25 tests pass** (18 new, plus the sibling project's 7 `HouseTests`).
- **Canon rulings applied:** 0.8 m real cells and a ×2 dream; **8-way pushes with a cardinal bias** (`Snap8`, replaces v1.0's 4-way snap); the **Stir** wake meter; nights of 3–5 dream hours with **chime checkpoints**; nights per home 3,3,4,4,4,4,4,3; quality tiers; FMOD behind an `Audio` wrapper; Steamworks.NET.
- **New sections:** the Meshy character pipeline and the Animator contract (§11), the audio wrapper (§14), and a list of where the sibling Unity project disagrees with this chapter (§21).
- **Diagrams:** all six v1.0 diagrams named Godot or old numbers and were regenerated. Two are new: the assembly map and the Meshy pipeline. Scripts: `src/09/diagrams/`.
- **Tested code** for this chapter is in `pack/src/09/` (rules core, save codec, tests, `.csproj` files, purity lint), laid out to drop into `sleepwalker-unity/`.

## Decisions at a glance

| # | Decision | Why |
|---|---|---|
| 1 | **Unity 6000.6.12f1** (the user's installed editor), URP, Windows x64. **Fallback: 6.3 LTS (`6000.3.x`)** if a 6.6 bug blocks us. One planned upgrade to the next LTS (6.7) once it has a few patches and before Home 2 production. | Canon ruling 10. 6.6 is a Supported Update release with shorter support than 6.3 LTS (to December 2027), which makes the 6.7 LTS move more important. 6.7 was still in beta in December 2026. |
| 2 | The **rules core** is the assembly `Sleepwalker.Rules`: plain C#, no `UnityEngine`, **integers only**, own RNG (mulberry32), **fixed 60 Hz** ticks. | Replays, checkpoints, bots and CI must give the same answer on every PC. |
| 3 | **The same rules files compile twice**: in Unity, and in `dotnet/*.csproj` (C# 9, .NET Standard 2.1, NUnit 3). | CI tests the core in about a minute with no Unity licence; Claude can run the tests in a cloud session. |
| 4 | **Presentation reads, never writes.** One MonoBehaviour, `NightRunner`, steps the core with its own accumulator. `Time.timeScale`, PhysX and NavMesh never touch rules. | The greybox split (`rules.ts` vs `main.ts`), kept. |
| 5 | **Content:** rules data are **text files** (`house.txt`, `*.json`) that both Unity and `dotnet` can read. **ScriptableObjects** (`HomeAsset`, `EnemyAsset`, `PrepAsset`, `TuneAsset`) hold art, audio and a link to the rules text. | Diff-able, validated in CI, editable by Claude. |
| 6 | **No Addressables at first.** One scene per home (real + dream, loaded additively), direct references. Revisit only on a measured trigger (§7.4). | Less build machinery for a solo developer. |
| 7 | **Pushes:** `Snap8` with `DIAG_RATIO` 0.5206 (integer test), quarter-turn dream zones, no corner cutting, rugs and beds catch, slippery floors add a step. | Canon ruling 2, chapter 02 §14.5. Tested. |
| 8 | **Stir** lives in the rules as an integer (`Stir × 60`), 3 HUD pips, wake at 100. | Canon ruling 4. Tested: clustered slams wake, spread ones do not. |
| 9 | **Characters:** code-built in the Blender generator (`characters/src/`, plus CC0) → Blender detail → FBX → Unity (Humanoid where the rig allows, else Generic) → one base Animator + an Override Controller per enemy. **Animator triggers are driven by rules events; animation events never drive rules.** | Chapter 11 contract; canon ruling 9. Keeps replays exact even if an animation changes. |
| 10 | **Saves:** 3 slots, autosave at dusk and dawn in a ring of 3, last-good backup, versioned gzip JSON envelope, forward-only migrations, **mid-night resume at the last chime by replaying saved inputs**. | Long nights (10–15 min) need checkpoints; determinism makes them cheap. Codec tested. |
| 11 | **Input System** actions asset, full rebinding saved as JSON overrides, input sampled once per tick into a 40-bit `InputFrame`. | Replays are just input lists. |
| 12 | **Audio:** `IAudio` wrapper, FMOD for Unity + Steam Audio behind it, a silent `NullAudio` for tests. | Canon ruling 7. The game never calls FMOD directly. |
| 13 | **Steam:** Steamworks.NET in its own assembly, no-op when Steam is absent; achievements from events only; Steam Auto-Cloud for saves. | Canon. Headless tests and DRM-free builds run without Steam. |
| 14 | **CI/CD on GitHub Actions + GameCI:** `dotnet` rules job on every push; Unity tests and a Windows build on pull requests and tags; tags make a signed (optional) installer, a GitHub Release with a stable link, and a Steam upload to an `internal` branch. | One developer, no build machine, one-click install. |
| 15 | **Telemetry and crash data are opt-in and local** unless the player presses "Send report". Optional crash upload: Unity Diagnostics or Sentry, decided before the first external beta. | Small legal footprint, still reproducible crashes (replay breadcrumbs). |
| 16 | **Mods are data-only** (JSON + images + audio). Never load DLLs, AssetBundles or scenes from mods. | Loading a stranger's code or serialized Unity objects is unsafe. |
| 17 | The **three.js greybox stays as the mechanic lab**; a shared JSON fixture proves the lab and the C# rules agree. | Mechanic ideas still take minutes to test in the browser. |

---

## 1. Starting point

### 1.1 What already exists

| Piece | Where | What it gives the real game |
|---|---|---|
| three.js greybox rules | `elsewhere/src/sleepwalker/rules.ts` | Pure, seeded (mulberry32), 60 Hz. Push, rug, hazard, drift, lucidity, enemies, schedule. "The renderer reads this state and never writes it." |
| Greybox bot table | `test/sleepwalker.test.mjs` | `idle 0/60, fighter 12/60, fighter+prep 54/60 {dawn: 54, stairs: 6}`. Becomes the bot gates (§18.2). |
| Greybox saves | `src/saves.ts` | Version, migrate, validate, refuse newer, keep last good. Ported to `SaveCodec` (§13). |
| **Sibling Unity project** | branch `claude/project-thread-404h4r`, folder `sleepwalker-unity/` (commit `5e7ee62`) | A playable Unity greybox: `Rules/House.cs` (pure, asmdef `Sleepwalker.Rules` with `noEngineReferences: true`), `Runtime/` (`NightDirector`, `DreamPlayer`, `Nightmare`, `SleeperView`, `CharacterRig`, `Grid`, `Tune`), `Editor/` (`NightSceneBuilder` builds the level from the map; `MeshyImport` wires FBX takes to an Animator), `Tests/HouseTests.cs`, and six code-built FBX characters. |
| Character spec | **Chapter 11** (`pack/11_characters_and_animation.md`); the sibling draft `sleepwalker/characters/13_characters_animation.md` is superseded where they differ (canon ruling 9) | Clip names, the telegraph / active / recovery contract, Animator parameters, the code-built pipeline. Generator: `sleepwalker/characters/src/`. |
| Godot sketches (v1.0) | Appendix A | Superseded. Their C# equivalents are in §5, §13 and `src/09/`. |

**This chapter builds on the sibling project, not beside it.** Its folder layout, assembly names (`Sleepwalker.Rules`, `Sleepwalker`, `Sleepwalker.Editor`, `Sleepwalker.Tests`), Meshy importer and "root motion off, gameplay moves bodies" rule are kept. Where it differs from canon or from this chapter, §21 lists the change and the migration step.

### 1.2 Proof that the plan works today

I installed the .NET 8 SDK (`apt-get install dotnet-sdk-8.0`, version 8.0.134) in this cloud session and built the files in `src/09/` together with the sibling's `House.cs` and `HouseTests.cs`:

```
$ dotnet test dotnet/Tests/Sleepwalker.Rules.Tests.csproj
Passed!  - Failed: 0, Passed: 25, Skipped: 0, Total: 25, Duration: 101 ms
```

- The C# `SwRng` gives **bit-identical** values to the greybox's mulberry32 from seed 7919: `2963954777, 3185336596, 1619560377, 3470510072` (checked against the JavaScript with Node).
- The sibling's 7 Unity EditMode tests pass unchanged under `dotnet test`. So the "two runners, one test file" idea already works on the code that exists.
- Speed, measured (Release build): **22.5 million rules ticks a second** for the Sleeper, drift, Stir and the clock (200 four-hour nights in 0.38 s). Enemies will cost more; the budget in §18.2 assumes 50× slower and still fits.
- What was **not** run: anything that needs the Unity editor (the `NightRunner` bridge, Animator wiring, GameCI workflows, FMOD, Steamworks.NET). Those sketches are marked *untested*.

---

## 2. Versions to pin

Keep these in `versions.env` at the repository root, next to `ProjectSettings/ProjectVersion.txt` (which GameCI reads to pick the editor).

| Tool | Pin | Notes (checked 9 Dec 2026) |
|---|---|---|
| Unity Editor | **`6000.6.12f1`** (canon ruling 10; fallback **6.3 LTS, `6000.3.x`**) | `ProjectVersion.txt` pins it. 6.6 is a Supported Update release. 6.3 LTS shipped 4 Dec 2025 with two years of support (to Dec 2027). 6.0 LTS support ended Oct 2026. Unity's roadmap runs quarterly updates "through 6.7 LTS in 2026"; `6000.7.0b8` was still a beta when checked. |
| URP | the version bundled with the editor | Never pin a URP that the editor didn't ship with. |
| Input System | the verified 1.x for the editor | `com.unity.inputsystem`. |
| Unity Test Framework | built into the editor | 1.5.1 (Feb 2025) moved it into Unity's source as an embedded package. It is NUnit **3**. |
| Newtonsoft JSON | `com.unity.nuget.newtonsoft-json` 3.2.x (Json.NET 13) | `dotnet` side pins `Newtonsoft.Json` 13.0.3. Same major. |
| Localization | `com.unity.localization` (verified 1.x) | String tables, Smart Strings, pseudo-locale, CSV import/export. |
| Cinemachine | `com.unity.cinemachine` 3.x | First-person camera rig, shakes, peek blends. |
| Steamworks.NET | newest upstream release; **2025.163.0** (Steamworks SDK 1.63, 24 Dec 2025) was the newest Unity release seen | Install by git URL `https://github.com/rlabrecque/Steamworks.NET.git?path=/com.rlabrecque.steamworks.net#<tag>`. The NuGet `Steamworks.NET.AnyCPU 2026.165.3` (SDK 1.65) says it is **not** for Unity. |
| FMOD for Unity | 2.03.x (vendored in `Assets/Plugins/FMOD`) | Indie licence, see §2.1. |
| Steam Audio | 4.x Unity + FMOD plugin | Canon ruling 7. Chapter 08 owns the setup. |
| GameCI | `game-ci/unity-test-runner@v4`, `game-ci/unity-builder@v4` | Check for a newer major at start. |
| steamcmd action | `game-ci/steam-deploy@v3` | Wraps `steamcmd`. |
| .NET SDK (CI and cloud sessions) | 8.0 LTS | `actions/setup-dotnet@v4`; `apt-get install dotnet-sdk-8.0` on Ubuntu 24.04. |
| NUnit (dotnet side) | **3.14.0** | Not 4: NUnit 4 moved `Assert.AreEqual` to `ClassicAssert`, and Unity's runner is NUnit 3. |
| Inno Setup | 6.x | Installer for the downloadable build. |
| Sentry Unity SDK | only if crash upload is approved | Native Windows crashes through Crashpad; ships `crashpad_handler.exe` beside the player. |

### 2.1 Licences and costs that affect the architecture

| Item | Terms (as checked) | What it means here |
|---|---|---|
| Unity Personal | Free while revenue and funding are under **US$200,000** in the last 12 months. The **Runtime Fee was cancelled** (12 Sep 2024). The "Made with Unity" splash is **optional** for Unity 6 Personal games. | No engine cost until the game earns well. Pro is about US$2,200 a year (chapter 07). |
| Unity in CI | GameCI needs a Personal licence file (`.ulf`) plus the account email and password as secrets. Manual `.alf` activation for Personal stopped working in 2023; the `.ulf` comes from activating in Unity Hub. | The `dotnet` rules job needs none of this. Unity jobs do, and they are the ones that can break if Unity changes activation (§19.4). |
| FMOD Indie | Free while yearly revenue is under US$200k and the development budget is under US$500k. Register the project with FMOD and follow the EULA's credit rule. | Fits the solo budget. Re-check the EULA before launch. |
| Meshy (optional) | **No paid plan** (canon ruling 9). **Free plan:** models are CC BY 4.0: commercial use allowed with credit to Meshy; the Rigging API refuses free-plan calls (HTTP 402). | The pipeline (§11) runs on the code-built generator. Any CC BY asset gets a `CREDITS.md` line. |
| Steam Direct | US$100 per app, recouped after US$1,000 adjusted gross. First titles wait 30 days; store page "coming soon" for 2 weeks. | Start onboarding 8 weeks before release (chapter 10). |

---

## 3. Repository and project layout

**Today** the Unity project is a folder, `sleepwalker-unity/`, inside the `golf_game` repository. That works, but the golf game's own `CLAUDE.md` rules (npm build, `src/js/` slices) do not apply to it and will confuse an assistant. **Recommendation:** split it into its own repository (`git subtree split` keeps its history) before the Home 1 vertical slice. Until then, every path below is relative to `sleepwalker-unity/`, and the workflows live in the repo root `.github/workflows/` with `paths: [sleepwalker-unity/**]` filters (Open question 1).

```
sleepwalker-unity/
├─ Assets/
│  ├─ Sleepwalker/
│  │  ├─ Rules/                  Sleepwalker.Rules.asmdef  (noEngineReferences: true)   ← exists
│  │  │  ├─ Core/                Math.cs (Cell, Fix.Snap8, SwRng, Fnv)                   ← src/09
│  │  │  ├─ Content/             HouseMap.cs, DreamZone, Prep, loaders for house.txt + json ← src/09 (loaders: to do)
│  │  │  ├─ Night/               NightSim.cs (push, Stir, drift, clock, hash), Replay     ← src/09
│  │  │  ├─ Dreamer/  Enemies/  Director/   DreamerSim, EnemyBrains, RulesDirector       ← port step 3
│  │  │  └─ House.cs             the sibling's first rules file; folds into the above (§21)
│  │  ├─ Rules.Bots/             Sleepwalker.Rules.Bots.asmdef (noEngineReferences): bots + gates
│  │  ├─ Saves/                  Sleepwalker.Saves.asmdef (noEngineReferences, Newtonsoft) ← src/09
│  │  ├─ Runtime/                Sleepwalker.asmdef                                        ← exists
│  │  │  ├─ Bridge/              NightRunner, InputRouter, SnapshotBuffer, ReplayRecorder
│  │  │  ├─ Views/               EnemyView, SleeperView, GhostHouse, Tether, PushNotches
│  │  │  ├─ Player/              PlayerRig (camera, FP arms; follows the sim)
│  │  │  ├─ UI/                  UI Toolkit documents (HUD, menus, rebinding)
│  │  │  ├─ Audio/               IAudio, FmodAudio, NullAudio, AudioDirector
│  │  │  └─ Services/            Game, SaveService, Settings, Loc, Telemetry, Crash, Mods
│  │  ├─ Steam/                  Sleepwalker.Steam.asmdef  (Steamworks.NET wrapper)
│  │  ├─ Editor/                 Sleepwalker.Editor.asmdef: NightSceneBuilder, MeshyAnimators.cs (MeshyImport),  ← exists
│  │  │                          ContentValidators, DreamGridBaker, BuildScripts
│  │  ├─ Tests/
│  │  │  ├─ EditMode/            Sleepwalker.Tests.asmdef (pure NUnit 3: Rules, Saves, Bots) ← exists as Tests/
│  │  │  └─ PlayMode/            Sleepwalker.Tests.PlayMode.asmdef (scenes, Animator audit, shots, perf)
│  │  ├─ Characters/<Name>/      <Name>.fbx, .controller, .prefab   (Git LFS)                ← exists
│  │  ├─ Content/
│  │  │  ├─ Shared/              TuneAsset.asset + Rules/tune.json, Enemies/<id>.json + <id>.asset
│  │  │  └─ Homes/H01_Unsent/    HomeAsset.asset
│  │  │     ├─ Rules/            house.txt, home.json, zones.json, nights.json, bot_gates.json, dream_overlay.txt
│  │  │     ├─ Scenes/           H01_Real.unity, H01_Dream.unity
│  │  │     └─ Art/  Audio/      (Git LFS)
│  │  ├─ Scenes/                 Boot.unity, Title.unity, WakingHour.unity, Night.unity
│  │  └─ Localization/           string table collections (+ CSV source in /loc)
│  ├─ Plugins/FMOD/              FMOD for Unity (vendored, pinned)
│  └─ StreamingAssets/           FMOD banks (built by the developer, Git LFS)
├─ Packages/manifest.json, packages-lock.json      COMMIT (pins every package)
├─ ProjectSettings/                                COMMIT (ProjectVersion.txt pins the editor)
├─ dotnet/                       Directory.Build.props, Rules/, Saves/, Bots/, Tests/ (.csproj only)  ← src/09
├─ fmod/Sleepwalker.fspro        FMOD Studio project (sources; banks go to StreamingAssets)
├─ loc/strings.csv               the human-edited source for string tables
├─ tools/ci/                     lint_rules.sh (src/09), diff_shots.py, perf_report.py, steam_loc.py
├─ tools/blender/                the character generator (rig.py, cast.py, moves.py, build.py; ch11 §11.1), detail_checks.py
├─ installer/sleepwalker.iss     Inno Setup script
├─ steam/                        app_build.vdf, depot_build.vdf templates
├─ lab/                          the three.js greybox (moved here when the repo splits)
├─ CLAUDE.md  README.md  versions.env  .gitattributes  .gitignore
```

**Project settings that matter for a text-first, AI-assisted workflow:**
- Editor → Asset Serialization **Force Text**; Version Control **Visible Meta Files**; **commit every `.meta` file**. Without them, asset GUIDs change per machine and every prefab and scene reference breaks.
- `.gitattributes`: LFS for `*.fbx *.glb *.png *.tga *.psd *.exr *.wav *.ogg *.bank *.blend`; `*.unity *.prefab *.asset *.controller *.anim merge=unityyamlmerge eol=lf`.
- `.gitignore`: add `dotnet/**/bin/`, `dotnet/**/obj/`, `Raw/` (the sibling's file already ignores `Library/`, `Temp/`, `Builds/`).

### 3.1 Assemblies

![Unity assemblies and their references, with the engine wall between presentation and the pure C# rules](img/09_unity_assemblies.jpg)
*Rules, Bots and Saves sit below the engine wall: they cannot see UnityEngine, and `dotnet/` compiles the same files.*

| Assembly (asmdef) | Folder | References | Platforms | Exists? |
|---|---|---|---|---|
| `Sleepwalker.Rules` | `Rules/` | none (`noEngineReferences: true`) | all | yes |
| `Sleepwalker.Rules.Bots` | `Rules.Bots/` | Rules | all | new |
| `Sleepwalker.Saves` | `Saves/` | `Newtonsoft.Json.dll` (precompiled) | all | new (`src/09`) |
| `Sleepwalker` | `Runtime/` | Rules, Saves, Unity.InputSystem, URP, Cinemachine, Localization, FMODUnity | all | yes (refs Rules + InputSystem today) |
| `Sleepwalker.Steam` | `Steam/` | Sleepwalker, `com.rlabrecque.steamworks.net` | Windows, Editor | new |
| `Sleepwalker.Editor` | `Editor/` | Rules, Sleepwalker, URP | Editor | yes |
| `Sleepwalker.Tests` | `Tests/EditMode/` | Rules, Saves, Bots, `nunit.framework.dll`, `Newtonsoft.Json.dll` | Editor | yes (refs Rules) |
| `Sleepwalker.Tests.PlayMode` | `Tests/PlayMode/` | Sleepwalker, UnityEngine.TestRunner | all | new |

The `dotnet/` projects glob the files of the four pure assemblies:

```xml
<!-- dotnet/Directory.Build.props: match what Unity 6 compiles (C# 9, .NET Standard 2.1) -->
<PropertyGroup>
  <LangVersion>9.0</LangVersion> <Nullable>disable</Nullable> <ImplicitUsings>disable</ImplicitUsings>
  <TreatWarningsAsErrors>true</TreatWarningsAsErrors> <EnableDefaultCompileItems>false</EnableDefaultCompileItems>
</PropertyGroup>

<!-- dotnet/Rules/Sleepwalker.Rules.csproj -->
<PropertyGroup><TargetFramework>netstandard2.1</TargetFramework></PropertyGroup>
<ItemGroup><Compile Include="../../Assets/Sleepwalker/Rules/**/*.cs" /></ItemGroup>
```

Each project sits in its own folder (`dotnet/Rules/`, `dotnet/Saves/`, `dotnet/Tests/`): two `.csproj` files in one folder share an `obj/` and fail to restore (found while testing this).

### 3.2 Naming

| Thing | Rule | Example |
|---|---|---|
| C# types, methods, public fields | `PascalCase` | `NightSim`, `PushFromDream` |
| Private fields, locals | `camelCase` | `driftT`, `accumulator` |
| Namespaces | `Sleepwalker.<Assembly>` | `Sleepwalker.Rules`, `Sleepwalker.Saves` |
| Homes | `H0N_<Slug>`, N = campaign order (ch01) | `H01_Unsent`, `H02_LastOrders`, `H08_Home` |
| Content ids (json) | `snake_case`, unique per home | `"wardrobe"`, `"rug"`, `"single_bed"` |
| Loc keys | `UPPER_SNAKE` with an area prefix | `ENEMY_WARDROBE`, `SUB_FLOORBOARD_CREAK`, `CLUE_H01_N1` |
| Rules units | suffix them | `windupTicks`, `stirQ`, `posQ10`, `cellMm` |
| Animator | params `Speed`, triggers `Telegraph Attack Hit Stagger Die`; clips `idle`, `<move>_telegraph/_active/_recovery` | ch11 |
| Branches | `feature/…`, `fix/…`, `experiment/…` | `feature/h01-wardrobe` |

`CLAUDE.md` in `sleepwalker-unity/` repeats the six rules the assistant must never break:
1. `Rules/`, `Rules.Bots/` and `Saves/` never reference UnityEngine, floats, `System.Random` or clocks (`tools/ci/lint_rules.sh`).
2. Old `rules_version`s never change behaviour; golden replays must keep their hashes.
3. Every content change passes the validators.
4. Presentation never writes sim state; Animator and animation events never call rules.
5. `dotnet test` passes before any commit; commit `.meta` files with their assets.
6. Never commit `Library/`, `Builds/`, `dotnet/**/bin|obj`, or a Unity licence file.

---

## 4. Runtime architecture

![Runtime layers for Unity: presentation, bridge, rules core and content, with services and tests beside them](img/09_architecture_layers.jpg)
*Four layers. Data flows only along the arrows; the rules core sees content and input frames, nothing else.*

### 4.1 Layers

| Layer | Holds | May use | Must not use |
|---|---|---|---|
| **Rules core** (`Sleepwalker.Rules`) | the night (Theo, the Sleeper, enemies, Rules Director), run state between nights, replays | `int`, `long`, `uint`, arrays, `List<T>`, `Cell`, `Fix`, `SwRng`, `Fnv`, rules defs (read-only) | `UnityEngine`, `float`, `double`, `Math.Sin/Sqrt/Pow…`, `System.Random`, `DateTime`, threads, iterating a `HashSet`/`Dictionary` to decide an outcome |
| **Content** | rules text (`house.txt`, `*.json`) + ScriptableObjects | serialized fields | runtime state (assets are shared; never write to them in Play mode) |
| **Bridge** (`Runtime/Bridge`) | `NightRunner`, `InputRouter`, snapshots, replay recorder | everything | changing rules state except through `Step(input)` |
| **Presentation** (`Runtime/Views`, `UI`, `Audio`, `Player`) | scenes, VFX, Animator, camera, audio, UI | everything visual; `UnityEngine.Random` for atmosphere | writing to the sim |
| **Services** (`Runtime/Services`, `Steam`) | saves, settings, input bindings, loc, Steam, telemetry, crash, mods | OS and platform APIs | calling into `Rules` directly (they go through `Game`) |

Two guards enforce the rules column: the asmdef flag `noEngineReferences` (Unity refuses to compile a `using UnityEngine` there) and `tools/ci/lint_rules.sh`, which greps the pure folders for the banned words. Run on today's sibling code, the lint **fails on two lines** of `House.cs` (`Snap(float dx, float dy)` and `float Next()`), which is exactly what it is for (§21). It passes on `src/09`.

### 4.2 Scenes

![Unity scene layout during a night: Boot services on the left, the night shell and the home's dream scene on the right](img/09_scene_tree.jpg)
*Boot services live all session. A night loads the shared `Night.unity` shell plus the home's real and dream scenes additively.*

| Scene | Loaded | Holds |
|---|---|---|
| `Boot.unity` | once, first in the build | `Game`, `SimEvents`, `SaveService`, `Settings`, `InputRouter`, `Loc`, `SteamService`, `Audio`, `Crash`, `Telemetry`, `Mods` (all `DontDestroyOnLoad`) |
| `Title.unity` | menus | title, slots, settings, rebinding |
| `WakingHour.unity` + `H0N_Real.unity` | each day | the real house in daylight, prep placement, household (ch03) |
| `Night.unity` + `H0N_Dream.unity` + `H0N_Real.unity` | each night | `NightRunner`, player rig, ghost house, Tether, HUD; the dream art; the real house (hidden layer) for **peeking** |

Loading the real house during the night means peeking is a camera and layer switch, not a scene load. The houses are small (16 × 11 cells in the greybox), so memory allows it. Lighting uses baked lightmaps and Adaptive Probe Volumes with a day and a night lighting scenario (canon ruling 6; chapter 07 owns the details).

### 4.3 The bridge: the one place where time happens

The sibling's `NightDirector` advances the night with `Time.deltaTime` and makes hitstop by setting `Time.timeScale = 0.05`. That slows the night clock and makes outcomes depend on frame rate. The bridge replaces it with its own accumulator on **unscaled** time:
- The **Slow dream** assist (75%) only changes how many ticks run per real second, never what a tick does.
- **Hitstop is counted in ticks inside the rules** (chapter 02 §14.3), so it replays too. Presentation may also slow its own animations for feel.
- Input System is set to *Process Events In Dynamic Update*, and `InputRouter.SampleFrame()` reads the actions once per tick. Mouse deltas between ticks add up into the yaw.

*Sketch (untested: needs the Unity editor):*

```csharp
// Bridge: owns the NightSim, feeds it one InputFrame per tick, fans events out. The only writer of sim state.
public sealed class NightRunner : MonoBehaviour
{
    const double TickSeconds = 1.0 / 60.0;
    public NightSim Sim { get; private set; }
    public float Speed = 1f;                       // Slow dream assist sets 0.75. Rules never see it.
    public event Action<SimEvent> SimEvent;        // views, Animator triggers, audio, subtitles, rumble, telemetry
    readonly Replay replay = new Replay();
    double accumulator;

    public void Begin(NightSim sim, Replay header) { Sim = sim; replay.Inputs.Clear(); accumulator = 0; /* copy header */ }

    void Update()
    {
        if (Sim == null || Sim.Outcome != Outcome.None || Game.Paused) return;
        accumulator += Math.Min(Time.unscaledDeltaTime, 0.1) * Speed;   // a hitch never runs more than 6 ticks at once
        while (accumulator >= TickSeconds && Sim.Outcome == Outcome.None)
        {
            accumulator -= TickSeconds;
            var frame = InputRouter.SampleFrame();                      // quantised: move, yaw (binary angle), buttons
            replay.Inputs.Add(frame.Pack());
            Sim.Step(frame);
            foreach (var e in Sim.Events) SimEvent?.Invoke(e);
            if (Sim.Events.Exists(e => e.Kind == EventKind.Chime)) Game.WriteCheckpoint(replay);   // §13.2
        }
        if (Sim.Outcome != Outcome.None) Game.EndNight(Sim, replay);
    }

    /// <summary>How far we are between two ticks (0..1). Views interpolate with it. Drawing only.</summary>
    public float Alpha => (float)(accumulator / TickSeconds);
}
```

---

## 5. The simulation model

### 5.1 Fixed tick, integer world

| Quantity | Representation | Why |
|---|---|---|
| Time | `int Tick`, 60 per second | As the greybox. A dream hour is ~10,800 ticks; telegraphs are counted in ticks. |
| Real house | `Cell` (x east, y south), **0.8 m** cells (`HouseMap.CellMillimetres = 800`) | Canon ruling 2. Rules only count cells. |
| Dream plane | `long` positions in **Q10** (1/1024 of a 0.8 m dream cell). The dream is the real plan ×2, so one house step = 2 dream cells = 1.6 m. | The sibling's `Grid.Size = 1.6f` metres per house tile already matches. |
| Facing | binary angle `0..65535` | `InputRouter` quantises the camera yaw. Sines come from a committed integer table, never `Math.Sin`. |
| Push direction | `Fix.Snap8(dx, dy)` → one of 8 `Cell`s | Canon ruling 2; integer test `|minor|·10000 > |major|·5206`. |
| Distances | `Fix.Isqrt` | Integer square root. |
| Randomness | `SwRng` (mulberry32), one stream per night, seed `runSeed·7919 + night·104729` | Same formula as the greybox, so lab fixtures can be compared. |
| Stir | `int StirQ` = Stir × 60 | Per-tick decay (3 per second) stays an integer. |
| Hashing | FNV-1a (`Fnv`) | `GetHashCode()` can change between runtimes; ours can't. |

**Why integers when C# floats are IEEE?** Basic float maths is exact on x64, but `Math.Sin`, `Pow` and `Atan2` come from different libraries under Mono, IL2CPP and CoreCLR, and Unity is moving from Mono to CoreCLR (an experimental CoreCLR player is planned for 6.7). Integer rules are immune to all of that, and to the Mono vs IL2CPP choice. A nightly job compares golden replay hashes between `dotnet` on Linux, `dotnet` on Windows, and the Windows player itself (§18.6).

**First person on a plane.** The rules move Theo and the nightmares on a flat dream plane. The walk grid is **generated** from `house.txt` and `zones.json` (×2, quarter turns per room, canon ruling 2), plus an authored overlay (`dream_overlay.txt`: props, Fold zones, portal seams, ch03) that the editor tool `DreamGridBaker` writes from the dream scene's marked blockers. Height, head bob and the camera are presentation. Consequence: no jumps or vertical dodges in scored combat; chapter 02 already designs around this. Unity colliders and the `CharacterController` are used only so the camera never clips through dream art.

### 5.2 Core types (tested)

These are excerpts from `src/09/Assets/Sleepwalker/Rules/`. All of it compiled and ran under `dotnet test` (§1.2).

`Rules/Core/Math.cs`, the snap and the RNG:

```csharp
/// Snaps a vector to one of 8 directions with a bias toward the house's own axes (ch02 §14.5).
/// Diagonal only if both |minor|·10000 > |major|·k, with k = DIAG_RATIO·10000 = 5206 (tan 27.5°).
public static Cell Snap8(long dx, long dy, int diagRatio = 5206)
{
    long ax = Math.Abs(dx), ay = Math.Abs(dy);
    if (ax == 0 && ay == 0) return Cell.Zero;                       // callers substitute the view direction first
    if (ay * 10000 > ax * diagRatio && ax * 10000 > ay * diagRatio) return new Cell(Math.Sign(dx), Math.Sign(dy));
    return ax >= ay ? new Cell(Math.Sign(dx), 0) : new Cell(0, Math.Sign(dy));
}

/// mulberry32, bit-identical to the three.js greybox. Never use System.Random or UnityEngine.Random in rules.
public sealed class SwRng
{
    public uint State;
    public SwRng(uint seed) { State = seed; }
    public static SwRng ForNight(int runSeed, int night) => new SwRng(unchecked((uint)(runSeed * 7919 + night * 104729)));
    public uint NextU32()
    {
        unchecked
        {
            State += 0x6D2B79F5u;
            uint t = State;
            t = (t ^ (t >> 15)) * (t | 1u);
            t ^= t + (t ^ (t >> 7)) * (t | 61u);
            return t ^ (t >> 14);
        }
    }
    public int Range(int n) => (int)(((ulong)NextU32() * (ulong)n) >> 32);   // integer in [0, n)
}
```

`Rules/Night/NightSim.cs`, the push resolver (chapter 02 §14.5 in C#):

```csharp
/// Walls bump, rugs and beds catch, hazards end the night, slippery floors add one step.
PushResult Resolve(Sleeper s, Cell dir, int steps, bool heavy, bool xMajor, bool dryRun, bool addStir, EventKind why)
{
    var r = new PushResult { End = PushEnd.Moved, Path = new List<Cell>() };
    bool slid = false;
    while (steps > 0)
    {
        var next = s.At + dir;
        if (dir.IsDiagonal && !(Open(s.At + new Cell(dir.X, 0)) && Open(s.At + new Cell(0, dir.Y))))
        {
            var alt = xMajor ? new Cell(dir.X, 0) : new Cell(0, dir.Y);   // no cutting corners: slide along the stronger axis
            if (Open(s.At + alt)) next = s.At + alt; else { Bump(s, dir, dryRun, addStir, ref r); break; }
        }
        if (!Open(next)) { Bump(s, dir, dryRun, addStir, ref r); break; }
        s.At = next; r.Path.Add(next); steps--;
        if (!dryRun) Events.Add(new SimEvent(why, Tick, next, dir, r.Path.Count));
        var hz = House.HazardAt(next);
        if (hz != HazardKind.None)
        {
            r.End = PushEnd.Hazard; r.Hazard = hz;
            if (!dryRun) { Outcome = Outcome.Hazard; EndHazard = hz; Events.Add(new SimEvent(EventKind.Hazard, Tick, next, dir, (int)hz)); }
            break;
        }
        if (Prep.Rugs.Contains(next) || House.IsBed(next))
        {
            r.End = PushEnd.Caught;
            if (!dryRun) Events.Add(new SimEvent(EventKind.Caught, Tick, next, dir));
            break;
        }
        if (House.IsSlippery(next) && !slid) { steps++; slid = true; }
    }
    if (!dryRun && addStir && r.Path.Count > 0) AddStir(s, Tune.StirStep * r.Path.Count + (heavy ? Tune.StirHeavy : 0));
    return r;
}
```

The rest of `NightSim` (in `src/09`):
- `PushFromDream(dx, dy, steps, heavy)` snaps in dream space and turns the direction through the Sleeper's zone. Rules version 1 replays keep the greybox's `Snap4`.
- `Forecast(dir, steps)` is the same resolver on a cloned Sleeper with `dryRun`. It changes no state; a test checks the hash. The Tether, the 8 notches and the bots call it every tick.
- `Step(input)` runs, in a fixed order: the dreamer, the Rules Director and the enemy brains (port step 3), then drift, then Stir, then the clock.
- **Drift** is a breadth-first search over flat arrays in a fixed neighbour order. It stops at hazards, breaks ties stairs > water > fire > window > door, and warns with a `Stirring` event `DriftWarnTicks` early.
- **Stir:** +6 a step moved, +8 for a heavy, +4 a bump; drift adds nothing; after 3 s calm it falls by 3 a second; at 100 the dreamer wakes. The HUD shows three pips at 34, 67 and 100. A household noise from chapter 03 ("+1 Stir") calls `AddStir(34)`.
- **Clock:** `Hours` × `HourTicks`; a `Chime` event after each hour but the last, then `Dawn`.
- `StateHash()` is FNV-1a over the tick, outcome, RNG state and Sleeper.

**Tests that ran** (`Tests/EditMode/RulesCoreTests.cs`): RNG matches the greybox; `Snap8` bias (100,50 stays east; 100,53 goes south-east; exact ties go diagonal); wall bump costs Stir; stairs end the night; a rug catches a heavy push; a locked door blocks; **a diagonal never cuts a wall corner**; a quarter-turned zone turns a dream east push into a house south step onto the stairs; **four clustered slams wake the dreamer, four slams 10 s apart do not**; an idle Sleeper drifts into the stairs before dawn, always warned first; a rug on the bed reaches dawn with 2 chimes; a forecast leaves state untouched; input frames pack, replay and give the same hash (and a different seed gives a different hash); the map validator catches a bed placed off its tile.

### 5.3 Replays, checkpoints and rules versions

A replay (`.swr`) is a header plus packed inputs, run-length encoded:

| Field | Example |
|---|---|
| `format`, `game_version` | `1`, `0.3.0` |
| `home`, `night`, `rules_version` | `H01_Unsent`, `2`, `2` |
| `run_seed`, `bed`, `prep` | `7`, `loft`, `{locked:[1], rugs:[[2,1]], pillows:true}` |
| `assists` | `{slow_dream: 0.75, parry_bonus_ticks: 0}` (assists that change rules are part of the input) |
| `content_hash` | FNV of the home's rules text files at record time |
| `final_hash` | `NightSim.StateHash()` at the end |
| `inputs` | run-length-encoded `ulong` frames (40 bits used) |

**`rules_version` is the determinism contract.** A home stores the rules version it was started with. New behaviour goes behind `if (RulesVersion >= 3)`. CI replays every golden `.swr` and fails if a `final_hash` changes. A content edit that changes outcomes bumps the home's `rules_version`; the validator compares `content_hash` to catch a forgotten bump. v1 = the greybox (4-way snap); v2 = this chapter (8-way, Stir, chimes).

**Checkpoints are inputs, not snapshots.** At each chime the bridge writes the dusk save's id plus the inputs so far. Resuming re-simulates them: four dream hours are 43,200 ticks, well under a second even with enemies. Nothing in the sim needs a serializer, and a checkpoint can never disagree with a replay. Chapter 02's "Try again" (restore the hour's checkpoint) uses the same path.

Uses of replays: regression tests, crash reproduction, the failure card's "last 4 seconds" (ch02 §14.7), a ghost on the dawn screen, and balancing from opt-in telemetry.

---

## 6. One event, end to end: hit → push → hazard

![A Wardrobe slam traced through rules, events, presentation and saves: wind-up, lock, impact and the fall down the stairs (old push rule; image predates v1.4)](img/09_hit_push_hazard_flow.jpg)
*A Wardrobe slam. The forecast shows the push for the whole wind-up; the direction locks 9 ticks before impact.*

1. **Wind-up (tick t).** The enemy brain enters `WINDUP` for 60 ticks (slam, chapter 02). It emits `Telegraph(id, eta)`. Every tick, `Forecast` runs on live positions, so the arrow and notches update while you move. The view sets the Animator trigger `Telegraph`; the clip is time-scaled to 60 ticks.
2. **Lock (t + 51).** At `FORECAST_LOCK` (9 ticks before impact) the direction freezes: `Snap8(her − slam centre)` (v1.4: the slam is aimed at her), turned into house space by the Sleeper's zone. The Tether snaps taut. Theo can still parry from inside the ring or interrupt with a heavy hit; a dash only saves Theo and never changes the shove.
3. **Impact (t + 60).** The contact resolver tests Theo's circle first (dash iframes, then parry, then block; a parried slam lands on no one), then her body (ch02 §14.3). It emits `Hit` (on Theo), `Parry` or `Shove` (on her) and starts rules hitstop. A `Hit` on Theo never calls `Resolve`. Presentation sets `Attack`, kicks the camera and plays the hit sound.
4. **Push** (only after a `Shove` on her). `Resolve` walks up to 3 steps. A wall emits `Bump`; a rug or bed emits `Caught`; a hazard sets the outcome and emits `Hazard`. Each moved step emits `Push(n)`, and Stir rises by 26.
5. **Reactions.** Each is a listener on `NightRunner.SimEvent`, and none writes back: the Sleeper's `pushed_heavy` clip and a slide of 0.14 s a step; a forced peek on a fall; subtitles (`[floorboards creak, left]`); rumble; a telemetry line.
6. **End of night.** `Game.EndNight` runs `RunState.Apply(sim)`: injuries (2, or 1 with pillows), sleep debt, Rest and clues, as in the greybox's `endNight`. It stores the replay, shows the dawn report and autosaves.

A unit test asserts this **event list**, not pixels.

---

## 7. Data-driven content

### 7.1 Two halves per thing: rules text and a Unity asset

| Thing | Rules data (text, read by Unity and `dotnet`) | Unity asset (ScriptableObject) | Owner |
|---|---|---|---|
| Home | `home.json`: id, `rules_version`, beds, prep points, nights list | `HomeAsset`: scenes, dreamer portrait, music, link to `Rules/` TextAssets | ch04 |
| Real house | `house.txt`: rows + legend, door order | (none) | ch04 |
| Dream zones | `zones.json`: room id, cells, `rotation_quarters`, hazard echoes; `dream_overlay.txt` | peek camera, zone art in the dream scene | ch04 + ch06 |
| Enemy | `enemies/<id>.json`: hp, speed Q10, reach, attacks `{class, windup, active, recovery ticks, push, damage}`, brain id | `EnemyAsset`: prefab, Override Controller, FMOD events, subtitle keys | ch05 + ch13 |
| Prep object | `prep/<id>.json`: cost, effect, valid tiles, dream effect | `PrepAsset`: day prop prefab, dream prop prefab, icon | ch03 |
| Night | `nights.json`: hours, hour ticks, drift period, waves `{at, enemy, count, every, until}`, clue key, director budget | (none) | ch04 + ch05 |
| Tuning | `tune.json` (ticks and ints) | `TuneAsset`: shows seconds in the Inspector; "Save to tune.json" button | ch02 |
| Bot gates | `bot_gates.json` per home | (none) | this chapter |

**Why not keep rules numbers in ScriptableObjects?** The `dotnet` CI job cannot load a `.asset` file without Unity. Text keeps one source of truth that both runners read, Claude can edit it, and diffs read well. The Inspector still gives live tuning: `TuneAsset` converts seconds to ticks with `Mathf.RoundToInt` once, at save time, so the rules only ever see the stored integers.

The sibling's `House.Map` (a `static string[]` in C#) becomes `H01_Unsent/Rules/house.txt` unchanged. Its `Tune` class (floats in seconds, on the `NightDirector` Inspector) becomes `tune.json` in ticks.

### 7.2 Sample rules data: the greybox house as Home 1's first draft

`Content/Homes/H01_Unsent/Rules/house.txt`

```
# 0.8 m cells. # wall . floor b bed c couch s stairs k stove h hearth f front door d door w window ~ bath t table = slippery
################
#b.....#.....kk#
#..ss..#.......#
#..ss..d.......#
#......#...t...#
####d####d######
#h.............#
#..............#
#c.....t.......#
#c.............#
######f#########
```

`Content/Homes/H01_Unsent/Rules/home.json` (shortened)

```json
{
  "id": "H01_Unsent", "rules_version": 2, "dreamer_key": "DREAMER_H01",
  "doors": [[7,3],[4,5],[9,5]], "beds": { "single_bed": [1,1], "bunk_ladder_rug": [3,1] },
  "prep_points": 3, "nights": ["n1", "n2", "n3"],
  "enemies": ["unsent", "crossings_out", "wardrobe"], "prep": ["rug", "pillows", "door_lock", "night_light"]
}
```

`Content/Shared/Rules/enemies/wardrobe.json` (wind-up from chapter 02's slam class; active and recovery from chapter 11's 30 fps frames × 2; chapter 05 owns the numbers)

```json
{ "id": "wardrobe", "hp": 6, "speed_q10": 1331, "brain": "slammer",
  "attacks": [ { "name": "slam", "class": "slam", "windup": 60, "active": 12, "recovery": 84, "push": 3, "damage": 16 } ] }
```

### 7.3 Validators

They run in `dotnet test` on every push (rules text), plus an EditMode test for the Unity half:
- `house.txt` rows are rectangular; beds sit on `b`/`c`; doors sit on `d`; **every bed has a hazard within 6 steps** (the greybox invariant: no prep makes a night unlosable). Tested in `ValidatorCatchesABedOffItsTile`.
- Every wind-up is ≥ `TELEGRAPH_FLOOR` (21 ticks); chapter 05's stricter enemy minimum (0.45 s = 27 ticks; heavy and area ≥ 54) is a warning.
- Every zone covers its room; rotations are 0–3; every hazard cell in a zone has a hazard echo.
- Every id in `home.json` exists; every loc key exists in the string tables.
- *Unity half (EditMode):* every enemy id has an `EnemyAsset` and vice versa; every `EnemyAsset` has clips for each attack phase it uses (§11); every `HomeAsset` points at existing scenes.

### 7.4 Addressables: not now

**Decision: no Addressables for the first release.** Scenes are in the build list and loaded with `SceneManager.LoadSceneAsync(..., LoadSceneMode.Additive)`; assets are referenced directly from `HomeAsset`s.

Adopt Addressables only if one of these is measured:
- a home takes more than 10 s to load on the min-spec PC;
- memory goes over budget because unused homes stay referenced;
- mods need to ship 3D content.

Steam patches are chunk-diffed, so update size is not a reason.

---

## 8. Real house ↔ dream house mapping

![Real house grid on the left; quarter-turned, ×2 dream zones on the right; per-zone data and a worked example](img/09_house_dream_mapping.jpg)
*Each real room maps to one dream zone: ×2, quarter turns only. The Tether shows the house direction, so the player never does the rotation.*

The mapping answers two questions for the rules:
- **Which zone holds the Sleeper's room?** `NightSim.ZoneFor(cell)`. Zones are scanned in authored order, so the answer is deterministic.
- **Which house direction does a dream shove push?** `zone.DreamToHouse(Snap8(dream vector))`, where the vector runs from the attacker to her (v1.4).

Rules for the mapping:
- **×2 and quarter turns only** (canon ruling 2). A dream room can look impossible. Its rules transform is still a similarity with scale 2 and rotation 0°, 90°, 180° or 270°. Quarter turns map the 8 directions onto themselves, so 8-way snapping survives every zone. The stronger-axis flag used for corner sliding swaps on odd turns; `PushFromDream` handles this.
- **The push follows the Sleeper's room, not yours.** You may be fighting in another zone. The Tether and notches always show the house direction.
- **Hazard echoes** place a dream prop where each real hazard maps (a sinking banister, a glowing oven door). Validators check that every hazard has one.
- **Peek** cuts to the real-house camera named by the zone. The real house scene is built on the same 0.8 m grid.

Tested: `DreamZoneRotatesThePush`. A shove travelling east in the quarter-turned loft pushes the Sleeper south onto the stairs.

*Integrator note:* chapter 03 now uses ×2 as well (its v1.1 change 2); canon ruling 2 says ×2, and this chapter follows canon.

---

## 9. AI and director systems

There are two directors, and keeping them apart is the point.

| | **Rules Director** (`Rules/Director`) | **Atmosphere Director** (`Runtime/Views`) |
|---|---|---|
| Decides | spawns, wave timing, which rift, attack tokens, threat budget, household events that change rules | light flicker, distant footsteps, wallpaper breathing, music intensity, small scares |
| Inputs | `nights.json`, sim state (Sleeper's distance to a hazard, Theo's nerve, threats alive, Stir) | `SimEvents`, a read-only snapshot, settings (scare intensity) |
| Randomness | `SwRng` (scored, replayed) | `UnityEngine.Random` (never replayed, never scored) |
| Can change an outcome? | yes | **never** |

**Rules Director:**
- Runs the scripted waves of `nights.json` (the greybox's `schedule()`), then a deterministic adjustment: a threat budget (a Wardrobe costs 4, an Unsent 1).
- Gives out **attack tokens** (chapter 02 §14.4), so at most 2 telegraphs aim at you at once.
- Delays a spawn when the Sleeper is ≤ 1 step from a hazard and a heavy telegraph is live: *never two unavoidable pushes toward a hazard at once*.
- Pulls the next wave forward when you have been safe for 20 s.

**Enemy brains** are small state machines, `APPROACH → WINDUP → LOCKED → ACTIVE → RECOVER`, plus `STUN`, `FROZEN`, `KNOCKED` and `DEAD` (chapter 02 §14.4). The brain id comes from the enemy JSON.

| Brain | Greybox origin | Used by (ch05 v1.1) |
|---|---|---|
| `diver` | Unpaid Bill | the Unsent (Home 1), Unpaid Bills, Seeplings |
| `slammer` | Wardrobe | the Wardrobe (door shove, slam), Headlamps' charge |
| `grabber` | new | the Tab, Cold Hands, the Other Sleeper (Grab: can't be parried) |
| `boss_<id>` | new | one per boss: B1 the Bottomless Wardrobe first; B2 the Final Notice keeps the stand-in Bailiff's stamp, summon and repossess |
| `rainer` | Tooth Rain | Home 3 |
| `mirror` | Mirror You | Home 6: copies your inputs 60 ticks late, straight from the replay buffer |

**Navigation:**
- Scored enemies steer with flow fields (breadth-first) over the dream grid, as the greybox `steer()` and the sibling's `NightDirector.Flow()` do. v1.4: two fields, one from **her** cell (pursuers, loiterers holding `LOITER_DIST`) and one from Theo's (hunters, engaged loiterers, aggro); Theo's circle is solid in the her-field. Recompute each only when its target changes cell.
- **Unity's NavMesh is not used for scored enemies.** Its results are not guaranteed identical across versions. The sibling draft (`characters/13`) allowed "a `NavMeshAgent` or the rules core"; this chapter and chapter 11 narrow that to *the rules core*. NavMesh is allowed **only for purely decorative creatures that no rule reads** (birds past a window, background figures in the Night Town). Household members and pets, including Brandy and the Home 3 cat, are **not** decorative: their routes and barks feed Unease and Stir, so they walk on the rules' path (ch03 §6, ch11 §7).
- Presentation may use IK and procedural bends so a grid-steered enemy looks like it climbs, crawls or folds through a doorway.

**Fairness invariants (unit tests):**
- Every hostile action has a telegraph of at least 21 ticks (0.34 s).
- At most 2 live telegraphs aim at you, and at most `SHOVE_TOKENS` shove wind-ups at her (v1.4).
- At most 1 of them can push the Sleeper toward a hazard.
- A hit on Theo never changes the Sleeper's cell (`HitsOnTheoNeverMoveHer`, v1.4).
- A spawn never appears within 3 cells of you.

---

## 10. Content scale and nights

| Home (ch01) | Nights (canon) | Dream hours per night | Rules features first used |
|---|---|---|---|
| H01 Unsent (Wren Ashby) | 3 | 3 | push, Tether, basic prep, Stir |
| H02 Last Orders (Mo Pike) | 3 | 3–4 | full prep economy, household events into Stir |
| H03 Chalk (Edith Saltonstall) | 4 | 4 | MOVE push (Tooth Rain) |
| H04 A Deer on the Road (Gordon Dace) | 4 | 4 | slippery cells (`=`) |
| H05 Six Minutes (Marta Kowal) | 4 | 4–5 | water hazard (`~`), wet cells, rising damp |
| H06 The Report (Sgt Frank Ibbotson) | 4 | 4–5 | `mirror` brain |
| H07 The Sluice (Neville Crane) | 4 | 4–5 | house rearranges per night (one `house.txt` per night); two Sleepers only if ch01 supports it |
| H08 Home (Ruth's house, Ward 3 Bed 4) | 3 | 5 | Theo's own body as the Sleeper |

That is 29 nights. The rules already hold a `Sleeper` object rather than a single body cell, and the resolver checks `other_sleeper_at` in chapter 02's pseudocode, so two Sleepers in H07 is a contained change.

---

## 11. Characters: the code-built pipeline and the Animator contract

![Character pipeline to FBX to Unity Animator, with rules events driving the Animator and never the reverse](img/09_meshy_pipeline.jpg)
*Data flows left to right: the Blender generator builds the body, a detail pass makes it game-ready, and FBX goes into Unity's Animator. At runtime, rules events drive Animator triggers; animation events only cue cosmetics.*

### 11.1 Pipeline

| Step | Tool | What happens | Output |
|---|---|---|---|
| 1 Build | Blender generator (`tools/blender/`, from `sleepwalker/characters/src/`; run with Blender's Python, headless) | Code-built skeleton with Unity Humanoid bone names, parametric body (an MPFB CC0 base where needed), base clips at 30 fps; heights from chapter 11 §2. Exports FBX + GLB and `build_report.json`. | `Raw/<Name>/<Name>_gen_<commit>.fbx` (outside `Assets/`, never imported directly) |
| 2 Detail | Blender (`tools/blender/detail_checks.py` headless checks) | Metres, Y-up; detail and decimate to budget; no leaf bones; one take per clip named `Armature|<clip>`; split attacks into `_telegraph`, `_active`, `_recovery`; strip root motion; check against chapter 11's clip list. | `Assets/Sleepwalker/Characters/<Name>/<Name>.fbx` (Git LFS) |
| 3 Import | `MeshyImport` (`AssetPostprocessor`, exists) | Humanoid for human rigs (Sleepers, Theo, people, person-shaped enemies); Generic for object enemies (the Wardrobe's door bones, the Tab's receipt chain; ch11 §2). The sibling's list today is Sleeper, Theo, Bailiff vs Lodger, Reacher, Mite (§21). Loop idle, walk and run; lock root XZ. | `.fbx` + import settings in `.meta` |
| 4 Wire | `MeshyAnimators.CreateAll` (exists) → evolve to one base controller + overrides | Base controller with `Speed` blend (idle/walk/run) and triggers `Telegraph Attack Hit Stagger Die`; an **Animator Override Controller** per enemy (ch11 §8). | `<Name>.controller` / `.overrideController`, `<Name>.prefab` |
| 5 Play | `EnemyView` + `CharacterRig` (exists) | Listens to `SimEvent`s; sets triggers; sets clip speed = clip length ÷ phase ticks from the enemy JSON. | — |

The generator's code-built characters are the production path (canon ruling 9), not a stand-in: the six the sibling project imports today already use the final rig, clip names and takes. Optional Meshy free-plan output (CC BY) would enter at step 2.

Budgets (checked by an EditMode test) follow ch06 §14 and ch11 §2: small enemies 4–8k triangles, large 20–35k, ≤ 75 bones; Theo's first-person arms 18k; textures ≤ 2K; swarms (the Unsent, Bills) drawn instanced.

### 11.2 The contract: rules drive animation, never the reverse

| Direction | Allowed | Example |
|---|---|---|
| Rules event → Animator | **yes**, through `EnemyView` / `SleeperView` | `Telegraph` → `SetTrigger("Telegraph")` with speed fitted to 60 ticks |
| Rules phase → clip speed | **yes** | `hammer_active` lasts 12 ticks; the clip plays at speed `clip.length / (12/60 s)` |
| Animation Event → presentation | **yes** | footstep → FMOD; door creak; dust VFX; cloth impulse |
| Animation Event → rules | **never** | no "deal damage on frame 14": damage happens on the rules tick `ACTIVE` starts |
| Root motion → body position | **never** | root XZ locked at import; views place the model at the sim position |
| Physics or ragdoll → rules | **never** | a ragdoll on death is cosmetic and starts after the rules removed the enemy |

Why: when an artist re-times a clip, or the generator exports a new take, **no replay, bot gate or checkpoint changes**. A PlayMode test plays each enemy's attack while its rules run headless and fails if any Animation Event function name matches a rules entry point. The sibling's `Nightmare.Begin()` already sets triggers from state changes and keeps root motion off, which fits this contract. Its damage call is in the MonoBehaviour's `Update`, which moves into the rules in port step 3 (§20).

---

## 12. Input and rebinding

- **Actions:** one `SleepwalkerControls.inputactions` asset with a generated C# class. Action map `Dream`: `Move`, `Look`, `Swing`, `Block`, `Dash`, `Peek`, `Lucid`, `Interact`, `Pause`. Map `Day`: move, look, interact, `Listen`, journal. Map `UI`. Default bindings: keyboard and mouse, plus an Xbox-layout gamepad.
- **Sampling:** `InputRouter.SampleFrame()` reads the `Dream` map **once per tick** and quantises it into an `InputFrame`: move to −127..127, yaw to a binary angle, buttons to bit flags (`Swing 1, Dash 2, Block 4, Lucid 8, Peek 16`). The rules never see the Input System. Tested: pack and unpack round trip.
- **Rebinding:** every action, including Peek, through `PerformInteractiveRebinding()` with conflict warnings and one reset button. Overrides are saved with `SaveBindingOverridesAsJson()` into `settings.json` and loaded at boot.
- **Options:** hold or toggle for Block and Peek; mouse sensitivity; invert Y; stick dead zone; aim smoothing (drawing only). Gamepad aim assist turns the camera, which is presentation; it snaps nothing in the rules.
- **Glyphs** follow the last device used (keyboard and mouse, Xbox, PlayStation, Steam Deck). On a Deck (`SteamUtils.IsSteamRunningOnSteamDeck()`), show Deck glyphs and pick the Low tier.
- **Steam Input:** ship a "gamepad" configuration template in Steamworks, so Steam Input maps any controller onto the Xbox layout the Input System reads. A native Steam Input action-set integration is optional later.

The sibling's `DreamPlayer` reads `Keyboard.current` and `Mouse.current` directly. Moving to the actions asset is port step 6 (§20), and it is what makes rebinding and gamepads work.

---

## 13. Save system

![Save folder layout, the envelope, the five-step load pipeline and when saving happens, including chime checkpoints](img/09_save_versioning.jpg)
*Every load runs the same five checks. Saves migrate forward; a home's rules never do.*

### 13.1 Rules

| Rule | Detail |
|---|---|
| Folder | `Application.persistentDataPath` = `%USERPROFILE%\AppData\LocalLow\<Company>\Sleepwalker\` on Windows. Saves in `saves/`, settings in `settings.json` next to it. |
| Slots | 3 slots. Each holds `manual.sav` (Waking Hour only), `auto_0..2.sav` (a ring), `last_good.bak`, `meta.json` (thumbnail, home, hours played, version), and `checkpoint.swr` while a night is in progress. |
| When | Autosave **at dusk** (prep locked, night begins) and **at dawn** (after the report). Manual save in the Waking Hour. **During a night:** at every chime, write `checkpoint.swr` = dusk save id + inputs so far. Quit mid-night → resume at the last chime by re-simulating (§5.3). |
| Format | gzip JSON envelope: `magic`, `save_version`, `game_version`, `crc` (FNV-1a), `data` (canonical JSON with sorted keys). `data` = run state: seed, home and night, injuries, debt, Rest, journal, prep ids, bed, `rules_version` per home, rule-changing assists. |
| Atomic writes | Write `auto_N.tmp`, flush, `File.Replace` over the target, rotate the ring. A crash mid-write leaves the previous file intact. |
| Load | crc → magic and version (refuse newer) → migrate chain → validate → go live and copy to `last_good.bak`. On failure, try the next file in the ring, then the backup. Show the reason in plain words. |
| Migration | One pure function per version step. Steps add or move fields and never delete progress. Each has a test with a frozen sample from that version. |
| Cloud | **Steam Auto-Cloud**, root `WinAppDataLocalLow`, path `<Company>/Sleepwalker/saves`, configured in Steamworks with no code. Settings are per machine and not synced. Conflict: newest `written_at` wins; the other is kept as `conflict.sav` and offered on the load screen. |

### 13.2 The codec (tested)

`Saves/SaveCodec.cs` lives in `Sleepwalker.Saves` (pure, Newtonsoft only), so CI fuzzes it under `dotnet test`. Tested: exact round trip; a v1 save migrates to v4 (global debt moves into each home; `rules_version` defaults to 1); a save from a newer version is refused with "it was made by a newer version of the game"; truncated and random bytes fail safely.

```csharp
public static LoadResult Decode(byte[] bytes)
{
    string text;
    try
    {
        using var gz = new GZipStream(new MemoryStream(bytes), CompressionMode.Decompress);
        using var rd = new StreamReader(gz, Encoding.UTF8);
        text = rd.ReadToEnd();
    }
    catch (Exception) { return Fail("the file is damaged or cut short"); }

    JObject env;
    try { env = JObject.Parse(text); } catch (Exception) { return Fail("it is not a SLEEPWALKER save (or it was cut short)"); }
    if ((string)env["magic"] != Magic) return Fail("it is not a SLEEPWALKER save");
    string body = (string)env["data"] ?? "";
    if (Crc(body) != (uint?)env["crc"]) return Fail("the file is damaged");
    int v = (int?)env["save_version"] ?? 0;
    if (v > SaveVersion) return Fail("it was made by a newer version of the game");

    var data = JObject.Parse(body);
    for (int from = v; from < SaveVersion; from++) data = MigrateOnce(from, data);
    string bad = Validate(data);
    if (bad != "") return Fail(bad);
    return new LoadResult { Ok = true, Data = data, Migrated = v < SaveVersion };
}
```

### 13.3 Settings

| Group | Settings | Applied by |
|---|---|---|
| Video | resolution, window mode, V-sync, FPS cap, render scale + upscaler, **quality tier** (Low / Medium / High / Ultra, canon ruling 6), shadows, fog quality | `Settings.Apply()` → `QualitySettings`, URP asset per tier |
| Audio | master, music, effects, voice, scare stingers, mono, subtitles | `IAudio` buses (§14) |
| Controls | §12 | `InputRouter` |
| Comfort | FOV 70–110, head bob, camera shake %, motion blur off by default, flash reduction, scare intensity | presentation only |
| Accessibility | §15.2 | mixed |
| Language | locale, text size 100–200% | `Loc` |
| Privacy | telemetry, crash upload | `Telemetry`, `Crash` |

`settings.json` carries `"version"` and migrates like saves. It is not cloud-synced, so a Deck and a desktop keep their own graphics settings.

---

## 14. Audio wrapper

Canon ruling 7: **FMOD for Unity + Steam Audio, behind an `Audio` wrapper.** Chapter 08 owns the sound design; this section owns the seam.

```csharp
// Runtime/Audio/IAudio.cs. Game code calls this; only FmodAudio knows FMOD exists. (untested sketch)
public interface IAudio
{
    void Play(string cue, Vector3 at);                 // one-shot at a position: "lodger/creak"
    AudioHandle Start(string cue, Transform follow);   // loops: "sleeper/breath"
    void Stop(AudioHandle h, bool fade = true);
    void SetGlobal(string param, float value);         // "stir" 0..1, "dream_hour" 1..5, "peek" 0/1
    void SetBusVolume(string bus, float linear);       // "music", "sfx", "voice", "stingers"
    void Pause(bool paused);                           // Steam overlay, pause menu
}
```

- **`FmodAudio`** wraps `FMODUnity.RuntimeManager`. Cue names map to FMOD event paths in one generated table (`AudioCues.cs`, written by an editor menu from the banks), so a typo fails at compile time.
- **`NullAudio`** is used by tests, by the `-nosound` flag, and automatically if FMOD fails to initialise. The game must never crash for want of sound.
- **`AudioDirector`** listens to `SimEvent`s: `Telegraph` → the enemy's creak cue, positioned; `Push` → floorboard step at the Sleeper; Stir → `SetGlobal("stir")`; `Chime` → the hour chime. Subtitles use the same events, so captions and sound can't drift apart.
- **Banks** are built by the developer in FMOD Studio (`fmod/Sleepwalker.fspro`) and committed (Git LFS) to `StreamingAssets`, so CI never needs FMOD Studio.
- **Steam Audio** runs as the FMOD spatializer plugin. Its baked reflection and pathing data per home is created in the editor and committed.
- Audio is presentation: it may use `UnityEngine.Random` for variation and never feeds back into the rules.

---

## 15. Localisation and accessibility

### 15.1 Localisation

1. All player-facing text uses **Unity Localization** String Table Collections (`LocalizedString` in code, `LocalizeStringEvent` on UI). Plurals and names use Smart Strings.
2. The human-edited source is `loc/strings.csv` (`key,en,fr,de,es,…`). The package's CSV extension imports it into the tables; an editor menu exports back. One file, readable diffs, easy for Claude to edit.
3. **CI checks** (`dotnet` script over the CSV, `.cs`, `.uxml` and json): every key used exists; no unused keys; placeholders (`{0}`, `{name}`) match across languages.
4. The **pseudo-locale** (the package's Pseudo-Locale: accents, +40% length) is one of the nightly screenshot views, so overflow shows early.
5. Fonts: one main font with a Noto fallback chain (CJK included) as TextCore/UI Toolkit font assets.
6. Steam rich presence tokens and store text are generated from the same CSV (`tools/ci/steam_loc.py`).

Launch is English, with FIGS (French, Italian, German, Spanish) planned. Chapter 10 decides.

### 15.2 Accessibility hooks

Most hooks hang off the event stream, so each one is a listener, not a special case.

| Hook | Mechanism | Affects rules? |
|---|---|---|
| Directional subtitles and captions (`[floorboards creak, left]`) | `SimEvent` → subtitle key + direction | no |
| Visual sound indicators (a ring on the HUD edge) | same events | no |
| Push forecast always on / larger / high contrast | `PushNotches` settings | no |
| Colour-blind palettes for hazard, Tether and enemy (shape-coded too) | UI Toolkit theme | no |
| Text size 100–200%, minimum 12 px at 1280×800 | `Loc` + panel settings | no |
| Flash reduction, shake 0–100%, FOV, head bob off | presentation | no |
| Scare intensity (caps stinger volume and jump-cut speed) | Atmosphere Director + `IAudio` bus | no |
| Hold → toggle for every hold | `InputRouter` | no |
| **Slow dream** (75%) | bridge tick rate | no (ticks unchanged) |
| **Wider parry window** (+6 ticks) | `RunState.Assists` → rules | **yes**: recorded in saves and replays |
| **Gentler drift** (period × 1.5) | `RunState.Assists` → rules | **yes**: recorded |

Rule-changing assists are always available, with no shaming text.

---

## 16. Steam integration

| Feature | How | Notes |
|---|---|---|
| Library | **Steamworks.NET** (UPM git URL, pinned tag) in `Sleepwalker.Steam` | Canon. Facepunch.Steamworks (2.5.x) has a friendlier API, but its release notes lag the SDK (last stated SDK 1.61), and canon already chose Steamworks.NET. Unity's own *Platform Toolkit for Steam* package (1.0.2, Mar 2026) is a watch item, not a dependency. |
| Init | `SteamService` calls `SteamAPI.RestartAppIfNecessary(appId)` (release builds) then `SteamAPI.Init()` at boot, and `SteamAPI.RunCallbacks()` each frame. If Steam is missing or init fails, every call becomes a no-op and the game runs. | `steam_appid.txt` only in dev builds, never shipped. |
| Achievements | Fired from `SimEvents` at dawn or night end, **never from rules**. API names `ACH_H01_REST`, `ACH_NO_HIT_NIGHT`, `ACH_PARRY_100`…; the list belongs to chapter 10. | A stat-backed achievement (parries) uses Steam stats. |
| Cloud saves | Steam Auto-Cloud (§13) | No code. |
| Rich presence | `SteamFriends.SetRichPresence("steam_display", "#Status_Night")` with `%home%`, `%night%` | Home names only after they are unlocked. |
| Overlay | `GameOverlayActivated_t` → pause and `IAudio.Pause(true)` | |
| Steam Deck | Target **Verified**: correct glyphs, 1280×800, text ≥ 9 px (we target 12), ≥ 30 fps on the Low tier (800p/40 target, canon ruling 6), no launcher. Runs through Proton. | Test under Proton before submitting. |
| Depots | One Windows x64 depot. | A native Linux depot is a later, optional extra (Open question 4). |

---

## 17. Telemetry, crash reporting, mods

### 17.1 Telemetry (opt-in, local)

- **Off by default.** The first-run screen asks once, in plain words. Settings → Privacy changes it.
- When on, `Telemetry` appends JSONL to `persistentDataPath/telemetry/YYYY-MM-DD.jsonl`, rotating, capped at 20 MB:
  `{"t":"night_end","home":"H01_Unsent","night":1,"cause":"stairs","ticks":24000,"hours":3,"hits":7,"intercepts":4,"parries":2,"pushes":5,"stir_max":71,"prep":["rug","lock:1"],"ver":"0.3.0"}`
- It holds **no** Steam ID, name, IP or hardware serial: only a random install id made locally. Nothing is sent automatically.
- **Help → Send report** zips the latest telemetry, the last replay and `Player.log`, and opens the folder. The player chooses where to send it.

### 17.2 Crash reporting

1. **Always on, local:** Unity's `Player.log` plus our `Crash` service. It keeps a ring of the last 200 `SimEvent`s and the current night's replay header and inputs, written at every chime and on any unhandled exception (`Application.logMessageReceived`). A "running" flag file is removed on clean exit; if it's still there at the next launch, the game offers "Sleepwalker closed unexpectedly. Save a report?"
2. **Reproduce, don't guess:** the replay in a report reruns under `dotnet` (`Bots --replay crash.swr`) and hits the same tick. That is the payoff of the deterministic core.
3. **Optional upload** (Open question 6):
   - **Unity Diagnostics**, built into Unity 6.2+, replaces Cloud Diagnostics for crash and exception reports and debug symbols. It needs a Unity Cloud project and data-consent wiring.
   - **Sentry Unity SDK:** native Windows crashes through Crashpad (ship `crashpad_handler.exe`, `crashpad_wer.dll` and `sentry-native.dll` next to the player), automatic symbol upload from the build, and a `BeforeSend` hook to strip paths and user names.
   - Either one is gated by the consent setting and used for opt-in betas first.

### 17.3 Mods

| Level | What | When |
|---|---|---|
| 0 | Everything a modder needs is already data: `house.txt`, json, CSV strings, `tune.json` | from day one |
| 1 | **Data packs:** `persistentDataPath/mods/<id>/mod.json` + `house.txt`, `home.json`, `nights.json`, and CC0 images and audio. `Mods` loads them into the same rules defs and runs the same validators as CI. Visuals reuse built-in kits by id. | after launch |
| 2 | Steam Workshop for data packs (UGC via Steamworks.NET) | if level 1 gets used |

**Never load DLLs, AssetBundles, scenes or prefabs from mods.** Code runs with the player's rights. Serialized Unity objects can reach any `MonoScript` in the game. Data packs reuse our brains and prep effects by id. Modded runs carry a "modded" tag; achievements are off inside modded homes only.

---

## 18. Automated tests

| Level | Runs | Runner | Gate |
|---|---|---|---|
| Purity lint | every push | `tools/ci/lint_rules.sh` | 0 hits in `Rules/`, `Rules.Bots/`, `Saves/` |
| Rules unit tests | every push, ~1 min | `dotnet test` (NUnit 3) | 0 failures: RNG, Fix, push, Stir, drift, clock, mapping, replay, codec, migrations |
| Content validators | every push | `dotnet test` | 0 errors on every home (§7.3) |
| **Bot nights** | every push: 20 seeds on changed homes. Nightly: 100 seeds on all homes | `dotnet run --project dotnet/Bots` | gate table (§18.2) |
| Golden replays | every push | `dotnet test` | every `.swr` reproduces its `final_hash` |
| Unity EditMode | pull requests and tags | GameCI `unity-test-runner` | the same pure tests inside Unity, plus asset checks (SO↔json ids, clip coverage, budgets, loc keys) |
| Unity PlayMode | pull requests and tags | GameCI | boot smoke for each home's night (600 ticks with a bot driving `InputFrame`s), no exceptions, Animator-event audit, view ↔ sim position agreement |
| Cross-platform determinism | nightly | `dotnet test` on `ubuntu-latest` + `windows-latest`; replay mode in the Windows player on the self-hosted runner | identical hashes everywhere |
| Screenshot regression | nightly | self-hosted Windows runner, real GPU | perceptual diff under threshold |
| Performance | nightly | self-hosted runner, Windows player | frame-time budgets (§18.4) |
| Soak | nightly | a bot plays the whole campaign in the player | no errors; memory growth < 50 MB |

### 18.1 Two runners, one test file

EditMode tests for the pure assemblies are plain NUnit 3 with no Unity API. `dotnet/Tests` compiles them for CI; Unity's Test Runner compiles the same files through `Sleepwalker.Tests.asmdef`. Anything Unity-specific goes in a separate file that the `.csproj` glob leaves out (`Tests/EditMode/Unity/**`).

### 18.2 Bots with pass thresholds

The bots live in `Sleepwalker.Rules.Bots` (pure C#), so they run under `dotnet`, inside Unity tests, and inside the player's replay mode.
- **idle** stands still.
- **guard** (v1.4, was *fighter*) stands on the line between her and the nearest pursuer, swings at it first, blocks or parries shoves that would land on him, spends Lucidity to steer near hazards, and reads `Forecast` the way a player reads the Tether.
- **dodge-only** (v1.4) dashes away from every telegraph and never blocks: dodging lets shoves through, so it should lose her.
- **guard+prep** adds the "sensible day": a rug on the first drift step, pillows on the stairs, a lock toward the hall.
- **sloppy** is the guard with 150 ms reaction delay and 30% missed intercepts: the human proxy. The greybox design doc warns that the perfect bot takes about 0.5 hits a night and humans far more.

Gates come from the greybox table (Home 1, 20 seeds × 3 nights) and live per home in `bot_gates.json`, so later homes can be harder:

| Bot | Greybox result | Gate per home (clean nights / total) |
|---|---|---|
| idle | 0 / 60 | ≤ 10% (standing still must lose) |
| guard, no prep (was fighter) | 12 / 60 (20%, old rule) | 10–50% (guarding alone is not enough) |
| dodge-only (v1.4) | not measured | ≤ 30% (dodging lets shoves through) |
| guard + prep | 54 / 60 (90%, old rule) | ≥ 80% (a prepared, skilled player wins) |
| prep lift | +42 nights | (guard+prep) − (guard) ≥ 25 points: *prep must matter* |
| sloppy + prep | not measured | 40–75% (above: too easy; below: unfair) |
| **Stir wakes** | not in the greybox | sloppy+prep: woken ≤ 25% of losses (Stir should punish clusters, not decide most nights) |
| failure mix | `{dawn: 54, stairs: 6}` | in a home with ≥ 3 hazards, no single hazard is > 70% of losses |

*Untested sketch of the runner:*

```csharp
// dotnet run --project dotnet/Bots -c Release -- --home H01_Unsent --seeds 20
var home = HomeLoader.FromFolder($"Assets/Sleepwalker/Content/Homes/{args.Home}/Rules");
var gates = BotGates.Load(home);
var table = new Dictionary<string, (int clean, int total)>();
foreach (var bot in new IBot[] { new IdleBot(), new DodgeOnlyBot(), new GuardBot(), new GuardBot(prep: true), new SloppyBot(prep: true) })
{
    int clean = 0, total = 0;
    for (int seed = 1; seed <= args.Seeds; seed++)
    {
        var run = new RunState(home, seed);
        while (!run.Over)
        {
            bot.PrepareDay(run);                                  // the same prep API the UI uses
            var sim = run.StartNight();
            while (sim.Outcome == Outcome.None) sim.Step(bot.Think(sim));
            clean += sim.Outcome == Outcome.Dawn ? 1 : 0; total++;
            run.Apply(sim);
        }
    }
    table[bot.Name] = (clean, total);
}
Console.WriteLine(BotGates.Format(table));                        // "idle 0/60, fighter 12/60, fighter+prep 54/60 ..."
return gates.Check(table).Count == 0 ? 0 : 1;
```

**Speed budget.** Measured: 22.5 M ticks/s without enemies. A pull request runs 4 bots × 20 seeds × 3–4 nights × 3–4 hours × 10,800 ticks ≈ 14 M ticks per home. At 50× the measured cost per tick (enemies, forecasts, flow fields), that is about 30 s. The nightly 8 homes × 100 seeds splits into 8 matrix jobs of a few minutes each.

### 18.3 Screenshot regression

- **Rigs:** PlayMode tests load a home with a fixed seed, fast-forward a golden replay to a fixed tick, place a fixed camera, wait for the frame and call `ScreenCapture.CaptureScreenshotAsTexture()`. Views: each home's dream, ghost house, peek, HUD, and the pseudo-locale menus.
- **Where:** nightly on the self-hosted Windows runner (real GPU), at 1280×720 on the Medium tier. Hosted Linux runners have no GPU, so pull requests don't take screenshots.
- **Diff:** `tools/ci/diff_shots.py` (PIL + numpy) fails if mean absolute difference > 1.5/255 or more than 0.5% of pixels differ by > 16/255, and writes a red-overlay diff image as an artifact.
- **Updating goldens:** a PR labelled `update-goldens` regenerates them, so every look change is reviewed as images.

### 18.4 Performance

The nightly job builds a development player, flies a recorded camera path through every home at each quality tier, and logs `ProfilerRecorder` samples (main thread, render thread, GPU frame time, draw calls, SetPass calls, GC allocations) plus shader-compile stalls into `perf/history.csv`. The Unity Performance Testing package (`com.unity.test-framework.performance`) holds the measurement code.

| Target (canon ruling 6) | Budget |
|---|---|
| Medium: GTX 1060 6 GB, 1080p | p99 ≤ 16.7 ms; no stall > 50 ms after the first 10 s |
| High: RTX 3070, 1440p | p99 ≤ 16.7 ms |
| Low: Steam Deck, 1280×800 | p99 ≤ 25 ms (40 fps target; Verified needs 30) |
| Rules core | ≤ 1 ms per tick worst case (measured under `dotnet`) |
| GC | 0 B allocated per frame in a night after warm-up |

The developer's PC is not a GTX 1060. Relative regressions (> 10% worse than the 7-day median) fail the job; absolute numbers are checked by hand on min-spec hardware before each milestone (chapter 10).

---

## 19. CI/CD

![CI/CD pipeline with GameCI: dotnet rules and bots, Unity tests, Windows build; tag release; nightly self-hosted perf](img/09_ci_cd_pipeline.jpg)
*Job 1 needs no Unity licence. Unity jobs run on pull requests and tags. Tags sign, package, publish a Release and upload to Steam's internal branch.*

### 19.1 Workflows (untested sketches)

`.github/workflows/ci.yml`:

```yaml
name: ci
on:
  push: { paths: ["sleepwalker-unity/**", ".github/workflows/**"] }
  pull_request: { paths: ["sleepwalker-unity/**"] }
concurrency: { group: "ci-${{ github.ref }}", cancel-in-progress: true }
defaults: { run: { working-directory: sleepwalker-unity } }
jobs:
  rules:                                            # every push, ~1 min, no Unity
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
        with: { lfs: false }
      - uses: actions/setup-dotnet@v4
        with: { dotnet-version: "8.0.x" }
      - run: tools/ci/lint_rules.sh Assets/Sleepwalker/Rules && tools/ci/lint_rules.sh Assets/Sleepwalker/Saves
      - run: dotnet test dotnet/Tests -c Release
      - run: dotnet run --project dotnet/Bots -c Release -- --changed-homes "${{ github.event.before }}" --seeds 20
  unity:                                            # pull requests only (Unity minutes are the expensive ones)
    if: github.event_name == 'pull_request'
    needs: rules
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
        with: { lfs: true }
      - uses: actions/cache@v4
        with:
          path: sleepwalker-unity/Library
          key: Library-${{ hashFiles('sleepwalker-unity/Packages/packages-lock.json', 'sleepwalker-unity/ProjectSettings/ProjectVersion.txt') }}
          restore-keys: Library-
      - uses: game-ci/unity-test-runner@v4
        env:
          UNITY_LICENSE: ${{ secrets.UNITY_LICENSE }}
          UNITY_EMAIL: ${{ secrets.UNITY_EMAIL }}
          UNITY_PASSWORD: ${{ secrets.UNITY_PASSWORD }}
        with: { projectPath: sleepwalker-unity, testMode: all, githubToken: "${{ secrets.GITHUB_TOKEN }}" }
      - uses: game-ci/unity-builder@v4
        env:
          UNITY_LICENSE: ${{ secrets.UNITY_LICENSE }}
          UNITY_EMAIL: ${{ secrets.UNITY_EMAIL }}
          UNITY_PASSWORD: ${{ secrets.UNITY_PASSWORD }}
        with: { projectPath: sleepwalker-unity, targetPlatform: StandaloneWindows64, buildName: Sleepwalker }
      - uses: actions/upload-artifact@v4
        with: { name: windows-build, path: build/StandaloneWindows64, retention-days: 14 }
```

`.github/workflows/release.yml` (on `v*` tags): the same `rules` and `unity` jobs (100 bot seeds), then:

```yaml
  package:
    needs: unity
    runs-on: windows-latest
    environment: release                            # only this environment can read the release secrets
    env: { HAS_SIGNING: "${{ secrets.SIGNING_ENDPOINT != '' }}" }
    steps:
      - uses: actions/checkout@v5
      - uses: actions/download-artifact@v4
        with: { name: windows-build, path: build/windows }
      - name: Sign the game (skipped when no signing secret is set)
        if: env.HAS_SIGNING == 'true'
        run: sleepwalker-unity/tools/ci/sign.ps1 build/windows/Sleepwalker.exe
      - run: choco install innosetup -y --no-progress
      - run: iscc /DVersion=${{ github.ref_name }} sleepwalker-unity/installer/sleepwalker.iss   # -> build/Sleepwalker-Setup.exe
      - if: env.HAS_SIGNING == 'true'
        run: sleepwalker-unity/tools/ci/sign.ps1 build/Sleepwalker-Setup.exe
      - uses: softprops/action-gh-release@v2
        with: { files: "build/Sleepwalker-Setup.exe" }
  steam:
    needs: package
    runs-on: ubuntu-latest
    environment: release
    steps:
      - uses: actions/download-artifact@v4
        with: { name: windows-build, path: depot }
      - uses: game-ci/steam-deploy@v3
        with:
          username: ${{ secrets.STEAM_USERNAME }}
          configVdf: ${{ secrets.STEAM_CONFIG_VDF }}
          appId: ${{ vars.STEAM_APP_ID }}
          buildDescription: ${{ github.ref_name }}
          rootPath: depot
          depot1Path: .
          releaseBranch: internal                   # never 'default': going public is a human click
```

**Scripting backend.** GameCI builds Windows players on Linux runners with the **Mono** backend; IL2CPP for Windows needs a Windows build machine. Start with Mono everywhere. The rules are integer-only, so the backend can't change outcomes; switch release builds to IL2CPP later only if profiling shows a real gain (the nightly runner can build it).

**Minutes.** Unity jobs take roughly 15–25 minutes with a warm `Library` cache. GitHub's free monthly minutes for private repositories run out quickly at that rate, and Windows minutes count double. That is why Unity runs on pull requests and tags only, while the `dotnet` job runs on every push.

### 19.2 The one-click link for the developer

- **Installer:** every tag publishes `Sleepwalker-Setup.exe`. `https://github.com/<owner>/<repo>/releases/latest/download/Sleepwalker-Setup.exe` always points at the newest build. Bookmark it once. For a private repository, the browser must be signed in to GitHub.
- **Steam:** the password-protected `internal` beta branch updates on every tag. Pick it once under Properties → Betas; Steam auto-updates from then on.
- **Going public** is always a person pressing "Set build live" on the default branch in Steamworks. CI never does it.

### 19.3 Secrets and signing

| Secret | Use | Notes |
|---|---|---|
| `UNITY_LICENSE`, `UNITY_EMAIL`, `UNITY_PASSWORD` | GameCI activation (Personal) | `UNITY_LICENSE` is the contents of `Unity_lic.ulf` after adding a Personal licence in Unity Hub (Windows: `C:\ProgramData\Unity\Unity_lic.ulf`). Use a separate Unity account for CI if possible. |
| `STEAM_USERNAME`, `STEAM_CONFIG_VDF` | steamcmd login | A **separate build account** with only build-upload rights. `config.vdf` comes from one steamcmd login with Steam Guard, base64-encoded; refresh it when Steam asks. |
| `SIGNING_*` | Windows code signing | Azure Artifact Signing (about US$9.99/month; individuals in the USA and Canada only) or an OV certificate (about US$150–300/year). Steam builds work unsigned; the downloadable installer shows a SmartScreen warning without a signature. Plan: unsigned for the developer's own installs, signed before any external playtest installer (Open question 3). |
| `SENTRY_AUTH_TOKEN` | symbol upload | only if Sentry is approved; never commit `SentryCliOptions.asset` with a token in it |

### 19.4 Working with Claude in the cloud

- A cloud session **can** run the whole rules side: `apt-get install -y dotnet-sdk-8.0`, then `dotnet test` and the bots. That is how this chapter's code was checked. Put that install line in the environment's setup script.
- A cloud session **can't** open the Unity editor without a licence activation, so Unity compile errors, EditMode/PlayMode tests and builds come back from GameCI on the pull request. Keep pull requests small so that loop stays quick.
- Editor-only work (lighting bakes, APV, placing dream art, FMOD banks) is done by the developer locally. Claude can still write `.cs`, json, `house.txt`, `.inputactions`, `.uxml`/`.uss`, asmdefs and editor scripts like the sibling's `NightSceneBuilder`, which builds a scene from data by code.
- **If GameCI's Personal activation breaks** (Unity has changed activation before), the fallback is the self-hosted Windows runner on the developer's PC, where Unity Hub keeps the licence active. The `dotnet` job keeps guarding the rules either way.
- Every PR must pass CI before merge; `main` must always build.

---

## 20. Migration plan

### 20.1 From the sibling Unity greybox (what to change, in order)

| Step | From (sibling, today) | To (this chapter) | Done when |
|---|---|---|---|
| 1 | No `ProjectSettings/`, `Packages/` or `.meta` files committed; FBX committed without LFS | Commit them; Force Text; `.gitattributes` with LFS and `unityyamlmerge` | GameCI can open and build the project from a clean checkout |
| 2 | Rules tested only in Unity | Add `dotnet/` projects + the `rules` CI job | `dotnet test` passes in CI (**already true locally:** the sibling's 7 tests pass) |
| 3 | `House.cs`: static `Map`, 4-way `Snap(float, float)`, `Rng.Next()` returns `float`, hazards without window or bath | `HouseMap` from `house.txt`, `Fix.Snap8`, `SwRng` (ints), full hazard list; `House` kept only as rules v1 | the purity lint passes on `Rules/`; v1 golden replay recorded first |
| 4 | Night clock, spawns, drift timer in `NightDirector.Update()` with `Time.deltaTime`; hitstop via `Time.timeScale` | `NightSim` + `RulesDirector` in ticks; `NightRunner` bridge on unscaled time; hitstop in rules | a recorded night replays to the same hash in the editor and under `dotnet` |
| 5 | Enemy state machines, damage, parry window, HP and Lucidity in `Nightmare` / `DreamPlayer` (Vector3, floats) | `EnemyBrains`, `DreamerSim` on the Q10 dream plane; `Nightmare` becomes `EnemyView`, `DreamPlayer` becomes `PlayerRig` | **parity fixture:** the lab exports 20 seeds × 3 nights of bot inputs and outcomes; C# replays them within tolerance |
| 6 | `Keyboard.current` / `Mouse.current` reads; `OnGUI` HUD | Input System actions asset + rebinding; UI Toolkit HUD with Stir pips and notches | gamepad plays a full night; rebinding survives a restart |
| 7 | 75 s nights, no Stir, no chimes | 3–5 dream hours, chime checkpoints, Stir (all in `src/09`) | bot gates pass on Home 1 |
| 8 | `Tune` floats in seconds on an Inspector | `tune.json` in ticks + `TuneAsset` | one source of truth; CI reads it |
| 9 | `MeshyAnimators` makes one controller per character | base controller + Override Controllers; clip speed from attack phases | Animator-event audit passes |

*Parity note:* the greybox moves Theo and enemies with floats (`Math.hypot`, `atan2`), and the C# core uses Q10 integers, so per-tick movement parity is not expected. Expected: **identical discrete rules** (push, rug, hazard, drift, prep, end of night, RNG stream), and the bot table **within ±3 clean nights out of 60**. If it moves more, the port has a bug.

### 20.2 From the three.js greybox

The greybox moves to `lab/` when the repository splits. It stays a **2D top-down mechanic lab**: new enemy brains, prep objects and Director rules are tried there first, because a browser reload is instant. An idea "graduates" when it is ported to C# with its bot gates. The lab never ships and carries no art. The ELSEWHERE train, worlds and economy code stay in git history and are not carried over.

### 20.3 From the Godot sketches (v1.0)

All Godot code is **superseded** and kept in Appendix A for the record. Mapping:

| Godot (v1.0) | C# (v1.1) | Status |
|---|---|---|
| `rules/sw_rng.gd`, `fix.gd` | `Rules/Core/Math.cs` (`SwRng`, `Fix`, `Cell`, `Fnv`) | ported, tested |
| `rules/input_frame.gd`, `sim_event.gd` | `Rules/Night/NightSim.cs` (`InputFrame`, `SimEvent`) | ported, tested |
| `rules/night_sim.gd`, `drift_planner.gd` | `NightSim`, `DriftPlanner` (+ 8-way, Stir, chimes) | ported and extended, tested |
| `content/defs/house_map.gd`, `dream_zone.gd` | `Rules/Content/HouseMap.cs` | ported, tested |
| `services/save_codec.gd` | `Saves/SaveCodec.cs` | ported, tested |
| `bridge/night_runner.gd` | `Runtime/Bridge/NightRunner.cs` (§4.3) | sketch, untested |
| `.tres` content | `house.txt` + json + ScriptableObjects | format decided (§7) |
| `tools/run_bots.gd` | `dotnet/Bots` (§18.2) | sketch, untested |
| GodotSteam, GdUnit4, Movie Maker screenshots, `export_presets.cfg` | Steamworks.NET, NUnit/UTF, PlayMode capture, GameCI | replaced |

Rough effort (developer + Claude): steps 1–3 about 1 week; steps 4–5 about 2–3 weeks (they are the real port); steps 6–9 belong to the vertical slice (chapter 10).

---

## 21. Where the sibling Unity project disagrees with this chapter

Read on branch `claude/project-thread-404h4r`, commit `5e7ee62`. None of these are mistakes for a first playable greybox; they are the list of things to change before content production.

| # | Sibling today | This chapter / canon | Fix (§20 step) |
|---|---|---|---|
| 1 | Night timing, spawns, enemy AI, damage, parry, HP and Lucidity live in MonoBehaviours (`NightDirector`, `Nightmare`, `DreamPlayer`) using `Time.deltaTime`, `Vector3` and float timers | All scored logic in `Sleepwalker.Rules`, integer ticks | 4, 5 |
| 2 | Hitstop sets `Time.timeScale = 0.05`, which also slows the night clock | Rules hitstop in ticks; bridge on unscaled time | 4 |
| 3 | `House.Snap(float, float)` is 4-way; `Rng.Next()` returns a float (purity lint fails on both lines) | `Fix.Snap8` with cardinal bias (canon ruling 2); `SwRng` returns ints | 3 |
| 4 | 75-second nights, no Stir, no chimes | 3–5 dream hours with chime checkpoints; Stir with 3 pips (canon rulings 3–4) | 7 |
| 5 | Hazards: stairs, stove, hearth, front door | + window, bath/water; slippery cells | 3 |
| 6 | No `ProjectSettings/`, `Packages/`, `.meta` files or `.gitattributes`; README says "create a URP project in this folder"; six FBX files (~11 MB) committed without LFS | Commit all three; LFS for binaries; Force Text | 1 |
| 7 | Spawn rift choice uses `Vector3.Distance` + float RNG in a MonoBehaviour | `RulesDirector` with cell distances and `SwRng.Range` | 4 |
| 8 | Input read straight from `Keyboard.current` / `Mouse.current`; `OnGUI` HUD | Input System actions + rebinding; UI Toolkit | 6 |
| 9 | Rules namespace `Sleepwalker`, type `Tile` | Namespace `Sleepwalker.Rules`, type `Cell` (canon says "cells") | 3 (rename; a small change) |
| 10 | Unity project lives inside the `golf_game` repo, whose `CLAUDE.md` describes a different game | Own repository, or at least its own `CLAUDE.md` and path-filtered workflows | Open question 1 |

**Where the sibling already matches:** `Sleepwalker.Rules` with `noEngineReferences: true`; tests in a separate asmdef that references only Rules; `Grid.Size = 1.6` m per house step (0.8 m × 2); root motion off and "gameplay moves bodies, clips only animate them"; Animator triggers set from state changes; Humanoid for Sleeper, Theo and Bailiff, Generic for the Lodger, Reacher and Mite; one FBX per character with `Armature|<clip>` takes.

**Inside the pack:** the sibling draft `characters/13` (decision 2) says "all humanoid, all on one skeleton", but its Unity caveat (and the sibling importer) make the Lodger and Reacher Generic; chapter 11 §2 settles it (Humanoid for people, Generic for objects). The draft also allows a `NavMeshAgent` to move enemies; this chapter and chapter 11 limit NavMesh to decorative creatures no rule reads (§9).

---

## Challenge to canon

None. Everything checked supports the canon engine choice and rulings:
- Unity 6000.6.12f1 (canon ruling 10) has everything this chapter uses, and 6.3 LTS (supported to Dec 2027) is a safe fallback.
- The licence terms fit a solo developer (Personal up to US$200k, no runtime fee, optional splash).
- The rules core runs under plain `dotnet` without Unity.
- The greybox RNG ports bit for bit.

Watch items, for chapters 07 and 10 rather than challenges:
1. **GameCI Personal activation** is the fragile link in CI. The `dotnet` job and the self-hosted fallback cover it.
2. **Unity 6.7 LTS and CoreCLR.** Plan one upgrade, and avoid Mono-specific tricks in runtime code.

---

## Decisions made

1. Unity 6000.6.12f1 (canon ruling 10; 6.3 LTS `6000.3.x` as the fallback), URP, Windows x64; one planned move to the next LTS (6.7) before Home 2 production, via an ADR.
2. Repository layout as §3, built on the sibling's `sleepwalker-unity/`. Commit `ProjectSettings/`, `Packages/` and `.meta` files; Force Text; Git LFS for binaries. Split into its own repository before the vertical slice (recommended).
3. Assemblies: `Sleepwalker.Rules`, `Sleepwalker.Rules.Bots` and `Sleepwalker.Saves` are pure C# (`noEngineReferences`). `Sleepwalker` (runtime), `Sleepwalker.Steam`, `Sleepwalker.Editor`, `Sleepwalker.Tests`, `Sleepwalker.Tests.PlayMode` sit on top.
4. The rules core is integer-only, mulberry32, fixed 60 Hz, guarded by asmdef and lint. The same files compile under `dotnet` (C# 9, netstandard2.1, NUnit 3.14).
5. `NightRunner` with its own unscaled accumulator is the only writer of sim state. Hitstop and Slow dream never change what a tick does.
6. Pushes use `Snap8` (`DIAG_RATIO` 5206/10000) through quarter-turn ×2 zones, with no corner cutting. Rules version 1 keeps the greybox's 4-way snap for old replays.
7. Stir is an integer in the rules (×60), shown as 3 pips, waking at 100.
8. Nights are 3–5 dream hours with chime checkpoints stored as inputs; quitting mid-night resumes at the last chime.
9. Content: rules data in `house.txt` + json read by both runners; ScriptableObjects for art, audio and live tuning. No Addressables until a measured trigger.
10. Two directors: the Rules Director (scored, `SwRng`) and the Atmosphere Director (presentation). NavMesh never moves enemies, household members or pets; only decorative creatures no rule reads.
11. Characters: the code-built Blender generator (plus CC0) → Blender detail → FBX → Humanoid or Generic → base Animator + Override Controllers. Rules events drive Animator triggers; animation events never touch rules; root motion off.
12. Input System actions asset, once-per-tick `InputFrame`, full rebinding saved as JSON overrides.
13. Saves: 3 slots, autosave at dusk and dawn (ring of 3), last-good backup, gzip JSON envelope with FNV crc, forward-only migrations, Steam Auto-Cloud (`WinAppDataLocalLow`).
14. Audio through `IAudio` (FMOD + Steam Audio, `NullAudio` fallback); banks committed so CI never needs FMOD Studio.
15. Unity Localization with a CSV source and a pseudo-locale check.
16. Steamworks.NET in its own assembly, no-op without Steam; achievements from events only.
17. Telemetry and crash data opt-in and local; crash reports carry replays that rerun under `dotnet`.
18. Mods are data-only; never DLLs, AssetBundles or scenes.
19. Tests: `dotnet` (lint, unit, validators, golden replays, bots with per-home gates) on every push; Unity EditMode + PlayMode on pull requests; screenshots, perf, soak and cross-runtime hashes nightly on a self-hosted Windows runner.
20. CI/CD: GitHub Actions + GameCI (Mono backend, Linux builders); tags make a GitHub Release installer with a stable link and upload to Steam's `internal` branch. Going public is manual.

## Open questions

1. **Repository:** split `sleepwalker-unity/` out of `golf_game` into its own repository now (recommended), or keep it there with path-filtered workflows and a separate `CLAUDE.md`?
2. ~~**Meshy plan.**~~ **Resolved (canon ruling 9):** no paid plan; the code-built generator plus CC0 is the pipeline.
3. **Code signing:** which country is the developer in? This decides Azure Artifact Signing (USA/Canada individuals) vs an OV certificate vs no signing until the first external playtest.
4. **Native Linux depot:** ship one later (better Deck behaviour, but a second build to support) or stay Windows-only under Proton? Default: Windows-only.
5. **Git LFS budget:** art and audio for 8 homes will outgrow GitHub's free LFS quota. Options: paid LFS data packs, an external asset bucket, or committing only compressed exports. Chapter 10 should size it against chapter 06's asset plan.
6. **Crash upload:** Unity Diagnostics, Sentry, or local reports only at launch? Needs a pricing check and privacy wording.
7. **Self-hosted runner:** is the developer willing to leave a GitHub runner service on their Windows PC for nightly screenshots, perf and the GameCI fallback? Without it, those checks are manual before each milestone.
8. **GitHub Actions minutes:** is the repository public (free minutes) or private (Unity jobs on pull requests and tags only, as designed)?
9. **Achievements with rule-changing assists:** keep them enabled (recommended, kinder) or mark them? A design call for chapter 02 or 10.
10. **Steam build account:** create a dedicated Steamworks user for CI (recommended) instead of the owner account's Steam Guard file.

## Sources

- Unity 6.3 LTS announcement (4 Dec 2025, two years of support): https://unity.com/blog/unity-6-3-lts-is-now-available ; supported releases (6.3 LTS to Dec 2027, 6.0 LTS to Oct 2026): https://unity.com/releases/unity-6/support
- Unity 6.7 still in beta (`6000.7.0b8`): https://unity.com/releases/editor/beta/6000.7.0b8 ; 2026 roadmap (quarterly updates through 6.7 LTS, CoreCLR player experiment): https://digitalproduction.com/2025/11/26/unitys-2026-roadmap-coreclr-verified-packages-fewer-surprises/
- Runtime Fee cancelled; Personal threshold US$200k; splash optional in Unity 6 Personal: https://unity.com/blog/unity-is-canceling-the-runtime-fee
- GameCI activation for Personal (UNITY_LICENSE from `Unity_lic.ulf`, UNITY_EMAIL, UNITY_PASSWORD): game.ci/docs/github/activation (read through a mirror: https://proxy-dev.blitzz.co/proxy/123456/game.ci/docs/github/activation) ; Personal manual activation ended 2023: https://discussions.unity.com/t/unity-no-longer-supports-manual-activation-of-personal-licenses/926760
- Unity Test Framework 1.5.1 changelog (moved into Unity's source): https://docs.unity3d.com/Packages/com.unity.test-framework@1.5/changelog/CHANGELOG.html ; command-line test runs (6.3): https://docs.unity.com/en-us/engine/6000.3/manual/programming-environment/test-framework-introduction/reference-command-line
- Steamworks.NET install by git URL: https://steamworks.github.io/installation ; releases (2025.163.0, SDK 1.63): https://github.com/rlabrecque/Steamworks.NET/releases ; NuGet AnyCPU 2026.165.3 (SDK 1.65, not for Unity): https://www.nuget.org/packages/steamworks.net.anycpu
- Facepunch.Steamworks releases (2.5.2): https://github.com/Facepunch/Facepunch.Steamworks/releases ; Unity Platform Toolkit for Steam changelog: https://docs.unity3d.com/Packages/com.unity.platformtoolkit.steam@1.0/changelog/CHANGELOG.html
- Meshy Rigging API (biped/quadruped, ≤ 380k tris, FBX + GLB, 402 on free plan): https://docs.meshy.ai/api/rigging-and-animation ; Animation API (action_ids up to 10, merged file, fps 24/25/30/60): https://docs.meshy.ai/en/api/animation ; commercial use (paid: private ownership; free: CC BY 4.0): https://intercom.help/meshy/en/articles/16102098-can-i-use-meshy-assets-commercially
- FMOD free Indie licence (under US$200k revenue, under US$500k budget): https://gamedeveloper.com/audio/small-developers-and-creators-can-now-use-fmod-studio-for-free
- Unity Diagnostics replaces Cloud Diagnostics from 6.2: https://docs.unity.com/en-us/cloud-diagnostics/migration ; Sentry Unity native support (Windows via Crashpad): https://docs.sentry.io/platforms/unity/native-support/
- Carried from v1.0: Steam Direct fee https://partner.steamgames.com/doc/gettingstarted/appfee ; onboarding https://partner.steamgames.com/doc/gettingstarted/onboarding ; Steam Deck criteria https://partner.steamgames.com/doc/steamdeck/compat ; steam-deploy https://github.com/game-ci/steam-deploy ; Windows code signing options https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options

---

## Appendix A. Godot 4 sketches from v1.0 (SUPERSEDED)

> **Superseded by v1.1.** The user chose Unity 6 (canon v1.1). These GDScript sketches ran headless in Godot 4.7.2 when v1.0 was written and are kept only as a record of the reasoning. Their C# replacements are in §5, §13 and `src/09/`. Do not build on them.

`game/bridge/night_runner.gd` (this one was never run)

```gdscript
## Bridge: owns the NightSim, feeds it one InputFrame per tick, fans events out. The only writer of sim state.
class_name NightRunner
extends Node

const TICK := 1.0 / 60.0
var sim: NightSim
var inputs := PackedInt64Array()      # the replay: one packed InputFrame per tick
var speed := 1.0                      # Slow dream assist sets 0.75; rules never see it
var _acc := 0.0

func start(home: HomeDef, night_index: int, run: RunState) -> void:
	sim = NightSim.new(home, night_index, run.seed, run.prep, run.bed)
	inputs.clear()
	_acc = 0.0

func _process(delta: float) -> void:
	if sim == null or sim.outcome != NightSim.Outcome.NONE or get_tree().paused:
		return
	_acc += minf(delta, 0.1) * speed          # clamp: a hitch never runs more than 6 ticks at once
	while _acc >= TICK and sim.outcome == NightSim.Outcome.NONE:
		_acc -= TICK
		var f := InputRouter.sample_frame()     # quantised ints: move, yaw (binary angle), buttons
		inputs.append(f.pack())
		sim.step(f)
		for e in sim.events:
			Events.sim_event.emit(e)            # views, audio, subtitles, rumble, telemetry listen here
	if sim.outcome != NightSim.Outcome.NONE:
		Game.end_night(sim, inputs)

## Presentation calls this to draw between ticks (0..1). Drawing only.
func alpha() -> float:
	return _acc / TICK
```

`game/rules/sw_rng.gd`

```gdscript
## Seeded RNG for the rules core: mulberry32, bit-identical to the three.js greybox.
## Never use randf()/randi() in rules/: the engine's generator may change between versions.
class_name SwRng
extends RefCounted

const MASK := 0xFFFFFFFF
var state: int

func _init(seed: int) -> void:
	state = seed & MASK

## 32-bit multiply without overflowing GDScript's 64-bit int (split into 16-bit halves).
static func imul(a: int, b: int) -> int:
	var lo := (a & 0xFFFF) * (b & 0xFFFF)
	var mid := (((a >> 16) & 0xFFFF) * (b & 0xFFFF) + (a & 0xFFFF) * ((b >> 16) & 0xFFFF)) & 0xFFFF
	return (lo + (mid << 16)) & MASK

## Next unsigned 32-bit value.
func next_u32() -> int:
	state = (state + 0x6D2B79F5) & MASK
	var t := state
	t = imul(t ^ (t >> 15), t | 1)
	t = (t ^ ((t + imul(t ^ (t >> 7), t | 61)) & MASK)) & MASK
	return (t ^ (t >> 14)) & MASK

## Integer in [0, n). Rules never need floats from the RNG.
func range_i(n: int) -> int:
	return (next_u32() * n) >> 32
```

**Fixed-point helpers:**

`game/rules/fix.gd`

```gdscript
## Fixed-point helpers. Positions are integers in 1/1024 tile (Q10); no floats in scored code.
class_name Fix
extends RefCounted

const ONE := 1024

## Integer square root (floor), same answer on every CPU.
static func isqrt(n: int) -> int:
	if n <= 0:
		return 0
	var x := n
	var y := (x + 1) >> 1
	while y < x:
		x = y
		y = (x + n / x) >> 1
	return x

static func dist(a: Vector2i, b: Vector2i) -> int:
	var d := b - a
	return isqrt(d.x * d.x + d.y * d.y)

## Snaps a vector to one of 4 grid directions: how a blow's angle becomes one step of the body.
## Ties go to the x axis, exactly like the greybox's snap().
static func snap4(v: Vector2i) -> Vector2i:
	if v == Vector2i.ZERO:
		return Vector2i(0, 1)
	if absi(v.x) >= absi(v.y):
		return Vector2i(signi(v.x), 0)
	return Vector2i(0, signi(v.y))
```

**Input frame** (what a replay stores, 40 bits a tick, about 1.2 MB raw for a 2-minute night and far smaller once run-length compressed):

`game/rules/input_frame.gd`

```gdscript
## One tick of player intent, already quantised, so a replay is just a list of these.
class_name InputFrame
extends RefCounted

var move: Vector2i            # each axis -127..127
var yaw: int                  # binary angle 0..65535 (camera yaw, quantised by the bridge)
var buttons: int              # bit flags below

const SWING := 1
const DASH := 2
const BLOCK := 4
const LUCID := 8
const PEEK := 16

func pack() -> int:  # 8+8+16+8 bits: what the replay file stores
	return ((move.x + 128) & 0xFF) | (((move.y + 128) & 0xFF) << 8) | ((yaw & 0xFFFF) << 16) | ((buttons & 0xFF) << 32)

static func unpack(v: int) -> InputFrame:
	var f := InputFrame.new()
	f.move = Vector2i((v & 0xFF) - 128, ((v >> 8) & 0xFF) - 128)
	f.yaw = (v >> 16) & 0xFFFF
	f.buttons = (v >> 32) & 0xFF
	return f
```

**Events**, the only way the core talks:

`game/rules/sim_event.gd`

```gdscript
## Everything the core tells the outside world. Presentation, audio, subtitles, telemetry and tests all read these.
class_name SimEvent
extends RefCounted

enum Kind { TELEGRAPH, HIT, PARRY, PUSH, BUMP, RUG_CATCH, DRIFT, HAZARD, DAWN, PANIC, SPAWN }
var kind: Kind
var tick: int
var cell: Vector2i
var dir: Vector2i
var data: int  # steps, damage or enemy id, depending on kind

static func make(k: Kind, t: int, c: Vector2i, d := Vector2i.ZERO, v := 0) -> SimEvent:
	var e := SimEvent.new()
	e.kind = k; e.tick = t; e.cell = c; e.dir = d; e.data = v
	return e
```

**The night** (excerpt: the Sleeper, the push resolver, drift and the state hash; `DreamerSim`, `EnemyBrains` and `Director` plug in at the marked line):

`game/rules/night_sim.gd`

```gdscript
## One night of rules. Pure: no Nodes, no engine physics, no clocks. Step it, read state and events.
class_name NightSim
extends RefCounted

enum Outcome { NONE, DAWN, HAZARD, PANIC }

var home: HomeDef
var night: NightScript
var tick := 0
var rng: SwRng
var body_cell: Vector2i
var body_moves: Array[Vector2i] = []
var drift_ticks := 0
var locked: Array[Vector2i] = []
var rugs: Array[Vector2i] = []
var outcome := Outcome.NONE
var hazard := &""
var events: Array[SimEvent] = []   # cleared at the start of every step

func _init(h: HomeDef, night_index: int, seed: int, prep: Dictionary, bed: StringName) -> void:
	home = h
	night = h.nights[night_index]
	rng = SwRng.new(seed * 7919 + night_index * 104729)
	body_cell = h.house.beds[bed]
	for i in prep.get("locked", []):
		locked.append(h.house.doors[i])
	for c in prep.get("rugs", []):
		rugs.append(c)

## The body can shuffle out of the front door, but never through a wall, table or locked door.
func body_blocked(c: Vector2i) -> bool:
	var t := home.house.tile(c)
	if t == "f":
		return false
	return t == "#" or t == "t" or (t == "d" and locked.has(c))

## Pushes the Sleeper up to `steps` tiles in house space. Wall = bump, rug = stop, hazard = night over.
func push_body(dir: Vector2i, steps: int, why := SimEvent.Kind.PUSH) -> void:
	for i in steps:
		if outcome != Outcome.NONE:
			return
		var next := body_cell + dir
		if body_blocked(next):
			events.append(SimEvent.make(SimEvent.Kind.BUMP, tick, body_cell, dir))
			return
		body_cell = next
		body_moves.append(next)
		events.append(SimEvent.make(why, tick, next, dir, i + 1))
		var hz := home.house.hazard_at(next)
		if hz != &"":
			outcome = Outcome.HAZARD
			hazard = hz
			events.append(SimEvent.make(SimEvent.Kind.HAZARD, tick, next, dir))
			return
		if rugs.has(next):
			events.append(SimEvent.make(SimEvent.Kind.RUG_CATCH, tick, next, dir))
			return

## A blow that lands in the dream: direction is in dream space, the zone turns it into a house step.
func push_from_dream(dream_dir: Vector2i, steps: int) -> void:
	var zone := home.zone_for(body_cell)
	var house_dir := Fix.snap4(dream_dir)
	if zone:
		house_dir = zone.dream_to_house_dir(house_dir)
	push_body(house_dir, steps)

func step(input: InputFrame) -> void:
	events.clear()
	if outcome != Outcome.NONE:
		return
	tick += 1
	# ... DreamerSim.step(self, input); Director.step(self); EnemyBrains.step(self) go here ...
	if not rugs.has(body_cell):
		drift_ticks += 1
	if drift_ticks >= night.drift_period_ticks:
		drift_ticks = 0
		var path := DriftPlanner.path(self)
		if path.size() > 0:
			push_body(path[0] - body_cell, 1, SimEvent.Kind.DRIFT)
	if outcome == Outcome.NONE and tick >= night.length_ticks:
		outcome = Outcome.DAWN
		events.append(SimEvent.make(SimEvent.Kind.DAWN, tick, body_cell))

## FNV-1a over the state that matters. Replays and CI compare this, never floats or engine hashes.
func state_hash() -> int:
	var h := 0x811C9DC5
	for v in [tick, body_cell.x, body_cell.y, drift_ticks, outcome, rng.state]:
		h = SwRng.imul(h ^ (v & 0xFFFFFFFF), 0x01000193)
	return h
```

`game/rules/drift_planner.gd`

```gdscript
## Where the sleepwalking body heads on its own: the nearest reachable hazard (breadth-first, fixed neighbour order).
class_name DriftPlanner
extends RefCounted

const DIRS: Array[Vector2i] = [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]

static func path(sim: NightSim) -> Array[Vector2i]:
	var start := sim.body_cell
	var prev := {start: start}
	var queue: Array[Vector2i] = [start]
	var i := 0
	while i < queue.size():
		var cur := queue[i]
		i += 1
		if cur != start and sim.home.house.hazard_at(cur) != &"":
			var out: Array[Vector2i] = []
			while cur != start:
				out.push_front(cur)
				cur = prev[cur]
			return out
		for d in DIRS:
			var n := cur + d
			if not prev.has(n) and not sim.body_blocked(n):
				prev[n] = cur
				queue.append(n)
	return []
```

`game/content/defs/house_map.gd`

```gdscript
## The real house as a tile grid. Authored as text so diffs are readable and Claude can edit it.
class_name HouseMap
extends Resource

## One string per row. Legend: # wall  . floor  b bed  c couch (a bed too)  s stairs  k stove
## h hearth  f front door  d door  w window  t table  ~ bath
@export var rows: PackedStringArray
@export var tile_size_m: float = 0.75
## Door cells that prep can lock, in a stable order (index = save id).
@export var doors: Array[Vector2i] = []
@export var beds: Dictionary = {}  # bed_id -> Vector2i

const HAZARDS := {"s": &"stairs", "k": &"stove", "h": &"hearth", "f": &"front_door", "w": &"window", "~": &"bath"}

func size() -> Vector2i:
	return Vector2i(rows[0].length(), rows.size())

func tile(c: Vector2i) -> String:
	if c.y < 0 or c.y >= rows.size() or c.x < 0 or c.x >= rows[c.y].length():
		return "#"
	return rows[c.y][c.x]

func hazard_at(c: Vector2i) -> StringName:
	return HAZARDS.get(tile(c), &"")

## Returns a list of problems; empty means the map is usable. CI runs this on every home.
func validate() -> PackedStringArray:
	var errs := PackedStringArray()
	var w := rows[0].length()
	for i in rows.size():
		if rows[i].length() != w:
			errs.append("row %d has length %d, expected %d" % [i, rows[i].length(), w])
	for id in beds:
		if not tile(beds[id]) in ["b", "c"]:
			errs.append("bed %s is not on a bed or couch tile" % id)
	for d in doors:
		if tile(d) != "d":
			errs.append("door %s is not on a 'd' tile" % d)
	return errs
```

`game/services/save_codec.gd`

```gdscript
## Turns bytes into a live save, or a plain-words reason why not. Pure, so CI fuzzes it.
## Same rules as the greybox's saves.ts: migrate forward, validate, never overwrite a good save with a bad one.
class_name SaveCodec
extends RefCounted

const MAGIC := "SLPW"
const SAVE_VERSION := 4

## One step per version. Each only adds or moves fields; none deletes player progress.
static func migrate_once(v: int, d: Dictionary) -> Dictionary:
	match v:
		1: return _v1_to_v2(d)  # v2: sleep debt per home instead of global
		2: return _v2_to_v3(d)  # v3: prep stored as ids, not tile indexes
		3: return _v3_to_v4(d)  # v4: rules_version recorded per home
	return d

static func encode(data: Dictionary, game_version: String) -> PackedByteArray:
	var body := JSON.stringify(data, "", true)  # sorted keys: same save, same bytes
	var env := {"magic": MAGIC, "save_version": SAVE_VERSION, "game_version": game_version,
		"crc": hash_crc(body), "data": body}
	return JSON.stringify(env).to_utf8_buffer().compress(FileAccess.COMPRESSION_GZIP)

static func decode(bytes: PackedByteArray) -> Dictionary:
	var raw := bytes.decompress_dynamic(4 * 1024 * 1024, FileAccess.COMPRESSION_GZIP)
	if raw.is_empty():
		return {ok = false, reason = "the file is damaged or cut short"}
	var env = JSON.parse_string(raw.get_string_from_utf8())
	if typeof(env) != TYPE_DICTIONARY or env.get("magic") != MAGIC:
		return {ok = false, reason = "it is not a SLEEPWALKER save (or it was cut short)"}
	if hash_crc(env.data) != int(env.crc):
		return {ok = false, reason = "the file is damaged"}
	var v := int(env.save_version)
	if v > SAVE_VERSION:
		return {ok = false, reason = "it was made by a newer version of the game"}
	var data: Dictionary = JSON.parse_string(env.data)
	while v < SAVE_VERSION:
		data = migrate_once(v, data)
		v += 1
	var bad := validate(data)
	if bad != "":
		return {ok = false, reason = bad}
	return {ok = true, data = data, migrated = int(env.save_version) < SAVE_VERSION}

## Invariants a save must hold before it may become the live game.
static func validate(d: Dictionary) -> String:
	if not d.has("homes") or typeof(d.homes) != TYPE_DICTIONARY:
		return "it has no home progress"
	for id in d.homes:
		var h: Dictionary = d.homes[id]
		if int(h.get("injuries", 0)) < 0 or int(h.get("debt", 0)) < 0:
			return "home %s has impossible numbers" % id
		if not h.has("rules_version"):
			return "home %s does not say which rules it uses" % id
	return ""

static func hash_crc(s: String) -> int:  # FNV-1a, stable across engine versions
	var h := 0x811C9DC5
	for b in s.to_utf8_buffer():
		h = SwRng.imul(h ^ b, 0x01000193)
	return h

static func _v1_to_v2(d: Dictionary) -> Dictionary:
	for id in d.get("homes", {}):
		d.homes[id]["debt"] = int(d.get("debt", 0))
	d.erase("debt")
	return d

static func _v2_to_v3(d: Dictionary) -> Dictionary:
	for id in d.get("homes", {}):
		d.homes[id]["prep_ids"] = d.homes[id].get("prep_ids", [])
	return d

static func _v3_to_v4(d: Dictionary) -> Dictionary:
	for id in d.get("homes", {}):
		d.homes[id]["rules_version"] = d.homes[id].get("rules_version", 1)  # everything before v4 used rules 1
	return d
```

*End of Appendix A.*
