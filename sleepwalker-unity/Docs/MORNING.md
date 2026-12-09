# Good morning: what happened overnight

*Written by Claude while you slept. Updated through the night. Every choice I made is logged with a reason in [DECISIONS.md](DECISIONS.md).*

## The short version

Sleepwalker now **teaches itself**, **looks like a real game** and **sounds like a haunted house**. Everything is
committed on this PC (not pushed: that needs your GitHub sign-in, see the bottom). The game is rebuilt at
`sleepwalker-unity/Builds/Windows/Sleepwalker.exe`, so double-click it and play.

| Before | After |
|---|---|
| Grey boxes, no idea what to do | A dressed, moonlit house, an intro card, and coaching prompts the first time each thing happens |
| Night 1 as hard as every other night | A gentle teaching night: one Mite, then pairs, then the Lodger. The first fall is caught once and explained |
| Silent | A low drone, footsteps, creaks from out of sight, a heartbeat near danger, and a sound for every action |

## Screenshots (in `Docs/shots/`)

- `01-intro.png`: the title card over a slowly drifting, lamp-lit bedroom
- `05-house-living.png`, `07-bedroom.png`: the dressed house: wallpaper, floorboards, moonlit windows, crooked portraits, floating furniture
- `06-house-stairs.png`: the stairwell as a real drop, lit red from below
- `08-peek.png`: holding Q draws a blue trail along the Sleeper's safe way back to bed
- `09-dawn.png`: winning: sunrise floods in and you see NEW BEST
- `10-pause.png`: settings for mouse sensitivity, volume and invert Y
- `13-caught.png`: the danger state: red edges pulsing like a heartbeat, "1 STEP FROM THE STAIRS"
- `14-wrong.png`: the living room remembered wrong: a dinner table on the ceiling

## What changed, in plain words

**Learning the game**
- An intro card explains the one big idea (every hit on you shoves the Sleeper) before anything can hurt you.
- A HUD built with UI Toolkit, Unity's newer UI system, which is styled much like a web page. It has the goal line, a moon-to-sun dawn dial, health and lucidity bars, and a red warning when they're close to danger.
- Short tips pop up the *first* time something happens: the first Mite, the first shove, the first hit, the first parry, and so on.
- The end screen says *why* the night ended and gives one tip that fits.
- Night 1 is gentle. Its first fall is caught once and pulled back a step: a warning, not a game over.

**How it looks**
- Every texture is painted by code, so there are no downloads and nothing to license.
- The house is built from the same text map as before, so you can still edit the level as text.
- Cold moonlight through the windows, warm flickering lamps, and red light from each hazard.
- Things that are wrong: floating chairs, books and doors, faceless portraits hung crooked, a dinner on the ceiling, a door to nowhere.
- The screen itself reacts: red edges that pulse faster as they near danger, a cold washed-out look while peeking, and dawn creeping in as the clock runs out.
- The camera bobs as you walk, widens when you dash, and lurches when the Sleeper is shoved.
- Particles for hits, parries, kills, shoves and arrivals.

**How it sounds** (all synthesised in code): a drone, a heartbeat, footsteps, creaks from around you, and a sound for every action.
*I couldn't listen to these myself, so please play with sound on and tell me what's too loud or annoying.*

**Reasons to keep playing**
- The game remembers which night you're on and your best night.
- Every night after the second gets harder.

**Runs well:** about 100 frames per second on this laptop's Intel graphics.

## What I need from you

1. **Play it**: `sleepwalker-unity/Builds/Windows/Sleepwalker.exe`. Tell me what feels off.
2. **Push my work to GitHub.** A *push* uploads your saved commits so they're backed up and the project's Claude can see them:
   ```powershell
   cd "C:\Users\61403\Downloads\New folder\golf_game"
   git push -u origin claude/project-thread-404h4r
   ```
3. Turn your PC's sleep back to normal if you like. I didn't change any settings: a small helper just kept it awake and stops by itself.

## The master dev pack

*(This section is updated if the pack lands during the night.)*
