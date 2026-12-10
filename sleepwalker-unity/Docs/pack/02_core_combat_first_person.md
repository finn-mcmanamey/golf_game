# 02 · Core combat in first person

**Chapter owner:** combat. **Status:** v1.4 (bodyguard rule), 10 Dec 2026; v1.1, 9 Dec 2026. **Binding canon:** `00_CANON.md` v1.4 (rulings 1–18; consistency pass in chapter 13).
**Reads with:** 01 story · 03 Waking Hour and house systems · 04 campaign and levels · 05 bestiary · 06 art · 07 rendering · 08 audio · 09 tech · 10 production · 11 animation.

This chapter owns the fight: the verbs, the bodyguard rule in 3D (who goes for her, how Theo stops them, how a shove moves her), how the shove reads while you look at a monster, the Sleeper's behaviour,
hazards, the **Stir** wake meter, lucidity, failure, camera feel, controls, accessibility, the tuning numbers and the rules model engineers build.
Every number lives in **§12 Tuning table** and is referred to by `NAME` elsewhere. Chapter 03 owns the day layer and the real-house
graph; where the two meet (Stir, lucidity Residue, prep effects on pushes) both chapters quote the same names and values.

## Changes in v1.4: bodyguard rule (2026-12-10)

The user replaced "every hit you take shoves the sleeper" with the **bodyguard rule** after playtesting two Unity builds (canon ruling 18): nightmares go for the Sleeper,
a nightmare that reaches her shoves her, hits on Theo only cost Nerve, and Theo's job is to stand in their way, intercept and hit them first.

| # | What changed | Where |
|---|---|---|
| 1 | **Who moves her:** only a shove that lands on her (an attacker within `SHOVE_REACH`, or a ranged line or landing that reaches her). Hits on Theo cost Nerve and never move her | §1, §6.0, §6.1, §14.3 |
| 2 | **Targeting and the pursuit cap:** Seeker / Fixated / Hunter tags (ch05 assigns them); at most `PURSUERS` go for her, the rest loiter; one shove wind-up on her at a time (`SHOVE_TOKENS`) | §6.0, §6.4, §11.1, §12 |
| 3 | **Intercepts:** body-block (Theo is solid; a shove through him lands on him), hit-stagger, knockback (`KNOCK_*`), parry; dodging lets a shove through. **Swallowed:** an enemy knocked onto a hazard's ghost stain dies (+`LUC_HAZARD_KILL`) | §3, §6.0, §14.3 |
| 4 | **Shove direction is measured from the attacker to her**, not to Theo; the 8-way snap, axis bias and 0.15 s lock are unchanged and now apply to her shove | §6.1, §6.2, §14.4 |
| 5 | **Readability:** the Lull ring's arrow is the next shove on her; rim ticks show each pursuer's bearing; pursuers draw **want-lines** to her. Player rule: "Keep them off her" | Decisions 2–3, §2, §10 |
| 6 | Weapons re-expressed (tray guards a wider line, rope yanks a pursuer off her), Anchor shortens the next shove on her, the leash is cut (enemies already go for her) | §4, §5, §7.2 |
| 7 | Rewritten for the rule: tuning table (13 new names, derived consequences), rules model and state machines, tests, first five minutes, Break it, failure lessons, HUD read set | §9, §10, §12, §14, §15, §16 |
| 8 | Mockups and the one-night figure predate v1.4; their captions say so. Kept: registration, hazards, prep, drift, Stir, lucidity, camera, difficulty, accessibility, controls | §2.1, §7.5 |

## Changes in v1.1

| # | What changed | Why (canon v1.1 ruling or request) |
|---|---|---|
| 1 | **Homes recast** to chapter 01's dreamers (Wren, Mo, Edith, Gordon, Marta, Frank, Neville, Ruth/Ward 3). Per-home table (§11.1), weapons (§4), first five minutes (§15) and examples rewritten | Ruling 1 |
| 2 | **Registration:** 0.8 m steps, dream ×2, **R = the room's quarter turn** (plus Home 6's mirror night), not "identity only". Snap is still 8-way with axis bias | Ruling 2; ch03's per-room quarter turns |
| 3 | **The Sleeper is drawn at dream scale (×2 = `REG_SCALE`), about 3–3.4 m long**, not ch03's suggested ~4 m (that figure came from the old ×2.5) | ch03 open question 2 |
| 4 | **Stir is one meter of 3 pips** for both layers: clustered hits fill the current pip (points, decay); household noise adds whole pips; third pip wakes. All Stir point values re-tuned so a pip is reachable under ch05's push budget | Ruling 4 |
| 5 | **Lucidity in points: 100 = 1 pip.** Kills pay by ch05 role (5 / 10 / 15 / 20), parry 50, perfect dodge 25. Residue (ch03) reads the same points | ch05 open question 1, ch03 `RESIDUE_RATE` |
| 6 | **Night shape:** 3–5 dream hours of ~3 min; nights per home 3,3,4,4,4,4,4,3. Paper playtest redone | Ruling 3 |
| 7 | **Prep effects now in the push rules:** radio parry bonus (+40 ms), wind +1, pillows −1, rattles on doors and guards, Sanctuary lucidity, ladder-gap drop (Home 1 bunk) | ch03 conversion rules |
| 8 | **Two Sleepers:** chapter 01 gives no home two sleepers (Home 7's Neville lives alone), so v1 ships with one Sleeper everywhere; the two-Sleeper rules stay specified but dormant | Ruling 1 (Home 7) and ch05 open question 3 |
| 9 | **Injury limit and failure merged with ch03**: Try again / Let morning come (04) feed ch03's Rest table; 3 injuries in a home gives ch03's retry choice | Consistency |
| 10 | **Engine wording is Unity 6 (C#).** The rules pseudocode stays engine-neutral; §14.0 says how it sits in Unity. Godot references removed | Engine ruling |
| 11 | New image: **one night, both worlds** (§7.5). HUD mockups now show Stir as pips; the push-resolution figure uses the new Stir values | Request |

## Decisions first (summary)

**The bodyguard rule (v1.4, canon ruling 18) comes first.** Nightmares go for the Sleeper. One that reaches her (`SHOVE_REACH`, one dream step) winds up a **shove**; if it lands, she moves.
Hits on Theo cost Nerve and never move her. Theo stops shoves by **body-blocking** the line, **hitting first** (staggers a wind-up and turns a Seeker on him for `AGGRO_TIME`),
**knockback** (into a hazard's stain, the house swallows it) and **parrying**. At most `PURSUERS` go for her at once; the rest loiter (§6.0).

1. **The dream is registered to the real house at ×2.** Every dream fight happens on top of the real floor plan, enlarged ×2 (`REG_SCALE`),
   so one Sleeper step (0.8 m real) is 1.6 m of dream floor. Rooms may be turned in quarter turns (ch03 §14), so a shove's direction in the dream
   *is* a direction in the house after one exact integer rotation.
2. **Readability is a combination of five layers plus want-lines** (chosen from eight options, §2): the **Lull ring** around the crosshair (primary, at the
   focus: the next shove on her, and a rim tick per pursuer), **ghost-lite** (hazards, rugs, beds and the Sleeper drawn into the dream floor), the **Tether** (bearing and tension), **Peek**
   (eyes shut, slow time, full real house, for planning), and **body sounds** (redundant, captioned). Each pursuer draws an ink **want-line** to her. Cut: wrist compass. Assist only: eyelid picture-in-picture.
3. **One rule players learn: "keep them off her."** Red notches on the ring mark directions that would put the body in a hazard; the arrow is the next shove on her.
   Second line: **"an arrow in the red is the one to stop"**: get into that attacker's line, or hit it before the lock.
4. **Shove direction depends on the attack class** (strike, sweep, slam, thrown, grab, fall, drag), is measured **from the attacker to her**, snapped to **8 directions** with a bias toward
   the house's axes, and **locks 0.15 s before impact**. The forecast the player sees after the lock is exactly what happens if it lands (a tested invariant).
5. **Verbs:** move, sprint, dash, swing (light/heavy), block, parry, peek, four lucidity powers. **No jump, no stamina, no combos.**
6. **Weapons are found, never upgraded.** Seven dream weapons (one starter, one per home 2–7), carry two. Each changes a push rule or a verb, not a number.
7. **Stir is the single wake meter (3 pips).** Shoves on her that bunch up fill the current pip (hits on Theo add nothing); noise from the house (ch03) adds whole pips; the third pip wakes the dreamer.
   It punishes clusters and noisy plans, not long nights.
8. **Lucidity is counted in points, 100 to a pip, 3 pips held at most.** Parries pay most (50), kills pay by enemy role (5–20), intercepts 10, a swallowed enemy +10.
9. **Failure is 04's model**: Try again from the current dream hour, or Let morning come (ch03's Rest table applies). Combat adds a 4-second overhead **"how it happened" replay**.
10. **Camera defaults are gentle:** 90° horizontal FOV, half head-bob, no camera roll, all motion on sliders, a one-switch reduced-motion preset.
11. **Difficulty is chosen and changeable any time**; scaling across the campaign comes from pursuers, attack tokens, telegraph speed, drift period and one new shove twist per home (04's novelty curve, canon's mechanic per home).

---

## 1. The problem: a top-down rule in a first-person game

The greybox's first rule ("each hit on you shoves the sleeping body one step around the real house") was retired on 2026-12-10 (canon ruling 18):
in two Unity builds, steering her by where you got hit read as a puzzle against your own body, not as protecting someone. The **bodyguard rule**
replaces it: the nightmares want her, and Theo is in the way. The readability problem stays, and gains a second half. In first person the player looks
at one monster. The body may be behind them; the stairs may be in another room; another nightmare may be closing on her from out of view. The player must read
**who is going for her** and **where a shove would send her** without turning away from the fight. If either can't be read, the shove is random knockback, which canon forbids.

Requirements the solution must meet:

| # | Requirement | Test |
|---|---|---|
| R1 | Read the **next shove on her and its outcome** without looking away from the fight | Eye-tracking or self-report: ≥ 80% of playtesters name the outcome of a forecast within 1 s, crosshair on an enemy |
| R2 | **Exact** when it matters: which step, which hazard | Forecast honesty test (§13.3) passes 100% |
| R3 | Fits **creepy horror**: diegetic where possible, little HUD | Minimal-HUD mode is still playable (R1 ≥ 60%) |
| R4 | Never **colour alone**, never sound alone | Greyscale and muted runs |
| R5 | Doesn't drown the fight in lines | Greyscale + blur screenshot: enemy, body, hazards and ring read apart |
| R6 | Tell **who is going for her** from who is waiting or after Theo | ≥ 4 of 5 testers point at the pursuer within 1 s, also in greyscale (§13.10) |

## 2. Push readability: eight options compared

![Eight ways to read the push, all showing the same moment: a slam about to shove the Sleeper three steps toward the real stairs](img/02_readability_options.jpg)

| Option | How it works | Eyes on enemy | Precision | Horror fit | Low clutter | Access | Verdict |
|---|---|---|---|---|---|---|---|
| **A. Tether** | Glowing thread from Theo's hand to the Sleeper | 3 | 2 | 5 | 4 | 3 | **Keep** as bearing and tension cue: tells *where* the body is and tightens as a pursuer closes on her, not *where she will go* |
| **B. Ghost house overlay** | The whole real house drawn faintly into the dream | 3 | 4 | 4 | 2 | 3 | **Keep lite**: only hazards, rugs, beds, the body and the forecast path; walls only during Peek |
| **C. Peek** | Hold to shut your eyes: dream slows to 40%, real house shows | 1 | 5 | 5 | 5 | 4 | **Keep** for planning and aiming Steer; never the main read (you go blind) |
| **D. Wrist dream compass** | A watch on the left wrist shows the plan | 1 | 4 | 4 | 4 | 3 | **Cut**: eyes leave the enemy at exactly the moment that matters |
| **E. Body sounds** | Creaks, murmurs, hazard hiss placed where the body is | 5 | 2 | 5 | 5 | 1 | **Keep** as a redundant channel, always captioned |
| **F. Eyelid picture-in-picture** | Corner slit with an overhead view of the real room | 2 | 4 | 2 | 2 | 4 | **Assist option** ("Sleeper window") for players who want a map |
| **G. Lull ring** | A ring around the crosshair: arrow = next shove on her, rim ticks = who is going for her, notches = hazard sides | 5 | 4 | 2 | 4 | 5 | **Keep** as the primary read (HUD near the focus) |
| **H. Chosen: G + B-lite + A + C + E** | Each layer covers another's blind spot | 5 | 5 | 4 | 3 | 5 | **Ship** |

Scores are 1–5 judgement calls, to be checked in the readability playtest (§13.4). Why the combination works:

- **The ring answers R1 at the focus.** Research on HUD placement is consistent: information read during action belongs next to the crosshair. Only the ring scores 5 on eyes-on-enemy and precision together.
- **Ghost-lite puts the stakes in the world.** The pale giant Sleeper and the red stairwell stain are landmarks; the forecast chevrons on the floor show the exact path for players who glance.
- **The Tether answers "where is the body?"** when it is behind you, at the edge of vision, with no HUD.
- **Peek gives perfect information at a price** (blind, slowed, budgeted), so planning is a decision, not a free pause.
- **Sound confirms and frightens**; captions keep it accessible ("[paper snapping · toward Wren · left]").
- **Want-lines answer R6 (v1.4).** Each pursuer draws an ink line along the dream floor to her: dashed while it closes, solid amber from its wind-up, white at the lock. Loiterers and hunters draw none, so "who is going for her" is a shape on the floor, not a colour.
- The ring is the least horror-like layer, so it is the one the **Minimal HUD** option can dim to an arrow-only version (§10).

### 2.1 The chosen read, mid-fight

The three mockups below are **Home 1, *The Unsent*, climax night**: Wren has climbed down from the top bunk in her sleep and lies by the
bed, and her Wardrobe (canon: Home 1's climax) winds up a slam.

![First-person mockup: the Wardrobe winds up a slam; the ring's red arrow and the floor chevrons show the Sleeper going three steps toward the real stairs, falling in at step two (old push rule; image predates v1.4)](img/02_fp_hud_heavy_telegraph.jpg)

What the player sees above, in reading order: the **ring** (arrow down = the body goes behind you; red notch = the stairs are that way;
"3 STEPS · STAIRS AT 2"), the **slam ring** on the floor (reach) and the amber arc on the ring (time left), the **Ghost Sleeper** to the
left with the **forecast chevrons** running into the **red stairwell stain**, the **Tether** from the left hand turning red, and a caption
for the body's sounds. Bottom left, **Stir** shows one full pip and the current pip filling. Mockups are at 1600×900; all HUD text scales to ≥ 18 px at 1080p.

![The same fight after circling: the stairs are now ahead (red notch at the top), so the slam will push the body back onto its bed; the parry window is open (white arc) (old push rule; image predates v1.4)](img/02_fp_hud_steered_parry.jpg)

Under the bodyguard rule (v1.4) the same moment reads differently: the Wardrobe is the pursuer, its slam ring already covers her, and the arrow is where
*she* goes if it lands. The decision: **interrupt** it (a heavy swing or the tyre iron staggers the wind-up), **parry** from inside the ring in the white window
(the slam lands on no one, +50 lucidity = ½ pip), **knock it back** before it reaches her, or, if none is in time, make the landing safe (**Anchor**, or the rug
laid by day). Blocking or dodging saves only Theo. The two mockups above were drawn for the retired rule (the arrow followed Theo's position); the HUD layout is unchanged.

![Peek: eyes shut, the dream drains and slows to 40%, the real house shows through as lines, and lucidity Steer can be aimed](img/02_fp_peek_eyes_shut.jpg)

### 2.2 Registration: why direction carries across

![The dream floats above the real house at ×2 scale. The ghost Sleeper lies exactly over the real body; the Tether runs from Theo's hand to it](img/02_registration_concept.jpg)

- Each dream room has a real room (04 §4.2, ch03 §14). The rules map dream position to house position with the room's transform:
  `p_house = Rot(−θ_room) · (p_dream − anchor_room) / REG_SCALE + pivot_room`, and directions with `d_house = R(d_dream)` where
  **R = rotate by −θ_room (a quarter turn), then mirror x if the night is a mirror night**.
- θ is 0° by default (04's compass rule: "keep the real room's compass"). Quarter turns are allowed per room, but every room the Sleeper can
  reach on one storey shares one θ (ch03 validator I8), so her ghost path never turns at a doorway. Mirror nights: Home 6, night 3 (Frank's *Mirror You*).
- A quarter turn maps the 8 snap sectors exactly onto each other, so snapping before or after R gives the same step. Rules code keeps θ and the mirror flag as data.
- The dream may stretch rooms vertically, loop or flood them (04), but **the floor footprint of any fight space keeps its registration**.
  A level whose fight floor is not registered fails the build check (§13.1).
- ×2 is the child's-eye scale: real furniture becomes huge, which suits horror and gives first-person melee room (04's 4.8 m fight rooms become 9.6 m).

**How big the Sleeper is drawn (answer to ch03's open question).** The Ghost Sleeper is drawn at **exactly `REG_SCALE` × the dreamer's real size**,
so the drawn body covers the same steps the rules think it covers. That is about **3.0 m long for Wren (12), 3.2–3.4 m for the adult dreamers**,
lying down. Not ~4 m: that came from the old ×2.5 scale, and a body drawn larger than its steps would make the forecast chevrons look wrong by half a step.
It still reads as "an adult seen by a frightened child", which is what chapter 01's first line asks for ("Why is she big?").

---

## 3. Verbs

| Verb | Input (KBM / pad) | What it does | Expressive range |
|---|---|---|---|
| Move | WASD / LS | `MOVE_SPEED`, full speed in `ACCEL_TIME`; response on the next tick. Theo's body is solid to nightmares (**body-block**, §6.0) | get between a pursuer and her; stand in the want-line that points into the red |
| Sprint | Shift / L3 (toggle default) | `SPRINT_SPEED`; no block, no heavy; a swing from a sprint is a lunge (+0.5 m reach) | reposition between waves |
| Dash | Space / A | `DASH_DIST` in `DASH_TIME`, `DASH_IFRAMES` from frame 1, `DASH_COOLDOWN` | close the gap to a pursuer; a dash through an active hit on Theo is a **perfect dodge** (+`LUC_DODGE`). I-frames protect only Theo: dashing out of a shove's line lets it through to her |
| Swing | LMB / RT | light swing with weapon stats; hold `HEAVY_CHARGE` for a heavy. Every hit knocks the enemy back (`KNOCK_LIGHT` / `KNOCK_HEAVY`), cancels a light wind-up (heavies need a heavy) and turns a Seeker on Theo for `AGGRO_TIME` | hit first: pull a pursuer off her, knock it onto a hazard stain |
| Block | RMB / LT (hold) | `BLOCK_DMG_MULT` Nerve damage, move at `BLOCK_MOVE_MULT`; held in a shove's line it **stops the shove** (an intercept, +`LUC_INTERCEPT`) | safe for her, costs Theo half the Nerve |
| Parry | press block within `PARRY_WINDOW` before impact (+`PARRY_LATE` grace; +`RADIO_PARRY_BONUS` in a room with the radio on) | any attack that would land on Theo (aimed at him, or a shove he stepped into; a slam with Theo inside its ring): no damage, **no shove**, attacker stunned, +`LUC_PARRY` | the skill ceiling |
| Peek | hold R / LB | eyes close in `PEEK_CLOSE`, dream runs at `PEEK_SPEED`, real house shows; no swing, block or dash | plan, aim Steer, read drift |
| Lucidity power | Q / RB; select 1–4 / D-pad | spend pips (§5) | steer, anchor, hush, call |
| Interact | E / B | doors, objects, story interactions (01's held inputs) | |

**No jump** (the rules simulate the fight on a walk grid; dash replaces jump). **No stamina** (horror pressure comes from the body, not a bar). **No combos** (one button, one verb).
**No guard button** (v1.4): guarding is where Theo stands. Body-block is movement, not an input, so the bodyguard rule adds no verb.

**Hit reactions on Theo** (they cost Nerve only; they never move her): light hits cause no stagger. Heavy hits cause `STAGGER_HEAVY` (no swing; dash allowed after `STAGGER_DASH_OK`).
While peeking, Theo cannot block: hits land at full damage. Hitstop by class (`HITSTOP_*`) freezes the rules for both sides; inputs buffer through it.

**Swing assist** (both inputs, on by default): a swing turns up to `SWING_MAGNET` toward the nearest enemy inside the arc. First-person melee depth is hard to judge; this keeps the skill in timing and positioning.

## 4. Dream weapons: found, never upgraded

Decision: **no upgrades and no tiers.** The push rule is the depth; a stronger stick would only shorten fights. Each home's dreamer leaves
one improvised weapon from their house and fear (story hooks in 01, look in 06; names below are proposals 01 and 06 may change, the rules stay).
Theo carries **two**, swaps with wheel/X or D-pad up (`SWAP_TIME`). Each weapon changes a rule or a verb. Enemy health is counted in hits (05 sets each enemy's).
Weapons are separate from chapter 01's **keepsakes** (story objects that carry ch03's day effects).

| Weapon | Found | Reach / arc | Light cooldown | Heavy | Rule it changes | Question it asks |
|---|---|---|---|---|---|---|
| **Hockey stick** (Theo's own, from Lantern Night) | start | 2.3 m / 100° | 0.38 s | 3 hits, staggers mediums | baseline | can you read and parry? |
| **Drinks tray** (The Heron) | Home 2, Mo | 1.8 m / 90° | 0.30 s | edge bash, 2 hits | **A tray block guards a wider line**: a shove passing within `TRAY_GUARD_WIDTH` of Theo is caught, but takes `TRAY_BLOCK_MULT` Nerve damage | will you trade your nerve for her safety? |
| **Reading lamp on its flex** (Edith's chair) | Home 3, Edith | 3.2 m flail / 120° | 0.60 s | spin, 2 hits all round | its light reveals **shade** enemies (05) and slows wind-ups inside it by 15% | do you light the room or hit hard? |
| **Tyre iron** (Dace Motors) | Home 4, Gordon | 2.0 m / 60° | 0.55 s | 4 hits | a heavy **knocks an enemy back 3 m and cancels its wind-up** | do you interrupt, or let it come and parry? |
| **Mooring rope** (Wharf House quay) | Home 5, Marta | 4.0 m whip / 30° | 0.50 s | 1 hit + pull | a heavy **yanks the enemy to Theo**, breaking its reach on her and cancelling its wind-up (even a heavy's) | can you pull them off her? |
| **Police whistle** (Frank's) | Home 6, Frank | 12 m cone blast, 1.2 s cooldown | 1.2 s | 1 hit + stun `WHISTLE_STUN` | ranged: interrupts wind-ups on her from across the room | can you stop a shove you can't reach? |
| **Engineer's steel rule** (Neville's) | Home 7, Neville | 1.6 m / 80° | 0.35 s | 2 hits | **parry window `RULE_PARRY_WINDOW`**, but blocks take full damage | are you good enough to parry everything? |

Strategy triangle: **reach and interrupt** (tyre iron, whistle) beats slams but loses to swarms of lunges; **parry play** (steel rule, stick) beats
lunges and sweeps but loses to grabs and falls, which cannot be parried; **guard play** (tray, rope: stand at her side and catch or yank) beats pursuers and grabbers in hazard-heavy rooms
but costs Nerve and kill speed, so lucidity comes slower. Target: no weapon pair above 40% pick rate in the last two homes.

## 5. Lucidity powers

Lucidity is counted in **points**; **100 points = 1 pip** (`LUC_PIP`), and Theo holds at most `LUC_MAX` = 300 (3 pips). It is earned by parries
(`LUC_PARRY` 50), perfect dodges (`LUC_DODGE` 25), kills by enemy role (`LUC_KILL_*`: swarm 5, sniper 10, area denial 10, controller 15, bruiser 20,
mimic 20, boss phase 50, values from ch05 §2) and standing in a **Sanctuary** (ch03 prep row 13: `SANCTUARY_LUC`). It carries across dream hours within a
night. At dawn, every **full pip still held** becomes **+1 Weight tomorrow** (ch03 Residue, cap +2), then lucidity resets to 0. One shared cooldown, `LUC_COOLDOWN`.

| Power | Unlock | Cost | Effect | Decision |
|---|---|---|---|---|
| **Steer** ("Tether pull", 04) | Home 1 | 1 pip | The body takes 1 step. Default: next step on the path back to bed. In Peek: aim any of 8 directions. Steering into a hazard or across a drop edge is refused | spend now, or bank for the slam (or for tomorrow's Weight)? |
| **Anchor** | Home 2 | 1 pip | For `ANCHOR_TIME`: drift paused, and the **next** shove on her is shortened by `ANCHOR_REDUCE` steps | protect before a heavy you can't reach, or fix after? |
| **Hush** (bends the dream) | Home 4 | 2 pips | Every enemy within `HUSH_RADIUS` that is winding up freezes for `HUSH_TIME`; the dream's sound drops out | save two pips for a cluster |
| **Call** | Home 6 | 2 pips | The body walks up to `CALL_STEPS` steps toward the step under Theo (never into a hazard) | bring her to the doorway you can hold |

Why these and not more: each answers a different failure (one shove that got through, a coming heavy, a cluster at her bedside, a body far from a defensible spot). Higher tiers of the
same power are cut: progression is new options, never bigger numbers. Story uses of lucidity (01: Frank's locked drawer needs "the lucidity he has saved")
spend pips through the same counter.

---

## 6. The shove in 3D (the bodyguard rule)

### 6.0 Who goes for her, and how Theo stops them (v1.4)

| Rule | Detail |
|---|---|
| **Targets** | Every enemy carries one tag from ch05: **Seeker** (goes for her; a hit from Theo turns it on him for `AGGRO_TIME`, then it goes back for her), **Fixated** (goes for her; hits don't turn it: it must be body-blocked, knocked back or killed), **Hunter** (goes for Theo; never shoves her). Area attacks (strokes, wipers, traces, falling teeth) threaten her by position: one that crosses her step shoves her |
| **Reaching her** | A pursuer within `SHOVE_REACH` of her body (one 1.6 m dream step from the nearest point of her ×2 ghost) starts its shove wind-up with its attack class. A ranged Seeker starts when its line to her is clear for its aim time |
| **Pursuit cap** | At most `PURSUERS` enemies (per home, §11.1) hold a pursue token. The rest **loiter** at `LOITER_DIST` from her and attack Theo if he comes within `LOITER_ENGAGE`. A token frees when its holder dies, is swallowed, turns on Theo (aggro) or is knocked outside `LOITER_DIST`; after `PURSUE_COOLDOWN` it goes to the loiterer nearest her (ties by enemy id). At most `SHOVE_TOKENS` shove wind-ups on her at once, `HEAVY_TOKENS` heavy |
| **Body-block** | Theo is a circle of `THEO_RADIUS`, solid to nightmares (they path round him). A Strike, Thrown or Grab shove whose line passes through his circle at impact lands on **Theo**: Nerve damage (block × `BLOCK_DMG_MULT`; parry none), no step for her, +`LUC_INTERCEPT`. A Sweep is caught if Theo stands on its leading side between the arm and her. A Fall is caught if Theo stands under its shadow (Nerve, no parry). A Slam is an area: it can't be body-blocked, only interrupted or parried from inside its ring. I-frames never intercept: a dash out of the line lets the shove through |
| **Hit-stagger** | A hit on an attacker in wind-up (before or after the lock) cancels a light wind-up (Strike, Sweep, Thrown, a Grab's reach) and stuns it `ENEMY_STAGGER`. A heavy wind-up (Slam) needs a heavy swing, a tyre-iron hit, the rope's yank or a parry. A cancelled wind-up returns its tokens |
| **Knockback** | Every hit moves the enemy `KNOCK_LIGHT` (heavy `KNOCK_HEAVY`) along Theo → enemy on the dream floor, stopped by walls and by her body. It is dream movement (Q10 metres), never steps for her |
| **Swallowed** | An enemy knocked onto a hazard's ghost stain (the red hatched floor over the real stairwell, stove, open window...) is killed at once and pays +`LUC_HAZARD_KILL` on top of its kill. A bruiser or boss staggers and loses `HAZARD_BOSS_DMG` of its health instead. The Walkers can't be hit, so can't be swallowed |
| **Never through her** | Theo's hits never move her, even indirectly: a knocked-back enemy that meets her body stops, and enemies never shove her by bumping. Only a landed shove, drift, a Drag, Steer, Call or a guided walk moves her |
| **Want-lines** | Each pursuer draws an ink line along the dream floor to her: dashed while it closes, solid amber from wind-up start, white at the lock. Loiterers and hunters draw none. Never more than `WANT_LINE_MAX` |

**Why these choices.** Body-block and hit-first are the two verbs the fantasy promises ("stand in their way", "hit them first") and need no new button.
Aggro gives hitting first a purpose beyond damage, and its 3 s limit keeps the threat on her. The pursuit cap keeps "who is going for her" countable (1–3 lines),
and the single shove token means there is always exactly one shove to stop. Swallowing turns the hazards, the house's danger to her, into Theo's weapon, so fighting
near the stairs is a gamble with both sides. Dodges protect only Theo, so a player who plays for himself loses her: the old dodge-everything habit is punished on purpose.

### 6.1 Direction by attack class

A shove is always **one step per point of push**, along a direction set by the attack's class, **measured from the attacker to her** (Theo's position plays no part). 05 assigns each enemy attack a class.

| Class | Push | Direction (taken at lock) | Parry? | How Theo stops it |
|---|---|---|---|---|
| **Strike** (lunge, bite, dive) | 1 | the attack's travel line; it tracks **her** at `LUNGE_TURN` until the lock | yes, when it lands on Theo | body-block the line; hit it first |
| **Sweep** (side swing) | 1 | the swing's travel direction (attacker's left→right or right→left; the raised arm shows which) | yes | stand on the leading side, between the arm and her |
| **Slam** (ground ring) | 3 | slam centre → her (she is inside the ring) | yes (heavy), from inside the ring: lands on no one | interrupt with a heavy, the tyre iron or the rope; parry |
| **Thrown** (projectile, beam) | 1–2 | projectile velocity, or the beam's line from its source to her | yes (reflects a projectile) | stand in the line; aimed at her at release, no lead |
| **Grab** (pull) | 2 | her → attacker (**toward** it) | no | hit the reaching arm or coil during the wind-up; stand in the grab line (it grabs Theo: Nerve, no step) |
| **Fall** (from above) | 1 | shadow centre → her (shadows land beside her, never centred on her) | no | stand under the shadow and catch it (Nerve, no step) |
| **Drag** (latches on the Sleeper, or a scheduled pull) | 1 per `DRAG_PERIOD` | toward the nearest reachable hazard, or a fixed target named in data | n/a | any hit removes a latcher; a Walker is stopped only by Theo's body; a scheduled Drag (Mo's Last Orders bell) is telegraphed by its rings |

Only nightmares push. Dream hazards (collapsing floor, flooding) cost Nerve, never steps. **Mirror You** (Home 6, Frank) is a Hunter while Theo stays within 4 m of her;
when he strays farther it goes for her and shoves like a Strike (ch05).

**Chapter 05's push vocabulary maps onto these classes** (05 names the behaviour; this chapter resolves it):

| ch05 rule | Resolved as | Note |
|---|---|---|
| AWAY | Strike, Sweep or Slam (by shape) | away from the attacker, through her |
| PULL | Grab | the Tab (Home 2), Cold Hands (Home 5), the Other Sleeper (Home 7) |
| MOVE | Fall | Tooth Rain (Home 3): lands beside her, shoves her away from the landing |
| BEAM | Thrown (line) | Red Letter (Home 2), Highbeams / Headlamps (Home 4) |
| RADIAL | Slam | boss stamps |
| TURN | modifier: rotate the locked direction 90° clockwise, `(x, z) → (−z, x)` | applied after snap, so still one of 8 |
| WORLD | Sweep along the drawn travel direction | Crossings-Out strokes (Home 1), Wipers (Home 4), Redactions and the Duty (Home 6) |
| DRAG | Drag | the Walkers at the door (Home 8), the Last Orders bell (Home 2, scheduled), leash latchers |
| SLIDE / +1 | step modifiers in §6.2 (ice slide, wet +1) | Home 4 ice, Home 5 wet floors |
| DEFER | stored shoves released together; each still resolves through §6.2 and shows on the ring as a stack | Final Notice (Home 2 boss) |

**Lock timing (decision for both chapters):** the forecast is live from wind-up start and **locks `FORECAST_LOCK` (0.15 s) before impact** for every class.
For BEAM, RADIAL and WORLD the geometry is fixed, so the live forecast never changes anyway; for Strike the attacker's line keeps tracking her until the lock.
Ch05 v1.1 adopted this timing (05 §1.2); canon ruling 12 makes it binding, and ruling 18 applies it to the enemy's shove of the Sleeper.

**Per-attack step overrides (adopted from 05 §1.3).** Each attack may carry an optional `pushOverride` that replaces its class default, limited to ±1 step
except boss signatures. The adopted list: **Headlamps charge** Strike → 2, **Highbeams** Thrown → 2, **the Heroine's stomp** Slam → 2, **Redactions' crush** and
**the Duty's truncheon** Sweep → 2, **Get Well Soon** Slam → 1, plus the boss signatures listed per boss in 05 §5. The forecast and the bots read the override,
so it is as readable as a class default.

### 6.2 From vector to steps (deterministic)

![Four steps from a hit in the dream to a step in the real house](img/02_push_resolution.jpg)

1. **Flatten.** `v = Sleeper − source` (or the class's direction; v1.4: Theo's position plays no part), keep x and z. If the horizontal part is under `VERTICAL_RATIO` of the whole, use the Fall rule.
2. **Register.** `d = R(v.xz)`: the quarter turn of **her** room, then the mirror flag (§2.2). Integer rotation: `(x, z) → (z, −x)` per 90°.
3. **Snap to 8.** Diagonal if both `|d.z| > K·|d.x|` and `|d.x| > K·|d.z|` with `K = DIAG_RATIO` (cardinal sectors 55°, diagonals 35°, a bias toward the house's own axes). Otherwise the larger axis wins; exact ties go diagonal. All integer comparisons (09: no floats in scored code).
4. **Count steps.** `steps = push − tray/anchor reductions`, then the **start-step modifiers** from ch03's prep, each at most once per push:
   pillows on the start step −1 (`PILLOW_PUSH`); wind from an open ground-floor window +1 if the push has a downwind component (`WIND_PUSH`). Minimum 0.
5. **Walk step by step** in the real house, resolving each step before the next:
   - wall → **bump**: the push ends, Stir +`STIR_BUMP`;
   - **noisy obstacle** (closed or locked door, fireguard, barricade, stair gate) → **rattle**: the push ends, Stir +`STIR_BUMP`, and the *second and later*
     rattle of that obstacle tonight adds **+1 whole Stir pip** unless a radio masks that room (ch03 rows 1, 2, 5, 11, 15, 16). A 3-step push into a barricade also bruises (1 injury);
   - **rail** (bunk guard rail) → bump;
   - **drop edge** (Home 1's bunk ladder and the gap in the top-bunk rail above it: asleep she climbs, then slips) → the body drops to the edge's landing step at the ladder foot: a rug there **catches** her (no wake);
     no rug means a **ladder slip**: she wakes, no injury (§7.3);
   - a diagonal whose two orthogonal neighbours are not both open → fall back to the larger axis of `d` if that step is open, else bump (no corner cutting);
   - a **hazard** → the night's outcome (§7.3), push ends;
   - a **rug** or **bed** → caught: the push ends there;
   - a **wet** step (Home 5) → the push gains +1 step, once per push; an **iced or oily** step (Home 4) → the rest of the push becomes a slide to the next obstacle or rug, capped at `SLIDE_MAX` steps;
   - a soft hazard (glass, sharp furniture) → its effect, push ends there;
   - another Sleeper's step (dormant two-Sleeper rule) → bump.

### 6.3 Lock and forecast

- **Forecast** is a pure function of the state (§14.5). It runs every tick for every shove wind-up on her, the soonest Drag, and the next drift step; with none of those, the nearest pursuer still closing shows as a faint "closing" arrow.
- From wind-up start the ring shows an **outline** arrow and the path; it updates live as the attacker moves around her. Theo changes it only by stopping the attacker (intercept, stagger, knockback), never by where he stands.
- At `FORECAST_LOCK` before impact, the direction and path **freeze** and the arrow turns **solid**. A hit that lands uses the locked direction.
- **Drift and Drag steps wait** while any attack is locked; they resolve on the tick after the last impact, so a locked forecast is never wrong.
- Two impacts in the same tick resolve in enemy id order; the ring shows the combined path (second arrow thinner).
- Stepping into the line after the lock still intercepts it, and a hit after the lock still staggers a light wind-up; dashing out of the line lets it through. Locking freezes *where she goes if the shove lands*, not whether it lands.
- **Radio beat** (ch03 row 11): in a room with the radio on, wind-ups are stretched, never shortened, so impact lands on the next beat (`RADIO_BEAT`), and the parry window gains `RADIO_PARRY_BONUS`.

### 6.4 Hit telegraphs

![Every attack class on one clock: wind-up, forecast lock, parry window, impact and recovery](img/02_telegraph_timeline.jpg)

Every attack signals on **four channels at wind-up start**, so no channel is required:

| Channel | Light (strike, thrown) | Medium (sweep) | Heavy (slam, grab) | Fall |
|---|---|---|---|---|
| Pose | crouch and point | arm raised to one side | rise to full height, arms up / reach | a shadow grows on the floor |
| Sound (08) | dry ticking, 3 ticks; the 3rd sits in the parry window | a drawn breath | a deep creak rising in pitch | a whistle falling in pitch |
| Light | the tell part glows (06's tell amber #FFA23A) | same | the slam ring or grab line lights the floor | the shadow's rim glows |
| HUD | ring arrow outline + amber timer arc; the attacker's want-line turns solid | same | same + reach ring on the floor | ring arrow from the shadow to her |

- **Off-screen rule:** an attacker winding up outside the view (a shove on her or an attack on Theo) gets an amber screen-edge chevron and a 3D-placed sound at least `OFFSCREEN_WARN` before impact. No attack lands unannounced from behind, on him or on her.
- **First sightings are slower:** the first `FIRST_SEEN_COUNT` wind-ups of each attack in the campaign use `FIRST_SEEN_MULT`.
- **Tokens:** at most `ATTACK_TOKENS` attackers wind up at once (per home, §11; shoves on her and attacks on Theo together), at most `SHOVE_TOKENS` of them on her, and at most `HEAVY_TOKENS` heavy. At most `PURSUERS` enemies go for her (§6.0). Tokens return `TOKEN_COOLDOWN` after an attack ends. Pursuers are the main pressure lever, not raw enemy count. 05's director also caps **shoves on her at 3 steps per 4 s** (its push budget); the Stir values in §12 are tuned against that cap.
- No telegraph is ever shorter than `TELEGRAPH_FLOOR` after all multipliers (05 authors ≥ 0.45 s at ×1.0, so the floor only bites at Night Terror).

---

## 7. The Sleeper

### 7.1 States

Presentation states drive the Sleeper's Animator (chapter 11 lists the clips the characters need); the rules only know steps.

| State | Enter when | Looks and sounds | Rules |
|---|---|---|---|
| **Asleep** | on bed or rug | still, slow breath | drift timer runs (rug: paused) |
| **Stirring** | `DRIFT_WARN` before a drift step | sits up, murmurs a line (01), dotted chevrons on the floor, ring tick "drift" | next drift step is forecast |
| **Wandering** | drift step taken | shuffles one step, arms loose (climbs down a ladder or stair when the path says so) | back to Asleep/Stirring |
| **Shoved** | a shove lands on her | stumbles `BODY_STEP_TIME` per step (presentation only: rules move it instantly) | Stir rises |
| **Brink** | within one step of a hazard (04's hazard halo) | dangling arm, hazard loop louder, Tether orange, ring notch pulses at 0.5 Hz | presentation only |
| **Hunted** | a pursuer is within `SHOVE_REACH` of her | she flinches in her sleep, breath quickens; the Tether tightens toward the pursuer | presentation only |
| **Surfacing** | current pip ≥ `STIR_SURFACE`, or 2 pips full | dream lights dim and pulse slowly, sounds thin out | warning only |
| **Guided** | a calm household member reaches her (ch03 §6.3) | a Lantern-bearer takes her arm | she walks back to her sleep spot over `GUIDE_STEP_TIME` per step; drift timer resets; no Stir |
| **Ended** | ending hazard entered, or the third Stir pip | wake or injury sequence | night lost (§9) |

### 7.2 Drift (sleepwalking)

- Every `DRIFT_PERIOD` the body takes one step along the shortest step-grid path to the nearest reachable hazard. Ties: stairs and drops > water > fire > window > door (04 §4.1 rule 3).
  Periods (04's level-pacing values): **off in Home 1 nights 1–2, 45 s in Home 1 night 3, 35 s in Homes 2–3, 30 s in Homes 4–6, 25 s in Homes 7–8.**
  Modifiers from the day layer multiply it: comfort object ×1.3 (`COMFORT_DRIFT`), sleep debt ×0.85 per point (`DEBT_DRIFT`), a sprain ×1.5 (ch03 §8.3).
- Drift paths go through closed (unlocked) doors, which cost one extra drift step to open (ch03 row 1); locked doors, rails and barricades block drift. Drift may climb down a bunk ladder (it never uses a drop edge).
- The drift timer pauses while the body lies on a rug or the Anchor power runs. A bed does **not** pause drift: a sleepwalker gets up.
- **Leash (cut in v1.4):** the nightmares already go for her, so a Theo who runs away leaves her undefended; no extra latcher is needed. `LEASH_*` is removed from §12.
- **Two Sleepers (dormant in v1).** No home in chapter 01 has two dreamers in one house (Home 7's Neville lives alone), so canon's Home 7 option is off.
  The rules stay specified and tested so a later home can switch them on with data: **each pursuer goes for the nearer Sleeper** (ties: the one on the active Tether), and the ring forecasts the Sleeper on the active Tether;
  the other drifts at `UNTETHERED_DRIFT_MULT` × period; switching the Tether is a hold of Interact on the other Sleeper for `TETHER_SWITCH_HOLD`, cooldown `TETHER_SWITCH_CD`;
  pushes never move one Sleeper onto the other's step (bump). Stir is per Sleeper.

### 7.3 Hazards and injuries

Hazard classes; 03 and 04 place them, prep (rugs, pillows, locks) is 03's. Injury types and what they change are 03's (§8.3); the counts here are the same numbers.

| Hazard | Class | Entering it | Counter |
|---|---|---|---|
| Stairs down (stair head), trapdoor, inspection pit | ending | **2 injuries** (sprain; stairs only: 1 with pillows on the top steps), wakes | rug one step before, guard the side opposite the red, Anchor |
| Stove, hearth, gas fire, range | ending | 1 injury (burn), wakes | fireguard or knob off by day, rug |
| Water (bath, pond, flooded floor) | ending | no injury (soaked), wakes | rug, towels, Call |
| Window, upstairs, open | ending | 2 injuries (fall), wakes | shut it by day |
| Window, ground floor, open, or front / back door | ending | no injury, wakes (walked out) | latch, lock the hall door, hide the keys |
| **Ladder slip** (Home 1: the bunk ladder beside Wren's single bed) | ending | no injury, wakes (a falling-dream jolt) | rug at the ladder foot catches her instead |
| Glass, sharp furniture | **soft** | 1 injury, **does not wake**; the body stops on that step | avoid; costs the home, not the night |
| Table corner, toy | **soft** | Stir +`STIR_KNOCK`, no injury | |

Injuries persist across the home's nights and are tended by day (03). At `MAX_INJURIES` (3, = ch03 `INJURY_LIMIT`) the next morning offers ch03's
choice: retry the night from Lights out, or retry the day. Never a game over. No injuring hazard sits nearer than 3 steps to a bed (04's bed invariant);
the ladder slip is a waking, non-injuring hazard, so it is exempt (04's plan puts the bunk ladder 3 steps from Wren's pillow anyway).

### 7.4 Stir: the one wake meter

Canon ruling 4: one meter, **3 pips**, fed by combat and by the house. Without the combat half, shoves in the middle of a big room would cost nothing and the
bodyguard rule would go quiet whenever no hazard is near; without the house half, the day's noise choices (radio, dog, locks) would have no night cost.

- **The current pip** fills in points (100 = a pip, `STIR_PIP`): +`STIR_STEP` per step a shove moves the body, +`STIR_HEAVY` extra for a shove of 2 or more,
  +`STIR_BUMP` per bump or rattle, +`STIR_KNOCK` for a soft knock. Drift steps and guided walks add nothing (sleepwalking is quiet), and **hits on Theo add nothing** (v1.4).
  After `STIR_CALM` without gain, the current pip drains at `STIR_DECAY` per second. When it reaches 100, **one pip is set** and the current pip restarts at 0 (she turns over).
- **Whole pips** come straight from the house (ch03 §8.1): a second rattle of the same obstacle, a bark, a lamp in her room at 04:00, a spooked household member passing, house-rule noise.
  A radio masks rattles and barks in its room and the next.
- **Pips stay all night.** At each chime the *current* pip empties; set pips do not. **The third pip wakes the dreamer.** Surfacing warns at `STIR_SURFACE` in the current pip, and always while 2 pips are set.
- **Consequences (arithmetic):** a 3-step slam on her costs 3 × 10 + 15 = **45**. Under 05's director cap (≤ 3 shove steps on her per 4 s), slams can land at best 4 s apart:
  45 → (3 s calm, 1 s drain) 41 + 45 = **86** (Surfacing) → 82 + 45 = **127 → a pip** at 8 s. Three heavies in 8 s cost a pip; two do not.
  Eight lunges that get past Theo, spread over a 70 s wave (one every ~9 s), add 10 each and drain 6 s × 4 = 24 between, so they never build. **Stir punishes clusters that get through and noisy plans, not long nights.**
- A night's Stir also sets ch03's Rest: dawn with ≤ 1 pip is Rest 3; with 2 pips Rest 2 (ch03 §8.2).

### 7.5 One night, both worlds

![One dream hour in Home 2: hits, Stir, drift and lucidity on one clock (left) and the body's path through Mo's real flat (right) (old push rule; image predates v1.4)](img/02_one_night_both_worlds.jpg)

The figure follows **Home 2, night 2, dream hour 2** of chapter 03's sample walkthrough (§15 there), second by second, with this chapter's numbers:
eight shoves that got past Theo move Mo out of bed and across the landing (the figure labels them "hits", from the retired rule); the current Stir pip peaks at 51 and drains (no combat pip); one push into the lounge door Mo shut
by habit is the night's **second rattle** (+1 pip) and Brandy, sleeping in her room, barks at it (+1 pip, no radio); the rug Theo laid at 23:40, after Kit's close-down round, catches her
one step from the back-stairs head; at 03:30 on the house clock Kit's calm bins walk takes her back to bed; Theo spends a Steer and ends the hour holding 180 lucidity.

---

## 8. Camera feel

| Setting | Default | Range | Why |
|---|---|---|---|
| Field of view | 90° horizontal (16:9) | 70–110° | wide enough to see a flanker; the ring is centred so FOV never hides it |
| Eye height | the age Theo believes he is (01): 1.25 m at nine (Homes 1–3), 1.30 m at ten (Homes 4–5), 1.35 m at eleven (Homes 6–7), 1.45 m at twelve (Home 8) | fixed | same values as ch03's day camera; the dream is ×2 around a child |
| Head-bob | 50% of `BOB_AMP_*` | 0–100% | horror wants weight; sensitive players need zero |
| Camera roll | 0 | 0–100% | roll is the strongest sickness trigger; off by default |
| Hit kick | `KICK_LIGHT` / `KICK_HEAVY` away from the hit, recovering over `KICK_RECOVER_*` | 0–100% | the hit's direction is felt in the neck |
| Screen shake | trauma model: +`TRAUMA_LIGHT` / +`TRAUMA_HEAVY`, offset ∝ trauma², max `SHAKE_MAX_DEG`, decays `TRAUMA_DECAY`/s | 0–100%, default 60% | |
| Push lurch | `LURCH_FOV` FOV pulse for `LURCH_TIME` + a smear on the push's side + low thud from the body | on / off | sells "the body moved" without moving Theo |
| Dash | FOV +`DASH_FOV` for the dash | on / off | speed without roll |
| Dream sway | slow world wobble, later homes | 0–100% | surreal; first thing the reduced-motion preset kills |

**Reduced-motion preset** (one switch, offered at first launch): bob 0, roll 0, shake 0, lurch and FOV pulses off, dream sway 0, kick 30%,
centre dot always on. **Never forced:** no camera moves taken from the player during play; wake and injury sequences are skippable after 0.5 s.

**Impact on one frame** (three channels): hitstop (`HITSTOP_*`), a matched sound (08), and the kick. Gamepad haptics: 15 ms transient,
3 strengths, synced to the sound, off switch.

## 9. Failure and retries

04 owns the structure (3–5 dream hours of ~3 min with a chime checkpoint; **Try again** or **Let morning come**; climax nights must be won). Combat adds:

| Failure | Telegraph | Counter | Lesson shown |
|---|---|---|---|
| Body enters an ending hazard | the attacker's solid want-line + red ring arrow + red chevrons + red Tether + brink sound | stand in its line, hit it first, parry, rug, Anchor, Steer | "The Unsent reached her from the bed side and its arrow was in the red. Stand in its line, or hit it before it gets there." |
| The third Stir pip | eye icon opens, Surfacing dims the dream | stop one shove in a cluster (block, stagger, Hush); by day, a radio or a quieter plan | "Two pips came from the house tonight. Three heavy shoves reached her in eight seconds and set the third." |
| Nerve reaches 0 | Nerve bar, heartbeat, vignette | parry the shoves you step into; dodge what is aimed only at you | "You were hit 14 times this hour, 6 of them shoves you stepped in front of. Parrying the ticking third beat takes no damage." |

- **The failure card** appears ≤ 2 s after the event (skippable wake sequence first): cause, one counter, and a **4-second overhead replay** of the real house showing the body's path and each hit's arrow. Deterministic replays make this cheap (09).
- **Try again** restarts the current dream hour at its **Wave** beat (the quiet 40 s is skipped on retries), so at most ~2.3 min is replayed. Same seed: retries are learnable, not rerolled.
  Lucidity, injuries and Stir (set pips and current pip) are restored to the hour's chime, so failing never compounds.
- **Let morning come** ends the night with ch03's Rest table (Rest 1 for a Stir, household or Nerve wake; Rest 0 for an ending hazard; +1 sleep debt either way) and keeps any injuries. Not offered on climax nights.
- Nerve refills to its maximum at every chime (`NERVE_CHIME`). Nerve max is `NERVE_BASE − NERVE_PER_DEBT × sleep debt` (greybox rule, debt capped at `MAX_DEBT`).

## 10. HUD and feedback

| Element | Where (1080p) | Shows | Minimal HUD |
|---|---|---|---|
| **Lull ring** | centre, radius `RING_RADIUS_PX` (scale 75–150%) | outline/solid arrow (the next shove on her, in view space), step pips, outcome tag (glyph + words), **rim ticks** (one per pursuer, at its bearing from Theo; filled when it winds up), red/gold/grey notches, amber timer arc, white parry segment, drift tick | arrow + notches + rim ticks |
| Outcome tag | under the ring | the attacker and the result: "WARDROBE · 3 STEPS · STAIRS AT 2", 18 px | hidden |
| Edge chevrons | screen edge | off-screen wind-ups | kept |
| Hour and clock | top-left | dream hour (e.g. 2 of 3), house clock, time to dawn | hidden |
| Nerve | bottom-left | Theo's health, 240 × 8 px | shown only below 50% |
| **Stir** | bottom-left | an eye, **three pips** and the current pip as a short bar; the eye opens wider with each pip | eye and pips only |
| Injuries | bottom-left | squares that fill | hidden |
| Lucidity | bottom-centre | 3 diamonds that fill (100 points each), selected power | diamonds only |
| Weapon | bottom-right | name and a verb hint (first hour only) | hidden |
| Captions | lower third | speech and directional body sounds, ≤ 40 characters × 2 lines | kept |

**Rim ticks** answer "who is going for her, and where are they?" without turning: a pursuer behind Theo puts its tick at the bottom of the ring. **Notches** are computed, not authored: for each of the 8 directions the rules simulate a 3-step push from the body's step (§14.5);
an ending hazard gives a red notch, a catch gives gold, an immediate wall gives a grey tick. Rotated into view space, they answer "which ways are dangerous?" at a glance.

**Juice tiers** (slider, middle tier ships): a miss whooshes; a hit gives a dull thud and 3-tick hitstop; a **parry** gives a bright
bell-like ring, 5-tick hitstop, a white flash at the ring (≤ 1 per second, photosensitivity-safe) and the attacker reeling.

**Combat sounds** (08 produces them): swing, hit, kill, block, parry, whiff-parry, dash, perfect dodge, each wind-up class, lock (a soft
click), push step (thud panned to the body), bump, rattle, catch (rug thump), drift murmur, brink loop, Surfacing, Stir pip set (a held breath, then a creak), Steer (thread pull), Anchor, Hush, Call;
v1.4 adds: **intercept** (a dull thud on Theo with her breath held steady), **pursuer hunt loop** (each enemy's identity sound with a breathy layer while it holds a pursue token), **aggro turn** (a snap as a Seeker turns on Theo), **swallow** (the house's own sound: a stair creak, a hearth roar, a window slam).

---

## 11. Difficulty over a 10+ hour campaign

### 11.1 Per-home scaling (combat values; 04 owns nights and layout, 05 owns enemies)

Dream hours per night: 3 in Homes 1–2, 4 in Homes 3–7, and 4, 4, 5 in Home 8 (04). Nights per home: 3,3,4,4,4,4,4,3 (canon).

| Home (01) | Canon's new thing | Combat twist it brings (bodyguard rule) | Classes in play | `PURSUERS` | `ATTACK_TOKENS` | `TELE_MULT` | Drift period | New tool |
|---|---|---|---|---|---|---|---|---|
| 1 Wren · *The Unsent* | push, Tether, basic prep; Wardrobe climax | learn "keep them off her": one Unsent at a time goes for her; the bunk's ladder gap; the Wardrobe's 3-step Slam on her only on the climax night (interrupt or parry from inside the ring) | Strike (Unsent); Sweep lines (Crossings-Out); Slam (climax) | 1 (2 in the climax) | 1 (2 in the climax) | 1.15 | off n1–2, 45 s n3 | stick, Steer |
| 2 Mo · *Last Orders* | full prep economy and household; Final Notice | the Tab's Grab pulls her toward its roll (hit the reaching coil); Red Letters shoot at her along their aim thread (stand in it); the Last Orders bell is a scheduled Drag toward the bar; Final Notice DEFERs shoves | + Grab, Thrown, scheduled Drag | 2 | 2 | 1.10 | 35 s | drinks tray, Anchor |
| 3 Edith · *Chalk* | Tooth Rain (MOVE push); The Long Smile | Fall: teeth land beside her and shove her away from the landing; stand under the shadow to catch one; Board Rubbers wipe the ring's notches for 1.5 s (arrow and rim ticks stay) | + Fall, Sweep | 2 | 2 | 1.05 | 35 s | reading lamp |
| 4 Gordon · *A Deer on the Road* | ice/slide floors, Highbeams; The Oncoming | a shove onto ice slides to the next obstacle or rug (cap 4); Highbeams lock on her: stand in the light (BEAM 2); Headlamps charge at her: make them hit you, or a wall | + slide | 2 | 2 | 1.00 | 30 s | tyre iron, Hush |
| 5 Marta · *Six Minutes* | water, wet floors, rising damp; The Deep End | wet steps add +1; Cold Hands rise near her and Grab toward the bath (Fixated: hit the hand) | + wet | 3 | 3 | 1.00 | 30 s | mooring rope |
| 6 Frank · *The Report* | Mirror You; The Vanity | Mirror You goes for her whenever Theo strays more than 4 m; mirror night (n3) flips R; Redactions are moving walls (bumps) that also cut pursuers' routes | + Drag latchers | 3 | 3 | 0.95 | 30 s | police whistle, Call |
| 7 Neville · *The Sluice* | the house rearranges each night (sluice gates) | the step grid and θ come from that night's gate data; Great Wet surges flood steps (water hazard) on a timer; two shove wind-ups on her at once (`SHOVE_TOKENS` 2); **one Sleeper** | all | 3 | 3 (2 heavies in the climax) | 0.95 | 25 s | steel rule |
| 8 Ruth, then Ward 3 Bed 4 · *Home*; The Undertow | Theo's own body | Walkers (Fixated) Drag the Sleeper toward the front door (05 §4, blocker) and are stopped only by Theo's body; Part 2's Sleeper is Theo | all | 3 | 3 | 0.95 | 25 s | — (full kit) |

Enemy Nerve damage rises `DMG_PER_HOME` per home after Home 1. Telegraphs never fall below `TELEGRAPH_FLOOR`.
Attempts target (with 04's retry budget): Home 1 nights first try for most players; climax nights 2–3 tries; Home 7 climax ≤ 4.

### 11.2 Difficulty choices (changeable any time from pause)

| Setting | Dreamer (story) | **Sleepwalker** (default) | Night Terror |
|---|---|---|---|
| Telegraph multiplier | ×1.3 | ×1.0 | ×0.9 (floor still applies) |
| Nerve damage | ×0.5 | ×1.0 | ×1.5 |
| Attack tokens | −1 (min 1) | as table | +1 |
| Pursuers | −1 (min 1) | as table | as table |
| Aggro time | ×1.5 | ×1.0 | ×0.75 |
| Stir points (combat) | ×0.5 | ×1.0 | ×1.25 |
| Drift period | ×1.5 | ×1.0 | ×0.85 |
| Floor chevrons | on | on | off (ring only) |

**Assists** (each its own toggle, named as help, never hidden): Slow dream (75% / 60%, kept from the greybox), Wide parry (`ASSIST_PARRY_WINDOW`),
Auto-guard (block raises itself during wind-ups; parry timing stays yours), **Guardian rug** (once per night, the first hazard entry is
caught one step short), **Gentle stir** (4 pips instead of 3, ch03), Sleeper never wakes from Stir, Peek pauses fully, Show drift path (04), Sleeper window (picture-in-picture),
**Lucid dreamer** (Nerve damage −20%, −2% more per lost dream hour, capped at −80%). Nothing changes the odds without the player choosing it; the dawn report names any assist used.

### 11.3 Felt versus measured difficulty

Log per dream hour: tries, Nerve lost, shoves that reached her, shoves intercepted (by verb), Stir pips by source (combat or house), hazard near-misses, and one question after a loss ("How fair did that feel?" 1–5).
Where fail rate is low but fairness scores are low, fix clarity (ring, sound, telegraph) before numbers.

---

## 12. Tuning table (every number lives here)

Units: dream metres (m), seconds (s), ticks at 60 Hz, steps (0.8 m real = 1.6 m dream). Rules code stores time in ticks (09); a millisecond value
that is not a whole number of ticks is rounded **up, in the player's favour**.

| Name | Start | Rationale |
|---|---|---|
| `REG_SCALE` | 2.0 | canon; 04's 4.8 m fight rooms become 9.6 m in the dream. Also the Ghost Sleeper's draw scale |
| `STEP` | 0.8 m real / 1.6 m dream | canon; = ch03 `CELL` |
| `MOVE_SPEED` | 4.0 m/s | crosses a 9.6 m dream room in 2.4 s; slower than the greybox for first-person dread |
| `SPRINT_SPEED` | 6.0 m/s | escape, not combat |
| `ACCEL_TIME` | 0.08 s | responsive; decel 0.06 s |
| `DASH_DIST` / `DASH_TIME` | 2.7 m / 0.18 s | clears a lunge line; a slam ring needs two dashes or a parry |
| `DASH_IFRAMES` | 0.22 s (13 ticks) | from frame 1; one dodge per telegraph |
| `DASH_COOLDOWN` | 0.60 s | longer than the i-frames: no i-frame chaining |
| `DASH_FOV` | +4° | |
| `BLOCK_DMG_MULT` / `BLOCK_MOVE_MULT` | 0.5 / 0.5 | greybox values; v1.4: a block held in a shove's line also stops the shove |
| `PARRY_WINDOW` | 0.20 s (12 ticks) before impact | greybox value; generous for first person |
| `PARRY_LATE` | 2 ticks after impact | absorbs input-to-photon lag |
| `RADIO_PARRY_BONUS` | +40 ms (stored as 3 ticks) | ch03 row 11: a radio left on low gives a beat to parry on |
| `RADIO_BEAT` | 0.75 s (80 bpm) | wind-ups stretch by at most one beat so impact lands on it |
| `PARRY_WHIFF_LOCK` | 0.35 s | a parry press with no hit blocks the next parry: no mashing |
| `PARRY_STUN_LIGHT` / `_HEAVY` | 0.6 s / 1.0 s | punish window |
| `HEAVY_CHARGE` | 0.45 s | readable commitment |
| `SWING_MAGNET` | 15° | melee aim assist |
| `SWAP_TIME` | 0.4 s | swapping mid-wind-up is a choice |
| `STAGGER_HEAVY` / `STAGGER_DASH_OK` | 0.25 s / 0.10 s | heavy hits hurt, but you can still escape |
| `HITSTOP_LIGHT` / `_HEAVY` / `_PARRY` / `_KILL` | 3 / 8 / 5 / 4 ticks, cap 10 | practice values (light ~50 ms, heavy ~130 ms) |
| `KICK_LIGHT` / `KICK_HEAVY` | 1.0° / 3.0° | |
| `KICK_RECOVER_LIGHT` / `_HEAVY` | 0.15 s / 0.30 s | |
| `TRAUMA_LIGHT` / `_HEAVY` / `TRAUMA_DECAY` / `SHAKE_MAX_DEG` | 0.2 / 0.5 / 1.5 per s / 1.5° | |
| `BOB_AMP_WALK` / `_SPRINT` | 0.012 m / 0.020 m, step-synced | default slider 50% |
| `LURCH_FOV` / `LURCH_TIME` | −2° / 0.12 s | |
| `FORECAST_LOCK` | 0.15 s (9 ticks) | after this, moving can't change the push; still long enough to react with a dash |
| `TELEGRAPH_FLOOR` | 0.34 s | minimum readable wind-up after every multiplier |
| `FIRST_SEEN_MULT` / `FIRST_SEEN_COUNT` | ×1.3 / 3 wind-ups | new attacks are taught slowly |
| `OFFSCREEN_WARN` | ≥ 0.5 s | no unseen hits from behind |
| `ATTACK_TOKENS` / `HEAVY_TOKENS` / `TOKEN_COOLDOWN` | per home (§11.1) / 1 / 0.4 s | the pressure lever |
| `TELE_MULT` | per home (§11.1) | |
| `DMG_PER_HOME` | +5% | |
| Wind-up: Strike / Sweep / Slam / Thrown / Grab / Fall | 0.50 / 0.65 / 1.00 / 0.55 (+0.40 flight) / 0.80 / 1.00 s | all ≥ `TELEGRAPH_FLOOR` at ×0.9; 05 may lengthen per enemy |
| Active: Strike / Sweep / Slam / Thrown / Grab / Fall | 0.20 / 0.25 / 0.10 / 0.05 / 0.30 / 0.05 s | |
| Recover: Strike / Sweep / Slam / Thrown / Grab | 0.60 / 0.70 / 1.20 / 0.50 / 0.90 s | the opening scales with the threat |
| Push (steps a landed shove moves her): Strike / Sweep / Slam / Thrown / Grab / Fall | 1 / 1 / 3 / 1 (beam 2) / 2 (pull) / 1 | heavy = 3 matches 04's rug-slot rule; per-attack `pushOverride` (±1, bosses free) from 05 §1.3, see §6.1 |
| Nerve damage (to Theo: attacks aimed at him and shoves he steps into): Strike / Sweep / Slam / Thrown / Grab / Fall | 5 / 8 / 16 / 6 / 10 / 6 | a newcomer survives ~14 average hits per hour |
| `LUNGE_TURN` | 120°/s until lock, toward its target (her, or Theo while aggro'd) | |
| `SHOVE_REACH` | 1.6 m dream (1 step) from the nearest point of her ×2 body | a pursuer must reach her to shove; one step leaves room for Theo to stand in |
| `AGGRO_TIME` | 3.0 s | long enough to pull one off her and fight it; short enough that it goes back for her |
| `PURSUERS` | per home (§11.1): 1 / 2 / 3 | the cap on who goes for her at once; ≤ 3 want-lines |
| `SHOVE_TOKENS` | 1 (2 from Home 7) | one shove wind-up on her at a time: always exactly one to stop |
| `LOITER_DIST` / `LOITER_ENGAGE` | 6.0 m from her / 3.0 m from Theo | waiting enemies stay in view and close enough to matter |
| `PURSUE_COOLDOWN` | 1.0 s | a freed pursue token passes on after a breath |
| `THEO_RADIUS` | 0.45 m dream | body-block width: a shove line within 0.45 m of his centre lands on him |
| `KNOCK_LIGHT` / `KNOCK_HEAVY` | 1.2 m / 3.0 m dream | a light hit costs an Unsent 0.33 s of approach (1.2 ÷ 3.6 m/s); a heavy clears `SHOVE_REACH` with a step to spare |
| `ENEMY_STAGGER` | 0.5 s | a cancelled wind-up; long enough to step into the line |
| `LUC_INTERCEPT` | 10 | stopping a shove with your body pays like a sniper kill; only for shoves aimed at her |
| `LUC_HAZARD_KILL` / `HAZARD_BOSS_DMG` | +10 / 25% of health | the house fights back, but never one-shots a bruiser or boss |
| `TRAY_GUARD_WIDTH` | 1.6 m | the tray catches shoves a step wide |
| `WANT_LINE_MAX` | 3 (= the largest `PURSUERS`) | never more lines than the cap |
| `VERTICAL_RATIO` | 0.2 | |
| `DIAG_RATIO` (K) | 0.5206 (tan 27.5°) | axis bias; integer test `|minor|·10000 > |major|·5206` |
| `PILLOW_PUSH` / `WIND_PUSH` | −1 / +1 step, once per push | ch03 conversion rules |
| `WET_PUSH` / `SLIDE_MAX` | +1 step once per push / 4 steps | ch05 SLIDE/+1 |
| `NERVE_BASE` / `NERVE_PER_DEBT` / `MAX_DEBT` | 100 / 15 / 3 | greybox; = ch03 `DEBT_MAX` |
| `NERVE_CHIME` | refill to max | each hour is a fresh fight, like a greybox night |
| `LUC_PIP` / `LUC_MAX` | 100 points / 300 (3 pips) | 100 = one Steer = one Residue Weight (ch03) |
| `LUC_PARRY` / `LUC_DODGE` | 50 / 25 | 2 parries = 1 Steer; skill pays fastest |
| `LUC_KILL_*` by role | swarm 5 · sniper 10 · area denial 10 · controller 15 · bruiser 20 · mimic 20 · boss phase 50 | ch05 §2 values, adopted |
| `SANCTUARY_LUC` | 1 point per 2 s inside a Sanctuary, cap 50 per dream hour | ch03 row 13; half a pip an hour at most |
| `LUC_COOLDOWN` | 2.0 s | |
| `ANCHOR_TIME` / `ANCHOR_REDUCE` | 10 s / 2 steps | a slam becomes 1 step |
| `HUSH_RADIUS` / `HUSH_TIME` | 8 m / 1.5 s | |
| `CALL_STEPS` | 2 | |
| `TRAY_BLOCK_MULT` | 0.75 | worse than a normal block |
| `RULE_PARRY_WINDOW` | 0.30 s | |
| `WHISTLE_STUN` | 1.5 s | |
| `ASSIST_PARRY_WINDOW` | 0.30 s | |
| `PEEK_CLOSE` / `PEEK_OPEN` | 0.25 s / 0.15 s | closing your eyes is a commitment |
| `PEEK_SPEED` | 0.40 | |
| `PEEK_BUDGET` / `PEEK_REGEN` | 4.0 s / 1 s per 3 s eyes open | no infinite slow time |
| `BODY_STEP_TIME` / `GUIDE_STEP_TIME` | 0.30 s / 0.6 s per step (presentation) | you see the shuffle and the walk back |
| `DRIFT_WARN` | 3.0 s | drift is forecast like a hit |
| `DRIFT_PERIOD` | off (H1 n1–2), 45 s (H1 n3), 35 s (H2–3), 30 s (H4–6), 25 s (H7–8) | 04's values; 3–7 drift steps per 3-min hour |
| `COMFORT_DRIFT` / `DEBT_DRIFT` | ×1.3 / ×0.85 per debt point | ch03 §11 |
| `UNTETHERED_DRIFT_MULT` | 0.5 | dormant two-Sleeper rule |
| `TETHER_SWITCH_HOLD` / `TETHER_SWITCH_CD` | 0.5 s / 3 s | dormant two-Sleeper rule |
| ~~`LEASH_DIST` / `LEASH_TIME`~~ | cut in v1.4 | the nightmares already go for her; leaving her is its own cost |
| `DRAG_PERIOD` | 2.5 s | faster than drift: a latcher is an emergency |
| `STIR_PIPS` / `STIR_PIP` | 3 / 100 points | canon: third pip wakes |
| `STIR_STEP` / `STIR_HEAVY` / `STIR_BUMP` / `STIR_KNOCK` | 10 / 15 / 6 / 30 | per shove on her (never per hit on Theo); a slam = 45; three in 8 s set a pip |
| `STIR_CALM` / `STIR_DECAY` | 3 s / 4 per s | spaced hits never build |
| `STIR_SURFACE` | 80 (current pip) | warning |
| `STIR_NOISE` | +1 whole pip per house noise event (ch03 §8.1); first rattle per obstacle per night free | radio masks rattles and barks |
| `MAX_INJURIES` | 3 per home | = ch03 `INJURY_LIMIT` |
| `RING_RADIUS_PX` | 70 px at 1080p | |

**Derived consequences (paper playtest, redone for v1.4).**

- **A Home 2 night for a newcomer** (3 dream hours, each with a ≤ 70 s wave). With 2 pursuers and one shove token, a shove cycle is ~4.2 s (2.5 s approach + 0.7 s wind-up + 1.0 s active and recovery),
  so 2 × 70 ÷ 4.2 ≈ **33 shove attempts a wave, ~100 a night**. A newcomer stops three in four (hits first, kills, body-blocks): 25 land ≈ 32 steps (average 1.3), plus 3 hours × 180 s ÷ 35 s ≈ **15 drift steps** = **47 body moves**.
  Lucidity: ~30 kills (24 swarm × 5 + 5 controller × 15 + 1 bruiser × 20 = 120 + 75 + 20 = 215) + ~5 parries × 50 (250) + ~20 intercepts × 10 (200) = **665 points ≈ 6 Steers**.
  So ~41 moves must be absorbed by rugs, catches, Steer and the household: **guarding plus the day's plan is the whole night**, as the greybox bots found for steering.
- **The same night for a skilled player.** 8% landing ≈ 8 shoves ≈ 10 steps; 25 parries × 50 = 1,250 + 215 from kills + ~40 intercepts × 10 = 1,865 points (capped at 300 held):
  drift is fully answerable, Residue reaches its +2 cap, and the challenge moves to Stir clusters, the second pursuer and the house's noise.
- **Stir for the newcomer.** 32 shove steps × 10 + ~6 heavies × 15 = 410 points over 210 s of waves, but spread out: shoves every ~8 s never build, so combat pips come
  only from bunched heavies (§7.4). Most nights' pips come from the house, which is the point: the day plan decides how much headroom the night has.
- **Nerve.** Hits on Theo now come from loiterers, aggro'd Seekers, Hunters and the shoves he steps into without a parry: ~10 an hour at ~7 damage = 70 of 100, refilled each chime.
  Nerve fails only on a bad hour (15+ hits): the body is still the usual way to lose, but guarding has a visible price.
- **Guarding is possible (arithmetic).** An Unsent closes 6 m of `LOITER_DIST` at 3.6 m/s in 1.7 s, then winds up 0.45 × 1.10 ≈ 0.5 s: Theo has ~2.2 s from the want-line appearing,
  enough to cross 8.8 m at `MOVE_SPEED` or 11 m with a dash. Standing within one room (9.6 m) of her is therefore enough to intercept any single pursuer; two pursuers from opposite sides force a choice.
- **Tuning levers, in order:** `PURSUERS` (pressure on her), then `AGGRO_TIME` (if hitting first trivialises waves, halve it), then `ATTACK_TOKENS`, `DRIFT_PERIOD` (halve or double),
  `FORECAST_LOCK` (if shoves feel unfair, lengthen to 0.25 s), then Stir points.

---

## 13. Quality gates for combat

| Gate | Threshold | Check |
|---|---|---|
| 13.1 Registration | every fight floor has a registered real room; θ is a quarter turn, shared by every Sleeper-reachable room on a storey; scale is exactly ×2 | build-time bake check (ch03 validator I1, I8; 09's `bake_dream_grid`) |
| 13.2 Response | input acts on the next tick; press-to-pixel ≤ 50 ms at 60 fps | 240 fps video of swing, dash, parry |
| 13.3 Forecast honesty | the path shown at lock equals the realised path in 100% of landed shoves, including rattles, drops, slides and prep modifiers; **no hit on Theo ever moves her** | property test over 10,000 seeded bot hours |
| 13.4 Readability | ≥ 80% of newcomers name a forecast's outcome within 1 s, crosshair on the enemy; greyscale + blur and colour-blind views keep ring, body, hazards and enemies apart | 5 testers a round, 3 rounds |
| 13.5 Telegraph floor | no wind-up under 0.34 s after all multipliers; every off-screen wind-up has an edge chevron and a sound | static check on 05's attack data + bot log |
| 13.6 Motion comfort | 0 of 5 motion-sensitive testers report nausea in 20 min at defaults; the reduced-motion preset passes with 0 of 5 for 45 min | playtest |
| 13.7 Frame rate | 95th percentile ≤ 16.7 ms on the min spec (GTX 1060, 1080p Medium, canon) during a 3-token wave with forecast and notch simulation running | 5-minute frame-time log |
| 13.8 Stir legibility | ≤ 15% of losses are Stir wakes, and 4 of 5 testers can say whether a pip came from the fight or the house | playtest log + one question |
| 13.9 Fun | a newcomer steps into a pursuer's want-line unprompted within the first hour of the game; a nightmare knocked into a hazard stain (the house swallowing it) or a last-instant body-block is retold after the session by 3 of 5 testers | watch, then ask |
| 13.10 Who is going for her | ≥ 4 of 5 newcomers point at the pursuer within 1 s of a freeze-frame, in colour and in greyscale; ≤ 3 want-lines on screen | 5 testers a round; screenshot audit |

## 13a. Accessibility

- Subtitles and **directional captions for body sounds** on by default ("[stairs creak · behind]"), ≤ 40 characters × 2 lines.
- Never colour alone: hazards are red **and** hatched **and** carry a glyph; rugs gold **and** dotted; want-lines dashed (closing) then solid (winding up); the outcome tag has words; the ring arrow changes shape (outline → solid); Stir pips are filled vs hollow.
- Colour-blind palettes (deuteranopia, protanopia, tritanopia) swap the ring and stain colours; a high-contrast HUD option.
- Ring scale 75–150%, HUD opacity, minimal HUD, centre dot.
- Full remapping, every hold has a toggle, a **one-handed preset** (tap = swing, hold = block; dash on the same hand), mouse-only and pad-only paths.
- Mono audio with visual pings for 3D sounds; separate music, effects, voice and **body-sounds** volumes.
- Photosensitivity: no flash over 3 per second; brink and Surfacing pulses at ≤ 1 Hz; a flash-reduction switch.
- Motion: the reduced-motion preset (§8).
- Phobia filters for specific enemy forms are 05's; combat guarantees each filtered form keeps its telegraphs.
- Difficulty and assists change any time; pause anywhere (even mid-wind-up); settings saved per profile.

---

## 14. Rules model for engineers

Deterministic, headless and testable, in the style of the greybox and 09: fixed 60 Hz ticks, integer maths (Q10 positions, 09 §5.1),
one seeded RNG per dream hour (`seed = hash(campaign_seed, home, night, hour)`), and no engine physics in scored code. Presentation reads state and never writes it.

### 14.0 Where this sits in Unity 6

- The rules are a **plain C# assembly** (e.g. `Sleepwalker.Rules`, an assembly definition with no `UnityEngine` reference). It runs in Unity's Test Runner
  (EditMode), in `dotnet test` on CI and inside the bots, with identical results. Integers only; no `Mathf`, no `float` in scored code.
- A thin **bridge MonoBehaviour** owns a `NightSim`, steps it from its own 60 Hz accumulator in `Update` (not `FixedUpdate`, not PhysX), and runs fewer ticks
  per second while Peek slows the dream (`PEEK_SPEED`). Input is sampled into a per-tick struct and logged for replays and the failure card.
- Presentation (Animator on the Blender-built Sleeper and enemies, VFX Graph, the URP ghost-house pass from 07, FMOD events from 08) **reads** the sim's state
  and `events` list each frame and interpolates; it never writes back. Unity colliders are used only for presentation (footsteps, ragdoll-free props).
- House and room data come from ch03's `HouseDefinition` asset (baked step grid, edges, hazards, θ per room). The pseudocode below is engine-neutral on purpose.

### 14.1 State

```text
NightSim
  tick: int, hitstop: int, hour: int, phase: QUIET | WAVE | AFTERMATH | CHIME | DAWN | ENDED
  rng: u32                         # mulberry32 or xorshift, per hour
  house: StepGrid                  # 0.8 m steps: WALL, OPEN, RUG, BED, HAZARD(kind, ending|soft), WET, ICE, PILLOWS, LIT, WIND(dir)
                                   # edges: OPEN | DOOR(closed|locked) | GUARD | BARRICADE | GATE | RAIL | DROP(landing_step)
  rooms: [ { theta: 0|90|180|270, mirror_x: bool } ]          # REG_SCALE = 2 everywhere
  house_clock: { lights_out, dawn }                            # ch03 events fire at their clock time, spread evenly over the night's hours
  theo: { pos_q10, vel, yaw_lut, state, state_t, dash_cd, iframes, nerve, block_since, whiff_lock,
          luc (points), luc_cd, peek_budget, eyes: OPEN|CLOSING|SHUT|OPENING, weapons[2], held, radio_room: bool }
  sleepers: [ { step: Vec2i, state, drift_t, anchor_t, anchor_reduce, tethered: bool, guided_path } ]   # one in v1
  stir: { pips: 0..3, current: 0..99, calm_t, rattles: map<obstacle_id, int> }
  enemies: [ { id, kind, cls, tag: SEEKER|FIXATED|HUNTER, target: SLEEPER|THEO, aggro_t, pursue: bool,
              pos_q10, state, state_t, lock_dir: Vec2i?, sweep_side, hp, token: bool } ]
  tokens: { free, heavy_free, shove_free, pursue_free, pursue_cd }
  injuries, sleep_debt, outcome: NONE | DAWN | HAZARD(kind) | WOKE(cause) | NERVE
  events: []                       # for presentation and sound, cleared each tick
```

### 14.2 Tick order

```text
step(sim, input):
  sim.events.clear()
  if sim.outcome != NONE: return
  if sim.hitstop > 0: sim.hitstop -= 1; buffer(input); return
  sim.tick += 1                     # Peek slowdown: the bridge runs fewer ticks per second; the tick itself is unchanged
  run_schedule(sim)                 # spawns, phase changes, chime checkpoint, house events (ch03) at their clock time
  update_theo(sim, input)           # 14.3; Theo's swings resolve here: on_swing_hits
  assign_pursuit(sim)               # 14.4; pursue tokens to loiterers nearest her
  for e in sim.enemies sorted by id: update_enemy(sim, e)      # 14.4; may queue impacts
  resolve_impacts(sim)              # in (impact_tick, enemy id) order -> on_attack_lands (14.3)
  if no enemy is LOCKED: update_drift_drag_guide(sim)          # drift waits for locks (forecast honesty)
  update_stir(sim)
  check_outcomes(sim)               # hazard / third pip / nerve / dawn
```

### 14.3 Theo

```text
states: FREE, DASH, SWING(startup, active, recover), HEAVY_CHARGE, HEAVY_RELEASE, BLOCK, STAGGER, CAST, PEEK
FREE  --dash pressed & dash_cd<=0--> DASH (iframes=DASH_IFRAMES, dash_cd=DASH_COOLDOWN)
FREE  --swing pressed--> SWING ; held >= HEAVY_CHARGE --> HEAVY_CHARGE --release--> HEAVY_RELEASE
FREE  --block pressed--> BLOCK (block_since=tick unless whiff_lock>0)
BLOCK --released--> FREE ; a parry press that meets no hit within the window sets whiff_lock=PARRY_WHIFF_LOCK
FREE  --peek held & peek_budget>0--> PEEK (eyes CLOSING over PEEK_CLOSE, then SHUT); no swing/block/dash while SHUT
any   --heavy hit landed--> STAGGER (dash allowed after STAGGER_DASH_OK)
FREE/PEEK --power pressed & luc>=cost*LUC_PIP & luc_cd<=0--> CAST (instant effect, luc_cd=LUC_COOLDOWN)

parry_window_t(sim) = (weapon == STEEL_RULE ? RULE_PARRY_WINDOW_T : PARRY_WINDOW_T) + (theo.radio_room ? RADIO_PARRY_BONUS_T : 0)

on_attack_lands(sim, a):                   # v1.4 bodyguard rule; a.target is SLEEPER or THEO
  if a.cls == SLAM and inside(theo, a.ring):
      if on_hit_theo(sim, a) == PARRIED: return                     # a parried slam lands on no one
  elif a.target == THEO or intercepts(theo, a):
      r = on_hit_theo(sim, a)
      if r != MISS:
          if a.target == SLEEPER: add_luc(LUC_INTERCEPT); events.push(INTERCEPT, a)
          return                                                    # stopped: no step for her
      # MISS (i-frames): a dodged shove carries on to her
  if a.target == SLEEPER and reaches(a, sleeper):
      steps = a.push - consume_anchor()
      resolve_push(sim, sleeper, a.lock_dir, max(steps, 0), heavy = a.push >= 2)
  # an attack aimed at Theo never reaches resolve_push: hits on Theo never move her

intercepts(theo, a):                       # integer geometry on the dream floor, at impact
  w = (theo.state == BLOCK and weapon == TRAY) ? TRAY_GUARD_WIDTH_Q10 / 2 : THEO_RADIUS_Q10
  STRIKE, THROWN, GRAB: dist(segment(a.pos_at_lock, contact_point(sleeper)), theo.pos) <= w
  SWEEP: theo within SHOVE_REACH of the arc's leading side, between the arm and her
  FALL:  inside(theo, a.shadow)
  SLAM, DRAG: false                        # slams: parry from inside the ring; latchers: hit them; Walkers: path blocked by theo (14.4)

on_hit_theo(sim, a):
  if theo.iframes > 0: if a.ACTIVE: add_luc(LUC_DODGE) once per attack; return MISS
  w = parry_window_t(sim)
  if theo.state == BLOCK and a.cls not in {GRAB, FALL} and -PARRY_LATE_T <= (impact_tick - block_since) <= w:
       stun(attacker, heavy ? PARRY_STUN_HEAVY : PARRY_STUN_LIGHT); add_luc(LUC_PARRY); hitstop(HITSTOP_PARRY); return PARRIED
  dmg = a.dmg * (BLOCK and a.cls not in {GRAB, FALL} ? block_mult(weapon) : 1)
  theo.nerve -= dmg; hitstop(heavy ? HITSTOP_HEAVY : HITSTOP_LIGHT)
  return HIT

on_swing_hits(sim, e, heavy):              # Theo's swing connects with enemy e
  e.hp -= weapon_dmg(heavy)
  knock(e, dir = e.pos - theo.pos, dist = heavy ? KNOCK_HEAVY_Q10 : KNOCK_LIGHT_Q10)    # stops at walls and at her body; never moves her
  if e.state in {WINDUP, LOCKED} and (not e.heavy_attack or heavy or weapon in {TYRE_IRON, ROPE}): cancel(e); stun(e, ENEMY_STAGGER_T)
  if e.tag == SEEKER: e.target = THEO; e.aggro_t = AGGRO_TIME_T; release_pursue(e)
  if on_hazard_stain(e.pos):
       if e.role in {BRUISER, BOSS}: stun(e, ENEMY_STAGGER_T); e.hp -= e.max_hp * HAZARD_BOSS_DMG
       else: kill(e); add_luc(LUC_HAZARD_KILL)                  # swallowed by the house
  if e.hp <= 0: kill(e)                                           # add_luc(LUC_KILL[role])

add_luc(n): theo.luc = min(LUC_MAX, theo.luc + n)
```

### 14.4 Enemy attack state machine

```text
assign_pursuit(sim):                       # deterministic: nearest to her by path distance, ties by id
  if pursue_cd > 0: pursue_cd -= 1; return
  while pursue_free > 0 and any LOITER enemy targeting SLEEPER:
     e = argmin(path_dist(e, sleeper), e.id); e.pursue = true; pursue_free -= 1; pursue_cd = PURSUE_COOLDOWN_T
release_pursue(e): if e.pursue: e.pursue = false; pursue_free += 1

target(e) = (e.tag == HUNTER or e.aggro_t > 0) ? THEO : SLEEPER   # Mirror You: HUNTER while path_dist(theo, sleeper) <= 4 m, else SLEEPER (05)
LOITER   (target SLEEPER, no pursue token): hold LOITER_DIST from her; if path_dist(theo) < LOITER_ENGAGE: attack Theo under ATTACK_TOKENS
PURSUE   (pursue token): path to her on the dream grid; Theo's circle and locked doors are walls; draws its want-line
         --within SHOVE_REACH (ranged: line to her clear for its aim time) & shove token & attack token--> WINDUP
HUNT     (target THEO): APPROACH Theo --token granted & in range--> WINDUP
WINDUP (t = max(round(windup * TELE_MULT * difficulty * first_seen), TELEGRAPH_FLOOR_T) + (radio ? ticks_to_next_beat(RADIO_BEAT) : 0)):
        each tick lock_dir = None; forecast uses live geometry
        at t == FORECAST_LOCK_T: lock_dir = push_dir(cls, attacker, target); state LOCKED
LOCKED --t == 0--> ACTIVE (contact test each tick against Theo's circle first, then her body; first contact queues on_attack_lands with lock_dir)
ACTIVE --t == 0--> RECOVER --t == 0--> PURSUE / LOITER / HUNT (tokens back after TOKEN_COOLDOWN)
any   --parried--> STUN ; --hush--> FROZEN (timer paused) ; --staggered (on_swing_hits)--> STUN, wind-up cancelled ; --hp<=0 or swallowed--> DEAD (release_pursue, add_luc by role)
aggro: while e.aggro_t > 0: e.aggro_t -= 1; at 0: target back to SLEEPER, state LOITER (it must win a pursue token again)

push_dir(cls, a, s):                 # s = the Sleeper for shoves (an attack on Theo has no push); house-frame 8-way Vec2i
  STRIKE: v = a.travel_line (tracking her)       SWEEP: v = a.right * sweep_side
  SLAM:   v = s.centre - a.slam_centre           THROWN: v = projectile.vel (beam: s.centre - a.source)
  GRAB:   v = a.pos - s.centre                   FALL: v = s.centre - a.shadow_centre
  d = snap8(register(v.xz, room_of(s)))
  return turn_active ? rot90cw(d) : d       # ch05 TURN modifier
```

### 14.5 Push, snap and forecast

```text
register(d, room):                         # quarter turn back to the house frame, then mirror
  repeat room.theta / 90 times: d = (d.z, -d.x)
  return room.mirror_x ? (-d.x, d.z) : d

snap8(d):                                  # integers only; K = DIAG_RATIO as 5206/10000
  ax, az = abs(d.x), abs(d.z)
  if ax == 0 and az == 0: return (0, 0)    # callers substitute view direction first
  if az*10000 > ax*5206 and ax*10000 > az*5206: return (sign(d.x), sign(d.z))
  return ax >= az ? (sign(d.x), 0) : (0, sign(d.z))

resolve_push(sim, s, dir, steps, heavy, dry_run=false) -> PushResult:
  if pillows(s.step): steps -= 1
  if wind(s.step) and dot(dir, wind(s.step)) > 0: steps += 1
  path = []; wet_used = false; sliding = false
  while steps > 0 or sliding:
     nxt = s.step + dir; e = edge(s.step, nxt)
     if diagonal(dir) and not (open(s.step + (dir.x,0)) and open(s.step + (0,dir.z))):
         alt = larger_axis(dir_source)        # the axis with the larger |d|
         if open(s.step + alt): nxt = s.step + alt; e = edge(s.step, nxt) else: return bump(path)
     if e is DROP: move s to e.landing; path.append(e.landing)
                   return rug(e.landing) ? CAUGHT(path) : END(LADDER_SLIP, path)
     if e in {DOOR, GUARD, BARRICADE, GATE}: return rattle(e, path, steps_left = steps)   # see below
     if blocked(nxt) or e is RAIL or other_sleeper_at(nxt): return bump(path)
     move s to nxt; path.append(nxt); steps -= 1
     if hazard(nxt): return END(hazard kind, path)
     if rug(nxt) or bed(nxt): return CAUGHT(path)
     if wet(nxt) and not wet_used: steps += 1; wet_used = true
     if ice(nxt): sliding = len(path) < SLIDE_MAX       # keeps going until an obstacle, rug or the cap
     elif sliding: sliding = false
     if soft_hazard(nxt): apply soft effect; return STOPPED(path)
  return MOVED(path)
  # unless dry_run: stir_points(STIR_STEP * len(path) + (heavy ? STIR_HEAVY : 0)); events.push(push path)

rattle(e, path, steps_left):               # noisy obstacles: doors, fireguards, barricades, stair gates
  unless dry_run:
     stir_points(STIR_BUMP)
     sim.stir.rattles[e.id] += 1
     if sim.stir.rattles[e.id] >= 2 and not radio_masks(e.room): stir_pip(cause = RATTLE)
     if e is BARRICADE and len(path) + steps_left >= 3: injure(BRUISE)
  return BUMPED(path, rattle = true)

forecast(sim) -> [Forecast]:               # pure: runs on copies, presentation and bots call it
  for each attack in WINDUP/LOCKED targeting the SLEEPER, soonest first (max 2 within 0.3 s):
     dir = attack.lock_dir or push_dir(attack.cls, live positions)
     yield { eta, locked, steps, result = resolve_push(copy(sleeper), dir, steps, dry_run=true) }
  if drift due within DRIFT_WARN: yield drift forecast (dotted)
  if nothing above: the nearest PURSUE enemy yields a faint 'closing' forecast (its class's direction from where it is now)
  rim_ticks = [bearing(theo, e) for e in enemies if e.pursue]          # ≤ WANT_LINE_MAX

notches(sim):                              # 8 dry runs per tick
  for dir in 8 directions: r = resolve_push(copy(sleeper), dir, 3, dry_run=true)
     notch[dir] = r.END ? RED : r.CAUGHT ? GOLD : (r.bump at step 1 ? GREY : NONE)
```

### 14.6 Sleeper, drift and Stir

```text
update_drift_drag_guide(sim):
  for s in sleepers:
     if s.guided_path: advance one step every GUIDE_STEP_T; continue          # calm household walk-back (ch03); no Stir
     period = DRIFT_PERIOD * (s.tethered ? 1 : UNTETHERED_DRIFT_MULT) * day_mods(s) * difficulty   # comfort, debt, sprain (ch03)
     if s.on_rug or s.anchor_t > 0: continue
     s.drift_t += 1
     if s.drift_t == period - DRIFT_WARN_T: events.push(STIRRING, s)
     if s.drift_t >= period: s.drift_t = 0; path = drift_path(house, s.step)
         # BFS over OPEN and closed-DOOR edges (a closed door costs one extra drift step), ladders down allowed,
         # no DROP edges, stops at hazards, tie order stairs/drops > water > fire > window > door
         if path: walk one step (no Stir)
  for each DRAG latcher or scheduled Drag: every DRAG_PERIOD: resolve_push toward its target, 1 step
  # leash: cut in v1.4 (enemies already go for her)

stir_points(n):
  sim.stir.current += n * difficulty_stir; sim.stir.calm_t = 0
  while sim.stir.current >= STIR_PIP: sim.stir.current = 0; stir_pip(cause = CLUSTER)    # she turns over

stir_pip(cause):                           # also called by house events (ch03 §8.1)
  sim.stir.pips += 1; events.push(STIR_PIP, cause)
  if sim.stir.pips >= STIR_PIPS (3, or 4 with Gentle stir): outcome = WOKE(cause)

update_stir(sim):
  sim.stir.calm_t += 1
  if sim.stir.calm_t > STIR_CALM_T: sim.stir.current = max(0, sim.stir.current - STIR_DECAY / 60)   # Q10 in code
  on CHIME: sim.stir.current = 0             # set pips stay all night
```

### 14.7 Night state machine

```text
INTRO -> HOUR(1): QUIET -> WAVE -> AFTERMATH -> CHIME(checkpoint: snapshot sim, nerve = max, current Stir = 0) -> HOUR(2) ... -> HOUR(n) -> DAWN
         n = 3 in Homes 1–2, 4 in Homes 3–7, 4/4/5 in Home 8 (04)
any -> ENDED(cause) -> FAILURE_CARD(replay last 240 ticks from the input log)
   -> TRY_AGAIN: restore the hour's checkpoint (luc, injuries, Stir pips and current), jump to its WAVE, same seed
   -> LET_MORNING_COME: ch03 Rest table (Rest 0 or 1, +1 sleep debt, fainter clue); not offered on climax nights
DAWN -> held lucidity // LUC_PIP -> Residue Weight for tomorrow (ch03, cap +2); luc = 0
```

### 14.8 Tests the build must pass

| Test | What it proves |
|---|---|
| `snap8` table: 360 integer directions → expected sectors; boundaries at 27.5° | snapping is exact and biased as specified |
| **`HitsOnTheoNeverMoveHer`**: over 10,000 seeded bot hours every step of her path has a cause in {shove, drift, drag, steer, call, guide}; none comes from an attack whose target was Theo or from knockback | the bodyguard rule's core promise |
| `ShoveThroughTheoLandsOnTheo` (Strike, Thrown, Grab, Sweep leading side, Fall shadow); `DodgeLetsShoveThrough`; `ParriedSlamLandsOnNoOne`; `TrayGuardsWiderLine` | body-block and parry geometry |
| `PursuerCapHolds` (never more than `PURSUERS` pursue tokens or `SHOVE_TOKENS` shove wind-ups); `TokenGoesToNearestLoiterer`; `AggroReturnsAfter3s` | targeting is deterministic and capped |
| `LightHitCancelsLightWindup`, `HeavyNeedsHeavy`; `KnockbackStopsAtHerBody`; `KnockOntoStainSwallows` (bruisers lose 25% instead) | intercept verbs |
| `register` with θ = 0/90/180/270 and mirror: snap(register(d)) == register(snap(d)) for all 8 directions | quarter turns never change which step is taken |
| Corner rule: diagonal into an L-wall falls back or bumps | no corner cutting |
| Rug, bed, wall, rail, drop (with and without rug), hazard, wet, ice slide (cap 4), soft hazard, pillows, wind, dormant other-Sleeper cases | each step outcome |
| Rattle: first rattle of an obstacle free, second sets a pip, radio masks it; barricade 3-push bruises | ch03's noise rules |
| Stir: three slams 4 s apart set exactly one pip; eight lunges 9 s apart set none; current pip empties at the chime, set pips persist | §7.4 arithmetic |
| **Forecast honesty**: for 10,000 seeded bot hours, the locked forecast equals the realised path for every landed hit | readability promise |
| Drift waits for locks: a drift due during a lock resolves the tick after impact | no surprise steps |
| Replay: the same input log gives the same state hash on Windows and Linux CI (EditMode and `dotnet test`) | determinism (09) |
| Bots per home: stand-still bot loses every night; **dodge-only bot** (dodges every attack, never blocks or stands in a line) loses ≥ 70% (it lets every shove through); **guard bot** (stands between her and the nearest pursuer, hits first, blocks) with no prep loses ≥ 50% by drift; guard + prep bot (rug on the drift path, one lock) clears ≥ 85% | the greybox findings, re-expressed for the bodyguard rule |
| Telegraph floor over 05's attack data at every difficulty | fairness |

---

## 15. The first five minutes of combat (Home 1, night 1)

*Rewritten for the bodyguard rule (v1.4). Chapter 12 §3 owns the exact on-screen text and rule cards; this table is the combat view of the same minutes.*

Setting from 01 and 04: Wren Ashby's house, 14 Gull Lane. Wren sleeps in the **single bed** (canon ruling 12). Beside it stands her old bunk bed, and the
**top bunk is the hazard**: asleep she climbs its ladder, so a shove onto the ladder (3 steps from her pillow, 04 §5.1) ends in a ladder slip. Night 1 has no
player prep (canon ruling 13); Jo's rug lies at the ladder foot as fixed dressing. Drift is off. Enemy: **Unsent** (paper bats, swarm, Seeker, Strike class), one pursuer, one token. Intensity 0–100.

| Time | Beat | Player does | Feels | Intensity |
|---|---|---|---|---|
| 0:00 | Lights out. The bedroom unfolds out of letters and grows ×2 around Theo. In the single bed a girl lies curled away, too long for it. A thread glows between Theo's hand and her chest | looks around; the Tether follows the eye | wonder, unease ("Why is she big?") | 10 |
| 0:25 | Ink runs down the page-wall by the window; paper crackles, unseen. The wardrobe counts, very quietly | turns toward the sound; an edge chevron hints the direction | ambiguity | 25 |
| 0:40 | One Unsent peels free, folds, flaps, and turns **not to Theo but to the girl**. A dashed ink want-line runs along the floor from it to her; her breath quickens. A rim tick appears on the ring at its bearing | steps toward the bed, or swings at it as it passes | "it's going for her" | 45 |
| 0:50 | It reaches her bedside and winds up, slow the first time (×1.3): three dry paper snaps; the ring's outline arrow points at the bunk ladder. **If it lands**: the giant girl shifts one step toward the ladder; chevrons flash; a thud from the ghost room; caption "[Wren murmurs · above left]". **If Theo hit it first**: it reels back 1.2 m, snaps round to face him, its want-line breaks. The Keeper taps the window: "Keep 'em off her, lad." | understands: *they want her; I am in the way* | "oh no", or "got you" | 55 |
| 1:10 | Second Unsent. The ring now shows a red notch (the ladder: "SLIPS, WAKES") and a gold one (the rug at its foot), and the arrow points into the red | stands in its line, or hits it as it closes | first deliberate choice | 60 |
| 1:30 | It dives into Theo instead of her: a dull thud on him, her breathing steady (intercept, +10). The third snap of the next one lines up with a white arc: a parry rings bright, the Unsent reels, half a diamond fills (+50) | blocks, parries, or takes the Nerve | competence | 65 |
| 1:50 | Aftermath: the Unsent are torn paper; quiet. The Tether sways; her breathing is audible | walks to the bed; sees the gold rug outline at the ladder foot | relief | 25 |
| 2:30 | **Chime.** A clock strikes; the page-walls turn over like a book (04's transformation). Checkpoint | | a breath | 15 |
| 2:40 | Hour 2, Quiet. Two Unsent hang in the corners (loiterers: no lines). Only one at a time will come for her | watches which one draws the line | reading the room | 30 |
| 3:20 | Wave: one comes for her from behind Theo: amber edge chevron, a rim tick at the bottom of the ring, a want-line across the floor behind him | turns, cuts across its line | decisions under pressure | 75 |
| 4:00 | The loiterer swoops at Theo (an attack on him: Nerve only, she doesn't move); while he turns to it, the pursuer reaches her and she slides to the end of the bed nearest the ladder. Brink: dangling arm, Tether orange | panics, then hits the pursuer away; lucidity has 1 full pip | near miss | 85 |
| 4:40 | "STEER [Q]" glows beside the full diamond for the first time. One pull on the thread: she shuffles back one step toward her pillow | spends the pip | rescue | 60 |
| 5:00 | Aftermath. Her murmur becomes a line from a letter (01): "...it is week twenty-three..." | listens | grief under horror | 20 |

No dead zones: every beat is a decision, a surprise or a feeling. The rule is taught by the first Unsent's choice of target: the want-line, the rim tick and her
quickening breath say "it wants her" before any text (ch12's rule card 1, "Keep them off her", follows the first shove that lands or the first one stopped). If a shove does take her onto
the ladder, the rug at its foot catches her (no wake): the house can save the night, which is the lesson the Waking Hour before night 2 builds on. Peek is taught on night 2 (canon ruling 14).

**Mastery:** after 1 minute, players know the nightmares want her and they can get in the way. After 1 hour: read the want-lines, body-block the one whose arrow is in the red,
hit first to pull a pursuer off her, parry the third beat, steer on purpose. After 10 hours: knocking a pursuer onto the stairwell stain (the house swallows it), hitting a pursuer
just before its lock so the next in line must start its approach again, Hush on a cluster at her bedside, the rope yank, banking pips for tomorrow's Weight, and an untaught one:
the **doorway hold**, keeping her in a room whose other door was locked by day and standing in the open doorway, so every pursuer must come through Theo.
(The v1.1 skills "shove-back" and "grab ferry" depended on hits on Theo moving her; they are retired.)

## 16. Break it

*Rewritten for the bodyguard rule (v1.4).*

| Exploit / optimiser's line | What stops it |
|---|---|
| **Turtle at her side**: stand on her and hold block | a block stops only shoves whose line passes through Theo; with 2–3 pursuers they come from several sides; slams and falls can't be blocked; every block costs Nerve; drift still runs |
| **Aggro kite**: hit every enemy once and run, so they all chase Theo | aggro lasts `AGGRO_TIME` (3 s), then each goes back for her; freed pursue tokens pass on within `PURSUE_COOLDOWN`; Fixated enemies never turn |
| **Kite far from her** | enemies don't follow Theo; they go for her. Running away leaves her alone, which is its own cost (the v1.1 leash is cut as redundant) |
| **Dodge everything** | i-frames protect only Theo; a shove he dodges goes through to her (`DodgeLetsShoveThrough`) |
| **Wall-park**: put the body against a wall so shoves bump | legal and clever, but every bump costs `STIR_BUMP`, a door or guard rattles (a pip from the second rattle), heavies cluster Stir, and drift walks her off the wall |
| **Door-park**: pin her against a shut door | the strongest version of wall-park, so it costs most: the second rattle of that door sets a whole pip; a radio masks it, which costs Weight by day |
| **Doorway hold**: keep her in a room with one open door and stand in it | legal and meant to be found (§15 mastery); countered by Thrown and Fall attacks (they ignore the doorway), grabbers and Cold Hands that rise inside the room, Redactions that move walls, and drift toward the room's own hazard |
| **Hazard farming**: knock everything onto the stairwell stain | works and is meant to; the stain sits next to the hazard, so the fight drifts toward where she is most at risk, and bruisers and bosses take only `HAZARD_BOSS_DMG` |
| **Parry mashing** | `PARRY_WHIFF_LOCK` |
| **Peek as a pause** | `PEEK_BUDGET`, the dream still runs at 40%, and Theo can't block while his eyes are shut (a pursuer gets a free run at her) |
| **Dash chaining** through everything | `DASH_COOLDOWN` > `DASH_IFRAMES`; and dashes don't protect her |
| **Last-instant step into the line** | allowed: the lock freezes where she goes, not whether the shove lands. That is the skill |
| **Steer spam** | pips are earned by fighting, `LUC_COOLDOWN`, and Steer refuses hazard steps and drop edges (so it can't be misused, only wasted) |
| **Lucidity farming** on weak enemies, or by stepping into shoves | spawns per hour are finite and scheduled; swarm kills pay 5; `LUC_INTERCEPT` pays only for shoves aimed at her, and each costs Nerve unless parried; Sanctuary pays at most 50 an hour |
| **Hoard lucidity for Residue** | Residue caps at +2 Weight; pips held are Steers not spent tonight |
| **Standing on dream furniture** enemies can't reach | every fight floor passes a reachability bot; enemies go for her anyway, and Thrown attackers exist from Home 2 |
| **Quit to menu before a loss** | resumes at the chime checkpoint, same as Try again: no gain |
| **Mooring rope + doorway hold** to yank every pursuer to Theo | the strongest line we know; counters are grabs and falls (the rope can't yank a shadow) and the rope's 0.50 s cooldown against 2–3 pursuers. Watch its pick rate (target ≤ 40%) |

---

## 17. Controls

![Mouse and keyboard on the left, gamepad on the right; every hold has a toggle](img/02_controls.jpg)

| Verb | Mouse + keyboard | Gamepad (Xbox; PlayStation glyphs auto-swap) |
|---|---|---|
| Move / look | WASD / mouse | LS / RS |
| Sprint | Shift (hold or toggle) | L3 (toggle by default) |
| Dash | Space | A |
| Swing / heavy | LMB tap / hold | RT tap / hold |
| Block / parry | RMB | LT |
| Peek | R (hold or toggle) | LB |
| Lucidity power / select | Q / 1–4 | RB / D-pad ← → |
| Swap weapon | mouse wheel or X | Y or D-pad ↑ |
| Interact | E | B |
| Journal | Tab | View, or D-pad ↓ |
| Pause | Esc | Menu |

Gamepad look: response curve with a 4% inner dead zone, aim slow-down `SWING_MAGNET`-assisted near telegraphing enemies, sensitivity and
inversion per axis. Optional quick-turn 180° on X. All bindings remappable, including mouse buttons 4–5. Bindings use Unity's Input System
action maps (`Dream`, `Day`, `UI`); the day layer's keys (ch03 §2.2) live in the `Day` map, so R means Peek at night and Read by day without conflict.

---

*No challenge to canon in v1.1: canon now includes Stir (ruling 4) and 8-way snapping (ruling 2), which v1.0 raised as challenges.*

## Decisions made

1. The dream is registered to the real house at ×2 (`REG_SCALE`) on 0.8 m steps; R is the room's quarter turn (0° by default) plus Home 6's mirror night; Sleeper-reachable rooms on a storey share one θ.
2. The Ghost Sleeper is drawn at exactly ×2 her real size (≈ 3.0–3.4 m), so the drawn body matches the steps the rules use.
3. Shove readability = Lull ring (primary; arrow = next shove on her, rim ticks = pursuers) + want-lines + ghost-lite + Tether + Peek + captioned body sounds. Wrist compass cut; picture-in-picture is an assist.
4. The player-facing rule is "keep them off her" (canon ruling 18), with "an arrow in the red is the one to stop"; notches are simulated, not authored.
5. Shove direction by attack class (strike, sweep, slam, thrown, grab, fall, drag), measured from the attacker to her; ch05's nine push rules map onto them; 8-way snap with `DIAG_RATIO` axis bias; integer maths.
6. Every shove locks `FORECAST_LOCK` before impact for every class; drift and drag wait for locks; forecast honesty, and "no hit on Theo moves her", are build tests.
7. Prep effects resolve inside the push: pillows −1, wind +1, wet +1, ice slide (cap 4), rattles on doors and guards (second rattle = a pip), drop edges, radio beat and +40 ms parry.
8. Verbs: move, sprint, dash, swing/heavy, block, parry, peek, four lucidity powers. No jump, stamina or combos.
9. Seven dream weapons from the canon homes (stick, drinks tray, reading lamp, tyre iron, mooring rope, police whistle, steel rule), found not upgraded, carry two, each changing a rule.
10. Lucidity in points (100 = 1 pip, max 300); parry 50, dodge 25, kills 5/10/15/20 by ch05 role; Steer, Anchor, Hush, Call; full pips at dawn become ch03 Residue.
11. **Stir is the one wake meter (3 pips)**: clustered hits fill the current pip (10 per step, +15 heavy, drains 4/s after 3 s calm); house noise adds whole pips; third pip wakes; set pips last the night.
12. One Sleeper in every home in v1; the two-Sleeper rules (pursuers go for the nearer one; the ring forecasts the tethered one) are specified, tested and dormant.
13. Failure follows 04, plus a 4 s overhead replay; Try again restores the hour's chime; Let morning come applies ch03's Rest table; 3 injuries in a home gives ch03's retry choice.
14. Camera: 90° FOV default, eye height by Theo's believed age, half bob, no roll, sliders for all motion, a reduced-motion preset; impact = hitstop + sound + kick.
15. Difficulty: three presets changeable any time, ten named assists; campaign scaling by tokens, telegraph multiplier, drift period and one twist per home.
16. Rules model: a Unity-free C# rules assembly, fixed 60 Hz ticks, Q10 integers, per-hour seed, pure forecast, tick order and tests as in §14.
17. **Bodyguard rule (v1.4):** Seeker / Fixated / Hunter targeting; `PURSUERS` 1/2/3 by home and one shove token (two from Home 7); intercepts by body-block (`THEO_RADIUS` 0.45 m), hit-stagger, knockback (1.2 / 3.0 m) and parry; dodges don't protect her; `AGGRO_TIME` 3 s; enemies knocked onto a hazard stain are swallowed (+10; bruisers and bosses −25%); want-lines and rim ticks show who is going for her; hits on Theo cost Nerve and add no Stir.

## Open questions

1. **Does ×2 feel right in the small homes?** Wren's terrace and Marta's flat have small rooms (9.6 m fight floors at best). Canon fixes ×2; recommendation: keep it and let 04 use Fold zones (ch03 §14.3) for extra fight space rather than changing the scale. Test in the Unity vertical slice (10).
2. **Does the ring hurt the horror?** Recommendation: ship it on by default with Minimal HUD (arrow and notches only) one click away; measure R1 with the minimal version, and if it scores ≥ 70%, make minimal the default on Night Terror.
3. **Is a whole pip for the second rattle too harsh?** It makes door-parking expensive, which is the intent. Recommendation: keep; if more than a third of pips in playtest come from rattles, make the *third* rattle the costly one instead.
4. **Two weapons or three?** Recommendation: two, so the swap is a decision; revisit if the Home 7 combine nights feel thin.
5. **Grabs and falls can never be parried, even with the steel rule.** Recommendation: keep it as a universal rule players can trust.
6. ~~**For 05:** adopt "lock 0.15 s before impact".~~ **Resolved:** ch05 v1.1 adopted it and canon ruling 12 binds it; ch05 §1.3's step overrides are adopted in §6.1 (`pushOverride`).
7. **For 01:** confirm the six home weapons (tray, reading lamp, tyre iron, mooring rope, police whistle, steel rule; plus the starter stick, seven in all) fit each house, and whether a later home should ever have two sleepers (switches on §7.2's dormant rules).
8. **Gold threads in the finale (01 open question 4):** one once-per-fight help per rested dreamer is a good fit (e.g. Mo's bell clears a wave, Wren's lantern catches one shove). Recommendation: spec them in v1.2 once Home 8's encounter (04, 05) is drafted.
9. **Is 3 s of aggro too strong?** If testers kite whole waves by tagging each enemy once, halve `AGGRO_TIME` to 1.5 s before touching `PURSUERS`. Recommendation: playtest at 3 s in Home 1 (one pursuer), where kiting can't matter yet, and measure in Home 2.
10. **Body-block width.** `THEO_RADIUS` 0.45 m makes a block a deliberate placement. If more than 1 in 5 testers call blocks "lucky" or "missed", widen to 0.6 m (never the tray's 1.6 m). Recommendation: keep 0.45 m and draw the attacker's locked line on the floor so the gap is visible.
11. **Does the PC build match §6.0?** The Unity build merged the bodyguard rule on the user's PC (branch `experiment/bodyguard`, not on GitHub at this pass). Recommendation: ch14 T17 reads its numbers into §12 where they were playtested, and reports any rule that differs as a challenge.
