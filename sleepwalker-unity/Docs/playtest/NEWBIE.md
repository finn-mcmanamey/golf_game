# Newbie playtest (agent): 10 Dec 2026

Style: `-pilot newbie` (clicks through everything, reads nothing, wanders, chases nearby enemies). Build v0.1.0+ff72d28, 1280x720 windowed, Intel Iris Xe.
Runs (all in `Docs/playtest/runs/`):

| Run | What | Save |
|---|---|---|
| `newbie-1` | full campaign from an empty save, `-pilotNights 4`. Soft-locked on the first chime card (see B2) and killed after 13 min stuck | `newbie-1/save` |
| `newbie-1-part2`, `-part3` | same save relaunched: title → **Continue** (what a stuck new player does: quit and come back). part3 reached dawn, then nights "3" and 4 | `newbie-1/save` |
| `newbie-2-part1..3` | repro: empty save, `-pilotSeed 7 -pilotNights 2`, same relaunch-on-chime method | `newbie-2/save` |

The relaunches were run by a scratch script outside the project: it killed the game after 25 s stuck on a chime card and launched it again on the same save.
No project code was changed. Human playtest: awaiting playtest.

## Summary

1. **Night 2 can never be played.** Pressing Enter (the button the dawn card names) on "Next night" moves the campaign forward **two** nights (1→3, 3→5). This happens in every run by every tester today.
2. **A mouse-only new player soft-locks at the first chime (3:00).** The chime card closes only on E. Clicks, Space and Enter do nothing, and the card never times out, even though every earlier card closed on a click.
3. **Night 1 cannot be lost and teaches nothing about losing.** About 120 "THUD · WREN STUMBLES" shoves land across 9 minutes. She ping-pongs between the bed-side tile and the rug, and the dawn card still says "Wren slept through".
4. **After the skip, the newbie loses night 3 and night 4 in 12-20 s, every attempt (9 of 9).** Three shoves land in about 3 s, starting at 0:09, before a new player has found her.
5. No crashes, no exceptions, no flat-grey views (0 of 6 launches), no out-of-world or in-wall anomalies. Load hitches are 0.6-4.9 s.

## Bugs

### B1. "Next night" (Enter) skips a night: dawn on night 1 leads to night 3. **Blocker**
- **Repro:** empty save → survive night 1 to dawn (it can't be lost) → on the dawn card press **Enter** ("ENTER NEXT NIGHT").
- **Saw:** the scene loads twice and the HUD says `WREN · NIGHT 3`. The save then holds `"night":"3"`. Night 2 is never played. It happens in my runs and in fighter-1, fighter-2, guardian-1 and guardian-2 (guardian-1 went 1 → 3 → 5).
- **Expected:** night 2.
- **Cause (read, not changed):** `Hud.cs:740` `FocusSoon("btnTryAgain")` focuses the button. Enter is both `Act.Restart` (`NightDirector.cs:217` → `Restart()`) and UI Toolkit's Submit on the focused button (`Hud.cs:49` → `D.Restart()` again). Both run in the same frame, before `LoadScene` takes effect, so `Progress.CurrentNight = ++NightNumber` runs twice (`NightDirector.cs:359`).
  The same double call on a loss runs `TryAgain()` twice: two `scene` events per retry, harmless apart from a second load. "Let morning come" (E) is not a Submit key and loads once, which fits this cause.
  The title screen already guards this (`HoldBegin`); the end card has no such guard.
- **Evidence:** `runs/newbie-1-part3/events.jsonl` line 576 (night-end n1 Dawn), lines 581-582 (two `scene` events, night 3). Repro run `runs/newbie-2-part3/events.jsonl` lines 571, 576-577.
  Screenshots: `runs/newbie-1-part3/shots/0110_n1_0195s_endcard-later.png` → `0111_n3_0197s_phase-night.png`.

### B2. The chime card only closes on E: a click-through player is stuck forever. **Major** (blocker for this play style)
- **Repro:** empty save → Begin → play hour 1 → at 3:00, "THE CLOCK STRIKES ONE" → click the mouse or press Space/Enter.
- **Saw:** nothing happens. The dream is held at speed 0, with no timeout and no hint beyond the small orange "E CARRY ON · TAB JOURNAL".
  In `newbie-1` the game sat there from t=190 s to t=980 s, when I killed it. It reproduced on all four chime cards across both runs (newbie-1 and -part2; newbie-2-part1 and -part2).
- **Expected:** the same keys that closed every earlier card (the rule cards close on Swing/Block/E/Space, `Hud.cs:556`). At least a click, or "any key" after a short grace.
- **Code:** `Hud.cs:555` `if (chimeOpen && night && Controls.Pressed(Act.Interact)) CloseChime();`.
- **Evidence:** `runs/newbie-1/events.jsonl` line 525 (Chime cue, tick 10800); every snap after it has `"speed":0.00` and `tick` 10802. Repro: `runs/newbie-2-part1/events.jsonl` line 522.
  Screenshots: `runs/newbie-1/shots/0108_n1_0190s_card.png`, `runs/newbie-2-part1/shots/0103_n1_0205s_every5s.png`.
- The pilot flagged nothing: its clock-stuck check skips `DreamSpeed == 0`, and its stuck-in-menu check covers only non-Night phases.

### B3. The click on Begin also swings. **Minor**
- **Repro:** on the title, click **Begin** with the left mouse button.
- **Saw:** a `Swing` cue on tick 0, in the same frame as `Begin`. Harmless now, but a click that starts the game should not also act in it.
- **Evidence:** `runs/newbie-1/events.jsonl` lines 6-7.

### B4. The Continue line names a rule that no longer exists. **Minor**
- **Saw:** the title shows "Wren · Night 1 · Hour 2 of 3 / *next: aiming the push*". Under the v1.4 bodyguard rule the player no longer aims a push.
- **Screenshot:** `runs/newbie-1-part2/shots/0001_n1_0002s_phase-intro.png`.

### B5. The off-screen chevron sits on top of the objective bar. **Minor**
- **Screenshot:** `runs/newbie-1-part2/shots/0013_n1_0057s_push.png`: an orange arrow overlaps the hour bar, top left.

### B6. The chime card contradicts itself. **Minor**
- **Saw:** the headline "She slept through the hour" with the row "Wren: Off her bed · 2 steps from the stairs". Both chimes repeat the same "Next hour" text, so the hour-2 line ("Watch for the white flash") never shows once she is off her bed.
- **Screenshots:** `runs/newbie-1/shots/0108_n1_0190s_card.png`, `runs/newbie-1-part2/shots/0120_n1_0201s_card.png`.

## Confusing moments (as a first-timer)

- **The title is a wall of text.** Four story lines plus nine control chips, including "a full diamond guides her a step home" before any diamond exists. A newbie skips all of it. (`runs/newbie-1/shots/0001_n1_0002s_phase-intro.png`)
- **"WREN · ASLEEP" floats over a giant mannequin standing upright** on a platform, two to three times Theo's height. A first-timer won't read this as a sleeping girl, or will think she is a boss. (`0002_n1_0004s_phase-night.png`, `0016_n1_0061s_push.png`)
- **The forecast ring and its words are about Wren, but they sit at the crosshair even when Theo is in another room facing a wall.** "1 STEP · INTO THE STAIRS / ⚠ STAIRS: TO YOUR RIGHT" is given relative to Theo's view, not hers, so "to your right" means nothing when she is off-screen. (`runs/newbie-1/shots/0020_n1_0068s_push.png`, `runs/newbie-1-part2/shots/0060_n1_0117s_push.png`, `runs/newbie-2-part3/shots/0117_n3_0203s_lost.png`)
- **Who moved her?** Most shoves happen off-screen. The newbie sees only the top banner flip between "2 STEPS FROM THE STAIRS" and "1 STEP" every ~3 s, with "THUD · SHE SWAYS BUT HOLDS". The pusher is rarely in view, and in night 1 the snaps show at most 1 enemy alive. (`runs/newbie-2-part1/shots/0018_n1_0053s_card.png`, `0052_n1_0110s_every5s.png`)
- **Rule cards go by unread.** Swing closes a rule card 0.4 s after it opens (`Hud.cs:437`, `CardDeaf`). A player mashing the left mouse button sees each card for under half a second. The save marks rules 1, 2, 3 and 6 as "seen", but I found no screenshot with a readable card. The pilot's `card` shots fire on any slow-down and show only the dimmed view. The side note "NEW · DANGER" was the only teaching text I could see. (`0016_n1_0061s_push.png`)
- **The parry prompt "RMB on the white flash: parry"** shows while nothing is near Theo. (`runs/newbie-1-part2/shots/0013_n1_0057s_push.png`)
- **The dawn card promises a day phase that never comes.** "Tomorrow evening you'll be in her house before she sleeps. Get it ready." is followed straight away by another night (night 3, because of B1). (`runs/newbie-1-part3/shots/0109_n1_0192s_endcard.png`)
- **Nights 3 and 4 open in the dark with no lights-out card.** The objective reads "WREN · NIGHT 3" with no "of 3" and no word on what changed. Night 1 said "Night 1 of 3", yet the campaign runs to night 4 and beyond. (`0111_n3_0197s_phase-night.png`, `0145_n4_0253s_phase-night.png`)
- **The end card's "Want it gentler? Assists are in the journal (Tab)"** appears on the card itself, but the card's own key line lists only Enter and E. (`0167_n4_0292s_endcard.png`)
- **Stir never appears.** The eye shows bottom-left from night 3, but it got 0 pips in every run, so a newbie never learns what it is.

## Not-fun moments

- **Night 1 is 9 minutes with nothing at stake.** About 120 shove cues (37 + 44 + 40), 0 Nerve trouble (lowest 80), and she can't fall. The newbie spends most of it in the kitchen or lounge while the banner flickers. It ends with "Wren slept through · 40 got to her · 20 steps moved" and "NEW BEST". A new player learns that shoves don't matter.
- **Then the cliff.** The very next night (night "3") is lost at 0:12-0:13 on every try: the first hit at 0:09, three hits within 3 s. Retries are identical ("same seed: it will go the same way"), so pressing Try again three times shows the same 13-second loss three times. Night 4 was the same: 12, 20 and 13 s. Of the 13 s, about 9 s is the walk-in and only about 3 s is anything the player can act on. A newbie would quit here.
- **Losing to a chime card (B2)** is the worst moment of the session: the game looks frozen, with no error.
- Each night start costs a 0.6-1.5 s freeze (scene load), and B1 makes it two loads.

## Balance numbers

Night 1 (newbie-1 across its three launches; one row per hour, because each relaunch resumed at the chime):

| Hour | Launch | Survived | Kills | Hits on Theo | Push cues (incl. caught) | Caught at brink | Rug catches | Stir pips | Lowest Nerve | Parries | fps avg / worst snap (4-way load) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | newbie-1 | 180 s (then soft-locked) | 11 | 0 | 37 | 18 | 18 | 0 | 100 | 0 | 22.8 / 15 |
| 2 | newbie-1-part2 | 180 s (soft-locked again) | 9 | 5 | 44 | 22 | 22 | 0 | 80 | 0 | 13.6 / 1 (load) |
| 3 | newbie-1-part3 | 180 s → **Dawn** | 18 | 5 | 40 | 20 | 20 | 0 | 80 | 0 | 20.1 / 9 |
| night-end | | 540 s, Dawn | `kills 18 parries 0 blows 40 hitsOnTheo 5 pushes 20 stir 0` (these counters cover the last launch's hour, or the house's running totals, not the whole night) | | | | | | | | |

Wren's tile over the night: `(1,2)` 300 snaps, `(2,2)` 192, `(1,1)` (her bed) 45. She is off her bed from about 0:50 to dawn.

After the skip (newbie-1-part3):

| Night | Try | Outcome | Hazard | Seconds | Kills | Hits on Theo | Pushes | Stir | Lowest Nerve |
|---|---|---|---|---|---|---|---|---|---|
| 3 | 1 | lost | Stairs | 13 | 0 | 0 | 3 | 0 | 100 |
| 3 | 2 | lost | Stairs | 13 | 1 | 0 | 3 | 0 | 100 |
| 3 | 3 | lost → let morning come | Stairs | 13 | 1 | 0 | 3 | 0 | 100 |
| 4 | 1 | lost | Stairs | 12 | 2 | 1 | 3 | 0 | 96 |
| 4 | 2 | lost | Stairs | 20 | 4 | 0 | 3 | 0 | 96 |
| 4 | 3 | lost → let morning come | Stairs | 13 | 2 | 1 | 3 | 0 | 96 |

Repro run newbie-2 (seed 7): night 1 had the same shape (35 / 34 / 40 push cues per hour; kills 14 / 21 / 19; 0 hits on Theo; dawn with "40 got to her, 20 steps"). Night 3 was lost at 13, 13 and 12 s with 0 kills.
The house plays out the same for any pilot seed: hit times 0:09, 0:10 and 0:12 each time.

Night 2: **never reached** (B1).

## Performance

- **Under the 4-way load** (newbie-1 parts, with fighter, guardian and exploit copies running, 09:52-10:19), dream fps averaged **13.6-22.8** in night 1 (worst one-second snap 1-15 fps) and **41-45** in nights 3-4. The pilot's hitch anomalies, all over 250 ms: 251 and 259 ms mid-night; scene-start hitches of 1.0-1.5 s on every night load; and **4.9 s** on the Continue load (`runs/newbie-1-part2/events.jsonl` line 5).
- **With most or all of the other copies finished** (newbie-2, 10:20-10:31): **86-100 fps avg**, worst snap 51 fps. Worst frames were 102-293 ms in play and about 0.64 s at each night start.
- Flat-grey 3D view: **0 of 6 launches**. All 212 `view-check`s had `"flat":false`.
- The Player.log of all 6 launches has no errors, exceptions or warnings.

## Pilot limits (what the bot couldn't test)

- **It cannot get past a chime card**: it dismisses cards only with the left mouse button. Hours 2 and 3 came only through quit-and-Continue relaunches, so in-session hour transitions (chime → hour 2 without a reload) went untested for this style. Continue from a chime save worked every time (4 of 4).
- It never parries, never steers on purpose (Steer was full from hour 1 and never used), and never opens the journal or pause, so the journal, assists, Settings and the "Watch again" replay are untested.
- It mashes Swing, so it closes rule cards in 0.4 s. I couldn't see any rule card's content in the screenshots.
- The pilot's `card` screenshot fires on any slow-down, including brink catches and hit-stop, not only when a card is open. Several `card` shots show no card.
- `-pilotNights 2` still played night 3 after the skip: the pilot checks the night limit only at the title.
- Its anomaly checks miss a soft-lock while `Phase == Night` and `DreamSpeed == 0` (B2).
- It can't judge sound, feel or whether captions are readable at a distance; my judgement here is from stills only.
