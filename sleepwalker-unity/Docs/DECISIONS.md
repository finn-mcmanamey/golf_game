# Decisions log

Choices made while you slept (night of 9 Dec 2026). Each took the option I'd recommend. Any of them is easy to change.

| # | Decision | Why | How to change it |
|---|---|---|---|
| 1 | Unity 6000.6.12f1 (latest Unity 6), URP, Input System only | The newest Unity 6 release, and the brief asked for URP + Input System | `ProjectSettings/ProjectVersion.txt` |
| 2 | Wrote an art bible and a `Palette` class before any visual work | Every colour comes from one place, so the whole game stays one style | `Docs/ART_BIBLE.md`, `Runtime/Palette.cs` |
| 3 | The HUD is UI Toolkit (UXML + USS), and the old `OnGUI` is gone | UI Toolkit is Unity's current runtime UI, styled like a web page and easy to restyle | `Assets/Sleepwalker/UI/Hud.uss` |
| 4 | The game starts on an intro card and stays frozen until you click or press Space | The player learns the one big idea (hits shove the Sleeper) before anything can hurt them | `NightDirector.Begin()` |
| 5 | Restarting skips the intro card, and coaching prompts only show once per session | Teaching once is helpful. Teaching on every retry is nagging | `Hud.Once()` |
| 6 | Night 1 is a gentle teaching night: 1 Mite, 1 Mite, pairs, the Lodger at 44 s, then trios | You said the fight feels nice but nobody knows what to do. The ramp teaches one thing at a time | `Rules/NightPlan.cs` (tested) |
| 7 | Surviving to dawn moves you to night 2, which uses the old, harder schedule | Gives winning a reward and a reason to play again | `NightDirector.Restart()` |
| 8 | Hazard tiles glow red in the dream itself and pulse faster when the Sleeper gets close | "Red = danger" should be readable without holding Q | `Runtime/HazardGlow.cs` |
| 9 | A danger banner appears when the Sleeper is 2 or fewer steps from a hazard | The most important number in the game was hidden | `Hud.Update()` |
| 10 | The end screen names what happened and gives one matching tip | Every loss should teach the next attempt | `NightDirector.EndNight()` |
| 11 | Added `DevShot`: the built game can photograph itself from the command line | So I could check every visual change overnight without you. It does nothing unless started with `-shot` | `Runtime/DevShot.cs` |
| 12 | Commits stay on this PC and aren't pushed | Pushing needs your GitHub sign-in | Run `git push` in the morning |
| 13 | Every texture is painted in code (`TextureForge`): floorboards, damask wallpaper, plaster, brick, a rug, faceless portraits | No downloads and no licences to check, and every build looks identical | `Editor/TextureForge.cs` |
| 14 | The greybox house became a dressed house built from the same text map (`DreamDresser`) | The level stays a few lines of text you can edit, but now has trim, doorframes, windows, furniture, a real stairwell, a stove, a hearth and a half-open front door | `Editor/DreamDresser.cs` |
| 15 | The stairwell is an open drop lit red from below, fenced by a banister | The deadliest hazard should look deadly, and the banister stops *you* falling in while the Sleeper still can | `DreamDresser.Stairwell()` |
| 16 | Lighting: a cold moon through windows (spotlights plus soft light shafts) against warm flickering pendants, with red hazard light underneath | Cold vs warm vs red gives every room three readable layers: safe, memory, danger | `DreamDresser.Windows()/Lamps()` |
| 17 | Dream wrongness is shown with floating furniture, crooked portraits with their faces scratched out, creeping mist and dust | Creepy, not gory: the house you know, slightly off | `DreamFloat`, `MistDrift`, `Pictures()` |
| 18 | Post-processing in three layers: a base grade (split toning, grain, bloom, a slowly breathing lens), a red danger layer that pulses like a heartbeat, and a cold washed-out peek layer | The screen itself tells you how close to danger they are | `NightSceneBuilder.Atmosphere()`, `Runtime/ViewFeel.cs` |
| 19 | Camera feel: head-bob, a wider view in a dash, and a lurch toward the shove when the Sleeper is pushed | A shove should be felt, not just seen | `Runtime/ViewFeel.cs` |
| 20 | Particles for hits, parries, kills, shoves, rugs, guides and arrivals, fired from fixed pools | Every action gets a visible answer, with no hitches from creating objects mid-fight | `Runtime/Fx.cs` |
| 21 | All sound is synthesised at start-up: a room drone, a heartbeat near danger, and a stinger per cue | No asset licences, and nothing to download | `Runtime/DreamAudio.cs` |
| 22 | The player starts beside the stairwell, not in it, and the tether hides behind the cards | The stairs are a real hole now, and the thread was cutting across the intro text | `NightSceneBuilder.BuildPlayer()`, `SleeperView` |
| 23 | Dawn creeps into the house: moonbeams warm toward sunrise over the second half of the night and flood in on a win | Progress you can see in the world, and winning feels like morning | `Runtime/DawnCreep.cs` |
| 24 | Settings on the pause card: mouse sensitivity, volume, invert Y, saved between sessions | Every player needs to be able to make the controls comfortable | `Runtime/Settings.cs` |
| 25 | On night 1 the dream catches the first shove into a hazard and pulls them back a step toward bed, once, with a prompt saying why | Testing showed a player who stood still to read the first prompt lost in 13 s, because the loft bed is 3 steps from the stairs. Now the first lesson is a warning, not a game over | `House.Graces` (tested), `Cue.Caught` |
| 26 | The red danger tint was halved | At full strength it turned the whole screen red, which hid the very thing you need to see | `DangerPost` volume |
| 27 | The game remembers the night you're on and your best night, shows both on the intro card, and marks a new best on the dawn card | A reason to come back tomorrow, and a returning player carries on where they left off. Screenshot runs never change saved progress | `Runtime/Progress.cs` |
| 28 | Night 2 keeps the old full schedule; each night after it sends Mites faster (down to every 9 s), in bigger packs (up to 5), with extra Lodgers | Surviving should lead somewhere harder, and the ramp levels off so late nights stay possible | `Rules/NightPlan.cs` (tested) |
| 29 | Soft synthesised footsteps on the boards, and creaks that come from random places around you in 3D | A house you can hear but not see is creepier than one you can see | `DreamAudio.Footsteps()/Creaks()` |
| 30 | Peeking (Q) now draws a pulsing blue trail along the Sleeper's safe way back to bed, with a lighter peek grade so the blue survives | Peek used to show a flat red slab. Now it answers the real question: which way do I want the next hit to push them? | `Runtime/PeekPath.cs` |
| 31 | The living room is remembered wrong: a dinner table and chairs fixed upside down to the ceiling, and a door hung halfway up a wall with light leaking under it | The brief asked for a warped room. Impossible but calm details are creepier than monsters | `DreamDresser.Wrongness()` |
| 32 | The camera drifts slowly behind the title card | A still frame reads as a menu, while a slow look round the room reads as a dream | `ViewFeel` |
| 33 | **P000: adopt this Unity project** rather than port pieces or restart | It opens, builds and tests on the canon's pinned Unity, and passes all 15 greybox golden cases. Restarting would throw away about 6 to 8 days of done work | `Docs/adr/ADR-000-adopt-sibling-project.md` |
| 34 | Binary art stays out of Git LFS for now. `.gitattributes` sets Unity's merge tool and LF line endings | Moving existing history into LFS rewrites commits, and nothing can be pushed tonight. It's a one-command switch later | `.gitattributes` |
| 35 | Windows builds stay on Mono, not IL2CPP | IL2CPP needs Visual Studio's C++ tools, and installing them means accepting Microsoft's licence, which needs your OK | README |
| 36 | Licence ledger is `LEDGER.csv` with one row per asset file, enforced by an EditMode test. Unity's own template files are allowed as "Unity Companion License" | The pack wants a build that fails on any unledgered asset. The template's URP settings came with Unity | `LEDGER.csv`, `Tests/LedgerTests.cs` |
| 37 | Every build shows its version and commit faintly on the title card, from a `build_info.json` written after each build. A GameCI workflow is ready in `.github/workflows` | Bug reports and screenshots then name the exact code. The workflow needs your Unity licence as repo secrets before it can run | `Editor/BuildStamp.cs`, `Runtime/BuildInfo.cs` |
