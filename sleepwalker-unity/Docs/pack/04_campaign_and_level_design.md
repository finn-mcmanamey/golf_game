# 04 · Campaign and level design

**What this chapter decides:** the shape of the 10+ hour campaign, the order in which the game teaches and surprises,
the hub between homes, the level design of all eight homes (real house, dream, nights, set pieces, Replays, bosses, Rest Beats, Echoes),
the rules every first-person level must follow, the True Rest rule, replay modes, and one production template so every home is built to the same metrics.

> **Changes in v1.4: bodyguard rule (2026-12-10).** Canon ruling 18: nightmares go for the Sleeper; one that reaches her shoves her a step; hits on Theo only hurt Theo.
> Wording fixed where a hit on Theo moved her: the 10-minute beat and Home 1's night-1 beat (the Unsent dives for Wren), the compass rule (a shove's side of her), and Mirror You (hunts Theo, goes for her when he strays more than 4 m, ch05 #18).
> Layouts, metrics and every home's plan are unchanged.

**What other chapters own:** dreamers, story beats, Replays and Rest Beat wording (01), push, Stir and lucidity numbers (02),
Waking Hour prep, households and house rules (03), enemy and boss behaviour and numbers (05), art and rendering (06, 07), audio (08),
engine and tools (09), schedule (10). Where this chapter needs one of their numbers it states a working value and names the owner.

> **Changes in v1.1**
> - **Cast and order now follow chapter 01 and canon v1.1.** The eight placeholder homes are gone. Each home now uses ch01's dreamer, address, real-house hazards, nightmare and Rest Beat, in canon's mechanic order.
> - **Good v1.0 designs were kept and moved** to the home they fit best (table in §1.1). The Debtor's bills and stretching stairs went to Mo, the Grandmother's teeth and forgotten room to Edith, the Driver's highbeams and ice to Gordon, the Swimmer's wet floors and ocean kitchen to Marta, the Night nurse's mirrors and inverted daylight to Frank, and the Boy's looping bedroom and Wardrobe to Wren. **Two Sleepers at once is cut**, because ch01 gives Neville's home no second sleeper; his home teaches the moving house instead.
> - **Geometry follows the canon rulings.** The real house is built at true scale on 0.8 m cells. The dream is the real plan ×2, turned only in quarter turns. Pushes go in 8 directions. The 1.2× interior scale is retired.
> - **The hub is Ward 3, Bed 4** at Lowmere Cottage Hospital. Its window opens onto the Night Town (§3).
> - **Lost Things are replaced by ch01's Echoes**, three per home. This chapter now owns the **True Rest** rule (§6).
> - The Stir meter (3 pips) is in the level rules (rule 24). Plans were redrawn for homes 1, 2, 5 and 7, and §8.4 now uses Unity terms (scenes, prefabs, ScriptableObjects).

## Decisions at a glance

| Decision | Value |
|---|---|
| Homes | 8, in ch01's order: Wren, Mo, Edith, Gordon, Marta, Frank, Neville, then *Home* (Ruth's house, then Ward 3 Bed 4) |
| Nights | **29**: 3, 3, 4, 4, 4, 4, 4, 3 |
| Length | Median first playthrough **12.7 h**; fast ≈ 10.2 h; completionist ≈ 14 h. Canon target is 10.5–13 h (arithmetic in §1.3) |
| Night shape | A night is 3 to 5 **dream hours** of ~3 min each, with a chime checkpoint after each. A Waking Hour (ch03) comes before every night |
| Novelty | **One new thing per home**, in canon order, run as teach → escalate → twist → climax across that home's nights |
| Last night | Boss hour → **Replay** (walk through the crash night, no fighting) → **Rest Beat** (a physical act). A Rest Beat can't lose the night |
| Hub | **Ward 3, Bed 4**, Theo's place at the Hydro. Its window and corridors open onto the **Night Town**. Night Replay, keepsakes, Echo counts and story scenes live here |
| Order | Linear in v1, because the novelty and story curves depend on it. After the credits, a home-select allows any night to be replayed |
| Scale | Real house at **true scale** on a **0.8 m cell** grid (one Sleeper step). The dream is the real plan **×2** (1 step = 1.6 m of dream floor), turned only in quarter turns per room |
| Pushes | **8 directions with axis bias** (ch02). Hazard halos cover all 8 neighbouring cells |
| Bed invariant | From every bed: a hazard within **6 steps** of path; no injuring hazard nearer than **3**; a rug slot on the path if one is exactly 3; **2+ hazards within 10**. Checked by bot on every build and every seed |
| Dream rule | A dream may stretch, loop, flood or turn a room, but each dream room **keeps its real room and its real compass** (up to a quarter turn), because every push lands in the real house |
| Wake meter | **Stir, 3 pips** (ch02 owns the numbers). Levels place every noise source where the Waking Hour can see and answer it |
| True Rest | All **3 Echoes** found before the home's last night starts, and the last night won with the **Sleeper uninjured**. Earnable on replay |
| Failure | Lose a night and you choose: **Try again** from the start of the current dream hour (≤ 3.5 min lost) or **Let morning come** (story moves on, fainter clue, +1 sleep debt). The last night of a home must be won |

---

## 1. Campaign structure

### 1.1 The eight homes

| # | Home (ch01 title) | Dreamer | Real house | Fear | New thing (one) | Nights | Signature hazards (ch01) | v1.0 design moved here |
|---|---|---|---|---|---|---|---|---|
| 1 | *The Unsent* | Wren Ashby, 12 | 14 Gull Lane, the Staithe | that it was her fault; being forgotten | **The push, the Tether and basic prep** (rug, doors) | 3 | top bunk, steep turning stairs, front door onto Gull Lane | v1.0 H2 terrace: looping bedroom, the Wardrobe |
| 2 | *Last Orders* | Maureen "Mo" Pike, 63 | flat above The Heron, the Staithe | a debt that can never be paid | **Full prep economy and a household** (ch03) | 3 | cellar trapdoor, gas fire, fire-escape window | v1.0 H1 flat: Bills, stretching stairs, post avalanche, Final Notice |
| 3 | *Chalk* | Edith Saltonstall, 84 | No. 1 Causeway Cottages | losing her mind; not being believed | **Tooth Rain**: the push follows Theo's own movement | 4 | steep cottage stairs, open coal fire, back door onto the dyke | v1.0 H4 bungalow: teeth, swapping name plates, the forgotten room |
| 4 | *A Deer on the Road* | Gordon Dace, 51 | the house behind Dace Motors, Smokehouse Yards | the road, and his own lie | **Ice**: pushes slide; and **Highbeams** | 4 | inspection pit, gas hob, front door onto the yard and road | v1.0 H7 house: headlights, the causeway climax, the Oncoming |
| 5 | *Six Minutes* | Marta Kowal, 38 | Flat 3, Wharf House, the Low End | being a false hero; going under | **Water**: wet floors, rising damp | 4 | the bath, balcony door over the quay, communal stairwell | v1.0 H3 cottage: flood schedule, soaking rugs, ocean kitchen, the Deep End |
| 6 | *The Report* | Sgt Frank Ibbotson, 58 | the old Police House, Chapel Rise | that his kindness was a crime | **Mirror You**: a copy of Theo one second behind, that goes for her when he strays | 4 | steep Victorian stairs, cast-iron range, front door and its long steps | v1.0 H6 flat: Mirror You, mirrors-lie night, inverted daylight, the Vanity |
| 7 | *The Sluice* | Neville Crane, 44 | 9 Brackenfield Close | the water coming in; losing control | **The house rearranges** each night (sluice gates deal the rooms) | 4 | open-tread stairs, integral garage and car, garden pond | v1.0 H7 house: seeded room deal; v1.0 H5's two-Sleeper farmhouse is cut |
| 8 | *Home* | Ruth Marsh, 41, then Theo | No. 6 Causeway Cottages, then **Ward 3, Bed 4** | that she walked, and will again | **You are the Sleeper**: on the last night the body is Theo's own | 3 | front door onto the Causeway, stairs, hearth; then the ward window, lift shaft, stairwell to the old baths | Theo's own: the hub becomes the level |

Every home is in Lowmere and every dreamer holds one link of the crash night (ch01 §4). The thread runs from the Staithe, along the Causeway,
round the working yards and the Low End, up Chapel Rise and Brackenfield, and ends at Ruth's door and back up the hill to Bed 4.

![Campaign map: Lowmere round the Mere, the eight homes in play order, the thread from Ward 3, and the hub links](img/04_campaign_map.jpg)

### 1.2 Nights per home and what each night is for

Every home uses the same four-beat pattern. Homes with 3 nights merge escalate and twist.

| Beat | What it does | Intensity target |
|---|---|---|
| **Teach** (night 1) | The new thing appears alone, in a quiet room, with nothing else new. It can't lose the night by itself. | home baseline |
| **Escalate** (night 2) | The new thing under pressure, mixed with one earlier enemy or hazard. Usually holds ch01's mid-visit story find. | +10 |
| **Twist** (night 3) | The house changes the rule's answer (a door forgets itself, the ice opens, the mirrors flip). | +6 to +10 |
| **Climax** (last night) | Boss hour, then the **Replay**, then the **Rest Beat**. Combines the new thing with at least two earlier ones. | +12, the home's peak |

**The last night, in order.** Hours 1 to 2 (or 3) build as normal. The final dream hour is the **boss** (chapter 05 §4). Then the dream goes quiet for the **Replay**:
the player walks through this dreamer's part of the crash night (ch01). There is no fighting, no drift, and the camera is never taken away. Then comes the **Rest Beat**, which the player
physically does. Light pressure may come at the player during a Rest Beat (the last Unsent, the Board Rubbers, Redactions), but a slip there only restarts the Rest Beat. It never loses the night.

### 1.3 Hours per home, and the arithmetic

Minutes are a median first playthrough. *Night* includes exploring, dream-hour breathers, the Replay and the Rest Beat. *Day* is the Waking Hour (ch03).
*Story* covers the walk to the house, hub returns are counted separately, and the dawn resolution. *Retry* is the expected replay of lost dream hours.

| Home | Nights | Night min | Day min | Story min | Retry | Base = n×(night+day)+story | Total min | Hours |
|---|---|---|---|---|---|---|---|---|
| H1 Wren | 3 | 9 | 5 | 12 | +10% | 3×14+12 = 54 | 59.4 | 0.99 |
| H2 Mo | 3 | 10 | 6 | 10 | +15% | 3×16+10 = 58 | 66.7 | 1.11 |
| H3 Edith | 4 | 11 | 6 | 8 | +20% | 4×17+8 = 76 | 91.2 | 1.52 |
| H4 Gordon | 4 | 11 | 6 | 8 | +20% | 4×17+8 = 76 | 91.2 | 1.52 |
| H5 Marta | 4 | 12 | 6 | 10 | +25% | 4×18+10 = 82 | 102.5 | 1.71 |
| H6 Frank | 4 | 12 | 6 | 8 | +25% | 4×18+8 = 80 | 100.0 | 1.67 |
| H7 Neville | 4 | 13 | 6 | 10 | +30% | 4×19+10 = 86 | 111.8 | 1.86 |
| H8 Ruth + Theo | 3 | 14 | 5 | 20 | +30% | 3×19+20 = 77 | 100.1 | 1.67 |
| Hub | opening 8 + 7 returns × 4 + epilogue 4 | | | | | | 40 | 0.67 |
| **Total** | **29** | | | | | | **763** | **12.7** |

- **Fast player** (skips optional story, few retries): about 0.8 × 12.7 ≈ **10.2 h**. That is just under canon's 10.5 h floor, so the floor holds for a median player and not a speed-runner, which is fine.
- **Completionist** (every Echo, every Dream Door, ~12 min a home): 12.7 + 8 × 0.2 ≈ **14.3 h**.
- **Against ch01's estimate** (about 30 min prologue, ~75 min a home, ~90 min the final home, ~10.5 h): ch01's prologue is the 8-minute hub opening plus Home 1's 12-minute walk-in, about 20 min here. The homes run longer here because each night includes its Waking Hour. Both fall inside canon's 10.5–13 h.
- **Tuning lever:** dream hours per night first (one hour more or less moves the campaign by about 29 × 3 min ≈ 1.5 h), then the retry rate through difficulty.

![Campaign intensity: 29 nights over ~12.7 hours. Each home climbs to a red climax night; the hub rests between homes; the finale is the highest peak](img/04_campaign_pacing.jpg)

### 1.4 A night, minute by minute

**One greybox night becomes one dream hour**, and a night strings 3 to 5 of them together. Each hour keeps the "short and sharp" pillar.

| Time in the hour | Beat | Purpose |
|---|---|---|
| 0:00–0:40 | **Quiet.** Explore, take in the room's landmark, one ambient scare (a sound or a glimpse, never a body) | tension, information |
| 0:40–1:50 | **Wave.** The hour's fight. Peak threat lasts ≤ 70 s | decisions under pressure |
| 1:50–2:30 | **Aftermath.** Drift steps keep coming; spend lucidity, re-tether, peek, look for Echoes | repair, planning |
| 2:30–3:00 | **Chime.** A clock strikes, the dream shifts (a room floods, a gate turns, a mirror flips). Checkpoint saved | a stopping point and the next question |

The last hour ends in **dawn**: light through the real curtains, the dreamer turning over, a clue.
Dream hours per night: 3 in homes 1–2, 4 in homes 3–7, 4 in Home 8's nights 1–2 and **5** in its last night.

**Drift period** (a level-pacing starting value; ch02 owns the drift rule): off in H1 nights 1–2, then 45 s; 35 s in H2–H3; 30 s in H4–H6; 25 s in H7–H8.
Check: a 3-min hour at 30 s gives 6 drift steps, so with no anchor the Sleeper crosses the bed-to-hazard distance (3–6 steps) about once an hour.
Steering is the work of every hour. Drift steps add no Stir (sleepwalking is quiet, ch02 §7.4); pushes and bumps do.

---

## 2. The difficulty and novelty curve

### 2.1 Introduce → develop → twist → combine, across the campaign

Each row is one mechanic. A blank cell means the mechanic is absent or plays no new role in that home.

| Mechanic | H1 Wren | H2 Mo | H3 Edith | H4 Gordon | H5 Marta | H6 Frank | H7 Neville | H8 Ruth + Theo |
|---|---|---|---|---|---|---|---|---|
| Push + Tether | **introduce** (first Slam at the climax) | develop (Slam in every wave; DEFER) | twist (MOVE: your own motion) | twist (slide on ice) | develop (pulls toward the bath) | twist (the copy pushes too) | combine | final twist (your own body) |
| Drift | introduce (night 3) | develop (the bell rings it) | twist (a door forgets itself) | develop (downhill to the door) | develop (toward the bath) | develop | twist (water levels) | combine (the floor tilts to the door) |
| Prep | basic (rug, doors; Jo's landing rug laid for you) | **introduce** full economy + household | develop (Power Cut: candles) | twist (pit cover, blinds) | twist (rugs soak; towels, stopcock) | twist (Night Shift: daylight; curtains make dark) | twist (rooms move; prep is read at night) | combine (two houses) |
| Tooth Rain | | | **introduce** | develop | | combine | | combine |
| Ice and slide | | | | **introduce** | twist (the ice opens, night 3) | | | combine (the Causeway) |
| Water and wet floors | | | | | **introduce** | | combine (full chambers) | combine (the Tide) |
| Mirror You | | | | | | **introduce** | combine | combine |
| Rearranging house | | | | | | | **introduce** | combine (the descent) |
| Peeking (eyes shut to see the real house) | introduce (lit room) | develop | develop (the forgotten room) | develop | develop | **twist**: mirrors lie, the ghost house doesn't | develop (read the deal) | combine |

The count rule holds inside each home: **teach with one** (one Unsent through the letterbox), **test with two**, **twist with four**.
Push classes per home follow chapter 05 §1 and ch02 §11.1, which now use the v1.1 order: the first Slam at H1's climax (the Wardrobe), Grab from H2 (the Tab), **Fall** (Tooth Rain) in H3.

### 2.2 Reveal schedule (first playthrough)

| When | Something new |
|---|---|
| 1 min | Theo opens his eyes **standing up** in Ward 3. The curtain round Bed 4 won't open ("not yet"). His watch says 18:42. One click to move. |
| 6 min | The Hydro's corridors stretch; out into the Night Town. The Keeper at the Lantern Steps puts the thread in his hand. |
| 10 min | H1, night 1: the first Unsent flaps in through the letterbox. It dives for Wren; it reaches her and she slides one step, or Theo is in its way. The rule clicks. |
| 15 min | The first **Steer** (Tether pull) keeps her off the bunk ladder. |
| 30 min | H1, night 3: drift turns on, the room folds like a pop-up card, the Wardrobe walks. |
| 60 min | H2: the first full Waking Hour, the barman's lock-up round, and the Last Orders bell dragging Mo toward the trapdoor. |
| Session 2 (~2–4 h) | H3: Tooth Rain makes your own movement dangerous. The window Replay, then **T1**: the boy in Bed 4 is twelve. |
| Session 3 (~4–6 h) | H4: black ice, Highbeams and the Deer. H5: the flat under the ice. |
| Later sessions | H6 mirrors and **T2** (Ruth's ankle), H7 the moving lock house and **T3** (the voice is his own), H8 his mother's door and his own body. |

### 2.3 Difficulty targets per home

| Home | Attempts to clear (normal nights) | Attempts to clear (last night) | Visible difficulty cue at dusk |
|---|---|---|---|
| H1 Wren | 1.0–1.2 | 1.5 | letters on the doormat |
| H2 Mo | 1.2 | 2.0 | how far the Tab trails along the bar |
| H3 Edith | 1.3 | 2.2 | teeth ticking on the window glass |
| H4 Gordon | 1.3 | 2.3 | headlights sweeping the ceiling: one per wave |
| H5 Marta | 1.5 | 2.5 | how far the bath has run; cracks in the ice ceiling |
| H6 Frank | 1.5 | 2.5 | uncovered mirrors in the station |
| H7 Neville | 1.6 | 2.8 | the gauge board at the gate: how many chambers are full |
| H8 | 1.6 | ≤ 3.0 (assists on offer) | everything seen before, together |

- One "How hard did that feel?" (1–5) at dawn in playtest builds. Where felt and measured difficulty disagree, fix readability first (§4).
- Difficulty and assists can be changed at any time from pause; ch02 owns the list. A level-side assist: **Show drift path** (the next 3 drift steps drawn on the ghost house).
- Failure costs ≤ one dream hour (≤ 3.5 min) and gives control back ≤ 2 s after the wake screen.

---

## 3. The hub: Ward 3, Bed 4, and the Night Town

**Real space.** Ward 3 of Lowmere Cottage Hospital, the old Hydro on the crest between Chapel Rise and Brackenfield.
Theo stands in the bay beside **Bed 4**, whose curtain stays drawn until T1 (end of Home 3). There is Ruth's chair, a monitor, Precious's station at the end of the bay,
and the window over the Mere, which she keeps open a crack. Theo is out of his body; he never touches it until Home 8.

**Dream space.** The Hydro's corridors run longer than they should, past old *Sleep as Deep as the Mere* posters, and out into **the Night Town**:
Lowmere in fog, every lit window a sleeper, damp stains climbing the houses the Undertow holds. The walk from the Hydro door to the Lantern Steps takes about 90 s.
It is calm, with no fights.

| Hub feature | What it gives | Why |
|---|---|---|
| The thread | Leads to the next home's lit window (linear in v1) | a clear goal |
| **Rested homes' windows** in the Night Town | Night Replay of that home (§7). A rested home glows warm, and its Tether thread is gold | mastery, completion |
| The Ward 3 windowsill | Keepsakes (one per home) and Adam's postcards (one per act) | progress you can see |
| Echo jars on the sill | Three drops of damp per home, one lit per Echo found; a gold rim shows True Rest | a clear True Rest checklist |
| Precious's voice | Reads the *Gazette*, Ruth's notes and Wren's letter; carries the town's news (the Long Walk, Gordon's statement, Frank's resignation) | the waking world, without cutscenes |
| Ruth's visits | Evening scenes in the chair (6–9 pm), including T2 | the love story |
| The Lantern Steps | The Keeper, once per hub return | the guide |
| The nurses' noticeboard | Challenge nights and the weekly seed (§7) | reasons to return |
| The Night Town's damp | Spreads in Act II (bare footprints in frost from Brackenfield to the shore) and dries where homes rest | progress and threat |

A hub return takes about 4 minutes: one story scene, then the walk to the next window. Every return pays something: a scene, a keepsake, a newly lit house.
T1 and T2 play here. In Home 8 the hub becomes the level: the last night is played in Ward 3.

---

## 4. Level design rules for first-person horror

These rules bind every home. A level that breaks one needs a written reason in its level sheet.

### 4.1 Space and the real house

1. **One grid.** The real house is built at **true scale**. Walls snap to a 0.4 m module; the Sleeper moves on the **0.8 m cell** grid. Hazards, rugs, beds and doors align to cells.
2. **Bed invariant** (a bot checks it on every build and every seed):
   - at least one hazard (injures or wakes) is within **6 steps** of path from each bed's centre, so every night can be lost;
   - no **injuring** hazard is nearer than **3 steps**, so no single light push from the bed injures;
   - if an injuring hazard is exactly 3 steps away (one Slam), there must be a **rug slot** on that path;
   - every bed reaches **at least 2 distinct hazards within 10 steps**, so locking one door never makes a night unlosable;
   - from Home 2 on there are 2 sleep spots, and they must differ in their nearest hazard.
   Paths are measured with **8-way steps**: a diagonal step counts as one, and may not cut between two blocked cells.
3. **Drift is deterministic.** The Sleeper drifts toward the nearest reachable hazard by step-path length; ties break in a fixed order:
   stairs > water > fire > window > door. The drift path must be drawable as a line on the ghost house, and "Show drift path" draws it.
4. **Every hazard is met by day first.** No hazard appears for the first time at night. The Waking Hour's natural route passes within 2 m of each one.
5. **Hazard halo = one cell, in all 8 directions**, drawn red on the ghost house. Two halos never overlap, so each push has one readable outcome.
6. **Fight rooms** are at least **6 × 6 cells** real (4.8 m), which is 9.6 m of dream floor, with at most 3 entrances, nothing within 1 cell of a doorway, and a dream ceiling of 5 m or more.
   Fights in halls are deliberate pressure set pieces, at most one a night.

### 4.2 Dream transformations

7. **Compass rule.** A dream room is its real room **×2**, turned only in **quarter turns**. It may stretch, loop or flood along its own axes, but the mapping back to the real room
   never shears or reflects, so a shove from the dream's west of her always pushes the Sleeper in that room's mapped direction. The one written exception is **Home 6, night 3** (the mirror flip), whose tell is that the ghost house stays true.
8. **Every dream room has a real room.** Each level has a `DreamMap` (dream room → real room, quarter turn, origin). No orphan dream space during a fight.
   Purely dream spaces (the Night Town, Replays, Dream Doors) hold no Sleeper and no fights.
9. **One transformation per dream hour.** The chime changes one thing. Players learn a room before it changes.
10. **The ghost house never lies** (except where a home is built round that exception). Its faint cyan lines always show the real walls, doors, beds and hazards.

### 4.3 Sightlines and the Tether

11. **The Sleeper or the Tether is visible from every fight position**, never hidden behind more than one wall. Fights happen within **12 m of dream path** of the Sleeper (ch02 owns the Tether).
12. **Look-at moments.** Each room has one landmark visible from its main door (the wardrobe, the brass bell, the blackboard, the bath). It orients the player and anchors the room's scare.
13. **No threat spawns in view inside 6 m (dream).** Enemies enter through readable portals (letterbox, wardrobe, till, blackboard, headlights, bath, mirror, gate), each with its own sound.
    No spawn is within **5 steps** of a bed.

### 4.4 Pacing of scares

14. **Ambiguity first.** In each home a new enemy is heard and glimpsed on night 1 before it fights on night 2 (except H1's Unsent, the teaching enemy).
15. **Spacing.** At most 2 scripted jump scares a night, at least 90 s apart, never during a wave, and never two nights running in the same spot. After every wave, ≥ 30 s of calm.
16. **Vary the scare type** across a night: sound, glimpse, an environment change, a pursuit, silence. No type repeats back to back.
17. **Silence is the bed of the mix.** At least one 20 s stretch of near-silence per dream hour (with chapter 08).

### 4.5 Safe rooms

18. **One night-light room per night**, marked by a warm lamp. No enemy spawns or enters, but **drift continues**, so hiding costs the Sleeper ground.
19. The lamp flickers after 45 s inside and goes out at 60 s. It relights next hour.
20. A safe room is never the Sleeper's room and never contains a hazard. Home 5 breaks this on purpose: its air pocket floods and its lamp dies (a tell, not a trap).

### 4.6 Wayfinding, fairness and Stir

21. **Light means path.** Warm light marks routes and safe rooms; cold light and darkness mark threat. Red is only ever a hazard.
22. **No dead ends during a wave.** Every fight room has a loop (two exits).
23. **Readability checks** on every level: a greyscale and blur pass where hazards, Sleeper, Tether and enemies still read apart, and a colour-blind pass.
24. **Stir is answerable.** Every household noise that adds Stir (a door on a spring, the bar bell, the stairwell door, a radiator, a neighbour) has a visible source that the Waking Hour route passes,
    and at least one prep answer (ch03). No level may place the Sleeper's resting cell where two walls meet a likely push line, because wall bumps add Stir and corners would stack them.

---

## 5. Level design for each home

Each home has: the real house, the dream, nights and set pieces, the boss, the Replay, the Rest Beat, three Echoes, a keepsake and a Dream Door.
Floor plans are drawn for homes 1, 2, 5 and 7; the others follow the same template (§8) and get plans in production.
House rules are this chapter's proposal for ch03 to confirm (open question 6).

**Per home, the same in every home:**

| Type | Count | Where | Reward |
|---|---|---|---|
| **Keepsake** | 1 | Given at the Rest Beat (can't be missed) | On the Ward 3 windowsill; story (ch01) |
| **Echoes** | 3 | Damp patches holding a few seconds of a real past voice (§6 places them) | Count toward **True Rest** (§6) |
| **Dream Door** | 1 | A hidden room opened by a lucidity bend | A memory from the dreamer's life before the crash (lore, never the main plot). All 8 add one epilogue scene |

None of them gives power. The ending needs none of them except as ch01 sets out (Ending C needs True Rest in all seven homes).

### 5.1 Home 1 · *The Unsent*: Wren Ashby

**Teaches:** the push, the Tether, Steer, and basic prep (a rug, a closed door). Ch03's **Alone** tutorial rule applies: Jo is in the house but her routine is fixed and shown, not planned around.
Jo has already laid the landing rug.

**Real house.** 14 Gull Lane, a narrow two-up two-down on a steep Staithe street. Wren sleeps in the single bed; her old bunk bed is still in her room and, asleep, she climbs its ladder.
The steep stairs turn at the bottom; the front door opens straight onto Gull Lane, which runs 40 m downhill to the water. Downstairs: front room and kitchen (cooker).

![Home 1 real floor plan, 14 Gull Lane: the bunk ladder is 3 steps from Wren's pillow with her bedside rug between; the stairs are 7, past Jo's landing rug](img/04_plan_home1_gull_lane.jpg)

| Check | Value |
|---|---|
| Bed (Wren sleeps in the single bed) → top bunk ladder | 3 steps (ladder slip: wakes, no injury, 02 §7.3), bedside rug on the path at the ladder foot: invariant met |
| Bed → stairs | 7 steps through the landing (2 injuries), landing rug fixed |
| Further hazards | front door (wakes), cooker (1) |
| Safe room | the bathroom (night-light) |
| Spawns | letterbox (downstairs), the shoebox under the bed, the wardrobe (boss portal) |

**Dream: a house folded out of her letters.** Walls are pages in her hand, running where the damp gets in. The stairs are stacked envelopes. Every surface says *Dear Theo*.
Rooms open and close like **pop-up cards**: the v1.0 looping bedroom lives here. Each door out of her room folds open into her room again, a little further turned and darker,
with the wardrobe a little taller each time. Where the Undertow is strongest, Crossings-Out scribble across the floor and close routes.

![Home 1 dream: Wren's room loops through its own doorway like a pop-up card, the wardrobe taller in each copy. Cyan is the real room; the red line beyond the door is the real stair top](img/04_dream_looping_bedroom.jpg)

| Night | Beat | Set piece | Enemies (05) |
|---|---|---|---|
| 1 | Teach | One Unsent through the letterbox. It dives for Wren; if it reaches her she slides one step (if Theo stands in its way, it hits him); a white arrow on the ghost house shows the next push. No drift. Theo: "Why is she big?" | Unsent |
| 2 | Escalate | Swarms of Unsent. Theo finds letters with dates and counts the weeks. First Steer. Crossings-Out ink a line between Theo and the Sleeper, so he must go round. First rug choice by day. | Unsent, Crossings-Out |
| 3 | Twist + climax | Drift on (45 s). The rooms fold shut one by one. Boss hour: **The Bottomless Wardrobe** walks out of the loop. Its slam is the game's first 3-step push (Slam), and the bedside rug, on the path, catches it short of the ladder: the rug-slot lesson. Then the wardrobe opens: inside is 9-year-old Wren holding Theo's unlit lantern. | Wardrobe (boss), Unsent |

**Replay:** none in H1; the wardrobe's inside is the reveal. **Rest Beat:** Theo finds **Letter No. 1**, folds it into a lantern, and sets it on her floor, which has become still black water.
The player holds it there for about 40 s while the last Unsent try to knock it over. It floats. Dream-Wren climbs down from the top bunk, lies on the rug and sleeps.
**Keepsake:** the paper lantern. **Dream Door:** under the bunk, a pop-up card of the bunk beds when she and Theo shared sleepovers.

**Echoes.** (1, by day, hall) Jo on Lantern Night: "Mr Dace is running him home, love. Bed." (2, landing, night) Jo on the phone a week later: "She won't come out of the wardrobe."
(3, under the bunk, peek only) Wren, a year on, reading letter No. 52 to herself.

### 5.2 Home 2 · *Last Orders*: Mo Pike

**Teaches:** the full prep economy and a household (ch03). **House rule: the Tidier** (Kit, the live-in barman: his lock-up round straightens rugs and puts back what Theo moved; Brandy the pub dog is the household's other member).
Ch02 brings Sweep, the drinks tray and Anchor here, and the Slam from H1's climax joins ordinary waves.

**Real house.** The flat above The Heron on the Staithe, with the back stairs down to the bar. Mo sleeps on the lounge **sofa-bed**, not in the double bed (Ivor's side is still made).
She has a habit of sleepwalking down the back stairs to the bar.

![Home 2 real floor plan, the flat above The Heron: sofa-bed 3 steps from the back stairs with a landing rug slot; second spot the double bed; night 3 she dozes on the settle behind the bar](img/04_plan_home2_heron.jpg)

| Sleep spot | Nearest hazards | Invariant |
|---|---|---|
| Sofa-bed (lounge) | back stairs 3 steps (2 injuries), rug slot on the landing; gas fire 4 | met |
| Double bed (Whisper her there) | fire-escape window 3 steps round the crates (fall), rug slot in the gap; back stairs 5 | met; shut the window by day |
| Settle behind the bar (night 3) | cellar trapdoor 3 steps, rug slot between; front door (wakes) | met |
| Safe room | the airing cupboard | |
| Spawns | the till, the letterbox, the cellar hatch (barrels knock from below) | |

**Dream: the endless bar.** The bar runs on for ever, a long brass rail into fog. The floor is ruled like a ledger, optics drip lake water, and the cellar is flooded to the ceiling.
**The back stairs stretch** (a v1.0 set piece): the real flight is short, but in the dream it runs on and on, papered with red-stamped envelopes, and the Bills fly up it.
The ghost house shows the true flight, which teaches early that the dream lies about distance and the ghost house doesn't.

![Home 2 dream: the back stairs stretch far past the real flight (cyan outline). Envelopes paper the walls and Bills fly up the stairwell; the red line is the real top step](img/04_dream_stretching_stairs.jpg)

**Last Orders (house event).** A brass bell rings on its own. Each ring is **one extra drift step** toward the bar and the trapdoor, telegraphed 1.5 s ahead. It adds no Stir. This is the home's drift made audible.

| Night | Beat | Set piece | Enemies (05) |
|---|---|---|---|
| 1 | Teach | First full Waking Hour. At night Mo's dream-voice calls "time, please" to an empty pub. Bills come through the letterbox in ones and twos. The bell rings once an hour. | Unpaid Bills |
| 2 | Escalate | **The post avalanche**: opening the drawer behind the bar releases a swarm. The Tab coils through the lounge and tightens on anything left still. Theo finds the ledger page *MARSH, R: £50, £50, £50...* | Bills, Red Letter, The Tab |
| 3 | Twist + climax | She dozes on the settle behind the bar, so the trapdoor is the danger. Boss hour: **The Final Notice** along the endless bar; its stamp is the 3-step Slam, and the trapdoor rug is the anchor. Then the **Replay**: the pub fills with the Lantern Night crowd, frozen; Gordon at the bar; the second glass poured over and over. | Final Notice (boss), Bills, The Tab |

**Rest Beat.** Theo can't empty the glass. He **rings the Last Orders bell himself** (walk the length of the bar to it, then a held pull). The Tab goes slack.
Mo takes off her apron, sits on the customers' side and puts her head down on her arms. **Keepsake:** the beer mat with **MARSH** pencilled on it.
**Dream Door:** behind the optics, the night Ivor proposed across this bar.

**Echoes.** (1, by day, the bar) Ivor, years ago: "You can't let the whole town drink on tick, Mo." (2, lounge) Mo on the phone to the police: "He had the one."
(3, bedroom, peek only) Mo counting £50 into an envelope for Ruth.

### 5.3 Home 3 · *Chalk*: Edith Saltonstall

**Teaches:** **Tooth Rain** (ch02's MOVE / Fall class). Shadows fall where Theo is heading, and a tooth's push follows *his* movement, so running toward a hazard is now dangerous: "look where you want the body to go".
**House rule: Power Cut** (proposed: the cottage's meter runs out at 22:00; coal fire and candles are the only light, and a candle on a push path is a new burn hazard). Ch02's lamp arrives here.

**Real house.** A two-storey stone cottage at the town end of the Causeway. The front window looks straight at rail 14. Hazards: steep cottage stairs, the open coal fire, the back door onto the marsh dyke.

| Sleep spot | Nearest hazards | Invariant |
|---|---|---|
| Her bed (upstairs, front) | stair top 4 steps (2 injuries); back door 11 | met |
| Reading chair by the fire | coal fire 3 steps, hearth-rug slot between; back door 5 (wakes; the dyke beyond) | met |
| Safe room | the larder (night-light) | |
| Spawns | the blackboard, the windows (all show the Causeway), the clock case | |

**Dream: a schoolroom that rearranges when you look away.** Doors appear where windows were and clocks disagree. One wall is a blackboard where words wipe themselves away.
Every window, in every room, shows the Causeway at 18:38. **Name plates swap** on the doors each hour (from v1.0's bungalow; she labels her drawers). This is presentation only:
the rooms behind the doors never move, so the compass rule and the ghost house hold. The teeth patter like hail on the window glass.

| Night | Beat | Set piece | Enemies (05) |
|---|---|---|---|
| 1 | Teach | Edith's dream-self teaches an empty class. The tick of teeth on glass, then single shadows in the schoolroom only. | Tooth Rain |
| 2 | Escalate | Board Rubbers puff chalk and wipe part of what Theo sees. **The Register** calls names; it calls *Theo Marsh*, and nobody answers. | Tooth Rain, Board Rubbers, The Register |
| 3 | Twist | **The house forgets a room.** At hour 2 a doorway becomes wall in both dream and real (she locked it in her sleep), so the drift path changes mid-night and must be re-read. | all three |
| 4 | Climax | Boss hour: **The Long Smile** in the schoolroom; its phase 2 folds in the clock's TURN chime. Then the **window Replay**: at her window, the headlights go over, a woman stands in the road, and a boy sits in the back seat with a lantern on his knees. The boy is Theo. | The Long Smile (boss) |

**Rest Beat.** Edith at the blackboard tries to write what she saw; the words keep wiping. Theo holds the chalk with her and the player **traces the letters** while Board Rubbers come at the board.
The sentence that stays is **"I saw what I saw."** She sits in her reading chair by the cold fire and sleeps. Then **T1** in the hub.
**Keepsake:** a stub of chalk. **Dream Door:** the forgotten room of night 3: her first classroom, 1962.

**Echoes.** (1, by day, hall phone) Edith to the council in October, about the broken rail. (2, front window, night) Her 999 call at 18:49: "I'm sorry, I'm not sure what I saw."
(3, behind the blackboard, peek only) Edith in 1994: "Ruth Fell, walk, don't run."

### 5.4 Home 4 · *A Deer on the Road*: Gordon Dace

**Teaches:** **ice**. On black-ice cells a push slides **+1 step** (SLIDE), and Theo slides too when he dashes. **Highbeams** (a beam sniper) arrive with it.
New prep: a **pit cover** (Heave) over the inspection pit and **blinds** (Flick), which close a window to the Highbeams. **House rule:** proposed **Snow** made permanent: the yard is ice, so the front door is a 1-injury fall (ch03 moves Snow from the twist deck to here).
Ch02's tyre iron and Hush arrive here.

**Real house.** A pebble-dash house behind Dace Motors in Smokehouse Yards. The kitchen's side door opens into the workshop and its **inspection pit**.
Since his wife left, Gordon sleeps on the back-room settee; the bedroom upstairs stays made.

| Sleep spot | Nearest hazards | Invariant |
|---|---|---|
| Settee (back room) | inspection pit 4 steps through the side door (2 injuries); gas hob 5 | met; a pit cover removes the pit for one night |
| Bed (upstairs) | stair top 3 steps, landing-rug slot; front door 10 | met |
| Safe room | the downstairs loo | |
| Spawns | headlights through the front window, the car bay door, the fog at floor level | |

**Dream: the house folded into the Causeway.** Corridors are lanes of wet road with cat's-eyes. Rooms are car interiors: the back seat opens into the kitchen.
The floor is black ice that creaks and starbursts under weight, and fog pours in at knee height. Headlights sweep the ceiling.

| Night | Beat | Set piece | Enemies (05) |
|---|---|---|---|
| 1 | Teach | The road and the fog. Ice in one room only; a push across it slides, shown once safely. **The Deer** glimpsed at the end of a lane. Wipers sweep on a beat. | Wipers |
| 2 | Escalate | Highbeams from the far end of the road; Headlamps charge. Theo finds the car keys with a plastic lantern on the fob. | Highbeams, Headlamps, Wipers |
| 3 | Twist | **The ice opens.** Heavy pushes crack it to slush: no slide, but Theo wades at 60%. The Deer runs toward the front door and the Highbeams follow it, so the Deer's route becomes the danger. | all three, the Deer |
| 4 | Climax | Boss hour: **The Oncoming**, the car's lights at the end of the corridor-road. Then the **Replay** from the back seat: dream-Gordon drives toward rail 14 again and again. | The Oncoming (boss) |

**Rest Beat.** The Deer stands in the headlights. Theo, in the back seat, **puts his hand on Gordon's shoulder** at the right moment of a replayed drive (the window is wide, about 4 s, and it repeats).
Gordon brakes for the first time. "It wasn't a deer." He lies down on the verge and sleeps. **Keepsake:** the car keys with the lantern fob. **Dream Door:** the glovebox: Gordon fixing Ruth's van for nothing, years ago.

**Echoes.** (1, by day, workshop) Gordon on the phone to the Hydro, Sunday: "Any change? ...Don't tell her I rang." (2, kitchen) To his wife, months later: "I've told you. It was a deer."
(3, the back seat, peek only) Jo at 17:52: "You go past the Causeway, don't you, Gordon?"

### 5.5 Home 5 · *Six Minutes*: Marta Kowal

**Teaches:** **water**. Wet floors make a push slide +1 step; rising damp spreads on a schedule; rugs soak and work for one catch.
New prep: **towels** at a door (Nudge: keeps one doorway dry all night) and the **stopcock** (Heave: no overflow for one hour). **House rule: Thin Walls** (a council flat: neighbours add Stir unless music masks it; closed doors don't stop enemies).
Cold Hands bring ch02's Grab (pulls) and the rope.

**Real house.** Flat 3, Wharf House, the Low End: a third-floor council flat on stilts above the 1987 flood line. Marta sleepwalks to **the bath** and runs it; the overflow is what wets the real floors.

![Home 5 real floor plan, Flat 3 Wharf House, with the wet-floor schedule: the hall and bathroom go wet in hour 2, the kitchen and lobby in hour 3](img/04_plan_home5_wharf_house.jpg)

| Sleep spot | Nearest hazards | Invariant |
|---|---|---|
| Bedroom | balcony rail 5 steps (fall); bath 8 through the wet hall (soaked, wakes) | met |
| Sofa | heater 3 steps, rug slot between (dry until night 4); stairwell beyond the front door | met |
| Safe room | an **air pocket** (the lobby): floods and goes dark when its floor is wet | rule 20 exception |
| Spawns | the bath, under the floorboards (knocking), the balcony glass | |

**Dream: the flat under the ice.** The ceiling is the frozen Mere seen from below, with light through the cracks. Theo walks on the underside of things; air pockets are the only safe rooms.
The bath is the hole in the ice, always open. Her medal hangs on everything. On night 3 the ice opens: the kitchen becomes black open water under a low moon (v1.0's ocean kitchen).

![Home 5 dream, night 3: the ice opens and the kitchen becomes open water. Marta floats on a mattress at the end of the Tether; the cyan box is the real kitchen; a door stands far out in the water](img/04_dream_kitchen_ocean.jpg)

| Night | Beat | Set piece | Enemies (05) |
|---|---|---|---|
| 1 | Teach | The under-ice flat; dry until hour 3, when one puddle appears in the hall and a push across it slides. The knocking under the floor. | Cold Hands (heard, then one) |
| 2 | Escalate | The wet schedule runs (hall and bath hour 2, kitchen and lobby hour 3). The *Gazette* headline papers a whole room; Flashbulbs fire from it. The air pocket floods. | Cold Hands, Flashbulbs |
| 3 | Twist | **The ice opens.** The kitchen becomes open water; the Heroine walks the shore and never looks down. Wet patches she leaves are slides. | all three |
| 4 | Climax | High water: only the bedroom and the sofa stay dry. Boss hour: **The Deep End** at the bath. Then the **Replay** at the bank: Theo watches Marta choose the driver's door, then he is inside the sinking car looking out at her. | The Deep End (boss) |

**Rest Beat.** From inside the car Theo **presses his hand flat to the window**. Dream-Marta sees the boy is calm, drops the medal through the hole and swims up toward the light.
In the real flat the bath taps squeak off; she sleeps on the bathmat, and the dry patch holds her. **Keepsake:** the D-lock. **Dream Door:** under the tea towels: Marta at ten, her first swim in the Mere.

**Echoes.** (1, by day, kitchen) Marta to a reporter: "Don't call me that. Anyone would've." (2, hall) The council clerk: "The medal ceremony's Thursday, Ms Kowal."
(3, under the ice ceiling, peek only) Her own breath counting on the bank: "...four, five, come on, come on."

### 5.6 Home 6 · *The Report*: Frank Ibbotson

**Teaches:** **Mirror You**, a copy of Theo that steps out of the station's one-way glass and replays his moves one second late. It hunts Theo while he stays near the Sleeper; if he strays more than 4 m from her, it walks his path to her and shoves her, so where Theo was a second ago matters.
**House rule: Night Shift** (proposed: Frank is on nights in his last two years and sleeps 08:00–15:00, so the Waking Hour is the morning, light leaks round the curtains, and curtains make *dark* ground; v1.0's inverted daylight).
Ch02's police whistle and Call arrive here.

**Real house.** The old Police House on Chapel Rise: tall, Victorian, a dead blue lamp over the door. Hazards: steep Victorian stairs, the cast-iron range, and the front door with its long steps down to the street.

| Sleep spot | Nearest hazards | Invariant |
|---|---|---|
| His bed (second floor) | stair top 4 steps (2 injuries); range 12 | met |
| Camp bed in the old cell (ground floor) | front door 3 steps (front steps, fall 2), mat slot in the lobby; range 6 | met |
| Safe room | the vestry-style box room behind the front office | |
| Spawns | mirrors and the one-way glass, the filing cabinets, the front desk bell | |

**Dream: an endless police station.** Interview rooms, corridors of filing cabinets, and a front desk that recurs like a stair landing. **The Report is the architecture**:
its paragraphs are rooms, and black redaction bars slide through them as moving walls. Every interview room has a one-way mirror.

| Night | Beat | Set piece | Enemies (05) |
|---|---|---|---|
| 1 | Teach | The station and the Report, mostly blacked out. Only reflections move, a second late. The copy steps out once, at the last chime. | Redactions |
| 2 | Escalate | Mirror You fights beside the enemies; Theo's dodge path becomes its attack path. Witnesses point. Theo finds Frank's notebook with *deer* written over and over until the page tears. | Mirror You, Witnesses, Redactions |
| 3 | Twist | **Mirrors lie.** Each hour the dream flips left to right: the one written exception to the compass rule. The ghost house stays true. Lesson: trust the peek, not your eyes. | all, plus Tooth Rain (combine) |
| 4 | Climax | The Duty walks its beat. Boss hour: **The Vanity**, the interview room's one-way mirror. Then the **Replay** on the Causeway at 18:55 from Frank's eyes: the woman in the road turns round. It is Ruth. | The Vanity (boss), The Duty |

**Rest Beat.** Theo opens the locked drawer (it costs his saved lucidity, so the level gives a lucidity-rich last wave) and **carries the true report** to the front desk while Redactions try to black it out in his hands.
Carrying takes one hand: Theo can dodge but not strike. Frank reads it and signs. Every redaction lifts. He sleeps in the open cell. Then **T2** in the hub.
**Keepsake:** Frank's notebook. **Dream Door:** the organ loft at St Aldwyn's: Frank playing at Ruth's christening.

**Echoes.** (1, by day, front office) Ruth's father, dying: "Look after her, Frank." (2, stairs) Frank on the radio at 18:52: "Ibbotson, off duty, on the Low End. I'll attend."
(3, behind the one-way glass, peek only) 19:40: "A deer, then." "A deer."

### 5.7 Home 7 · *The Sluice*: Neville Crane

**Teaches:** **the house rearranges.** The dream is a lock and sluice: at dusk (and at some chimes) its gates **deal the dream rooms** into a new order from a seed, and set which chambers are full.
Each dream room still keeps its real room and compass, so the ghost house never moves. The bed invariant is checked by bot before the night starts, and a failing seed is silently redealt.
This is the campaign's situation generator. **House rule:** proposed **Sluice Hours** (a new ch03 rule: Neville's dehumidifiers and timed vents seal and open rooms on a timetable he set).
Ch02's steel rule arrives here.

**Real house.** 9 Brackenfield Close: a new-build, everything sealed, a dehumidifier in every room, a garden pond he keeps meaning to fill in.

![Home 7 real floor plans, 9 Brackenfield Close: bedroom 4 steps from the landing window; the spare bed 5 from the open-tread stairs; night 3 the lounge sofa, 3 from the patio door and the pond](img/04_plan_home7_brackenfield.jpg)

| Sleep spot | Nearest hazards | Invariant |
|---|---|---|
| Bedroom | landing window 4 steps (2 injuries); open-tread stairs | met |
| Spare bed | open-tread stairs 5 (2 injuries) | met |
| Lounge sofa (night 3) | patio door → pond 3 steps, rug slot between; hob | met |
| Other hazards | garage step and car (2), hob (1), front door | |

**Dream: a lock house.** Rooms fill and empty in cycles; drift and danger come as **water levels**, and the timing is the puzzle. The walls weep. The front door is the sluice gate, and behind it the whole Mere knocks.
Full chambers make their real rooms wet (+1 step). **The Great Wet (house event):** once a night a timed surge floods the dream's ground floor for one hour.

| Night | Beat | Set piece | Enemies (05) |
|---|---|---|---|
| 1 | Teach | One gate swaps two rooms at a chime: the house is a deck of rooms. The Keeper stands in the pond in Neville's garden. | Silt |
| 2 | Escalate | The whole dream is dealt at dusk: prep by day, read the deal at night by peeking. Mid-night, the **Replay of 1987**: young Neville on the Sluice House roof, Jory Wade at the wheel. | Silt, Drowned Lanterns |
| 3 | Twist | A flood warning on his phone; he sleeps on the lounge sofa, 3 steps from the patio door. **The Other Sleeper** lies in one of the dealt beds: a cold copy of Neville that wastes a Steer and rises when touched. | all three |
| 4 | Climax | The front door is the gate. Boss hour: **The Gate** (05 §4) under the Great Wet. Behind it Theo hears the whisper clearly at last, in his own voice, aged nine: **T3**. The Keeper offers his keys. | The Gate (boss) |

**Rest Beat.** Dream-Neville can't turn the sluice wheel. Theo turns it with him: a **two-handed held interaction** under the surge, not all the way, just a crack. Water goes out. The house drains.
Neville sits on his stairs with his emergency kit on his knees and sleeps. **Keepsake:** the T-handled sluice key. **Dream Door:** the garage: Carol Crane's last birthday card, kept in the car.

**Echoes.** (1, by day, study) Neville in the October meeting: "Rail 14 goes in April's budget." (2, garage) On the phone, 17 Dec: "Send the gritter to the bypass; the Causeway'll hold."
(3, the pond, peek only) Jory Wade in 1987: "Up you go, son. Hold the chimney."

**Two Sleepers: cut.** Ch01 gives Neville no second sleeper and no one who shares his bed or house. The two-Sleeper rule and its Tether switching stay specified but dormant in ch02 (§7.2); v1.0's two-Sleeper home plans are retired.
The Other Sleeper keeps a trace of the idea as a decoy, not a second body to protect.

### 5.8 Home 8 · *Home*: Ruth Marsh, then Theo

**Teaches:** you are the Sleeper. On the last night the body you guard is your own. **House rule: Two Houses** (ch03): days alternate between Ruth's house (evening) and Ward 3 (visiting hour).

**Part 1, Ruth's house (nights 1–2).** No. 6 Causeway Cottages, the far end of the row, about 400 m from rail 14. Hazards: **the front door**, which opens straight onto the Causeway (the whole home is built round it),
the stairs, and the hearth where she burned the nightdress. Ruth ties a silk scarf from her ankle to the bedpost every night.

| Sleep spot | Nearest hazards | Invariant |
|---|---|---|
| Her bed (upstairs) | stair top 4 steps (2 injuries); front door 9 (opens onto the road) | met |
| Theo's old bed (night 2's twist, she sleeps there) | stair top 3, landing-rug slot; hearth 8 | met |
| Level rule: **the scarf** | the scarf holds her within 2 cells of the bedpost; each Walker Drag that strains it loosens the knot one notch (3 notches, then it's off) | proposal for 02/03 |
| Level rule: **the tilt** | the floor slopes to the front door: ties in drift break toward the door (the v1.0 houseboat tilt, now without the flip) | |

**Dream:** every door opens onto the Causeway at 18:38 in fog. The house tilts toward the road; the bakery's ovens burn in the kitchen.

| Night | Beat | Set piece | Enemies (05) |
|---|---|---|---|
| 1 | Combine | The hardest version of the core verb: keep his mother from her own front door. **The Walkers** never hit Theo and can't be hit; he stands in their way. Headlamps return. The Keeper is nowhere. | Walkers, Headlamps, The Tide |
| 2 | Climax of Part 1 | The Tide rises up the Causeway and under the door. At the end the house goes quiet. | Walkers, The Tide |

**Rest Beat (Part 1).** Dream-Ruth sits at the top of the stairs and, for the only time in the game, a dreamer sees Theo (ch01: "You're out late." "I was coming to get you.").
The player kneels and **unties the scarf**: a slow, fiddly knot, done by hand. In the real house the front door stops rattling on its latch.

**Part 2, Ward 3, Bed 4 (night 3, five dream hours).** The Sleeper is **Theo's own body**. The hazards are the hospital's: the **ward window** over the Mere, the **lift shaft**, and the **stairwell** down to the old sleep-cure baths.
The ward sinks; the hospital becomes the bottom of the Mere, and Theo fights downward through the Hydro to the car under the ice. Each dream hour maps to one real space (bay, corridor, lift lobby, stairwell, baths).

| Hour | Dream | What returns, made from Theo's fears | Gold threads (ch02 designs them) |
|---|---|---|---|
| 1 | Ward 3 sinks | a Wardrobe with his dad's coat inside | Wren's, Mo's |
| 2 | The Hydro's corridors, *Sleep as Deep as the Mere* | Headlamps, Flatline | Edith's, Gordon's |
| 3 | The sleep-cure rooms | Walkers in his school uniform, Get Well Soon | Marta's, Frank's |
| 4 | The old baths, then the lakebed | **The Undertow**, phases 1–2 | Neville's |
| 5 | The car under the ice | The Undertow, phase 3: **no fail state**; it ends at the car | |

**The choice.** In the back seat sits Theo aged nine with DAD on his lantern. The player chooses by doing (ch01 §9): take the boy's hand (A), take the keys (B), or take his hand while the lantern is lit (C, needs True Rest in all seven homes and Neville's sluice open).
**Echoes** in Home 8 (Ruth's kitchen, Ward 3, the old baths) are Ruth's and Adam's voices; they unlock one epilogue line and do not gate an ending.

---

## 6. Echoes, True Rest and collectible placement

**The True Rest rule** (ch01 asked this chapter to own it):

| Condition | Value | Why |
|---|---|---|
| Echoes | All **3** of the home's Echoes found **before its last night starts** | the player has listened to the whole of this dreamer's silence |
| Last night | Won with the **Sleeper uninjured** (no injury from any hazard; waking by Stir loses the night as normal) | care, not just survival |
| What it does | Adds one line to the Rest Beat; unlocks the dreamer's **act of truth** in the next Waking Hour (ch01) | the town changes because of Theo |
| Missed it? | From the hub, replay any earlier night to find missing Echoes, then replay the last night. No full-home replay needed | achievable on replay without grinding |
| Ending C | True Rest in **all seven** homes (H8 has none) | ch01 |

**Placement rules.**
- **One Echo by day** (found on the Waking Hour route, in a place the dreamer avoids), **one at night on the main path** (in an Aftermath beat), **one by peeking only** (off the path but in sight of it).
- No Echo inside a fight room's clear zone or a hazard halo.
- Echoes and Dream Doors are **saved the moment they are found**, even if the night is then lost.
- A Dream Door's entrance is hinted three times: a sound, a visual oddity, and a line from the dreamer by day.
- An Echo is a real voice from the past (ch01 Undertow rule 9) and never contradicts the crash timeline (ch01 §4). Writers own the final lines; those above are placeholders that fit the timeline.

---

## 7. Replay

| Mode | Unlock | Rules | Why |
|---|---|---|---|
| **Night Replay** | Any cleared night, from the Night Town | Same seed and layout. Grades: *Clean* (no injury), *Quiet* (Stir never past 1 pip), *Steady* (Theo's Nerve never below half), *Lucid* (no lucidity spent), best dawn time | mastery, missed Echoes |
| **Home-select** | Finish the campaign | Any home's nights in order, to earn True Rests; finishing again with all seven unlocks Ending C (ch01) | the endings |
| **Challenge nights** | A home at True Rest | One bespoke night per home, e.g. H2 "Final Notice twice", H5 "Spring tide" (everything wet in hour 1) | a reward that asks a new question |
| **Insomnia** | Finish H4 | No prep: the house as the household left it | reading over planning |
| **Thin Thread** | Finish H6 | The Tether is hidden; peeking only | tests the ghost house |
| **Strange House** | Finish H7 | H7's room deal applied to any home; a shared **weekly seed** (no streaks, nothing lost for missing a week) | variety, comparing among friends |
| **New Game+ "Second Sleep"** | Finish the campaign | Plans turned a quarter (never mirrored, to keep the compass rule); one later hazard added per home (e.g. ice in H1); remixed enemy mixes; Wren's letters as a new collectible | a second, stranger reading |

Keepsakes, Echoes and cosmetics carry into New Game+. No power carries over. All modes are seeded and deterministic, so the headless bots can check every seed.

---

## 8. Level production template

### 8.1 Metrics

| Name | Value | Why |
|---|---|---|
| `MODULE` | 0.4 m (real) | every wall and door snaps to it |
| `CELL` (one Sleeper step) | **0.8 m real** (2 modules) | canon; one push step and one floor-grid square |
| `REG_SCALE` | **×2** (1 cell = 1.6 m dream) | canon; ch02 owns it. Real furniture looms, as to a child |
| Dream room rotation | 0°, 90°, 180°, 270° only | canon; pushes map exactly |
| Push directions | 8, with axis bias | canon; ch02 §14.5 |
| Theo in the dream: height / eye / radius | 1.50 / 1.40 / 0.30 m (dream metres) | a child at human size in a ×2 house; the scale used in 05's lineups (ch02 and ch11 confirm) |
| `MOVE_SPEED` | 4.0 m/s dream (ch02) | crosses a 9.6 m fight room in 2.4 s |
| Real house | true UK sizes | the Waking Hour is meant to feel close and ordinary |
| `DOOR_CLEAR` | real 0.8 × 2.0 m (one cell) → dream 1.6 × 4.0 m | no snagging while backing through mid-fight |
| `CEILING_REAL` / `CEILING_DREAM` | 2.4–2.7 m / 4.8–18 m | real rooms read as homes; dreams may soar |
| `STAIR` (real) | 13 risers of 0.2 m, going 0.24 m, 0.8 m wide | a steep domestic flight; dream ×2 |
| `HALL_CLEAR` | real 0.8–1.2 m (1 cell+) → dream 1.6–2.4 m | pressure fights only |
| `WINDOW_SILL` | 0.9 m; hazard windows 0.6 m | a low sill reads as "she could fall" |
| `FIGHT_ROOM_MIN` | 6 × 6 cells (4.8 m real, 9.6 m dream) | about one telegraph to cross |
| `HAZARD_HALO` | 1 cell, all 8 neighbours | one readable outcome per push |
| `BED_HAZARD_MIN` / `BED_HAZARD_MAX` | 3 steps (injuring) / 6 steps (any) of path | the invariant (§4.1) |
| `SPAWN_BED_MIN` | 5 steps | no spawn beside a Sleeper |
| `TETHER_FIGHT_RANGE` | 12 m of dream path | working value; ch02 owns the Tether |
| `RUG` | 2 × 3 cells (1.6 × 2.4 m real) | one prep slot |
| Beds (real) | single 0.9 × 2.0, double 1.5 × 2.0, sofa-bed 2.0 × 1.4, hospital 1.0 × 2.2 | standard sizes |

### 8.2 Room sizes (real, true scale)

| Room | Typical | Notes |
|---|---|---|
| Single bedroom | 3.2 × 2.4 m (4 × 3 cells) | bed, wardrobe, one window; dream 6.4 × 4.8 m |
| Double bedroom | 4.0 × 3.2 m | a small fight room in the dream |
| Living room | 4.8 × 4.0 m and up | the default fight room (9.6 m in the dream) |
| Kitchen | 3.2 × 2.4 to 4.0 × 3.2 m | always has a heat hazard |
| Bathroom | 2.4 × 1.6 to 2.4 × 2.4 m | the usual safe room; the bath is a hazard in H5 |
| Hall / landing | 0.8–1.2 m wide | pressure fights only |
| Whole real house | 50–120 m² over 1–3 floors | small and dense beats large |

### 8.3 Greybox kit

Colour code: grey = structure, **red** = hazard, **green** = prep slot, **cyan** = Sleeper and Tether, **magenta** = spawn, **yellow** = night-light, **gold** = Echo or Dream Door.

| Piece | Sizes |
|---|---|
| Wall | 0.4, 0.8, 1.6, 2.4, 4.0 m long, 0.12 m thick (real) |
| Door / window frames | 0.8 × 2.0 m door; 1.2 × 1.2 m window on a 0.9 m sill; hazard window on 0.6 m |
| Stair flight | 13 risers, 0.8 m wide, with a turning variant |
| Floor tile | 0.8 × 0.8 m (one cell) |
| Beds | single, double, sofa-bed, bunk, settle, camp bed, hospital bed |
| Hazard props | stove, hob, hearth, range, heater, bath, stair-top marker, window, front door, trapdoor, inspection pit, balcony rail, pond, lift shaft |
| Prep slots | rug, lock point, pillow pile, towel, pit cover, blind, stopcock |
| Markers | spawn portal, night-light, Echo, Dream Door, landmark |
| Dream kit | stretch stair, loop door, flood plane, ice plane, mirror plane, road strip, lock gate |
| Overlay | ghost-house line material, cell-grid overlay, drift-path line |

![Greybox kit: player capsule, door and window walls, stair flight, beds with the Sleeper, rug slot, hazard halo, spawn and night-light on the 0.8 m step grid](img/04_greybox_kit.jpg)

### 8.4 Files, scenes and data (Unity 6; chapter 09 confirms names)

```
Assets/Sleepwalker/Content/Homes/H07_Neville/
  H07_Home.asset              # HomeDef (ScriptableObject): nights, house rule, sleep spots, Echoes, keepsake, Dream Door
  Nights/H07_N1.asset ...     # NightDef (ScriptableObject): dream hours, drift period, chime events, waves (EnemyDef refs, ch05), seed rules
  Scenes/H07_Real.unity       # the real house at true scale on the 0.8 m grid: Waking Hour and the rules' source of truth
  Scenes/H07_Dream_N1.unity   # one per night, loaded additively over the real scene; RoomLink components give the DreamMap
  Prefabs/                    # this home's rooms, set pieces and hazard props (variants of the shared kit prefabs)
  Lighting/                   # lightmaps, Adaptive Probe Volume baking sets, one lighting scenario per night
  LevelSheet.md               # §8.6, filled in
```

- **Data components carry data, not hand logic:** `Hazard{kind, injuries, wakes}`, `PrepSlot{kind}`, `Bed{id}`, `Spawn{portal}`, `NightLight`, `EchoSpot{id, when}`, `DreamDoor`, `RoomLink{realRoom, quarterTurns, origin}`.
- **A bake step** (editor script) reads them and writes a `HouseGraph` asset: cells, 8-way edges, hazards, prep slots, DreamMap.
- **The rules core** (push, drift, Stir, hazards) is a pure C# assembly with no `UnityEngine` reference. It reads `HouseGraph`, so the bed-invariant bot and the playtest bots run headless in batch mode or `dotnet test` (canon: deterministic and testable headless).

### 8.5 Building one home, in order

| Step | Output | Gate |
|---|---|---|
| 1. Paper plan | A plan like the ones above, with hazards, drift paths and rug slots | invariant arithmetic shown on the plan |
| 2. Real greybox | `Hxx_Real.unity` from kit prefabs, then bake `HouseGraph` | **bot**: bed invariant, every room reachable, fight rooms ≥ 6 × 6 cells, spawns ≥ 5 steps from beds |
| 3. Dream greybox, per night | `Hxx_Dream_Nn.unity` + RoomLinks | compass rule; every fight room linked to a real room |
| 4. Beat sheet | Minute by minute for each night (§1.4), Replay and Rest Beat | no dead beat: each line is a decision, a surprise or a feeling |
| 5. Playtest, 5 newcomers | Attempts, quits, felt difficulty | last-night attempts within target (§2.3); every failure's cause named by the player |
| 6. Readability pass | Greyscale, blur, colour-blind screenshots | hazards, Sleeper, Tether and enemies read apart |
| 7. Art and audio pass | Chapters 06–08 | 60 fps at Medium on the min-spec GPU (canon) |

**Effort estimate** (level design only; ch10 owns the schedule): about 3 days for the plan and real greybox, about 2 days per night for the dream greybox and beats,
3 days for set pieces, Replay and Rest Beat, and 3 days for playtest fixes: **about 17–20 LD days a home**, about 160 for eight homes plus the hub.

### 8.6 Level sheet (copy for every home)

```
Home: H_ · ch01 title · dreamer · address · fear · new thing · house rule (ch03)
Real house: floors, sleep spots (2 from H2), hazards with step distances (8-way paths)
Invariant: per spot, any hazard <= 6 steps · injuring hazard >= 3 · rug slot if exactly 3 · >= 2 hazards within 10
Dream: architecture (ch01) · DreamMap with quarter turns · compass exceptions (with tell)
Nights: beat, dream hours, drift period, set piece, enemies (ch05), scares (type, minute)
Last night: boss hour · Replay route · Rest Beat action and its pressure
Safe room per night · spawn portals · landmark per room · Stir sources and their prep answers
Collectibles: 3 Echoes (day / night / peek) · Dream Door (3 hints) · keepsake
Targets: attempts per night, intensity per night, minutes per night
```

---

## Decisions made

1. **Eight homes in ch01's order, 29 nights (3,3,4,4,4,4,4,3), about 12.7 h median** (10.2 h fast, 14.3 h completionist), inside canon's 10.5–13 h.
2. **A night is 3 to 5 dream hours of ~3 min**, with a chime checkpoint after each; a Waking Hour comes before every night.
3. **One new thing per home, in canon order:** push and Tether with basic prep; full prep and household; Tooth Rain; ice and Highbeams; water; Mirror You; the rearranging house; your own body.
4. **Every last night runs boss hour → Replay → Rest Beat.** The Replay has no fight; a Rest Beat can't lose the night.
5. **v1.0 designs moved, not lost:** bills and stretching stairs to Mo, teeth and the forgotten room to Edith, highbeams and ice to Gordon, wet floors and the ocean kitchen to Marta, mirrors and inverted daylight to Frank, the looping bedroom and Wardrobe to Wren.
6. **Two Sleepers at once is cut.** Neville's home teaches the moving house; the Other Sleeper is a decoy enemy, not a second body.
7. **The hub is Ward 3, Bed 4**, with the Night Town beyond. Night Replay, keepsakes, Echo jars, story scenes, T1 and T2 live there, and it becomes the final level.
8. **Geometry:** real houses at true scale on 0.8 m cells; dream ×2 with quarter turns only; 8-way pushes; fight rooms 6 × 6 cells; spawns ≥ 5 steps from beds.
9. **Bed invariant** (6 / 3 / rug slot / 2 within 10), measured on 8-way paths, checked by bot on every build and every seed.
10. **Stir is answerable:** every noise source is visible by day and has a prep answer; no Sleeper rests in a corner on a likely push line.
11. **True Rest:** all 3 Echoes before the last night, and the last night won with the Sleeper uninjured; earnable by replaying single nights.
12. **Collectibles never give power.** Per home: 1 keepsake, 3 Echoes, 1 Dream Door.
13. **Unity layout:** per home a `HomeDef` and `NightDef` ScriptableObjects, a real scene plus one additive dream scene per night, data-only components baked to a `HouseGraph` that a pure C# rules core reads headless.

## Open questions

1. ~~**Mo's household.**~~ **Resolved (canon ruling 12):** Kit, the live-in barman (the Tidier's round), and Brandy, the pub dog; ch01 and ch03 now agree.
2. **Night length.** Is 9–14 min a night too long for "short and sharp"? *Recommendation:* keep the hour checkpoints. If quits cluster mid-night in H3 night 2 playtests, cut homes 3–7 to 3 dream hours (about −1.5 h).
3. **Home 6's mirror flip.** Will it read as a twist or a bug? *Recommendation:* keep it with three tells (a sound at the flip, the ghost house unflipped, a daytime line about mirrors). Cut it if more than 1 tester in 5 can't say why a push went the "wrong" way.
4. **Home 8's tilt and scarf.** Both are level rules that touch ch02 and ch03. *Recommendation:* tilt only breaks drift ties (no extra steps); the scarf's 2-cell limit and 3 notches go to a greybox test before ch02 adopts them.
5. ~~**Ch02 rules to retire or move.**~~ **Resolved:** ch02 v1.1 keeps the two-Sleeper rules dormant (no home uses them) and its §11.1 table follows v1.1 order: first Slam at H1's climax, Grab from H2 (the Tab, then Cold Hands in H5), Fall in H3.
6. **Ch03 house-rule pairing.** Proposed: H1 Alone, H2 Tidier, H3 Power Cut, H4 Snow (permanent), H5 Thin Walls, H6 Night Shift, H7 Sluice Hours (new), H8 Two Houses. The Lake (houseboat) and the Other Wanderer have no home now. *Recommendation:* the Lake's tilt becomes H8's tilt; keep the Other Wanderer for New Game+.
7. **H4/H5 order.** Ice (H4) comes before water (H5), so "slide" is taught dry before "wet slides" combines it. *Recommendation:* keep canon's order; if H4 tests too hard for its slot, soften its Highbeams, not the order.
