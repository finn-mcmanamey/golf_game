# Sleepwalker (Unity)

First-person surreal horror. Every blow that lands on you in the dream shoves the Sleeper's real body
one tile through their real house, toward the stairs, stove, hearth and front door. Keep them asleep until dawn.

## Open it
This folder **is** the Unity project. Open it in **Unity 6000.6.12f1** (pinned in `ProjectSettings/ProjectVersion.txt`)
from Unity Hub, then menu **Sleepwalker > Build Night Scene** and press Play.

## Build and test from the command line
With the `unity` CLI (or `Unity.exe -batchmode -projectPath .` and the same method):

| What | Command |
|---|---|
| Build the scene + `Builds/Windows/Sleepwalker.exe` | `unity run . -- -executeMethod Sleepwalker.EditorTools.NightSceneBuilder.BuildFromCli -logFile build.log` |
| Run every EditMode test | `unity test . --mode EditMode --output results.xml` |
| Screenshot the player | `Builds/Windows/Sleepwalker.exe -shot out.png -shotMode night` (see `Runtime/DevShot.cs`) |

The player builds with Mono. IL2CPP needs the Visual Studio C++ build tools, which aren't installed on the dev PC yet.

## Repo rules
- **Force Text** serialisation and **Visible Meta Files** are on: commit every `.meta` file with its asset.
- `.gitattributes` marks scenes, prefabs and other YAML for Unity's merge tool. Once per machine, tell git where it is:
  `git config merge.unityyamlmerge.driver "'C:/Program Files/Unity/Hub/Editor/6000.6.12f1/Editor/Data/Tools/UnityYAMLMerge.exe' merge -p %O %B %A %A"`
- **Licence ledger:** every file under `Assets/` needs a row in `LEDGER.csv` (file, source, licence, author). The test
  `LedgerTests` fails otherwise. For files we made, `powershell -File tools/ledger_add_missing.ps1` adds the rows.
  Allowed licences: own work, CC0, Fab Standard, Asset Store EULA, Meshy paid-plan output, CC BY 4.0 (with a `CREDITS.md` line).
- Design decisions live in `Docs/DECISIONS.md`; bigger ones get an ADR in `Docs/adr/`. The design pack is `Docs/pack/`.

## Controls
WASD move · mouse look · LMB swing · RMB block (tap just before a hit to parry) · Space dash ·
hold Q to peek at the real house · E spends lucidity to guide them one step home · R restarts.

## Layout
| Folder | What |
|---|---|
| `Rules/` | Pure C# house rules: map, push, rugs, locked doors, drift. No UnityEngine, deterministic, unit-tested. |
| `Runtime/` | Player, nightmares, the night clock, Sleeper + Tether drawing, animator bridge. Tuning lives in `Tune` on the NightDirector. |
| `Editor/` | Scene builder (level is generated from `House.Map`) and the Meshy importer. |
| `Characters/` | The six code-built characters (see below). |
| `Tests/` | Edit-mode tests: rules, greybox golden cases, the licence ledger. |

## Characters
Put each character in `Assets/Sleepwalker/Characters/<Name>/`: `<Name>.fbx` (rigged model) and `<Name>_<clip>.fbx` per
animation, where clip is `idle, walk, run, telegraph, attack, hit, stagger, die`. Then **Sleepwalker > Wire Characters**
(Build Night Scene runs it too). The scene uses `Sleeper`, `Mite` (for the paper-bat divers) and `Lodger` (the wardrobe); `Theo`, `Reacher` and `Bailiff` are imported for later homes. Root motion stays off:
gameplay moves bodies, clips only animate them.
