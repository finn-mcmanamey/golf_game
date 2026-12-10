# SLEEPWALKER: shared canon (v1.4, 2026-12-10)

> **Changes in v1.4: bodyguard rule (2026-12-10).** The user changed the core rule after playtesting two Unity builds (decision card, 2026-12-10).
> "Every hit you take shoves the sleeper" is replaced by the **bodyguard rule**: nightmares go for the Sleeper; one that reaches her shoves or drags her toward
> the nearest hazard; hits on Theo only cost his Nerve and never move her; Theo's job is to stand in their way, intercept and hit them first.
> Rewritten: the one-line game, "Core rules" and the glossary. Added: ruling 18 (what changed, what survives, and the settled specifics). Rulings 1–17 stand,
> read through ruling 18 wherever they say "hit" or "push" (for example ruling 12's 0.15 s lock now applies to an enemy's shove of the Sleeper).

Every chapter of the master pack must agree with this file. If your research says a canon line is wrong,
keep to it in your chapter and add a "Challenge to canon" box at the end with your evidence. The integrator decides.

## User's answers (binding)
| Q | Answer |
|---|---|
| What to improve | Everything (the greybox is a rough proof of the push rule only) |
| Core rule (2026-12-10, after two Unity playtests) | **Bodyguard: "guard her".** Nightmares go for the Sleeper; Theo keeps them off her. Replaces "every hit you take shoves the sleeper" (ruling 18) |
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
A first-person surreal horror game where you enter the nightmares of sleeping strangers. The nightmares come for the dreamer:
any that reaches her **shoves her sleeping body through her real house**, toward stairs, stoves, open windows and the front door.
Stand in their way, hit them first and keep them off her until dawn, learn why she can't rest, and follow the thread home to your own bed.

## Story seed (story chapter expands it; others must not contradict it)
- **You:** Theo Marsh, 12, has been in a coma for three years after a winter car crash. His mind slips loose at night and
  falls into other people's dreams. In-world, dream-walkers are called **Sleepwalkers**; the dreamers never know you were there.
- **The town:** Lowmere, a damp lake town. Every home you visit is in it, and every dreamer is linked to the crash night.
- **The enemy:** the **Undertow**, a grief that spreads from sleeper to sleeper like damp through walls. Each home's nightmares
  are shaped by that dreamer's own fear (bills, a wardrobe, teeth...).
- **Arc:** 7 homes + a final home (Theo's own hospital room and his mother's house). The ending is a choice about waking.
- **Emotion:** each home ends with you helping one person rest, not just surviving. Horror on the surface, grief underneath.

## Core rules (v1.4: the bodyguard rule; the greybox's "a hit on you pushes her" is retired, ruling 18)
- **Nightmares go for the Sleeper** (the dreamer's real body, drawn ×2 in the dream). A nightmare that reaches her winds up a **shove**; if it lands she moves
  one step in the shove's direction, heavy shoves further, grabs and drags toward the attacker or a hazard. Some nightmares hunt Theo instead (ruling 18 lists who).
- **Hits on Theo only hurt Theo.** They cost **Nerve** (his own health; at 0 he is thrown out of the dream and the hour is lost) and never move her.
- **Theo is her bodyguard:** he stands in their way (his body blocks them and catches shoves aimed through him), hits them first (a hit staggers a wind-up and turns
  the attacker on him), knocks them back (into the house's own hazards if he can) and parries the shove.
- Hazards in the real house (stairs, stove, hearth, windows, front door, bath) injure or wake the Sleeper. Prep by day is **terrain** for the night: rugs and pillows catch
  and soften shoves, locked doors are walls that stop drift and shoves and also **block the nightmares' routes to her**. Drift: the body wanders toward hazards on its own unless anchored.
- **Stir** (ruling 4): shoves that bunch up and household noise wake her. Hits on Theo add no Stir.
- Lucidity: earned by parries, kills and intercepts, spent to steer the Sleeper (Steer) or bend the dream.
- No random shoves: every shove on her is readable *before* it lands, with eyes on the fight: 8-way, locked 0.15 s before impact (ruling 12); the **Lull ring** shows the nearest
  threat to her and where its shove would send her; each pursuer draws a **want-line** to her; the **Tether** runs from Theo's hand to her; **ghost-lite** and **Peek** show the real house.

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

## v1.4 rulings (binding)
18. **The bodyguard rule replaces "every hit you take shoves the sleeper"** (user decision card, 2026-12-10, after playtesting two Unity builds; the PC build has it merged,
    branch `experiment/bodyguard`, not yet on GitHub). Chapter 02 owns the numbers (§6, §12); chapter 05 owns each enemy's targeting.
    - **What changed.** Nightmares go for the Sleeper. A shove lands on her only when an attacker reaches her (within `SHOVE_REACH`, one 1.6 m dream step of her body),
      or when a ranged attack's line or landing reaches her (beams, shots, falling teeth, grabs). Hits on Theo cost Nerve only. The old player skills "aim the push by where you stand",
      "take a hit on purpose from the safe side", the shove-back and the grab ferry are retired.
    - **What survives, unchanged in meaning:** the Sleeper and her ×2 ghost; real-house hazards; prep as terrain (rugs catch shoves, pillows −1, wind +1, locked doors are walls that
      also block enemy routes to her); drift; Stir (3 pips; now fed by shoves on her, never by hits on Theo); the 8-way snap with axis bias and the 0.15 s lock, applied to an enemy's
      shove of the Sleeper; the forecast and Lull ring (now the nearest threat to her and where its shove would send her); the Tether; Peek; lucidity Steer; Anchor, Hush, Call.
    - **Targeting.** Every enemy has one tag: **Seeker** (goes for her; a hit from Theo turns it on him for `AGGRO_TIME` 3 s, then it goes back for her), **Fixated** (goes for her and
      ignores Theo's hits for aggro: must be blocked, knocked back or killed: grabbers, Drag latchers, the Walkers), or **Hunter** (goes for Theo and never shoves her directly:
      Flashbulbs and Witnesses that pin him, Get Well Soon, Mirror You while he stays near her). Snipers with a line (Red Letter, Highbeams) are Seekers at range: their line runs to her, and Theo blocks it with his body. Area enemies and floor rules threaten her by where they are, not by choice. Chapter 05 tags all 29.
    - **Pursuit cap.** At most `PURSUERS` enemies go for her at once (Home 1: 1, its climax 2; Homes 2–4: 2; Homes 5–8: 3); the rest **loiter** about 6 m from her and fight Theo if he
      comes close. At most one shove wind-up on her at a time (two from Home 7), one heavy. The director's push budget (≤ 3 shove steps on her per 4 s) now caps shoves on her.
    - **How Theo intercepts.** (1) **Body-block:** Theo is solid to nightmares; a shove whose line passes through him at impact lands on him instead (Nerve, no step; block halves it,
      a parry negates it). Dodging out of the line lets it through. (2) **Hit-stagger:** any hit on an attacker in wind-up cancels a light wind-up; heavies need a heavy swing or a parry.
      (3) **Knockback:** light swings push enemies 1.2 m, heavies 3 m, away from Theo. (4) **Parry** in the white window, whenever the attack would land on Theo (aimed at him or intercepted).
    - **The house fights back.** An enemy knocked onto a hazard's ghost stain is **swallowed** (killed, +10 lucidity); bruisers and bosses only stagger and lose a quarter of their health.
      Theo's hits never move her, even indirectly: a knocked enemy that hits her body stops.
    - **Readability of "who is going for her".** A pursuer turns its head to her and draws an ink **want-line** along the floor to her (amber once it winds up); loiterers draw none.
      The ring's rim carries a tick for each pursuer's bearing; the arrow is the next shove on her; red notches are the hazard sides of her step. Captions say "toward Wren".
    - **Player-facing rule:** "**Keep them off her.**" Second line: "An arrow in the red is the one to stop."
    - Theo's Nerve stays his own failure (Nerve 0 loses the hour, ch02 §9); it is now also the price of guarding, because every intercepted shove costs Nerve unless parried.

## Glossary
Sleeper (the dreamer's real body) · Dreamer (the person) · Ghost house (the real house drawn faintly inside the dream) ·
Tether · Lucidity · Drift · Waking Hour (the day/prep layer) · Undertow (the antagonist force) · Home (one chapter of the campaign) ·
**Shove** (an enemy's attack landing on the Sleeper: she moves) · **Pursuer** (an enemy currently going for her; it draws a want-line) · **Loiterer** (an enemy waiting its turn) ·
**Intercept** (Theo stopping a shove: body-block, hit-stagger, knockback or parry) · **Bodyguard rule** (ruling 18).

## Pack format rules (all chapters)
- Write in plain, clear English. Lead with decisions. Tables for numbers. Every chapter ends with "Decisions made" and "Open questions".
- Images: put them in `/mnt/project-files/sleepwalker/pack/img/` named `NN_short_name.png` (NN = your chapter number), 1600×900
  (or 1200×1200) and under ~1.5 MB each. Embed them in your markdown as `![caption](img/NN_name.jpg)` with a one-line caption.
- 3D renders: use the shared harness. Copy `/home/user/render/scenes/_template.html` to `/home/user/render/scenes/NN_name.html`,
  build the scene with three.js (import map already set; `three/addons/` works for postprocessing, RoomEnvironment, etc.), set
  `window.__done = true` after the final render, then run `node /home/user/render/render.mjs scenes/NN_name.html /mnt/project-files/sleepwalker/pack/img/NN_name.jpg 1600 900`
  from `/home/user/render`. It runs on a software GPU, so keep scenes modest (no huge shadow maps, < ~200k triangles); EffectComposer works.
  Look at every image you make (Read the PNG) and redo it if it looks bad. Quality matters: lighting, fog, composition, colour.
- Diagrams: Python 3 with PIL + numpy (no matplotlib), or SVG→PNG rendered through the same harness (an HTML page with an SVG and `window.__done=true`).
- Everything original. No real game, film or artist's characters or art.
- `/mnt/project-files` is a network mount: write each file once with its final content, don't search the whole folder, only touch your own files.
