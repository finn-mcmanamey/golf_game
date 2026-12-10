# Feel audit (10 December, after the overnight build)

Read from the code of the build you played (commit `e4da9ac`), before any change. You said the game feels weird:
"not knowing what to do", "the sleeping body getting pushed" and "fighting doesn't feel right".

## Time.timeScale: everything that slows or stops the world

| Where | What | How often on night 1 |
|---|---|---|
| `NightDirector.Hitstop` | every push freezes the world at **5% speed**: 0.05 s for a light hit, 0.13 s for a heavy one | every hit that lands: about 6–12 in hour 1, more later |
| `Hud.ShowRule` → `SetDreamSpeed(0.1)` | a rule card slows the dream to **10%** for up to 6 s, ramping back over 0.5 s | 5 cards in the night, **2–3 of them in the first 3 minutes** (first hit, first time near the red, first aimed push) |
| `Hud.ShowChime` → `SetDreamSpeed(0)` | the chime card stops the dream until you close it | at 3:00 and 6:00 |
| Pause, intro, end card | `timeScale = 0` | when you open them |

**The big problem:** your own walking (`DreamPlayer.Update`) uses `Time.deltaTime`, so it slows down with the world,
but your mouse look doesn't. Under a rule card the camera turns at full speed while your legs move at a tenth: it
feels like wading through glue. Every hitstop does the same for a moment, on every single hit.

## Mouse look

- Raw mouse delta × 0.12 × the sensitivity setting. No smoothing, no acceleration, so it doesn't depend on frame rate (good).
- The pad's look is scaled by real time (good).
- Camera shake on a hit is a **new random angle every frame** (up to 4° × the shake setting), so it reads as jitter,
  not a punch.

## Movement

- **Walk 4.2 tiles/s = 6.7 m/s; hurry ×1.35 = 9.1 m/s; dash 17.6 m/s.** That's about the speed of a fast arena shooter,
  in rooms only 3–5 tiles (5–8 m) across: you cross a room in under a second.
- **No acceleration**: full speed on the first frame you press a key, and a dead stop on release.
- Head-bob 50% by default (3.5 cm high, 2.5 cm sway); FOV 90° horizontal; eye height 1.25 m (Theo is nine).
- Collider radius 0.3 m in 1.6 m doorways: no snagging found in the code. The enemies slide along walls one axis at a time.

## Interruptions in the first 3 minutes (night 1)

The intro card, then a "MOUSE look · WASD walk" prompt, then 40 quiet seconds, then the first Mite. After that:
the first hit opens Rule 1, being near the stairs opens Rule 2, and an aimed push opens Rule 3. Each card slows the
world for up to 6 s, and prompts (dash, parry, step round the red) come between them. That's a card or prompt
**roughly every 20–30 seconds** once the fighting starts, and each one changes the speed of the game.

## Do the push and Stir read from first person?

- **The push happens somewhere else.** When a Mite hits **you**, **Wren** moves, usually behind you or off to the
  side. To see it you must look at the ring (top of the screen), the floating tag, or hold Peek. Your eye is on the
  enemy in front of you, so the shove mostly arrives as a surprise. This is the core reason "the sleeping body
  getting pushed" feels odd: cause and effect are in two different places.
- Stir is an eye in the bottom-left corner, as far from where you're looking as it could be.

## Fighting

- **Your swing is invisible.** There are no arms or weapon on screen (`DreamPlayer.arms` is never set), so a click
  shows nothing at all unless something dies.
- **Your swing is instant.** It checks for hits on the frame you click: no wind-up, no moment where the blow lands, no recovery.
- **Enemies don't react.** No flinch, no knockback, no flash; a Wardrobe (6 HP) takes 5 hits with no sign of any of them.
- **No swing sound** and no hit sound (only kills and parries have particles).
- Enemy wind-ups are a colour pulse on the body (amber); a dive is only 0.45 s, which is hard to spot in your peripheral view.

## The five most likely causes of the weird feel, and the fix for each

1. **The swing has no body.** You can't see it or hear it, and enemies don't react. *Fix:* a visible weapon arm with a
   wind-up, active and recovery arc; a hit flash, flinch and knockback on the enemy; whoosh and thud sounds;
   sparks; a small camera punch in the swing's direction.
2. **The world keeps changing speed under you.** Freezes on every hit, a 10% crawl under every rule card, and your
   own legs slow with it while the mouse doesn't. *Fix:* hitstop only on **your** hits that land (40 ms, not on being
   hit); rule cards don't slow the world at all (they wait until the fight is quiet, and enemies hold off while
   one is open); your movement runs in real time.
3. **You're too fast and too sudden for these rooms.** 6.7 m/s with no acceleration. *Fix:* walk about 4.3 m/s,
   hurry 5.6 m/s, a short ramp up (0.08 s) and down (0.06 s).
4. **The push happens away from where you're looking.** *Fix (on the branch):* the bodyguard rule: nightmares go for
   Wren herself and shove her when they reach her; you stand in their way. Cause and effect then happen in the same place.
5. **Enemy wind-ups are hard to read from first person.** *Fix:* a bigger, brighter tell: the enemy swells and draws
   back, a rising sound from its side, and an arrow on the screen edge when it's behind you.

Smaller ones: camera shake that jitters instead of punching; the Stir eye being far from your eye line.

## What changed (fighting feel pass, same day)

Fixes 1, 2, 3 and 5 above are in (DECISIONS row 103), with screenshots `40-stick.png` and `41-swing.png`. Fix 4, the push happening away from you, is a rule change and is being tried on its own branch, `experiment/bodyguard`.

