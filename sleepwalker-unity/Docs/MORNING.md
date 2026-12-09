# Good morning: what happened overnight (night of 9–10 December)

*Written by Claude while you slept. Every choice I made without you is in [DECISIONS.md](DECISIONS.md) (rows 1–102),
each with a reason.*

## The short version

I worked through the whole "Tonight" list in the final pack (v1.3, chapter 14: **T01 to T16**), then a polish
pass on what you see and hear, then as much of the "Next" list as could be done safely without you (mostly
groundwork you won't see yet). The goal of that list is one thing: **a new player understands night 1 without anyone
explaining it.** That was what you said felt weird ("no real understanding of what to do yet").

- Every step is saved as its own commit on this PC. Nothing is pushed.
- **252 automatic tests pass** (246 quick ones, plus 6 that load the real game and play it, including a
  night 3 where she sleepwalks and a Continue that picks up at hour 2).
- The game was rebuilt at 04:10: double-click `sleepwalker-unity/Builds/Windows/Sleepwalker.exe`.
- The project is open in the Unity Editor too, if you want to look around (you don't need to).

## How to play

**The one idea:** you are Theo, inside your sister Wren's dream. When something hits **you**, **she** gets
shoved one step the same way in the real house. Keep her away from the red (stairs, stove, hearth, front door)
until the clock strikes three times.

| Key | Pad | What it does |
|---|---|---|
| WASD / mouse | sticks | move and look |
| Left mouse | RT | swing |
| Right mouse | LT | block (tap it just as a hit lands to **parry**) |
| Space | A | dash (a dodged hit moves no one) |
| Shift | L3 | hurry |
| R | LB | peek at the real house |
| Q | RB | Steer: pull her one step toward bed |
| E | B | carry on / close a card |
| Tab | View | your journal |
| Esc | Start | pause |

The game shows PlayStation names (CROSS, L2…) if you plug in a PlayStation pad.

## What's new since last night, in plain words

**A real title screen.** The game opens looking at Wren, candle-lit by the red stairs, with the menu on the left:
**Begin** the first time, then **Continue** ("Wren · Night 1 · Hour 2 of 3", and what comes next). If you
close the game mid-night, Continue picks up at the last time the clock struck. There's
New game, Settings and Quit, and a small **Last time** note: how your last night ended and one thing to try.
One press of Space (or A) starts the night.

**Night 1 teaches one thing at a time.**
- Five **rule cards**, each with a little diagram, in order: *When you're hit, she moves* → *Red is where she gets
  hurt* → *You aim the push* → *A parry stops the push* → *Hits close together stir her.* The dream slows while
  you read; nothing can punish you for reading.
- **Prompts come one at a time** and only when they matter: move, then dash (hour 2), step round the red, parry
  on the white flash, Steer when you have a full diamond. If you keep making the same mistake, the right prompt
  comes back once. You can set prompts to Full, Reduced or Off.
- The old pop-up tips no longer pile up on night 1.
- A small tag floats over Wren: **WREN · ASLEEP** on her bed, **OFF HER BED** once moved, and it turns orange
  when the red is close.

**Stir: Wren's sleep has three pips now.** Bottom left there's an **eye**. Hits that come close together fill it.
Every 100 points sets a pip and the eye opens a little; the third pip wakes her. Calm for 3 seconds and it drains.
The chime empties the part-filled pip. On night 1 she can't wake (she turns over at two pips instead).
Running out of nerve no longer ends the night; it jolts her a whole pip instead.

**When she wakes, you find out exactly why.** The "How it happened" card says what happened in one plain
sentence ("The red was behind you, so the hit pushed her toward it"), then one thing to try. The map now plays a
**4-second overhead replay** of the last shoves, and **Watch again** plays it again. If you lose the same hour
twice, it tells you assists are in the journal.

**From night 3 she sleepwalks**, and now she **murmurs 3 seconds before every step**: you hear a hum, a caption
says which way she's going, an amber arrow breathes on the floor and the ring ticks toward it.

**Settings** (Esc → Settings, or from the title): mouse and pad sensitivity separately, invert Y, field of view
(90°), camera shake (60%), head-bob (50%), tutorial prompts, and **caption size S / M / L / XL**.

**Under the hood**
- The pack's own rules core (`src/09`) is now inside the project and its tests run with ours. Its Stir uses the
  same three-pip rules as the game.
- Groundwork from the "Next" list, all inside that core and all tested. None of it changes what you see yet;
  it's the ground the real Home 1 will stand on:
  - **N04**: she drifts in 8 directions without cutting corners; the bunk-ladder gap is a new kind of danger.
  - **N06** (first half): 14 Gull Lane's upstairs as a text file, checked against the rules (the ladder is 3 steps
    from Wren's bed, the stairs 7).
  - **N07**: your controls packed once per tick, ready for replays.
  - **N08** (the clock): the same night comes out the same at any frame rate.
  - **N09** (defence): dash, parry and block timed exactly, in ticks.
  - **N10** (data): every enemy wind-up long enough to read; only so many enemies may wind up at once.
  - **N11** (brain): the Unsent swarm shares one attack between them and dives a quarter-second apart; each
    dive's line locks before it lands, so a late sidestep works.
  - **N12** (brain): the Wardrobe shoves close in and slams further out (3 steps, straight out from it through
    you); it never attacks on nights 1 and 2; a rug by the bed catches the slam short of the ladder.
  - **N13** (ink): Crossings-Out lines wall you in (never her), a swing rubs out a metre, and a line pushes the
    way it was drawn.
  - **N14** (limits): enemies may push her at most 3 steps in any 4 seconds, back off when she's a step from the
    red, and never appear near her bed or right next to you.
  - **N15** (rules): three hours, two chimes, then dawn; 1,000 random nights couldn't break the night-1 guard.
  - **N16** (check): the push preview matched the real push in 10,000 out of 10,000 random hits.
  - **N19** (first gates): little robot players play 20 nights each. One that defends and lays a rug by the
    ladder reaches dawn 33 times in 40 on nights 2-3; one that does nothing never does. (The rug only helped 7
    points, not the 25 the pack wants; that is for when the real enemies are in.) A "sloppy" robot that defends
    only a third of the time never reaches dawn, mostly because Stir wakes her: a cliff to smooth out later.
  - **N17**: Steer as a rule: one safe step home, never onto the ladder.
  - **N02** (part): a check that the rules stay whole-number-only, so every PC plays a night the same way.
- The playtest log (a small spreadsheet per session, in
  `C:\Users\61403\AppData\LocalLow\DefaultCompany\Sleepwalker\playtests\`) now records much more: when you first
  had control and first moved, each rule card and how long it was open, each prompt, dashes, parries, Stir pips,
  retries, settings you changed, and how smoothly each hour ran (frames a second). It never leaves your PC.

**Checked three times.** Three times tonight I had a second reviewer read the new code looking for bugs. The first pass
found five (a rule card that could get lost if the clock struck at the same moment, a drift warning that could
get stuck, Quit to title forgetting your hour, the pad losing its place after Settings, and a prompt that could
never come back). The second found four in the later work (the parry window was two ticks short, among others).
A third pass over the new enemy and director rules found seven more (a Wardrobe killed mid-attack kept its
turn all night, among others). All sixteen are fixed, each with a test.

## New screenshots (in `Docs/shots/`)

| File | What it shows |
|---|---|
| `36-title.png` | the title screen over the room, Wren on the right |
| `38-settings.png` | Settings from the title |
| `24-lights-out.png` | the opening card |
| `35-prompt.png` | a prompt, one at a time ("MOUSE look · WASD walk") |
| `27-lull-ring.png` | the first wind-up: the ring and its words, nothing else in the way |
| `25-rule-card.png` | a rule card with its diagram |
| `26-chime.png` | the clock striking between hours |
| `33-stir.png` | the Stir eye, bottom left |
| `28-how-it-happened.png` | the end card with the replay map and Watch again |
| `29-dawn.png` | "Wren slept through." |

## What to watch for when you play

I can't play it myself, so these "human tests" are all **awaiting playtest**:

1. Within the first minute, can you tell what you're meant to do?
2. Do you read the rule cards, or do they get in the way?
3. Can you tell which way Wren will go *before* a hit lands?
4. Does the Stir eye make sense once Rule 5 explains it?
5. After she wakes, does the end card tell you something you didn't know? Is the replay useful?
6. On night 3, do you notice her murmur before she walks?
7. Is anything too loud, too dark or too busy?
8. **Night 2 jumps up a lot** after the gentle night 1 (three Unsent at 5 seconds, the Lodger at 10). It still uses
   the older wave plan until the Home 1 director (N14) replaces it. Tell me if it feels like a wall.

Tell the project's Claude what you notice, even small things.

## Known gaps (honest list)

- **dotnet tests (N01/N02 in the plan)** need the .NET SDK installed, which means accepting Microsoft's licence. I
  won't do that for you, so the pack's core tests and its purity check run inside Unity instead (they all pass).
- The title uses Unity's built-in font. The pack's fonts (Gloock, Instrument Serif) would need downloading.
- Night Replay and Accessibility on the title wait for Home 1 (the next part of the plan).
- After night 1 the dawn card says *"Tomorrow evening you'll be in her house before she sleeps. Get it ready."*
  (ch12's exact words), but the Waking Hour where you'd get the house ready isn't built yet (N22/N23), so night 2
  starts straight away.
- The game still runs on the older greybox rules. Switching it onto the pack's core (the rest of N08, then N09
  onward) changes how it plays, so I've left that until you've played tonight's build.
- Sounds are made by code and I couldn't listen to them. New tonight: Wren's murmur, the **clock bell** at each
  chime, a **breath before each wind-up** (from its side), her **sleepwalking step** and a falling-asleep chord at
  Begin. Please play with sound on and tell me which ones are wrong.

## What comes next

[NEXT.md](NEXT.md) lists every "Next" item: what's done, what's left and what each one waits for. Two downloads
(Unity's Newtonsoft package, and optionally the .NET SDK) would unblock most of it. I didn't add either without you.

## What I need from you

Just play it and say what feels off. You don't need to run any commands.
