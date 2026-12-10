# 11 · Characters, animation and the Blender → Unity pipeline

*SLEEPWALKER master development pack, chapter 11. Agrees with `00_CANON.md` v1.2 (Unity 6000.6 URP; characters code-built in Blender plus CC0, ruling 9).
Reads with: 01 cast · 02 verbs, push lock, Sleeper states · 05 enemies and telegraph times · 06 shape language, Theo's hands, signal palette ·
07 dissolve and post · 08 sound tiers · 09 rules core · 10 phases P011a, P079a, P126a.*

> **Changes in v1.4: bodyguard rule (2026-12-10).** Canon ruling 18: nightmares go for the Sleeper; one that reaches her shoves her; hits on Theo only hurt Theo; Theo's hits stagger and knock enemies back.
> Added: enemy reaction clips for **hit-stagger** (a light wind-up cancelled by any hit), the light knockback and **swallowed** (knocked onto a hazard stain); the `Impact` event names who was struck;
> a new `TargetChanged` event drives want-lines and the hunt loop. The Bailiff Coat's grab reaches for its rules target (her, or Theo if he is in the line). All clip lengths and the rig are unchanged.

**What this chapter decides:** who is rigged how; every animation Theo's first-person hands need; how the Sleeper's body moves; how every
enemy and boss runs, winds up, strikes, recovers, staggers and dies, frame by frame; the Waking Hour people; the Animator templates;
the contract between rules, animation, sound and VFX; the code-built Blender → Unity pipeline; comfort and readability rules; and the cost.

**What other chapters own:** attack numbers (05, 02), the look (06), shaders and dissolve (07), sound files (08), the rules code (09), the schedule (10).
Where this chapter needs a number it quotes it; where two chapters disagree it says which one it follows (see §15).

---

## 1. Decisions first

| # | Decision |
|---|---|
| 1 | **Rules lead, animation follows.** The rules core (60 Hz ticks) decides every position, phase, hit and push. Animation reads that state and draws it. No clip, root motion, animation event or physics bone ever writes game state. |
| 2 | **Phase states are scrubbed, not played.** Telegraph, strike, recovery, stagger and the Sleeper's steps set their clip time from the rules (`PhaseT` = ticks into the phase ÷ phase ticks). Hitstop, Hush and Peek's slow dream then freeze or slow the pose for free, and a replay draws the same pose on the same tick. |
| 3 | **Every attack has the same five beats:** anticipation (elastic) → **lock hold** (the last 0.15 s, 9 ticks, a visibly frozen pose) → contact frame on the impact tick → active → recovery (tell off, body slumped). "When it stops moving, it has decided" is a cue players learn in Home 1. |
| 4 | **Three rig types.** Humanoid (the generator's code-built skeleton, Unity Humanoid, shared clips) for people and person-shaped enemies; Generic (bones added in Blender) for objects that move (wardrobe, receipt, register, wipers); **no rig** (shader, vertex animation texture, procedural) for swarms, floors and lights. |
| 5 | **Code builds bodies and common moves; we hand-make the moves that sell the game.** Walks, idles and everyday actions come from the generator's `moves.py` (or CC0 Quaternius as a fallback). Telegraphs, lock holds, strikes, the Sleeper's stumbles and all first-person hands are custom keyframes in Blender, because their timing is gameplay. |
| 6 | **Theo's hands are a custom Generic rig** (46 bones), not the shared body skeleton: first-person arms need their own camera-space rig, weapon sockets and a Tether socket. The hands grow from age 9 to 12 by blend shapes and bone scale on one rig, so every clip works at every age. |
| 7 | **One model per dreamer, two looks.** Each dreamer is one code-built humanoid used awake by day (Waking Hour) and as the glowing Sleeper by night (candle-white material, eyes-shut shape key). Night and day outfits share the skeleton and height, so all Sleeper clips are shared. |
| 8 | **Unity setup:** Animator Controllers per family (Enemy, Sleeper, NPC, Viewmodel) with an **Animator Override Controller** per character; Animation Rigging for look-at, foot and hand IK and chains; `applyRootMotion = false` everywhere; clips baked in place. |
| 9 | **No paid generation (canon ruling 9).** Bodies come from the Blender generator (`characters/src/`) and CC0 sources (MPFB core assets, Quaternius clips). Meshy's free plan (CC BY 4.0, credit required) is optional for look tests and never on the critical path. Every asset's source goes into the licence ledger. |
| 10 | **Comfort first:** no clip moves the camera; the viewmodel never rolls the view; first-person sway is capped and follows ch02's sliders; the reduced-motion preset zeroes it. |

![Who is rigged how: Theo, a Sleeper, the Seepling, the Tab and the Wardrobe with their bones drawn on top](img/11_cast_lineup.jpg)
*Cyan bones are Unity Humanoid (the generator's skeleton, clips shared across bodies). Green bones are Generic (added in Blender). Heights are true scale.*

---

## 2. The cast: rig type, budgets and LODs

Budgets follow ch06 §14 (Theo's hands 18k, Sleeper 25k with 3 LODs, small enemies 4–8k with 2 LODs, large enemies 20–35k with 3 LODs).
LOD switches are by screen size (30 % / 10 % / 3 %). "Tris" means triangles; Blender counts quads as faces, so a quad mesh
of 12,500 faces gives about 25,000 triangles.

### 2.1 The player, the dreamers and the people

| Character | Role | Rig | LOD0 tris | LODs | Textures | Source |
|---|---|---|---|---|---|---|
| **Theo, hands** (viewmodel) | the player in first person | Generic, 46 bones (§3.1) | 18k | none | 2K set + 512 ID band | Blender, from Theo's generator full-body arms, custom |
| **Theo, full body** (age 9 and age 12) | mirrors, Mirror You, The Vanity, Home 8 | Humanoid (generator, fingers) | 25k | 3 | 2K | generator ×2 ages, detailed in Blender |
| **Theo in Bed 4** (Theo_Ward) | Home 8's Sleeper; the hub bed | Humanoid | 25k | 3 | 2K | generator, thin 12-year-old in hospital pyjamas |
| **Wren Ashby**, 12 | Home 1 dreamer | Humanoid | 25k | 3 | 2K ×2 outfits | generator + MPFB CC0 base |
| **Mo Pike**, 63 | Home 2 dreamer | Humanoid | 25k | 3 | 2K ×2 | generator + MPFB CC0 base |
| **Edith Saltonstall**, 84 | Home 3 dreamer (stooped) | Humanoid | 25k | 3 | 2K ×2 | generator + MPFB CC0 base |
| **Gordon Dace**, 51 | Home 4 dreamer | Humanoid | 25k | 3 | 2K ×2 | generator + MPFB CC0 base |
| **Marta Kowal**, 38 | Home 5 dreamer | Humanoid | 25k | 3 | 2K ×2 | generator + MPFB CC0 base |
| **Frank Ibbotson**, 58 | Home 6 dreamer | Humanoid | 25k | 3 | 2K ×2 | generator + MPFB CC0 base |
| **Neville Crane**, 44 | Home 7 dreamer | Humanoid | 25k | 3 | 2K ×2 | generator + MPFB CC0 base |
| **Ruth Marsh**, 41 | Home 8 dreamer; seen in later Waking Hours | Humanoid | 25k | 3 | 2K ×2 (+ scarf cloth) | generator + MPFB CC0 base |
| **The Keeper** (Jory Wade) | guide at the water's edge, once per home | Humanoid + oilskin cloth bones | 25k | 3 | 2K | generator + MPFB CC0 base |
| **Precious Adeyemi** | night nurse, Ward 3 | Humanoid | 20k | 3 | 2K | generator + MPFB CC0 base |
| Jo Ashby, Dr Mistry | Waking Hour / ward | Humanoid | 20k | 3 | 2K | generator + MPFB CC0 base |
| **Household kit** (6 bodies: child, teen, adult F/M, elder F/M) | ch03 household members | Humanoid | 20k | 3 | 2K + outfit variants | generator kit, re-textured per home |
| Dog, cat | ch03 pets (Brandy in Home 2) | Generic quadruped (generator) | 8k | 2 | 1K | code-built quadruped rig |
| **Walkers** (Home 8 crowd) | sleepwalking townspeople | Humanoid (household kit) | 20k → 8k LOD1 | 3 | shared | kit + Sleeper material |

### 2.2 Enemies and bosses (ch05 v1.1 roster)

This table follows **ch05 v1.1** (29 enemies, 3 presences and house events, 8 bosses, in canon's home order). Where a v1.1 enemy took over a
v1.0 design (ch05 §3 index, "Took over from"), it keeps that design's rig and motion plan. *Consistency pass (ch13): the v1.0 rows this table
replaced are listed in ch13's log; ch11's owner confirms the rigs for the new enemies.*

| # | Enemy | Role | Home | Rig | LOD0 tris | LODs | Main motion source |
|---|---|---|---|---|---|---|---|
| 1 | Unsent | swarm | 1 | **none**: vertex animation texture (VAT) + boids (the Bill rig) | 600 | 2 (instanced) | procedural + VAT |
| 2 | Crossings-Out | area denial | 1 | none: rules-laid strokes drawn as splines, one pen-nib mesh (Unravel's yarn spline) | 1k | — | spline + shader |
| 3 | The Wardrobe | bruiser | 1 | Generic, 22 bones (legs, hinges, sleeve) | 24k | 3 | keyframes + procedural gait/foot IK |
| 4 | Unpaid Bill | swarm | 2 | none: VAT + boids | 600 | 2 (instanced) | procedural + VAT |
| 5 | Red Letter | sniper | 2 | Generic, 4 bones | 3k | 2 | keyframes |
| 6 | The Tab | controller | 2 | Generic: receipt chain (~24 bones) + roll (the Bailiff Coat's chains) | 8k | 2 | spline IK + springs + keyframes |
| 7 | Tooth Rain | area denial | 3 | none: particles + shadow decal | 300/tooth | instanced | rules + VFX |
| 8 | Board Rubbers | swarm | 3 | Generic, 3 bones (hop and squash), instanced (Lights-Out's slot) | 1.5k | 2 | keyframes + procedural hop |
| 9 | The Register | controller | 3 | Generic, ~14 bones (lid, pen-neck chain, legs) (the Phone's cord rig) | 6k | 2 | spline IK + keyframes |
| 10 | Highbeams | sniper | 4 | none: lights + volumetrics | 1k | — | procedural |
| 11 | Headlamps | bruiser | 4 | none: fog volume, 2 lights and a grille mesh on the rules' charge line (the Dinner Guest's charge) | 2k | — | procedural |
| 12 | Wipers | area denial | 4 | Generic, 3 bones (hub + 2 blades) | 4k | 2 | procedural rhythm |
| 13 | Black Ice | area denial (floor) | 4 | none | — | — | shader |
| 14 | Cold Hands | controller · shade | 5 | Generic, 2 × 7-knuckle arm chains (Under-the-Bed's arms) | 6k | 2 | chain IK + keyframes |
| 15 | Flashbulbs | sniper | 5 | Humanoid (household-kit body, light material) + flash stalk | 8k | 2 | library walk + keyframes |
| 16 | The Heroine | bruiser | 5 | Humanoid (Marta's body, gold-foil material, plinth) | 25k | 3 | library walk + keyframes |
| 17 | Rising Damp | area denial (floor) | 5 | none: decal + shader | — | — | shader |
| 18 | Mirror You | mimic | 6 | Humanoid (Theo full body) | 25k | 3 | Theo's third-person set (§4) |
| 19 | Witnesses | sniper · shade | 6 | Humanoid (household-kit body, grey) behind a glass panel | 8k | 2 | procedural aim + keyframes |
| 20 | Redactions | area denial | 6 | none: bars on rules-driven tracks | 1k | — | rules + shader |
| 21 | The Duty | bruiser | 6 | Humanoid (**invisible wearer**, §11.4) | 14k | 3 | library walk + keyframes |
| 22 | Silt | area denial (floor) | 7 | none | — | — | shader |
| 23 | Drowned Lanterns | swarm | 7 | none: VAT bob, instanced | 800 | 2 (instanced) | procedural + VAT |
| 24 | The Other Sleeper | mimic · shade | 7 | Humanoid (Neville's body) + sheet cloth | 25k | 3 | Sleeper clips + keyframes |
| 25 | The Walkers | blocker | 8 | Humanoid (Ruth's body; Part 2 a household-kit child in school uniform) | 20k → 8k LOD1 | 3 | Sleeper walk |
| 26 | The Tide | area denial (floor) | 8 | none: water volume | — | — | shader |
| 27 | Flatline | area denial | 8 | none | — | — | shader |
| 28 | Get Well Soon | swarm | 8 | none: soft-body vertex shader + string verlet | 1.5k | 2 | procedural + VAT pop |
| 29 | Seepling | swarm | 2–8 | Humanoid (generator base body) | 6k | 2 | generator walk + keyframes |
| P1 | The Last Orders bell | house event | 2 | Generic, 2 bones (bell, clapper) | 2k | 1 | procedural swing |
| P2 | The Deer | presence | 4 | Quadruped (code-built, same pipeline as the pets) | 12k | 3 | keyframes |
| P3 | The Great Wet | house event | 7 | none: water volume | — | — | shader |
| B1 | The Bottomless Wardrobe | boss | 1 | Wardrobe rig ×2 + door and coat chains | 50k | 3 | keyframes |
| B2 | The Final Notice | boss | 2 | Generic, ~40 bones (jaw flap, stamp arm, 8 tendrils) | 50k | 3 | keyframes + springs |
| B3 | The Long Smile | boss | 3 | Generic jaw (2 bones) in a set piece | 60k (set) | 2 | keyframes + shader |
| B4 | The Oncoming | boss | 4 | none: lights, volumetrics, shader | — | — | procedural |
| B5 | The Deep End | boss | 5 | Generic: bath + 2 heron legs + hair | 50k | 3 | keyframes + leg IK + GPU hair |
| B6 | The Vanity | boss | 6 | Generic panels + 3 × Mirror You | 40k | 3 | keyframes + Theo set |
| B7 | The Gate | boss | 7 | Generic, ~10 bones (gate bulge, 3 bolts, wheel) in a set piece | 40k (set) | 2 | keyframes + shader (seam weep) |
| B8 | The Undertow | boss | 8 | none: water volume + silhouettes; Theo_Ward in phase 3 | — | — | shader + Sleeper clips |

**Texture sets:** `_A` albedo, `_N` normal, `_ORM` (occlusion, roughness, metal) and `_E`, an **emissive tell mask**: the parts that glow amber
during a telegraph (ch06 rule: "sharp only at the striking part, and that part carries the amber tell"). The telegraph glow is a material
property driven from `PhaseT`, never a separate mesh, so it can't drift out of sync.

---

## 3. Theo's first-person hands

The player sees Theo's hands more than anything else in the game. They carry the Tether (left), the weapon (right), the Lucidity window
on the ID band, one gold thread per rested home, and the story's quiet ageing from nine to twelve (ch01, ch06).

![First-person pose sheet: idle, sprint, dash, light swing startup and active, heavy charge, block, parry, peek, steer, heavy hit, and the hands at 9 and 12](img/11_fp_arms_sheet.jpg)
*Twelve key poses with the hockey stick. Every timing on the sheet is in 60 Hz rules ticks.*

### 3.1 The viewmodel rig

| Part | Decision |
|---|---|
| Skeleton (Generic, 46 bones) | `vm_root` (child of the camera) → `vm_sway` (procedural pivot) → per side: `clavicle`, `upperarm`, `forearm`, `forearm_twist`, `hand`, 15 finger bones, `cuff` (spring), socket (`weapon_R` / `tether_L`) |
| Where it comes from | Arms and hands cut from Theo's generator full body (with fingers), so skin and pyjama flannel match the mirrors; re-rigged in Blender to the skeleton above |
| Render | URP **camera stack**: an Overlay camera with **70° FOV** draws the `Viewmodel` layer over the world camera (90° horizontal, ch02). Arms never clip into walls. They cast no world shadows; a contact-shadow proxy is optional on High |
| Screen share | ≤ 18 % of the frame at rest, ≤ 30 % mid-swing (ch06) |
| Light | Never emissive; a camera-attached fill at ≤ 5 % of key (ch06) |
| Layers (Animator) | 0 Base: weapon set via an Override Controller · 1 Left hand (mask: left arm): Tether, Lucidity powers, interact · 2 Additive: breath, hit flinch · then procedural (sway, bob, two-hand IK) in `LateUpdate` |
| Two-hand grips | Animation Rigging `TwoBoneIKConstraint` puts the left hand on the weapon's `grip_L` socket for block, parry and two-hand heavies; weight blends 0→1 over 3 ticks |
| Handedness option | mirrors the whole rig and swaps sockets (ch06); clips are authored right-handed and mirrored at import |

### 3.2 Common actions (every weapon)

Rules states are ch02 §14.3 (`FREE, DASH, SWING, HEAVY_CHARGE, HEAVY_RELEASE, BLOCK, STAGGER, CAST, PEEK`). The animation starts on the
**same tick** as the rules state; nothing waits for a clip.

| Action | Rules timing (ch02) | Animation | Ticks (60 Hz) | Source |
|---|---|---|---|---|
| Idle breath | — | loop: chest rise 0.6 cm, Tether sways, fingers settle every ~6 s | loop 240 | keyframes + additive sine |
| Walk sway | `BOB_AMP_WALK` 1.2 cm, step-synced, slider default 50 % | procedural: vertical bob, 1° lag on turn, hands swing ±1.5 cm | step-synced | procedural |
| Sprint | `SPRINT_SPEED` 6 m/s; no block, no heavy | weapon lowers, left fist pumps at step rate; a swing from a sprint plays the lunge variant (+0.5 m reach) | in 8, out 8 | keyframes + procedural pump |
| Dash | 0.18 s, i-frames 13 ticks, cooldown 0.60 s | arms tuck to the chest; FOV +4° (ch02 camera, not the clip) | 11 + 7 out | keyframes |
| Block | `BLOCK` while held | weapon across the body; ≥ 80 % of pose in 3 ticks | in 3, hold, out 6 | keyframes + left-hand IK |
| Parry, success | window 0.20 s (12 ticks) + 2 late | weapon snaps out 4 cm, wrist turns; white ring flash at the Lull ring; hitstop `HITSTOP_PARRY` 5 ticks | 5 frozen + 15 deflect | keyframes |
| Parry, whiff | `PARRY_WHIFF_LOCK` 0.35 s | a small fumble: wrist over-rotates and recovers, so the lock is felt | 21 | keyframes |
| Weapon swap | `SWAP_TIME` 0.4 s | current weapon drops out of frame, new one rises | 10 down + 14 up | keyframes |
| Light hit taken | no stagger; `KICK_LIGHT` 1° | additive flinch away from the hit side | 9 | additive |
| Heavy hit taken | `STAGGER_HEAVY` 0.25 s, dash allowed after 0.10 s | arms thrown away from the hit; must blend out on tick 6 if a dash is pressed | 15 (cancel at 6) | keyframes |
| Peek close / open | 0.25 s / 0.15 s; dream at 40 % | hands drop slack; eyelids are a post effect (ch06), **not** hands over the eyes | 15 / 9 | keyframes |
| Interact | doors, letters, the phone (hold 1.5 s) | per object: reach (IK to the object's handle), hold, release | 8 + hold + 8 | keyframes + IK |
| Tether switch (dormant two-Sleeper rule, ch02 §7.2) | hold 0.5 s | left hand turns palm up, thread lifts toward the other body | 30 | keyframes |
| Nerve 0 / fail | failure card ≤ 2 s (ch02) | hands fall away and fade under the vignette; skippable after 0.5 s | 40 | keyframes |

### 3.3 The seven weapons

Light swing ticks add up to the weapon's light cooldown (ch02 §4). Heavy: hold `HEAVY_CHARGE` 0.45 s (27 ticks), then release.
The rules' hit arc is the truth; the animator's job is to make the visible weapon pass through that arc during the active ticks (QA check §11.7).

| Weapon (found) | Light: startup / active / recover (ticks) | Heavy (after the 27-tick charge) | Block / parry look | Special animation |
|---|---|---|---|---|
| **Hockey stick** (start) | 6 / 5 / 12 = 23 (0.38 s) | slap shot: two hands, drawn low and back; release 6, recover 24 | shaft across the body | the one dry object: no drip |
| **Drinks tray** (Home 2, The Heron) | 5 / 4 / 9 = 18 (0.30 s) | edge bash: the tray turns edge-on and chops; release 6, recover 20 | **block = tray raised flat** (4 ticks), which is its rule (1 step less) | the tray rings on contact; wet glass rings drip off it |
| **Reading lamp on its flex** (Home 3, Edith's chair) | 10 / 8 / 18 = 36 (0.60 s) | spin: a full turn round Theo in 30 ticks, 2 hits; recover 24 | flex pulled taut between both hands | flex is a 12-bone chain on a spring solver (cosmetic); the bulb is a real light |
| **Tyre iron** (Home 4, Dace Motors) | 9 / 5 / 19 = 33 (0.55 s) | overhead knock: release 8, recover 30; the enemy's Knocked state plays (§5.4) | shaft vertical | grit and oil flick on contact |
| **Mooring rope** (Home 5, Wharf House quay) | 8 / 6 / 16 = 30 (0.50 s) | whip and pull: release 8, pull 12 (the enemy is moved by the rules), recover 24 | rope doubled between fists | 16-bone verlet rope, cosmetic; the hit is the rules' 4 m line |
| **Police whistle** (Home 6, Frank's) | blast: 8 lift-to-lips + 4 blow; recover 60 = 72 (1.2 s) | long blast; the cone stuns (`WHISTLE_STUN`, ch02) | whistle hand pulled to the chest, other forearm raised | lanyard is a 6-bone spring chain; a breath-frost puff on the blast |
| **Engineer's steel rule** (Home 7, Neville's) | 5 / 4 / 12 = 21 (0.35 s) | thrust and turn: 2 hits, release 8, recover 20 | rule held edge-on; parry window 0.30 s (18 ticks) | the blade flexes on a 2-bone spring; its markings catch the light |

Weapons are separate small models parented to `weapon_R`. Each has a **grip offset table per hand age** (four rows), because the hand grows.

### 3.4 Lucidity powers (left hand)

Casting is instant in the rules (ch02 `CAST`). The effect shows by tick 3; the hand gesture finishes after it. A cast never delays anything.

| Power | Cost | Gesture | Ticks | VFX link (ch06 §12) |
|---|---|---|---|---|
| **Steer** | 1 pip | left fist yanks the Tether toward the chest, palm up | 18 | lavender ripple runs down the thread |
| **Anchor** | 1 pip | left palm presses down toward the floor | 21 | ring of dry floor under the Sleeper |
| **Hush** | 2 pips | left index finger to the lips; the weapon hand freezes too | 24 | frozen tells turn grey |
| **Call** | 2 pips | left hand beckons twice, thread winds one turn round the wrist | 36 | chalk footprints from the body to Theo |
| ID band | per pip | the band's window glows lavender per pip (material, not animation) | — | — |

### 3.5 The hands grow, 9 → 12

| Point (ch01 owns this) | Age | Hand length | Cuff | Gold threads on the wrist |
|---|---|---|---|---|
| Prologue – Home 3 | 9 | 14.5 cm | past the wrist (sleeve covers the heel of the hand) | 0 → 2 |
| Homes 4–5 | 10 | 15.2 cm | at the wrist | 3 → 4 |
| Homes 6–7 | 11 | 16.0 cm | short; wrist bone shows | 5 → 6 |
| Home 8 | 12 | 16.8 cm | well above the wrist; the biro star on the thumb is gone | 7 |

How: one mesh with blend shapes `age10`, `age11`, `age12` (knuckles, finger length, nail shape), a uniform scale on `hand` and finger bones
(1.00 → 1.16), and the `cuff` bone's rest offset. The hierarchy never changes, so **every clip is authored once at age 9** and plays at every
age. The change happens between homes, offscreen, with no comment (ch01). QA: grip offsets per age (§3.3), and no finger poke-through at age 12.

---

## 4. Theo's full body (mirrors, Mirror You, Home 8)

Theo is never seen in third person in normal play. The full body appears in mirrors and windows, as **Mirror You** (Home 6) and inside
**The Vanity** (B6), and as his own body in Bed 4 (Home 8). Two code-built bodies: age 9 (1.34 m) and age 12 (1.50 m), same skeleton.

**Third-person set (for Mirror You and reflections):** idle, walk, sprint, dash, block, parry, peek (eyes shut, head bowed), cast, hit light,
hit heavy, and swings grouped into four families so one clip covers several weapons: **horizontal** (stick, steel rule), **overhead** (tyre iron, tray),
**flail/whip** (lamp, rope), **blast** (whistle). Mirror You plays this set from **Theo's inputs 1.0 s late, mirrored** (the rules supply the delayed
input; the animation does nothing clever). Reflections in mirrors use the same set driven live.

---

## 5. The Sleeper's body

The Sleeper is the most important body in the game: the thing you protect. It reads as heavy, slow, soft and unaware: head bowed, eyes shut,
arms loose, bare feet, mitten hands (ch06). The candle-white glow is the brightest warm thing on screen.

![The Sleeper's ten states: asleep, stirring, sleepwalk, step, shoved one step, shoved three steps, brink, ended on the stairs, woken, Rest Beat](img/11_sleeper_states.jpg)
*One clip family shared by every dreamer. The rules have already put the body on its new cell; the clip shows how it got there.*

### 5.1 How animation follows the rules

1. **The cell is the truth.** The rules move the body instantly, one cell (0.8 m real, 1.6 m dream) per step (ch02 §6.2). The view starts
   walking there on the same tick.
2. **One step = `BODY_STEP_TIME` 0.30 s (18 ticks)** of presentation. The step clip is scrubbed by `PhaseT` and the root is moved by code along
   the straight line between cells (ease-out for shoves, linear for drift). Root motion is off.
3. **The view may trail by at most one cell.** If a second step arrives while one is playing, the remaining steps play at **0.15 s** each.
   If the view is ever more than 2 cells behind (a checkpoint restore, a portal), it **snaps** with a 0.1 s glow fade.
4. **Feet:** a Humanoid foot IK pass plants the feet on stairs and rugs (cosmetic). Feet may slide by up to 3 cm while time-compressed; nobody
   sees it under the stumble.
5. **The ghost Sleeper in the dream** (×2 scale, ch02) plays the same animator, scaled. The real-house body (Peek, the failure replay) is the same
   animator again. One state, three drawings.
6. **Endings play after the rules have ended the night.** The fall, flinch or wake must finish within **1.5 s**, so the failure card arrives
   within ch02's 2 s; it is skippable after 0.5 s.

### 5.2 Sleeper clip list and timings

| State (ch02 §7.1) | Clip | Ticks | Notes | Source |
|---|---|---|---|---|
| Asleep (bed) | `sleep_lie` loop | 300 (5 s) | breath 0.2 Hz; one shift of weight every ~20 s | keyframes |
| Asleep (rug, after a catch) | `sleep_rug_sit` → `sleep_rug_lie` | 60 + loop | sinks to the rug if no push for 3 s | keyframes |
| Stirring | `stir_sit_up` + `stir_murmur` loop | 40 + loop | starts `DRIFT_WARN` (3.0 s = 180 ticks) before the drift step; lips move for ch01's line | keyframes |
| Sleepwalk (standing) | `walk_idle_sway` loop | 192 (3.2 s) | sway 2 cm, head bowed 25°, arms hang forward 10° | generator idle, re-timed + keyframes |
| Drift step | `step_drift` | 18 | feet drag; the toe catches on the last 4 ticks | generator walk, slowed + keyframes |
| Steered step | `step_steered` | 18 (+6 head turn first) | head turns toward the Tether, then steps (soft) | keyframes |
| Called walk | `step_called` ×2 | 2 × 18 | toward Theo; arms slightly lifted, as if led | keyframes |
| Shoved, 1 step | `shove_1` | 18 | jerk at tick 0, stumble, arms flung 35° | keyframes |
| Shoved, 2 steps | `shove_2` | 36 | two stumbles, the second recovering | keyframes |
| Shoved, 3–4 steps (heavy) | `shove_3` (+ `shove_extra`) | 54 (+18) | arms windmill; the third step catches balance | keyframes |
| Ice slide (SLIDE) | `slide` loop | 6 cells/s | arms out, feet planted, no steps; up to 4 cells | keyframes |
| Bump (wall) | `bump` | 12 | shoulder meets the wall; sound and Stir +4 | keyframes |
| Caught by rug / bed | `caught_rug` / `caught_bed` | 24 / 36 | sways and stops / falls back onto the bed | keyframes |
| Brink | `brink_teeter` loop | 120 (0.5 Hz) | one arm dangles over the hazard; weight on the toes | keyframes |
| Ended: stairs | `end_stairs` | 48 | pitch forward, then the body is hidden by the stair edge; wake follows | keyframes |
| Ended: stove / hearth / heater | `end_heat` | 36 | hand meets heat, snaps back, wakes | keyframes |
| Ended: water | `end_water` | 42 | slip, knees to the water | keyframes |
| Ended: window / door | `end_out` | 48 | walks through, cold air, wakes on the threshold | keyframes |
| Soft hazard (glass, corner) | `knock_soft` | 18 | flinch, stops on the cell; does not wake | keyframes |
| Surfacing (Stir ≥ 80) | additive `surfacing` | loop | eyelids flutter, fingers twitch (glow pulses 0.3 Hz is ch06 post) | keyframes |
| Woken | `wake_gasp` | 60 | eyes open (shape key), gasp, glow drains over 1.0 s | keyframes |
| Rest Beat | `rest_settle` | 120–180 | settles into bed; glow warms to gold; per-home variant (ch01 Rest Beats) | keyframes |
| Day (awake) | the NPC set (§7) | — | same body, daylight material, eyes open | generator + keyframes |

Every Sleeper clip is authored once on the shared humanoid and retargeted to each dreamer. Per-dreamer touches (Edith's stoop, Gordon's height,
Wren's child gait) come from a small **additive pose layer** per dreamer, not new clips.

---

## 6. Enemies and bosses

### 6.1 The attack template (all enemies)

| Beat | When | What the body does | What the glow does | Rule |
|---|---|---|---|---|
| **Anticipation** | wind-up start → lock | the body visibly gathers: rises, leans back, lifts the striking part. Must be **moving for ≥ 60 %** of this beat | amber ramps 20 % → 100 % (ch05 §7.1, ch06 tell amber #FFA23A) | **Elastic**: stretched by `TELE_MULT`, difficulty and `FIRST_SEEN_MULT` |
| **Lock hold** | last 9 ticks (0.15 s) before impact | **frozen** at the top of the gather; shiver only (≤ 1 cm, procedural) | 100 %, solid; the ring's arrow turns solid (ch02) | Fixed 9 ticks. Parry window opens 3 ticks before it (0.20 s before impact) |
| **Contact** | impact tick | the strike lands **on** this tick: 0 s blend from the hold, 1–3 animation frames of travel | flips to white | The travel direction of the striking part must match the push direction (a sweep comes from the raised side, ch02) |
| **Active** | `active` ticks | follow-through; grabs hold; charges run | white | Hit tests are the rules' volumes, never the mesh |
| **Recovery** | `recover` ticks | slumped, open, breathing; the striking part hangs low | off | Lasts the whole punish window. No idle fidget may raise the striking part |

![Telegraph to impact, per attack, aligned on the impact tick](img/11_telegraph_timing.jpg)
*Every attack from ch05 v1.1 with a stat line, on one clock, under its v1.1 name (the §6.2 table below still has v1.0 rows; see its note). The amber lock bar and the white parry bracket sit in the same place on every row; that sameness is what players learn.*

![Wardrobe slam in six keyframes, with the to-scale timeline below](img/11_pose_strip_wardrobe_slam.jpg)
*The Wardrobe's slam: wind-up starts, anticipation, lock hold (frozen, ring solid, three push chevrons), impact, recovery, back to stalk.*

### 6.2 Frame timing per attack

> **Consistency note (ch13).** The per-attack rows in §6.2 and the per-enemy rows in §6.4 were written against the v1.0 roster. Read them through
> ch05 v1.1's takeovers: Bailiff Coat → **the Tab**, Lights-Out → **Board Rubbers**, Unanswered Phone → **the Register**, Dinner Guest → **Headlamps**,
> the Drain's pull → **Cold Hands** (hair lash → B5 The Deep End), the Waders → **the Heroine**, the Watchers → **Witnesses** and **Flashbulbs**,
> Unravel's yarn → **Crossings-Out**, Under-the-Bed's arms → Cold Hands' rig; the Late Hour folds into B3 The Long Smile; the Applause, Under-the-Bed and
> the Counting Game are cut. New v1.1 enemies with no row yet (Wipers, the Duty, Redactions, Silt, Drowned Lanterns, the Walkers, the Tide, the Deer, the bell,
> B7 The Gate) take their timings from ch05's stat lines through the same template. Both tables are generated from `AttackData`, so regenerating them
> from ch05 v1.1 is a data task for P011a, not a design change.

Rules ticks are 60 Hz; clips are authored at **30 fps** (the generator's rate), so one animation frame = 2 ticks. "Anticipation, elastic" is the part
that stretches; the tick numbers are at ×1.0. Grabs and falls cannot be parried (ch02 §6.1). Thrown attacks lock at release (their push is the
projectile's velocity). Generated from one data file (`AttackData`), so this table and the game cannot drift apart.

| Attack (ch05 #) | Class | Wind-up s (ticks) | Anticipation, elastic (ticks) | Lock hold (ticks) | Parry opens at tick | Impact tick | Active (ticks) | Recovery (ticks) | 30 fps: anticip. / hold / contact frame | Push |
|---|---|---|---|---|---|---|---|---|---|---|
| Unpaid Bill · Dive (1) | Strike | 0.45 (27) | 0–18 | 18–27 (9) | 15 | 27 | 12 | 36 | 0–9 / 9–14 / 14 | 1 AWAY |
| Seepling · Claw (23) | Strike | 0.50 (30) | 0–21 | 21–30 (9) | 18 | 30 | 12 | 36 | 0–10 / 10–15 / 15 | 1 AWAY |
| Wardrobe · Door shove (4) | Strike | 0.50 (30) | 0–21 | 21–30 (9) | 18 | 30 | 12 | 36 | 0–10 / 10–15 / 15 | 1 AWAY |
| Lights-Out · Bump (6) | Strike | 0.45 (27) | 0–18 | 18–27 (9) | 15 | 27 | 12 | 36 | 0–9 / 9–14 / 14 | 1 AWAY |
| Dinner Guest · Charge (14) | Strike | 0.70 (42) | 0–33 | 33–42 (9) | 30 | 42 | 45 | 36 | 0–16 / 16–21 / 21 | 2 AWAY · active = 6 m run at 8 m/s; wall stun 2.0 s |
| Drain · Hair lash (7) | Sweep | 0.60 (36) | 0–27 | 27–36 (9) | 24 | 36 | 15 | 42 | 0–14 / 14–18 / 18 | 1 TANGENT |
| Late Hour · Hand sweep (11) | Sweep | 0.70 (42) | 0–33 | 33–42 (9) | 30 | 42 | 15 | 42 | 0–16 / 16–21 / 21 | 2 AWAY |
| Wardrobe · Slam (4) | Slam | 0.90 (54) | 0–45 | 45–54 (9) | 42 | 54 | 6 | 72 | 0–22 / 22–27 / 27 | 3 AWAY |
| Applause · Ovation (18) | Slam | 0.90 (54) | 0–45 | 45–54 (9) | 42 | 54 | 6 | 72 | 0–22 / 22–27 / 27 | 2 RADIAL · ring closes; gap = direction |
| Waders · Stomp (8) | Slam | 1.00 (60) | 0–51 | 51–60 (9) | 48 | 60 | 6 | 72 | 0–26 / 26–30 / 30 | 2 AWAY |
| Red Letter · Seal shot (2) | Thrown | 0.70 (42) | 0–33 | 33–42 (9) | 30 | 42 | 3 | 30 | 0–16 / 16–21 / 21 | 1 BEAM · + flight 9 m/s; locks at release |
| Unravel · Needle throw (12) | Thrown | 0.60 (36) | 0–27 | 27–36 (9) | 24 | 36 | 3 | 30 | 0–14 / 14–18 / 18 | 1 AWAY · locks at release |
| Highbeams · Lock-on (19) | Thrown | 1.00 (60) | 0–51 | 51–60 (9) | 48 | 60 | 3 | 30 | 0–26 / 26–30 / 30 | 2 BEAM · beam, no flight |
| Watchers · Gaze flash (17) | Thrown | 1.20 (72) | 0–63 | 63–72 (9) | 60 | 72 | 3 | 30 | 0–32 / 32–36 / 36 | 1 AWAY · LOS timer is the wind-up |
| Bailiff Coat · Sleeve grab (3) | Grab | 0.80 (48) | 0–39 | 39–48 (9) | no parry | 48 | 18 | 54 | 0–20 / 20–24 / 24 | 2 PULL · drag 1.5 m |
| Under-the-Bed · Ankle grab (5) | Grab | 0.60 (36) | 0–27 | 27–36 (9) | no parry | 36 | 18 | 54 | 0–14 / 14–18 / 18 | 1 MOVE · root 0.8 s |
| Phone · Cord whip (13) | Grab | 0.60 (36) | 0–27 | 27–36 (9) | no parry | 36 | 18 | 54 | 0–14 / 14–18 / 18 | 1 PULL |
| Other Sleeper · Hold (15) | Grab | 0.70 (42) | 0–33 | 33–42 (9) | no parry | 42 | 120 | 54 | 0–16 / 16–21 / 21 | 2 PULL · hold 2 s, drains lucidity |
| Tooth Rain · Shadow (10) | Fall | 1.00 (60) | 0–51 | 51–60 (9) | no parry | 60 | 3 | 0 | 0–26 / 26–30 / 30 | 1 MOVE · no body: shadow only |
| B2 Final Notice · Stamp (B2) | Slam | 1.20 (72) | 0–63 | 63–72 (9) | 60 | 72 | 6 | 72 | 0–32 / 32–36 / 36 | 3 RADIAL · seal-eye opens 2 s after |
| B1 Wardrobe · It tips (B1) | Slam | 1.50 (90) | 0–81 | 81–90 (9) | 78 | 90 | 6 | 72 | 0–40 / 40–45 / 45 | 4 AWAY · 1.2 × 2.4 m shadow |
| B4 Oncoming · Charge (B4) | Strike | 2.00 (120) | 0–111 | 111–120 (9) | 108 | 120 | 6 | 72 | 0–56 / 56–60 / 60 | 4 BEAM · final: parry window 0.40 s |

Active and recovery come from ch02 §12's class defaults where ch05 gives none. Long-telegraph controller effects (Repossess 1.5 s, Snuff 1.0 s,
Chime 1.2 s, Ring 1.0 s, Flatline beep 1.5 s) use the same anticipation → hold → effect shape in a **Signature** state.

**How the elastic part stretches.** A clip is authored at the nominal wind-up with a marker `lock` at frame (W − 9 ticks)/2. The driver maps time
piecewise: before the lock tick, clip time = (tick ÷ lockTick) × lockFrame; after it, the hold plays at its authored rate. So a first-sighting
×1.3 wind-up slows only the gather; the hold, contact and strike look identical every time.

### 6.3 Shared reaction clips (Theo hits the enemy)

| Clip | Ticks | Rule source | Notes |
|---|---|---|---|
| Hit flinch (additive, upper body / striking part) | 3 hitstop + 10 | `HITSTOP_LIGHT` | direction from `HitDir`; never interrupts a lock hold's pose by more than 2 cm |
| Heavy hit flinch | 8 hitstop + 16 | `HITSTOP_HEAVY` | |
| Stagger (after a parry) | 36 light / 60 heavy | `PARRY_STUN_LIGHT` 0.6 s / `_HEAVY` 1.0 s | open, striking part dropped, takes double damage |
| Knocked (poker heavy) | 18 slide + 24 | wind-up cancelled, knocked back 3 m (`KNOCK_HEAVY`) | position from the rules |
| Hit-stagger (v1.4) | 30 | `ENEMY_STAGGER` 0.5 s: any hit cancels a light wind-up | tell snaps off; striking part recoils toward Theo's swing; returns its tokens |
| Knocked, light (v1.4) | 10 slide | `KNOCK_LIGHT` 1.2 m on every hit | position from the rules; stops at walls and at her body |
| Swallowed (v1.4) | 24 + the death dissolve | knocked onto a hazard stain (ch02 §6.0) | pulled down into the stain, the hazard's own motion (stair gap, hearth flare, window gust); bruisers and bosses play Heavy hit flinch instead |
| Frozen (Hush) | 90 | `HUSH_TIME` 1.5 s | the pose holds; procedural shiver; tell turns grey |
| Death | 30–54 collapse + 36–54 dissolve | ch07 dissolve 0.6–0.9 s | collapses into its material (paper, coins, chalk, fog, water, ink, silt, ash: ch06 §12). No gore |
| Spawn ("rift") | 40 | ch06 §12 | steps out of a damp stain like a wet page |

### 6.4 Per-enemy animation lists

Source key: **M** = generator base clip from `moves.py` (re-timed; the letter is kept from v1.1) · **Q** = Quaternius CC0 fallback · **K** = custom keyframes in Blender · **P** = procedural
in Unity (springs, IK, noise, boids) · **V** = vertex shader or vertex animation texture. Every enemy also gets the shared reactions (§6.3).

| # | Enemy | Locomotion | Idle | Telegraph (anticipation → hold) | Strike / active | Recovery | Hit · stagger · death | Sources |
|---|---|---|---|---|---|---|---|---|
| 1 | **Unpaid Bill** | flutters in loose trios at 3.6 m/s; boids offsets seeded from the rules RNG | hover, wingbeat 6 Hz | wings fold back, nose dips, red total opens → wings locked, quiver | straight dive along the rules line; wing snap on contact | tumbles twice, flutters back up | one swing kills: crumple-fold, 40 paper bits | P, V (flap, fold, crumple VATs) |
| 2 | **Red Letter** | folds flat and slides to the next shelf in 1.2 s (spline) | seam glow breathes 0.2 Hz, flap twitch | wax seal opens like an eye, envelope bends back, aim thread → seal wide, still | flap snaps shut, recoil 3 cm | sags, wax drips | 2 hits: tears open, letter scatters | K, P |
| 3 | **Bailiff Coat** | glides 1.6 m/s, no foot lift, hanger rattle | pockets pulse; sleeves sway on springs | sleeves lift, fingers spread → sleeves raised, trembling | sleeve whips to the rules target (her, or Theo if he stands in the line; v1.4; chain IK, 3 m), grips, drags 1.5 m | sleeves drop, coat slumps on its stand | Repossess (Signature, 1.5 s): lifts off the stand and drapes over the rug · stagger: hat tilts, sleeves limp · death: coat collapses empty, hat rolls, coins | K, P (chain IK, springs) |
| 4 | **Wardrobe** | 1.3 m/s insect gait: diagonal leg pairs, foot IK planted, step height 25 cm, body bob, leg clicks | doors breathe 5° ajar, sleeve sways | slam: see the strip above. Door shove: doors swing 30° forward | slam 1 frame to the floor; dust ring | slumped, doors hanging (72 ticks) | stagger: rocks back on its legs, doors flap · death: on its back, legs curl like a dead insect, doors fall open on coats | K, P (gait, IK) |
| 5 | **Under-the-Bed** | none: hops furniture only while unseen (the rules teleport it) | eyes blink in the slot, fingers tap | eyes catch light, arms slither out flat → fingers spread on the boards | snaps to Theo's ankle (IK to the rules' foot point), holds 18 ticks | arms drag back under | hit: retreats 8 s (arms whip in) · death: arms go limp and are pulled under | K, P (chain IK) |
| 6 | **Lights-Out** | erratic flutter 2.8 m/s (seeded noise) | on a lamp: wings folded, bulb eyes brighten | bump: wings snap back → still. Snuff (Signature, 1.0 s): wings close over the lamp | body ram | drifts down, wings open | death: wings crumple, bulbs pop dark | P, K |
| 7 | **The Drain** | static | whirlpool turns; 24 hair strands sway | lash: hair gathers into a rope and rears → still. Pull cue: rings brighten 0.8 s | hair whips clockwise (tangential) | strands fall back | cut hair slumps; plughole gurgles shut | P (GPU strands), V |
| 8 | **The Waders** | heavy walk 1.4 m/s, sloshing; wet footprints | braces sway, water surface tilts | one leg lifts high, water rises to the brim and gurgles → leg held up | stomp, splash ring 2 m | water spills, a leg buckles | stagger: sways, water slops · death: collapses flat, water pours out (wet patch) | M (walk, slowed), K, V (water) |
| 9 | **Rising Damp** | spreads 0.3 m/s (shader) | two teal eyes surface and blink | none (a floor) | — | — | dried by swings: circle fades | V |
| 10 | **Tooth Rain** | — | — | shadow grows 1.0 s (decal) → full | tooth lands (particle), tap | — | — | VFX |
| 11 | **The Late Hour** | waddles 0.8 m/s, rocking on its base corners, ticks each step | pendulum 1 Hz, hands tick | chime: hands sweep to XII, case shudders. Sweep: one hand-arm raised to its side (shows the sweep direction) → held | 180° arc | hand drags on the floor | death: falls face down, glass cracks, chime stops | K, P |
| 12 | **Unravel** | hunched scuttle 1.5 m/s; yarn lines laid by the rules, drawn as splines | needles click (loop) | needle throw: arm cocks back, needle glints → still | throw (projectile is the rules') | arm drops | death: unravels from the hem up (dissolve along the yarn) | M (walk), K, P |
| 13 | **Unanswered Phone** | static | still; bell shiver 1.0 s before a ring | cord rears into an S like a cobra → held | whip (spline IK to Theo, PULL) | cord coils back | answered: handset lifts toward Theo (his FP `interact_phone` clip) · death: cord slack, handset clatters | P (spline IK), K |
| 14 | **Dinner Guest** | shuffles 1.2 m/s, legs scraping alternately | napkin sways | rears onto its back legs, scrapes the front pair → reared, still | charges 6 m at 8 m/s (leg cycle at speed) | — | wall stun 2.0 s: crumpled, legs splayed · death: falls apart into chair parts | K, P |
| 15 | **The Other Sleeper** | moves only unseen (rules teleport) | breathing **half a cycle out of phase** with the real Sleeper, cold blue | stops breathing, the sheet lifts → still | sits up and hugs (2 s hold loop) | lies back | death: sighs away; the sheet settles flat and empty | Sleeper clips, K |
| 16 | **Mirror You** | Theo's third-person set, mirrored, 1.0 s late | Theo's idle, glass footsteps | = Theo's own swing 1.0 s earlier | Theo's swing family | Theo's recovery | death: shatters (glass shards), pose freezes as it breaks | Theo set (§4) |
| 17 | **The Watchers** | static on walls | eye follows Theo (aim constraint) | eye widens (shape key), shutter irises close → held | flash | — | hit: frame turns to the wall (12 ticks), permanent | P, K |
| 18 | **The Applause** | six pairs orbit at 3.0 m/s | slow claps that speed up | claps accelerate, the ring closes leaving one gap → hands apart, frozen | all clap at once | hands drift outward | per pair: drops and fades | K (clap set), P (orbit) |
| 19 | **Highbeams** | relocates with the house (rules) | lamps idle, snow falls in the beams | beams narrow onto Theo, engine rev shake → beams fixed | beam hit | beams widen | 5 hits: lamps crack dark | P |
| 20 | **Black Ice** | grows 0.2 m/s (shader) | creaks | none (a floor) | — | — | melted circles | V |
| 21 | **Flatline** | spike travels along the trace every 8 s | beep | beep speeds up 1.5 s | spike passes | — | — | V |
| 22 | **Get Well Soon** | drift 1.2 m/s in threes, strings trailing | sag and bob | 6 s proximity: balloon swells 10 % | pop (3-frame VAT) | — | popped = gone | P, V |
| 23 | **Seepling** | shambling walk 2.4 m/s, rising out of puddles | generator idle + drips | arms lift, water runs off → held | claw | arms hang, dripping | death: melts into a puddle (vertex melt 0.6 s) | M (walk, idle, attack base), K, V |

### 6.5 Bosses

Bosses use the enemy template plus a **Phase layer**: a sub-state machine per boss phase (100 / 66 / 33 %), with the **4 s breath** between
phases played as a recoil-and-reshape clip (no tokens, no attacks; ch05). The Rest Beat is a long keyframed clip with no fail state.

| Boss | Rig | Signature animation | Breath clip (4 s) | Rest Beat clip |
|---|---|---|---|---|
| B1 The Bottomless Wardrobe | Wardrobe rig ×2, door and coat chains | slam 1.0 s; door sweep 0.8 s (arc drawn on the floor); "It tips" 1.5 s rear-back and topple | doors slam and re-open on a corridor of coats | only coats and a torch; the door stays open a crack |
| B2 The Final Notice | Generic: jaw flap (3), stamp arm (3 + IK), 8 receipt tendrils (springs) | stamp 1.2 s: arm rises with its shadow, hold, slam; seal-eye opens 2 s (double damage) | envelope folds in on itself, receipts whip | the envelope opens; a handwritten letter rises |
| B3 The Long Smile | jaw bones in a stair-mouth set piece | stair-mouth snaps a 3 m arc (1.0 s) | the smile stretches along the walls | she remembers a name: the smile softens |
| B4 The Oncoming | none (lights, volumetrics) | charge 2.0 s: horn swells, lights flare; dream slows to 60 % in phase 3 | lights dip and steady | the lights dip; the driver sleeps |
| B5 The Deep End | Generic bath + 2 heron legs (IK stilt walk) + GPU hair | hair lash 0.65 s; undertow pull cue 0.8 s; eyes shut 1.5 s every 5 s (rear-window strike window) | water pours over the rim | the water clears to the sunk car's rear window, then drains |
| B6 The Vanity | 3 hinge panels + 3 Mirror You | copies at 1.0 / 0.5 s delays; panels crack (25 HP each) | panels fold shut | a cloth drops over the mirror |
| B7 The Gate | Generic gate (bulge, 3 bolts, wheel) in a set piece | knock 1.2 s: the gate bulges, seams jet, the knock rolls out; the wheel's three pulses | bolts shudder; water drains back through the seams | the wheel turns a crack with Neville's hands on it |
| B8 The Undertow | water volume + boss silhouettes; Theo_Ward | echoes of each earlier signature (15 s each); phase 3 has no fail state: Theo's own body takes the pushes | the tide rises one level | ch01's ending |

---

## 7. Human NPCs in the Waking Hour

By day the dreamers and their households live in their real houses around an unseen Theo (ch03). They are deterministic too: **routines
fire on the clock** and the rules decide where each person is. Animation shows what they are doing.

### 7.1 How routines are animated

- **Smart objects.** Every routine target (stove, armchair, phone, bed, sink, light switch, door lock) carries a `SmartObject` with an
  `enter`, `loop` and `exit` clip, a stand point and IK targets (hands on the pan handle, phone at the ear). The NPC walks to the stand point
  on the rules' path; the enter clip **warps** up to 0.3 m and 45° with `Animator.MatchTarget` so the bottom meets the chair (cosmetic only).
- **Interruptions:** Unease +1 plays `react_stop_turn` (ch03: "the person stops and turns"), then resumes the loop. A Whisper that lands plays
  `react_receptive` (a pause, a head tilt) and the act happens at the next slot.
- **Look-at:** Animation Rigging `MultiAimConstraint` turns heads toward sounds (a dropped object, the kettle). Nobody looks at Theo:
  they can't see him (except ch03's Other Wanderer grandparent and pets, who do).
- **Reuse:** the routine library is authored once on the household kit and retargeted (Humanoid) to every dreamer and household member.

### 7.2 Routine clip library

| Routine | Clips (enter · loop · exit) | Source |
|---|---|---|
| Cook | open fridge · stir pot loop / chop loop · plate up | M (DailyActions) + K |
| Late tea (ch03 heat hazard) | fill kettle · wait, arms folded · pour | K |
| Read | sit armchair · page-turn loop (glasses push) · stand | M + K |
| Phone | lift handset · talk loop, pacing 2 m on the cord · hang up | K (+ IK to the handset) |
| TV | sit slumped · channel-flick loop · stand | Q / M |
| Wash up | step to sink · scrub loop · dry hands | M + K |
| Tidy round (undoes prep) | crouch, pick up, carry, put away | K (critical: the player must see their rug lifted) |
| Lights-out round | switch off · check window · switch | K |
| Lock door | key turn, try handle | K |
| Night walk (ch03) | walks the route in a dressing gown, half asleep | Sleeper `walk_idle_sway` blended 50 % with a normal walk |
| Sleep | sit on bed · lie down · lie loop · toss and turn | K (shared with the Sleeper's bed clips) |
| Sit with tea / stare at nothing | sit · hold mug loop · stand | M + K |
| Dreamer signature (one each) | Wren writes a letter; Mo pours a pint; Edith marks books; Gordon turns his car keys over; Marta packs a swim bag; Frank writes his report; Neville checks gauges; Ruth bakes | K, one per home |
| Pets | dog: walk, lie, sniff, bark at the empty air where Theo stands; cat: sit, groom, follow Theo | M (quadruped library) + K |

---

## 8. Animation state-machine templates

![Animator templates: enemy base layer, parameters and layers, and the Sleeper's base layer](img/11_animator_states.jpg)
*The rules set `Phase`; the Animator only draws it. Telegraph → Strike never blends.*

| Family | Controller | Parameters | Layers | States |
|---|---|---|---|---|
| **Enemy** | `EnemyBase.controller` + an Override per enemy | `Phase` (int), `PhaseT` (0–1), `AttackId` (int), `Speed`, `StrafeX/Y`, `HitDir` | 0 Base · 1 Hit (additive, masked) · 2 Look (Rigging aim) · 3 Procedural (springs, foot IK, paper, cloth) | Dormant/Lurk · Locomotion (blend tree) · Signature · Telegraph · Strike · Recover · Stagger · Knocked · Frozen · Dissolve. Attack sets sit in a sub-state per `AttackId` |
| **Boss** | `BossBase.controller` (Enemy + Phase layer) | Enemy params + `BossPhase` (1–3), `Breath` (bool) | as Enemy + 4 Phase (sub-state per boss phase) | as Enemy + Breath + RestBeat |
| **Sleeper** | `SleeperBase.controller` + an Override per dreamer | `State` (int), `StateT`, `Steps` (1–4), `Hazard` (int), `Surface` (float) | 0 Base · 1 Surfacing (additive) · 2 Dreamer pose (additive) · 3 Foot IK | Asleep · Stirring · Sleepwalk · Step (drift/steer/call) · Shoved 1/2/3 · Slide · Bump · Caught · Brink · Ended (per hazard) · Woken · Rest |
| **Viewmodel** | `Viewmodel.controller` + an Override per weapon | `TheoState` (int), `StateT`, `Weapon`, `Charge` (0–1), `Power` (int), `Age` (0–3) | 0 Base (weapon) · 1 Left hand (masked) · 2 Additive (breath, hit) · procedural sway/bob in `LateUpdate` | Free · Sprint · Dash · Swing (startup/active/recover) · HeavyCharge · HeavyRelease · Block · Parry · Stagger · Cast · Peek · Swap · Interact |
| **NPC** | `NPCBase.controller` + an Override per person | `Speed`, `Routine` (int), `RoutinePhase` (enter/loop/exit), `React` (trigger, cosmetic) | 0 Base · 1 Upper body (props) · 2 Look · 3 Hand IK | Locomotion · Routine (sub-state: Enter → Loop → Exit) · React |

**Transition rules (all families):**

| From → to | Blend | Why |
|---|---|---|
| Locomotion → Telegraph | 0.10 s | the gather may ease in |
| Telegraph → Strike | **0 s** | the contact pose must land on the impact tick |
| Strike → Recover | 0.05 s | |
| Recover → Locomotion | 0.15 s | |
| Any → Stagger / Knocked | 0.05 s | the parry must feel instant |
| Any → Dissolve | 0.10 s | |
| Sleeper Step → Step | 0 s (cross-cut at the foot plant) | steps chain cleanly |
| Viewmodel Free → anything | ≤ 3 ticks | input to pixel ≤ 50 ms (ch02 §13.2) |

No blend may be longer than 25 % of the state it enters. Transitions fire on the frame the rules' value changes, with
`interruption source = none` (the rules never interrupt themselves mid-blend in a way the animator must guess).

---

## 9. The animation events contract

**Rule: animation never drives rules.** Events flow one way: rules → presentation. Clip events are cosmetic only.

### 9.1 Rules events (C# events raised by the rules core, after each tick)

| Event | Payload | Who listens |
|---|---|---|
| `TelegraphStarted` | enemy, attackId, impactTick, lockTick, forecast | animator (Phase), tell glow, sound tier (ch08), ring HUD |
| `PushLocked` | enemy, dir8, steps | ring arrow solid, lock sound, the lock-hold shiver |
| `Impact` | enemy, struck (Theo / her / no one), result (hit / blocked / parried / dodged / intercepted / shoved; v1.4) | contact VFX, camera kick (ch02), hitstop presentation, Theo flinch |
| `TargetChanged` (v1.4) | enemy, target (her / Theo), role (pursue / loiter / hunt), until tick | want-line on the dream floor, hunt loop sound, head turn |
| `PushStep` | sleeper, from, to, index, kind (push / drift / steer / call / slide) | Sleeper step clip, footstep and body sounds, chalk footprints |
| `Bump`, `Caught`, `HazardEntered`, `SoftHazard` | sleeper, cell, kind | Sleeper reaction clips, sound |
| `StirChanged`, `Surfacing`, `Woke` | sleeper, value | surfacing layer, wake clip |
| `Parried`, `Staggered`, `Knocked`, `Hushed`, `Died` | enemy | reaction states, dissolve |
| `TheoStateChanged` | state, weapon | viewmodel |
| `PowerCast` | power | left-hand gesture, Tether VFX |
| `RoutineSlot` | npc, routine, phase | NPC animator |

### 9.2 Clip events (cosmetic only)

- **Locomotion and NPC loops** may use Unity `AnimationEvent`s: `Foot(L|R)`, `Cloth`, `Creak`, `Breath`, `Drip`. They call only the `Audio` and `VFX`
  facades. They must be idempotent and safe to skip (a culled or time-scaled animator may drop or repeat them).
- **Phase states (scrubbed by `PhaseT`) never use `AnimationEvent`s**, because scrubbing can fire them twice or backwards. Their cosmetic cues
  live in an `EventTrack` asset keyed by **tick within the phase** (e.g. "Wardrobe slam: hanger rattle at tick 12, door creak at tick 30"),
  played by the presentation when the rules' tick passes them.
- **Never:** an event that deals damage, moves a body, starts an attack, grants Lucidity, ends a phase, or reads input. A lint in the editor fails
  the build if a clip event names anything outside `Audio.*` and `VFX.*`.

---

## 10. Rules lead, animation follows: the sync rules in one place

| Topic | Rule |
|---|---|
| Position | `transform.position = lerp(prevTickPos, tickPos, alpha)` from the rules. Root motion off on every Animator. Clips are baked in place at import |
| Facing | from the rules. Before the lock an attacker turns at `LUNGE_TURN` (120°/s) as the rules do; from the lock on, the body faces the locked direction exactly |
| Locomotion speed | `Speed` = view speed; each locomotion clip stores its authored speed so stride matches (no skating). Foot IK plants feet |
| Phase poses | scrubbed by `PhaseT`; stateless, so a culled enemy is right the moment it comes back on screen (`Cull Update Transforms` is safe) |
| Hitstop | the rules freeze, so `PhaseT` freezes; locomotion animators get `speed = 0` while the hitstop flag is set |
| Slow dream (Peek 40 %, B7 60 %) | ticks slow, so phase poses slow; locomotion `speed` = the time scale |
| Snapping | view error > 0.5 m (enemy) or > 2 cells (Sleeper) → snap, hidden by a rift (enemy) or a 0.1 s glow fade (Sleeper) |
| Hit volumes | only in `AttackData` (rules). Designers see them as gizmos over the clip in a Timeline preview, tick by tick |
| Replays and ghosts | the failure replay and Mirror You re-run the rules from inputs; the views draw the same poses because poses are functions of rules state |
| Headless | the rules assembly has no reference to `UnityEngine.Animator`. Bots and CI run without any of this |

---

## 11. The Blender → Unity pipeline

![The character pipeline in ten steps, with the naming rules](img/11_pipeline.jpg)
*The generator (§11.1) builds bodies and common moves in code; Blender makes them game-ready and adds the gameplay moves; Unity only draws what the rules decide.*

### 11.1 The character generator and the free sources (checked 9 Dec 2026)

Canon ruling 9: characters are **code-built in Blender** by the generator in `/mnt/project-files/sleepwalker/characters/src/`, plus CC0 sources.
Meshy's free plan is optional and never on the critical path.

| Part | What it does today | What we do with it |
|---|---|---|
| `rig.py` | Builds a humanoid skeleton in code with **Unity Humanoid bone names** (Unity's avatar maps it automatically); lofted, rigid-skinned body parts; pose and keyframe helpers | one skeleton family for every person-shaped body, so Humanoid retargeting shares clips between all of them |
| `cast.py` | One function per character: proportions as parameters (height, arm, leg, torso, shoulder, hip), body parts, materials and move set | the "one wrong proportion" (ch06) is a parameter, so it is deliberate and repeatable |
| `moves.py` | Pose vocabulary and clip generators at **30 fps**: gait, breathe, hit, stagger, death and `<attack>` telegraph / active / recovery phases | base walks, idles, reactions and phase blocks, then polished by hand (§11.2 step 6) |
| `build.py` | Run with Blender's Python: exports `<Name>.fbx` (Unity) and `.glb`, optional Cycles preview renders, and `build_report.json` (height, triangles, clip lengths) | rebuilt on every change; the report feeds the §11.7 checks |
| Output today | Home 1 stand-ins (Theo, Sleeper, Reacher, Mite, Lodger, Bailiff) at about 1.3–2k triangles | greybox and timing; ship bodies are detailed in Blender to §2's budgets over the generated base |
| CC0 bases and clips | MakeHuman/MPFB **core assets** (CC0) for realistic human bodies; Quaternius Universal Animation Library (CC0) for fallback clips; Poly Haven and ambientCG surfaces | a dreamer may start from an MPFB body bound to the generator's skeleton; no credit needed, ledger row anyway |
| Meshy (optional) | Free plan: 100 credits a month, 10 downloads a month, Meshy 6 Lite only, no API, output public under **CC BY 4.0** (credit "Model created with Meshy") | look tests or a one-off prop only; credited in the game's credits and the ledger; never a dependency (ruling 9) |

### 11.2 Step by step

1. **Brief.** A concept sheet per character (front and side, A-pose, true scale, the one wrong proportion, the tell part marked amber), checked
   against ch06's rules. File `C_<Name>_brief.png`.
2. **Build the base in code.** Add or tune the character's function in `cast.py` and run `build.py`. People start from the shared skeleton
   (fingers for anyone seen close) and, where a realistic body is needed, an MPFB core-asset mesh (CC0) bound to it. Pick by flat-black silhouette at 8 m first.
3. **Rig.** People and person-shaped enemies keep the generator's Humanoid skeleton, so every clip is shared. Objects get Generic bones in Blender (§2).
4. **Animate (base).** `moves.py` generates base walks, idles, reactions and phase blocks at 30 fps; Quaternius CC0 clips retarget onto the same
   avatar where a generated clip isn't good enough. Exports go to `raw/`. Never edit `raw/`.
5. **Detail (Blender 4.x).** Sculpt and retopologise over the base to §2's budget; hands, eyes and hair cards; merge materials to one set; bake `_ORM`;
   paint the `_E` tell mask; add the `eyes_shut` shape key (Sleepers) and age keys (Theo); build LOD1/LOD2 with Decimate; add Generic bones for non-human parts; apply scale.
6. **Author.** Keyframe the gameplay clips on a 30 fps timeline with a `lock` marker; split attacks into `<attack>_telegraph`,
   `<attack>_active`, `<attack>_recovery` (the names the sibling's `MeshyAnimators.cs` importer already looks for); re-time base clips.
7. **Export FBX.** Scale 1.0, Apply Unit, +Y up, −Z forward, Apply Transform, Bake Animation, no leaf bones, only deform bones, NLA strips
   as takes (`Armature|<clip>`). `build.py` already exports this way.
8. **Import (Unity 6000.6, a `ModelImporter` preset applied by an `AssetPostprocessor`):** see §11.3.
9. **Wire.** Create the character's Override Controller from its family base; fill `AttackData` (timings from ch05, the `lock` frame, hit volumes);
   fill the `EventTrack`; build the prefab with LODGroup, colliders for the view only, and the rig constraints.
10. **QA and ledger.** Run §11.7, record the licence row (generator commit, or CC0 source URL, or Meshy free task id with its CC BY credit; date; author), commit.

### 11.3 Unity import settings

| Tab | Setting | Value |
|---|---|---|
| Model | Scale Factor / Convert Units | 1 / **on** (`build.py` exports at metre scale with `FBX_SCALE_ALL`; QA #1 checks height) |
| | Blend Shapes · Cameras · Lights | on · off · off |
| | Mesh Compression · Read/Write | Off for heroes, Medium for NPCs and swarms · off |
| | Normals · Tangents | Import · Calculate Mikktspace |
| Rig | Animation Type | **Humanoid** (people, Seepling, invisible wearers) · **Generic** (objects, viewmodel) |
| | Avatar | Create From This Model for each family's base body; **Copy From Other Avatar** for clip-only FBX files |
| | Optimize Game Objects | on, exposing `Head`, `RightHand`, `LeftHand`, sockets |
| | Skin Weights | Standard (4 bones) |
| Animation | Compression | Optimal; errors 0.5° / 0.5 % / 0.5 % (viewmodel: Keyframe Reduction 0.1°) |
| | Loop Time · Loop Pose | on for loops (idle, walk, run, sway, routine loops) |
| | Root Transform Rotation / Position Y / Position XZ | **Bake Into Pose** for all three (in place) |
| | Events | none on phase clips (§9.2) |
| Materials | Location | Use External Materials; `M_<Name>_Body` on the `SW_Character` Shader Graph (reads `_ORM` and `_E`) |
| Animator component | Apply Root Motion · Update Mode · Culling | **off** · Normal · Cull Update Transforms (enemies, NPCs), Always Animate (viewmodel, Sleeper) |
| SkinnedMeshRenderer | Update When Offscreen · Quality | off · Auto; Unity 6 GPU skinning on |

### 11.4 Special techniques

- **Invisible wearer.** Empty clothes (the Duty's uniform) are built *with* the generator's body inside so they share the Humanoid skeleton; Blender
  deletes the body mesh and keeps the whole skeleton. They keep a valid Humanoid avatar and share walks with everyone else.
- **Vertex animation textures (VAT)** for swarms (Bills, Get Well Soon pops): one mesh, instanced, the flap baked into a texture. Hundreds on
  screen for the cost of one draw call per type. No skinning cost.
- **Paper and cloth** (Unsent, Bills, Red Letter, the Tab, the Keeper's oilskin, Ruth's scarf): a vertex shader flutter (cosmetic, seeded by
  instance id) plus spring bones (`DampedTransform`). No Unity Cloth on enemies (cost and non-determinism; it would only be cosmetic anyway).
- **Hair strands** (The Deep End, Cold Hands' wrists if needed): GPU verlet strands; cosmetic.
- **Retargeting a library clip to a strange body** (very stretched limbs, such as a 2.6 m figure): don't. Make a custom set; Humanoid retargeting on stretched
  proportions slides feet and breaks hand contacts.
- **Fallback clip library:** Quaternius Universal Animation Library (CC0, ch06) retargets onto the same Humanoid avatars if a generated clip is
  missing or wrong. Never Mixamo files (ch06: licence).

### 11.5 Naming

| Thing | Pattern | Example |
|---|---|---|
| Folder | `Assets/Sleepwalker/Characters/<Name>/` | `Characters/Wardrobe/`, `Characters/Sleeper_Wren/` |
| Model | `<Name>.fbx`; extra clip files `<Name>@<clip>.fbx` | `Seepling@claw_telegraph.fbx` |
| Clips | `<verb>` or `<attack>_<phase>` | `idle`, `walk`, `strafe_l`, `slam_telegraph`, `slam_active`, `slam_recovery`, `stagger`, `hit_l`, `death` |
| Source originals | `raw/<Name>_gen_<commit>.fbx`, `raw/<Name>_<cc0 source>_<id>.glb`; optional Meshy free output `raw/<Name>_meshy_<task id>.glb` (CC BY) | kept read-only for the ledger |
| Controllers and data | `<Name>.overrideController`, `<Name>_AttackData.asset`, `<Name>_EventTrack.asset` | |
| Materials and textures | `M_<Name>_Body`; `T_<Name>_A / _N / _ORM / _E` | |

### 11.6 What exists today (sibling thread, checked on branch `claude/project-thread-404h4r`)

The Unity project already has six **code-made** stand-ins from the generator in `characters/src/` (Blender Python, free and original), which canon ruling 9 makes the production pipeline: Theo, Sleeper, Reacher, Mite, Lodger and Bailiff,
with an importer (`Editor/MeshyAnimators.cs`: the `MeshyImport` post-processor plus `MeshyAnimators`) that names takes `Armature|<clip>`, sets Humanoid for Theo, Sleeper and Bailiff and Generic for the rest,
and locks root XZ; and a `CharacterRig.cs` bridge that fires `Telegraph / Attack / Hit / Stagger / Die` triggers. This chapter keeps its clip
names and folder layout. Changes it asks for:

1. Replace trigger-driven attacks with `Phase` + `PhaseT` (scrubbed), so the pose follows the rules tick (§2 of Decisions).
2. Re-map the stand-ins to ch05's roster: Lodger → **Wardrobe**, Mite → **Unpaid Bill / Unsent**, Bailiff → **the Tab** (ch05 v1.1: the Tab took over the Bailiff Coat); the Reacher is not in ch05
   (keep it as a test dummy or retire it). Theo's stand-in wears a hospital gown; canon is striped flannel pyjamas (ch01, ch06).
3. Take attack timings from `AttackData` (this chapter's table), not from the stand-ins' clip lengths.

### 11.7 QA checklist (every character, before it enters a night)

| # | Check | Pass |
|---|---|---|
| 1 | Scale | height within 2 cm of §2 in Unity, feet on the floor at rest |
| 2 | Avatar | Humanoid avatar maps every required bone; the T-pose check is green; no muscle warnings |
| 3 | Silhouette | named from flat black at 8 m by 4 of 5 testers (ch05/06); the telegraph silhouette differs from idle by ≥ 15 % area |
| 4 | Timing | every attack's contact frame lands on the impact tick ±0; the lock hold is still (≤ 1 cm motion) for all 9 ticks; data lint matches ch05 |
| 5 | Hit volume | the visible striking part passes through the rules' hit volume during the active ticks (±1 tick) |
| 6 | Direction | the strike travels along the push direction (sweeps from the raised side) |
| 7 | Glow | tell ramps 20→100 % and turns white on contact, driven by `PhaseT`; no glow in idle |
| 8 | Loops | no pop at the loop point; walk stride matches `Speed` (no skating > 3 cm per step) |
| 9 | Events | no clip event outside `Audio.*` / `VFX.*`; no events on phase clips |
| 10 | LODs | three LODs (or two) switch at 30/10/3 % with the silhouette kept |
| 11 | Budget | triangles and bones within §2; skinned-mesh cost in the profiler under 0.05 ms per enemy on min spec |
| 12 | Comfort | §12 checks pass in a capture |
| 13 | Licence | ledger row present: source (generator commit, CC0 URL, or Meshy free task id with CC BY credit), date |

---

## 12. Motion-sickness and readability rules for animation

**Comfort (first person):**

1. **No clip moves the camera.** The camera has no bone in any rig. Kicks, shake, bob and FOV pulses come only from ch02's camera systems and
   obey their sliders and the reduced-motion preset.
2. **The viewmodel never rolls the view** and never fills more than 30 % of the frame (ch06). Swing smears last ≤ 2 frames.
3. **Viewmodel sway** is capped at ±2.5° and ±2 cm, scales with the head-bob slider, and is 0 in reduced motion. Hit flinches drop to 30 %.
4. **Peek** closes the eyes with a post effect, not with hands sweeping across the screen.
5. **Near-camera enemy motion:** an enemy within 1.5 m may not fill more than 40 % of the frame for more than 6 frames (grabs pull Theo,
   not the camera).
6. **No strobing:** tell glows ramp; flashes ≤ 3 a second and never full screen (ch06 photosensitivity).
7. **Dream sway and breathing architecture** belong to ch06/07 and are the first things the reduced-motion preset removes.

**Readability (every enemy, every night):**

1. **Idle is calm and dark.** Idles never raise the striking part and never glow. Enemies are "still until they move, then fast" (ch06).
2. **Anticipation is big and slow; the strike is small and fast.** ≥ 60 % of the anticipation beat is visible motion; the strike travels in
   1–3 animation frames.
3. **The lock hold is the cue.** Frozen pose, solid amber, solid ring arrow, for exactly 9 ticks. Nothing else in the game freezes like that.
4. **The punish window looks punishable.** Recovery shows the striking part low and the tell off, for the full recovery.
5. **Every telegraph has a sound** that starts on the wind-up tick (ch08 tiers), so an off-screen attack is never silent.
6. **Mimics are told apart by animation too:** the Other Sleeper breathes half a cycle out of phase; Mirror You moves one second late
   with glass footsteps.
7. **The Sleeper never looks alert.** Even when shoved, the head stays bowed until the Woken clip; only Woken opens the eyes.

---

## 13. Production estimate

Days are one generalist's working days (generator + Blender + Unity), before ch10's +15 % contingency. No paid generation (canon ruling 9): bodies are
code-built on the shared skeleton, from MPFB CC0 bases where a realistic body is needed. The days per item are kept from v1.1: the generator's
shared skeleton and parametric bodies replace Meshy's generate-and-clean step at about the same cost. **Re-measure at P011a**; if a dreamer takes more
than 5 days, cut in the order below.

| Item | Count | Days each | Days |
|---|---|---|---|
| Theo's hands: rig, common set (§3.2), powers, ageing | 1 | 14 | 14 |
| Weapons: model hookup + light/heavy/block/parry set | 7 | 1.5 | 10.5 |
| Rest Beat hand gestures (one per home) | 8 | 0.5 | 4 |
| Theo full body (×2 ages) + third-person set | 1 | 6 | 6 |
| Theo_Ward (Bed 4 body) | 1 | 1.5 | 1.5 |
| Sleeper shared clip set (§5.2) | 1 | 10 | 10 |
| Dreamers (day + night outfit, eyes shut, LODs, pose layer, signature routine) | 8 | 3.5 | 28 |
| Keeper, Precious, Jo, Dr Mistry | 4 | 2 | 8 |
| Household kit (6 bodies) + routine library (~30 clips) + smart objects | 1 | 25 | 25 |
| Pets (dog, cat) | 2 | 1.5 | 3 |
| Enemies, Humanoid (Seepling, the Heroine, the Duty, Flashbulbs and Witnesses on one kit body; the Other Sleeper re-uses Neville) | 4 | 3.5 | 14 |
| Enemies, Generic objects (Red Letter, the Tab, Wardrobe, Board Rubbers, the Register, Wipers, Cold Hands, the Last Orders bell, the Deer, Crossings-Out's nib) | 10 | 4 | 40 |
| Enemies, procedural/shader groups (swarm VAT: Unsent, Bills, Drowned Lanterns · Tooth Rain · Highbeams and Headlamps · floor shaders: Black Ice, Rising Damp, Silt, the Tide · Redactions · Flatline · Get Well Soon · the Great Wet) | 8 | 2 | 16 |
| Mirror You (Theo set re-use + glass) | 1 | 1.5 | 1.5 |
| Bosses | 8 | 8 | 64 |
| Pipeline: importer preset, linting, `AttackData`/`EventTrack` tools, Timeline preview | 1 | 8 | 8 |
| **Total** | | | **≈ 254 days** |

**Fit with ch10:** P011a (character pipeline proof: one generator humanoid, one Generic object, Theo's hands with the stick) ≈ 12 days; the vertical slice
(G2: Wren, the Unsent, Crossings-Out, the Wardrobe, the Bottomless Wardrobe, the hands with the stick) ≈ 55 days; P079a (batch for
Homes 2–8) and P126a (final pass) carry the rest. If time runs short, cut in this order: per-dreamer signature routines → boss Rest Beat clips
to simpler holds → third-person Mirror You swing families from four to two → pet clips.

**Cash:** none for characters. The generator is our own code; MPFB core assets and Quaternius clips are CC0; Meshy's free plan is optional
(CC BY credit) and costs nothing.

---

## 14. Sources (checked 9 Dec 2026)

- *Meshy links below are kept for the optional free plan only (canon ruling 9).*
- Character generator: `/mnt/project-files/sleepwalker/characters/src/` (`rig.py`, `cast.py`, `moves.py`, `build.py`); MPFB core assets (CC0) and the Quaternius Universal Animation Library (CC0), see ch06 §13.
- Meshy rigging API (bipeds and quadrupeds, limits, skeleton templates, `height_meters`, walk/run included): https://docs.meshy.ai/en/api/rigging
- Meshy animation API (library categories, fps options, per-action clips): https://docs.meshy.ai/en/api/animation
- Meshy text-to-3D API (models, `pose_mode`, topology, polycount, PBR, deprecations): https://docs.meshy.ai/en/api/text-to-3d
- Meshy remesh API (100–300,000 faces, quad/triangle, formats): https://docs.meshy.ai/en/api/remesh
- Meshy pricing and credits (image-to-3D 20–25, remesh/rig/animate 0, free plan 100 credits): https://docs.meshy.ai/pricing
- Meshy licence (paid: you own; free: CC BY 4.0): https://help.meshy.ai/en/articles/9992001-can-i-use-my-generated-assets-for-commercial-projects
- Meshy free plan limits (10 downloads, Meshy 6 Lite only, no API): https://intercom.help/meshy/en/articles/15696428-what-is-included-on-the-free-plan
- Unity 6 manual, root motion and avatars: https://docs.unity3d.com/6/Documentation/Manual/RootMotion.html · https://docs.unity3d.com/Manual/AvatarCreationandSetup.html

---

## 15. Where chapters disagree, and what this chapter follows

| Topic | Chapters | This chapter follows | Why |
|---|---|---|---|
| When the push direction locks | ch05 v1.0: at wind-up start · ch02: `FORECAST_LOCK` 0.15 s before impact (ch05 v1.1 agrees) | **ch02** (thrown: at release); canon ruling 12 | ch02 owns the forecast and its tests; the 9-tick lock hold is built on it |
| Stagger after a parry | ch05: 1.2 s · ch02: 0.6 s light / 1.0 s heavy | **ch02** | ch05 says ch02 owns parry values |
| Parrying grabs | ch05 v1.0: "parry the sleeve" (Bailiff Coat) · ch02: grabs can't be parried | **ch02** | settled by canon ruling 12; ch05 v1.1 agrees |
| Tell colour | ch05 v1.1: magenta marks what hurts · ch06: tell amber #FFA23A; magenta is the colour-blind hazard swap | **amber** (canon ruling 12); ch05 now says amber | ch06 owns the palette |
| Theo's ageing schedule | ch01: H4–5 age 10, H6–7 age 11 · ch06 (v1.1): H4–6 age 10, H7 age 11 | **ch01** (ch02, ch03 and ch06 now match it, ch13 log) | canon: ch01 owns story |
| Home numbers in ch05 | ch05 v1.0 order · canon v1.1 order | **ch05 v1.1 roster** in §2.2 | canon ruling 1; ch05 v1.1 is in canon order |

> **Challenge to canon (for the integrator).** Canon says characters are imported with a "Humanoid rig, Animator". That holds for people.
> Most enemies are furniture and objects (ch06 rule: "start from a real object"), which no humanoid skeleton fits and
> Unity can't map to a Humanoid avatar. Evidence: Unity's Humanoid avatar needs a biped bone set (§14). Proposal: amend canon to "Humanoid for people and person-shaped
> enemies; Generic or procedural for objects", which is what §2 does.

---

## Decisions made

1. Rules lead, animation follows: root motion off, positions from the rules, phase poses scrubbed by `PhaseT`; no clip event touches game state.
2. Five-beat attack template with an elastic anticipation and a **fixed 9-tick lock hold** that shows the 0.15 s push lock as a frozen pose.
3. Three rig types: Humanoid (the generator's code-built skeleton, shared clips), Generic (Blender bones for objects), none (shader, VAT, procedural).
4. Theo's hands: a custom 46-bone Generic viewmodel rig on a 70° overlay camera; all clips authored at age 9 and played at every age via blend shapes and bone scale.
5. Seven weapons with tick-exact light swings summing to ch02's cooldowns; casts show their effect by tick 3 and never delay the rules.
6. One model per dreamer for day and night; one shared Sleeper clip set; steps are 18 ticks, compressed to 9 when queued; the view never trails by more than one cell.
7. Animator families (Enemy, Boss, Sleeper, Viewmodel, NPC) with Override Controllers per character; Telegraph → Strike never blends.
8. Pipeline: concept sheet → code-built base in the Blender generator (`characters/src/`, shared Humanoid skeleton, MPFB CC0 body where needed) → base clips from `moves.py` → Blender detail and author → FBX → Unity preset → wire → QA and ledger.
9. No paid generation (canon ruling 9). Meshy's free plan only for optional look tests, with CC BY credit. Quaternius CC0 as the clip fallback; never Mixamo.
10. Comfort: no camera in any rig, viewmodel sway capped and on the bob slider, peek via post, no strobing.
11. Cost: about 254 working days and no cash for the full cast (re-measured at P011a); about 55 days for the Home 1 vertical slice.

## Open questions

1. ~~**Can grabs be parried?**~~ **Resolved (canon ruling 12):** no. ch05 v1.1's grabbers (the Tab, Cold Hands, the Other Sleeper) are answered by dash and position.
2. ~~**Home placement of ch05's set 5.**~~ **Resolved by ch05 v1.1:** the Phone became the Register (H3), the Dinner Guest became Headlamps (H4), the Other Sleeper moved to H7, the Counting Game is cut. §2.2 follows it.
3. ~~**Vertical-slice roster.**~~ **Resolved:** ch05 v1.1 and ch10's G2 agree on Home 1 (Wren, the Unsent, Crossings-Out, the Wardrobe, the Bottomless Wardrobe); the Unsent use the Bill rig.
4. ~~**Enemy eye colour.**~~ **Resolved (canon ruling 12):** eyes and accents are dim amber at rest and ramp to full amber with the tell; magenta is only the colour-blind hazard swap.
5. ~~**Meshy plan and budget.**~~ **Resolved (canon ruling 9):** no paid Meshy. The wider asset budget (paid packs, capsule art) is still the user's open decision (ch13).
6. **Does the stand-in "Reacher" stay?** It is not in ch05. Recommendation: keep it as a test dummy for the animation lint, not as a game enemy.
7. **Mirror You's swing families:** four families are proposed; playtest whether players notice a mismatched family for their weapon (cut to two if not).

*Image sources (re-renderable): three.js scenes `/home/user/render/scenes/11_lineup.html`, `11_pose_strip.html`, `11_fp_arms.html`,
`11_sleeper_states.html` with `11_lib.js` (posable primitive characters, builds on ch05's `05_lib.js`); diagrams `/home/user/render/work11/chart_telegraph.py`,
`diag_animator.py`, `diag_pipeline.py` (PIL), timing data `/home/user/render/work11/timing.py`.
Image pass 2: `11_cast_lineup_p2.html`, `11_sleeper_states_p2.html` (sculpted figures from `up_lib.js`), `chart_telegraph12.py` with `timing_v11.py`, `diag_pipeline12.py`. Copies in `src/upgrades/pass2/`.*
