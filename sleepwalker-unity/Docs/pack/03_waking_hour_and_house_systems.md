# 03 · The Waking Hour and House Systems

Chapter 03 of the SLEEPWALKER master pack · **v1.1** · 2026-12-09 · binding canon: `00_CANON.md` v1.2 (rulings 1–12) · reads with 01 (story), 02 (combat), 04 (campaign and levels), 05 (bestiary), 09 (tech)

> **Changes in v1.4: bodyguard rule (2026-12-10).** Canon ruling 18: nightmares go for the Sleeper and shove her when they reach her; hits on Theo only hurt Theo.
> Small wording fixes only: Stir is fed by **shoves on her** (not hits on Theo), combo 5 and the door-parking line say "shove", and the Home 2 worked night counts shoves. The day layer, prep and all numbers are unchanged.
> The figure `02_one_night_both_worlds` predates v1.4 (its "hits" row now reads as shoves on her).

This chapter owns the **day layer**: who Theo is while the dreamer is awake, the **Waking Hour** (first-person exploration, investigation and prep in a real house), the **household**, the rules that turn prep into dream terrain, the real-house **step grid** that drift and pushes move on, the house half of the **Stir** meter, Rest, sleep debt, injuries, house rules, Keepsake effects and the **real-to-dream mapping spec**. It does not own the fight (02), enemies (05), story and cast (01) or home order and layouts (04). Where it needs a number from those chapters it quotes it by name.

![The Waking Hour in Mo Pike's flat over The Heron: Theo's frosted hand, prep prompts with costs, the household panel and the clock.](img/03_day_room.jpg)
*Home 2, The Heron, day 2, 11:31 pm. Every prompt shows its cost in Weight and minutes and what it becomes in the dream. Brandy the dog can see Theo; Mo is uneasy after a failed Whisper.*

---

## Changes in v1.1

| # | What changed | Why |
|---|---|---|
| 1 | **Real cast.** The placeholder "Haldane house" (Mara, Walt, Pip, Biscuit) is gone. Examples now use chapter 01's dreamers: Home 1 Wren Ashby (with her mum Jo), Home 2 Mo Pike at The Heron. Home 2's household is **Kit**, the barman who lodges in the back room, and **Brandy**, Mo's old pub dog (proposed here; confirmed by canon ruling 12 and now in 01 §7–8) | Canon ruling 1 |
| 2 | **Grid and scale.** Sleeper steps are **0.8 m** (`CELL`, was 0.6 m) and the dream is the real plan **×2** in every room (`REG_SCALE`, was ×2.5 with a 2.0–3.0 range). Rooms still turn in quarter turns. New validator invariant **I8**: every room the Sleeper can reach on one storey shares one θ | Ruling 2 |
| 3 | **One Stir meter of 3 pips**, shared with 02. Combat fills the current pip from clustered shoves on her (v1.4); this chapter's house noise adds **whole pips**. The first rattle of each obstacle each night is free | Ruling 4 |
| 4 | **Night shape.** Nights are 3–5 dream hours of ~3 min with a chime checkpoint after each (was one ~8 min night). Homes have **3 or 4 nights** (3,3,4,4,4,4,4,3 = 29), not 4 days and 4 nights; "the Long Night" is now 04's **climax night**. Economy redone: **12.7 h** median (§11) | Ruling 3 |
| 5 | **The Sleeper is drawn at exactly ×2** (about 3.0 m for Wren, 3.2–3.4 m for adults), as 02 decided, not the ~4 m suggested in v1.0 | 02 §2, answers v1.0 open question 2 |
| 6 | **Echoes replace Root clues.** Three per home (01's "voices held in damp"), not four. Two unlock the **Answer** on the climax day; all three plus an unhurt Sleeper on the climax night give **True Rest** (01) | Ruling 1; 01 §9 |
| 7 | **Failure is 04's model.** A lost dream hour offers *Try again* from its chime or *Let morning come*; the Rest table (§8.2) now prices both. Alarm and curtains now cut dream hours instead of scaling night length | Ruling 3; 04 |
| 8 | **Hazard injuries match 02's table**: stairs, trapdoor, pit 2 (1 with pillows on stairs); fire 1; upstairs window 2 (was 3); ladder slip, water and walking out wake without injury | 02 §7.3 |
| 9 | **House rules and twists recast per home** to fit the dreamers (Thin Walls, Night Shift, the Lake and the Other Wanderer retired). Five home-specific prep items added (stop a clock, sawdust, towels, cover a mirror, sandbags) | Ruling 1; 05 open question 4 |
| 10 | **Keepsakes are 01's objects** (paper lantern, beer mat, chalk stub, car keys, D-lock, notebook, sluice key), each with two effects to choose from | Ruling 1 |
| 11 | **Engine wording is Unity 6.** The house file is a `HouseDefinition` ScriptableObject with a JSON twin; the validator runs as EditMode tests and in `dotnet test`. Godot references removed; rules stay engine-neutral | Engine ruling |
| 12 | **Radio +40 ms is now in 02's tuning table** (`RADIO_PARRY_BONUS`, stored as 3 ticks). Day eye height follows Theo's believed age (1.25–1.45 m), matching 02 | Request; 02 §8 |
| 13 | Images re-rendered with the new numbers and cast; the walkthrough uses 02's new figure *One night, both worlds* | Request |

---

## Decisions at a glance

1. **By day, Theo is the Draught**: a cold, unseen presence at the eye height of the age he believes he is. He walks the real house, passes under closed doors, **Reads** objects for memories, **Nudges** and **Heaves** things with a small daily budget of **Weight**, **Flicks** switches and **Whispers** to people and animals. Children under ten and pets can see him.
2. **The Waking Hour is the last 45 in-game minutes before the dreamer sleeps** (60 on a home's first day). **The clock moves only when Theo acts.** Walking, looking and Listening are free. A typical Waking Hour takes about 6 real minutes (8 on a first day).
3. **Two currencies with different jobs.** **Minutes** buy knowledge and actions. **Weight** buys physical change (4 a day at the start of the campaign, 7 by the end). Reading costs no Weight, so the choice is *learn* against *act*.
4. **Listen** (hold still 1 s, free) shows tonight's drift path as a damp trail and every hazard step. It updates live as you prep, so you see a plan work before you commit to it.
5. **Prep becomes terrain by fixed rules.** A closed door is a wall, a rug is mud that catches the Sleeper, pillows soften falls and shorten pushes, a lamp left on is lit ground, an open window is wind, a radio is a beat, a pet is a guardian. Twenty core objects and five home-specific ones (§5).
6. **The household is the opposition and the help.** Each person has a routine card, a tidy rule, an **Unease** meter (0–3) and a night walk. Calm people walk a sleepwalker back to bed; uneasy people undo prep and wake her. Dreamers who live alone have a household of their own habits and devices (§6.5).
7. **Stir is one 3-pip meter shared with the fight.** The house adds whole pips (a second rattle, a bark, snoring, house-rule noise); combat fills pips from clustered shoves on her (02, v1.4). **The third pip wakes her.** A night pays **Rest 0–3**, which moves **sleep debt** (0–3). **Three injuries in a home** gives a retry choice. Nothing ends the game.
8. **A home is 3 or 4 nights** of 3–5 dream hours, each night preceded by a Waking Hour. About 65 real minutes for a 3-night home, 96–104 for a 4-night home; **12.7 hours** for the campaign (§11).
9. **Each home has a house rule** and homes 2–7 have **one twist**, arriving on day 2 of a 3-night home or day 3 of a 4-night home. Each flips a right answer from the home before.
10. **Theo keeps Keepsakes, not power.** Each home's Keepsake (01) offers two effects; pick one. Three slots. Weight rises by 1 at homes 3, 5 and 7. **Practised Eye** halves read time for object types already read.
11. **Real and dream map room by room**: uniform ×2, quarter turns, offsets. Angles survive, so a push arrow in the dream points at the same real hazard. A headless validator checks eight invariants on every build (§14).

**Assumptions** (taken from canon and the brief, not asked): Windows and Steam, mouse and keyboard first with full gamepad support. Sessions of 20–60 minutes, one day and night at a time. Players like horror and story games but aren't Souls veterans. Solo. Night length is canon (3–5 dream hours of about 3 minutes). Kit and Brandy are canon (ruling 12).

---

## 1. Who Theo is by day: the Draught

**Player fantasy.** *You are a lost boy haunting a stranger's evening, moving a few small things and listening to the house's secrets so that tonight, when it matters, the house fights for her.*

Chapter 01 says that by day Theo is at his weakest: a cold draught, bound to the house he is tethered to, able to nudge light things. The Waking Hour is the **evening**, the hour before the dreamer sleeps. Theo arrives as the lights come on and the house gets ready for bed.

| Trait | Rule | Why |
|---|---|---|
| Body | None. First-person camera at the eye height of the age Theo **believes** he is (01): **1.25 m** at nine (Homes 1–3), **1.30 m** at ten (Homes 4–5), **1.35 m** at eleven (Homes 6–7), **1.45 m** at twelve (Home 8). Frosted, see-through hands in view; they grow with him. | The same values as 02's dream camera. Counters at chest height make the house feel too big, and the growing hands carry 01's story. |
| Movement | Walk 3.2 m/s, glide (hold) 4.5 m/s. No jump. He **passes under any closed or locked door in 1.5 s**, like a draught. He can't leave the house: past the doorstep is Undertow fog. | Doors stay a planning object for the Sleeper, never an obstacle for the player. |
| Presence | People feel a **chill** within 1 m. Children under 10 and animals **see** him as a pale boy. Ruth sees him once, in Home 8 (canon ruling 5); no other adult ever does. | It gives the household a reason to react and gives children and pets a special role. |
| Strength | **Weight**: how much of himself he can push into the world today. Refills each day. | His real body is in Ward 3, Bed 4. The scarcer his strength, the more each move matters. |
| Voice | He can't speak. A **Whisper** plants a thought ("leave the landing light on") that a person acts on at their next routine slot. | Influence is delayed and conditional, a different decision from moving things yourself. |
| Senses | **Read** (memories in objects) and **Listen** (the house's damp trails). | Investigation and planning are verbs, not menus. |

**The hook for this layer.** *Like a heist's planning phase, casing the building before the job, except the building is a stranger's home, your crew is a dog, a lodger and a tired landlady, and you can move only four things. Every rug feels like a promise to someone asleep.*

- **Also considered:** possessing family members for a minute each (strong, but it takes the household's agency and makes Whisper pointless); prep inside a dollhouse model of the home (clean to read, but loses the first-person horror of standing in a real house at night).
- **Nearest neighbours:** heist planning phases, the build-by-day half of survival games, ghost-in-a-house games. None of them **prepares a house for someone else's body, using that household's own routines**, then fights in a dream version where the prep has become terrain.

**Not this.**
- **No inventory, no crafting.** Everything is already in the house. A new home is a new toolbox.
- **Scaring people is never a goal.** Spooking someone is a cost (Unease), never a win. This is a game about care.
- **No real-time clock by day.** Pressure comes from the minute budget and the household's routines. Horror comes from the world (Impressions, spreading damp), not countdowns.
- **No stealth fail state.** Being noticed raises Unease. It never ends the day.
- **No piloting the dreamer.** You protect her. You never control her awake.

---

## 2. The Waking Hour

### 2.1 Structure of one day

| Stage | Real time | What happens |
|---|---|---|
| **Morning** (non-interactive) | 10 s | The dawn report fades into the house by daylight. Fragile prep resets; durable prep stays (§5.3). Routines move things. New Impressions frost over. |
| **Arrive** | 0 s | Theo stands at the same spot each day (the front hall, or the bar in The Heron) at the Waking Hour's start time. Autosave. |
| **The Waking Hour** | ≈ 6 min (8 on a home's first day) | Free movement. Every action spends in-game minutes; routine events fire when the clock passes their time. |
| **Lights out** | 10 s | The dreamer sleeps at her **sleep spot** (§7). The camera flies once through the house, showing prep and trails. Autosave. |
| **Night** | 3–5 dream hours of ~3 min, a chime checkpoint after each (02, 04) | The fight. The household's night walks and the house half of Stir run on the house clock alongside it (§6.3, §8.1). |
| **Dawn report** | 30 s | Rest, injuries, debt, Residue, Stir and one clue line. Autosave. |

![The day–night loop, Home 5 on one bar in real minutes, and what Theo keeps between homes.](img/03_day_night_loop.jpg)
*One Waking Hour plus one night is 16–21 real minutes (22 before Home 8's five-hour final night). Seven autosaves a day; quitting never loses more than the current action.*

### 2.2 Verbs

Day keys live in the Input System's `Day` action map (02 §17), so R means Read by day and Peek at night without conflict.

| Verb | Input | Minutes | Weight | Does |
|---|---|---|---|---|
| **Walk / glide / look** | WASD, mouse, Shift | 0 | 0 | Explore. Under a door takes 1.5 s. |
| **Listen** | hold Q 1.0 s while still | 0 | 0 | Damp trails show drift from the current sleep spot under current prep. Hazard steps pulse red. Lasts while held. |
| **Read** | hold R 1.0 s on a frosted object | 4 (2 with Practised Eye) | 0 | Plays the object's memory (4–6 s, skippable after the first time) and gives one result (§3). |
| **Flick** | E on a switch, tap, plug or curtain | 1 | 0 | Lights, curtains, taps, the gas. Fragile: routines often reverse it. |
| **Nudge** | E, carry, place | 1–3 | 1 | Small things (≤ 5 kg): rugs, pillows, keys, photos, windows, interior doors. |
| **Heave** | hold E 1.5 s, drag | 4–5 | 2–3 | Heavy things: fireguards, chairs, a bell off its bracket, locking with a found key. Noisy: Unease +1 to anyone in the room. |
| **Whisper** | F near a person or pet (2 m) | 2 | 0 (favour: 1) | Plants a suggestion from their card; they act at their next routine slot. A favour (they do physical work for you) costs 1 Weight. |
| **Wait** | hold T | 5 a press | 0 | Lets the clock run so routines fire (wait out Kit's round). |

**Placement feel.** While Theo carries an object, a ghost preview snaps to the 0.8 m step grid. Green means valid; red means invalid, with the reason underneath ("rugs can't go on stairs"). The preview shows the **dream effect** as a faint cyan overlay ("mud"). Cost is charged on placement. **Undo is free** until Theo moves 3 m away or does another action, so a misclick never costs Weight.

**Feel numbers (day).**

| Name | Value | Why |
|---|---|---|
| `DAY_EYE_HEIGHT` | 1.25 / 1.30 / 1.35 / 1.45 m by believed age | A child's view, growing with the story; same as 02. |
| `DAY_WALK` / `DAY_GLIDE` | 3.2 / 4.5 m/s | Unhurried. Crosses a 4.8 m room in about 1 s gliding. |
| `DAY_FOV` | 75° (slider 60–100) | Motion-comfort default for slow exploration. |
| `PROMPT_RANGE` / `PROMPT_CONE` | 2.5 m / 20° | Prompts appear only for what you face. Four at most on screen. |
| `HOLD_READ` / `HOLD_HEAVE` / `HOLD_LISTEN` | 1.0 / 1.5 / 1.0 s | Holds guard against accidental spends. Tap-to-toggle in accessibility. |
| `DOOR_PASS` | 1.5 s | A brief frost-blur. |
| `CLOCK_ROLL` | 300 ms | The HUD clock visibly rolls with each spend, one soft tick a minute. |
| `UNDO_RADIUS` | 3 m | Free undo window. |

### 2.3 HUD (day)

Top left: the clock, minutes left and the dreamer's bedtime, then Weight pips. Top right: the household panel (where each person is, Unease as 3 pips, who can see you). In the world: prompts with **cost · dream effect**. No minimap: Listen is the map. The HUD can be hidden; prompts stay.

---

## 3. Investigation: Reading the house

**Impressions** are objects that hold a memory. Glance at one within 3 m and frost creeps across it. Reading costs 4 minutes and plays a short first-person memory: the owner, the room as it was, a sound. Then it gives **one result**:

| Result | Share | What you learn | What it changes |
|---|---|---|---|
| **Fear card** | 1 per day | Tonight's two enemy families (05) and the room the first wave enters | You prep against a known night. Unread, the night still happens; the dawn report shows what it was. |
| **Tag** | ~35% | Whether an object is a **Comfort** or a **Trigger** for the dreamer | A Comfort by the sleep spot makes a Sanctuary; a Trigger there spawns an elite (05). Removing a Trigger cuts tonight's waves by 20%. |
| **Routine card** | 1 per household member | Their schedule: tidy round, lights-out round, night walk time and route, when they're receptive | Lets you time prep around them. |
| **Echo** | 3 per home | 01's **Echoes**: a few seconds of a real past conversation, held in damp. An Echo Impression shows **deep frost** on the object and a dark damp patch on the wall behind it | Two Echoes unlock the **Answer** on the climax day (§9). All three, plus an unhurt Sleeper on the climax night, give **True Rest** (01). |
| **Clue** | the rest | Story fragments (01) for the Casebook | Story only. |

**Numbers.** Day 1 has 6 Impressions; each later day adds 4 (unread ones stay). That makes **14 in a 3-night home** (6 + 4 + 4) and **18 in a 4-night home** (6 + 4 + 4 + 4). Echoes always show deep frost, so players learn the tell in Home 1. A Rest-3 night adds one bonus Impression the next day, holding an Echo if any are left.

**Derived:** at about 3.5 reads a day, a player reads about 10 of 14 in a 3-night home and 14 of 18 in a 4-night home. Echoes are marked, so an attentive player reads all three before the climax day. Targets, measured in playtest: **≥ 90% of players have ≥ 2 Echoes by the climax day** (the Answer) and **≥ 60% have all 3 before the climax night** (True Rest is possible).

**Listen** is free investigation of the *future*: where her body will go tonight. Reading shows *why*. Together they make the Waking Hour a detective's hour, not a shopping trip.

**Horror in daylight.** The Undertow shows by day as **damp**: dark stains that spread a little each day along the drift paths. Echoes may end with the object "looking back" (a portrait's eyes turning for one second, a wardrobe door easing open). From the twist day the house starts leaking dream: one small impossibility a day (a door that wasn't there, one stair too many). Each is harmless, and each is a landmark for the night.

---

## 4. How prep becomes the dream

Every prep object has a **real effect** (on the step grid and the household) and a **dream effect** (on the arena). The two always agree, so learning one teaches the other. 02 resolves the push-side effects inside its push rule (02 §6.2).

![The same room at night: the real house with Theo's prep, and its dream version at ×2 with the ghost house in cyan.](img/03_real_vs_dream.jpg)
*Real and dream (a generic sitting room): rug → mud, closed door → a wall of stacked doors, lamp left on → lit ground, open window → cold wind, hearth → hazard maw, and the Sleeper tied to Theo by the Tether.*

**Conversion rules (binding for 02 and 05):**

1. **Things that stop the body become walls.** Closed or locked doors, barricades, stair gates, fireguards and sealed front doors are solid to the Sleeper. Locked and sealed doors also stop enemies. A push that meets one stops and **rattles** (§8.1).
2. **Things that slow or catch the body become ground.** Rugs become mud and catch the Sleeper; pillows become pillow dunes that take one step off a push starting in them (`PILLOW_PUSH`).
3. **Light becomes safety.** Lit ground: enemies can't spawn there and move at 80% speed in it. "Lit means seen."
4. **Air and sound become force and rhythm.** Wind from an open ground-floor window adds one step to drift and to pushes with a downwind part (`WIND_PUSH`, once per push). A radio adds a beat that attacks land on and widens the parry window by `RADIO_PARRY_BONUS` (+40 ms, 02).
5. **Living things become characters.** Pets become guardians; household members on their night walks become huge, slow **Lantern-bearers** (§6.3). The Undertow can't touch anyone awake (01).
6. **Hazards become landmarks you can see from anywhere in the room.** The hearth is a maw, the stair head a drop into dark water, the front door a gale. Hazard landmarks are red-orange, the only saturated warm colour in the dream (06 owns the look).

**Scale.** The dream is the real plan at **×2** (`REG_SCALE`, §14): a 4.8 m lounge is a 9.6 m arena and one 0.8 m step is 1.6 m of dream floor. The Sleeper is drawn at exactly ×2 her real size, about 3.0 m for Wren and 3.2–3.4 m for adults: big enough to read as a sleeper seen by a frightened child, and exactly matched to the steps the rules use (02 §2). Her dream position always equals her mapped real position.

---

## 5. Prep objects

### 5.1 The core table

Costs are Weight · minutes. **Fragile** prep resets every morning; **durable** prep stays until something undoes it. Dream effects are binding inputs to 02. Row numbers are stable: 02 cites them.

| # | Object / action | Verb | Cost | Lasts | Real effect (step grid, household) | Dream effect | Undone or countered by |
|---|---|---|---|---|---|---|---|
| 1 | Interior door: close | Nudge | 1 · 1 | fragile | Closed edge. A push into it stops and **rattles** (first rattle per obstacle per night free; later ones +1 Stir pip). Drift opens it at the cost of one extra drift step. | Wall of stacked doors; opens into a doorway when she drifts through. | Anyone whose route passes it; the Cat twist. |
| 2 | Door: lock (key found by Read or on a hook) | Heave | 2 · 3 | fragile | Locked edge. Drift can't open it. Rattles like row 1. | Solid wall to her **and** enemies. | A household member whose night walk needs the door bangs on it: +1 Stir pip, +1 Unease to them. Unlocked each morning. |
| 3 | Rug | Nudge (drag) | 1 · 3 | durable | **Catch** step: a push ends on it; drift pauses while she lies on it. Can't go on stair steps; on the stair-head step it **slips** (push +1). At a drop edge's landing step (Wren's bunk ladder) it catches the drop. | Mud: everyone at 55% speed. | A tidy routine straightens it (Kit). A dog scrunches it (bruise on the next push across it). |
| 4 | Pillows (top 4 stair steps, or 1 landing step) | Nudge | 1 · 2 | fragile | Stair falls 2 injuries → 1. On a hazard's approach step, a burn or bump becomes no injury. A push **starting** on pillows is 1 step shorter. | Pillow dunes; Theo bounces if he dashes in. | Tidy routines; the Cat twist knocks one set off a night. |
| 5 | Fireguard | Heave | 2 · 4 | durable | The fire becomes a wall: no burn. A push into it **rattles** (row 1 rule). | The maw gets a grille: a wall, not a hazard. | Nothing. |
| 6 | Stove knob / gas fire / heater off | Flick | 0 · 1 | fragile | Removes the heat hazard tonight *unless* a routine relights it (Mo's 23:45 nightcap relights the gas fire). | The maw goes cold: a dark wall. | Late routines; the Power Cut twist. |
| 7 | Lamp left on | Flick | 0 · 1 | fragile | Lights its own step and the 8 around it (≈ 1.2 m real). In the sleep-spot room: +1 Stir pip at 04:00 house time. | Lit ground (≈ 2.4 m dream): no spawns, enemies at 80% speed. | Lights-out routines on the route; the Lantern light Keepsake prevents it. |
| 8 | Night light (plug-in) | Nudge | 1 · 2 | durable | Lights its own step only; too dim to Stir. | A small lit circle. | A child takes it back to their room. |
| 9 | Window: open / close | Nudge | 1 · 2 | fragile | Ground floor open: wind (drift and pushes +1 step downwind, once per push). Upstairs open: the window step is a **fall hazard, 2 injuries**. Closing an open one removes both. | Wind streaks; dashes carry further downwind. | Bedtime routines; the Storm twist rattles open ones (+1 pip each). |
| 10 | Curtains | Flick | 0 · 1 | fragile | Open in the sleep-spot room: dawn comes early, so **the last dream hour ends at its Aftermath** (skips its Chime beat). Rest capped at 2. | A crack of pale dawn light that grows across the floor. | Morning routine. |
| 11 | Radio or music, low | Nudge | 1 · 1 | fragile | **Masks rattles and barks** in its room and the next: they add no Stir. | A beat (`RADIO_BEAT` 0.75 s): wind-ups stretch so impacts land on it; parry window +40 ms (`RADIO_PARRY_BONUS`, 02). Enemy sound tells 30% quieter: a real cost. | Lights-out routines; batteries die at 03:00 house time; the Power Cut twist. |
| 12 | Alarm clock (set early) | Nudge | 1 · 1 | fragile | She wakes early: **the night loses its last dream hour** (never fewer than 2). Rest capped at 2. | Dawn arrives an hour early. | Nothing. |
| 13 | Comfort object by the sleep spot (**Read it first**) | Nudge | 1 · 2 | durable | Drift period ×1.3 (`COMFORT_DRIFT`) while she's in that room. | **Sanctuary**: 3-step radius round the sleep spot, no spawns, lucidity 1 point per 2 s inside it, at most 50 per dream hour (`SANCTUARY_LUC`, 02). | If it's actually a Trigger: an elite spawns from it (05). |
| 14 | Trigger object removed or hidden | Nudge | 1 · 2 | durable | She asks for it at bedtime (+1 Unease to her) if she saw it go. | Tonight's waves −20%. | Her bedtime routine puts it back if her Unease ≥ 2. |
| 15 | Chair barricade | Heave | 3 · 5 | fragile | Blocks a stair or door edge; **rattles**. A push of 3 steps into it **bruises** (1 injury). Noisy: Unease +1 in the room. | Barricade: stops her; enemies climb over. | Anyone whose route crosses it moves it. |
| 16 | Stair gate (homes with a child or dog) | Nudge | 1 · 1 | fragile | Closed edge; drift opens it on the 3rd contact; **rattles**. | Lattice wall: stops her and Theo; enemies pass. | A dog noses it open; a parent opens it on their night walk. |
| 17 | Front-door keys hidden | Nudge | 1 · 2 | durable | Walking out becomes "stuck at the door": no wake; drift loops back. | The front door seals into a wall. | Morning search: +1 Unease to everyone the next morning. |
| 18 | Pet: "sleep with her" | Whisper | 0 · 2 | fragile | The pet sleeps in the sleep-spot room and blocks one step. After a heavy push in its room it moves to her side and blocks again. **Barks at rattles: +1 Stir pip** unless a radio masks it. | A pale guardian. | An uneasy owner (Unease ≥ 2) calls it out. |
| 19 | Person: "sit with her" | Whisper (favour) | 1 · 3 | fragile | A calm adult dozes in the chair by the sleep spot. Once a night, if she's out of bed in that room, they walk her back. **Snores at 02:00: +1 Stir pip** unless a radio masks it. | A Lantern-bearer seated by the bed. | Refuses if their Unease ≥ 1. |
| 20 | Person: "check her ankle / burn" | Whisper (favour) | 1 · 3 | — | Heals 1 injury. | — | Refuses if their Unease ≥ 2. |

![Prep sheet: twelve of the twenty core objects with cost, real effect, dream effect and what undoes them.](img/03_prep_sheet.jpg)
*The twelve objects most homes contain. The table above is the source of truth.*

### 5.2 Home-specific prep

Each home from 3 to 7 adds one object that answers its new hazard or rule (this answers 05's open question 4).

| # | Home | Object / action | Verb | Cost | Lasts | Real effect | Dream effect |
|---|---|---|---|---|---|---|---|
| 21 | 3 Edith | **Stop a clock** | Flick | 0 · 1 | fragile | On a bad day Edith follows the clock she can see; a stopped clock holds her at her chair-side routine, so she skips the late coal top-up (the fire burns low: no burn tonight). | That room's clocks agree: it **doesn't rearrange** when Theo looks away (04/05 own the shifting). |
| 22 | 4 Gordon | **Sawdust** on an oily step | Nudge | 1 · 2 | durable | The step stops being a slide step: a push ends normally there. | Grit on the black ice: Theo keeps his footing. |
| 23 | 5 Marta | **Towels** on a wet step or the bathroom threshold | Nudge | 1 · 2 | fragile | The step stops adding +1 to pushes (`WET_PUSH`); at the threshold, the bath's spreading water stops there. | A dry patch under the ice. |
| 24 | 6 Frank | **Cover a mirror** | Nudge | 1 · 2 | fragile | Frank's round uncovers mirrors on his route ("regulation"). | Mirror You (05) can't form from that room's mirror tonight. |
| 25 | 7 Neville | **Sandbags** across a doorway | Heave | 2 · 4 | durable | A dry, closed edge for water; to the Sleeper it is a low wall that **doesn't rattle**. | The sluice can't flood past it. |

### 5.3 Fragile and durable

Fragile prep (doors, locks, pillows, lights, windows, music, alarm, pets, barricades) resets each morning, so each day is a fresh plan. Durable prep (rugs, fireguard, night lights, comfort and trigger moves, hidden keys) accumulates, so the house gets safer across a home while the nights escalate (04, 05) and the twist arrives (§12.2). **Exactly 6 of the 20 core entries are durable**, so most days still hold real choices.

### 5.4 Combos that exist only because two systems overlap

1. **Rug + wind**: a ground-floor window blows drift downwind and a rug at the downwind wall catches it. Two Weight make a room a funnel.
2. **Radio + dog**: the dog guards but barks at rattles; the radio masks the bark. A guardian with no Stir cost, as long as nobody switches the radio off.
3. **Lamp + comfort object**: lit ground plus a Sanctuary at the bed means no spawns within 3 steps. But a lamp in her room adds a Stir pip at 04:00, so it pays only on nights with few rattles.
4. **Hidden keys + calm household**: walking out becomes "stuck at the door", and a calm night walker finds her there and walks her back. Cost: tomorrow everyone's Unease rises by 1.
5. **Closed door + heavy enemy**: a heavy push into a closed door stops dead but rattles. Planning *where* a heavy shove can land if it gets past Theo (v1.4) now includes "against a door I closed, once". The second time costs a pip (02 calls this door-parking).

---

## 6. The household

![Exploded cutaway of The Heron: Mo's flat over the bar, hazards, drift paths, prep and the household.](img/03_house_cutaway.jpg)
*The Heron, night 2 plan. The amber path runs from Mo's bed across the landing and ends on the rug one step before the back-stairs head; pillows cover the top four back stairs. The blue path shows where she would drift from the settle in the bar: to the cellar trapdoor. The lounge door is shut by Mo's own habit and the bar door bolted on Kit's round: household help, not Theo's prep.*

### 6.1 Household cards

Every person and pet in a home has a card, authored as data (§14.6).

| Field | Example: **Kit** (canon ruling 12), the barman who lodges in the back room at The Heron |
|---|---|
| **Routine** | **23:35 close-down round** (bar, back stairs, landing); **23:50 lights-out round** (landing light off, bar door bolted); **03:30 bins walk** (landing → back stairs → yard → back to his room) |
| **Tidy rule** | Straightens rugs and returns pillows to the lounge sofa on his round's route |
| **Receptive when** | After 23:45 ("tired") and Unease 0 |
| **Suggestions** | "Leave the landing light on" · "Put the bell away" (favour) · "Sit with her" (favour) · "Check her ankle" (favour) |
| **Sees Theo** | No |
| **Night role** | Lantern-bearer on his bins walk: walks her back if calm, wakes her if Unease 3 |

**Receptiveness tells.** A receptive person's breath shows faint frost. Children and pets are always receptive. Whispering to someone who isn't receptive fails, still costs the 2 minutes and adds +1 Unease.

### 6.2 Unease

| Trigger | Unease |
|---|---|
| Sees an object move (line of sight, ≤ 8 m) | +1 |
| Theo within 1 m for 2 s (the chill) | +1 |
| Failed Whisper | +1 |
| Heave in the same room | +1 |
| A dog barking at nothing for 3 s in their sight | +1 |
| Keys missing in the morning | +1 to everyone |
| Each dawn | −1 |

| Level | Behaviour |
|---|---|
| 0 calm | Normal routine. Their night walk **walks an out-of-bed sleeper back** to her sleep spot (02's *Guided* state: drift timer resets, no Stir). |
| 1 alert | Watches. Whispers to them fail. |
| 2 checking | At each routine slot, undoes one fragile prep in the room they're in (the most recently placed). |
| 3 spooked | Their night walk adds +1 Stir pip passing her room. If they find her out of bed she **wakes**. |

**A negative loop, on purpose.** Unease stops the optimiser's "prep everything everywhere". The more you move things in sight, the more the house moves back. It caps at 3 and decays at dawn, so one clumsy day doesn't ruin a home. **Home 1 has no Unease**: Jo's checks are fixed and the meter is hidden until Home 2 introduces Whisper.

### 6.3 At night

Household members who get up at night appear in the dream as **Lantern-bearers**: huge, slow, lamp-carrying silhouettes crossing the house on their real route at their real time (the house clock, §8.1). Awake people are beyond the Undertow (01), so enemies avoid their light. A calm one reaching the Sleeper walks her back to bed at 0.6 s a step (`GUIDE_STEP_TIME`, 02). An uneasy one is a threat, so a good day protects the night twice. Pets appear as guardians (row 18). Children who see Theo by day **see him in the dream too**: a child's night walk can end at Theo instead of at the Sleeper, which makes a lure.

### 6.4 Children and pets

- **Children** always accept Whispers but act in children's ways: leave their night light on, sleep in a parent's bed, let the dog upstairs. A frightened child climbs into the dreamer's bed and **wakes her** if any household Unease is 3 at the child's night slot.
- **Pets** follow Theo by day (dogs) or stare at him (cats). An adult who sees a dog barking at nothing for 3 s gains +1 Unease. Whisper "settle" stops it (0 · 1).

### 6.5 Dreamers who live alone

Five of the seven Lowmere dreamers live alone (01). Their household is **their own habits and the house's devices**, authored as cards with the same fields:

| Home | "Household" | Tidy or undo rule | Night walk |
|---|---|---|---|
| 1 Wren | **Jo** (her mum) | Jo looks in at 22:00 and closes Wren's door | 02:00 check: if Wren is out of bed, Jo walks her back (always calm in Home 1) |
| 3 Edith | **Edith's labels** | On a good day she puts anything moved back where its label says (unless Theo moves the label too, 0 · 1) | Bad days: a 01:00 wander to the kitchen |
| 4 Gordon | **Gordon's workshop habits** | Leaves tools out (soft hazards) and an oily floor; locks the workshop door at 22:30 | None: he sleeps like a stone |
| 5 Marta | **The flat and the stairwell** | Neighbours' doors bang in the stairwell (house noise, §12.1) | She runs the bath in her sleep (§12.1) |
| 6 Frank | **Frank's own round** | Checks every door at 23:00, shuts them "by regulation", locks the front, uncovers mirrors | 03:00 round of the ground floor: calm, walks her back |
| 7 Neville | **Timers and dehumidifiers** | A flood-drill card changes which doors and gates are shut each night (§12.1) | None |

A dreamer living alone can't be Whispered into favours, so those homes lean on objects, light and Keepsakes, which is part of the campaign's variety.

---

## 7. The sleep spot (bed and room choice)

Each home has **2–3 sleep spots**. The default is her bed. Alternatives need a **lure**, which Listen previews. Every spot obeys 04's bed invariant (no injuring hazard within 3 steps; a hazard within 6) and validator I7 (§14.5). Home 2 example:

| Sleep spot | Lure | Near hazards (steps) | Trade |
|---|---|---|---|
| **Bed** (the flat) | none | bath 5, fire-escape window 5 (if open), back-stairs head 8, gas fire 9 (through the lounge door) | Default. Long path to the stairs; the lounge door is the gate to the fire. |
| **Settle** in the bar | Radio in the bar (1 · 1) + Whisper Mo, tired, "sit down a minute" (2) | cellar trapdoor 4, pub door 6 | No stairs, but the trapdoor is close: pairs with a rug between them. |
| **Armchair** in the lounge | Whisper Kit, tired, "leave the telly on for her" (2) | gas fire 3 (with a rug slot between, per 04) | Short drift to the fire: needs the fireguard (2 · 4). |

The spot locks at Lights out. No prep makes a night unlosable (I7).

---

## 8. Consequences: Stir, Rest, debt and injuries

### 8.1 Stir (one meter, three pips, shared with 02)

Canon ruling 4: **one wake meter, Stir, of 3 pips**, shown as three small moons on the night HUD (02 §10).

- **The fight's half (02 §7.4):** pushes, bumps and rattles add points to the *current pip*, which drains when shoves stop. Clustered heavy shoves set a pip; spaced shoves never do. Hits on Theo add nothing (v1.4).
- **The house's half (this chapter):** each event below sets **one whole pip** at once:

| House noise | When | Masked by a radio? |
|---|---|---|
| The **second and later rattle** of the same obstacle (door, lock, fireguard, barricade, stair gate) tonight. The first rattle of each obstacle each night is free | on the push | yes, in its room and the next |
| A pet's **bark** at a rattle (row 18) | on the rattle | yes |
| A **lamp** left on in the sleep-spot room | 04:00 house time | no |
| A **spooked** household member (Unease 3) passing her room | their night walk | no |
| **Snoring** of a person sitting with her (row 19) | 02:00 | yes |
| Banging on a **locked door** a night walker needs | their night walk | no |
| House-rule and twist noise (Storm: each open window; Marta's stairwell doors; §12) | their scheduled time | rule by rule |

- **Pips stay all night.** At each chime the fight's current pip empties; set pips do not. **The third pip wakes her.** The *Gentle stir* assist makes it 4 pips.
- **The house clock at night.** Each night's house time runs from **00:00 to 06:30**, split evenly over its dream hours: 2 h 10 min of house time per dream hour in a 3-hour night, 1 h 37.5 min in a 4-hour night, 1 h 18 min in a 5-hour night. House events fire at their clock time inside the matching dream hour (02's `run_schedule`). Events timed before midnight fire at the start of hour 1. Example: Kit's 03:30 bins walk falls 80 minutes into hour 2 of a 3-hour night, which is 80 ÷ 130 × 180 s ≈ **111 s** into that hour.

### 8.2 Rest and sleep debt

| Outcome | Rest | Debt change | Clue |
|---|---|---|---|
| Dawn with Stir ≤ 1 pip and no injury tonight | 3 | −1 | sharp clue line + a bonus Impression tomorrow |
| Dawn with 2 pips, or a soft injury tonight, or Rest capped (alarm, curtains) | 2 | 0 | clue line |
| A dream hour lost to Stir, a household waking or Theo's Nerve (02), then **Let morning come** | 1 | +1 | fainter clue line |
| A dream hour lost to an ending hazard, then **Let morning come** | 0 | +1 | fainter clue line |

- **Try again** (04) restores the lost hour's chime checkpoint: Stir, lucidity and injuries as they were at the chime. Only *Let morning come* keeps a hazard's injuries and pays the table above.
- **Climax nights must be won** (04): only *Try again* is offered.
- **Sleep debt** (0–3) is the dreamer's and resets for each new home. Each point means she goes to bed **8 minutes earlier** (Waking Hour 45 → 37 → 29 → 21), her **drift period ×0.85** (`DEBT_DRIFT`) and Theo's **Nerve −15** in the dream (`NERVE_PER_DEBT`, 02). A positive loop, **capped at 3**, with a comeback: one Rest-3 night removes a point.

### 8.3 Injuries (carried across the nights of a home)

Counts match 02's hazard table (02 §7.3).

| Injury | Caused by | Count | Effect until healed |
|---|---|---|---|
| **Sprain** | stairs, cellar trapdoor, inspection pit (pillows on stairs: 2 → 1) | 2 | Limp: drift period ×1.5 (slower) (`SPRAIN_DRIFT`). |
| **Burn** | stove, hearth, gas fire, range | 1 | She avoids heat: drift treats heat steps as walls and reroutes. Late heat routines are skipped. |
| **Fall** | an open upstairs window or balcony door | 2 | As sprain. Listen shows it as the brightest hazard in the house. |
| **Bruise** | a 3-step push into a barricade | 1 | None; heals by itself at the next dawn. |
| **Cut foot** | broken glass (Renovation twist), a **soft** hazard: no wake | 1 | Her steps leave a trail that enemies home in on (02, 05). |
| *Soaked* (no injury) | bath, pond, flooded floor | 0 | Wakes her. |
| *Walked out* (no injury) | front or back door, ground-floor window | 0 | Wakes her. |
| *Ladder slip* (no injury) | the drop edge of Wren's top bunk with no rug below | 0 | Wakes her (a falling-dream jolt). |

**Healing:** Whisper "check her ankle" (row 20), 1 Weight · 3 minutes, heals one. **`INJURY_LIMIT` = 3 in one home** (= 02 `MAX_INJURIES`). At three, the next morning offers a choice: **retry the last night** from Lights out (prep intact) or **retry the last day** from its start (clock, Weight and prep restored). Never more than about 20 minutes lost and never a game over. Injuries reset between homes.

**Why injuries change behaviour instead of adding a health bar:** canon has no body HP. An injury that reroutes drift changes what the *right prep* is tomorrow. That's a decision, not a smaller number.

---

## 9. A home: nights, the climax and the arc

Canon ruling 3 and 04: **3 nights** in Homes 1, 2 and 8; **4 nights** in Homes 3–7. Every night is preceded by a Waking Hour.

| Step | 3-night home (H1, H2, H8) | 4-night home (H3–H7) | What's new |
|---|---|---|---|
| Day 1 | 60 min, 6 Impressions | same | Meet the house; household cards hidden until read. The house rule shows its first sign. |
| Night 1 | 3 dream hours (H8: 4) | 4 dream hours | **Teach** (04): the home's new thing, alone. |
| Day 2 | 45 min, +4 Impressions. **Twist arrives** (H2) | 45 min, +4 | Durable prep remains. |
| Night 2 | Escalate + twist | Escalate | |
| Day 3 | **Climax day**: with ≥ 2 Echoes, the **Answer** appears | 45 min, +4. **Twist arrives** | |
| Night 3 | **Climax** (must be won; H8: 5 hours) | Twist | |
| Day 4 | — | **Climax day**: the Answer | |
| Night 4 | — | **Climax** (must be won) | |
| Rest Beat | 01's scene, played at the climax's end | same | Keepsake effect choice. |
| Epilogue morning | Draught mode, **no clock**: walk the house as it wakes. With True Rest, the dreamer's **act of truth** (01) happens in front of you | same | Story only; no prep. |

**The Answer** is a story object (01) that the dreamer needs at her bedside on the climax night, placed as a 0 · 3 prep. It lets the climax's last phase be *resolved* rather than survived (04, 05). Home 2's Answer: **hang the Last Orders bell by her bed**, so Theo can ring it in the dream (01's Rest Beat).

**Home 1, day 1 (the first Waking Hour of the game).** Wren's bedtime is 21:30, so the hour runs 20:30–21:30. Drift is off on Home 1's first two nights (04), so Listen shows hazard rings and the **drop at the ladder gap** of her top bunk instead of a trail. The first room teaches by layout: the rug lies by the bunk, and the Keeper's line is about edges. Theo drags the rug to the ladder foot (1 · 3) and Reads Wren's shoebox. That is all of Home 1's day 1 (02 §15 begins that night).

**Endings per home** (01 owns the scenes): every home ends in its **Rest Beat**. **True Rest** = all 3 Echoes found before the climax night, and the climax night won with no injury that night (01's proposal; 04 owns the final rule). No ending blocks the campaign; Ending C needs all seven True Rests (01).

---

## 10. Systems map

![Systems map: what each system produces, consumes and modifies, by layer.](img/03_systems_map.jpg)
*Every system has at least two edges. Read left to right: the day produces prep, the night turns it into outcomes, the dawn feeds back into the next day.*

| System | Produces | Consumes | Modifies |
|---|---|---|---|
| Clock (Minutes) | the day's action budget | every verb; sleep debt shortens it | when routines fire relative to your actions |
| Weight | physical prep | Nudge, Heave, favours | Prep state |
| Read | fear card, tags, routine cards, Echoes, clues | Minutes | what's worth prepping; the Answer; True Rest |
| Listen | drift and hazard preview | nothing | player knowledge (no state) |
| Prep state | real-grid edges and steps; dream terrain | Weight, Minutes | step grid, dream terrain, Stir sources, Unease |
| Household | undo actions, walk-backs, Stir pips | Unease | Prep state, night outcome |
| Sleep spot | the Sleeper's start step | lure prep | which hazards are near |
| Step grid (Sleeper graph) | drift paths, hazard contacts | pushes (02), drift, Steers | night outcome |
| Lucidity (02) | Steers, Residue | parries, kills, Sanctuary | step grid tonight, Weight tomorrow |
| Stir (02 + this chapter) | wake at the third pip | clustered shoves on her, house noise | night outcome, Rest |
| Night outcome | Rest, injuries, debt, clue quality | — | next day's Clock, grid, Impressions |
| Sleep debt | shorter Waking Hour, weaker Theo, faster drift | bad nights | Clock, Nerve (02), drift period |
| Injuries | drift rules, routine changes | hazard contacts | grid, routines, home retry |
| Keepsakes | new verbs and rules | finished homes | Weight, verbs |

**Loops and their caps.**
- **Residue (positive):** banked lucidity → Weight → better prep → easier night → more lucidity. **Capped at +2 Weight**, and banking costs Steers tonight.
- **Sleep debt (positive):** capped at 3; one Rest-3 night removes a point.
- **Durable prep (positive, within a home):** offset by escalating nights and the twist; resets between homes.
- **Unease (negative):** stops brute-force prep; decays 1 a dawn.
- **Injuries (mixed):** a sprain slows drift (easier) but burns the home's retry budget. It changes the problem rather than only worsening it.

**Situation generator.** Each night differs by (a) the fear card, (b) which fragile prep you rebuilt, (c) the sleep spot, (d) household Unease and routine timing, (e) injuries carried, (f) the house rule and twist. **Invariants:** I7 (a hazard is always reachable) and 04's bed invariant. Homes are hand-made; the variety is in the *combination*, not random layouts.

---

## 11. Economy and numbers (single source)

| Name | Value | Rationale |
|---|---|---|
| `WH_MINUTES` / `WH_MINUTES_DAY1` | 45 / 60 in-game minutes | Binds when you read every new Impression and prep fully (below). |
| `WH_REAL` (estimate) | ≈ 6 / 8 real minutes | Walking is free, so real time varies; used only for the campaign sum. |
| `DEBT_MINUTES` | −8 per debt point | Tired people go to bed earlier; investigation is squeezed first. |
| `WEIGHT_BY_HOME` | 4, 4, 5, 5, 6, 6, 7, 7 | Slow growth; homes gain objects and rules faster than Weight grows. |
| `RESIDUE_RATE` / `RESIDUE_CAP` | 100 lucidity points (`LUC_PIP`, 02) → +1 Weight / +2 | One full pip held at dawn = a Steer not spent tonight = one rug tomorrow. |
| `READ_MIN` / `READ_MIN_KNOWN` | 4 / 2 | Reading costs real time; Practised Eye rewards knowledge. |
| `IMPRESSIONS_DAY1` / `_LATER` | 6 / 4 | 14 per 3-night home, 18 per 4-night home. |
| `ECHOES` | 3 per home | 01. Two unlock the Answer; three are needed for True Rest. |
| `UNEASE_MAX` / decay | 3 / −1 per dawn | §6.2 |
| `STIR_PIPS` | 3 (Gentle stir: 4) | Canon ruling 4; same constant as 02. |
| `STIR_NOISE` | +1 whole pip per house event; first rattle per obstacle per night free | §8.1; same as 02. |
| `INJURY_LIMIT` | 3 per home | = 02 `MAX_INJURIES`. |
| `DEBT_MAX` | 3 | = 02 `MAX_DEBT`. |
| `NIGHTS_PER_HOME` | 3, 3, 4, 4, 4, 4, 4, 3 (= 29) | Canon ruling 3. |
| `HOURS_PER_NIGHT` | 3 (H1–H2), 4 (H3–H7), 4 / 4 / 5 (H8) | 04, 02 §14.7. |
| `HOUR_REAL` | ≈ 3 min (Quiet 0:40, Wave to 1:50, Aftermath to 2:30, Chime to 3:00) | 04. |
| `NIGHT_CLOCK` | 00:00–06:30 house time, split evenly over the hours | §8.1. |
| `CELL` | 0.8 m (one Sleeper step) | Canon ruling 2; = 02 `STEP`. |
| `REG_SCALE` | 2 in every room | Canon; a 4.8 m room becomes a 9.6 m arena. |
| `MUD_SPEED` | 0.55 | Greybox value. |
| `LIT_AREA` / `LIT_SLOW` | own step + 8 neighbours (≈ 1.2 m real, 2.4 m dream) / 0.80 | |
| `NIGHT_LIGHT_AREA` | own step | |
| `WIND_PUSH` / `PILLOW_PUSH` | +1 / −1 step, once per push | = 02. |
| `COMFORT_DRIFT` / `DEBT_DRIFT` / `SPRAIN_DRIFT` | ×1.3 / ×0.85 per point / ×1.5 | = 02 §7.2. |
| `SANCTUARY_RADIUS` / `SANCTUARY_LUC` | 3 steps / 1 point per 2 s, cap 50 per hour | = 02. |
| `RADIO_PARRY_BONUS` / `RADIO_BEAT` | +40 ms (3 ticks) / 0.75 s | Applied by 02 (§6.3, §12). |
| `ALARM_HOURS` | −1 dream hour (never below 2); Rest capped at 2 | |
| `CURTAINS_DAWN` | the last hour ends at its Aftermath; Rest capped at 2 | |

**Derived consequences (arithmetic shown).**
- **Minutes bind on a full day.** Home 3, day 2 (Edith, 5 Weight): read 4 new Impressions = 16 min. Five 1-Weight Nudges at about 2.2 min = 11. Two Whispers to Edith = 4 (suggestions only: a dreamer who lives alone has no one to do favours). Two Flicks = 2. One Wait = 5. Total 16 + 11 + 4 + 2 + 5 = **38 of 45**, leaving 7 minutes for one more read or a mistake. Skipping two reads gains 8 minutes but no Weight, so **reading competes with whispers, flicks and waiting, not with objects.**
- **Debt squeezes investigation first.** At debt 2 the day is 45 − 16 = 29 minutes. The same prep (11 + 4 + 2 + 5 = 22) leaves 7: one read. A tired dreamer is harder to understand, which is the point.
- **Residue trade.** Holding 200 lucidity to dawn costs two Steers tonight (two steps toward bed) and buys two Weight tomorrow (two rugs, or a fireguard). The cap stops a skilled parrier snowballing: at most 7 + 2 = 9 Weight on any day (10 with the beer mat's *Settle the tab*).
- **One night in real minutes** = hours × 3 + 1 (intro, flyover and dawn report): 3 hours = 10, 4 hours = 13, 5 hours = 16.
- **Days in real minutes** = 8 for the first + 6 for each later day: 3-night home 8 + 6 × 2 = 20; 4-night home 8 + 6 × 3 = 26.

**Campaign length** (story and retry rates from 04 §1.3; retries counted on night time):

| Home | Nights | Hours per night | Nights (min) | Days (min) | Story | Retry | Total |
|---|---|---|---|---|---|---|---|
| 1 Wren | 3 | 3, 3, 3 | 3 × 10 = 30 | 20 | 12 | 10% × 30 = 3.0 | **65.0** |
| 2 Mo | 3 | 3, 3, 3 | 30 | 20 | 10 | 15% × 30 = 4.5 | **64.5** |
| 3 Edith | 4 | 4 each | 4 × 13 = 52 | 26 | 8 | 20% × 52 = 10.4 | **96.4** |
| 4 Gordon | 4 | 4 each | 52 | 26 | 8 | 20% = 10.4 | **96.4** |
| 5 Marta | 4 | 4 each | 52 | 26 | 10 | 25% = 13.0 | **101.0** |
| 6 Frank | 4 | 4 each | 52 | 26 | 8 | 25% = 13.0 | **99.0** |
| 7 Neville | 4 | 4 each | 52 | 26 | 10 | 30% = 15.6 | **103.6** |
| 8 Ruth / Theo | 3 | 4, 4, 5 | 13 + 13 + 16 = 42 | 20 | 20 | 30% × 42 = 12.6 | **94.6** |
| Hub (04) | | | | | | | **40** |
| **Sum** | **29** | | **362** | **190** | **86** | **82.5** | **760.5 min = 12.7 h** |

Check: 362 + 190 + 86 + 82.5 + 40 = 760.5. A player who never retries: 760.5 − 82.5 = 678 min = **11.3 h**. Both sit inside canon's 10.5–13 h and agree with 04's 12.7 h median.

**Tuning levers, in order:** `WH_MINUTES` (±10) if days feel rushed or slack. Then `READ_MIN` (3 or 5). Then `WEIGHT_BY_HOME` (shift the curve one home earlier or later). Halve or double first, then narrow.

---

## 12. House rules: keeping it fresh for 10+ hours

### 12.1 One rule per home

Each rule flips at least one right answer from an earlier home. 01 owns the cast and 04 the order; the rules below are built on 01's houses and canon's mechanic per home.

| Home | Rule | What changes | The right answer it flips | Taught by |
|---|---|---|---|---|
| 1 Wren · 14 Gull Lane | **Mum's checks** (tutorial) | Jo looks in at 22:00 and 02:00 on fixed times. No Whisper, no Unease. Wren sleeps in the **single bed**; her old bunk bed stands beside it and its **top bunk** is the hazard: asleep she climbs the ladder, and the gap in its guard rail is a drop edge (ladder slip unless a rug is at the ladder foot). Steep stairs that turn at the bottom; the front door opens onto Gull Lane. | — (baseline: Listen, Read, Nudge, rugs, doors) | Day 1: the rug by the bunk; day 2: doors; day 3: tags and the Answer. |
| 2 Mo · The Heron | **Closing time** (the Tidier) | Kit's 23:35 close-down round straightens rugs and returns pillows on the bar, back stairs and landing. **Whisper and Unease** arrive. Mo sleepwalks down the back stairs toward the bar (01): the cellar trapdoor is the deepest hazard. | "Prep early" becomes wasteful: prep after the round, off the route, or ask Kit while he's calm. | Day 1: you watch the round happen. |
| 3 Edith · No. 1 Causeway Cottages | **Labels** (good days and bad days) | Lives alone. Good days (1 and 3): her labels put moved objects back unless Theo moves the label too (0 · 1). Bad days (2 and 4): no tidying, but her routine times slip ±30 minutes unless a clock is stopped (row 21). | A routine you could time becomes one you must anchor. | Day 1: Read the label drawer. |
| 4 Gordon · behind Dace Motors | **The workshop** | Lives alone. The workshop floor is **oily**: a push onto it slides to the next obstacle or rug, at most 4 steps (`SLIDE_MAX`, 02). A rug on an oily step slides with her and **doesn't catch** unless sawdust (row 22) is down first. The inspection pit is the drop. | Rugs stop being the universal answer. | Day 1: Listen shows a trail that skates. |
| 5 Marta · Flat 3, Wharf House | **The bath runs** | Lives alone. From 03:00 house time she sleepwalks to the bath and runs it: from then on the bathroom's water spreads one step into the hall each dream hour (wet steps: pushes +1, `WET_PUSH`). Stairwell doors bang at 01:30 (+1 pip unless a radio). | Water stops being one hazard step and becomes a growing floor; towels (row 23) hold a threshold. | Day 1: a tide mark on the hall carpet. |
| 6 Frank · the Police House | **The round** | Frank's 23:00 round shuts **every** interior door "by regulation" and uncovers mirrors. Doors are walls everywhere, which tempts door-parking (02): each second rattle is a pip. | Closed doors go from free help to a noise budget. | Day 1: you watch him walk it. |
| 7 Neville · 9 Brackenfield Close | **Flood drill** | Lives alone. Each evening his flood-drill card (A, B or C, seeded per night and Readable) shuts a different set of internal doors and gates, so **the step grid changes each night** (canon: the house rearranges). One Sleeper (02 §7.2). Sandbags (row 25) hold a doorway whatever the card. | A plan that worked last night is wrong tonight. | Day 1: Read the drill card on the fridge. |
| 8 Ruth and Theo | **Two houses** | Ruth's house (No. 6 Causeway Cottages) on nights 1–2: the floor slopes to the front door (drift +1 toward it), and the scarf she ties from her ankle to the bedpost is an anchor edge she can't pass while it's tied. Night 3 is Ward 3, Bed 4, with Precious's rounds as the household. | Prep in one place serves a dream built from both. 01 and 04 own the staging. | 01 §9. |

### 12.2 Twists (remix deck)

Homes 2–7 get one twist each, arriving on **day 2 of a 3-night home** or **day 3 of a 4-night home**, and lasting to the end of the home. No repeats; 04 may reseed.

| Home | Twist | Effect | Question |
|---|---|---|---|
| 2 Mo | **Storm** | Each open window rattles: +1 pip at 01:00. Power flickers at 02:00: lamps off for one house hour. | Is your safety built on light, or on an open window? |
| 3 Edith | **Cat** | A stray Edith feeds gets in, knocks one pillow set or rug corner per night, and sees Theo. | Can your plan lose a piece? |
| 4 Gordon | **Snow** | Walking out the front door becomes a 1-injury fall on ice (validator checks the bed invariant with it). | Does the front door matter now? |
| 5 Marta | **Guest** | A friend sleeps on the sofa: that sleep spot is gone and the guest is a waker (Unease starts at 1). | Can you plan with one spot and a stranger? |
| 6 Frank | **Renovation** | The station's back office is being cleared for his retirement: broken-glass steps (cut foot, soft) and a ladder (drop edge). | Can you reroute drift round a new hazard? |
| 7 Neville | **Power cut** | No electric light, radio or dehumidifier timers; candles (Flick 0 · 1) give lit ground, but a candle on a push path tips and makes a new burn step. | Light becomes a risk to place. |
| spare | Visitor's dog | A second pet that doesn't see Theo and wanders on a routine route (moving block). | Kept in reserve for 04. |

**Perceived variety.** Across 8 homes the player meets 8 rules, 6 twists, 7 Keepsakes (14 effects) and 5 home-specific prep items. The noticeable axes are the house shape (a new drift puzzle), who lives there (new undo and help patterns) and the rule (a flipped right answer). None is a reskin.

---

## 13. Meta progression: what Theo keeps

| Carries over | How | Notes |
|---|---|---|
| **Keepsakes** | Each home's Keepsake (01) is gained at its Rest Beat; choose **one of its two effects**. **3 slots**; swap at each home's arrival, after the house rule is shown. The other effect can be chosen instead on a replay of that home. | Horizontal: each is a verb or rule. |
| **Weight curve** | +1 at homes 3, 5 and 7 | Small and named in §11. |
| **Practised Eye** | Object types read before (photos, letters, toys, clothes, tools…) take 2 minutes. | Knowledge progression; respects time. |
| **The Casebook** | Every clue, Echo, routine card and fear card, kept and cross-linked. The crash-night links are 01's spine. | Story progression. |
| Not carried | Injuries, debt, Unease, durable prep, Residue | Each home starts clean. |

**Keepsake effects** (objects from 01; effects proposed here):

| Home | Keepsake (01) | Effect A | Effect B |
|---|---|---|---|
| 1 | Paper lantern (Letter No. 1) | **Lantern light**: one light you set a day can't be switched off by anyone. | **Lantern trail**: Listen also shows every household night walk and its time. |
| 2 | Beer mat, *MARSH* crossed out | **On the house**: once a day, one Nudge costs 0 Weight. | **Settle the tab**: Residue cap +1 (to +3). |
| 3 | Chalk stub | **Chalk line**: draw one line of 3 steps a night; drift treats it as a wall (pushes ignore it). | **Board work**: Read from 8 m and through closed doors. |
| 4 | Car keys with the lantern fob | **Spare key**: once a day, lock any door without finding its key. | **Central locking**: tie two doors; closing one closes the other. |
| 5 | D-lock | **Locked down**: one rug or pillow set a day can't be tidied, moved or slid. | **Through the glass**: Whispers to children and pets work from any room and cost 0 minutes. |
| 6 | Frank's notebook | **Strike it out**: once a day, rewind 10 minutes (actions, clock and Unease undo). | **Witness statement**: Listen also shows tonight's Stir sources as ripples (rattle-prone doors, barks, house noise). |
| 7 | Sluice key | **Open a crack**: one door a day left ajar is neither wall nor rattle to the Sleeper, but stays a wall to enemies. | **Hum**: a Whisper (0 · 2) in a room gives it the radio effect without a radio. |

Pure number changes: *On the house*, *Settle the tab*, *Board work* and *Through the glass*: 4 of 14, under one in three. The sluice key arrives before Home 8 only, so its effects matter in the final home alone.

**Strategy triangle for builds.** *Fortress* (Spare key, Central locking, Chalk line) beats drift but feeds rattles. *Quiet house* (Lantern light, Hum, Witness statement) beats Stir but leaves pushes uncaught. *Shepherd* (Lantern trail, Through the glass, Locked down) uses the household and pets as anchors but collapses when Unease climbs. Each is beaten by a different home: Frank's round hurts Fortress, Neville's power cut hurts Quiet house, the homes where the dreamer lives alone starve Shepherd.

---

## 14. Real ↔ dream mapping spec (for level designers and engineers)

![Mapping spec: Mo's lounge on the 0.8 m grid, its dream version at ×2 turned 90°, a portal seam to a Fold zone, and how a push arrow maps.](img/03_mapping_spec.jpg)
*Similarity transforms keep angles, so the push arrow in the dream and the real push point at the same hazard.*

### 14.1 Units and grid

- The real house is authored in metres, Y up, at game scale (04 sets interiors at 1.2× real UK size). Storey height is fixed per home.
- **The step grid**: walkable floor sampled into **0.8 m steps** (`CELL`), 8-connected. 02 owns how pushes snap (8 directions with axis bias, 02 §6.2); this chapter owns the grid.
- Each step stores: `floor` (normal, rug, pillows, stair k/N, threshold, wet, oily), `hazard` (none, or type + class ending/soft + injuries + wake flag), `light`, `wind` (direction), `heat`, `anchor` (pet, person, chalk), `room_id`.
- Each edge stores: `open`, or `door(closed | locked)`, `guard` (fireguard), `barricade`, `gate`, `rail`, `drop(landing_step)`, `sandbag`, and a per-night `rattle_count`.
- Stairs are a chain of steps with `stair k/N`. A push onto `stair 1/N` from the stair head is a fall. Pushes up the stairs climb one step.

### 14.2 Room transforms

Each room *r* has `pivot_r` (real), `anchor_r` (dream), `θ_r ∈ {0°, 90°, 180°, 270°}` and the fixed scale **S = `REG_SCALE` = 2**:

**D = 2 · Rot(θ_r) · (P − pivot_r) + anchor_r**, and for directions: **d_real = Rot(−θ_r) · d_dream**.

- Only similarities on the floor plane (uniform ×2, quarter turns, offset). No shear or stretch below 2 m of dream height. **Above** 2 m anything goes: ceilings vanish, walls lean, doors stack. That's where the surreal architecture lives.
- **Quarter turns only**, so walls stay on the grid and the 8-way snap stays exact (02's `register` is an integer rotation). An arrow aimed at the dream maw is aimed at the real hearth.
- **One θ per storey for the Sleeper's rooms (I8).** A push that crosses a doorway must keep its meaning, so every room the Sleeper can reach on a storey shares θ. Rooms she can never reach, and Fold zones, may turn freely. Home 6's mirror night (02) flips x for the whole night.
- The Sleeper's dream position is always `D(real position)` in her current room.

### 14.3 Connecting rooms: portals, seams and Fold zones

Each real door edge becomes a **portal** on the matching dream wall. Portals may join rooms that are far apart, upside down or nested: impossible architecture without breaking the grid. **Fold zones** are dream-only spaces (endless corridors, the stair that keeps going, Mo's bar stretching into fog) that hold **no Sleeper steps**. The Tether and ghost house still show through them toward her real position. 02 and 07 decide how Fold-zone traversal feels; the rule here is that nothing in a Fold zone can push her. Fold zones are also where small homes get extra fight space (02 open question 1).

### 14.4 The ghost house

The real geometry below 2.0 m, run through the same room transform, is drawn as faint cyan edges in the dream; hazard steps draw as red-orange outlines. It's the same data, so it can't disagree. 07 owns the URP pass.

### 14.5 Validator (headless, runs on every house file in CI)

| ID | Invariant | Check |
|---|---|---|
| I1 | Floor transforms are similarities with S = 2 and θ a quarter turn. | Read the transform. |
| I2 | Every real step maps to exactly one dream point; Fold zones contain no steps. | Map all steps; point-in-polygon against Fold zones. |
| I3 | Every real door edge has a dream portal on the matching wall, within 10% of its position along it. | Compare normalised wall coordinates. |
| I4 | Every hazard step has a dream landmark visible from ≥ 60% of the room's dream floor. | Raycast from a 1.5 m sample grid. |
| I5 | Each sleep spot's dream position has ≥ 3 m of clear floor around it. | Clearance query. |
| I6 | Stairs: step k of N maps to dream stair fraction k ÷ N. | Read stair metadata. |
| I7 | From each sleep spot, under the best prep the home's maximum Weight can buy, ≥ 1 hazard is still reachable within 8 steps. | Bot: greedy prep search + BFS on the grid. |
| I8 | Every room the Sleeper can reach on one storey shares one θ. | Flood-fill reachable rooms per storey; compare θ. |

The same validator runs **04's bed invariant** (no injuring hazard within 3 steps of a bed; a hazard within 6; two within 10) for every twist variant and every Home 7 drill card. It and the **day bot** (Listens, places prep greedily to break drift paths, then hands the grid to 02's night bots) share the deterministic rules code canon requires to run headless.

### 14.6 House file (authoring format, Unity)

Each home is a **`HouseDefinition` ScriptableObject** in Unity 6 with a **JSON twin** that the Unity-free rules assembly (`Sleepwalker.Rules`, 02 §14.0) reads headless; 09 owns the final schema. Shape:

```json
{
  "home": "heron", "dreamer": "mo", "rule": "closing_time", "twist": { "id": "storm", "from_day": 2 },
  "cell": 0.8, "scale": 2, "nights": 3, "hours_per_night": [3, 3, 3], "night_clock": ["00:00", "06:30"],
  "wh_start": "23:13", "wh_start_day1": "22:58", "bedtime": "23:58",
  "rooms": [
    { "id": "lounge",  "storey": 1, "poly": [[4.0,3.2],[8.8,3.2],[8.8,7.2],[4.0,7.2]], "pivot": [6.4,5.2], "anchor": [40,0,12], "theta": 90 },
    { "id": "landing", "storey": 1, "poly": [[4.0,0.8],[8.0,0.8],[8.0,3.2],[4.0,3.2]], "pivot": [6.0,2.0], "anchor": [40,0,0],  "theta": 90 },
    { "id": "bar",     "storey": 0, "poly": [[0,0],[9.6,0],[9.6,6.4],[0,6.4]],         "pivot": [4.8,3.2], "anchor": [0,0,0],   "theta": 0 }
  ],
  "doors": [{ "id": "lounge_door", "a": "landing", "b": "lounge", "edge": [[7,3],[7,4]], "start": "open", "lockable": false }],
  "hazards": [
    { "step": [10,2], "storey": 1, "type": "stair_head", "class": "ending", "injuries": 2, "pillows_injuries": 1, "landmark": "drop_back_stairs" },
    { "step": [5,7],  "storey": 1, "type": "gas_fire",   "class": "ending", "injuries": 1, "landmark": "maw_gas" },
    { "step": [2,6],  "storey": 0, "type": "trapdoor",   "class": "ending", "injuries": 2, "landmark": "cellar_flood" }
  ],
  "sleep_spots": [
    { "id": "bed",      "step": [2,1], "storey": 1, "lure": null },
    { "id": "settle",   "step": [6,6], "storey": 0, "lure": ["radio_on:bar", "whisper:mo:sit_down"] },
    { "id": "armchair", "step": [8,6], "storey": 1, "lure": ["whisper:kit:telly_on"] }
  ],
  "objects": [
    { "id": "rug_lounge",  "kind": "rug",   "steps": [[6,5]], "durable": true },
    { "id": "ledger",      "kind": "book",  "impression": { "result": "echo", "echo": 1, "fear_card": ["unpaid_bills", "the_tab"] } },
    { "id": "photo_ivor",  "kind": "photo", "impression": { "result": "echo", "echo": 2, "tag": "comfort" } },
    { "id": "bell",        "kind": "bell",  "heave": true, "impression": { "result": "tag", "tag": "trigger" }, "answer": true }
  ],
  "household": [
    { "id": "kit", "sees_theo": false, "receptive": { "after": "23:45", "max_unease": 0 },
      "routine": [["23:35","tidy",["bar","back_stairs","landing"]], ["23:50","lights_out",["landing"]], ["23:50","bolt","bar_door"],
                  ["03:30","night_walk",["landing","back_stairs","yard","landing"]]],
      "suggestions": ["landing_light_on", "favour:bell_away", "sit_with:mo", "tend:mo"] },
    { "id": "mo",  "dreamer": true, "receptive": { "after": "23:45", "max_unease": 0 },
      "routine": [["23:45","nightcap",["lounge"]], ["23:45","relight","gas_fire"], ["23:55","close","lounge_door"], ["23:58","bed",[]]] },
    { "id": "brandy", "kind": "dog", "sees_theo": true }
  ]
}
```

**Authoring workflow.** (1) Block out the real house at game scale with **ProBuilder**. (2) Run **Sleepwalker ▸ Bake Step Grid** (an Editor menu) to make steps, edges, hazards and stairs. (3) Assign room θ and anchors and place portals in a dream view with the ghost house overlaid. (4) Dress above 2 m freely. (5) Author household cards and Impressions on the asset. (6) Run the validator: it is a set of **EditMode tests** in Unity's Test Runner and the same tests in `dotnet test` on CI; a red invariant fails the build. (7) Run the day and night bots for the pass-rate report (§17).

---

## 15. Sample walkthrough: The Heron, day 2 to dawn

*Home 2, rule Closing time, twist Storm (arrives today). Dreamer Mo Pike, 63. Household: Kit (lodger and barman) and Brandy (Mo's old pub dog, sees Theo), both canon (ruling 12). Weight 4, debt 0. Night 1 was Rest 2; no Echoes yet. Bedtime 23:58, so the Waking Hour runs 23:13–23:58.*

| Clock | Action (cost) | Weight left | Why / what happens |
|---|---|---|---|
| 23:13 | **Arrive** in the bar. Yesterday's pillows are back on the lounge sofa (fragile). | 4 | The morning reset, seen at a glance. |
| 23:13 | **Listen** (free). An amber trail runs from Mo's bed across the landing to the back-stairs head. A second, new trail runs to the **fire-escape window**: Kit propped it open to air the flat. | 4 | *Surprise:* the house changed overnight, and the Storm will rattle that window. |
| 23:13–17 | **Read** Kit's apron (4). Routine card: 23:35 close-down round (bar, back stairs, landing); 23:50 lights-out (landing light off, bar door bolted); 03:30 bins walk. Receptive after 23:45. | 4 | *Decision:* the landing rug must go down after 23:35. |
| 23:17–21 | **Read** the ledger in the bedroom drawer, deep frost (4). Fear card: **Unpaid Bills + the Tab**; the first wave enters on the landing. **Echo 1**: Mo's voice reading *MARSH, R: £50, £50…* | 4 | Tonight's fight is on the landing, the worst place. |
| 23:21–25 | **Read** the Last Orders bell over the bar (4). Tag: **Trigger**. Clue: Lantern Night, a second glass. | 4 | *Feeling:* the bell she rings every night is the thing she can't hear. |
| 23:25–27 | **Nudge** the fire-escape window shut (1 · 2) once Kit leaves the landing, so he doesn't see it move. | 3 | The second trail vanishes from Listen, and the Storm has nothing to rattle. |
| 23:27–29 | **Whisper** to Mo in the bar: "leave the landing light on" (2). **Fails**: she isn't tired yet. Mo's Unease 1. | 3 | *Lesson:* frost on the breath is the tell. |
| 23:29–30 | **Flick** the landing light on (0 · 1). | 3 | Lit ground for the first wave, if it survives Kit's 23:50 round. It won't. |
| 23:30–31 | Brandy has been staring at Theo in the lounge. **Whisper** "settle" (0 · 1) before Mo sees her bark at nothing. | 3 | *The image at the top of this chapter is this moment, 23:31.* |
| 23:31–33 | **Whisper** to Brandy: "sleep with her" (0 · 2). | 3 | A guardian in Mo's room, but she barks at rattles. |
| 23:33–37 | **Read** Ivor's photo in the lounge, deep frost (4). Tag: **Comfort**. **Echo 2**. At 23:35, during the read, Kit's round fires: he straightens the bar runner and plumps the sofa. Nothing of Theo's is on the route. | 3 | A Comfort for tomorrow's bedside (no Weight to spare today). |
| 23:37–40 | **Nudge** the lounge rug to the landing, **one step before** the back-stairs head (1 · 3). Listen: the trail now ends on the rug, outlined green. | 2 | Placing it *on* the head step shows red: "slips". |
| 23:40–42 | **Nudge** the sofa pillows onto the top 4 back stairs (1 · 2). | 1 | A stairs fall: 2 injuries → 1. |
| 23:42–47 | **Wait** (5). 23:45: Mo goes up for her nightcap in the lounge and relights the gas fire on low. | 1 | Household as hazard-maker. |
| 23:47–49 | **Whisper** to Kit, tired and calm: "put the bell away" (favour, 1 · 2). Taking the bell off its bracket would be a Heave (2 · 3); Kit does it for 1. | 0 | He'll do it on his next round. |
| 23:49–54 | **Wait** (5). 23:50: Kit's lights-out round switches off the landing light (Theo's flick undone), bolts the bar door and carries the bell down to the cellar: **tonight's waves −20%**. | 0 | Household as help, then as undo, in one round. |
| 23:54–58 | **Wait** (4, cut short by bedtime). 23:55: Mo shuts the lounge door behind her, her habit. The gas fire is now behind a closed door. | 0 | Mo's habit is prep Theo didn't pay for. |
| 23:58 | **Lights out.** Sleep spot: bed. The flyover shows the shut window, the rug, the pillows, Brandy and the shut lounge door. Autosave. | — | |

**Budget check:** reads 4 × 4 = 16; nudges 2 + 3 + 2 = 7; whispers 2 + 1 + 2 + 2 = 7; flick 1; waits 5 + 5 + 4 = 14. Total 16 + 7 + 7 + 1 + 14 = **45 minutes**. Weight: window 1 + rug 1 + pillows 1 + Kit's favour 1 = **4**.

**The night** (3 dream hours; house time 00:00–02:10, 02:10–04:20, 04:20–06:30):

| Dream hour | What happens | Stir |
|---|---|---|
| 1 | The first wave comes up onto the landing, as the fear card said. A Thrown shove that Theo didn't block sends Mo into the shut lounge door: **first rattle, free**. | 0 pips |
| 2 | Shown second by second in the figure below. Eight shoves that get past Theo walk Mo out of bed and across the landing. A second push into the lounge door is its **second rattle: +1 pip**, and Brandy barks at it (no radio): **+1 pip**. The rug catches Mo one step from the back-stairs head. At 03:30 house time (111 s in) Kit's calm bins walk takes her back to bed. Theo Steers once and ends the hour holding 180 lucidity. | **2 pips** (Surfacing from here on) |
| 3 | Theo keeps every fight away from the lounge door. Quiet. | 2 pips |
| 06:30 **Dawn** | Stir 2, no injury → **Rest 2**, debt stays 0. 180 held → **Residue +1** (5 Weight tomorrow). **Echoes 2 of 3**: tomorrow is the climax day and the **Answer** appears (hang the bell by her bed). Dawn line: *"Brandy barked at the lounge door. A radio on the landing would hide it."* | |

![One dream hour in Home 2: hits, Stir, drift and lucidity on one clock (left) and Mo's body path through the real flat (right). (old push rule; image predates v1.4)](img/02_one_night_both_worlds.jpg)
*Hour 2 of the night above, from 02's numbers: the current Stir pip peaks at 51 and drains; the two whole pips come from the house (second rattle, Brandy's bark); the rug and a calm Kit do the rest.*

**The counterfactual players will find:** laying the rug at 23:30, before Kit's round, gets it straightened back into the lounge. The trail then ends at the back-stairs head: a fall onto the pillowed stairs (1 injury), and Mo wakes. The failure card shows exactly that; *Try again* restores the hour's chime with no injury, *Let morning come* keeps it (Rest 0, debt +1).

---

## 16. Pacing and psychology

**Needs.** Competence: Listen shows a plan working before the night tests it. Autonomy: each day offers 3–4 workable plans (§19). Relatedness: Wren and Jo, Mo, Kit and Brandy; each Rest Beat is about one person sleeping well. Frustrations removed: no timer while exploring, free undo, *Try again* from the chime, never a game over.

**Motivation.** Primary: **discovery** (whose house, what happened, why she can't sleep). Secondary: **mastery** (a plan that holds through the night).

**Intensity within one Waking Hour (0–100).** Arrive 20 → Listen shows the night's danger 45 → reads with memories 30–55 (an Echo spikes to 60) → a routine walks through the room you're prepping 65 → quiet final placements 35 → the Lights-out flyover 70 → the night (02's curve). The day is the rest between the night's peaks, but never flat.

**Reveal schedule.**

| When | New |
|---|---|
| 1 min | Home 1, Wren's room: Listen shows the drop at the bunk's ladder gap. |
| 3 min | First rug, dragged to the ladder foot. |
| 10 min | Night 1, hour 1: a push slides Wren across her bed toward the bunk ladder (02 §15). |
| 30 min | Day 2: Read gives the first fear card; doors become walls. |
| 50 min | Home 1's climax day: tags (Comfort or Trigger), the Answer, the Wardrobe. |
| Session 2 | Home 2: a household, Unease, routines that undo prep, Whispers, the sleep-spot choice, the first twist (Storm). |
| Session 3 | Home 3: a dreamer alone, labels, the first Keepsake swap. |

**Mastery.** After 1 minute: Listen and place a rug. After 1 hour: time prep around a routine and read the fear card first. After 10 hours: build a house where the household or a Keepsake does half the work, bank Residue on easy nights for the climax, and use a calm night walk to bring the Sleeper home. **Untaught technique:** in a home with a child who sees Theo, standing Theo's dream self on the far side of the Sleeper lets the child's night walk pull her away from a hazard.

**Reason to return:** an unfinished plan. The dawn report always ends with one line about tomorrow ("A radio on the landing would hide it.").

---

## 17. Difficulty and failure (day layer)

- **Targets:** Home 1's nights cleared first try by most players. From Home 3, a typical dream hour takes 1.2 tries and a climax night 2–3; retry rates follow §11. Logged per hour with one "how fair did that feel?" question (02 §11.3). Where felt and measured difficulty diverge, fix Listen clarity before numbers.
- **Every failure explains itself.** 02's 4-second failure card replays the shove or the third pip; the dawn report adds the cutaway map with the trail and the push arrow, plus one counter hint ("A rug one step earlier would have caught her").
- **Assists** (changeable any time, named as help): *Show tags* (Comfort and Trigger without reading), *Calm household* (Unease gains halved), *+1 Weight a day*, *Gentle stir* (4 pips), plus 02's night assists. None changes what a Rest-3 night or True Rest requires. The dawn report names any assist used.
- **Seconds from failure to control:** the failure card is skippable after 2 s; *Try again* loads the hour's checkpoint in ≤ 5 s.

---

## 18. Look, sound and voice (day layer)

- **Style sentence:** *a lived-in home at lamp-light, slightly too large, with frost creeping in from the edges of the frame.* (06 owns the art bible.)
- **Palette:** warm ambers and wood for the real house. Theo's frost and Listen trails are pale cyan, the dream's colour bleeding into the day. Hazards are red-orange in both layers. Valid placement is green, used only in previews.
- **Shapes:** people and pets have soft, round silhouettes. Hazards read by hard edges and a slow pulse. Prompts are rounded tags anchored to objects, never floating.
- **Readability tests:** in greyscale, Listen trails are dotted, so they read by pattern, not colour. Hazard pulses survive a deuteranopia filter (pattern plus ring).
- **Sound per verb and state** (08 owns the FMOD mix): Read (an inhaled breath, then the memory's room tone), Nudge (a soft scrape with frost crackle), Heave (strain and a creak, audible to people in the room), Flick (the real switch, muffled), Whisper (breathy, wordless), Wait (clock ticks speeding up), Listen (house groans, water in pipes), a clock spend (one tick a minute), a routine firing (footsteps from that direction), Unease +1 (the person stops and turns), receptive (a faint chime on their breath), invalid placement (a dull knock).
- **Text:** prompts ≤ 8 words plus one cost line. Memories and Echoes are spoken, with subtitles on by default.

---

## 19. Decisions in a typical day

A Waking Hour asks about **one real decision per real minute**: what to read, where to place, when to wait, whom to ask.

| Decision | Options | Trade-off |
|---|---|---|
| Learn or act | Read vs prep | Knowledge (fear card, tags, routines, Echoes) vs physical safety. Minutes, not Weight, are the shared currency. |
| Durable or fragile | Rug, fireguard vs pillows, locks | Durable builds a safer home over days; fragile answers tonight's fear card. |
| Do it or ask | Nudge or Heave vs a favour Whisper | Weight vs minutes, plus the risk of Unease and a delayed result (Kit and the bell). |
| Steer or bank | Spend lucidity vs Residue | A safer night vs a stronger tomorrow (cap +2). |
| Safe night or full rest | Alarm or curtains vs not | A shorter night caps Rest at 2, so debt never drops. |
| Sleep spot | Bed vs a lured spot | Which hazards are near; lures cost Weight and Whispers. |
| Shut or open | Close or lock a door | Stops her, but every second rattle is a pip and locks anger night walkers. |

**Information.** Listen gives perfect information about *drift under current prep*. The fear card gives the night's *ingredients*, not its moves. Routines are *readable* (routine cards) but Unease makes them *shift*. No randomness by day; the night's mix is dealt (fear card) before you choose.

---

## 20. Break it

| Line | Why it's tempting | What stops it |
|---|---|---|
| **Barricade and lock everything round the bed** | Drift can't reach anything. | Weight caps (4–7). Locks are fragile and anger night walkers (+1 pip, Unease). Every second rattle is a pip. I7 guarantees a reachable hazard. Frank's round punishes it. |
| **Door-park every heavy shove** | A door stops a push dead. | First rattle free, second a whole pip (02). A radio masks it, which costs Weight by day. |
| **Never read, max prep** | Reading costs time. | No fear card (prep blind), Triggers unknown (an elite from a misplaced "comfort"), no Echoes (no Answer, no True Rest). |
| **Read everything, prep little** | Story-first players. | Nights get harder; assists exist and are named. A valid way to play on easier settings. |
| **Hoard lucidity for Residue** | Snowball Weight. | Capped at +2 (+3 with *Settle the tab*). Not Steering tonight means injuries now. |
| **Alarm clock every night** | Shorter nights. | Rest capped at 2: debt never drops, no bonus Impressions. |
| **Rug on the stair-head step** | Looks safest. | It slips (+1 push). The preview shows red with the reason. |
| **Spook the household so they stay away** | Fewer undo actions. | Unease 3 makes them wakers at night. |
| **Wait out every routine** | Prep after each round. | Intended against Kit, but each Wait costs 5 minutes, more than a read. |
| **Whisper-only house (0 Weight)** | Make the family do it. | Favours cost 1 Weight. Receptiveness needs Unease 0 and tiredness. Five dreamers live alone. |
| **Settle in the bar to dodge the stairs** | No stairs nearby. | The cellar trapdoor is 4 steps away. I7 and 04's bed invariant hold for every spot. |
| **Theo stands in a doorway so Kit can't pass** | Block the Tidier. | Theo has no body: people walk through him (+1 Unease from the chill). |

---

## 21. Quality gates for this chapter

| Gate | Threshold | Check |
|---|---|---|
| First input | Home 1, day 1 is playable one click after the prologue (skippable). No tutorial room. | Smoke run. |
| Teaching | Listen and the rug are taught by the first room's layout (the drop at the ladder gap; the rug beside the bunk). Five newcomers can say what Listen shows and what a rug does by minute 5. | Playtest. |
| Early failure | The first failure shows its cause and a counter. No failure possible before the rug is learnt (Home 1 night 1 has no heavy pushes and no drift). | Playtest log. |
| Response | Prompts and placement previews react the frame after input. | 240 fps capture. |
| Frame rate | 60 fps at 1080p Medium on a GTX 1060 in the most detailed home; no hitch ≥ 150 ms at Lights out (the dream scene loads additively during the flyover). | 5-minute frame log (09). |
| Stability | Quit mid-Waking Hour and resume at the same clock minute; reload mid-placement; no lost prep. | Soak run. |
| Readability | Trails dotted, hazards pulsing rings, prompts with text: all pass greyscale, blur and colour-blind filters. At most 4 prompts on screen. | Filter screenshots. |
| Sound | A distinct sound per verb and state (§18); nothing essential by sound alone (Unease shows as pips; routines show as HUD lines). | Muted run, eyes-shut run. |
| Text | ≥ 18 px at 1080p; contrast ≥ 4.5:1 over the brightest room. | Worst-background check. |
| Access | Holds remappable or tap-toggle; subtitles on; assists changeable any time; pause anywhere. | One-handed and muted runs. |
| Respect | No paid anything; stopping never loses progress. | "Could I stop now?" check. |
| Mapping | All eight validator invariants and 04's bed invariant green on every house file, twist and drill card. | CI (§14.5). |
| Stir agreement | The house-noise pips and the fight's points share one meter, one constant set and one test suite with 02. | 02 §14.8 rattle and Stir tests. |

---

## 22. Scope and registry

- **MVP (proves the day layer in first person):** Home 1 (Wren) and Home 2 (Mo); verbs Listen, Read, Nudge, Flick, Whisper, Wait (Heave only for the bell); prep rows 1, 3, 4, 6, 7, 9, 11, 12, 13, 14, 17, 18; Unease; Stir house pips; Rest and debt; injuries Sprain and Burn plus the ladder slip; validator I1–I8; the day bot; the Storm twist.
- **v1:** all 25 prep rows, 8 homes, 6 twists, 14 Keepsake effects, all injury types, Lantern-bearers, the Answer, True Rest.
- **Cut first:** the spare Visitor's dog, then *Witness statement* and *Through the glass*, then the curtains row.

| ID | Feature | Status | Pri | Depends on | Note |
|---|---|---|---|---|---|
| S-002 | Day prep → dream terrain | spec'd v1.1 | P0 | S-001 | First person; 0.8 m steps, ×2. |
| S-002a | Listen (drift preview) | spec'd | P0 | S-002 | |
| S-002b | Read / Impressions / fear cards / Echoes | spec'd v1.1 | P0 | S-002 | Root clues replaced by 01's Echoes (3). |
| S-002c | Household (routines, Unease, Lantern-bearers) | spec'd v1.1 | P1 | S-002 | Kit and Brandy confirmed (ruling 12); lone dreamers use habits and devices (§6.5). |
| S-002d | Sleep spots | spec'd | P1 | S-002 | |
| S-002e | Stir (house half), Rest, debt, injuries | spec'd v1.1 | P1 | S-001 | One meter with 02. |
| S-002f | House rules + twists | spec'd v1.1 | P2 | S-002c | 8 rules, 6 twists + 1 spare. |
| S-002g | Keepsake effects / meta | spec'd v1.1 | P2 | S-006 | 7 objects × 2 effects. |
| S-002h | Real↔dream mapping + validator | spec'd v1.1 | P0 | — | `HouseDefinition`; I1–I8 as EditMode tests. |
| S-005 | Sibling wakes you | changed | — | S-002c | Absorbed into household children (§6.4). |

---

## Decisions made

1. Theo by day is **the Draught**: unseen, eye height by believed age (1.25–1.45 m, as in 02), passes under doors, seen only by children under ten and pets (and by Ruth once, in Home 8). Verbs: Listen, Read, Flick, Nudge, Heave, Whisper, Wait.
2. **The Waking Hour is 45 in-game minutes (60 on a home's first day) before bedtime**; the clock moves only when Theo acts; about 6 real minutes (8).
3. **Two currencies:** Minutes (all verbs, including reading) and Weight (physical change only: 4 → 7 across the campaign, plus Residue capped at +2).
4. **Listen** is a free, live preview of drift and hazards: the day's map and teacher.
5. **Six conversion rules** from prep to dream; 20 core prep objects (6 durable) plus 5 home-specific ones; row numbers are stable for 02.
6. **Household:** routine cards, tidy rules, Unease 0–3 (decays daily), Lantern-bearer night walks that walk her back when calm and wake her when spooked. Dreamers who live alone have cards for their habits and devices. Kit and Brandy are proposed for Home 2.
7. **Stir is one 3-pip meter with 02**: the house adds whole pips (second rattle, bark, 04:00 lamp, spooked walker, snoring, banging, house-rule noise); first rattle per obstacle per night free; radio masks rattles and barks in its room and the next; house events run on a 00:00–06:30 night clock split evenly over the dream hours.
8. **Rest 0–3** from Stir and injuries, priced for *Try again* and *Let morning come*; sleep debt 0–3 (−8 min, drift ×0.85, Nerve −15 per point); injuries match 02's hazard table; 3 injuries in a home gives a night-or-day retry; never game over.
9. **Homes have 3 or 4 nights** (29 in all); the twist arrives on day 2 or day 3; two Echoes unlock the Answer on the climax day; True Rest is 3 Echoes plus an unhurt climax night.
10. **Campaign: 760.5 min = 12.7 h** median, 11.3 h with no retries (§11 table).
11. **One house rule per home and one twist for homes 2–7**, each flipping a right answer.
12. **Keepsakes are 01's objects with two effects each**; 3 slots; Practised Eye; Casebook; Weight +1 at homes 3, 5, 7.
13. **Mapping:** 0.8 m steps; ×2 in every room; quarter turns, one θ per storey for the Sleeper's rooms (I8); portals and Fold zones; eight validator invariants plus 04's bed invariant in CI.
14. **Unity:** each home is a `HouseDefinition` ScriptableObject with a JSON twin read by the Unity-free rules assembly; ProBuilder blockout; an Editor bake menu; the validator as EditMode tests and `dotnet test`.

## Open questions

1. ~~**For 01: confirm the Home 2 household.**~~ **Resolved:** canon ruling 12 confirms **Kit** (live-in barman) and **Brandy** (pub dog); 01 §7–8 now lists them.
2. **For 01: households in Homes 3–7.** Five dreamers live alone. This chapter makes their habits and devices the household (§6.5) and adds a stray cat (Home 3 twist) and a sofa guest (Home 5 twist). Recommendation: 01 names the guest and confirms that Edith's labels and Frank's round are in character.
3. **For 04: twist days.** This chapter puts the twist on day 2 of 3-night homes and day 3 of 4-night homes, matching 04's "twist" beat. If 04 prefers the twist on the climax night only, the Storm moves to Home 2's day 3. Recommendation: keep.
4. **For 04: the True Rest rule.** Proposed: all 3 Echoes before the climax night and no injury on that night (01's wording). An alternative is "no injury in the whole home", which is harsher on retries. Recommendation: climax night only.
5. **How much Listen shows.** A perfect drift preview might make the day a solved puzzle. Recommendation: keep it perfect for drift (canon requires readable pushes) and keep the fear card's *moves* hidden; revisit if playtests show players stop reading.
6. **Is ×2 enough in the small homes?** Wren's terrace and Marta's flat give dream rooms under 10 m. Recommendation (with 02): keep ×2 and add Fold zones for fight space rather than changing the scale.
7. **Home 8's Ward 3 Waking Hour.** Is the hospital day Ruth's 18:00–21:00 visit, with Precious's rounds as the night household? Recommendation: yes; 01 and 04 to confirm staging.

*No challenge to canon: this chapter adopts the 0.8 m grid, ×2 scale, 3–5 dream-hour nights, 29 nights, one Stir meter of 3 pips, the cast and home order, and Unity 6.*
