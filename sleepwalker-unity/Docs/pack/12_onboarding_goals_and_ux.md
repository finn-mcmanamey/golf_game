# 12 · Onboarding, goals and UX

**Chapter owner:** onboarding, goals and UX. **Status:** v1.4 (bodyguard rule), 10 Dec 2026; v1.0, 9 Dec 2026. **Binding canon:** `00_CANON.md` v1.4 (ruling 11: onboarding is the top priority for v1, and every home makes its goal obvious within 30 s; ruling 18: the bodyguard rule).
**Reads with:** 01 story (prologue, Home 1) · 02 combat (verbs, ring, Stir, failure, controls) · 03 Waking Hour · 04 campaign (Home 1 nights, night shape) · 06 art (HUD and type) · 08 audio (captions) · 09 tech.

This chapter owns what the player is told, when, and how: the goal hierarchy, the first 30 minutes, prompts and rule cards,
the HUD's priorities, the failure card and its replay, the pause/journal, the main menu, settings, accessibility, glyphs and tutorial text.
It also gives the Unity thread a short, ordered list of fixes for the current greybox. Numbers for combat stay in 02 §12; the UI timings
this chapter adds live in §5.12 and are referred to by `NAME` elsewhere.

**Assumptions** (from canon and the playtest, not asked again): Windows/Steam, mouse and keyboard first with full gamepad support;
players like horror and story games but are not Souls veterans; first sessions of 30–60 minutes. The user's playtest verdict is the brief:
*"weird to play, no real understanding of what to do yet"*, but the fight-and-push loop is liked. So nothing here changes the loop. It changes
the order things arrive in, and what the screen says about them.

> **Changes in v1.4: bodyguard rule (2026-12-10).** After a second Unity playtest the user replaced "every hit you take shoves the sleeper" with the **bodyguard rule**
> (canon ruling 18): nightmares go for her, any that reaches her shoves her, hits on Theo cost Nerve only, and Theo stops them by getting in the way, hitting first and parrying.
> The player-facing rule is now **"Keep them off her."** Rewritten here: the teaching order (B6 *they go for her*, B9 *get in the way*), every on-screen line, rule cards 1–5,
> the 30-second rule (a fifth question: *who is going for her?*), the prompts table, the failure causes, the tutorial-style examples, the playtest questions and metrics, and the v1 change list (§7, which now
> records that the PC build already has the rule merged). Beat 2's image is re-rendered with the new rule card; the other mockups predate v1.4 and their captions say so.
> The §1 diagnosis is kept as the record of the first greybox.

## Decisions first (summary)

1. **The cause of the confusion is the greybox's first 60 seconds, not the push rule.** Three enemies arrive at 5 s, the Home 1 climax
   enemy (a 3-step Wardrobe) at 10 s, and a silent sleepwalk walks the Sleeper into the stairs at 60 s, 15 s before dawn, unless the player
   has found a power the screen never explains. The night is lost by default, and nothing says why (§1).
2. **Five goals, always nameable:** *the story* (why am I here), *this home* (who am I helping), *tonight* (what ends well), *this hour* (what now, how long),
   *this moment* (if this lands, where does she go). The moment and the hour are always on screen; tonight and this home at every chime; all five in one press (§2).
3. **The first 30 minutes teach one thing at a time, in this order:** move → Tether → the Sleeper → **they go for her** ("Keep them off her") → red and gold → **get in the way**
   → parry → Stir → prep. Two rewards ride along (Steer after parry, Peek after prep). Every beat has exact text, a fail-safe and a measurable check (§3).
4. **The first shove on her (landed or stopped) comes by 6:30.** The prologue is cut from ch04's ~20 minutes to ~6 (story beats move to later hub returns). See *Challenge to canon*.
5. **Prep comes last.** Home 1's first night follows the prologue directly; the first Waking Hour is the evening before night 2, when the player
   knows what a rug is *for*. See *Challenge to canon*.
6. **Home 1, night 1 cannot be lost** (the *teach-night guard*): the last step into a hazard is caught as a near miss, the third Stir eye cannot open, Nerve stops at 1.
   The dawn report then says, honestly, "From tonight, she can wake."
7. **Rules are named and numbered.** Six rule cards in the first 30 minutes, each ≤ 30 words, each shown once at the moment it happens, each kept in the journal with a 4-second "watch" clip.
8. **One contextual prompt at a time**, verb first, ≤ 8 words a line, two lines at most, retired after two successful uses, re-shown only on evidence of a missed lesson (§5.3).
9. **Every lost hour explains itself:** the failure card says *what*, *why* and *next time* from the rules' own push log, beside a 4-second overhead replay of the real room (§5.5).
10. **The 30-second rule:** in every home, 30 s into the first night (and the first Waking Hour), a newcomer can say who they protect, where she is, who is going for her, what is new here and what ends the hour (§4).
11. **Seventeen small, testable changes for the Unity greybox, in priority order** (§7; v1-17 added in v1.4). The first five alone remove the default loss and put the goal and the push on screen.
12. **Success is measured, not felt:** 4 of 5 new players name the goal after night 1, 4 of 5 say what the nightmares are after at the first chime, nobody is lost for more than 60 s (§8).

---

## 1. Diagnosis: why the greybox is confusing

Read from `sleepwalker-unity/` on branch `claude/project-thread-404h4r` (commit `5e7ee62`): `NightDirector.cs`, `DreamPlayer.cs`, `SleeperView.cs`,
`Nightmare.cs`, `Rules/House.cs`, `Tune.cs`, `Editor/NightSceneBuilder.cs`. What a first-time player meets, in the order they meet it:

| # | What the player meets | Where in the code | Why it confuses | Fix (§7) |
|---|---|---|---|---|
| D1 | One 20 px line: `Dawn in 75s   Dream health 100   Lucidity 0/100`. No verb, no name, no goal. "Dream health" could be anyone's | `NightDirector.OnGUI` | The only goal hint is a timer. "Them" (the Sleeper) is never named, so the player doesn't know there is someone to protect | v1-3 |
| D2 | Every control at once, 14 px: "WASD move · mouse look · LMB swing · RMB block (tap just before a hit to parry) · Space dash · hold Q peek · E guide them home" | `NightDirector.OnGUI` | Nine verbs before the first decision; 14 px is below the 18 px text gate | v1-3, v1-9 |
| D3 | **Three Bills at 5 s**, then a trio every 14 s, and the **Wardrobe at 10 s** and 45 s | `NightDirector.Awake` schedule | No quiet to look around; the Wardrobe is Home 1's *climax* enemy (canon) and its slam pushes 3 steps (`wardrobePush = 3`). The first lesson is chaos | v1-1 |
| D4 | Enemies appear from behind | `Spawn` picks the rift **furthest** from the player (+ seeded wobble) | Hits arrive from out of view with no warning, so pushes feel random, which canon forbids | v1-4 |
| D5 | **The night is lost by default.** `driftPeriod = 20` s; the bed `LoftBed (1,1)` is 3 steps from the stairs `(3,2)`; drift walks the body one step toward the nearest hazard every 20 s. With no player action: steps at 20, 40, 60 s, and **"They fell down the stairs." at 60 s**, 15 s before dawn (`nightLength = 75`) | `NightDirector.Update`, `House.Drift`, `Tune` | The only counter is E (`GuideHome`), which needs 100 lucidity = 3 parries (34 each) or 10 kills (10 each), stores at most one step, and is explained by four words in the control line. Nothing on screen says the body walks on its own | v1-1, v1-13 |
| D6 | Theo starts **standing on the stairs tile** `(3,2)`, the hazard that will end the night | `NightSceneBuilder.BuildPlayer` (`Grid.ToWorld(new Tile(3, 2))`) | The danger is under the player's feet and invisible (see D8) | v1-2 |
| D7 | The Sleeper is a **60% see-through cyan capsule standing upright** in a corner; no bed is built in the dream | `BuildSleeper` (capsule at y = 1), `BuildHouse` builds only `# f t k h` | It reads as a pillar, a ghost or an ally, not "a girl asleep in her bed". The core fantasy (protect a sleeping body) never forms | v1-2 |
| D8 | **The stairs and front door are not drawn in the dream**; hazards show only as red floor boxes while Q is held | `BuildHouse` skips `s`; `BuildGhostHouse` is `SetActive(false)` unless peeking | The closest hazard is invisible. Players can't avoid what they can't see | v1-2 |
| D9 | The push forecast is a **cylinder** floating 1.4 m above the Sleeper, often behind the player or in another room | `SleeperView.LateUpdate` | A cylinder has no head, so "which way" can't be read; it sits away from the focus; `NextPush()` points at the *nearest* enemy even when nothing is attacking (`Eta` in `Move` state = 1 + distance ÷ 3), and it is never locked before impact | v1-5 |
| D10 | A hit gives a 0.05 s slow-down and a camera shake; somewhere else the capsule glides one tile | `DreamPlayer.TakeBlow`, `NightDirector.Hitstop`, `SleeperView` glide | Cause and effect are in different places. The rule the user liked is never *stated*, so players who don't watch the capsule never learn it | v1-6 |
| D11 | Wind-ups pulse **red** (`Color.red` ping-pong) | `Nightmare.Update` | Red is the hazard colour (06 §8); threat and danger look the same. Canon v1.2 says the tell is amber | v1-7 |
| D12 | Theo's health reaching 0 ends the night as "They woke up screaming." | `DreamPlayer.TakeBlow` → `Panic()` | Two meters (dream health, the body's position) end the night in unrelated ways; neither is explained | v1-14 |
| D13 | The end screen: a verdict line and "Their body moved N tiles. Press R to dream again." | `NightDirector.EndNight`, `OnGUI` | No cause, no counter. A drift loss looks like bad luck; the restart replays the whole night including the 10 s Wardrobe | v1-8, v1-10 |
| D14 | No pause, no menu, no settings; the cursor stays locked; sensitivity is fixed (`lookSpeed = 0.12`); input reads `Keyboard.current` directly (null with a pad only); R restarts (02 binds R to Peek) | `DreamPlayer`, `NightDirector` | No way to stop and read, no comfort options, no controller | v1-11, v1-12, v1-16 |

**What already works and must survive:** the push rule is deterministic and unit-tested (`House`, `HouseTests`), the push direction follows the blow,
rugs catch, locked doors are walls, and a parry cancels the push. The user liked exactly this. *(v1.4: after the next build the user replaced "hits on Theo push her" with the bodyguard rule; the deterministic resolver, rugs, locked doors and parry survive, now applied to an enemy's shove of her.)* Every change below is presentation, pacing or UI around it,
plus one pure helper (`House.Simulate`) for the forecast.

---

## 2. The goal hierarchy

![Five nested goals, each answering one question, with Home 1's text and where each is shown](img/12_goal_hierarchy.jpg)

| Level | The question it answers | Home 1 text (exact) | Where it is shown | When it changes | Max words |
|---|---|---|---|---|---|
| **The story** | Why am I here at all? | "Get back to Wren's and say sorry." (Theo's belief; it changes at T1–T3, ch01) | Journal top line · hub thread · main-menu recap | at the three turns | 10 |
| **This home** | Who am I helping, and what does done look like? | "Help Wren rest." + "Night 1 of 3 · Echoes 0 of 3" | Lights-out card · chime card · dawn report · journal | when the thread reaches the house; nights tick | 6 + counters |
| **Tonight** | What does a good night look like? | "Keep her asleep until dawn." + "Hour 1 of 3" | Objective line (small mono line) · chime card | the hour count moves at each chime | 6 + counter |
| **This hour** | What do I do now, and for how long? | "Keep Wren asleep till the clock strikes" + bar + "1:35" | Objective line (big line) + hour bar, top left | only at a chime or for a scripted goal (e.g. the Rest Beat: "Hold the lantern steady") | 8 |
| **This moment** | Which one is going for her, and if it lands, where does she go? | "1 step · onto the rug" (outcome tag) + the want-line on the floor | The ring at the crosshair (02 §10), the pursuer's want-line, and one prompt | every wind-up | 6 |

**Rules.**
- **Always on screen** (fights and exploring): this moment and this hour. **At every chime:** tonight and this home, on the chime card. **One press (Tab / View):** all five, plus rules learned and the house map.
- **Verb first, the dreamer's name, no jargon.** "Keep Wren asleep", never "Protect the Sleeper" or "Survive". The word *Sleeper* appears only in the journal's glossary.
- **The hour goal is a promise:** if the line says "till the clock strikes", the hour ends when the bar fills, whatever else happens. No hidden win conditions.
- **The day has the same ladder:** this moment = the prompt on what you face ("Carry rug · 1 Weight · catches her"); this hour = "Before 21:30, make her room safer" with the clock (ch03 §2.3).
- **The story line is Theo's belief, not the truth.** It reads "Get back to Wren's and say sorry" in Act I and changes only at the turns (T1: "Find out why the boy in Bed 4 is twelve"; T2 and T3 per ch01). It never spoils.

---

## 3. The first 30 minutes, beat by beat

![The first 30 minutes as a flow: one new thing per beat, its playtest check and its fail-safe, with the intensity curve (old push rule; image predates v1.4)](img/12_first_30_minutes_flow.jpg)

| Time | Beat | The one new thing | Rule card |
|---|---|---|---|
| 0:00 | B1 Ward 3 | move and look | — |
| 0:50 | B2 Hydro corridors → Night Town | nothing new: breathe, landmarks | — |
| 3:20 | B3 Lantern Steps | **the Tether** | — |
| 4:20 | B4 Gull Lane, No. 14 | hold E (the paper door) | — |
| 5:50 | B5 Wren's room, lights-out card | **the Sleeper** | — |
| 6:30 | B6 the first Unsent goes for her | **they go for her: keep them off her** | Rule 1 |
| 7:30 | B7 second wind-up | **red hurts, gold catches** | Rule 2 |
| 9:20 | B8 chime 1 | goals card, checkpoint | — |
| 10:10 | B9 hour 2 | **get in the way** | Rule 3 |
| 11:10 | B10 the white flash | **parry** | Rule 4 |
| 12:10 | B11 first full diamond | Steer (reward) | — (small note) |
| 13:40 | B12 hour 3 | **Stir** | Rule 5 |
| 15:50 | B13 dawn report | "From tonight, she can wake." | — |
| 16:30 | B14 Waking Hour (Home 1, day 2) | Listen | — |
| 18:00 | B15 the rug | **prep** | Rule 6 |
| 20:30 | B16 shoebox, Jo's check | Read (story) | — |
| 24:30 | B17 lights out, night 2 | your rug, in the dream | — |
| 25:00 | B18 night 2, hour 1 | Peek (reward) | — |

Intensity (0–100) runs 10 → 20 in the prologue, 55–65 for the first shove and hazard, rests at each chime (15–20), peaks at 75 in hour 3, rests through
dawn and the Waking Hour (20–30) and climbs to 65–70 in night 2's first wave. No stretch longer than 90 s goes without a decision, a surprise or a feeling.

**Teach-night guard (Home 1, night 1 only, the same for every player).** (a) A push that would enter an ending hazard stops one step short: brink pose,
orange Tether, caption "[Wren grabs the rail]" (it plays once as a scare, then the same rule repeats quietly); (b) the third Stir eye cannot open: at 2 pips she turns over and Surfacing shows;
(c) Nerve stops at 1. Nothing announces it during the night. The dawn report says: **"From tonight, she can wake."** and the journal's Rules tab adds
"Night 1 was a first night: she couldn't wake." This is level design, not secret difficulty adjustment: it does not react to how well anyone plays.

Every beat below gives the **exact on-screen text** (KBM glyph first, pad glyph in brackets), the **fail-safe** if the player doesn't get it, and the **check** for §8.

### B1 · 0:00 Ward 3: move and look

Black screen; Precious reads the weather from the *Gazette* (captioned). On the first launch only, the **comfort card** sits over this black screen, so it costs no time:
> **Before you start** · Subtitles: **on** · Motion: **gentle** · Text size: **medium** — *change any of these any time (Esc)*. `[any key] begin`

Theo opens his eyes standing in Ward 3. Control is given at once. If there is no input for `PROMPT_DELAY_MOVE` (4 s):
> `[Mouse] look · [W A S D] walk` (`[RS] look · [LS] walk`)

After the first 2 m walked, the objective line writes itself in (no box, a chalk underline drawing in over 300 ms):
> small line: `LOWMERE · LANTERN NIGHT · 18:42` · big line: **Get back to Wren's**

The curtain round Bed 4 shows `Hold [E] open` (`Hold (B)`); holding it gives Theo's whisper "not yet" (ch01). Optional.

- **Fail-safe:** the only open way out of the bay is lit warm (04: light means path); after 20 s without leaving, the ward door creaks open a little wider (captioned "[door creaks · ahead]").
- **Check:** median time from control to first move ≤ 10 s; 5 of 5 leave the ward within 90 s.

### B2 · 0:50 Hydro corridors and the Night Town: nothing new

The corridors stretch; the door at the end is warm. Outside, the Night Town in fog, the Lantern Steps glowing below. After 10 s of walking outdoors, once:
> `[Shift] hurry` (`[L3] hurry`)

- **Fail-safe:** the street is a single downhill line with one lit end; side alleys are fog walls (Undertow fog, ch03).
- **Check:** no player stands without input for > 20 s (dead-zone check); 5 of 5 reach the Steps within 3 min.

### B3 · 3:20 Lantern Steps: the Tether

![Beat 1, the first Tether: the objective, one rule and the Keeper's line; the thread runs to the door of No. 14](img/12_beat1_first_tether.jpg)

The Keeper puts the thread in Theo's hand (ch01). Caption, two lines: **THE KEEPER** · "Somebody's dreaming about you." / "Follow that." The objective line changes:
> big line: **Follow the thread** · under it: *It leads to whoever is dreaming of you.*

and the rule note, right side, 6 s, no slow-down (this is not a fight):
> `NEW · THE TETHER` · **The thread in your hand pulls the way to go.** `[W] walk  [Shift] hurry`

- **Fail-safe:** walking away from the thread's direction for `TETHER_TUG_AFTER` (6 s): the thread tightens, its hum rises, a 15 ms rumble on pads, and the next street lamp along the route brightens. After `KEEPER_CALL_AFTER` (30 s) off the route: "**THE KEEPER** · Up the hill, lad." A small "No. 14" chalk tag appears over the door once it is within 40 m.
- **Check:** 5 of 5 reach No. 14 within 90 s of getting the thread; at most 1 in 5 triggers the Keeper's call; asked later "what does the thread do?", ≥ 4 of 5 say it leads to the person (or "to Wren").

### B4 · 4:20 Gull Lane and No. 14: hold E

The paper door: `Hold [E] open` (`Hold (B) open`). Inside, the hall of letters (ch01 §11), the envelope stairs, Wren's door. No enemies, no new rule.

- **Fail-safe:** after 10 s facing the door without holding, its edges glow and the prompt pulses once.
- **Check:** median time at the door ≤ 8 s.

### B5 · 5:50 Wren's room: the Sleeper

On the threshold, the **lights-out card** (bottom centre, 4 s, any key after 1 s), the first use of the 30-second rule (§4):
> **Wren Ashby, 12** · asleep in her room
> Keep her asleep and safe till dawn
> *Night 1 of 3*

The room opens around her: a girl too long for her bed, candle-white, breathing; the Tether runs from Theo's hand to her chest. The first time she is in the crosshair, a name tag
floats over her for `NAME_TAG_TIME` (3 s): `WREN · ASLEEP`. The objective line becomes the hour's:
> small line: `WREN · NIGHT 1 · HOUR 1 OF 3` · big line: **Keep Wren asleep till the clock strikes** · bar · `2:40`

Theo whispers "...Why is she big?" (ch01). The hour's first 40 s are the Quiet (04): no attacks.

- **Fail-safe:** if she has not been in the crosshair within 10 s, the Tether tugs toward her and she murmurs (captioned "[Wren murmurs · left]").
- **Check:** at chime 1, asked "who are you protecting?", 5 of 5 point at or name her.

### B6 · 6:30 The first Unsent goes for her: keep them off her

![Beat 2, the first shove: an Unsent reached her and shoved her one step off her bed; rule card 1, "Keep them off her", explains it while the dream runs at 10% (re-rendered for v1.4)](img/12_beat2_first_push_rule_card.jpg)

One Unsent peels off the page-wall **in front of Theo**, 6–12 m away, inside the view (`FIRST_SPAWN_*`), and **turns to her, not to him**: its head swings round,
a dashed ink **want-line** runs along the floor from it to her bed, her breath quickens (caption "[Wren's breath quickens]"), and a tick appears on the rim of the ring at its bearing.
It flies the long way round (2.5 s at the teaching speed), so Theo has time to get there. Its first wind-up beside her is slow (02's `FIRST_SEEN_MULT` × Home 1's `TELE_MULT`: 0.50 s × 1.3 × 1.15 ≈ 0.75 s).
The ring appears for the first time, with an outline arrow. The dive is aimed so a landed shove sends her **away from the bed toward open floor** (no hazard within 2 steps that way).

Two ways the beat can go, both teach the rule:
- **It reaches her.** Thud from her direction, the chevron on the floor between her old and new step; outcome tag `1 step · off her bed`.
- **Theo gets there first** (a swing, or standing in the dive line). It reels or thumps into him; her breathing settles; the want-line snaps. Outcome tag `stopped · she didn't move`.

Either way, after `RULE_CARD_DELAY` (0.3 s), **rule card 1**, the dream at `RULE_CARD_TIMESCALE` (10%):
> `RULE 1 · NEW` · **Keep them off her.** · They come for her. If one reaches her, it shoves her a step. Get in its way, or hit it first. *(diagram: Unsent → her, you stepping into the line)* · *kept in your journal · Tab*
> footer: `the dream slows while you read · any key to carry on`

- **Fail-safe:** the teaching Unsent folds itself back up once when first struck (it takes 2 hits), so a quick player still sees it go for her again; if 90 s pass with no shove landed or stopped, a second Unsent comes; if hour 1 ends with no shove at all, the chime card shows rule card 1 with its 4-second clip (a recorded ghost shove) instead of the "you learned" row.
- **Check:** at chime 1, asked "what was the paper thing trying to do?", ≥ 4 of 5 say it went for her / tried to push her / attacked the girl. Telemetry: median time to the first shove (landed or stopped) ≤ 7:30.

### B7 · 7:30 The second wind-up: red hurts, gold catches

![Beat 3, the first hazard warning: the red notch, the rug's gold, the outcome tag and the Keeper's line (old push rule; image predates v1.4)](img/12_beat3_first_hazard_warning.jpg)

The second Unsent goes for her from Theo's left; its want-line runs to the far side of her bed, so its shove would send her toward the bunk side of the room. For the first time the ring shows **notches**
(red toward the bunk ladder, gold toward the rug), the ladder foot lights as a red hatched stain, the rug shows its gold dotted edge, and the Tether turns orange because she is one diagonal step from the red (brink, 02 §7.1).
Rule note, right side, no slow-down (an attack is live):
> `NEW · DANGER` · **Red is where she gets hurt.** · This one's arrow is in the red. **Stop this one.**

Outcome tag: `1 step · onto the rug (it catches her)` and, under it in red, `⚠ ladder: up and right`. Caption: **THE KEEPER** · "Bunk beds. Worst idea anybody ever had." / "Mind the edge, lad."
After the hit lands (or is avoided), **rule card 2** (10% dream, as card 1):
> `RULE 2` · **Red is where she gets hurt. Gold catches her.** · An arrow in the red is the one to stop.

- **Fail-safe:** Jo's rug is always on the path from her bed to the ladder (04's bed invariant), and the teach-night guard catches any push that would still reach red.
- **Check:** at chime 1, ≥ 4 of 5 say what red means (hurts / wakes / danger). Telemetry: the share of red-forecast shoves that land (not stopped) falls from hour 1 to hour 3 (target: hour 3 ≤ half of hour 1).

### B8 · 9:20 Chime 1: the goals card

![Beat 4, the end-of-hour chime: the goal ladder, what was learned, what the next hour brings; saved (old push rule; image predates v1.4)](img/12_beat4_chime_goals.jpg)

A clock strikes; the page-walls turn over like a book (04). The dream pauses under the **chime card** until the player carries on:
> `THE CLOCK STRIKES ONE · SAVED` · **She slept through the hour**
> **This home** — Help Wren rest. *Night 1 of 3.*
> **Tonight** — Keep Wren asleep until dawn. *2 hours left.* (three bars, one full)
> **You learned** — ✓ Keep them off her · ✓ Red is where she gets hurt · ✓ An arrow in the red is the one to stop
> **Next hour** — Two of them. *Watch for the* white flash *— that is your moment.*
> **Wren** — Asleep on her bed · unhurt
> `[E] carry on   [Tab] journal   [Esc] rest here (quit safely)`

If the hour went badly (she ended off her bed), the Wren row says where she is ("On the rug · one step from the ladder") and the Next hour row says
"Spend the quiet standing between her and the corners they come from." **Check:** 5 of 5 find "carry on" in ≤ 5 s; ≥ 1 in 5 opens the journal unprompted (curiosity signal, not a gate).

### B9 · 10:10 Hour 2: get in the way

Two Unsent; one pursues at a time (02 `PURSUERS` 1), the other loiters in a corner with no want-line. The first pursuit of the hour is scripted from the side that points the forecast at red.
On that forecast, once:
> `Step into its line — it hits you, not her`

On the first shove that thumps into Theo instead of her, a 2 s confirm under the ring: `stopped · she didn't move` (and the Nerve bar flickers: guarding has a price). At the next pursuit:
> `[LMB] Or hit it first — it turns on you`

The first time the player stops a red-forecast shove (body-block, a swing before the lock, or a parry), **rule card 3** (a "you did it" card, 10% dream):
> `RULE 3` · **Get in the way.** · Your body stops them. A hit turns them on you for a moment. Dodging only saves you.

- **Fail-safe:** if 3 shoves in a row land with a red forecast, the step-in prompt returns with the want-line pulsing; hour 2 keeps the teach-night guard.
- **Check:** 5 of 5 stop at least one shove in hour 2; ≥ 3 of 5 stop a red-forecast shove at least once (logged `shove.stopped_by` with `forecast_was_red`).

### B10 · 11:10 The white flash: parry

The third paper snap of a wind-up now lines up with a **white segment** on the ring and a white glint on the Unsent. First time:
> `[RMB] on the white flash: parry` (`(LT) on the white flash`)

On the first parry (bell-like ring, the Unsent reels, half a diamond fills), **rule card 4**:
> `RULE 4` · **Parry on the white flash.** · It takes nothing from you, stops the shove, and fills half a diamond.

- **Fail-safe:** for hour 2 of Home 1 night 1 only, the parry window is `TEACH_PARRY_WINDOW` (0.30 s instead of 02's 0.20 s), the same for everyone, and the prompt says so in small type: *the white flash is wider tonight while you learn*. After 4 whiffs or late blocks within 60 s: `Wait for the white. Then block.`
- **Check:** ≥ 3 of 5 land a parry in hour 2; ≥ 4 of 5 by the end of night 1.

### B11 · 12:10 First full diamond: Steer (reward)

When lucidity first reaches 100 (two parries, or a parry and kills), the diamond glows lavender and, beside it:
> `[Q] Steer: pull her one step toward bed` (`(RB) Steer`)

The first Steer auto-aims home (02 §5). A small note, no slow-down: *Diamonds come from parries. Spend one to bring her back.*

- **Fail-safe:** the prompt waits for the first pip; if she is at brink with a full pip and the player hasn't steered in 3 s, the prompt pulses once more (once a night).
- **Check:** ≥ 3 of 5 steer by 17:00.

### B12 · 13:40 Hour 3: Stir

Three Unsent, one pursuer and one token, 02's `TOKEN_COOLDOWN` (0.4 s), so pursuits can come back to back. The Stir eye is hidden until now. When the current pip first reaches `STIR_TEACH_AT` (30, i.e. three shove steps
within the 3 s calm window: 3 × `STIR_STEP` 10), the eye fades in bottom left and **rule card 5** shows (10% dream):
> `RULE 5` · **Shoves close together stir her.** · Three open eyes and she wakes. Stop one, and she settles.

- **Fail-safe:** teach-night guard (b): at two set pips she turns over instead of waking, and the Surfacing dim shows what "nearly" looks like.
- **Check:** at dawn, asked "what makes her wake up?", ≥ 3 of 5 mention bunched shoves or point at the eye (≥ 4 of 5 by the end of night 2).

### B13 · 15:50 Dawn report

30 s (ch03): curtains, Wren turns over. Three lines and one clue:
> **Wren slept.** *Rest 3.* · Clue: *"Letters under the bed. Who is Theo?"* (ch01) · **From tonight, she can wake.**
> `Tomorrow evening you'll be in her house before she sleeps. Get it ready.`

### B14 · 16:30 Waking Hour (Home 1, day 2): Listen

Theo is the Draught in 14 Gull Lane at 20:30 (ch03). The objective line:
> small line: `14 GULL LANE · 20:30 · BEDTIME 21:30` · big line: **Before 21:30, make her room safer**

After 30 s without Listen, or on entering her room:
> `Stand still, hold [Q]: listen to the house` (`hold (LB)`)

Listen shows the red hazard rings and where she'd go tonight (ch03; drift is off in night 2, so it shows rings and the ladder drop, not a trail).

- **Check:** 5 of 5 listen at least once.

### B15 · 18:00 The rug: prep

Facing the rug: `[E] Carry rug · 1 Weight · catches her` (ch03's cost · dream-effect format). While carried, the ghost preview snaps to her steps, green on a valid step, with the cyan dream effect ("dry ground: catches her").
On the first placement on a step that Listen shows on her path, **rule card 6** (the day has no slow-down to apply; the clock is paused while it shows):
> `RULE 6` · **What you move by day becomes the dream.** · A rug here is dry ground there. It catches her.

- **Fail-safe:** after 2 minutes with no placement: `Rugs catch her. Listen [hold Q] to see where.` Undo is free (ch03), so a wrong placement costs nothing.
- **Check:** ≥ 4 of 5 put the rug on a step Listen marks; asked "why there?", ≥ 4 of 5 say "so it catches her".

### B16 · 20:30 The shoebox and Jo's 21:00 check (story)

Reading the shoebox (Read, ch03) plays one letter. Jo looks in at 21:00 house time (her fixed check). No new rule; this is the story beat and a rest.

### B17 · 24:30 Lights out, night 2: your rug in the dream

The 10 s flythrough (ch03) **ends on the rug the player laid**, now a dry island on the dream floor. Lights-out card: **Wren** · *asleep in her room* / Swarms tonight. Keep them off her. / *Night 2 of 3*.

- **Check:** ≥ 4 of 5 say "that's my rug" (or equivalent) unprompted or when asked "what's that?".

### B18 · 25:00 Night 2, hour 1: Peek (reward)

5 s into the Quiet:
> `Hold [R]: shut your eyes, see the real room` (`Hold (LB)`)

Peek (02) shows the real room and the rug they laid. The wave at 25:40 brings two Unsent and the first glimpse of a Crossings-Out line (04 night 2).

- **Check:** ≥ 4 of 5 peek in this hour. **Session check (the headline):** after night 1, 4 of 5 new players can say what the goal is.

---

## 4. The 30-second rule for every home

**Canon ruling 11:** every home makes its goal obvious within 30 s. **Definition:** 30 s after the first night of a home begins (and 30 s after its first Waking Hour begins),
a newcomer can answer five questions: *Who am I protecting? Where is she? Who is going for her (and how do I stop it)? What is new here? What ends this hour?*

**How every home meets it** (built into 04's night shape):
1. **Lights-out card** (4 s): line 1 = who and where; line 2 = the home's new rule in ≤ 8 words; line 3 = night *n* of *N*.
2. **The flythrough ends on the Sleeper**, and the player starts with her in view (04 rule 11: the Sleeper or the Tether is visible from every fight position).
3. **The 40 s Quiet has no attacks**; the new thing is seen or heard *alone* in it (04 rule 14: heard and glimpsed before it fights).
4. **The objective line** names the dreamer and the hour's end in its first frame.
5. **The first Waking Hour of a home has its own card**: the bedtime, and the house rule in one line.
6. **The home's new nightmare is shown wanting her** (v1.4): in the Quiet it is glimpsed turning its head toward her, and its first pursuit draws its want-line before any shove.

| Home | Night card (exact) | Day card (exact) | Landmark in view at the start (04) | Nearest red from her sleep spot (04) |
|---|---|---|---|---|
| 1 Wren · *The Unsent* | **Wren Ashby, 12** · asleep in her room / Keep them off her till dawn | Bedtime 21:30. Rugs catch her. Jo looks in at 10 and 2 | the wardrobe | bunk ladder, 3 steps |
| 2 Mo · *Last Orders* | **Mo Pike, 63** · on the lounge sofa-bed / When the bell rings, she's pulled to the bar | Kit tidies at 23:35. Prep after him | the brass bell | back stairs, 3 steps |
| 3 Edith · *Chalk* | **Edith Saltonstall, 84** · in her bed / Teeth fall beside her. Catch the bad ones | Her labels put things back. Move the label too | the blackboard | stair top, 4 steps |
| 4 Gordon · *A Deer on the Road* | **Gordon Dace, 51** · on the back-room settee / On ice a shove slides him to the next stop | Oily floor: rugs slide. Sawdust first | the headlights | inspection pit, 4 steps |
| 5 Marta · *Six Minutes* | **Marta Kowal, 38** · in her bedroom / Wet floor: every shove goes one step further | The bath runs at three. Towels hold a door | the bath | balcony rail, 5 steps |
| 6 Frank · *The Report* | **Sgt Frank Ibbotson, 58** · in his bed / Leave his side and your reflection reaches him | His 23:00 round shuts every door | the mirror | stair top, 4 steps |
| 7 Neville · *The Sluice* | **Neville Crane, 44** · in his bedroom / The rooms are dealt again tonight | Read tonight's drill card on the fridge | the gauge board at the gate | landing window, 4 steps |
| 8 *Home* (Ruth, then Theo) | **Ruth Marsh** · your mum, upstairs / The floor tilts to the front door (night 3: **Ward 3, Bed 4** · this one is you) | Her scarf ties her ankle to the bed | the front door | stair top, 4 steps |

**Check, every home, every playtest round:** at 30 s into night 1 the facilitator pauses and asks the five questions. Pass = ≥ 4 of 5 testers answer at least 4 of 5.
A home that fails gets its card or its first 40 s rewritten before any combat tuning.

---

## 5. UI and UX spec

### 5.1 HUD elements and their priority

![Mockups at 1600 × 900: every px value in them is × 1.2 at 1080p, so 15 px here = 18 px there (old push rule; image predates v1.4)](img/12_beat3_first_hazard_warning.jpg)

| Priority | Element (02 §10, 06 §11) | Where | First appears | Minimal HUD |
|---|---|---|---|---|
| **P0 never hidden in a fight** | Ring + outcome tag | centre | B6 (first wind-up) | arrow + notches |
| P0 | Edge chevrons (off-screen wind-ups) | screen edge | first off-screen wind-up | kept |
| P0 | Threat and body captions | lower third | B1 | kept |
| P0 (world) | Sleeper glow, Tether, red stains, gold rugs, **want-lines** (v1.4) | in the world | B3 / B5 / B6 / B7 | kept |
| **P1** | Objective line (this hour) + bar | top left | B1 (big line), B5 (bar) | big line only, fades after 5 s, back on any change |
| P1 | Stir eye and pips | bottom left | B12 | eye + pips |
| P1 | One contextual prompt | under the ring or right of centre | per §5.3 | kept |
| **P2** | Lucidity diamonds + selected power | bottom centre | B11 | diamonds |
| P2 | Nerve | bottom left | first time Nerve < 50% | below 50% only |
| P2 | Injuries | bottom left | first injury (never in night 1) | hidden |
| **P3** | Weapon name + verb hint | bottom right | first weapon swap (Home 2) | hidden |
| P3 | Home title, house clock | top left, on lights-out only | B5 | hidden |

Rules: **at most four HUD items change in one second**; a new element enters with a 0.25 s fade and a soft sound, never with a slide (06); an element that has not mattered for 20 s
dims to 50% (except P0). Nothing above P1 sits over the centre 30% of the screen.

### 5.2 The objective line

- Two lines, top left, no box (06): a small `DM Mono` line (dreamer · night · hour, or house · time · bedtime by day) and a big `Instrument Sans Bold` line (the hour's goal), then a 2 px bar and the time left.
- The big line changes only at: a chime, a scripted goal (Rest Beat, a boss phase that changes the goal), or the day/night switch. Each change: 0.25 s fade, a chalk underline drawn in 300 ms, a pen-scratch sound. Never during a wind-up; a change waits up to 2 s for one to resolve.
- Text: verb first, the dreamer's name, ≤ 8 words. Good: *Keep Wren asleep till the clock strikes*, *Before 21:30, make her room safer*, *Hold the lantern steady*. Bad: *Survive the night*, *Protect the Sleeper*, *Defeat the enemies*.
- The bar fills with the hour; the last 10 s tick softly; the chime is the finish line.

### 5.3 Contextual prompts

**System rules.** One prompt on screen at a time (object prompts like `Hold [E] open` are separate and never more than 4, ch03). A prompt waits if a rule card is showing. Each prompt has a trigger, a retire condition and at most one re-show rule.
Prompts use the last-used device's glyphs (§5.11). The Settings option *Tutorial prompts: full / reduced / off* (reduced = only re-shows on evidence) changes only this table; rule cards still go to the journal.

| ID | Trigger | Text (KBM) | Text (pad) | Retires after | Re-shown when |
|---|---|---|---|---|---|
| P-move | no input 4 s after control | `[Mouse] look · [W A S D] walk` | `[RS] look · [LS] walk` | 2 m walked | never |
| P-hurry | 10 s walking outdoors | `[Shift] hurry` | `[L3] hurry` | 1 use | never |
| P-guard | hour 2's first red forecast | `Step into its line — it hits you, not her` | same | 2 shoves stopped by Theo's body | 3 shoves in a row land with a red forecast |
| P-hitfirst | the pursuit after the first body-block | `[LMB] Or hit it first — it turns on you` | `(RT) Or hit it first — ...` | 2 pursuers turned by a hit | once per night if ≥ 3 red-forecast shoves land in one hour |
| P-parry | first white flash | `[RMB] on the white flash: parry` | `(LT) on the white flash: parry` | 2 parries | 4 whiffs/late blocks in 60 s → `Wait for the white. Then block.` |
| P-steer | lucidity first ≥ 100 | `[Q] Steer: pull her one step toward bed` | `(RB) Steer: ...` | 1 use | brink with a full pip, unspent 3 s (once a night) |
| P-listen | day, 30 s without Listen | `Stand still, hold [Q]: listen to the house` | `hold (LB): listen ...` | 2 uses | never |
| P-rugnudge | day, 2 min without a placement | `Rugs catch her. Listen [hold Q] to see where.` | `... (hold LB) ...` | first placement | never |
| P-peek | night 2, 5 s into hour 1 | `Hold [R]: shut your eyes, see the real room` | `Hold (LB): ...` | 2 peeks | before a home's first new layout (Home 7) |
| P-journal | on every chime card | `[Tab] journal` | `(View) journal` | never (it's a button) | — |

### 5.4 Rule cards

- **Six in the first 30 minutes** (Rules 1–6 above); each later home adds one card for its new rule on its night 1 (e.g. Home 3: *Rule · Teeth fall beside her. Stand under the ones aimed at the red*).
- Shown `RULE_CARD_DELAY` (0.3 s) after the event; the dream runs at `RULE_CARD_TIMESCALE` (10%) for at most `RULE_CARD_MAX` (6 s); inputs in the first `RULE_CARD_GRACE` (0.4 s) are ignored, so a held swing can't dismiss it; the dream ramps back to 100% over 0.5 s.
- **Never during a locked forecast or an active wind-up within 1.5 s of impact**: the card waits (or, for B7, shows as a side note without slow-down and becomes a card after the hit).
- Look: a piece of Wren's letter paper (#E6DCC6), ink #1E2433, `Gloock` title 36 px (mockup) / 43 px (1080p), body ≤ 30 words, one small diagram. It is the only boxed UI in a fight, which is why it reads as "important, once".
- Each card is kept in the journal (Rules tab) with **▶ watch**: the 4-second clip of the moment the player learned it (a deterministic replay, 09).
- Setting *Tutorial pace: slow* pauses the dream fully while a card shows.

### 5.5 "How it happened": the failure card and replay

![The failure card: what, why and next time from the push log, beside a looping 4-second overhead replay of the real room (old push rule; image predates v1.4)](img/12_how_it_happened.jpg)

- **When:** every lost dream hour (never in Home 1, night 1). The wake sequence is skippable after 0.5 s; the card appears ≤ `FAIL_CARD_DELAY` (2 s) after it (02 §9).
- **Left:** a red mono header (*Wren woke · night 2 · hour 2 of 3*), a plain title (*She slipped at the bunk ladder.*), then three rows from the rules' **push log**:
  **What** (the last shove: attacker, side, steps, where she landed, and where Theo was), **Why** (one sentence from the cause table below), **Next time** (one counter, in gold). A mono stats line: time asleep this hour, hits, parries, Stir.
- **Right:** a 4-second loop (`REPLAY_LEN`) of the real room from above, drawn from the house data (not a camera): the body's path as dashed earlier positions, numbered hits with the attacker's arrow,
  Theo's path (so the gap he left is visible), red stains and gold rugs; a scrub bar with a tick per push and the fatal one in red; *same seed: it will go the same way*.
- **Buttons:** `(A) Try again from 01:00 · 1:10 to replay` (the chime checkpoint, 02 §9; the cost in real time is shown) · `(Y) Watch again` · `(X) Let morning come · story goes on, she rests less` (hidden on climax nights).
  After the **second** loss of the same hour, one extra line: *Want it gentler? Assists are in the journal (Tab). Nothing is locked.* No automatic change.

| Cause (from the log) | Why (first that applies) | Next time |
|---|---|---|
| Shove; its arrow was in the red and Theo was more than a room away | "The Unsent reached her while you were across the room." | "Stay close enough to get in the way." |
| Shove; Theo was near but not in the line | "It came at her from the side you weren't guarding." | "Step into the line of the one whose arrow is red." |
| Shove from off-screen | "It came from behind you. The amber chevron and the tick on the ring warned you." | "When the ring shows a tick behind you, turn to it." |
| Shove; Theo dodged out of its line | "You dodged, so it went through to her." | "Block or parry instead: dodging only saves you." |
| Heavy (Slam) | "The slam pushed her 3 steps." | "Hit it hard while it winds up, or parry from inside the ring." |
| Drift | "She walked there in her sleep. The dotted arrows showed it 3 s before." | "Steer her back, or lay a rug on her path tomorrow." |
| Stir (third pip) | "Two eyes came from the house; the third from 4 shoves in 6 s." | "Stop one shove in a cluster." (+ the house source, if any) |
| Nerve 0 | "You were hit 14 times this hour." | "Parry the third snap: it takes no damage." |

### 5.6 Pause and journal

![The pause/journal: where you are (all five goals), rules learned with replay clips, and the real house map](img/12_journal_pause.jpg)

- **Opens with** Esc / Menu (pause) or Tab / View (journal). Both pause the dream fully and unlock the cursor; the dream behind is drained to Peek-style lines (06 rule 6).
- **Tabs** (LB/RB or Q/E on KBM): **Tonight** (default), **Letters** (story readables), **Difficulty** (preset + assists, §5.10), **Settings**.
- **Tonight, left page:** *Where you are*: the five goal levels in order, Story at the top, **Right now** in red mono at the bottom; then *Rules you've learned* (`2 of 5 tonight`) with ▶ watch on each and dimmed placeholders for the night's remaining rules ("you'll find this one soon") so progress is visible.
- **Tonight, right page:** *The house, as it really is*: the real floor plan on the 0.8 m step grid (one square = one of her steps), her sleep spot, the red hazards, the gold rugs, Wren (candle oval) and Theo (blue dot and view cone), the Tether; one handwritten household note (*Jo looks in on her at 10 and at 2*); a legend that never relies on colour alone.
- **Bottom row:** Resume · Restart this hour · Settings · Quit to title *(saved at the last chime / lights out)*. Quitting never loses more than the current dream hour (ch03 autosaves).

### 5.7 Main menu

![Main menu over the key art: Continue with a one-line recap and what comes next; the comfort settings in one line](img/12_main_menu.jpg)

- **First launch:** `Begin` is focused; pressing it starts B1 with the comfort card over the black screen (§3, B1). No account, survey, difficulty screen or cutscene first: **one press from menu to control**.
- **Returning:** `Continue` is focused, with the save's place (*Wren · Night 1 · Hour 2 of 3*), when it was saved, and what comes next (*next: the white flash*); top right, **Last time**: ≤ 2 lines of what the player did and learned.
- Items: Continue/Begin · New game · Night Replay (locked until a home is rested, says so) · Settings · Accessibility · Quit. Bottom: *Subtitles · Motion · Difficulty* as they are now, *change any of these at any time*.
- Background: 06's key art with a left gradient; title in `Gloock`, tagline in `Instrument Serif Italic`: *Keep them asleep. Keep them safe. Find your way home.*

### 5.8 Settings

| Group | Options (defaults in bold) |
|---|---|
| Controls | look sensitivity X/Y (mouse and pad separately), invert Y, full remapping incl. mouse 4–5, **hold** / toggle for every hold, one-handed preset (02 §13a), pad dead zone **4%**, aim slow-down near telegraphing enemies **on** |
| Camera | FOV 70–110 (**90**), head-bob 0–100% (**50**), roll 0–100% (**0**), shake 0–100% (**60**), push lurch **on**, dash FOV **on**, dream sway 0–100%, **reduced-motion preset** (one switch, 02 §8) |
| HUD | UI scale 75–150% (**100**), HUD opacity, **full** / minimal HUD, ring scale, centre dot, tutorial prompts **full** / reduced / off, rule cards **on** / off (journal keeps them), tutorial pace **normal** / slow |
| Text | subtitles **on**, size S / **M** / L / XL (24 / **30** / 36 / 44 px at 1080p), speaker names **on**, background 0–100% (**60**), directional captions **on** |
| Audio | master, music, effects, voice, **body sounds** (separate), mono, sound visualisation (08) |
| Colour | colour-blind presets (deuteranopia, protanopia, tritanopia; 06 §8), high-contrast HUD |
| Graphics | quality tier Low / Medium / High / Ultra (canon; auto-picked at first launch), resolution, display mode, vsync, frame cap |
| Language | text language; VO English at launch (08) |

Every setting applies immediately, is remembered, and is reachable from pause at any moment, including during a rule card.

### 5.9 Accessibility (onboarding-specific; 02 §13a and 08 cover the rest)

- **Everything taught is re-readable** in the journal with its clip; nothing is said only once.
- **Never colour alone:** red is hatched with ⚠ and words, gold is dotted, the ring arrow changes shape (outline → solid), prompts carry words, not just glyphs.
- **Never sound alone:** every telegraph and body sound is captioned with direction (`[paper snapping · left]`), ≤ 40 characters × 2 lines.
- **Self-paced teaching:** rule cards are dismissed by the player (max 6 s at 10%), *Tutorial pace: slow* pauses fully, and holds can be toggles.
- **Reading load:** ≤ 8 words a line in prompts, ≤ 30 words a card, plain words, no idioms in rule text (the Keeper may use them; his lines are flavour, never the only source of a rule).
- **Motor:** the parry has an assist (02's Wide parry), and the teach window in B10 is disclosed on screen.

### 5.10 Difficulty

- **No difficulty screen before play.** New games start on **Sleepwalker** (02 §11.2); the menu and the journal show the current preset; *Dreamer* and *Night Terror* and every assist can be changed at any time from the journal's Difficulty tab.
- Each preset and assist has one line saying what it changes (02's tables), and the dawn report names any assist used (02).
- The failure card mentions assists only after the second loss of the same hour, as an offer, never a switch.

### 5.11 Controller glyphs

- Prompts switch to the **last device used** on its first input (never mid-hold); KBM shows keycaps with the key's name from the current layout (Unity Input System display names, so AZERTY shows `Z Q S D`), mouse buttons as icons.
- Pads: Xbox letters (A B X Y, LB RB LT RT, View/Menu) and PlayStation shapes (✕ ○ □ △, L1 R1 L2 R2, Create/Options) from Steam Input's reported type; Steam Deck uses its own set. Never colour alone (PlayStation shapes, Xbox letters).
- **Remapped bindings show the remapped glyph** everywhere (prompts, cards, journal).
- Glyph height = 1.3 × the text's cap height; a glyph never replaces the verb ("`(A)` dash", not "`(A)`").

### 5.12 UI numbers (single source)

| Name | Value | Why |
|---|---|---|
| `PROMPT_DELAY_MOVE` | 4 s | long enough to look around, short enough that nobody stalls |
| `TETHER_TUG_AFTER` / `KEEPER_CALL_AFTER` | 6 s / 30 s | a felt nudge first, a voice only if lost |
| `NAME_TAG_TIME` | 3 s | read once, then the world speaks |
| `LIGHTS_OUT_CARD` | 4 s, skippable after 1 s | three short lines at reading speed (~3 words/s) |
| `QUIET_TIME` | 40 s | 04's Quiet; the 30-second rule happens inside it |
| `FIRST_SPAWN_DIST` / `FIRST_SPAWN_CONE` | 6–12 m dream / ±60° of view | 04 rule 13: never inside 6 m; first contact is in view |
| `RULE_CARD_DELAY` / `RULE_CARD_TIMESCALE` / `RULE_CARD_MAX` / `RULE_CARD_GRACE` | 0.3 s / 10% / 6 s / 0.4 s | cause visible first; reading time for ~25 words; no accidental dismissal |
| `TEACH_PARRY_WINDOW` | 0.30 s (H1 night 1, hour 2 only) | = 02's `ASSIST_PARRY_WINDOW`; disclosed on screen |
| `STIR_TEACH_AT` | 30 points | three bunched steps (3 × `STIR_STEP` 10) |
| `FAIL_CARD_DELAY` / `REPLAY_LEN` | ≤ 2 s / 4 s | 02 §9 |
| `OBJ_FADE_IN` / `OBJ_FADE_OUT` / `OBJ_UNDERLINE` | 0.25 / 0.6 / 0.3 s | 06 §11 motion |
| `HUD_DIM_AFTER` | 20 s unused → 50% | less clutter in long quiet stretches |
| `MAX_HUD_CHANGES` | 4 per second | working memory holds about four things |

**Derived consequence (arithmetic):** the six rule cards cost at most 6 × 6 s = 36 s of 10%-speed dream, i.e. 3.6 s of game time, in a first night of
3 × 180 s = 540 s: under 1% of the night is slowed. Prompts add no slow-down. **Tuning lever:** if testers skim cards, halve `RULE_CARD_MAX` to 3 s and move words into the journal before cutting a card.

---

## 6. Tutorial text style

| Rule | Do | Don't |
|---|---|---|
| Verb first, then the reason | "Step into its line — it hits you, not her" | "Body-blocking intercepts the Sleeper-targeted attack" |
| Name the person | "Keep Wren asleep" | "Protect the Sleeper" |
| One idea per line, ≤ 8 words | "Red is where she gets hurt." | "Red areas indicate hazards that will injure or wake the dreamer" |
| Say what the player sees | "the white flash", "the arrow", "the red", "its line" | "the parry window", "the push vector", "hazard cells", "aggro" |
| Glyph inline, never alone | "`[RMB]` on the white flash" | "`[RMB]`" |
| Teach at the moment, not before | the rule card after the first push | a controls screen at the start |
| Numbers as digits | "1 step", "3 open eyes" | "one step" in a tag |
| Sentence case; mono caps only for data | "Keep them off her." | "KEEP THEM OFF HER" in body text |
| Calm, warm, plain | "She slept through the hour" | "HOUR COMPLETE! +50 XP" |
| Fiction voice for flavour, plain voice for rules | the Keeper: "Mind the edge, lad." + the card: "Red is where she gets hurt." | a rule only the Keeper says |
| No blame on failure | "The red was behind you." | "You failed to protect her." |

Fonts follow 06: big lines in `Instrument Sans Bold`, data in `DM Mono` caps, card titles in `Gloock`, dreamers' murmurs in `Instrument Serif Italic`. British spelling. Every string lives in a string table with an ID (for localisation and the journal).

---

## 7. Minimum v1 changes for the Unity greybox (priority order)

For the Unity thread, overnight. Each is small, keeps `House` deterministic, and has a test.

> **v1.4 (bodyguard rule).** The PC build has the bodyguard rule merged (branch `experiment/bodyguard`, built and playtested on the user's PC, not on GitHub at this pass), so the list below
> is re-read through it: every "hit" that moved her is now "a shove that reached her". Changed rows: **v1-1** (the first wave is one pursuer), **v1-5** (the ring forecasts the shove on her, plus rim ticks),
> **v1-6** (rule card 1 is "Keep them off her", shown on the first shove landed or stopped), **v1-8** (the cause names the attacker and Theo's position), **v1-9** (P-guard and P-hitfirst replace P-dash and P-aim),
> **v1-14** (Stir is fed by shoves on her only). New: **v1-17** want-lines and the pursuit cap. Ch14 T17 checks the PC's bodyguard code against ch02 §6.0 before any of these build on it.
 The first five fix the default loss and put the goal and the push on screen; stop there if time runs out.
Out of scope here: the 8-way snap (canon ruling 2, owned by 02/09). The ring draws whatever the rules do: 4 arrows now, 8 later.

| # | Change | Files | Done when (test) |
|---|---|---|---|
| **v1-1** | **Make the first night learnable and winnable.** `driftPeriod = 0` means off (guard in `Update`); remove the Wardrobe from the schedule (keep the prefab, add `Tune.wardrobeAt = -1`); `Tune.quietTime = 40`; first wave = **one** Bill going for her, then pairs with one pursuer at a time; `nightLength = 180` (one dream hour) | `Tune.cs`, `NightDirector.cs` | EditMode: a pure `NightPlan` (seed, tune) lists no spawn before 40 s and no Wardrobe. PlayMode/bot: with zero input the night ends in `Dawn` and `Body == LoftBed` |
| **v1-2** | **Show her asleep in her bed; draw the hazards; start Theo safe.** Build a bed at `b`/`c`; lay the Sleeper down on it (capsule rotated 90°, top of mattress); build stairs `s` as red hatched floor + a low rail and ⚠, the front door frame lit red; move Theo's spawn to `(5,3)` facing the bed | `NightSceneBuilder.cs` | EditMode: `HazardAt(spawn) == None`, path distance spawn→bed ≥ 2. Screenshot from spawn shows bed, Sleeper and stairs |
| **v1-3** | **Objective line, hour bar, readable HUD.** Replace both `OnGUI` lines with: small line "NIGHT 1 · HOUR 1 OF 1", big line "Keep her asleep till the clock strikes", bar + time; Nerve (renamed) bottom left; lucidity as diamonds; scale fonts by `Screen.height / 1080` | `NightDirector.cs` (or new `Hud.cs`) | No control list on screen; all text ≥ 18 px at 1080p (assert in a PlayMode test via style sizes) |
| **v1-4** | **Spawn in view; warn when you can't see it.** First spawn of each wave within ±60° of view at 4–8 tiles; later spawns may be anywhere, but a wind-up outside the view draws an amber edge chevron on that side | `NightDirector.Spawn`, new `EdgeChevron.cs` | PlayMode: first spawn's angle to view ≤ 60°; any wind-up with angle > 53° shows a chevron that frame |
| **v1-5** | **The ring at the crosshair, locked before impact.** Screen-centre ring; arrow only for the soonest **shove on her in wind-up** (not `Move`), plus a rim tick per pursuer; notches from a pure `House.Simulate(dir, steps)` (red = would reach a hazard in ≤ 3 steps, gold = rug catches, grey = wall); arrow outline → solid at 0.15 s before impact, and the hit uses the locked direction; outcome tag ("1 step · onto the rug"); delete the cylinder | `House.cs` (+`Simulate`, no side effects), `Nightmare.cs` (lock), `SleeperView.cs`, new `Ring.cs` | EditMode: `Simulate` never changes `Body`/`Pushes`; property test: over 100 seeded bot fights, locked direction == applied direction in 100% of landed shoves, and no hit on Theo moves her |
| **v1-6** | **First-shove rule card + push chevron.** On the first shove on her of a session, landed or stopped: 0.3 s later, `Time.timeScale = 0.1`, card "Keep them off her. They come for her. If one reaches her, it shoves her a step. Get in its way, or hit it first." for ≤ 6 s or any key (after 0.4 s); a floor chevron from her old tile to the new one for 1.5 s when it landed | `NightDirector.cs`, new `RuleCard.cs` | PlayMode: card shows once per profile (PlayerPrefs flag), any key closes it, timescale returns to 1 within 0.5 s |
| **v1-7** | **Amber tells, white parry flash, red only for hazards.** Wind-up glow amber (#FFA23A); in the last `parryWindow` before impact the glow flashes white once | `Nightmare.cs` | Visual check; a grep test that `Color.red` is not used for telegraphs |
| **v1-8** | **Failure card with cause and replay.** A pure `PushLog` (tick, source, kind, from/to tile, dir, steps, outcome); the end screen shows What/Why/Next time from §5.5's table and a 4 s top-down replay drawn from `House.Map` (an orthographic camera over the ghost house, or a UI plan) | new `Rules/PushLog.cs`, `NightDirector.EndNight`, new `FailureCard.cs` | EditMode: for a scripted drift loss the cause text says "walked there in her sleep"; for a shove loss it names the attacker and whether Theo dodged, was out of the line or was too far |
| **v1-9** | **One prompt at a time.** A pure `PromptQueue` with §5.3's triggers for move, guard, hit-first, parry, steer, peek; retire after 2 uses; one on screen | new `PromptQueue.cs` (no `UnityEngine`), `DreamPlayer.cs` hooks | EditMode: queue never yields two prompts at once; retire and re-show rules covered |
| **v1-10** | **Hours and chimes.** 3 hours × 180 s; between hours a chime card (§3 B8) that pauses until Carry on; Try again restores the hour's start state (body, lucidity, set pips) | `NightDirector.cs`, `House` snapshot (copy of `Body`, `Pushes`, outcome) | PlayMode: lose in hour 2 → Try again → `Body` equals its value at chime 1 |
| **v1-11** | **Pause and journal.** Esc/Start pauses (`timeScale 0`, cursor unlocked): the goal stack, rules learned so far, a tiny plan from `House.Map` with her tile and Theo's; Resume / Restart hour / Quit | new `PauseMenu.cs` | Esc toggles; cursor state correct both ways; no input reaches `DreamPlayer` while paused |
| **v1-12** | **Input actions, gamepad and glyphs.** One `.inputactions` asset with 02's `Dream` map (R peek, Q lucidity, E interact, Esc pause; restart moves to the failure card); gamepad bindings; prompt glyphs from the last device | `DreamPlayer.cs`, `NightDirector.cs`, new asset | Plays start to finish with a pad and no keyboard; no `NullReferenceException` without a keyboard |
| **v1-13** | **Drift telegraph** (for later nights, when drift is on): `DRIFT_WARN` 3 s before a step, the Sleeper murmurs (caption), a dotted chevron on the floor and a ring tick | `NightDirector.cs`, `SleeperView.cs` | PlayMode: every drift step is preceded by the warning for ≥ 3 s |
| **v1-14** | **Stir replaces "Dream health → woke screaming".** Theo's HP becomes Nerve (hits on him cost only Nerve); add Stir, fed by shoves on her only (3 pips, 02's `STIR_STEP` 10, `STIR_HEAVY` 15, `STIR_BUMP` 6, calm 3 s, decay 4/s); the third pip is the wake | `House.cs` or new `Rules/Stir.cs` (pure), `NightDirector.cs`, HUD | EditMode: 3 slams in 8 s set a pip, 2 don't (02 §7.4's arithmetic) |
| **v1-15** | **Session log for playtests.** CSV per run: §8's events, timestamps, and the end-of-night question prompt typed by the facilitator | new `SessionLog.cs` | A run writes one CSV with every event in §8.3 |
| **v1-16** | **Title screen and settings basics.** Begin/Continue/Settings/Quit; sensitivity, invert Y, FOV, shake, subtitle size; remembered | new `Title` scene, `Settings.cs` | Values persist across restarts; Begin reaches control in one press |
| **v1-17** | **Want-lines and the pursuit cap** (v1.4). Each pursuer draws an ink line on the floor to her (dashed, amber at wind-up); at most `PURSUERS` (1 in Home 1) go for her, the rest loiter; check the PC's bodyguard code against ch02 §6.0 | `Nightmare.cs`, new `WantLine.cs`, `NightDirector.cs` | PlayMode: never more pursuers than the cap; every pursuer has a line, no loiterer has one; EditMode: a hit on Theo never changes `House.Body` |

**Not in v1:** the full prologue, the Waking Hour, Peek's slow-down, weapons, Echoes, VO. The greybox tests the night; this list makes the night readable.

---

## 8. Playtest scripts and metrics

### 8.1 Protocol (three rounds of five)

- **Who:** 5 people who have never seen the game; at least 2 who rarely play first-person games; nobody from the team. Three rounds of five beat one of fifteen (one tester finds ~31% of problems, five ~85%).
- **Setup:** Windows PC, pad and KBM both on the desk, headphones, a fresh profile. Start at the title screen.
- **Facilitator script, before:** "This is an early version of a game. I can't help while you play: if you'd normally give up, say so and stop. I'll ask a few questions when the game pauses."
- **During:** no hints, no think-aloud (it changes how people play). The observer fills §8.4's sheet. The facilitator pauses only at the fixed points.
- **Fixed questions (exact wording, scored pass/fail by the rubric):**

| When | Question | Pass if they say (any of) |
|---|---|---|
| Chime 1 | Q1 "What are you trying to do right now?" | keep her asleep / safe / protect the girl until the clock |
| Chime 1 | Q2 "What was the paper thing trying to do?" | get her / push her / go for the girl (and: "I had to get in the way") |
| Chime 1 | Q3 "What does red mean?" | hurts her / wakes her / danger for her |
| Dawn | Q4 "What were you trying to do tonight, in this house?" | keep Wren asleep till morning / help Wren |
| Dawn | Q5 "What makes her wake up?" | shoves close together / the eye / reaching the red |
| 30 s into each night 1 (later homes) | the 30-second rule's five questions (§4) | 4 of 5 right |
| End | Q6 "Was there a moment you didn't know what to do? When?" | (open; logged with the observer's time stamps) |
| End | Q7–Q9 "How clear was what you had to do?" · "How fair did losing feel?" · "How much did you want to keep playing?" (1–5 each) | (scale) |

### 8.2 Pass thresholds

| Metric | Pass | Fix first if it fails |
|---|---|---|
| **Q4 after night 1 (the headline)** | **≥ 4 of 5** | lights-out card, objective line, chime card |
| Q1 at chime 1 | ≥ 4 of 5 | B5 (name tag, card), objective line |
| Q2 at chime 1 | ≥ 4 of 5 | the Unsent's head-turn and want-line, rule card 1 timing, spawn in front |
| Q3 at chime 1 | ≥ 4 of 5 | B7 red stain, notches, rule card 2 |
| Q5 at dawn | ≥ 3 of 5 (≥ 4 of 5 after night 2) | B12 eye placement, card 5 |
| Lost moments (§8.4) | nobody > 60 s; ≤ 2 lost moments a player in 30 min | the beat where they cluster |
| Clarity (Q7) | mean ≥ 4.0 | readability before numbers (02 §11.3) |
| Want to keep playing (Q9) | mean ≥ 3.5 | pacing (dead zones), first-hour reveal |
| Time to first shove on her (landed or stopped) | median ≤ 7:30 | prologue length, B6 spawn |
| Red-forecast shoves that land, hour 3 ÷ hour 1 | ≤ 0.5 | B9 prompts, want-lines, ring legibility |
| Parry by end of night 1 | ≥ 4 of 5 | B10 window, sound of the third snap |
| Night 2 first-try clear | ≥ 4 of 5 (04: attempts 1.0–1.2) | failure card (did they learn from the first loss?) |

### 8.3 Logged events (the session CSV, v1-15)

`t_control`, `t_first_move`, `t_thread_given`, `t_reach_no14`, `t_first_windup`, `t_first_push`, `rule_card_shown/closed (id, seconds open)`, `prompt_shown/retired (id)`,
`shove (source, class, dir, steps, outcome, forecast_was_red, stopped_by: none|body|block|parry|stagger|knock, theo_dist, onscreen)`, `aggro (enemy)`, `swallowed (enemy)`, `dash (through_hit, let_shove_through)`, `parry (success, early/late ms)`, `steer`, `stir_pip (source)`,
`hazard_near_miss`, `hour_end (outcome, cause)`, `retry`, `journal_open (tab)`, `setting_changed`, `quit (where)`. One question per lost hour in playtest builds: "How fair did that feel? 1–5" (02 §11.3).

### 8.4 Observer sheet (one row per event)

| Clock | Beat | What they did | What was on screen | Lost? (≥ 10 s without purposeful input, or wandering away from the goal) | Quote |
|---|---|---|---|---|---|

Afterwards: list every lost moment by beat; a beat with 2+ testers lost moves one signposting tier up (subtle → coarse → situational → direct), never two.

---

## 9. Quality gates for this chapter

| Gate | Threshold | Check |
|---|---|---|
| First input | one press from the menu to control; the comfort card overlays the black screen and blocks nothing | count inputs, first-launch run |
| Teaching | one new thing per beat (§3 table); no tutorial room; no prompt over 2 lines; no card over 30 words | string-table lint + beat review |
| Early failure | no loss possible in Home 1 night 1; every later loss shows cause and counter within 2 s | bot run of night 1 with random inputs: 0 losses; failure-card snapshot test per cause |
| Goal clarity | 4 of 5 name the goal after night 1; the 30-second rule passes in every home | §8 protocol |
| Text | ≥ 18 px at 1080p (mockups at 900 p: ≥ 15 px); captions ≤ 40 characters × 2 lines; contrast ≥ 4.5:1 on the worst background (soft backing behind every line) | screenshot audit |
| Access | every rule re-readable with its clip; prompts reducible; holds toggleable; nothing by colour or sound alone | colour-blind, muted, one-handed runs |
| Respect | stopping never loses more than the current dream hour; assists offered, never imposed | kill the process mid-hour and reload |

---

> **Challenge to canon (for the integrator)**
> 1. **Home 1's first night is not preceded by a Waking Hour** (canon ruling 3 says every night is). The prologue walk stands in for it, and Home 1's first Waking Hour comes before night 2.
>    *Why:* the user asked for prep last, and the playtest says players don't yet know what the night is. A prep layer before that is planning for a game they haven't seen.
>    *Cost:* one Waking Hour fewer (about 8 minutes): ch04's 12.7 h becomes about 12.6 h, inside 10.5–13 h. Ch03 §9's "Home 1, day 1" content (rug, shoebox) moves to day 2.
> 2. **The prologue runs about 6 minutes, not ch04's ~20** (8-minute hub opening + 12-minute walk-in), so the first push lands by 6:30 instead of 10:00 (ch04 §2.2's reveal schedule).
>    The cut story beats (Precious's longer reading, the Hydro posters, the Night Town's history) move to the first hub return after Home 1, where they cost no onboarding time.
> 3. **For ch02:** §15 still puts Wren on the top bunk and has Theo learn Listen before night 1; canon v1.2 (single bed) and this chapter's order replace both. 02 §11.1 can keep `ATTACK_TOKENS = 1` for Home 1; B12 works with it (`TOKEN_COOLDOWN` 0.4 s).

## Decisions made

1. The greybox's confusion comes from its first 60 seconds (instant mob, the climax enemy at 10 s, an unexplained drift loss at 60 s, an unseen stairs hazard, a cylinder forecast away from the focus, no stated rule, no cause on failure), not from the push rule. (v1.4: the user has since replaced the push rule with the bodyguard rule; the fixes here apply unchanged.)
2. Five goal levels (story, home, tonight, this hour, this moment); the moment and the hour are always on screen, tonight and the home at every chime, all five in the journal.
3. Goal text is verb first, names the dreamer, ≤ 8 words; "Sleeper" is a glossary word only.
4. The first 30 minutes follow move → Tether → Sleeper → they go for her → red/gold → get in the way → parry → Stir → prep, with Steer and Peek as rewards; 18 beats with exact text, fail-safe and check.
5. The first push lands by 6:30; the prologue is about 6 minutes.
6. Home 1's first Waking Hour comes before night 2 (prep last).
7. Home 1 night 1 cannot be lost (teach-night guard), the same for every player, and the game says so at dawn.
8. Six numbered rule cards in the first 30 minutes (one per later home's new rule), ≤ 30 words, 10% dream for ≤ 6 s, kept in the journal with a 4 s clip.
9. One contextual prompt at a time, with explicit triggers, retire and re-show rules; prompts can be reduced or turned off.
10. A teach parry window of 0.30 s in Home 1 night 1 hour 2 only, disclosed on screen.
11. The 30-second rule for every home: a lights-out card (who and where / the new rule / night n of N), the Sleeper in view, a 40 s Quiet with the new thing alone (glimpsed wanting her), and a day card for each home's first Waking Hour; five questions, including "who is going for her?".
12. The failure card shows What / Why / Next time from the push log plus a 4 s overhead replay; assists are offered after a second loss of the same hour, never switched on.
13. HUD priorities P0–P3 with a first-appearance schedule; at most four HUD changes a second; nothing above P1 in the centre 30% of the screen.
14. The journal has Tonight (goals, rules, house map) / Letters / Difficulty / Settings tabs; the main menu is one press from control and recaps "last time".
15. No difficulty screen before play; Sleepwalker by default; presets and assists changeable any time.
16. Glyphs follow the last-used device, respect remapping and keyboard layout, and never replace the verb.
17. Seventeen v1 changes for the Unity greybox, in the order of §7 (v1-17, want-lines and the pursuit cap, added in v1.4); the first five are the must-haves.
18. Onboarding passes when 4 of 5 new players can say the goal after night 1, measured by the §8 protocol over three rounds of five.
19. **The player-facing rule is "Keep them off her"** (v1.4, canon ruling 18), taught by the first Unsent turning to her (want-line, quickening breath) before any text; "get in the way" is Rule 3; dodging is never taught as protecting her.

## Open questions

1. **Should the teach-night guard be announced at the start of night 1?** Recommendation: no. Announcing it removes the tension that makes the first push matter; telling the truth at dawn ("From tonight, she can wake") keeps trust and raises the stakes for night 2.
2. **Rule cards slow the dream to 10% rather than pausing.** Recommendation: keep 10% (the world stays alive, the cause stays visible) and offer *Tutorial pace: slow* for a full pause; revisit if more than 1 in 5 testers takes a hit while a card is up.
3. **Does the shorter prologue lose the story's hook?** Recommendation: keep the 6-minute version for v1 and test Q9 (want to keep playing); if the story is what testers mention least, restore 2 minutes of Night Town before the Steps, never before the first move.
4. **Read-aloud rule cards** (recorded lines, perhaps Precious's voice in the hub's teaching, or text-to-speech). Recommendation: record the six card lines with the VO tier ch08 chooses; until then, captions and the journal clip cover it.
5. **Gamepad Listen on LB** (the same button as Peek at night: both mean "see the real house"). Recommendation: adopt it; ch03 should confirm its `Day` map.
6. **For 04 and 01:** the cut story minutes need a home. Recommendation: the first hub return after Home 1 takes Precious's reading and the Hydro posters (about 3 minutes), which also gives that return a payoff.
7. **Is "Keep them off her" learnt without a shove landing?** A skilled first player may stop the first Unsent before it reaches her. Recommendation: show rule card 1 on the first shove landed *or* stopped (as written), and watch Q2; if fewer than 4 of 5 pass, script the first Unsent to arrive from behind a closed door so the first shove always lands.
