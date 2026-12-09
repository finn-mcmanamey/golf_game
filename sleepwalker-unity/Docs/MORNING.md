# Good morning: what happened overnight (night of 9–10 December)

*Written by Claude while you slept. Every choice I made without you is in [DECISIONS.md](DECISIONS.md), with a reason.
Last night's note is still in the project history if you want it.*

## The short version

I worked through the new build plan in the pack (chapter 14, "Tonight" items **T01 to T12**). The goal of that
list is simple: **a new player should understand what to do on night 1 without anyone explaining it.** That was
the thing you said felt weird ("no real understanding of what to do yet").

- Every item is saved as its own commit on this PC. Nothing is pushed: I'll ask the project's Claude to handle that.
- **117 automatic tests pass.**
- The game is rebuilt: double-click `sleepwalker-unity/Builds/Windows/Sleepwalker.exe`.

## How to play (night 1)

| Key | Pad | What it does |
|---|---|---|
| WASD / mouse | sticks | move and look |
| Left mouse | RT | swing |
| Right mouse | LT | block (tap it just as a hit lands to **parry**) |
| Space | A | dash |
| Shift | L3 | sprint |
| R | LB | peek at the real house |
| Q | RB | use lucidity (Steer) |
| E | B | interact / close a card |
| Tab | Select | your journal |
| Esc | Start | pause |

**The one idea:** you are Theo, inside his sister Wren's dream. When something hits **you**, **she** gets
shoved one step the same way in the real house. Keep her away from the red (stairs, stove, hearth, front door)
until the clock strikes three times.

## What changed, in plain words

**Night 1 teaches you, one idea at a time**
- It opens on a "Lights out" card: who Wren is and what tonight's goal is.
- The night runs in **three short hours**. The first 40 seconds are quiet, and only one Unsent attacks at a time.
  A clock chimes between hours and tells you how she's doing.
- The first time something happens (a hit, a wind-up, a dash, a parry), a **paper rule card** slides in with a
  little diagram. The dream slows down while you read it, so you can't be punished for reading.

**You can see what's about to happen**
- Before an Unsent dives, it **glows amber** and winds up. At the very end (0.15 s), its aim locks, so what you
  see is what you get.
- A small **ring at your crosshair** shows which way Wren will go if the hit lands. Red notches mark danger,
  gold marks a rug that catches her. Words underneath say it plainly: "1 STEP · INTO THE STAIRS".
- Red **hatching on the floor** shows danger all the time, not only while peeking. Rugs have a **gold dotted
  edge**, and chalk arrows on the floor trace the coming push.
- The glowing **thread** to Wren turns orange when she's one step from danger and red when a locked hit will
  push her into it.
- **Wren is drawn about twice as big**, with her own candle-like light, and she stumbles step by step instead
  of sliding. Every shove shows a line like "THUD · WREN STUMBLES 2 STEPS".

**When she wakes, you find out why**
- A **"How it happened"** card: a headline ("She fell on the stairs."), then WHAT, WHY and one thing to try
  NEXT TIME, plus a map of the house with every shove numbered.
- **Try again** restarts just that hour, not the whole night. **Let morning come** moves the story on.

**Other things**
- Esc opens a paper **journal**: your goals from "tonight" down to "right now", the rules you've learned, and a
  map of the house from above. Settings live on its second tab.
- The camera now sits at a child's eye height (Theo is nine) and never rolls when she's shoved.
- Saves are crash-safe: a power cut mid-save can't lose your progress.
- A **playtest log**: every session writes a small spreadsheet file (CSV) of what happened: when you first saw a
  wind-up, got hit, parried, each push and how the night ended. It's at
  `C:\Users\61403\AppData\LocalLow\DefaultCompany\Sleepwalker\playtests\`. It never leaves your PC.

## New screenshots (in `Docs/shots/`)

| File | What it shows |
|---|---|
| `24-lights-out.png` | the opening card |
| `25-rule-card.png` | a paper rule card with its diagram |
| `26-chime.png` | the clock chime between hours |
| `22-journal.png` | the pause journal with the house map |
| `27-lull-ring.png` | the ring at the crosshair with its words |
| `28-how-it-happened.png` | the end card with the numbered map |
| `29-dawn.png` | the dawn card: "Wren slept through." |
| `30-ghost-lite.png` | red hatching over the stairwell, gold rug edges |
| `31-sleeper.png`, `31b-push.png` | the bigger, candle-lit Wren and a push caption |

## What to watch for when you play

These are the "human tests" in the plan. I can't play the game myself, so they're all **awaiting playtest**:

1. Can you tell, within the first minute, what you're meant to do?
2. When a rule card appears, do you read it, or does it get in the way?
3. When Wren gets pushed, can you tell which way she'll go *before* the hit lands?
4. After she wakes, does the "How it happened" card tell you something you didn't know?
5. Is anything too loud, too dark or too busy on screen?

Tell the project's Claude what you notice, even small things like "the ring is hard to see".

## Known gaps (honest list)

- The menus can be clicked with a mouse, but moving through them with a gamepad isn't finished.
- "Watch again" (a replay of the last few seconds) isn't built yet. It needs the deterministic night from the
  next part of the plan (the N items).
- The plan asks for some tests that run the game for real ("PlayMode" tests). I wrote fast pure tests for the same
  rules instead; the real-play versions are still to do.
- Rules 3 and 4 in the journal trigger in a simpler way than the pack describes.
- The sounds are made by code and I couldn't listen to them, so please play with sound on.
- The pack is still a draft. When the final version lands, some numbers may change.

## What I need from you

Just play it and say what feels off. You don't need to run any commands.
