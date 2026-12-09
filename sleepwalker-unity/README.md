# Sleepwalker (Unity)

First-person surreal horror. Every blow that lands on you in the dream shoves the Sleeper's real body
one tile through their real house, toward the stairs, stove, hearth and front door. Keep them asleep until dawn.

## Open it
1. Create a Unity 6 project with the **Universal 3D (URP)** template in this folder (or copy `Assets/Sleepwalker` into one).
2. Menu **Sleepwalker > Build Night Scene**, then press Play.

Command line: `Unity -batchmode -projectPath . -executeMethod Sleepwalker.EditorTools.NightSceneBuilder.BuildFromCli -quit`
builds the scene and a Windows player in `Builds/Windows/`.

## Controls
WASD move · mouse look · LMB swing · RMB block (tap just before a hit to parry) · Space dash ·
hold Q to peek at the real house · E spends lucidity to guide them one step home · R restarts.

## Layout
| Folder | What |
|---|---|
| `Rules/` | Pure C# house rules: map, push, rugs, locked doors, drift. No UnityEngine, deterministic, unit-tested. |
| `Runtime/` | Player, nightmares, the night clock, Sleeper + Tether drawing, animator bridge. Tuning lives in `Tune` on the NightDirector. |
| `Editor/` | Scene builder (level is generated from `House.Map`) and the Meshy importer. |
| `Characters/` | Drop Meshy exports here (see below). |
| `Tests/` | Edit-mode tests for the rules. |

## Meshy characters
Put each character in `Assets/Sleepwalker/Characters/<Name>/`: `<Name>.fbx` (rigged model) and `<Name>_<clip>.fbx` per
animation, where clip is `idle, walk, run, telegraph, attack, hit, stagger, die`. Then **Sleepwalker > Wire Characters**
(Build Night Scene runs it too). The scene uses `Sleeper`, `Mite` (for the paper-bat divers) and `Lodger` (the wardrobe); `Theo`, `Reacher` and `Bailiff` are imported for later homes. Root motion stays off:
gameplay moves bodies, clips only animate them.
