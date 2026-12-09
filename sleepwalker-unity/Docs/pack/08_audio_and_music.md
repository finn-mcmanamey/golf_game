# 08 · Audio and music: the sound bible

*SLEEPWALKER master development pack, chapter 08, **v1.1** with the v1.2 consistency pass (chapter 13). Agrees with `00_CANON.md` v1.2. Cast and home order follow chapter 01; the calendar is chapter 10's.*

> **Changes in v1.4: bodyguard rule (2026-12-10).** Canon ruling 18: nightmares go for the Sleeper; one that reaches her shoves her a step; hits on Theo only hurt Theo.
> Updated: §2.2's push read (the landing pre-creak is for the shove on **her**; a hit on Theo plays only `theo/hurt`), the Stir pip line, the `sleeper/shove` row, the greybox `hit` mapping,
> and four new events from ch02 §10: `combat/intercept`, `enemy/<type>/hunt_loop`, `enemy/aggro_turn`, `house/swallow`. The figure `08_spatial_sleeper` still holds (it shows a wind-up and her landing tile).

## Changes in v1.1

| Area | v1.0 | v1.1 |
|---|---|---|
| Middleware | FMOD Studio in Godot via the community `fmod-gdextension`, Steam Audio FMOD plugin; fallback Godot audio | **FMOD for Unity** (Firelight's official integration, free Indie licence) + the **Steam Audio Unity plugin** running with FMOD Studio as its audio engine (canon ruling 7). All game code goes through an `Audio` wrapper; fallback is Unity's built-in audio with the Steam Audio spatializer |
| Leitmotifs | A template keyed to home numbers and canon's example fears ("3, e.g. bills") | One leitmotif per **chapter 01 dreamer**, in ch01's order: Wren, Mo, Edith, Gordon, Marta, Frank, Neville, then Ruth and Theo |
| Theo's mother | "Theo's mother" | **Ruth Marsh** everywhere. She speaks to Theo once, in Home 8 (canon ruling 5) |
| Voice | ~970 lines, Theo ~250 | ~940 lines. Theo cut to ~80 (ch01: at most three whispered lines per home); **Precious Adeyemi** (night nurse, Ward 3 hub) and **the Keeper** added |
| Night shape | One ~25-minute night | A night is **3–5 dream hours of ~3 min**, with a **chime** after each hour (canon ruling 3). The tension curve is re-drawn for a 4-hour night; new `night/chime` event and Chime snapshot |
| Wake meter | Not named | Sounds for the single **Stir** meter (canon ruling 4): `stir/pip` events, P0 |
| Endings | Two (lullaby or silence) | Three, from ch01: *Morning*, *The Keeper*, *Lantern Night* (section 4.3) |
| Schedule | A generic 24-month audio track | Mapped onto chapter 10's v1.1 phases and dates (section 13) |
| Images | `08_caption_mockup.png` named "THEO'S MOTHER"; `08_tension_curve.png` showed a 25-min night | Both re-rendered. The other three images are unchanged |

## The short version

- **Sound is a second set of eyes.** In first person you can't see behind you, and the Sleeper is usually behind you. So the
  Sleeper is **always audible**: bare feet, breath, cloth, floorboards, placed in 3D where their body really is in the ghost house.
- **Every push is heard before it happens.** Each enemy wind-up plays with a **landing pre-creak**: a floorboard creaks on the tile
  where the Sleeper will land. The push rule reads by ear as well as by eye.
- **Every telegraph has a sound, and telegraph sounds are sacred.** They sit on a protected bus. They are never ducked, culled or
  faked for a scare.
- **Two acoustics.** The real house is dry, close and ordinary (fridge, rain, clock). The dream is wet, huge and slightly wrong.
  Falling asleep is a 4-second audio crossfade between them. Peeking (closing your eyes) muffles the dream and lets the house through.
- **Music is adaptive stems plus one lullaby.** Seven stems are mixed live from four game parameters. Every dreamer has a leitmotif.
  Ruth's lullaby is the game's spine. The Undertow corrupts it in the dream; it plays whole only when someone rests.
- **Middleware: FMOD Studio** (free Indie licence) through the official **FMOD for Unity** integration, with Valve's **Steam Audio**
  (Unity plugin + FMOD Studio plugin) for HRTF and occlusion. All calls go through one `Audio` wrapper. Fallback: Unity's built-in
  audio with the Steam Audio spatializer. A two-week spike confirms the choice in the first weeks of the project (section 10).
- **Loudness:** −23 LUFS integrated (±2), −1 dBTP true peak. There is a "small speakers / night" mode at about −16 LUFS.
- **Accessibility is designed in:** subtitles, directional captions for every gameplay sound, a sound radar, and telegraph captions
  placed on their source. With these, the game can be finished with the sound off.
- **Assets:** CC0 and Sonniss GDC bundles for raw material, plus procedural synthesis and our own recordings. Every file is logged
  with its licence. No AI voice cloning.
- **Example sounds are in `audio/`:** the clean lullaby, the corrupted lullaby, and a heavy-blow telegraph. They are synthesised and
  reproducible with `audio/08_synth.py`.

---

## 1. Audio pillars

| # | Pillar | What it means in practice | Test that proves it |
|---|--------|---------------------------|---------------------|
| 1 | **Hear the house** | The Sleeper and the real hazards always make sound, placed in 3D where they really are. You can protect the body without looking at it. | *Eyes-closed test:* with the screen black, playtesters say where the Sleeper is (8 directions) correctly ≥ 80% of the time. |
| 2 | **Every threat speaks first** | No hit lands without a sound that warns of it at a fixed lead time. Wind-ups have their own sound vocabulary, used only for telegraphs. | Data lint: every attack in the combat data has a telegraph event and a caption. CI fails if one is missing. |
| 3 | **Two worlds, two acoustics** | Real house: dry, close, ordinary. Dream: reverberant, too big, slightly out of tune. You can tell which world you're in from one second of audio. | Blind A/B: listeners name the world from a 1 s clip ≥ 90% of the time. |
| 4 | **Silence is a tool** | Planned near-silences, at least two per night. Quiet is where the dread lives, and it makes the next sound count. | The tension curve for each home (§6) is signed off, with its silence windows marked. |
| 5 | **Grief under the horror** | Melody carries the emotion: a leitmotif for each dreamer, Theo's unfinished theme, and the lullaby. Horror sits on top; it never fully covers the tune. | Each home ends on its dreamer's motif, played whole and uncorrupted. |

**Determinism note.** Audio is *presentation only*. It reads the rules state (Sleeper position, push queue, hazard distances) and
never writes it. Like the greybox (`sfx.ts`: "Drawing-only, so Math.random is fine"), sound variation may use unseeded randomness.
Headless bots, replays and the engine-free rules tests run with the wrapper's **null backend** (no FMOD loaded), so audio can never
change a result.

---

## 2. How sound carries gameplay

### 2.1 The Sleeper as a sound source

The Sleeper's real body is drawn faintly inside the dream (the ghost house). Its sounds are emitted from **its ghost-house
position in dream space**, so Theo hears it exactly where the Tether points. Everything on this bus is **P0** (never culled) and is
never ducked.

| Layer | Sound | What it tells you | Rule |
|-------|-------|-------------------|------|
| Footsteps | Bare feet; the surface comes from the **real** floor (boards, rug, tile, carpet, stairs, and from Home 4 on, ice and wet floor). | Where the body is; whether it's moving (drift, or a slide on ice). | A **rug** laid in the Waking Hour muffles steps and cuts the push-creak by 6 dB. You *hear* your day prep working. |
| Breathing | A soft loop. Its rate and roughness follow `sleeper_danger`. | How close the body is to harm. | Calm 12 breaths/min; near a hazard 22; at the edge 30 with catches. Crossfaded, never stepped. |
| Cloth and body | Sheet rustle, a knee against furniture, fingers on a banister. | Contact with real objects. | A bump on a locked door is a dull wooden *thud*: safe, it held. |
| Sleep-talk | Mumbled fragments from the dreamer's VO (§5). | Emotion and story. Also a "where is it" beacon in quiet moments. | Never during a telegraph window. |
| Creaks | The house settling around the body. | Position, in long silences. | At least one Sleeper sound every 4 s, so you never lose them. |

**Danger states** (all driven by `sleeper_danger`, 0 to 1, the body's distance to the nearest hazard):

| State | `sleeper_danger` | Sleeper bus | Hazard voice | Music |
|-------|------------------|-------------|--------------|-------|
| Safe | < 0.25 | Calm breath, slow drift steps | Off | No pulse |
| Drifting | 0.25–0.5 | Steps more frequent | Faint, 3D | Pulse fades in at 50 bpm |
| Near hazard | 0.5–0.8 | Breath quickens, +2 dB | Clear, +4 dB | Pulse 70–90 bpm |
| At the edge | > 0.8 | Breath catches, "Hazard edge" snapshot | Loud, close | Pulse 110 bpm, everything else ducks 3 dB |
| Stirring | each **Stir** pip | The dreamer turns over and murmurs; the sheet rustles loud and close. Pip 2 adds a held breath | — | Pulse skips one beat per pip |
| Harmed or woken | event (hazard, or the third Stir pip) | A real-world sound breaks through the dream: a fall on the stairs, a door slam, a hiss from the stove, or for Stir, the dreamer's real voice saying a waking word | — | Music cuts to silence for 1.5 s, then the fail stinger |

### 2.2 The push rule, by ear

![Top-down view: Theo faces the enemy while the Sleeper, the predicted landing tile and the hazards are heard behind him](img/08_spatial_sleeper.jpg)
*How one heavy blow sounds from first person: wind-up in front (A), landing pre-creak behind-left (B), Sleeper (C), hazards (D), Tether (E).*

Canon says a nightmare that reaches the Sleeper shoves her a step, away from it (ruling 18, v1.4), and every shove must be readable before it happens. A hit on Theo only hurts Theo. The visuals
(Tether, ghost house, peeking) are owned by the combat chapter. Audio gives the same information through the ears, **while your
eyes stay on the enemy**:

1. **Wind-up (A).** The enemy's telegraph plays at the enemy's position. Its tier sets the timbre (table below).
2. **Landing pre-creak (B).** At the same moment, a floorboard creak plays **at the tile where the Sleeper would land** if the
   shove reaches her. Heavy shoves play two creaks in a row (two tiles). If that tile is a hazard, the hazard's voice swells with it.
   The landing tile comes from the rules engine's push prediction; audio only reads it.
3. **Resolution.**
   - *Intercepted or parried* (Theo in the way, or a hit that staggers it): the pre-creak is cut off with a soft exhale from the Sleeper (relief), and a bright parry ring plays on a parry, or `combat/intercept` (a dull thud on Theo) on a block. A dodge doesn't cut it: dodging lets the shove through.
   - *Shove lands on her:* a body-shove sound plays at the Sleeper (cloth, a stumbling step), the Tether **twangs**, and the real floor
     answers (board, rug thump, stair knock).
   - *Blocked by prep:* a locked door gives a heavy wooden thud; a pillow gives a muffled flump. Both say "the prep worked."
   - *Pushes resolve in 8 directions with axis bias* (canon ruling 2), so the landing creak can be diagonal: it plays at the
     diagonal cell, and a diagonal push adds a short cloth scuff as the body turns.
4. **Drift.** Unanchored, the body shuffles toward hazards on its own. Drift steps are slower and lighter than push steps, so the
   two never sound alike.

### 2.3 Telegraph sound grammar

Telegraph sounds use their own vocabulary (breath, wood, string, glass) that ambience and scares are **forbidden** to borrow.
If a player hears an inhale and a rising creak, it is always a real attack.

| Tier | Timbre | Lead time before impact\* | Push | Pre-creak |
|------|--------|---------------------------|------|-----------|
| Light | Short sharp intake + one dry tick | 0.40 s | 1 step | One light creak |
| Heavy | Long inhale + rising wood creak + low swell | 0.60 s | 2 steps (ch05 overrides) | Two creaks, the second darker |
| Unblockable / grab | Reversed glass swell + a whisper of the dreamer's name | 0.80 s | 2 steps toward the enemy (Grab: can't be parried or blocked) | A creak *toward* Theo |
| Area / slam | Rumble under the floor, rising Shepard tone | 1.00 s | 3 steps away from the centre | Creaks in a ring |
| Parry window open | A tiny bright *glint* when the parry window opens, `PARRY_WINDOW` 0.20 s before impact (ch02; ch05 §7.1) | — | — | — |

\*Lead times are placeholders. The combat chapter owns the real values; audio reads them from the attack data so the two never drift
apart. Lead time is measured from the start of the sound's **transient**, not the file start, and sound files are trimmed to
< 5 ms of silence at the head.

Hear `audio/08_telegraph_heavy.wav`: an inhale and rising creak in front, the landing pre-creak behind-left, and the impact at 0.62 s.

### 2.4 Peeking and the ghost house

Closing your eyes (peeking) switches to the **Peek** snapshot. Dream buses go through a 900 Hz low-pass and drop 8 dB. Real-house
buses come up 4 dB, dry. The Sleeper's breathing moves "inside your head" (a narrower, closer HRTF). The house speaks clearly: you
hear the stove ticking, the window rattling, the stairs breathing. Opening your eyes reverses it in 250 ms.

### 2.5 Spatial audio and HRTF

| Output | Method | Front/back cue | Notes |
|--------|--------|----------------|-------|
| Headphones (recommended, asked at first launch) | **Binaural HRTF** through Steam Audio (Apache 2.0) | Pinna filtering | Default HRTF plus 2 alternatives in options, since HRTF fit varies by person. |
| Stereo speakers | Equal-power pan | Rear sources get a gentle low-pass (−3 dB at 4 kHz) and a little extra reverb | The caption arrow does the rest. |
| 5.1 / 7.1 | Native surround panning | Real rear speakers | Steam Deck and TVs fold down. |
| Mono | Mono sum | None; direction labels in captions turn on automatically | Mono option for single-sided hearing. |

- **Occlusion:** a ray from the listener to the source; each wall hit applies −6 dB and a low-pass. The **Sleeper and telegraphs
  ignore dream occlusion** (dream walls lie) but use real-house occlusion for doors that were locked in the day.
- **Distance:** inverse-square with a 1 m minimum, clamped so the Sleeper is never quieter than −30 dB relative to its close
  level. You may lose them visually; you never lose them by ear.
- **Dream distortions (presentation only):** sometimes a distant sound arrives with too little delay, or reverb doesn't match the
  room. These are never used on the Sleeper or on telegraphs.

---

## 3. Two soundscapes and the passage between them

| | Real house (Waking Hour and peeking) | Dream |
|---|---|---|
| Acoustic | Dry, close. Small-room convolution reverb (6 recorded or synthesised impulse responses per home). | Long, dark reverb with a 120 ms *reversed* pre-swell; sounds arrive slightly before they should. |
| Bed | Fridge hum (50/60 Hz family), clock, rain, boiler, distant traffic, a neighbour's TV through the wall. | A drone in the home's key, wind with no source, water under the floor (the Undertow, the lake). |
| Foley | Real, close-miked, ordinary. | The same sounds pitched −2 semitones, stretched, or arriving from the wrong place (the fridge hum comes from the ceiling). |
| Music | Almost none; a radio or a hummed fragment from the dreamer. | Adaptive stems (§4). |
| Feeling | Ordinary life, slightly sad. | The same life, remembered badly. |

**Falling asleep (4 s, "Falling asleep" snapshot):**
0.0 s real room tone at full · 0.5 s the clock tick starts to slow · 1.5 s high frequencies roll off (as if hearing goes underwater) ·
2.5 s the dream drone rises from below, in the same key as the fridge hum · 3.2 s one breath from the Sleeper, very close · 4.0 s
dream mix. The fridge hum's pitch *becomes* the drone's root, so the two worlds share a note.

**Chimes (each dream hour).** After every ~3-minute dream hour a chime marks the checkpoint (canon ruling 3, chapter 04). The
chime is a real clock in the dreamer's house, heard through the dream: one stroke per hour passed, pitched to the home's key, with a
2-second **Chime** snapshot that lifts the real-house buses +3 dB and drops threat stems to their rest level. It is the night's
breathing space, so no telegraph may start inside it.

**Dawn (success):** the dream thins, birds and a real kettle come up, and the lullaby or leitmotif resolves on the tonic.
**Being woken (failure):** a hard cut to the real house, mid-sound: the bang of the fall, or the hiss of gas. Then a held
silence of 1.5 s with only the dreamer's shocked breathing. No stinger for the first second; silence is crueller.

---

## 4. Music system

![Seven stems mixed from four game parameters across one encounter, with beat-quantised stingers](img/08_music_layers.jpg)
*Adaptive music: each lane's thickness is that stem's volume over one encounter.*

### 4.1 Structure

- **Vertical layering:** each home's score is written as **7 synchronised stems** at one tempo, mixed live:

| Stem | Content | Driven by |
|------|---------|-----------|
| L0 Room tone | Real-house musical hum (tuned appliance tones) | `space` |
| L1 Dream drone | Home key, slow filter sweep | Always in the dream |
| L2 Leitmotif | The dreamer's theme on its solo instrument | Inverse of `threat`; full at rest |
| L3 Undertow strings | Clusters, glissandi, col legno | `threat` |
| L4 Pulse | Heartbeat bass; **tempo follows `sleeper_danger`**, not the bar | `sleeper_danger` |
| L5 Percussion | Combat hits, bowed metal, on the bar | Combat active |
| L6 Corruption | Reverse swells, detune, tape wow on L2 | Low `lucidity` |

- **Horizontal sections:** *Explore → Unease → Threat → Combat → Edge → Rest*. Transitions happen on the next bar (2–4 s
  crossfades) except the Pulse, which reacts immediately because it carries gameplay information.
- **Parameters:** `threat`, `sleeper_danger`, `lucidity`, `space` (real / dream / peek), updated 10 times per second with smoothing.
- **Stingers:** short beat-quantised cues for first sight, combat in, perfect parry, Sleeper pushed near a hazard, and dreamer at
  rest. At most one stinger per 6 s; telegraphs win any clash.

### 4.2 The lullaby (the game's spine)

Ruth sang it to Theo when he was small. It is the first thing heard on the title screen and the last thing heard in the ending.

- **Melody** (original, 3/4, D major, 76 bpm):
  `A4 F#4 G4 | A4– D5 | C#5 B4 A4 | F#4–– | G4 E4 F#4 | G4 B4 A4 | F#4 E4 C#4 | D4––`
  The leap up to **D5** is the "hope note". It comes back throughout the game.
- **In the dream, the Undertow corrupts it.** It is slowed (×0.82). The hope note falls a tritone to G#4. Some notes are played
  backwards. A second music box plays 38 cents flat, 45 ms late. Tape wow grows over the phrase. A sub rumble swells under it.
  The last phrase stops on C#4 and never comes home to D.
- **Rule:** the corrupted version may appear in any home (the Undertow is one grief spreading through the town). The **whole,
  clean version is heard only twice**: as a fragment when the first dreamer rests, and in full in the ending.
- **Ruth sings it once, to Theo.** In Home 8, night 2, the one time a dreamer sees Theo (canon ruling 5), Ruth hums the first
  phrase at the top of the stairs and stops before the hope note. The player unties the scarf in that silence. The hope note
  arrives only in the ending.
- **Precious never sings it.** The night nurse hums her own tune on Ward 3 (an original folk-style melody in G, no lullaby cell).
  It is the sound of the waking world, so the two must never be confused.
- **Listen:** `audio/08_lullaby_clean.wav` · `audio/08_lullaby_corrupted.wav`.

### 4.3 Leitmotifs: one per dreamer, all related

Every dreamer is linked to the crash night, so **every leitmotif contains a 3-note cell from the lullaby** (A–F#–G, or its
inversion). Players won't notice consciously, but by Home 5 the themes start to sound like family. Chapter 01 owns the cast,
fears and order; the instruments come from each dreamer's life.

| Home (ch01) | Dreamer | Lead instrument (solo, close-miked) | How the lullaby cell hides | Corruption technique |
|------|---------|-------------------------------------|----------------------------|----------------------|
| 1 *The Unsent* | Wren Ashby, 12 | Upright piano with felt (a child's practice piano) | Cell as the opening, plain | Notes drop out (missing keys); paper rustle in the pedal noise |
| 2 *Last Orders* | Mo Pike, 63 | Accordion, very quiet (the pub's old singalong) | Cell in a slow last-orders waltz | Bellows breathing out of time; the till bell lands on the wrong beat |
| 3 *Chalk* | Edith Saltonstall, 84 | Harmonium / reed organ (school assembly) | Cell in the bass, under a hymn-like line | Bars repeat or skip, as if she has lost her place; Tooth Rain clatters in rhythm |
| 4 *A Deer on the Road* | Gordon Dace, 51 | Electric piano through a car-radio filter | Cell as a rhythm, matched to an indicator's tick | Radio drifting between stations; headlamp swells pass with Doppler |
| 5 *Six Minutes* | Marta Kowal, 38 | Glass harmonica (synthesised) | Cell in harmonics | Grinding, beating tones; everything low-passed as if under ice |
| 6 *The Report* | Sgt Frank Ibbotson, 58 | Cello | Cell inverted, slow | Bow noise and pitch sag; a typewriter that types the theme's rhythm wrong |
| 7 *The Sluice* | Neville Crane, 44 | Solo voice, hummed, no words | Cell hummed | Reversed hum; sluice-gate groans tuned a tritone off |
| 8 *Home* | Ruth Marsh, 41, then Theo | Music box + piano (Ruth and Theo) | The lullaby itself | Removed, one layer at a time, as Theo goes down through Ward 3 |

**Theo's theme:** a celesta line that rises a major sixth and **stops before resolving**. It plays when the Tether first appears
and at moments of choice. In the ending it finally resolves, differently for each of ch01's three endings (proposal; the story
chapter confirms):

| Ending (ch01) | How Theo's theme resolves |
|---|---|
| **A · Morning** (take the boy's hand) | Into the lullaby, whole, as the monitor quickens; Ruth's voice joins on the hope note |
| **B · The Keeper** (take the keys) | Into silence and breath: the theme stops on its last unresolved note, and the Keeper's tuneless whistle walks away into the Mere |
| **C · Lantern Night** (all True Rests, lantern lit) | Into the lullaby with each dreamer's lead instrument entering in home order, so all eight themes sound together once |

---

## 5. Horror sound design techniques

| Technique | How we use it | Limits |
|-----------|---------------|--------|
| **Silence** | Planned windows of 4–8 s per night where music and beds drop away, leaving the Sleeper's breathing and one house sound. A true digital zero is never used: a −60 dBFS room tone keeps the "air", so it feels quiet, not broken. | At least two per night; never inside a combat telegraph window. |
| **Infrasound-like low end** | Real infrasound (< 20 Hz) can't be reproduced by most PC speakers or headphones, and its "dread" effect is weakly evidenced. We imply it instead: 25–40 Hz rumbles with slow 4–8 Hz amplitude modulation, felt more than heard. | Sub energy capped at −18 dBFS short-term; a "reduce low rumble" option. No content designed to cause physical discomfort. |
| **Reversed sounds** | Reversed reverb tails (sounds that swell *into* their own attack) for the dream's reverb and the Undertow. Reversed lullaby notes in the corrupted version. | Never on telegraphs, because a reversed swell blurs the moment of impact. |
| **Shepard tones** | Stacked octave glissandi that seem to climb forever. Used for slam telegraphs, the endless-stairs dream and the nightmare core. A Risset rhythm (a beat that seems to speed up forever) for Home 3. | At most 40 s at a time; listeners tire of it. |
| **Proximity** | Undertow whispers placed within 30 cm of the head on binaural, left or right ear only, very dry. The closest sound in the game should feel like a breath on your neck. | At most one per 2 minutes, or it loses its power. Subtitled as "[whisper, close, left]". |
| **Familiar made wrong** | Real-house sounds in the wrong place or at the wrong pitch: the fridge hum from the ceiling, a kettle that never boils, a doorbell a semitone flat. | Pure ambience; never the telegraph vocabulary. |
| **Gaze-reactive audio** | Some dream sounds stop the moment Theo looks at their source, and start again when he looks away. | Never on enemies that attack, so it stays fair. |
| **Dissonance** | Minor seconds, clusters and quarter-tone detune in L3 and L6. | They resolve when a dreamer rests; that's the emotional payoff. |
| **Jump scares** | At most one loud stinger per home, always earned (after a silence window). | "Reduce sudden loud sounds" option caps them at −12 dB. |

**Fairness rule (from Pillar 2):** a scare may *sound* like danger, but it may never *use the telegraph vocabulary* (inhale,
rising creak, glint, landing creak). Players must be able to trust the sounds that ask them to act.

---

## 6. One night's tension, planned by ear

![The planned tension curve for one 4-dream-hour night (~14 min), with chimes, sleeper danger and silence windows](img/08_tension_curve.jpg)
*A 4-hour night in a mid-campaign home (~14 minutes of dream): a chime after each dream hour, three peaks, three planned silences, and the pulse following the Sleeper's danger.*

Each night's audio plan starts from a curve like this, agreed with the level designer. Nights run 3–5 dream hours (chapter 04 sets
which), so the curve stretches or shrinks by whole hours; a chime always sits at an hour boundary and is always a rest. The pacing
rules on the right of the image are binding for audio. The red line (`sleeper_danger`) is a design forecast; in play it comes from
the rules engine.

---

## 7. Voice

### 7.1 What is spoken

The game is mostly wordless. Voice is **fragments**, not dialogue scenes:

| Speaker | Kind | Lines (estimate) | Delivery | Bus |
|---------|------|------------------|----------|-----|
| Theo (9 → 12) | Whispered reactions (ch01: at most three short lines per home), the Replays, the car, the ending | ~80 | 2D, close, intimate | Voice/Theo |
| Ruth Marsh | The lullaby (hummed and sung), Waking Hour lines, Ward 3 visits, Home 8 (she speaks to Theo once) | ~120 + song | 2D memories; 3D in her house and on Ward 3 | Voice/Dreamer |
| Dreamers (Wren, Mo, Edith, Gordon, Marta, Frank, Neville) | Sleep-talk, memory fragments, Waking Hour lines, the rest line at dawn | ~45 each, ~320 | 3D from the Sleeper | Voice/Dreamer |
| Precious Adeyemi | Night nurse: Ward 3 hub commentary, reading letters and the *Gazette* aloud, her humming | ~80 | 3D at the bedside | Voice/Dreamer |
| The Keeper | Dry asides, once per home, always near water | ~60 | 3D, a little too dry for the room | Voice/Dreamer |
| The Undertow | Whispers made from **the cast's own recorded lines**, processed (reversed, layered, granular), "go home" in Theo's nine-year-old voice | ~240 processed | 3D, very close | Voice/Whispers |
| Walla | Hospital, Lantern Night crowd, a radio | ~40 | 3D | Voice/Dreamer |
| **Total** | | **~940 lines**, about 2.4 h of finished audio | | |

The Undertow speaks in the voices of people who loved someone. Contracts must say clearly that lines will be processed into
whispers, and actors must agree to it.

### 7.2 Casting and recording plan

- **Theo:** ch01 wants him to sound nine in Act I and twelve by Act III, "a second actor, or a careful pitch blend". Options: one
  young-sounding adult or older teen recorded twice with direction for both ages (easiest), two actors, or a real child (more
  authentic; needs a child performance licence or work permit depending on country, a chaperone, short sessions, and all lines
  recorded in one tight window). **Default: one young-sounding adult or teen, two directed registers, a light pitch blend between
  them**, with the final choice in Open questions. The nine-year-old register also supplies the Undertow's "go home".
- **Ruth:** one actor who can sing unaccompanied, tired and close. Her single line to Theo in Home 8 is recorded last, after the
  rest of her part, so the actor knows the whole story.
- **Remote recording:** actors with treated home studios, directed live over a remote session tool. Delivery: 48 kHz / 24-bit
  mono WAV, dry, no processing, the same mic for each actor across all sessions. One "pickup" session per actor is budgeted for
  late changes.
- **Slate and naming:** `vo_<speaker>_<home>_<id>_t<take>.wav`. Lines tracked in a spreadsheet with the line text, context, intensity
  (whisper / speak / cry) and the caption text.
- **Whisper sessions:** record whispers separately at 5–10 cm from the mic with a pop filter. Proximity effect matters.
- **Sung lullaby:** Ruth's actor sings it unaccompanied, several takes, some deliberately tired or broken, and one hummed take that stops before the hope note (section 4.2).
- **No AI voice cloning or synthetic voices** for characters. Steam requires disclosure of AI-generated content, and it would
  undercut the emotional core. Procedural *processing* of real recordings is fine.

### 7.3 Voice budget (estimates; confirm with real quotes)

| Item | Non-union, remote | Union (SAG-AFTRA Interactive or Equity equivalent) |
|------|-------------------|----------------------------------------------------|
| Sessions | ~15 (Theo 2, Ruth 2, dreamers 7, Precious 1, Keeper 1, walla/pickups 2) | same |
| Actor fees | $300–$500 per 2 h session → **$4.5k–$7.5k** | roughly $1,100–$1,400 per 4 h session incl. fringe → **$16.5k–$21k** |
| Voice director | $1.5k–$3k | $3k–$5k |
| Editing, cleaning, naming (~940 lines) | $1.5k–$2.5k, or in-house | $2.5k–$4k |
| Contingency 15% | ~$1.5k | ~$4k |
| **Total** | **~$9k–$14.5k** | **~$26k–$34k** |

**Lean tier (recommended, §13):** ~300 key lines from ~12 roles, non-union, remote, about **$2k–6k**, which is chapter 10's voice line. The table above prices the Mid and Full tiers.

Captions and subtitles are localised; VO stays English only at launch.

---

## 8. Full sound event list

Priority: **P0** never culled or ducked (gameplay-critical) · **P1** high · **P2** normal · **P3** ambient, cullable first.
Voice limit: 64 real voices. Culling goes P3 first, then quietest P2. Event names map to FMOD event paths (`event:/sleeper/step_wood`); the wrapper takes the short name. Priorities map to FMOD event priority, P0 = highest with stealing off.

| Event | Trigger | Pri | Variations | 3D/2D | Bus |
|-------|---------|-----|------------|-------|-----|
| `sleeper/step_{wood,rug,tile,carpet,stair,ice,wet}` | Sleeper moves one cell (drift or push); `ice` from Home 4, `wet` from Home 5 | P0 | 8 per surface | 3D | SFX/Sleeper |
| `sleeper/slide_ice` | Push or drift continues across an ice cell (Home 4) | P0 | 4 | 3D | SFX/Sleeper |
| `stir/pip` | A Stir pip fills (clustered shoves on her, or household noise) | P0 | 3 per pip level | 3D | SFX/Sleeper |
| `stir/wake` | Third pip: the dreamer wakes | P0 | 1 per dreamer (their real voice) | 2D | SFX/Ghost house |
| `sleeper/breath_loop` | Always while asleep; rate from `sleeper_danger` | P0 | 3 intensity loops, crossfaded | 3D | SFX/Sleeper |
| `sleeper/cloth` | Turning, stumbling | P1 | 10 | 3D | SFX/Sleeper |
| `sleeper/bump_furniture` | Body touches furniture | P0 | 6 | 3D | SFX/Sleeper |
| `sleeper/thud_locked_door` | Push or drift stopped by a locked door | P0 | 4 | 3D | SFX/Sleeper |
| `sleeper/flump_pillow` | Push lands on a prepared pillow | P0 | 4 | 3D | SFX/Sleeper |
| `sleeper/shove` | A nightmare reaches her and shoves the body (v1.4) | P0 | 6 light, 6 heavy | 3D | SFX/Sleeper |
| `combat/intercept` | A shove meant for her lands on Theo (v1.4): a dull thud, her breath held steady | P0 | 6 | 2D | SFX/Combat |
| `enemy/<type>/hunt_loop` | An enemy holds a pursue token (v1.4): its identity sound with a breathy layer, placed at it | P1 | 1 per type | 3D | SFX/Combat |
| `enemy/aggro_turn` | A Seeker turns on Theo after his hit (v1.4) | P1 | 4 | 3D | SFX/Combat |
| `house/swallow` | An enemy knocked onto a hazard stain (v1.4): the hazard's own sound, a stair creak, a hearth roar, a window slam | P1 | 1 per hazard kind | 3D | SFX/Ghost house |
| `sleeper/sleeptalk` | Idle, no telegraph pending | P2 | VO pool per dreamer | 3D | Voice/Dreamer |
| `sleeper/relief_exhale` | Parry cancels a pending push | P1 | 5 | 3D | SFX/Sleeper |
| `push/landing_precreak` | Wind-up starts; plays at the predicted landing tile | P0 | 6 light, 6 heavy (dark) | 3D | SFX/Telegraphs |
| `push/landing_precreak_hazard` | Predicted tile is a hazard | P0 | 3 per hazard type | 3D | SFX/Telegraphs |
| `tether/hum_loop` | Tether visible; pitch from tension | P1 | 1 loop + pitch | 2D (hand) | SFX/Combat |
| `tether/twang` | Any push | P0 | 4 light, 4 heavy | 2D | SFX/Combat |
| `tether/steer` | Lucidity spent to steer | P1 | 4 | 2D | SFX/Combat |
| `enemy/<type>/telegraph_light` | Light wind-up starts | P0 | 4 | 3D | SFX/Telegraphs |
| `enemy/<type>/telegraph_heavy` | Heavy wind-up starts | P0 | 4 | 3D | SFX/Telegraphs |
| `enemy/<type>/telegraph_unblockable` | Grab or unblockable wind-up | P0 | 3 | 3D | SFX/Telegraphs |
| `enemy/<type>/telegraph_area` | Slam or area wind-up | P0 | 3 | 3D | SFX/Telegraphs |
| `combat/parry_glint` | Parry window opens | P0 | 3 | 3D (enemy) | SFX/Telegraphs |
| `enemy/<type>/idle_loop` | Enemy awake | P2 | 2 loops | 3D | SFX/Dream world |
| `enemy/<type>/move` | Enemy moves | P2 | 6 | 3D | SFX/Dream world |
| `enemy/<type>/spawn` | Enemy appears | P1 | 3 | 3D | SFX/Dream world |
| `enemy/<type>/hurt` | Theo hits the enemy | P1 | 6 | 3D | SFX/Combat |
| `enemy/<type>/death` | Enemy killed | P1 | 3 | 3D | SFX/Combat |
| `theo/swing` | Attack input | P1 | 8 | 2D | SFX/Combat |
| `theo/hit_confirm` | Theo's attack connects | P1 | 6 | 3D | SFX/Combat |
| `theo/block` | Block absorbs a hit | P1 | 6 | 2D | SFX/Combat |
| `theo/parry_perfect` | Perfect parry | P0 | 4 + rising pitch on chains | 2D | SFX/Combat |
| `theo/dash` | Dash | P2 | 4 | 2D | SFX/Theo foley |
| `theo/hurt` | Theo takes a hit | P1 | 6 | 2D | SFX/Theo foley |
| `theo/step_dream` | Theo walks in the dream | P3 | 10 per dream surface | 2D | SFX/Theo foley |
| `theo/breath` | Exertion, fear | P2 | 3 loops | 2D | SFX/Theo foley |
| `lucidity/gain` | Lucidity earned | P1 | 3 | 2D | UI/HUD cues |
| `lucidity/full` | Lucidity bar full | P1 | 1 | 2D | UI/HUD cues |
| `lucidity/spend_bend` | Dream bent | P1 | 4 | 3D | SFX/Dream world |
| `peek/close_eyes` / `peek/open_eyes` | Peek in and out | P1 | 2 each | 2D | UI/HUD cues + snapshot |
| `hazard/stairs_voice` | Sleeper within 3 tiles of stairs | P0 | loop | 3D | SFX/Ghost house |
| `hazard/stove_tick` | Within 3 tiles of the stove | P0 | loop | 3D | SFX/Ghost house |
| `hazard/hearth_crackle` | Within 3 tiles of the hearth | P0 | loop | 3D | SFX/Ghost house |
| `hazard/window_rattle` | Within 3 tiles of an open window | P0 | loop | 3D | SFX/Ghost house |
| `hazard/front_door_draught` | Within 3 tiles of the front door | P0 | loop | 3D | SFX/Ghost house |
| `hazard/bath_drip` | Within 3 tiles of the bath | P0 | loop | 3D | SFX/Ghost house |
| `hazard/<type>/injure` | Sleeper hurt by a hazard | P0 | 3 | 3D | SFX/Ghost house |
| `wake/fail_break` | Sleeper woken: hard cut | P0 | 1 per hazard | 2D | SFX/Ghost house |
| `drift/onset` | Body starts drifting unanchored | P0 | 3 | 3D | SFX/Sleeper |
| `ghost/object_loop` | Real objects near the body (clock, fridge) | P3 | per object | 3D | SFX/Ghost house |
| `amb/real/<home>` | Waking Hour and peek | P3 | 1 bed + 12 one-shots | 2D + 3D | Ambience/Real |
| `amb/dream/<home>` | In the dream | P3 | 1 bed + 16 one-shots | 2D + 3D | Ambience/Dream |
| `amb/dream/whisper_close` | Scripted, at most one per 2 min | P2 | 20 | 3D binaural | Voice/Whispers |
| `amb/dream/gaze_reactive` | Look-away sound loops | P3 | 6 | 3D | Ambience/Dream |
| `music/<home>/stems` | Always in the dream | — | 7 stems × 6 sections | 2D | Music/Score |
| `music/stinger/<kind>` | First sight, combat in, perfect parry, near hazard, rest | P1 | 3 each | 2D | Music/Stingers |
| `music/lullaby_corrupt` | Scripted moments | — | 3 versions | 2D | Music/Score |
| `music/leitmotif_rest/<home>` | Dreamer at rest | — | 1 | 2D | Music/Score |
| `transition/fall_asleep` | Night starts | P1 | 1 per home | 2D | Master snapshot |
| `night/chime` | End of each dream hour (checkpoint) | P1 | 1 per home, strokes = hours passed | 3D (the house clock) | SFX/Ghost house + Chime snapshot |
| `transition/dawn` | Night survived | P1 | 1 | 2D | Master snapshot |
| `prep/rug_place`, `prep/pillow_place`, `prep/lock_door` | Waking Hour prep actions | P2 | 4 each | 3D | SFX/Ghost house |
| `prep/clock_tick` | Waking Hour time passing | P3 | 1 loop | 2D | Ambience/Real |
| `ui/confirm`, `ui/back`, `ui/error` | Menus | P2 | 3 each | 2D | UI/Menus |
| `vo/<speaker>/<line>` | Scripted | P1 | — | 2D or 3D | Voice/* |

**From the greybox (`sfx.ts`) to final events.** Each greybox blip already marks the right moment; the final sound replaces it:

| Greybox `FxKind` | Final event(s) |
|------------------|----------------|
| `swing` | `theo/swing` |
| `hit` | `theo/hurt` (v1.4: a hit on Theo no longer moves her) |
| `shove` (v1.4) | `sleeper/shove` |
| `block` / `parry` | `theo/block` / `theo/parry_perfect` |
| `kill` | `enemy/<type>/death` |
| `dash` | `theo/dash` |
| `push` / `slam` | `sleeper/shove` + `tether/twang` (light / heavy) |
| `drift` | `drift/onset` + `sleeper/step_*` |
| `bump` | `sleeper/bump_furniture` or `sleeper/thud_locked_door` |
| `rug` | `sleeper/step_rug` (muffled push) |
| `lucid` | `lucidity/gain` |
| `tooth` | Home-specific dream one-shot (`amb/dream/<home>`) |
| `spawn` | `enemy/<type>/spawn` |
| `alarm` / `hazard` | `hazard/<type>/*` and `wake/fail_break` |
| `night()` drone | `transition/fall_asleep` + `music/<home>/stems` L1 |

The greybox has **no telegraph or landing sound**. That is the first thing to add when the push rule moves to first person.

---

## 9. Mixing

![Bus tree with protected Telegraph and Sleeper buses, ducking side-chains, reverb returns, loudness targets and snapshots](img/08_bus_tree.jpg)
*The mix. ★ buses carry gameplay information and are never ducked or culled.*

### 9.1 Rules

1. **Protected buses.** SFX/Telegraphs and SFX/Sleeper are never ducked, never culled, and never pass through a snapshot that
   lowers them by more than 3 dB.
2. **Side-chain ducking.** Telegraphs duck Music −6 dB (40 ms attack, 400 ms release) and Dream beds −4 dB. Voice ducks Music −4 dB.
   Hazard edge ducks Combat −3 dB and raises Sleeper +3 dB.
3. **Telegraph headroom.** At the listener, every telegraph must be at least **+6 LU** above the summed bed and music
   (short-term loudness). This is checked by an automated mix test that captures each telegraph in the noisiest combat room.
4. **Snapshots:** Waking Hour · Falling asleep · Dream · Peek · Hazard edge · Chime (new in v1.1, 2 s, section 3) · Paused (see image).
5. **Reverb sends**, not reverb inserts: Real-room (convolution), Dream (long, reverse pre-swell), Peek filter, Underwater (Undertow).

### 9.2 Loudness targets (PC)

| Measure | Target | Notes |
|---------|--------|-------|
| Integrated loudness | **−23 LUFS ±2**, measured over 30 min of typical play | Close to the Sony ASWG-R001 home-console guidance (−24 LUFS ±2). Horror needs room for quiet. |
| True peak | **≤ −1 dBTP** | Master limiter. |
| Dialogue | −23 LUFS ±2 (short-term, per line) | Whispers −30 to −27 by design; captions cover them. |
| "Small speakers / Night" mode | **−16 LUFS**, 3:1 bus compression, sub cut below 60 Hz | For laptops, Steam Deck speakers and late-night play. |
| Peak SPL safety | "Reduce sudden loud sounds" caps stingers and impacts at −12 dB relative | On by default on Steam Deck. |

**Measuring:** a debug overlay shows momentary, short-term and integrated LUFS (FMOD's loudness meter DSP on the master). Full measurement:
record 30 minutes of bot-driven nights in a development build (the bots drive the rules; FMOD's WAV-writer output mode captures the mix) and run `ffmpeg -af ebur128` on the capture.

**Player options:** Master, Music, SFX, Voice, Ambience sliders · Dynamic range: Full / Night · Output: Headphones (HRTF) /
Speakers / Mono · HRTF profile 1–3 · Reduce low rumble · Reduce sudden loud sounds.

---

## 10. Middleware choice

| | **Unity built-in audio** | **FMOD for Unity** | **Wwise** |
|---|---|---|---|
| Licence cost | Included with Unity | **Free Indie licence** for developers under $200k annual revenue and under a development-budget cap (it was $500k when the free tier launched in Dec 2020; v1.0 quoted $600k, so re-check on fmod.com before signing). Paid Basic and Premium tiers above that, per title. Registration and a credit line required | **Indie: free** up to a $250k production budget (Audiokinetic premium plug-ins $500 extra). Pro $8,000 (budget ≤ $2M), Premium $25,000 for the first platform |
| Unity integration | Native: AudioSource, AudioMixer, snapshots | **Official** (FMOD for Unity package from Firelight; supports Unity 6), event emitters, banks, live update | Official Unity integration |
| Adaptive music | Possible with `PlayScheduled` and mixer snapshots, but no authoring tool for transitions | Excellent: timelines, parameters, quantised transitions, snapshots | Excellent (the industry standard for big teams) |
| HRTF / spatial | Steam Audio as a Unity **spatializer** plugin (works, but no FMOD tools) | **Steam Audio Unity plugin with FMOD Studio as its audio engine** + the Steam Audio FMOD plugin (Apache 2.0): HRTF, occlusion, baked reflections | Steam Audio or Wwise Spatial Audio |
| Profiling, live mixing | Unity Audio Profiler, basic | Live update from FMOD Studio into the running game; FMOD profiler | Best in class |
| Text-based / Claude-friendly | Mixer is a YAML asset | Studio project is XML (diffable, but GUI-first); banks are binary build products | GUI-first |
| Risk | Gaps in music tools; we would build them | One more SDK to upgrade with Unity; banks must be built in CI | Heaviest for one person |

**Decision: FMOD Studio + FMOD for Unity + Steam Audio (Unity plugin, FMOD Studio audio engine)**, under the free Indie licence
(canon ruling 7). Reasons: the push rule depends on precise 3D and HRTF; FMOD's parameter, snapshot and quantised-transition tools
match §4 and §9 exactly; the Unity integration is first-party, not community-maintained as it was in the v1.0 plan; it's free at our size.

**How it sits in the Unity project**

| Piece | Choice |
|---|---|
| Wrapper | `Sleepwalker.Audio` assembly with a static `Audio` facade over an `IAudioBackend`: `Audio.Post("push/landing_precreak", pos)`, `Audio.SetParam("sleeper_danger", v)`, `Audio.Snapshot("Peek", on)`. Game code never references `FMODUnity` |
| Backends | `FmodBackend` (ship), `UnityAudioBackend` (fallback), `NullBackend` (batch-mode tests, bots, replays, the engine-free rules assembly) |
| Banks | One bank per home + `Master` + `Shared` + `Music_<home>`; loaded with the home's Addressables group and unloaded after (FMOD for Unity's asset-bundle import mode), so per-home memory stays bounded |
| Steam Audio | `SteamAudioManager` set to FMOD Studio; Sleeper and telegraph emitters get `SteamAudioSource` with HRTF on; real-house occlusion geometry baked per home from the same 0.8 m grid the rules use; dream walls don't occlude (§2.5) |
| CI | FMOD Studio command line builds banks before the Unity build; a lint (from Pillar 2) fails CI if any attack in the combat data has no telegraph event or caption |
| Versions | Pin Unity **6000.6.12f1** (canon ruling 10; 6.3 LTS is the fallback), FMOD 2.03.x and the Steam Audio release for the whole project; upgrade only at a gate |

**Guard rails:**
- If FMOD ever blocks a build, swap the backend to `UnityAudioBackend` (built-in audio + Steam Audio spatializer + mixer snapshots)
  without touching gameplay code. Adaptive music then drops to bar-synced stem crossfades.
- **Spike (2 weeks, inside ch10's P025):** Unity 6 + FMOD for Unity + Steam Audio HRTF on a Windows IL2CPP build with Steamworks.NET;
  measure CPU (< 1.5 ms/frame audio on min spec, < 2 ms on Steam Deck), confirm banks load per home, and confirm the Steam build ships
  cleanly. If it fails, fall back as above.
- Re-check the FMOD and Steam Audio licence pages at G2 and before launch. Thresholds change.

---

## 11. Asset sources and licence hygiene

| Source | Licence | Use for | Watch out |
|--------|---------|---------|-----------|
| **Freesound**, filtered to **CC0** | Public domain | Raw creaks, breaths, rain, fridges, doors | Licences are per file. Only use CC0 (or CC-BY with credits logged). Never CC-BY-NC. |
| **Sonniss "GDC Game Audio Bundle"** (yearly, free) | Royalty-free, commercial use, no attribution | Big professional libraries: foley, ambiences, impacts | Don't redistribute the raw files (e.g. in a mod kit). |
| Kenney audio packs, OpenGameArt CC0 | CC0 | UI, placeholder | Check each pack's licence file. |
| **Our own field recordings** | Ours | Real-house beds: we record real fridges, boilers, stairs, rain on a lake town's windows | A ~$200–$300 handheld recorder; record impulse responses in real small rooms (a balloon pop or sine sweep). |
| **Procedural / synthesised** | Ours | Drones, the pulse, the Tether hum (generated live in engine), Shepard tones, glass harmonica, the music box | Offline in Python/numpy (like `audio/08_synth.py`) or SuperCollider / Pure Data; live in FMOD (oscillator DSP, programmer sounds). |
| Composer and live instruments | Contract (buy-out or licence) | Leitmotifs, lullaby, stems | Contract must cover the soundtrack release on Steam. |
| *Avoid* | — | BBC Sound Effects (RemArc licence is non-commercial), "free" YouTube libraries with unclear terms, any AI generator whose training data and licence aren't clear. (no AI audio or voices; characters are code-built, chapter 06 §13.3) | — |

**Every audio file gets a row** in `audio_sources.csv`: file, source URL, author, licence, date, edits made. CI fails if a file in
`assets/audio/` has no row. Credits are generated from this sheet.

---

## 12. Accessibility

![Mockup: subtitles, directional captions, a telegraph caption on its source and a sound radar over a dream corridor](img/08_caption_mockup.jpg)
*Caption and sound-visualisation mockup in a dream corridor; the ghost house (amber) and Tether are visible. Ruth's whisper is subtitled by name (re-rendered in v1.1).*

| Feature | Detail | Default |
|---------|--------|---------|
| **Subtitles** | Speaker name, manner in brackets ("whispering, far off"), max 2 lines, 38 characters a line, background box at 70%, 4 sizes. Speaker colours always paired with the name, never colour alone. | On |
| **Directional captions** | Every P0 and P1 sound gets a caption with an arrow and a distance word: "◀ Sleeper breathing fast · behind left · 3 m". Captions stack on the screen edge nearest the source. | On (Full) |
| **Telegraph captions** | Placed **on the enemy**, in the moment: "[deep inhale — heavy blow coming]". Lead time is the same as the sound's. | On |
| **Sound radar** | A ring around a player arrow. Arcs show direction and loudness. Colours: violet enemy, amber Sleeper, red landing tile or hazard, teal real-house sounds. | Off (suggested at first launch) |
| **Captions-only play** | With sound off, captions plus radar plus the visual Tether and ghost house must be enough to finish the game. This is tested. | — |
| **Mono audio** | Also turns on direction words in captions. | Off |
| **Haptics** | Controller rumble on telegraphs (light / heavy patterns) and on pushes; Steam Deck supported. | On |
| **Reduce sudden loud sounds**, **Reduce low rumble**, **Night mode** | See §9. | Off (on for Steam Deck) |
| **Volume per bus** | Master, Music, SFX, Voice, Ambience. | — |

Guidance followed: Game Accessibility Guidelines (basic and intermediate audio and hearing items) and the Xbox Accessibility
Guidelines' audio and caption sections, as a checklist. Neither is required on Steam, but both are good practice.

---

## 13. Audio production schedule

Chapter 10 (v1.1) owns the calendar: start 14 Dec 2026, launch Tue 13 Nov 2029. This is the audio track inside it.

| Window (ch10 v1.1) | Phases | Audio deliverables | Who |
|--------|-------|--------------------|-----|
| Dec 2026 – Apr 2027 (FND, PSH) | P010, P025 | Pillars signed off. **Middleware spike** (§10) inside P025. `Audio` wrapper with the null backend for tests. Greybox blips ported to named events. Telegraph grammar and landing pre-creak prototype, tested blind at G1 (RT-7: push class by sound ≥ 90 %). Lullaby demo. Licence sheet started | Developer, Claude for procedural placeholders and tooling; sound designer (0.5) from here |
| May – Nov 2027 (CMB, DAY, VS1) | P057, P062 | Full audio for Home 1 *The Unsent*: Sleeper bus, Stir sounds, chimes, telegraphs, both soundscapes, 7 stems and Wren's leitmotif, captions, radar. **Eyes-closed test and captions-only test** in the vertical-slice playtest | Sound designer, composer |
| Feb – Nov 2028 (HMB) | P083 … P101 | Placeholder audio and temp VO for Homes 2–8 so alpha can judge story beats; tension-curve plan per home | Sound designer |
| Jan – Aug 2029 (ART) | P114, P116 … P126, P127 | Final ambience recordings, enemy sets, stems and leitmotif per home (one about every 4–5 weeks). VO sessions batched (Theo and Ruth first, dreamers per home, Precious and the Keeper together). Live instruments (felt piano, accordion, harmonium, cello, music box, Ruth's song). Final score in P127 | Sound designer, composer, VO director |
| Aug – Sep 2029 (ART end) | P129–P132 | Loudness pass to targets; Night mode; HRTF profile tests; caption review with deaf and hard-of-hearing testers; subtitle localisation hand-off at string freeze (P133) | Sound designer, QA |
| Sep – Nov 2029 (REL) | P135–P147 | Next Fest demo mix; Steam Deck pass (< 2 ms audio); soundtrack album master (−14 LUFS streaming version); day-7 patch fixes | Sound designer |

**Audio budget tiers.** Canon ruling 12 makes chapter 10's budget binding, so this chapter offers three tiers. **Lean is recommended** and is
the one the schedule above assumes; Mid and Full are upgrades to decide at G2 (vertical slice) or from wishlists at G4 (ch10 open question 6).

| Tier | Voice | Music | Sound design | Gear and libraries | Cash | Fits ch10? |
|---|---|---|---|---|---|---|
| **Lean (recommended)** | ~12 roles, non-union, remote from the actors' own treated home studios. **Key lines only (~300):** Rest Beats, Replays, Ruth, Precious, the Keeper, Theo's whispers. Everything else is captioned text with recorded vocal efforts (breaths, murmurs, the dreamer's name) from the same sessions. The developer directs and edits | **Developer-made:** the lullaby and the 8 leitmotifs from procedural and sampled instruments (the `08_synth.py` approach plus free, licence-checked libraries). 7 stems per home are kept; layers are re-used across nights, about 45 min of unique stems | Developer: CC0 and Sonniss libraries, procedural ambience, field recordings on a phone or a borrowed recorder | $0 | **$2k–6k** (voice only) | **Yes.** Equals ch10's voice line; developer time fits ch10's 15 art and audio days per home and the AUD work type |
| Mid | The full ~940-line cast, non-union (§7.3) | One composer-sound designer for the score (~$5k–15k) | Developer | $1k–3k | ~$15k–33k | No: needs a ch10 budget change |
| Full (the v1.1 plan) | Full cast, union or non-union (§7.3) | Composer for ~90 min of adaptive music, $15k–45k | Sound designer, ~0.5 FTE for ~24 months, $45k–90k | $1k–3k | ~$70k–170k | No |

In the Lean tier every "sound designer", "composer" and "VO director" cell in the schedule above is the developer. Middleware stays $0 in every
tier (FMOD Indie; Steam Audio is Apache 2.0).

---

## 14. Example sounds in this pack

| File | What it is | Length |
|------|------------|--------|
| `audio/08_lullaby_clean.wav` | The lullaby on a synthesised music box with a soft bass, light room reverb | 24 s |
| `audio/08_lullaby_corrupted.wav` | The Undertow's version: slower, the hope note a tritone down, reversed notes, a flat second music box, growing tape wow, a sub swell, reverse-swell reverb, never resolves, hard stop | 32 s |
| `audio/08_telegraph_heavy.wav` | A heavy-blow telegraph: inhale and rising creak in front, landing pre-creak hard left (as if behind-left), impact at 0.62 s | 1.9 s |
| `audio/08_synth.py` | The seeded Python + numpy script that makes all three (`python3 08_synth.py <outdir>`) | — |

They are 48 kHz / 16-bit stereo, peak −1 dBFS. They're mood references and placeholders, not final assets.

---

## Decisions made

1. The Sleeper is always audible on a protected **P0 bus**, placed in 3D at its ghost-house position, with at least one Sleeper
   sound every 4 s.
2. Every wind-up plays a **landing pre-creak** at the predicted landing tile, so the push rule reads by ear. Audio reads the
   prediction from the rules engine and never computes its own.
3. Telegraph sounds have their own **vocabulary** that scares and ambience may never borrow. Telegraphs are never ducked.
4. `sleeper_danger` drives the Sleeper's breathing, the hazard voices and the music's **Pulse** tempo.
5. Two acoustics: a dry real house and a wet, reversed-reverb dream, joined by a 4 s falling-asleep crossfade on a shared note.
6. Music: **7 adaptive stems** per home, bar-quantised sections, beat-quantised stingers, and four parameters
   (`threat`, `sleeper_danger`, `lucidity`, `space`).
7. The **lullaby** (melody in §4.2) is the musical spine. It is corrupted in dreams and heard clean in full only in the ending.
   Every leitmotif contains its 3-note cell.
8. Middleware: **FMOD Studio (Indie, free) + FMOD for Unity + Steam Audio (Unity plugin on the FMOD Studio engine)**, behind an
   `Audio` wrapper with FMOD, Unity-audio and null backends, so the built-in audio can replace FMOD and tests run silent. Banks load
   per home with Addressables. Confirmed by a 2-week spike inside P025.
9. Loudness: **−23 LUFS ±2 integrated, ≤ −1 dBTP**, Night mode at −16 LUFS.
10. Voice is fragments from ch01's cast (Lean tier: ~300 voiced key lines, the rest captioned with vocal efforts; ~940 lines in the Mid and Full tiers), including Ruth, Precious and the Keeper. Undertow whispers are made from the
    cast's processed recordings, with consent written into contracts. **No AI voice cloning.**
11. Captions, directional captions, telegraph captions and a sound radar make the game **finishable with sound off**.
12. Every audio file is logged with its licence; CI enforces it.
13. **Leitmotifs follow ch01's cast and order**: felt piano (Wren), accordion (Mo), harmonium (Edith), radio electric piano (Gordon),
    glass harmonica (Marta), cello (Frank), hummed voice (Neville), music box and piano (Ruth and Theo).
14. **Ruth hums the lullaby once to Theo** in Home 8 and stops before the hope note; it resolves only in the ending. Precious hums a
    different tune.
15. Each dream hour ends on a **chime** (a real clock in the house) with a 2 s Chime snapshot; no telegraph starts inside it.
16. The **Stir** meter has its own P0 sounds (`stir/pip`, `stir/wake`); the third pip is the dreamer's real voice waking.
17. **Budget: the Lean tier** (§13) is the plan: ~$2k–6k for voice, music and sound design by the developer, so audio fits chapter 10's budget (canon ruling 12). Mid and Full are upgrades.

## Open questions

1. **Theo's voice:** one young-sounding adult or teen in two registers (default), two actors, or a real child? This affects budget,
   schedule and authenticity.
2. **Union or non-union VO?** A difference of roughly $15k–$20k (§7.3).
3. ~~**Telegraph lead times**~~ **Resolved:** chapter 05's attack data fixes them (wind-ups, with ch02's 0.20 s parry window and 0.15 s push lock). Audio reads them from data either way.
4. **Does the landing pre-creak make the game too easy** once players learn it? Option: it fades as difficulty rises, or as the
   Undertow grows in later homes (the house "stops warning you"). Needs playtests.
5. **Who composes?** One composer-sound designer (cheaper, more unified) or a composer plus a separate sound designer?
6. **HRTF fit:** are three HRTF profiles enough, or should we offer a quick "which sounds behind you?" calibration at first launch?
7. ~~**Version pinning.**~~ **Resolved:** pin Unity 6000.6.12f1 (canon ruling 10; 6.3 LTS fallback), FMOD 2.03.x and Steam Audio; upgrade only at gates.
8. **Soundtrack release** on Steam as paid DLC? This affects the composer's contract terms.
9. The three-ending mapping in §4.3 (Morning = lullaby, Keeper = silence and whistle, Lantern Night = all themes) is a proposal.
   (Story chapter confirms.)
10. ~~**Budget reconciliation.**~~ **Resolved (canon ruling 12):** the Lean tier (§13) fits chapter 10's $2k–6k voice line, with the developer making music and
    sound. Whether to upgrade to Mid or Full is the user's call at G2 or G4 (chapter 13's open decisions).
11. **FMOD's budget cap:** confirm the current development-budget limit on the Indie licence (sources disagree: $500k in 2020
    coverage, $600k in v1.0) before registering the project.
