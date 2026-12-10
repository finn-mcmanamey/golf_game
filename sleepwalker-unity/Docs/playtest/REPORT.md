# Agent playtest, 10 December 2026: the merged report

Four agents played the real Windows build (`v0.1.0+ff72d28`) from the title screen through every night to night 4
(night 5 in one run). Each played in its own style through an autopilot that presses keys and moves the mouse like a
person (`Runtime/Pilot.cs`, how-to in [HOW_TO_PLAYTEST.md](HOW_TO_PLAYTEST.md)). They took about 1,000 screenshots
and looked at more than 170 of them. The four full reports:

- [NEWBIE.md](NEWBIE.md): a brand-new player who reads nothing
- [FIGHTER.md](FIGHTER.md): an aggressive fighter
- [GUARDIAN.md](GUARDIAN.md): a careful guardian who stays by Wren, peeks and steers
- [EXPLOIT.md](EXPLOIT.md): a bug and exploit hunter (walls, menus, saves, alt-tab, window sizes)

Their runs (events, screenshots, logs) are in `runs/`. All four ran at once on one Intel Iris Xe laptop, so their
frame rates are low. Played alone, the game ran at 60-100 fps.

**Fixed** means fixed in this commit, with a test, and checked again in the rebuilt game. Everything else is waiting
on a decision or a human look. Playing it yourself: awaiting playtest.

## 1. Blockers

| # | What | Found by | Status |
|---|---|---|---|
| 1 | **One Enter on the dawn card skipped a whole night** (1→3, 3→5), so nights 2 and 4 were never played and the save jumped ahead. Enter reached both the "next night" key and the focused "Next night" button in the same frame, and each one moved the night on. | all four, every run | **Fixed.** A night can only be left once (`NightDirector.Leaving`). Test `OneEnterOnTheDawnCardMovesOnOneNight`. Replay: dawn → night 2, one scene load. This also stops the double scene load on every loss card. |
| 2 | **The chime card (the clock striking) only closed on E.** A player who clicks or presses Space was stuck under it for good, and the game looked frozen. | newbie (4 of 4 chimes) | **Fixed.** Click, Space and Enter close it too, after 0.8 s so a swing already in the hand doesn't skip it. The key line now says "E / SPACE CARRY ON". Test `TheChimeCardClosesOnAClickOrSpaceToo`. Replay: a click-only run went past the chime into hour 2. |

## 2. Bugs

| # | What | Found by | Status |
|---|---|---|---|
| 3 | **Space did nothing on the title after Settings → Esc** if the mouse hadn't moved. The menu still thought the pointer was over Settings. | exploit (3 of 3) | **Fixed.** Coming back to the title forgets the old pointer. |
| 4 | **A damaged save was rescued silently, then the next save pushed the damaged file into the backup slot.** A second bad write would have lost everything. | exploit | **Fixed.** A damaged file never becomes the backup. Test `SavingOverADamagedFileKeepsTheGoodBackup`. The title now shows the "save was damaged" note, which existed but was never displayed. |
| 5 | **A 3-step Wardrobe slam slid her in a straight line** (down the wall, (1,1)→(1,4)) instead of along her drift path to the red, as STATE.md says the shove works. | guardian | **Fixed.** Every step of a shove follows her drift path again (`House.Drag`). Tests `ADragFollowsTheDriftPathRoundCorners`, `ADragStopsOnARug`. **This makes the Wardrobe more dangerous:** see decision C. |
| 6 | **The Space that starts the night also dashed, and the click that starts it also swung.** | exploit, newbie | **Fixed** (ignored on the frame the night begins). Replay: no dash or swing at the start. |
| 7 | The pause hint said "RESTART THIS HOUR" on nights 2+, which have no hours. | exploit | **Fixed:** it says "RESTART THE NIGHT" there. |
| 8 | **Every night starts with a 1-2.5 s freeze** while the scene loads (up to 4.9 s on Continue). | all four | Open. Needs profiling (probably loading the character models and shaders). |
| 9 | **Grey screen:** some launches draw the whole 3D view flat grey while the HUD is fine. I saw it in about 4 of 17 quick back-to-back launches before the agents started. The agents then saw it **0 times in 37 launches**. | me | Open, rare. Not reproduced since, so no fix yet. The autopilot now checks every 10 s and flags it, so the next runs will catch it. |
| 10 | A pre-existing PlayMode test (`EveryPursuerHasAWantLineAndNoLoitererDoes`) failed about 1 run in 3. It compared the lines drawn last frame with this frame's state. | me | **Fixed** (the test, not the game). 3 runs in a row green. |

## 3. Confusing (a first-time player wouldn't get it)

- **Night 1 teaches that shoves don't matter.** About 120 shoves land, she can't fall (the teach-night guard), Nerve never drops, and the dawn card says "slept through · NEW BEST". *(all four)*
- **You rarely see the shove that moves her.** Most pushes happen off-screen. The forecast ring and "STAIRS: TO YOUR RIGHT" are drawn at Theo's crosshair, relative to Theo, even when she's in another room. *(newbie, fighter)*
- **Rule cards go by unread.** A swing closes them after 0.4 s, so a clicking player never reads one. They also arrive mid-fight, faint and under the weapon. *(newbie, guardian, fighter)*
- **Wren reads as a giant standing mannequin labelled "ASLEEP".** Up close the camera goes inside her (and inside the Lodger). *(newbie, fighter, exploit)*
- **Words that don't match the game:**
  - "Night 1 of 3", though nights go on to 4 and beyond.
  - The dawn card promises an evening prep phase that never comes.
  - Continue says "next: aiming the push" (an old rule).
  - Diamonds "come from parries" in one tip and "from every nightmare you destroy" in another.
  - "Lodger" vs "The Wardrobe".
  - "fell down the stairs" vs "fell on the stairs".
- **Peek (R) barely changes the view now**, and nothing says you're peeking. *(guardian)*
- **Rugs** show as gold dotted squares and, from night 2, sit off her path, so they never catch her. *(guardian)*
- **Stir never got a single pip** in any run, so nobody learns what the eye means. *(all)*

## 4. Fun and balance

- **Night 1 → night 2 is a cliff.**
  - Night 1 can't be lost: 104 kills, 0 hits on Theo, 9 minutes long.
  - Nights 2-4 were lost on every bot attempt, 23 of 23, in 11-53 s, nearly always 3 light shoves down the stairs.
  - Her bed is 3 steps from the stairs, and three shoves can land within 3.5 s.
- **Fighting doesn't protect her.** 22 of 24 shoves landed while the fighter was 2+ tiles away killing something else. Killing is a farm (an Unsent every ~4 s, all one-hit).
- **A guardian is never in danger** (0 Stir pips, she never got closer than 2 steps to the red), but bots that fight lose fast. The skill that matters is standing in the right place, and the game doesn't teach it.
- **Retries are identical** (same seed), so "Try again" replays the same 13-second loss.

## 5. Polish

- The weapon draws over rule cards and shows through the pause journal.
- The off-screen chevron covers the objective bar.
- On the end-card map, "YOU" is drawn over "HER BED".
- At 800x1000 the objective text runs into the dawn dial.
- Nights 3+ are very dark.
- Quit to title before a chime throws the hour away without warning.
- "Let morning come" is offered after the first loss, so any night can be skipped.

## For you to decide

- **A. How hard should night 2 be?** Options: Wren starts further from the stairs, a rug on her path from night 2, fewer shoves in a burst (the 3-steps-per-4-s budget equals the distance to the stairs), or the teach-night guard for one more night.
- **B. Should night 1 be shorter and able to go wrong?** For example 3 hours of 2 minutes, with the guard catching only her first fall.
- **C. The Wardrobe shove now follows her drift path** (fix 5, as STATE.md describes). It is now more dangerous than what the testers played. Keep it, or make its 3 steps straight again?
- **D. "Night x of 3":** is Home 1 three nights (then something else) or open-ended? The cards should say which.
- **E. Prep:** there is no player-facing prep yet, but cards promise it. Hide the promise until the day layer exists?
- **F. Seeded retries:** keep "the same night every time", or vary the seed on Try again?

## Changed in this commit

- `NightDirector.cs`: leave a night once; `BeganOnFrame`; the drift-path shove.
- `Hud.cs`: chime closes on click/Space/Enter; title pointer reset; save note shown; restart hint.
- `DreamPlayer.cs`: no dash or swing on the press that begins.
- `SaveStore.cs`: a damaged file never becomes the backup.
- `House.cs`: `Drag`.
- `Progress.cs`, `PlaytestLog.cs`: optional `-saveDir`, so copies of the game can run side by side.
- `Pilot.cs` (new): the autopilot. It does nothing unless the game is started with `-pilot`.
- Tests: 4 new, and 1 flaky one fixed. EditMode 257/257, PlayMode 11/11.
