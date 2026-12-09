# 05 · Bestiary and bosses

*SLEEPWALKER master development pack, chapter 05. Agrees with `00_CANON.md` v1.4 (ruling 18, the bodyguard rule). Homes, dreamers and nightmares follow chapter 01;
night placement follows chapter 04. Attack classes, Nerve, lucidity and Stir follow chapter 02. Telegraph sound tiers follow chapter 08.*

**What this chapter decides:** every nightmare enemy (29), presence and house event (3) and boss (8), what each one asks the player, its numbers,
how enemies combine, how they think, how the night director paces horror, and the rules that keep every enemy readable in first person in dim light.

**What other chapters own:** dreamers, Replays and Rest Beat words (01), attack classes, parry, dash, Nerve, lucidity and Stir values (02),
day prep items (03), which night each enemy appears in (04), art production (06, 07, 11), sound files (08), code (09).

> **Changes in v1.4: bodyguard rule (2026-12-10)**
> - **Nightmares go for the Sleeper** (canon ruling 18). Every enemy and boss is re-expressed as what it does to her when it reaches her, or how it threatens her from range
>   (beams and shots along a line to her, grabs that pull her, teeth that land beside her). Hits on Theo cost Nerve only and never move her.
> - **Targeting tags** for all 29 enemies: **Seeker** (goes for her; turns on Theo for 3 s when he hits it), **Fixated** (goes for her; ignores his hits for aggro), **Hunter** (goes for Theo; never shoves her),
>   and **Area** (threatens her where it lies). Each entry now has a **Guard** line: who it targets and how Theo intercepts it.
> - **Role table, index, combinations, the "always an escape" invariant, the brain (LOITER / PURSUE / HUNT) and the director** rewritten. The **push budget now caps shoves on her** (≤ 3 steps per 4 s);
>   the director also holds ch02's pursuit cap (`PURSUERS` 1/2/3 by home).
> - Questions and counters that relied on the retired rule ("turn so they dive from the hazard side", "look the safe way", "take the grab bath-side") replaced. Board Rubbers' fade, Flashbulbs' freeze and the Other Sleeper's hug now act on Theo.
> - Hero images predate v1.4; captions that describe the retired rule say so.

> **Changes in v1.1**
> - **Rosters now follow chapter 01's homes and canon's mechanic order.** Every enemy that ch01 names is adopted (Unsent, Crossings-Out, the Tab, Board Rubbers, the Register, Headlamps, the Deer, Wipers, Cold Hands, Flashbulbs, the Heroine, Redactions, Witnesses, the Duty, Silt, Drowned Lanterns, the Great Wet, the Walkers, the Tide).
> - **Good v1.0 designs moved to the best-fitting home:** Bills, Red Letter and the Final Notice to Mo; the Wardrobe to Wren; Tooth Rain and the Long Smile to Edith; Highbeams, Black Ice and the Oncoming to Gordon; Rising Damp and the Deep End to Marta; Mirror You and the Vanity to Frank. Where a ch01 enemy took over a v1.0 role, the mechanic moved with it (table in §3).
> - **Cut:** Under-the-Bed, the Applause, and the **Counting Game** with the two-Sleeper rules (ch01 gives no home two sleepers). **New boss:** B7 **The Gate** for Neville.
> - **Pushes now use ch02's attack classes**, snapped to **8 directions**, with the direction locked **0.15 s before impact** (not at wind-up start). The nine push names stay as the player-facing vocabulary (§1).
> - Damage is **Nerve** (Theo's health). Lucidity is in **pips** (ch02: kill light 0.15, kill heavy 0.5, parry 0.5). The **Stir** meter (3 pips) joins the director's limits. **Shade** enemies are named for ch02's lamp. Steps are 0.8 m real = 1.6 m dream.

## Decisions at a glance

| Decision | Value |
|---|---|
| Roster | **29 enemies** + **3 presences and house events** (the Last Orders bell, the Deer, the Great Wet) + **8 bosses**, one per home |
| Design rule | Every enemy is the dreamer's fear made wrong (ch01), and every enemy **threatens her in its own way** (reaches her, shoots along a line to her, lands beside her, pins Theo). A new enemy must change the right answer to guarding her, not just add HP |
| Targeting (v1.4) | Each enemy is a **Seeker**, **Fixated**, **Hunter** or **Area** threat (§2). At most `PURSUERS` (ch02: 1/2/3 by home) go for her at once; the rest loiter |
| Shove | Each attack has one **ch02 class** (Strike, Sweep, Slam, Thrown, Grab, Fall, Drag), which sets its default steps (what a landed shove does to her), Nerve damage (what it does to Theo if he intercepts or is its target) and direction rule. A few attacks override the steps (listed in §1.3) |
| Readable shove | Each pursuer draws a want-line to her; the forecast shows from the start of the wind-up; the direction (attacker → her) **locks 0.15 s before impact**, snapped to 8 ways with axis bias (ch02). Fall (Tooth Rain) lands beside her and shoves her away from the landing |
| Telegraphs | 0.45 s minimum for enemies; 0.9–2.0 s for heavy, area and boss attacks. A telegraph is never cancelled into a different attack |
| Roles | Swarm, bruiser, sniper, controller, area denial, mimic, and **blocker** (the Walkers). Each home brings **at least three roles** plus one boss |
| Horror pacing | One brain for all enemies; a **night director** spends pursue tokens and attack tokens (ch02: 1–3 by home), a **push budget** (≤ 3 shove steps on her in any 4 s) and a **Stir guard** |
| Look | Amber (#FFA23A, the tell colour, canon ruling 12) marks what hurts; eyes are 2 points of light, dim at rest; the telegraph glow ramps dim amber to hot. **Shade** enemies show only eyes and telegraph outside lamp light |
| Bosses | 3 phases each (100–66–33 %). Each phase changes the push question. Every boss leads into the home's **Replay and Rest Beat** (04 §1.2), not a kill. Home 8's last phase has no fail state |

![Bestiary I: the enemies of homes 1 to 4, and the Seepling, with Theo as scale](img/05_lineup_homes_1_4.jpg)
*Homes 1–4 (Wren, Mo, Edith, Gordon) and the Seepling. Theo is 1.50 m; the ruler is in metres. Role and home under each name. Amber marks the part that hurts (the tell).*

![Bestiary II: the enemies of homes 5 to 8](img/05_lineup_homes_5_8.jpg)
*Homes 5–8 (Marta, Frank, Neville, Ruth and Theo). FLOOR marks a home's floor rule rather than a body.*

---

## 1. The push rules (the core of every enemy)

Canon (v1.4, ruling 18): nightmares go for the Sleeper; a shove that **lands on her** moves her one step in its direction (attacker → her), heavy shoves further,
and the shove is readable before it lands. Hits on Theo cost Nerve and never move her. Chapter 02 sets **how** a shove resolves (class, direction, lock, 8-way snap, bumps, Stir)
and how Theo intercepts it (body-block, hit-stagger, knockback, parry). This chapter sets **which** shove each enemy uses and **whom** it goes for.
"Only nightmares push": dream hazards (a flood front, the Great Wet) cost Nerve, never steps (ch02).

### 1.1 Push names and ch02 classes

| Push name (what the player learns) | ch02 class | Default steps | Direction (on her) | Used by | How Theo stops it |
|---|---|---|---|---|---|
| **AWAY** | Strike, or Slam at close range | 1 (Slam 3) | attacker → her, along the attack's travel line | most enemies | stand in the line (body-block), or hit it before it reaches her |
| **PULL** | Grab | 2 | her → attacker | the Tab, Cold Hands | hit the reaching coil or hand during the wind-up; stand in the grab line (it takes Theo instead). Grabs can't be parried or blocked (ch02 §6.1, canon ruling 12) |
| **MOVE** | Fall | 1 | away from where the tooth lands beside her | Tooth Rain, the Long Smile | stand under the shadow and catch it |
| **BEAM** | Thrown | 1 | along the shot's line, from where it was fired to her | Red Letter, Highbeams, the Oncoming | stand in the line (parry reflects a shot), or break it with a door or furniture |
| **RADIAL** | Slam | 3 | out from the area's centre through her | Wardrobe, Final Notice stamp, the Gate's knock, Get Well Soon | interrupt with a heavy; parry from inside the ring |
| **WORLD** | Sweep | 1 | the drawn travel direction (stroke, blade, bar, trace) where it crosses her step | Crossings-Out, Wipers, Redactions, the Duty, Flatline | stand on her side of it where it crosses her (it stops on Theo), or keep her off its path |
| **DRAG** | Drag | 1 per `DRAG_PERIOD` | toward the nearest reachable hazard | the Walkers (at the door), Drag latchers | stand in the way; any hit removes a latcher |

### 1.2 Modifiers (never two live at once)

| Modifier | Effect | Source |
|---|---|---|
| **TURN** | every push rotated 90° clockwise for 5 s; a clock icon on the Tether shows the window | the Long Smile's chime (B3 phase 2) |
| **SLIDE** | on ice, the rest of a push becomes a slide to the next obstacle or rug (max 4 steps) | Black Ice (H4) |
| **WET +1** | a push that starts on a wet cell gets +1 step | Rising Damp (H5), wet floors, full chambers (H7), the Tide (H8), Seepling puddles |
| **SILT −1** | a push that would end on silt ends one step short; silt slows Theo 50% | Silt (H7) |
| **DEFER** | pushes are stored and land together later | the Final Notice (B2 phase 2) |

**Resolution order** (inputs to ch02's resolver, which is unchanged): class direction → lock at `FORECAST_LOCK` (0.15 s) → TURN if live → 8-way snap with axis bias
→ steps (class default, or the override) → the one live floor modifier (wet and ice on the same cell resolve as SLIDE) → walk the steps: rug, wall (bump, Stir), hazard checks.
Drift and Drag steps wait while any attack is locked (ch02), so a locked forecast is never wrong.

### 1.3 Step overrides (adopted by ch02 §6.1 as `pushOverride`)

Ch02 gives each class one default. These attacks need a different step count to ask their question: **Headlamps charge** (Strike → 2), **Highbeams** (Thrown → 2),
**the Heroine's stomp** (Slam → 2), **Redactions' crush** and **the Duty's truncheon** (Sweep → 2), **Get Well Soon** (Slam → 1), and boss signatures (listed per boss).
All other attacks use ch02's defaults.

![Telegraph timings and the nine push rules](img/05_telegraph_push_rules.jpg)
*Left: wind-up, active and recovery for the main attacks (from the stat lines below). The wind-up is the amber tell, ramping up to the 0.15 s lock and solid after it; the cyan tick opens the 0.20 s parry window. Right: the push names, each built on a ch02 class. (old push rule; image predates v1.4: its direction column is drawn from Theo, the table above is from the attacker to her.)*

---

## 2. Roles

| Role | Job in a fight (v1.4) | Targets | How Theo intercepts | Shape rule (§7) | Typical HP / speed | Lucidity on kill (ch02) | Counter habit it trains |
|---|---|---|---|---|---|---|---|
| **Swarm** | many small shoves from many angles at her; tests where Theo stands | her (Seeker) | meet them out from her; stand in the dive line; one swing kills | many small sharp shapes | 1–2 HP, fast | light, 0.15 pip | stop them before they reach her |
| **Bruiser** | one big telegraphed heavy shove on her; tests patience and timing | her (Seeker or Fixated) | heavy swing in the wind-up; parry from inside the ring; knock it back early | one big block | 4–9 HP, slow | heavy, 0.5 pip | interrupt, don't dodge |
| **Sniper** | shoots along a line to her, or pins Theo; tests where Theo stands relative to a fixed point | her along a line (Seeker), or Theo (Hunter) | stand in the line; break line of sight; kill the source | thin and tall, one bright point | 2–5 HP, static or relocating | light, 0.15 pip | stand in the line for her |
| **Controller** | changes the rules for a while (grabs her, roll calls, repossessions) | her (Fixated grabs) or the rules | hit the reaching part; stand in the grab line | round or coiled, with moving parts | 3–6 HP | heavy, 0.5 pip | kill it first, or adapt |
| **Area denial** | makes ground costly; shoves her when it crosses her step | wherever it lies (Area) | stand on her side of the sweep or under the shadow; keep her off its path | low and wide, on the floor | unkillable, or a small source with 2–4 HP | light, 0.15 pip (source only) | read the floor, keep her off it |
| **Mimic** | looks like something safe; hunts Theo, or traps him | Theo (Hunter), switching to her when he strays | stay close to her; check the Tether | a human or Sleeper outline with one thing wrong | 4–6 HP | heavy, 0.5 pip | check the Tether and the breath |
| **Blocker** | walks a goal and drags her toward it; never attacks; can't be hit | her (Fixated) | Theo's body is the only stop | a human outline in white, no amber | — | none | stand in the way |

A parry earns 0.5 pip whatever the attacker (ch02), so skill pays faster than killing in every role.

---

## 3. The enemies

Each entry: **fear** · look · movement · attacks (class, wind-up, Nerve, push) · **guard** (v1.4: whom it targets, what it does when it reaches her, how Theo intercepts) · **the question it asks** · counters · audio (ch08 tier + identity sound) · stat line.
Nerve is what an attack costs Theo when it lands on him (he is its target, or he intercepted it); push is what a landed shove does to her.
Nerve damage is at Home 1 level; ch02 adds `DMG_PER_HOME` per home. HP is in hockey-stick swings. Speeds are dream metres per second (Theo moves at 4.0 m/s, ch02).
Wind-ups are base values; ch02's per-home `TELE_MULT` scales them (H1 ×1.15) and never below the floor.

### Index

| # | Enemy | Role | Targets (v1.4) | Home | The question it asks | Took over from v1.0 |
|---|---|---|---|---|---|---|
| 1 | Unsent | swarm | her (Seeker) | 1 | Can you keep a swarm off her? | the Bill's teaching role |
| 2 | Crossings-Out | area denial | Area (nib seeks her) | 1 | Do you read the floor before it reaches her? | Unravel's yarn |
| 3 | The Wardrobe | bruiser | her (Fixated) | 1 | Can you stop a slam you can't block? | (greybox, kept) |
| 4 | Unpaid Bill | swarm | her (Seeker) | 2 | Can you clear them before they multiply? | (greybox, kept) |
| 5 | Red Letter | sniper | her, along a line (Seeker) | 2 | Where are you standing relative to that shelf? | |
| 6 | The Tab | controller | her (Fixated) | 2 | Can you cut the coil before it takes her? | Bailiff Coat |
| 7 | Tooth Rain | area denial | Area (lands beside her) | 3 | Will you stand under the tooth for her? | (greybox, kept) |
| 8 | Board Rubbers | swarm | her (Seeker) | 3 | Can you fight from memory of the house? | Lights-Out |
| 9 | The Register | controller | her (Seeker) | 3 | Answer it, or let it call? | Unanswered Phone |
| 10 | Highbeams | sniper | her, along a line (Seeker) | 4 | Will you stand in the light for her? | |
| 11 | Headlamps | bruiser | her (Seeker) | 4 | Can you make it hit you, or a wall, instead of her? | Dinner Guest |
| 12 | Wipers | area denial | Area | 4 | Can you read a rhythm and cross on the beat? | Flatline's rhythm (Flatline stays in H8) |
| 13 | Black Ice | area denial (floor) | Area (modifier) | 4 | Did you anchor before you fought? | |
| 14 | Cold Hands | controller · shade | her (Fixated) | 5 | Can you stand between the hand and the hole? | the Drain's pull |
| 15 | Flashbulbs | sniper | Theo (Hunter) | 5 | Can you look away at the right moment? | the Watchers' flash |
| 16 | The Heroine | bruiser | her (Seeker) | 5 | Will you fight in the wet, or move the fight? | the Waders |
| 17 | Rising Damp | area denial (floor) | Area (modifier) | 5 | Can you keep the fight dry? | |
| 18 | Mirror You | mimic | Theo (Hunter); her when he strays | 6 | Where were you a second ago? | |
| 19 | Witnesses | sniper · shade | Theo (Hunter); Point marks her | 6 | Can you fight unseen, and keep them off her? | the Watchers |
| 20 | Redactions | area denial | Area | 6 | Can you read a moving wall? | |
| 21 | The Duty | bruiser | her, on its beat (Fixated) | 6 | Can you stop what a parry can't? | |
| 22 | Silt | area denial (floor) | Area (modifier) | 7 | Can you fight slow, and keep your rugs clear? | |
| 23 | Drowned Lanterns | swarm | her (Seeker) | 7 | Will you break them, and hear the names? | |
| 24 | The Other Sleeper | mimic · shade | Theo (Hunter) | 7 | Which body is real? | (v1.0 H5, kept) |
| 25 | The Walkers | blocker | her (Fixated) | 8 | Will you stand in the way? | |
| 26 | The Tide | area denial (floor) | Area (modifier) | 8 | Can you hold a house that's filling? | |
| 27 | Flatline | area denial | Area | 8 | Can you cross on the beat? | |
| 28 | Get Well Soon | swarm | Theo (Hunter) | 8 | Can you turn a kind thing into a tool? | |
| 29 | Seepling | swarm | her (Seeker) | 2–8 | Will you let the small ones wear you down? | |
| P1 | The Last Orders bell | house event | her (scheduled Drag) | 2 | Can you plan around drift you can hear? | |
| P2 | The Deer | presence | none | 4 | Can you watch the thing that never attacks? | |
| P3 | The Great Wet | house event | Area | 7 | Can you time the water? | |

Content rule check: none of the 29 differ only in numbers. Each changes how it reaches her, what the floor does, what you can see, or where Theo must stand.
Unsent and Unpaid Bill share numbers but never share a home, and the Bill adds Interest.

### Home 1 · *The Unsent*: Wren Ashby (blame, being forgotten)

**1. Unsent** (swarm; the teaching enemy)
- **Fear:** the letters she wrote and never sent. **Look:** bats folded from lined paper in her blue handwriting, *Dear Theo* on a wing, two amber pin eyes.
- **Moves:** flaps in loose groups of 3–5 at 3.6 m/s, circles her bed at 2–4 m, dives in a straight line. Night 1 sends them one at a time.
- **Attack:** *Dive* · Strike · wind-up 0.45 s (wings fold back, a nib scratch) · 5 Nerve · push **1 AWAY**.
- **Guard (v1.4):** Seeker. A pursuing Unsent flies to her bedside and dives **at her**; a landed dive shoves her 1 AWAY along its line. Intercept: stand in the dive line (it hits Theo: 5 Nerve, or parry), or swing first (one swing kills; a swing in its wind-up cancels it).
- **Question:** can you keep a swarm off her? **Counters:** meet them out from her bed; stand in the line of the dive whose arrow is in the red; parry the dives that hit you for lucidity.
- **Audio:** light tier; paper flutter and a pen nib on approach.
- **Stat line:** HP 1 · 3.6 m/s · 5 Nerve · 0.45 s · 1 AWAY · kill 0.15 · tokens 0.5 each · Seeker.

**2. Crossings-Out** (area denial; takes over Unravel's yarn)
- **Fear:** words she couldn't bear to keep. **Look:** heavy black scribble, laid by a skating pen nib with an amber tip.
- **Moves:** the nib skates at 2.0 m/s, drawing **strokes** up to 4 m long (max 3 lines, each lasts 10 s). Each stroke shows a faint grey guide line first.
- **Effect:** an inked line is a **wall to Theo**: it closes routes and can cut him off from the Sleeper. It does not block the Sleeper, whose body is in the real house.
- **Attack:** *Stroke* · Sweep · wind-up 0.60 s (guide line, nib scratch) · 8 Nerve if Theo is on the line as it's drawn · push **1 WORLD** (the stroke's travel direction) if the stroke crosses her step.
- **Guard (v1.4):** Area; the nib seeks her and lays its guide lines across her step, and its strokes wall Theo off from her. Intercept: stand on the guide line where it meets her (the stroke stops on Theo: 8 Nerve, no step), rub out the crossing metre, or kill the nib first.
- **Question:** do you read the floor before it reaches her? **Counters:** one swing rubs out 1 m of a line; kill the nib (2 swings) and its lines fade in 2 s; keep a gap open between you and her.
- **Audio:** light tier; a fast scribble and a paper tear.
- **Stat line:** nib HP 2 · 2.0 m/s · 8 Nerve · 0.60 s · 1 WORLD · kill 0.15 · tokens 1.

**3. The Wardrobe** (bruiser; greybox, kept)
- **Fear:** where she hid after the crash, and the girl still counting inside. **Look:** her wardrobe on four insect legs, doors ajar on a row of teeth, amber light in the gap, a sleeve hanging out.
- **Moves:** 1.3 m/s, legs clicking, always toward her; leans over her before it slams. In H1 it is heard and glimpsed on nights 1–2 and fights as the boss on night 3 (B1). It returns in H8 with Adam's coat inside.
- **Attacks:** *Slam* · Slam · wind-up 0.90 s (doors gape, it rises, an amber ring marks 1.8 m) · 16 Nerve · push **3 RADIAL**.
  *Door shove* · Strike · close range (< 1.2 m) · wind-up 0.50 s · 5 Nerve · push **1 AWAY**.
- **Guard (v1.4):** Fixated: it wants the girl inside, so Theo's hits don't turn it. It lumbers to her bed and slams with her inside the ring (3 RADIAL, centre → her); the door shove is a close Strike at her. Intercept: a heavy swing in the slam's wind-up cancels it; a parry from inside the ring makes it land on no one; knock it back while it closes (1.3 m/s); a body-block stops the door shove. Dodging out of the ring saves only Theo.
- **Question:** can you stop a slam you can't block? **Counters:** heavy in the wind-up; parry from inside the ring; keep it off her with knockback; a rug between her and the ladder ends a multi-step shove; 6 swings.
- **Audio:** heavy tier (rumble under the floor); wood creak and a hanger rattle on every step; inside, a girl counting.
- **Stat line:** HP 6 · 1.3 m/s · 16 / 5 Nerve · 0.90 / 0.50 s · 3 RADIAL / 1 AWAY · kill 0.5 · tokens 2.

![First-person: the Wardrobe winds up its slam in Wren's room](img/05_hero_wardrobe.jpg)
*Home 1, Wren's room. The amber ring is the slam's reach (the tell, canon ruling 12); the white arrow on the ghost Sleeper points at the red stairwell, so circle before it lands. The teal thread is the held Tether. (old push rule; image predates v1.4: under the bodyguard rule the slam is stopped by a heavy swing or a parry from inside the ring, not by circling.)*

### Home 2 · *Last Orders*: Mo Pike (a debt that can't be paid)

**4. Unpaid Bill** (swarm; greybox, kept)
- **Fear:** the pile of post behind the bar. **Look:** a bill folded into a paper bat, red FINAL stamp, red total for a mouth, two amber pin eyes.
- **Moves:** flies in trios at 3.6 m/s from the letterbox and the till; circles her at 2–4 m; dives.
- **Attack:** *Dive* · Strike · wind-up 0.45 s · 5 Nerve · push **1 AWAY**.
- **Interest:** a Bill not killed within 8 s of arriving splits into two (max 6 alive). The split shows as a tearing seam 1 s before.
- **Guard (v1.4):** Seeker, as the Unsent: a pursuing Bill dives at her and shoves her 1 AWAY. Intercept: stand in the dive line; one swing kills. Interest makes ignoring them costly: a Bill left alive near her doubles.
- **Question:** can you clear them before they multiply? **Counters:** one swing; kill the oldest first (its seam glows); meet the trio on its way from the letterbox or the till, before it reaches her.
- **Audio:** light tier; a till's ka-ching and typewriter keys.
- **Stat line:** HP 1 · 3.6 m/s · 5 Nerve · 0.45 s · 1 AWAY · kill 0.15 · tokens 0.5 each (a trio costs 1).

**5. Red Letter** (sniper)
- **Fear:** the brewery's final demand. **Look:** an envelope on a shelf or optic; its seam glows red and a wax seal opens like an eye.
- **Moves:** static on shelves, optics and the letterbox. 1.2 s after firing it folds flat and slides to another perch (the next one is marked by a red drip).
- **Attack:** *Seal shot* · Thrown · wind-up 0.70 s (seam glows, a thin red **aim thread** to **her** chest) · wax seal at 9 m/s · 6 Nerve · push **1 BEAM** · range 14 m.
- **Guard (v1.4):** Seeker at range: its aim thread is its want-line. Intercept: stand in the thread (the seal hits Theo: 6 Nerve; a parry reflects it back at the shelf), or put furniture or a closed door on the line.
- **Question:** where are you standing relative to that shelf? **Counters:** stand in the thread; close a door across it; 2 swings on the shelf; the shot keeps its line, so stepping in late still works.
- **Audio:** light tier; a letterbox flap clack before each move.
- **Stat line:** HP 2 · static (relocates) · 6 Nerve · 0.70 s · 1 BEAM · kill 0.15 · tokens 1.

**6. The Tab** (controller; takes over the Bailiff Coat)
- **Fear:** what she owes, and what she's owed. **Look:** a till receipt that never ends, coiling through the rooms, with amber print and a roll at its root.
- **Moves:** its coil slides at 1.6 m/s; the roll stays put, the paper comes to you.
- **Attacks:** *Coil grab* · Grab · wind-up 0.80 s (the paper lifts and rattles, a grab line lights the floor to her) · reach 3 m · 10 Nerve · push **2 PULL** (her → the roll).
  *Tightens on stillness:* if Theo stands still within 3 m for 2 s, its next grab winds up in 0.65 s.
  *Repossess* · wind-up 1.5 s: it wraps a prepared rug or pillow in the dream, which stops working for 10 s.
- **Guard (v1.4):** Fixated: the coil comes for her whatever Theo hits. Intercept: hit the coil as it lifts (a hit cancels the grab's reach), or stand in the grab line (it wraps Theo: 10 Nerve, no step). Grabs can't be parried or blocked.
- **Question:** can you cut the coil before it takes her? **Counters:** hit the lifting coil; stand in the grab line; kill the roll (5 swings); keep moving, because the coil tightens on a Theo who stands still.
- **Audio:** grab tier (reversed glass swell); a printer's whirr that speeds up when you stop.
- **Stat line:** HP 5 (the roll) · 1.6 m/s · 10 Nerve · 0.80 s (0.65 s tightened) / 1.5 s · 2 PULL · kill 0.5 · tokens 1.

**P1. The Last Orders bell** (house event)
- A brass bell over the bar rings on its own about every 40 s. **Telegraph 1.5 s:** it shivers and hums. Each ring is **one extra drift step** toward the bar and the trapdoor, and pulls Theo's dream position 1 m the same way.
  It is drift made audible (ch01): it adds no Stir and no Nerve damage.
- **Counter:** Theo can catch the clapper during the shiver (hold interact 1 s, rooted and open to hits) to stop one ring. That is the move the Rest Beat asks for at the end.

![First-person: Unpaid Bills dive down the bar while the Red Letter aims from a shelf](img/05_hero_bills.jpg)
*Home 2, The Heron. Bills come from the bar end, so taking a Bill hit shoves Mo's Sleeper away from the back stairs (white arrow). (old push rule; image predates v1.4: Bills now dive at Mo herself, and the Letter's thread runs to her.)*

### Home 3 · *Chalk*: Edith Saltonstall (losing her mind, not being believed)

**7. Tooth Rain** (area denial; greybox, kept; the home's new thing)
- **Fear:** the oldest dream of falling apart. **Look:** old teeth with roots falling from the ceiling; an amber ring shadow where each will land.
- **Attack:** *Shadow* · Fall · wind-up 1.00 s · radius 0.6 m · 6 Nerve · push **1 MOVE**: a cloud drops its shadows **beside her** (within one step of her body, never centred on her); a tooth that lands shoves her 1 step away from the landing.
- **Guard (v1.4):** Area. Intercept: stand under the shadow and catch the tooth (6 Nerve, no step; falls can't be parried). The shadow's offset from her is the forecast: the ring shows which way it would send her.
- **Question:** will you stand under the tooth for her? **Counters:** catch the shadow whose arrow is in the red; let the safe ones fall; Anchor or Steer before a heavy cloud. Rain can't be killed.
- **Audio:** area tier; a click like teeth on a china plate, then a tap on landing.
- **Stat line:** unkillable · one shadow every 3 s per active cloud · 6 Nerve · 1.00 s · 1 MOVE (beside her) · kill 0 · tokens 0.5 per shadow · Area.

**8. Board Rubbers** (swarm; takes over Lights-Out)
- **Fear:** words wiping themselves away. **Look:** felt blackboard erasers with wooden backs and amber pin eyes, hopping in puffs of chalk.
- **Moves:** hop in pairs at 3.0 m/s.
- **Attack:** *Bump* · Strike · wind-up 0.50 s · 5 Nerve · push **1 AWAY**. A bump that lands **on Theo** (an intercept, or while it is aggro'd on him) makes **the ghost house within 3 m fade for 4 s**: Theo briefly "forgets" the house.
- **Guard (v1.4):** Seeker: pairs hop to her and bump her 1 AWAY. Intercepting one by body-block costs the house's memory for 4 s, so a swing first is the better stop.
  It **never** hides the Tether, the push forecast or a telegraph (§7 rule 1). This is the "wipe" ch01 asks for; ch02 confirms the exact layer.
- **Question:** can you fight from memory of the house? **Counters:** swing before they reach her (one swing kills); peek (eyes shut always shows the real house); keep the room's landmark in view.
- **Audio:** light tier; a soft felt thud and a chalk-dust sigh.
- **Stat line:** HP 1 · 3.0 m/s · 5 Nerve · 0.50 s · 1 AWAY · kill 0.15 · tokens 0.5 each · info-denier.

**9. The Register** (controller; takes over the Unanswered Phone)
- **Fear:** a name called and no one answering. **Look:** an open register on a tall lectern-legged desk, a dip pen for a neck, two amber eyes under the lid.
- **Moves:** 1.0 m/s, scraping; it stops to call.
- **Attacks:** *Roll call* · every 20 s · telegraph 1.2 s (the book snaps open, a breath in): it calls names. When it calls the Sleeper's (*Edith Saltonstall*), the **drift period halves for 10 s**,
  unless Theo answers **"Present"** by holding interact for 1.5 s within 4 m (rooted, open to hits). Once on night 2 it calls *Theo Marsh*: that name can't be answered (the voice won't come), and the drift halves anyway.
  *Ruler* · Sweep · wind-up 0.65 s · 8 Nerve · push **1 WORLD** (sideways, the way the raised arm shows).
- **Guard (v1.4):** Seeker: it scrapes to her bedside to call; its Ruler sweeps her sideways (1 WORLD) if she is in reach, Theo if he is. Intercept: stand on the ruler's leading side between the arm and her. Answering roots Theo within 4 m of the Register, away from her.
- **Question:** answer it, or let it call? **Counters:** answer between Tooth Rain clouds (rooted, you can't catch a tooth); or kill it (6 swings).
- **Audio:** area tier for the call; a dry old voice and a nib scratching names.
- **Stat line:** HP 6 · 1.0 m/s · 8 Nerve · 1.2 s (call) / 0.65 s (ruler) · drift ×2 for 10 s / 1 WORLD · kill 0.5 · tokens 1.

### Home 4 · *A Deer on the Road*: Gordon Dace (the road, his own lie)

**10. Highbeams** (sniper)
- **Fear:** the car coming out of the dark. **Look:** two headlamps in a car-shaped absence at the end of the longest road-corridor; fog and snow lit in their cone.
- **Moves:** static at a lane's end; relocates to another lane's end when the hour chimes.
- **Attack:** *Lock-on* · Thrown (light) · wind-up 1.00 s (beams narrow onto **her**, an engine revs, tyres hiss) · 10 Nerve · push **2 BEAM** along the light (override).
- **Guard (v1.4):** Seeker at range: the light is its want-line. Intercept: stand in the beam between the lamps and her (10 Nerve; a parry in the white window takes none).
- **Question:** will you stand in the light for her? **Counters:** stand in the beam; close a door across it; **blinds** shut by day (new prep, ch03) make that window a wall to the beam; strike the lamps (5 swings).
- **Audio:** heavy tier; an engine rising under an inhale.
- **Stat line:** HP 5 · static · 10 Nerve · 1.00 s · 2 BEAM · kill 0.15 · tokens 2.

**11. Headlamps** (bruiser; takes over the Dinner Guest)
- **Fear:** headlights in your mirror that won't drop back. **Look:** a pair of lights in a bank of fog with a dark grille between them; the fog is the body.
- **Moves:** 2–4 drift in from the fog at 1.2 m/s; each then charges.
- **Attack:** *Charge* · Strike · wind-up 0.70 s (the lights flare and dip, a horn swells) · straight line 6 m at 8 m/s **at her** · 12 Nerve · push **2 AWAY** (override). Standing in their lights for 1 s **dazzles** Theo (0.3 s blur; never the Tether).
  If a charge hits a wall it is **stunned for 2 s** (double damage).
- **Guard (v1.4):** Seeker. Intercept: stand in the charge line (it stops on Theo: 12 Nerve, or parry), or hit it first so it turns on Theo for 3 s, then stand in front of a wall and sidestep at the flare.
- **Question:** can you make it hit you, or a wall, instead of her? **Counters:** body-block the charge; turn it on you, then use a wall for a stun chain; 4 swings.
- **Audio:** heavy tier; tyres on wet road and a horn that bends.
- **Stat line:** HP 4 · 1.2 m/s (8 m/s charge) · 12 Nerve · 0.70 s · 2 AWAY · kill 0.5 · tokens 2 · info-denier (dazzle).

**12. Wipers** (area denial)
- **Fear:** the windscreen you can't see through. **Look:** a pair of giant wiper blades on a motor hub set in a wall, rubber edges glowing amber.
- **Effect:** every 6 s the blades sweep a sector (radius 4 m, 150°). **Telegraph 1.0 s:** the motor whines and the blades lift.
- **Attack:** *Sweep* · Sweep · 8 Nerve · push **1 WORLD** (the blade's travel direction, tangent to its arc) if the sector holds her step.
- **Guard (v1.4):** Area. Intercept: stand on the blade's leading side between it and her (the blade stops on Theo: 8 Nerve, or parry); better, keep her out of the sector (Steer, Call, a rug outside it).
- **Question:** can you read a rhythm and cross on the beat? **Counters:** cross in the 1.5 s rest after each sweep; stand near the hub (the blade's root misses); kill the hub (4 swings, only in the rest).
- **Audio:** area tier; a squeak-thunk beat.
- **Stat line:** hub HP 4 · static · 8 Nerve · 1.0 s · 1 WORLD · kill 0.15 · tokens 1 per sweep.

**13. Black Ice** (area denial: the home's floor rule)
- **Fear:** losing the car. **Look:** glassy black frost over road-floor with white crack lines and cat's-eyes beneath.
- **Effect:** while the Sleeper's cell is iced, any shove that lands on her becomes a **SLIDE** to the next wall, furniture or rug (max 4 steps). Theo slides too when dashing (+50% distance).
  On night 3 (04) a push of 2+ cracks the ice to slush: no slide, Theo wades at 60%.
- **Question:** did you anchor before you fought? **Counters:** rugs end slides; Anchor; fight off the ice; the lamp's light melts a 0.5 m circle per swing.
- **Audio:** a high creak under every step; no telegraph (a floor, not an attack).
- **Stat line:** unkillable (melted) · grows 0.2 m/s to 4 m · no damage · SLIDE (max 4) · tokens 0 · modifier.

**P2. The Deer** (presence)
- A white stag with **a woman's bare feet**. It never attacks and can't be hurt. It runs. It is Gordon's lie: cornered, never killed (ch01).
- **What it does in a fight:** while it stands in a Highbeams' light, that Highbeams tracks **the Deer, not her** (a breather and a lure). It runs toward the front door, so its route shows where the beams will swing next.
- **Mercy rule:** it never crosses between Theo and the Sleeper, and a beam it draws never sweeps over the Sleeper without the normal 1.0 s wind-up.
- **Audio:** no tier (it never attacks); hooves on ice, then bare footsteps, then silence.

![First-person: Highbeams lock on down a road-corridor over Black Ice](img/05_hero_highbeams.jpg)
*Home 4, Gordon's house. On ice the 2-step BEAM push becomes a slide (two arrows) until the Sleeper hits something. The director allows this pair only in Home 4, with a rug or wall within 4 steps behind (§5).*

### Home 5 · *Six Minutes*: Marta Kowal (being a false hero, going under)

**14. Cold Hands** (controller · shade; takes over the Drain's pull)
- **Fear:** the water that takes hold. **Look:** grey-blue hands on long wrists that rise through the floor; outside lamp light only the knuckles and two amber nail-glints show.
- **Moves:** rise from floor cells that are nearer the bath than Theo, at least 3 steps from it (spawn rule, §5).
- **Attack:** *Knock, then grab* · telegraph: three knocks under a floorboard (1.2 s, the board bulges) · then Grab · wind-up 0.80 s · 10 Nerve · push **2 PULL** (toward the hand, so toward the hole).
- **Guard (v1.4):** Fixated: hands rise near her (never with the bath within 3 steps behind them, §5) and grab **her** toward the hole. Intercept: hit the hand during the knocks or the reach (a hit cancels the grab), or stand in the grab line between the hand and her (it takes Theo: 10 Nerve, no step).
- **Question:** can you stand between the hand and the hole? **Counters:** hit the hand while it knocks; stand in the grab line; light it with the lamp (full body shows, wind-up 15% slower); 3 swings.
- **Audio:** grab tier; knocks from under the floor, wet fingers on wood.
- **Stat line:** HP 3 per hand · rises in place · 10 Nerve · 1.2 + 0.80 s · 2 PULL · kill 0.5 · tokens 1 · shade · grab.

**15. Flashbulbs** (sniper; takes over the Watchers' flash)
- **Fear:** the photographers at the medal ceremony. **Look:** tall pale press figures made of light, each holding up a flash on a stalk.
- **Moves:** static at the edges of the room; relocate after each flash.
- **Attack:** *Flash* · Thrown (light) · wind-up 0.90 s (the bulb whines up, the figure raises the flash) · 6 Nerve to Theo · no shove · and Theo **freezes for 0.4 s unless he is looking more than 60° away** at the flash.
- **Guard (v1.4):** Hunter: it flashes Theo, never her. The danger is the freeze: 0.4 s rooted while a pursuer reaches her (§5 bans a flash while a pursuer is close to her).
- **Question:** can you look away at the right moment? **Counters:** turn your head at the whine; put a door or the Heroine between you; 2 swings.
- **Audio:** light tier; the rising whine of an old flash charging, a pop.
- **Stat line:** HP 2 · static (relocates) · 6 Nerve · 0.90 s · freeze 0.4 s (Theo) · kill 0.15 · tokens 1 · Hunter.

**16. The Heroine** (bruiser; takes over the Waders)
- **Fear:** the statue the town made of her. **Look:** a tall gold-foil statue of Marta on a little plinth, walking heavily, chin up, **never looking down**; the medal on her chest glows amber.
- **Moves:** 1.4 m/s; she can't see Theo within 1 m in front of her (she steps back first).
- **Attack:** *Stomp* · Slam · wind-up 1.00 s (she lifts her plinth, foil crackles) · radius 2.0 m · 16 Nerve · push **2 RADIAL** (override) · leaves a **wet patch** (WET +1) for 8 s.
- **Guard (v1.4):** Seeker: she walks to the Sleeper and stomps with her inside the 2 m ring (2 RADIAL). Intercept: stand within 1 m in front of her (she can't see Theo there, so she steps back instead of stomping: a body-block for a bruiser); a heavy in the wind-up cancels the stomp; a parry from inside the ring. Hitting her turns her on Theo for 3 s: lead her off her wet patches then.
- **Question:** will you fight in the wet, or move the fight? **Counters:** strike the medal (double damage); get close where she can't see you; turn her on you and lead her away from the Sleeper's wet patches; 7 swings.
- **Audio:** heavy tier; a hollow metal clang each step and foil crackle.
- **Stat line:** HP 7 · 1.4 m/s · 16 Nerve · 1.00 s · 2 RADIAL + wet patch · kill 0.5 · tokens 2.

**17. Rising Damp** (area denial: the home's floor rule)
- **Fear:** the lake getting in. **Look:** a dark stain climbing a wall and spreading over the floor, beading, with two teal eyes surfacing.
- **Effect:** spreads at 0.3 m/s to a patch up to 3 m across. Theo takes 2 Nerve/s inside (a dream hazard: Nerve, never steps). Shoves on her starting on it get **WET +1**. It spawns Seeplings (1 every 10 s, max 2).
- **Counters:** each swing dries a 0.5 m circle; fight elsewhere; **towels** at a door and the **stopcock** (new prep, ch03) stop it reaching a room.
- **Stat line:** unkillable (dried) · 0.3 m/s · 2 Nerve/s · no telegraph · WET +1 · tokens 0 · modifier.

### Home 6 · *The Report*: Frank Ibbotson (that his kindness was a crime)

**18. Mirror You** (mimic; the home's new thing)
- **Fear:** seeing yourself as others see you. **Look:** Theo in black cracked glass, violet light in the cracks, eyes like two lit pinholes.
- **Moves:** steps out of the one-way glass and repeats Theo's inputs **1.0 s late**.
- **Attack:** its swing lands where Theo stood 1.0 s ago · Strike (ch02) · 5 Nerve. Its swings hurt other enemies too.
- **Guard (v1.4):** Hunter while Theo stays within 4 m of her (path distance). When he strays farther, it walks his path toward her 1.0 s late and swings at her: a Strike, 1 AWAY. It is "you, not being there" (ch01), so staying near her is its counter.
- **Question:** where were you a second ago? **Counters:** stay within 4 m of her; bait it into other enemies or a Redaction; strike it while it replays a dash (0.4 s recovery); 6 swings.
- **Audio:** light tier; Theo's own swing played back through glass; footsteps one beat late.
- **Stat line:** HP 6 · Theo's speed · 5 Nerve · telegraph = your own swing 1.0 s earlier · 1 AWAY (only on her, when Theo strays) · kill 0.5 · tokens 1 · Hunter.

**19. Witnesses** (sniper · shade; takes over the Watchers)
- **Fear:** people who saw, and say nothing. **Look:** blank grey figures behind frosted glass panels; outside lamp light only the panel, an amber eye-glint and the pointing arm show.
- **Moves:** static in their panels, 2–3 a room.
- **Attacks:** *Gaze* · Thrown (light) · after Theo is in a panel's line of sight for 1.2 s (a shutter wind) · 6 Nerve to Theo · no shove.
  *Point* · every 12 s one Witness points at the Sleeper for 4 s (arm out, a whistle): for those 4 s the pursuit cap rises by 1 and every pursuer approaches her from the side opposite her nearest hazard, so their arrows point into the red. The Duty ignores it.
- **Guard (v1.4):** Hunter: the gaze pins Theo; the Point is how it hurts her. Intercept: break the panel during a Point, or stand on the red side of her and take the rush.
- **Question:** can you fight unseen, and keep them off her? **Counters:** break line of sight; strike the glass (2 swings) to turn the panel dark for good; the lamp shows the figure and slows its gaze 15%.
- **Audio:** light tier; a shutter wind; a whispering crowd that hushes when you're seen.
- **Stat line:** HP 2 · static · 6 Nerve · 1.2 s · no shove (Point: +1 pursuer for 4 s) · kill 0.15 · tokens 1 · shade · Hunter.

**20. Redactions** (area denial)
- **Fear:** the true report, blacked out. **Look:** thick black bars, ceiling-high, sliding through the station along tracks scored in the floor.
- **Moves:** each bar slides 3–5 m along its track at 2.5 m/s, then rests 3 s. They are moving walls: they block Theo and enemies.
- **Attack:** *Crush* · Sweep · telegraph 1.0 s (the bar judders, its track glows) · if the bar's path crosses her step it shoves her **2 WORLD** (the bar's travel; override); Theo caught between the bar and a wall takes 12 Nerve. Otherwise it shoves Theo aside without damage.
- **Guard (v1.4):** Area. Its moving walls also cut pursuers' routes to her. Intercept: stand in its path in front of her and strike the leading edge to hold it 1.5 s.
- **Question:** can you read a moving wall? **Counters:** read the track; strike the leading edge to hold it 1.5 s; lure Mirror You into its path. Unkillable.
- **Audio:** area tier; a marker pen's squeak stretched long, then a filing-cabinet slam.
- **Stat line:** unkillable · 2.5 m/s · 12 Nerve · 1.0 s · 2 WORLD · kill 0 · tokens 1 per slide.

**21. The Duty** (bruiser)
- **Fear:** procedure, which doesn't care why. **Look:** an empty police uniform, huge, helmet over nothing, two amber points where the eyes would be; it speaks in his old station sergeant's voice.
- **Moves:** walks a **fixed beat** (its route shows as boot-prints on the floor) at 1.1 m/s and **doesn't stop**.
- **Attack:** *Truncheon* · Sweep · wind-up 0.90 s (it quotes procedure: "I must ask you to...") · 12 Nerve · push **2 WORLD** (sideways; override).
  **A parry doesn't stagger it**: it takes the parry (no shove, no damage to Theo) and walks on. **Locked doors stop it**: it turns back on its beat.
- **Guard (v1.4):** Fixated on its beat: it never chases her, but when its beat passes within reach of her it swings the truncheon at her (2 WORLD, sideways). Intercept: stand on the truncheon's leading side between it and her as it passes (12 Nerve, or a parry that it shrugs off), or lock a door on its beat by day.
- **Question:** can you stop what a parry can't? **Counters:** lock a door on its beat by day; Steer or Call her off its beat; get behind it (it takes damage only on the back seam); 9 swings.
- **Audio:** heavy tier; slow boots, keys, and the voice.
- **Stat line:** HP 9 (back only) · 1.1 m/s · 12 Nerve · 0.90 s · 2 WORLD · kill 0.5 · tokens 2.

### Home 7 · *The Sluice*: Neville Crane (the water coming in)

**22. Silt** (area denial: the home's floor rule)
- **Fear:** what the water leaves behind. **Look:** crawling grey-brown mud with stones and a lost glove in it, a faint amber sheen where it is moving.
- **Effect:** creeps from weeping walls in full chambers at 0.2 m/s. Theo moves at **50%** in it (slow to reach her). A shove that would end on silt ends one step short (**SILT −1**).
  If the Sleeper lies on silt for 20 s, Stir rises by one bump. A rug under silt for 10 s is **buried** and stops working until dug out (one swing).
- **Question:** can you fight slow, and keep your rugs clear? **Counters:** drain the chamber (04's gate deal); dig rugs out; fight on dry chambers.
- **Stat line:** unkillable · 0.2 m/s · no damage · SILT −1 · Theo 50% · tokens 0 · modifier.

**23. Drowned Lanterns** (swarm)
- **Fear:** three hundred years of names, with nowhere to go. **Look:** soaked, sunken paper lanterns glowing black-green, a name half-legible on each.
- **Moves:** float in fives at 2.0 m/s, only in full chambers.
- **Attack:** *Bump* · Strike · wind-up 0.50 s · 5 Nerve · push **1 AWAY**. When broken it releases a whispered **name** from a past Lantern Night (ch01's list; a few matter: Carol Crane, Ivor Pike, DAD).
- **Guard (v1.4):** Seeker: they float to her and bump her 1 AWAY. Intercept: one swing; hold the doorway of a full chamber so they can't reach her room.
- **Question:** will you break them, and hear the names? **Counters:** one swing; fight them in the doorway of a full chamber so they can't follow you out.
- **Audio:** light tier; wet paper and a candle gutter; the names.
- **Stat line:** HP 1 · 2.0 m/s · 5 Nerve · 0.50 s · 1 AWAY · kill 0.15 · tokens 0.5 each.

**24. The Other Sleeper** (mimic · shade)
- **Fear:** the version of himself that went under with his mother. **Look:** a cold copy of Neville asleep in one of the dealt beds: it glows like a Sleeper but **cold blue**, breathes a little off rhythm, has **no Tether** and no forecast arrow.
  Outside lamp light the cold tint is faint; in it, it is plain.
- **Moves:** lies still; moves bed only when unseen.
- **Attacks:** *Drink*: a lucidity power cast while Theo's crosshair is on it is spent on it (it twitches and drinks the pip).
  *Hold* · within 1.5 m of Theo it sits up and hugs him · wind-up 0.70 s (it stops breathing, the sheet lifts) · 0 Nerve · holds Theo 2 s (grab: no parry, no block).
- **Guard (v1.4):** Hunter: it never touches the real Neville. Its hug roots Theo for 2 s while pursuers reach her, which is its whole threat.
- **Question:** which body is real? **Counters:** follow the Tether; listen for the real breath (ch08); light it; strike first (4 swings) and it sighs away; dash out of the hug's wind-up.
- **Audio:** grab tier; breath out of sync; a whisper of the wrong name.
- **Stat line:** HP 4 · 0 / 2.0 m/s unseen · 0 Nerve · 0.70 s · holds Theo 2 s · kill 0.5 · tokens 1 · shade · grab · Hunter.

**P3. The Great Wet** (house event)
- A timed surge once a night (04 sets the hour). **Warning 2.0 s:** the gate knocks three times and the gauges spin. Then the dream's ground floor floods for one dream hour:
  Theo wades at 70%, and every full chamber makes its real room **wet (+1)**. The surge front costs 6 Nerve if it catches Theo (a dream hazard: never steps).

### Home 8 · *Home*: Ruth Marsh, then Theo (letting go)

**25. The Walkers** (blocker)
- **Fear:** that she walked, and will again. **Look:** copies of Ruth in white nightdresses, barefoot, eyes shut. No amber: they never attack. In Part 2 they wear Theo's school uniform.
- **Moves:** sleepwalk toward the front door (Part 2: the window, the lift, the stairwell) at 0.9 m/s, 2–4 at a time.
- **Effect:** they can't be hit. **Theo's body stops them:** a Walker that meets him stops and sways, then tries to step round after 3 s unless a wall or another Walker blocks that side.
  A Walker that reaches the door **drags** the Sleeper **1 step** toward it (Drag class) and fades, to rise again at the stairs 8 s later.
- **Guard (v1.4):** Fixated blockers: the purest form of the rule. Theo's body is the only stop.
- **Question:** will you stand in the way? **Counters:** stand in doorways; herd two into one gap; keep fights near the hall.
- **Audio:** no tier; bare feet on boards, slow breath; the latch rattles as one nears it.
- **Stat line:** untouchable · 0.9 m/s · 0 Nerve · 1 DRAG at the door · kill — · tokens 0.5 each walking.

**26. The Tide** (area denial: the home's floor rule)
- **Fear:** the black water on the Causeway. **Look:** black water rising up the road and under the door, a faint amber line on its surface.
- **Effect:** 3 levels. Level 1: flooded cells are **WET +1** for shoves on her. Level 2: also Theo wades at 70%. Level 3: also Walkers move 50% faster through it. It rises one level per 60 s of wave and ebbs one at each chime.
- **Counters:** fight upstairs while it's high; keep the Sleeper off flooded cells; it never adds more than +1.
- **Stat line:** unkillable · 3 levels · no damage below level 3 (2 Nerve/s at level 3) · WET +1 · tokens 0 · modifier.

**27. Flatline** (area denial)
- **Fear:** the beep stopping. **Look:** a green monitor trace running across the floor wall to wall, with one tall spike travelling along it; a monitor on a stand watches.
- **Effect:** every 8 s the spike crosses the room; the beep speeds up 1.5 s before.
- **Attack:** *Spike* · Sweep · 8 Nerve · push **1 WORLD** (the trace's travel direction) if the spike crosses her step.
- **Guard (v1.4):** Area. Intercept: stand on the trace in front of her as the spike comes (8 Nerve, or parry on the beep).
- **Question:** can you cross on the beat? **Counters:** dash through the flat part; stand where the trace bends; catch the spike before it reaches her.
- **Audio:** area tier; the monitor beep is the telegraph; a flat tone if it hits.
- **Stat line:** unkillable · spike 3 m/s · 8 Nerve · 1.5 s · 1 WORLD · kill 0 · tokens 1 per crossing.

**28. Get Well Soon** (swarm)
- **Fear:** cheerful words that can't help. **Look:** three sagging balloons with faded print, two amber dots drawn as eyes, strings trailing to nothing.
- **Moves:** drift toward Theo at 1.2 m/s in threes.
- **Attack:** *Pop*: when hit, or after 6 s within 1.5 m of Theo · Slam · 3 Nerve to everything within 1.5 m · push **1 RADIAL** (override) on her only if she is within 1.5 m. Pops knock other enemies back 3 m (onto a hazard stain, they are swallowed: ch02 §6.0).
- **Guard (v1.4):** Hunter: they drift to Theo, so he decides where they burst. Keep them away from her.
- **Question:** can you turn a kind thing into a tool? **Counters:** pop them beside a pursuer to knock it off her, or onto the stairwell stain; never pop one beside her.
- **Audio:** light tier; a squeak of rubber, a party-blower sigh on pop.
- **Stat line:** HP 1 · 1.2 m/s · 3 Nerve · 6 s proximity / instant when hit · 1 RADIAL (if she is within 1.5 m) · kill 0.15 · tokens 0.5 each · Hunter.

**Returns in Home 8, Part 2** (made from Theo's own fears, ch01): the **Wardrobe** with Adam's coat inside, **Headlamps**, and **Walkers** in his school uniform. Their numbers are unchanged; only the look changes.

### Everywhere from Home 2

**29. Seepling** (swarm)
- **Fear:** grief soaking through the walls (the Undertow itself). **Look:** a figure of black lake water, glossy, dripping, with a thin teal ring for a face.
- **Moves:** 2.4 m/s in groups of 2–4; rises out of puddles, Rising Damp and full chambers.
- **Attack:** *Claw* · Strike · wind-up 0.50 s · 5 Nerve · push **1 AWAY**. Dies into a wet puddle for 4 s (WET +1).
- **Guard (v1.4):** Seeker: they rise from puddles and go for her, 1 AWAY. Intercept: body-block or 2 swings.
- **Question:** will you let the small ones wear you down? **Counters:** kill them away from the Sleeper so their puddles don't land under her; 2 swings.
- **Stat line:** HP 2 · 2.4 m/s · 5 Nerve · 0.50 s · 1 AWAY · kill 0.15 · tokens 0.5 · Seeker.

**Derived consequence (one Home 2 climax hour):** 2 Red Letters firing every 4 s and 3 Bill trios diving every 2.5 s would offer
(60 ÷ 4) × 2 + (60 ÷ 2.5) × 3 = 30 + 72 = **102 attacks a minute**. The director lets only 2 of them pursue her (`PURSUERS` 2) and 1 wind up a shove on her at a time,
and the push budget caps shoves on her at 3 steps per 4 s, so at most 60 ÷ 4 × 3 = 45 steps a minute even for a Theo who guards nothing. Starting tuning lever: `PURSUERS`, then the push budget, then tokens.

---

## 4. Bosses

Each boss has 3 phases at 100 / 66 / 33 % HP. Each phase changes the guarding question; none just adds HP. Bosses are **Fixated** on her (v1.4): Theo's hits never turn them, so every boss attack on her is stopped by interrupt, parry, body-block or position. Between phases there is a
**4 s breath** (no tokens, music drops to the lullaby motif, ch08), which is also the "Try again" checkpoint. The boss is the last dream hour of its home;
the **Replay** and the **Rest Beat** follow it (04 §1.2, words by ch01).

| # | Boss | Home | HP | The question across its phases |
|---|---|---|---|---|
| B1 | The Bottomless Wardrobe | 1 · Wren | 60 | Can you guard her when you can't see her? |
| B2 | The Final Notice | 2 · Mo | 70 | Can you pay down what you owe before it lands? |
| B3 | The Long Smile | 3 · Edith | 80 | Can you keep your place at her side when the rules forget themselves? |
| B4 | The Oncoming | 4 · Gordon | 90 | Will you stand in the light for someone else? |
| B5 | The Deep End | 5 · Marta | 85 | Can you hold your ground by her while the room pulls you away? |
| B6 | The Vanity | 6 · Frank | 75 | Can you fight three of your own pasts? |
| B7 | The Gate | 7 · Neville | 90 (3 bolts × 30) | Can you time the water and still hold on? |
| B8 | The Undertow | 8 · Theo | 120 | Can you let go? |

### B1 · The Bottomless Wardrobe (Home 1, Wren)
- **Fear:** what's inside the dark, and who. **Look:** the Wardrobe grown to the ceiling, its doors opening onto a corridor of hanging coats and folded letters.
- **Phase 1 · The Doors.** *Slam*: wind-up 1.00 s, radius 2.4 m around her, 16 Nerve, push **3 RADIAL**: the game's first 3-step shove (a heavy swing or a parry from inside the ring stops it), and the bedside rug catches it (04 §5.1). *Door sweep*: a door swings across the room, wind-up 0.80 s, 8 Nerve, push **1 WORLD** (the swing, drawn as an arc). Unsent pour from the coats.
- **Phase 2 · Inside.** The fight moves inside the wardrobe. The Sleeper is out of sight: only the Tether, its forecast at Theo's hand, sound and peeking show her. Coat hangers swing at her from both sides (Strike, push 1): Theo guards her by the Tether's pull and the rim ticks.
- **Phase 3 · It tips.** It rears to fall toward her: a 1.2 × 2.4 m shadow, wind-up 1.50 s; under it 16 Nerve to Theo, and **2 RADIAL** out from its foot if she is under it (Theo standing under its near edge doesn't save her: only Steer, Call or a parry of the fall's start). Light the inside (3 hits on the glowing back panel) to end it.
- **Then:** the doors open on 9-year-old Wren holding Theo's unlit lantern; the Rest Beat follows (Letter No. 1).

### B2 · The Final Notice (Home 2, Mo)
- **Fear:** the debt you can never pay. **Look:** an envelope the size of the bar, mouth torn across its front with paper teeth, a wax-seal eye, receipts hanging as tendrils, a rubber stamp for a fist.
- **Phase 1 · Reminder.** *Overdue dive* at her: wind-up 0.80 s, 10 Nerve, push **2 AWAY** (Strike override; body-block the line). *Stamp*: the stamp's shadow and a reversed PAID ring mark a 1.25 m circle on her; wind-up 1.20 s, 16 Nerve, push **3 RADIAL**. After each stamp the seal-eye opens for 2 s (double damage). A Bill trio every 12 s.
- **Phase 2 · Interest.** **DEFER**: shoves that land on her are stored as stacked white arrows on the Sleeper with a countdown ring; every 8 s they land together (vector sum, snapped to 8 ways, max 4 steps; Stir counts it as one heavy shove). Each parry (of any attack) removes one stored arrow. Stamp every 6 s.
- **Phase 3 · Arrears.** Red Letters on every shelf (2 live). The Last Orders bell rings every 15 s. Fought along the endless bar with the trapdoor rug as the only anchor (04 §5.2).
- **Then:** the Replay (the frozen Lantern Night crowd) and the Rest Beat (ring the bell yourself).

![Boss: The Final Notice looms over the endless bar in its Interest phase](img/05_boss_final_notice.jpg)
*Phase 2. The stamp's shadow and the amber PAID ring mark the slam; hits taken now are stored as arrows and land together unless parried. (old push rule; image predates v1.4: the arrows are now the shoves that got past Theo to her.)*

### B3 · The Long Smile (Home 3, Edith)
- **Fear:** forgetting the faces you taught. **Look:** a smile from an old class photograph stretched across the schoolroom wall, its teeth a staircase, the eyes cut out.
- **Phase 1 · Bite.** The stair-mouth snaps a 3 m arc toward her bed: wind-up 1.00 s, 12 Nerve, push **2 RADIAL** (override). Tooth Rain at 3 shadows a time beside her.
- **Phase 2 · Wrong names.** Every 15 s the schoolroom clock chimes (wind-up 1.20 s): **TURN** for 5 s. The Register calls the roll.
- **Phase 3 · Falling out.** All its teeth rain: Fall pushes become **2 steps** for this phase. Board Rubbers come at the board.
- **Then:** the window Replay (the boy in the back seat) and the Rest Beat (hold the chalk: "I saw what I saw").

### B4 · The Oncoming (Home 4, Gordon)
- **Fear:** the road, and the lie. **Look:** the car-shaped absence from Highbeams, whole, at the end of the corridor-road; snow falls in its light.
- **Phase 1 · Lanes.** Highbeams down every lane; Black Ice patches; the Deer crosses and draws fire.
- **Phase 2 · The charge.** The absence charges the lane she lies in: wind-up **2.00 s** (horn swells, lights flare, tyres hiss), 20 Nerve, push **4 BEAM** (override). Closed doors stop it; Theo in the lane takes it (20 Nerve, or parry); Call brings her out of the lane. Never fired with ice on the Sleeper's line unless a rug or wall sits within 4 steps (§5).
- **Phase 3 · The moment.** The dream slows to 60%. The final beam must be **parried** by standing between it and the Sleeper; the parry window widens to 0.40 s for this attack only. The Deer stands in the light and is never hit.
- **Then:** the Replay from the back seat and the Rest Beat (a hand on Gordon's shoulder).

### B5 · The Deep End (Home 5, Marta)
- **Fear:** going under. **Look:** her claw-foot bath grown huge on heron's legs, black water pouring over the rim, the moon in the bathwater, two teal eyes under the rim, hair reaching out of the plughole.
- **Phase 1 · Hair.** *Hair lash* at her: wind-up 0.65 s, 8 Nerve, push **1 WORLD** (tangential, clockwise round the bath; stand on the lash's leading side). Two Cold Hands.
- **Phase 2 · Undertow.** Every 2.5 s the room pulls **Theo** 1 m toward the bath, away from her (rings brighten 0.8 s before; a dream effect, so no Sleeper steps): staying at her side is the fight. The overflow spreads Rising Damp: WET +1.
- **Phase 3 · The rear window.** The bathwater clears to show the sunk car's rear window from outside. Strike the glass 3 times, only while the bath's eyes are shut (1.5 s windows every 5 s). Pushes toward the real bath get WET +1.
- **Then:** the Replay at the bank and the Rest Beat (Theo's hand on the inside of that glass).

![Boss: The Deep End, a giant bath on heron legs, in its Undertow phase](img/05_boss_deep_end.jpg)
*Phase 2 (Home 5, Marta Kowal). Every 2.5 s the room pulls Theo 1 m toward the bath; the amber rings brighten 0.8 s before (white arrows). It is a dream effect, so the Sleeper takes no step. Hair lashes push sideways, clockwise round the bath.*

### B6 · The Vanity (Home 6, Frank)
- **Fear:** being seen, including by yourself. **Look:** the interview room's one-way mirror in three tall panels, each holding a Mirror You.
- **Phase 1.** One panel live, a copy at 1.0 s delay; Witnesses behind the frosted glass.
- **Phase 2.** Two panels: copies at 1.0 s and 0.5 s. Breaking a panel (25 HP each) shortens the other copies' delay by 0.25 s (minimum 0.5 s).
- **Phase 3.** Three panels, and **mirrors lie** (04's night-3 twist): the panels draw false shove arrows and false want-lines. The Tether and the peek always show the true one. Max one information-denier still holds: no Witnesses in this phase.
- **Then:** the Replay at 18:55 (the woman is Ruth) and the Rest Beat (carry the true report).

### B7 · The Gate (Home 7, Neville) · new in v1.1
- **Fear:** the water coming in, and the choice to let it out. **Look:** the front door become the sluice gate: iron, studded, weeping at every seam, three great bolts and a wheel. Behind it the whole Mere knocks.
- **Phase 1 · The Knock (bolt 1).** The gate bulges (wind-up 1.20 s, water jets from the seams) and the knock rolls out 6 m: 12 Nerve, push **2 RADIAL** from the gate's centre if she lies inside the roll, every 6 s (a parry by Theo standing between the gate and her breaks it for her). Bolt 1 is open to strikes after each knock.
- **Phase 2 · The Great Wet (bolt 2).** The chambers round the gate fill and empty every 20 s; full chambers make their real rooms wet and release Drowned Lanterns. Bolt 2 can only be reached from a drained chamber, so the timing is the fight.
- **Phase 3 · The Wheel (bolt 3).** Theo holds the wheel (two hands, no weapon) for three pulses while the gate keeps knocking; between pulses he lets go to dodge or parry. Bolt 3 breaks when the third pulse lands.
- **Then:** T3 (the whisper in Theo's own voice, the Keeper's keys) and the Rest Beat (turn the wheel with Neville, just a crack).

### B8 · The Undertow (Home 8, Theo)
- **Fear:** letting go. **Look:** a tide of black water with the shapes of every earlier boss moving in it, wearing Ward 3's light.
- **Phase 1 · Echoes of the homes.** One signature attack from each earlier boss, in home order, about 12 s each.
- **Phase 2 · The tide.** The water rises every 20 s (3 levels, as the Tide: WET +1, never more). Seeplings without end; Walkers in Theo's school uniform head for the stairwell.
- **Phase 3 · Let go.** **No fail state.** The Undertow stops attacking and holds on; the water presses the Tether toward the window. Theo walks down to the car under the ice, and no hit can end the night.
  It ends at the car, where the player chooses by doing (ch01 §9).

---

## 5. Combinations

The director builds waves only from **allowed pairs**. A pair is good when one enemy's answer is the other's trap.

### Interesting pairs (build nights from these)

| Pair | Why it works | Home |
|---|---|---|
| Unsent + Crossings-Out | the lines wall Theo off from her while the Unsent go for her: rub out a gap before the dive | 1 |
| Unpaid Bill + Red Letter | standing in the Letter's thread to guard her gives the Bills a free run from the bar: choose which line to hold | 2 |
| The Tab + a day-prep rug | Repossess turns your best prep off: kill the roll first or lose the rug | 2 |
| The Register + Tooth Rain | answering roots Theo by the Register while teeth fall beside her: answer between clouds | 3 |
| Board Rubbers + Tooth Rain | intercepting a Rubber fades the house just when you need it to see where a tooth would send her | 3 |
| Highbeams + the Deer | the Deer draws fire; its run shows where the next beam swings | 4 |
| Headlamps + walls | turn a charge on Theo, then line it up against a wall for a stun chain | 4 |
| Wipers + Headlamps | the wiper's rest is when the charge lane is clear | 4 |
| Cold Hands + the Heroine | the hands pull her onto the Heroine's wet patches, so the next stomp shoves her a step further | 5 |
| Mirror You + Redactions | lure your copy into a moving wall | 6 |
| Witnesses + the Duty | the Duty is the one enemy a Point can't move; use its beat as a wall between them and the body | 6 |
| Silt + Drowned Lanterns | slow in silt, swarmed in full chambers: drain first, then fight | 7 |
| Walkers + Headlamps | standing in a Walker's way means standing in a lane | 8 |
| Get Well Soon + Seeplings | popped balloons knock Seeplings off her side, or onto a hazard stain | 8 |

### Unfair pairs (banned, or allowed only with the stated condition)

| Pair | Why it is unfair | Rule |
|---|---|---|
| Highbeams + Black Ice | a 2-step BEAM on ice slides 4 steps: one hit can end a night | only in Home 4, and only if a rug or wall sits within 4 steps behind the Sleeper on the beam line (bot-checked) |
| Any two modifiers (TURN, SLIDE, WET +1, SILT −1, DEFER) | the push becomes unreadable | **banned**: never two live at once; wet + ice on one cell resolves as SLIDE; the Tide counts as WET |
| Two information-deniers (Board Rubbers' fade, Headlamps' dazzle, mirrors lie) | the player can't read the house or the attack | max **one** live |
| Two grabbers (the Tab, Cold Hands, the Other Sleeper) | chained grabs remove control for > 2 s | max one grab telegraph live; 3 s between grabs |
| Flashbulb freeze + any lock within 1.0 s | a freeze into a locked heavy can't be answered | a flash may not start within 1.0 s of another enemy's lock |
| Tooth Rain + a second Fall source | two shadows beside her at once: Theo can catch only one | not in the same room (the Long Smile's phase 3 replaces the rain, not adds to it) |
| A pinning Hunter (Flashbulb freeze, the Other Sleeper's hug) + a pursuer at her side | Theo is held while the shove lands | a flash or hug may not start while a pursuer is within `SHOVE_REACH` + 2 m of her |
| Two pursuers whose shoves both point into the red, from opposite sides, before Home 5 | no single position stops both | the director picks pursuers so at most one live forecast is red until Home 5 (one `SHOVE_TOKEN` makes them sequential anyway) |
| A PULL enemy with a hazard behind it | a pull toward a hazard with only one counter | spawn rule: grabbers never rise with a hazard within 3 steps behind them on the Sleeper's line |
| Off-screen sniper + heavy in front | the player can't watch both | snipers must be within ±100° of view when their wind-up starts, or give a 0.6 s directional sound first |
| Walkers at the door + a Drag latcher | two Drag sources stack | one Drag step per `DRAG_PERIOD` at most |

**The invariant (bot-checked, v1.4):** for every shove telegraph on her the director allows, there is at least one action Theo can reach from where he stands at wind-up start
(a body-block, a hit that staggers, a knockback, a parry from inside the ring, or standing under the shadow; for grabs, a hit on the reaching part or standing in the line)
that leaves the Sleeper off every hazard and below the Stir wake pip. A Theo more than a room away from her is not owed an answer. The checker runs the real resolver over every live telegraph each tick in the headless sim; a night script that ever breaks it fails CI.

---

## 6. AI behaviour and the night director

![Enemy brain state machine and the director's tension curve](img/05_ai_director.jpg)
*One state machine for every enemy; the director spends tokens and a push budget across a dream hour. The direction locks 0.15 s before impact.*

### 6.1 The brain (shared by all 29 enemies)

| State | Does | Leaves when |
|---|---|---|
| DORMANT | out of play; its portal is audible (letterbox, till, wardrobe, blackboard, headlights, bath, mirror, gate: 04 rule 13) | the director wakes it |
| LURK | glimpsed at the edge of view or heard; never attacks; max 8 s | it has been seen once (04 rule 14) |
| LOITER | (Seekers and Fixated without a pursue token) keeps ~6 m from her (`LOITER_DIST`), in view; attacks Theo if he comes within 3 m | it gets a pursue token, or Theo comes close |
| PURSUE | holds one of ch02's `PURSUERS` tokens; paths to her (Theo's body and locked doors are walls), from the side that would shove her toward a hazard (its "intent"); draws its want-line; Witnesses' Point overrides intent | within `SHOVE_REACH` of her (ranged: line clear) and a shove token is free |
| HUNT | (Hunters, and Seekers aggro'd by a hit for `AGGRO_TIME`) goes for Theo; no want-line | aggro ends (back to LOITER) |
| TELEGRAPH | glow, sound and the forecast on the ring, the Tether and the ghost house; the want-line turns solid; direction still tracks her | `FORECAST_LOCK` (0.15 s before impact) |
| LOCKED | direction and steps frozen, snapped to 8 ways; the forecast arrow turns solid; a hit still staggers a light attack | impact |
| STRIKE | active frames; contact tests Theo first (body-block), then her; parry, block or dodge resolve on Theo (grabs and falls: hit or caught only, never parry or block) | active ends |
| RECOVER | the punish window; returns its tokens | recovered → PURSUE / LOITER / HUNT, or dead |
| STAGGER | after a parry: 1.2 s, double damage (the Duty never staggers); after a hit-stagger: ch02 `ENEMY_STAGGER` | timer |

Per-role differences are data, not new brains: swarms share one token per group and attack 0.25 s apart; snipers relocate in RECOVER;
controllers run their rule effect as a long TELEGRAPH; area enemies have no LOITER or PURSUE (they are placed); blockers walk a path and never hold an attack token (they count against `PURSUERS` only while walking).
Brains read only the rules core and the seeded random numbers, so replays and bots stay identical.

**`EnemyDef` (a ScriptableObject in Unity; ch09 owns the format):** `role`, `target` (SEEKER | FIXATED | HUNTER | AREA, v1.4), `attackClass` per attack, `pushOverride` (steps, optional), `tokens`, `soundTier` (ch08),
`infoDenier`, `grab`, `modifier`, `shade`, `blocker` (bools), and the stat line. The rules side is pure C# data, so the headless bots read the same values.

### 6.2 The director: pacing horror

The director never changes an enemy's numbers. It only chooses **who may attack, when**, from the night's pool (04's `NightDef`).

| Phase of a dream hour (~180 s) | Tokens | What happens |
|---|---|---|
| BUILD (0–25 s) | 0 | sounds, one glimpse (LURK), drift only |
| PRESSURE | 1 → home max | the home's pair fights |
| PEAK (8–15 s) | home max + a set piece | the biggest moment; then ≥ 30 s calm |
| RELAX | 0 | drift only; a fear beat may play here |
| PRESSURE | home max | the twist |
| PEAK, then chime | home max | the hour's biggest peak, then the chime |

**Levers (starting values).** Pursuers and tokens by home from ch02 (1 in H1, 2 in its climax and H2–H4, 3 in H5–H8). Push budget ≤ 3 **shove steps on her** in any 4 s: a wind-up that would break it waits to start (a locked one is never cancelled).
One heavy or area telegraph per 3 s. **Hazard mercy:** when the Sleeper is 1 step from a hazard, pursuers −1 and tokens −1 for 5 s. **Stir guard:** while Stir shows its second pip (Surfacing, visible to the player),
no push of 2+ steps may lock for 4 s. One behind-you attack per 30 s, always with sound. One non-combat scare per hour, never inside a PEAK.
These rules are written down and shown (the Surfacing dim is on screen): **no secret help.** After two failed tries the game *offers* the Slow dream assist (ch02).

Tension is measured, not guessed: `tension = 30 × (pursuers within 6 m of her ÷ 3) + 25 × (live telegraphs ÷ 2) + 30 × (Sleeper within 2 steps of a hazard) + 15 × (shoves on her in the last 10 s ÷ 3)`,
clamped 0–100. The director keeps tension inside the phase band (PRESSURE 35–70, PEAK 70–100, RELAX < 30) by granting or holding tokens. Tuning lever: the RELAX length first.

### 6.3 Horror staging rules

- **Hear, then glimpse, then fight.** A new enemy's first night is DORMANT and LURK only (04 rule 14). The Unsent are excepted (the teaching enemy).
- **Silence is the bed.** In RELAX, idle loops drop to −12 dB; telegraph sounds are never ducked (ch08).
- **Vary the scare.** Fear beats rotate between a sound, a moved object, a glimpse and a light change; no type twice in a row.
- **Safe rooms stay safe:** nothing enters the night-light room (04 rule 18). The Deer and the Walkers obey this too.
- **Presences stay ambiguous.** The Deer is never fully lit and never close; Ruth's face on the Walkers is never seen straight on until the Rest Beat.

---

## 7. Readability: every enemy reads in first person, in dim light

### 7.1 Hard rules

1. **Nothing hides a shove.** No enemy, effect or darkness may hide the Tether, the forecast arrow, a want-line, a telegraph glow or a telegraph sound. Information-deniers hide *the house*, never the attack.
2. **Lit means threat.** Enemies carry their own light: two eye points and one amber accent. Each is visible at 0.05 lux scene light up to 12 m; fog never culls an enemy within 12 m.
   **Shade** enemies (Cold Hands, Witnesses, the Other Sleeper) show only eyes, accent and telegraph outside lamp light; that is still enough to read every attack.
3. **One top-tier effect at a time.** Boss phase effects pre-empt enemy glows; two heavy telegraphs never overlap (§5).
4. **Every telegraph ramps.** Accent glow goes from 20% to 100% across the wind-up, turns solid at the 0.15 s lock, then white on the active frames. The parry glint (ch08) sits 0.20 s before impact.
5. **Every enemy has a sound passport:** an idle loop audible to 8 m, a movement sound, and a wind-up in one of ch08's tiers. Identity sounds may not use the telegraph vocabulary.

### 7.2 Shape, colour, glow

| Role | Silhouette | Value | Accent |
|---|---|---|---|
| Swarm | many small, sharp pieces | mid (paper, felt, rubber) | amber pin eyes |
| Bruiser | one large block, wider than Theo, low centre | dark (gold for the Heroine) | one amber gap, slit or medal |
| Sniper | tall or flat-on-wall, thin, one bright point | dark frame, bright point | the point is the aim (red thread for BEAM) |
| Controller | coiled or boxy, with moving parts | mid | its rule icon shows on the Tether while active |
| Area denial | low, wide, on the floor or wall | floor-coloured with a bright edge | the edge shows direction (stroke, blade, track, trace) |
| Mimic | human or Sleeper outline | as the thing it copies | **cold violet or blue** instead of warm; no Tether; breath out of sync |
| Blocker | human outline in white | pale | **none**: no amber, because it never attacks |

Palette (shared with ch02/06): Theo cyan · Sleeper and Tether warm (cold blue-green while held, gold once rested, ch01) · forecast white · hazards red · enemy accent and tell **amber #FFA23A** (canon ruling 12; magenta is only ch06's colour-blind hazard swap) ·
mimic violet/cold blue · water enemies teal (secondary, always with an amber or white telegraph). Colour is never the only cue: every pair above also differs in shape or sound.

![Silhouette test: the v1.1 roster in flat black at true scale](img/05_silhouette_sheet.jpg)
*Flat-black test of the 24 enemies that have a body. Findings below.*

**Silhouette findings and fixes:**
- **Headlamps read as a fog blob.** Fix: they are carried by their lights. Two lamps ≥ 8 px apart at 12 m at 1080p, and a lit fog cone, are mandatory in every quality tier.
- **Witnesses and Redactions read as similar slabs.** Fix: the Witness always shows its **pointing arm**; a Redaction always has its **floor track** glowing. Never place both in one sightline at 8 m or more without one of those visible.
- **Unsent and Unpaid Bills share a silhouette**, but they never share a home. Ink colour (blue handwriting vs red stamp) and sound (nib scratch vs till and typewriter) tell them apart in Home 8's returns.
- **The Heroine and Mirror You** are both human outlines. Fix: the Heroine is wider, on a plinth, chin always up, and gold; Mirror You is Theo's size and violet.
- **Red Letter** reads as a tiny house at distance. Fix: the seam glow and red aim thread carry it; add a dripping wax tail.
- **Mirror You, the Other Sleeper and the Walkers** look like what they copy, by design. Each is told apart by at least two non-colour cues (lag, breath, missing Tether, bare feet and the latch sound).
- Floor enemies (Crossings-Out lines, Black Ice, Rising Damp, Silt, the Tide, Flatline) have no silhouette; they read by floor colour, edge and sound.

### 7.3 Checks (run on every enemy before it ships)

| Check | Threshold | How |
|---|---|---|
| Flat black | each non-mimic, non-blocker enemy named correctly by 4 of 5 testers from silhouette alone | sheet above, in engine |
| Greyscale + blur | enemy, Sleeper, Tether, want-lines and hazards read apart; pursuers told from loiterers by line and head-turn, not colour | 04 readability pass |
| Dim light | eyes and accent visible at 12 m with scene light at 0.05 lux; shade enemies' telegraphs visible unlit | capture on min spec, Medium |
| Colour-blind | deuteranopia, protanopia, tritanopia: telegraph still distinct from mimic tint | filter pass |
| Eyes shut | every attack identifiable by sound alone, with its direction | ch08 test |
| Telegraph length | every wind-up ≥ 0.45 s at its home's `TELE_MULT`, never under ch02's floor | data lint in CI |

---

## 8. Feature registry (this chapter)

| ID | Feature | Status | Pri | Depends on | Note |
|---|---|---|---|---|---|
| B-001 | Push names mapped to ch02 classes; 8-way snap; 0.15 s lock; direction attacker → her (v1.4) | spec'd | P0 | ch02 resolver | replaces v1.0's 4-way, lock-at-wind-up |
| B-010 | Targeting tags (Seeker, Fixated, Hunter, Area), LOITER / PURSUE / HUNT, want-lines, pursuit cap | spec'd | P0 | B-003, ch02 §6.0 | v1.4 bodyguard rule; the PC build has a first version (ch14 T17) |
| B-002 | Modifiers TURN, SLIDE, WET +1, SILT −1, DEFER (one live) | spec'd | P1 | B-001 | |
| B-003 | Shared enemy brain + director tokens + push budget (shoves on her) + Stir guard | spec'd | P0 | B-001 | |
| B-004 | Home 1 roster: Unsent, Crossings-Out, Wardrobe, B1 | spec'd | P0 | B-001, B-003 | vertical slice |
| B-005 | Home 2 roster: Bills (Interest), Red Letter, the Tab, Last Orders bell, B2 | spec'd | P0 | B-004 | first full prep home |
| B-006 | Homes 3–8 rosters, presences and bosses B3–B8 | spec'd | P1 | B-005 | built in 04's order |
| B-007 | Combination lint + "always a stop" bot invariant (with Stir; v1.4: an intercept reachable from Theo's position) | spec'd | P0 | B-003 | fails CI if broken |
| B-008 | Shade flag + lamp reveal | spec'd | P1 | ch02 lamp | Cold Hands, Witnesses, Other Sleeper |
| B-009 | Seepling as cross-home filler | spec'd | P2 | B-003 | cut first if scope is tight |

**Cut first:** Seepling (homes keep their own rosters), then Wipers (Home 4 keeps three roles without it), then Drowned Lanterns as fighters (keep them as name-whisper props).

### Roster changes from v1.0

| v1.0 | v1.1 |
|---|---|
| Unpaid Bill, Red Letter, Final Notice (v1.0 H1) | moved to H2 Mo; Bills gain Interest |
| Bailiff Coat | became **the Tab** (grab and Repossess kept) |
| Wardrobe, Bottomless Wardrobe (v1.0 H2) | moved to H1 Wren |
| Under-the-Bed, Applause | **cut** (Tooth Rain already owns MOVE; RADIAL lives in stamps, knocks and balloons) |
| Lights-Out | became **Board Rubbers** |
| The Drain, The Waders, Deep End (v1.0 H3) | the pull went to **Cold Hands** and the Deep End; the Waders became **the Heroine**; all to H5 Marta |
| Rising Damp | moved to H5 Marta |
| Tooth Rain, Long Smile (v1.0 H4) | moved to H3 Edith |
| The Late Hour | folded into **the Long Smile**'s phase 2 |
| Unravel | became **Crossings-Out** |
| Unanswered Phone | became **the Register** |
| Dinner Guest | became **Headlamps** |
| The Other Sleeper, Counting Game (v1.0 H5) | Other Sleeper moved to H7 Neville; **Counting Game cut** with two Sleepers |
| Mirror You, Vanity (v1.0 H6) | moved to H6 Frank; the Watchers became **Witnesses** (gaze, Point) and **Flashbulbs** (the flash) |
| Highbeams, Black Ice, Oncoming (v1.0 H7) | moved to H4 Gordon |
| — | new: Unsent, Wipers, the Duty, Redactions, Silt, Drowned Lanterns, the Walkers, the Tide, the Deer, the bell, the Great Wet, **B7 The Gate** |

---

## Decisions made

1. **29 enemies, 3 presences and house events, and 8 bosses**, built from ch01's nightmares, with at least three roles per home, in ch04's home order.
2. **Every enemy that ch01 names is adopted**; v1.0 designs moved to the best-fitting home or merged into a ch01 enemy; Under-the-Bed, the Applause and the Counting Game are cut.
3. **Shoves use ch02's attack classes**, measured from the attacker to her, snapped to 8 ways, locked 0.15 s before impact. The nine push names stay as the vocabulary players learn. Step overrides are listed in §1.3.
4. Minimum enemy telegraph **0.45 s**; heavy and area 0.9–1.2 s; boss signatures up to 2.0 s. No telegraph is cancelled into another attack.
5. **Never two modifiers, never more than one information-denier, never two grabs in a row**; Highbeams + Black Ice only in Home 4 with an anchor behind.
6. A **night director** with ch02's pursuers and tokens per home, a **push budget** (≤ 3 shove steps on her per 4 s), hazard mercy and a visible **Stir guard**. It never changes numbers or odds in secret.
7. **Readability:** amber accent and 2-point eyes; glow ramps to a solid lock; mimics cold violet/blue with no Tether; blockers carry no amber; shade enemies always show their telegraph.
8. Bosses have **3 phases at 100/66/33%**, a 4 s breath and checkpoint between phases, and lead into the home's Replay and Rest Beat. **B7 The Gate** is new; B8's last phase has no fail state.
9. **Shade** enemies for ch02's lamp: Cold Hands, Witnesses, the Other Sleeper.
10. The Seepling is the Undertow's cross-home foot soldier and the first thing cut.
11. **Bodyguard targeting (v1.4):** Seekers (Unsent, Bills, Red Letter, Board Rubbers, the Register, Highbeams, Headlamps, the Heroine, Drowned Lanterns, Seeplings), Fixated (the Wardrobe, the Tab, Cold Hands, the Duty on its beat, the Walkers, every boss), Hunters (Flashbulbs, Witnesses, Mirror You while Theo stays near her, the Other Sleeper, Get Well Soon) and Area threats (Crossings-Out, Tooth Rain, Wipers, Redactions, Flatline, the floor rules).

## Open questions

1. ~~**Step overrides**~~ **Resolved:** ch02 §6.1 adopts the optional per-attack `pushOverride` (±1 from the class default, boss signatures free) with this chapter's list.
2. **Board Rubbers' wipe.** Ch01 says a hit "wipes part of the HUD". This chapter fades the ghost house nearby and never the forecast. *Recommendation:* ch02 confirms; the forecast and Tether stay untouchable.
3. **The lamp's shade list.** *Recommendation:* exactly three shade enemies (above), one in each of homes 5–7, so the lamp (H3) earns its slot later in the campaign. Ch02 confirms.
4. **New prep items** these enemies need: **pit cover** and **blinds** (H4), **towels** and the **stopcock** (H5), locked doors on the Duty's beat (H6, existing). *Recommendation:* ch03 adds the four new items, one home each, as costed above.
5. **The Deer's mercy rule** (never between Theo and the Sleeper; a beam it draws keeps its full wind-up). *Recommendation:* keep, and playtest whether players ever feel the Deer "caused" a loss; if one tester in five says so, the Deer stops drawing beams in the boss hour.
6. **Seepling scope.** *Recommendation:* build it last; if cut, Rising Damp and full chambers spawn nothing and the homes keep their own rosters.
7. **Boss HP** (60–120 swings) is untested. At ~1.5 swings a second of free time that is 40–80 s of hitting per boss. *Recommendation:* playtest B1 in the vertical slice and scale the rest from it (attempts target 1.5 on Home 1's last night, ch04).
8. **Fixated bosses.** Bosses ignore aggro so every boss attack on her must be stopped by interrupt, parry, body-block or position. *Recommendation:* playtest B1; if phase 1 feels unwinnable for newcomers, let a heavy hit turn the Wardrobe on Theo for 1.5 s (bosses only).

---

*Image sources (three.js harness, re-renderable): `/home/user/render/scenes/05_lib.js` and `05_lib_v11.js` (creature builders), `05_fp.js` (first-person kit),
`05_v11_strip1–4.html` (lineups), `05_hero_*.html`, `05_boss_*.html`, `05_v11_silhouettes.html`. Diagrams: `/home/user/render/scenes/05_telegraph_v11.py` and `05_director_v11.py` (PIL).
Image pass 2 (amber tells, teal Tether, sculpted figures): `*_p2.html` with `05_lib_p2.js`, `05_lib_v11_p2.js`, `05_lineup_common_p2.js`, `05_lineup_up.js` and `05_up.js`; lineups composed by `compose05.py`; diagrams `tel12.py` and `dir12.py`. Copies in `src/upgrades/pass2/`.*
