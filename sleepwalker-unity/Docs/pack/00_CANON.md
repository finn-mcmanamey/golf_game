# SLEEPWALKER: shared canon (v1.3, 2026-12-09)
Every chapter of the master pack must agree with this file. If your research says a canon line is wrong,
keep to it in your chapter and add a "Challenge to canon" box at the end with your evidence. The integrator decides.

## User's answers (binding)
| Q | Answer |
|---|---|
| What to improve | Everything (the greybox is a rough proof of the push rule only) |
| Art style | **Surreal** (dream logic, impossible architecture; original, never copying a named artist's works) |
| Camera | **First person** |
| Tone | **Creepy horror with emotion and a story** |
| Story | Invent it |
| Scale | **A sequence of homes and dreamers** |
| Length | **10+ hour campaign** |
| Multiplayer | Solo |
| Platform | **Windows / Steam** |
| Asset budget | *Assumed:* free CC0 models + procedural/code-made art. Paid packs or a freelance artist are costed as an option. OPEN DECISION. |

## The one-line game
A first-person surreal horror game where you enter the nightmares of sleeping strangers. Every nightmare that reaches the dreamer
**drags their sleeping body through their real house** (v1.4: the bodyguard rule), toward stairs, stoves, open windows and the front door.
Fight to keep them asleep and safe until dawn, learn why they can't rest, and follow the thread home to your own bed.

## Story seed (story chapter expands it; others must not contradict it)
- **You:** Theo Marsh, 12, has been in a coma for three years after a winter car crash. His mind slips loose at night and
  falls into other people's dreams. In-world, dream-walkers are called **Sleepwalkers**; the dreamers never know you were there.
- **The town:** Lowmere, a damp lake town. Every home you visit is in it, and every dreamer is linked to the crash night.
- **The enemy:** the **Undertow**, a grief that spreads from sleeper to sleeper like damp through walls. Each home's nightmares
  are shaped by that dreamer's own fear (bills, a wardrobe, teeth...).
- **Arc:** 7 homes + a final home (Theo's own hospital room and his mother's house). The ending is a choice about waking.
- **Emotion:** each home ends with you helping one person rest, not just surviving. Horror on the surface, grief underneath.

## Core rules carried from the greybox (keep, re-express for first person)
- ~~A hit pushes the **Sleeper** one step in the hit's direction~~ (replaced by v1.4 ruling 18): a nightmare that reaches the **Sleeper** drags her toward the nearest hazard; heavy attacks drag further. Hits on you never move her.
- Hazards in the real house (stairs, stove, hearth, windows, front door, bath) injure or wake the Sleeper. Rugs, pillows, locked doors
  prepared by day change the night. Drift: the body wanders toward hazards on its own unless anchored.
- Lucidity: earned by perfect parries/kills, spent to steer the Sleeper or bend the dream.
- No random knockback: every push must be readable *before* it happens. In first person this needs a new solution
  (the combat chapter owns it: e.g. the **Tether**, a glowing thread from your hand to the Sleeper; the **ghost house** overlay;
  **peeking**: closing your eyes to see the real house). It must work with eyes on the enemy.

## Engine (v1.1: USER DECISION, overrides v1.0's Godot default)
- **Unity 6 (URP), C#**, Steamworks.NET, Windows x64 first. The user chose Unity and is building it in a sibling thread
  (Unity project `sleepwalker-unity/` on branch `claude/project-thread-404h4r` of finn-mcmanamey/golf_game).
- **Characters and animation: Meshy** (AI 3D generation, rigging and animation), cleaned in Blender, imported to Unity (Humanoid rig, Animator).
  A sibling thread is generating them; chapter 11 is the animation spec they follow.
- three.js (greybox, renders in this pack) stays as the look-dev and mechanic lab only. The Godot analysis in v1.0 chapters is kept as an appendix for the record.
- Min spec target: GTX 1060 6 GB / 16 GB RAM / 1080p 60 fps at Medium. High target: RTX 3070 1440p 60.
- Rules logic (push, hazards, drift) stays deterministic and testable headless, with bots, as in the greybox.

## Integration rulings (v1.1, binding on every chapter)
1. **Cast and home order: chapter 01 owns it.** Mechanic introduced per home:
   1 Wren Ashby *The Unsent*: push, Tether, basic prep; Wardrobe is the climax ·
   2 Mo Pike *Last Orders*: full prep economy and household; Unpaid Bills; boss Final Notice ·
   3 Edith Saltonstall *Chalk*: Tooth Rain (MOVE push); boss The Long Smile ·
   4 Gordon Dace *A Deer on the Road*: ice/slide floors, Highbeams; boss The Oncoming ·
   5 Marta Kowal *Six Minutes*: water, wet floors, rising damp; boss The Deep End ·
   6 Sgt Frank Ibbotson *The Report*: Mirror You; boss The Vanity ·
   7 Neville Crane *The Sluice*: the house rearranges each night (sluice gates); two Sleepers only if ch01 supports it ·
   8 *Home*: Ruth Marsh's house, then Ward 3 Bed 4 with Theo's own body as the Sleeper; boss The Undertow.
   Theo's mother is **Ruth**. Hospital is Ward 3, Bed 4, Lowmere Cottage Hospital. Nurse is Precious Adeyemi (never a dreamer).
2. **Geometry:** the Sleeper moves on a real-house grid of **0.8 m** cells; the dream is the real plan scaled **×2** (1 step = 1.6 m dream floor),
   rotated only in quarter turns per room. Pushes resolve in **8 directions with axis bias** (ch02 §14.5); ch09's 4-way snap is replaced.
3. **Night shape:** a night is 3–5 dream hours of ~3 min each with a chime checkpoint after each hour (ch04). Nights per home:
   3,3,4,4,4,4,4,3 = 29. Each night is preceded by a Waking Hour (ch03). Target campaign 10.5–13 h.
4. **One wake meter, called Stir (3 pips):** filled by clustered hits (ch02) and by household noise (ch03). Third pip wakes the dreamer.
5. **Ruth sees Theo once, in Home 8** (ch01 challenge accepted). Everyone else never knows.
6. **Quality tiers:** Low (Steam Deck 800p/40), Medium (GTX 1060 1080p/60, min spec), High (RTX 3070 1440p/60), Ultra.
   Lighting: baked lightmaps + Adaptive Probe Volumes; no dependency on realtime GI on Low/Medium.
7. **Audio:** FMOD for Unity (free Indie tier) + Steam Audio, behind an `Audio` wrapper.
8. **Asset budget recommendation:** option B+ from ch10 (CC0 + Meshy + ~$1–2k paid packs + one commissioned capsule art). Still the user's open decision.

## v1.2 rulings (binding)
9. **No paid Meshy.** The user will not pay for Meshy (free plan: 100 credits, no API, CC BY 4.0 output). Characters are **code-built in Blender**
   (generator in /mnt/project-files/sleepwalker/characters/src/) plus CC0. Meshy free output is optional, needs CC BY credit, and is never on the critical path.
   Chapter 11 is the animation spec; the sibling draft characters/13_characters_animation.md is superseded by it where they differ.
10. **Unity version:** the user's PC runs **Unity 6000.6.12f1** (Personal licence). Docs target that version; 6.3 LTS notes stay as fallback.
11. **Onboarding is the top priority for v1.** The user playtested the Unity greybox: "weird to play, no real understanding of what to do yet",
   but liked the core fight-and-push loop. Chapter 12 owns onboarding, goals and UX, and every home must make its goal obvious within 30 s.
12. Small fixes: grabs **cannot** be parried (ch02 wins); push direction locks **0.15 s before impact** (ch02 wins over ch05); tell colour is amber;
   Mo Pike's household is **Kit** (live-in barman) and **Brandy** (pub dog); Wren sleeps in the **single bed** (top bunk is the hazard);
   ch10's budget is binding, and ch08 must offer a voice/music tier that fits it.

## v1.3 rulings (binding)
13. Chapter 12's two challenges are **accepted**: Home 1's first Waking Hour comes before night 2 (night 1 has no prep), and the prologue is ~6 min.
14. Peek is taught on **night 2** (ch12 wins over ch02 §15). Journal map follows ch04's floor plan (drawn from house.txt).
15. Stir follows **ch02** (3 pips of 100); the rules core in src/09 must be updated to match. Drift and walk-back are **8-way** with the corner rule.
16. The Unity build plan (ch14) starts from what the Unity build already has (intro card, UI Toolkit HUD, glowing hazards, gentle night 1,
    end screen with tips, dressed dream house, head-bob, particles, synth audio, settings, saves) and does not redo it.
17. Steam capsules in 06c are art-direction comps; the shipped capsule is commissioned from a human artist (ch10 §10.2).

## v1.4 canon change: the bodyguard rule (USER DECISION, 2026-12-09, binding)
18. **The bodyguard rule replaces the hit-on-you push.** linus chose "Nightmares shove her directly" after playtesting
    ("not knowing what to do and the sleeping body getting pushed"). From now on:
    - Nightmares go for the **Sleeper**, not for Theo. One that reaches her drags her toward the nearest hazard
      (one step for an Unsent, three for the Wardrobe's slam), along her drift path, so the forecast shows exactly where.
    - **Hits on Theo hurt him but never move her.** Theo is a bodyguard: he stands in the way, blocks, parries and hits
      them first (a hit knocks a nightmare out of its wind-up).
    - Unchanged: hazards, rugs, pillows, locked doors, drift, Stir, lucidity and Steer, the Tether, the ghost house, peeking,
      and the dawn goal.
    - This overrides "The one-line game" and the first bullet of "Core rules carried from the greybox" above: where any
      chapter says a hit on you pushes her, read it as "a nightmare that reaches her drags her". Chapters are not rewritten
      line by line; this ruling wins. Why the drag goes toward the red and not straight through her: her bed is in a corner,
      so a straight-through shove only pushed her into the wall and the threat never landed (DECISIONS rows 104-105).

## GlossarySleeper (the dreamer's real body) · Dreamer (the person) · Ghost house (the real house drawn faintly inside the dream) ·
Tether · Lucidity · Drift · Waking Hour (the day/prep layer) · Undertow (the antagonist force) · Home (one chapter of the campaign).

## Pack format rules (all chapters)
- Write in plain, clear English. Lead with decisions. Tables for numbers. Every chapter ends with "Decisions made" and "Open questions".
- Images: put them in `/mnt/project-files/sleepwalker/pack/img/` named `NN_short_name.png` (NN = your chapter number), 1600×900
  (or 1200×1200) and under ~1.5 MB each. Embed them in your markdown as `![caption](img/NN_name.png)` with a one-line caption.
- 3D renders: use the shared harness. Copy `/home/user/render/scenes/_template.html` to `/home/user/render/scenes/NN_name.html`,
  build the scene with three.js (import map already set; `three/addons/` works for postprocessing, RoomEnvironment, etc.), set
  `window.__done = true` after the final render, then run `node /home/user/render/render.mjs scenes/NN_name.html /mnt/project-files/sleepwalker/pack/img/NN_name.png 1600 900`
  from `/home/user/render`. It runs on a software GPU, so keep scenes modest (no huge shadow maps, < ~200k triangles); EffectComposer works.
  Look at every image you make (Read the PNG) and redo it if it looks bad. Quality matters: lighting, fog, composition, colour.
- Diagrams: Python 3 with PIL + numpy (no matplotlib), or SVG→PNG rendered through the same harness (an HTML page with an SVG and `window.__done=true`).
- Everything original. No real game, film or artist's characters or art.
- `/mnt/project-files` is a network mount: write each file once with its final content, don't search the whole folder, only touch your own files.
