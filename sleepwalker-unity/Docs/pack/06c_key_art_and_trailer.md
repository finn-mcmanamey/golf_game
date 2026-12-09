# 06c · Key Art, Steam Capsules and Trailer Storyboard

*SLEEPWALKER master development pack, chapter 06c. Agrees with `00_CANON.md` v1.2. Story, cast and lines follow chapter 01. Palette, type and signal colours follow chapter 06.
Capsule rules and trailer beats follow chapter 10 §10.2–10.3. The renders use the shared three.js harness and the 06b/07 helpers.*

> **Changes in v1.4: bodyguard rule (2026-12-10).** Canon ruling 18: nightmares go for the Sleeper; one that reaches her shoves her; hits on Theo only hurt Theo.
> Trailer shot 1 now shows the Wardrobe's slam landing on **her** while Theo lunges a step too late (it used to land on Theo), the edit note names the hook as "it reached her",
> and the push screenshot's "Sells" line reads "they come for her; you stand in the way". The images need no re-render: `06c_screen_push` shows a wind-up beside her and a forecast, which is true under both rules.

![Steam header capsule, 920×430. A child's hand holds the Tether; it runs to a sleepwalker on a staircase that rises out of black water and curls over the moon.](img/06c_capsule_header.jpg)

## Decisions first

| Question | Decision |
|---|---|
| The one idea | **A child's hand holds a glowing thread to a sleepwalker on a stair over black water.** Every capsule shows this one picture, framed for its own size. |
| The image that makes it surreal | The stair climbs out of the Mere and **curls over the moon** like a strip of wet paper. Its last steps come loose and drift. At thumbnail size, the curl round the moon is the shape people will remember. |
| Light | One cold moon, one warm figure (Sleeper candle `#FFE9C4` / glow `#FFD9A0`), one teal thread (`#5FD3D0`). Nothing else is bright. This is ch10's "one warm light against cold blue". |
| Logotype | **Gloock capitals** (SIL OFL), set as outlines and kerned by hand. The A's crossbar is removed, and **the Tether is the crossbar**: taut inside the letter, slack outside it. Ink `#E8E2D4` on dark; ink `#1E2433` with thread `#2C8C89` on light. |
| Logo placement | Landscape capsules: logo top left, or standing on the waterline with its reflection (main). Portrait capsules: logo across the top, over the empty sky. Library hero: **no logo**, because Steam lays the library logo over it. |
| A/B candidate | **B, "the haloed sleeper"**: closer, with the moon behind her head and a bigger hand. It tests "a person to protect" against A's "a place that is wrong". |
| Status of these images | **Art-direction comps and test material, not the final capsule.** Ch10 says the shipped capsule is drawn by a human artist with no AI tools. These comps are code-built stand-ins made by an AI agent. They are the brief for that artist and the material for the thumbnail test. See "Rules" below. |
| Trailer | 70 s, 12 shots, all first person, no cutscene camera. Text cards appear in only three places. The script with timings is below. |
| Screenshots | Three "screenshot-style" frames that sell the hook in one glance: **the push**, **the peek** and **the rest**. They are targets for real Unity captures. Steam screenshots must be in-game footage. |

## Contents
1. The look of the marketing art (a short design philosophy)
2. The logotype
3. Steam capsules at real sizes
4. Thumbnail judgement and the capsule A/B test plan
5. Trailer storyboard and script with timings
6. Screenshot-style marketing frames
7. Rules: Steam, ch10 and AI disclosure
8. How the images were made and how to re-render them
Decisions made · Open questions

---

## 1. The look of the marketing art: *Held Light*

Every marketing image is built on one gesture: a small hand holding a line of light across a dark space to someone who doesn't know you are there. The whole palette follows from that. The dark is large, cold and patient. The water is so still it acts as a mirror. The cold ground lets three lights carry the image: a moon, a person and a thread. Everything else is kept as silhouette and fog, so the eye goes hand → thread → sleeper → moon every time.

Form is domestic first, then impossible. The stair is an ordinary house stair, with a carpet runner, painted risers and banister spindles. Only its path is wrong: it climbs, curls over and comes apart. As in ch06's Soft Ruin, the strangeness comes from bending something real. Nothing is invented from nothing.

Type is part of the image, not a label on it. The wordmark carries the same thread as the picture, and the light in the letter A matches the light in the hand. On the capsules, the logo is the only text (ch10 §10.2).

Every frame was rendered, looked at full size and at thumbnail size, and re-framed until it held at a glance (section 4). The bar is the one ch06 sets: the deformation must look as if a hand pulled it on purpose, never as if a mesh broke.

---

## 2. The logotype

![SLEEPWALKER logotype on Mere black and on letter paper, its construction, the one-colour version and real-pixel tests at 184×69, 120 and 80 px.](img/06c_logo.jpg)

| Item | Spec |
|---|---|
| Letters | Gloock Regular capitals, converted to outlines (`src/06c/06c_glyphs.js`, made by `mkglyphs.py` with fontTools). Tracking +36 units; pairs kerned by hand: LE −46, PW −30, WA −78, AL −38, LK −34, KE −18 |
| The mark | The A's hairline crossbar (y 263–276) is removed from the outline. The **thread** runs at y 268: it is taut and full strength between the legs and fades out slack over the W and the L. It has a white core and a soft teal halo |
| Small-size cut | Below about 300 px wide, use `sleepwalker_logo_small.svg`: the thread is 46 units (not 30) and has no slack tails, so the A still reads as an A at 184 px |
| Colours | Dark: ink `#E8E2D4`, thread `#5FD3D0`, on Mere black `#0A1414`. Light: ink `#1E2433`, thread `#2C8C89` with no glow. One colour: ink-coloured thread, for embossing, print and watermarks |
| Over art | A soft dark halo (the `shadow` option) behind the letters, never an outline or a box. Clear space of at least ½ cap height on every side |
| Never | Outline, bevel, warp, add a drop shadow with an offset, recolour the thread to anything other than a Tether state, or set the word in a different font |
| Files | `src/06c/sleepwalker_logo_dark.svg`, `…_light.svg`, `…_small.svg` (vector, transparent). The Steam **library logo** (1280×720 transparent PNG) should be exported from the dark SVG |

At 184×69, both the dark and the light versions read on the first glance, and the teal bar inside the A still shows as one bright stroke. At 80 px the word still reads, and the thread becomes a single teal dot in the A. That is fine.

---

## 3. Steam capsules at real sizes

All capsules are rendered at their **real pixel size** in the shared pipeline: HDR, volumetric fog with key shadows, mip bloom and the AgX grade. The logo is SVG composited in the same page. Framings are in `src/06c/06c_capsules_cfg.js`.

| Capsule | Real size | File | Framing | Logo |
|---|---|---|---|---|
| Header | 920×430 | `06c_capsule_header.png` | Hand bottom left, the thread rising to the sleeper, the curl and moon on the right | Top left, 400 px |
| Small | 462×174 | `06c_capsule_small.png` | Tight on the sleeper and the moon; the thread enters from the bottom edge (a hand would be a blob at this size) | Left, 262 px, small cut |
| Main | 1232×706 | `06c_capsule_main.png` | The full read, from hand to sleeper to moon; the far shore and moon path on the water | On the waterline, with reflection |
| Vertical | 748×896 | `06c_capsule_vertical.png` | The curl round the moon at the centre, the sleeper below it, the hand in the bottom corner | Across the top |
| Library capsule | 600×900 | `06c_capsule_library.png` | The same as vertical, a little taller | Across the top |
| Library hero | 3840×1240 (**rendered at 1920×620**) | `06c_library_hero.png` | Wide establishing shot: the whole curl, moon, far shore and moon path; the thread enters from the bottom | **None** (Steam overlays the library logo). The left third is kept quiet for it |
| Header, variant B | 920×430 | `06c_capsule_header_b.png` | "The haloed sleeper": closer, with the moon behind her head | Top left |
| Small, variant B | 462×174 | `06c_capsule_small_b.png` | The same, cropped tight | Left |

![Small capsule, 462×174 (A). The logo carries it; the sleeper glows under the moon, and the thread rises from the bottom edge.](img/06c_capsule_small.jpg)

![Main capsule, 1232×706. The logo stands on the waterline with its reflection; the hand holds the thread to the sleeper on the curling stair.](img/06c_capsule_main.jpg)

![Vertical capsule, 748×896. The logo runs across the top; the stair curls round the moon; the hand and thread rise from the bottom corner.](img/06c_capsule_vertical.jpg)

![Library capsule, 600×900. Same idea, taller; the curl and moon sit in the middle third so the grid crop keeps them.](img/06c_capsule_library.jpg)

![Library hero, rendered at 1920×620 for a 3840×1240 slot. No text; the left third stays quiet for Steam's logo overlay.](img/06c_library_hero.jpg)

![Variant B header: the haloed sleeper. The moon sits behind her head; the hand and thread are bigger.](img/06c_capsule_header_b.jpg)

![Variant B small capsule.](img/06c_capsule_small_b.jpg)

**Library hero note.** Steam asks for 3840×1240. The software renderer made it at 1920×620, exactly half. Don't ship it by upscaling. The commissioned artist (or a High-tier Unity capture) must deliver it at full size. Keep anything important inside the central 60% of the height, because Steam crops the hero on narrow windows.

---

## 4. Thumbnail judgement and the capsule A/B test plan

![Every capsule at the sizes Steam shows it: small at 462, 231 and 184 px wide, greyscale versions, headers at 43% and 25%, the library grid at 100×150, A beside B.](img/06c_thumbnail_test.jpg)

### What was looked at, and what was redone

| Image | Full size | Thumbnail | Changed after looking |
|---|---|---|---|
| Header A | Reads hand → thread → sleeper → moon | At 230×107, the moon-in-curl and the warm figure hold; the hand turns into a dark shape, but the thread still leads the eye | Fog was too bright at first (a white wash): the key's fog colour was cut by 60% and the fog given a falloff with height. A floating "ceiling" slab with a hanging door was **removed**, because it read as random boxes at small sizes; the stair's last steps now come apart instead. Distant town lights were removed because they read as sparks |
| Small A | Logo legible; sleeper small (about 25 px tall) | At 184×69 the logo passes; the figure is a warm dot under the moon | Tightened from 34° to 30° FOV and re-aimed so the whole moon is in frame; fewer stars, because they turned to noise |
| Small B | Figure twice as tall, haloed | The strongest "a person" read of all the small sizes | Moon enlarged from 1.5 to 2.0 so it reads as a moon, not as a halo graphic |
| Main | The best full-size piece | Holds at 16% | Logo moved from top left to stand on the waterline with its reflection; hand moved right so it no longer touches the R |
| Vertical, library | Strong vertical stack | At 100×150, the logo is still legible and the moon-in-curl reads | First pass put the logo low, over the water, where it fought the hand. It moved to the top, into the empty sky. The hand was made smaller, which makes the thread a long diagonal |
| Library hero | Calm, wide, with the far shore visible | Holds at 16% | Thread moved off the centre line to come from bottom left |

**Weakest point, said plainly:** at the smallest sizes, A sells **"surreal, night, dream"** better than **"you protect her"**. The hand is too small to read below about 300 px. B sells the person better but loses some of the wrongness. That is exactly the question the A/B test should answer.

### Test plan

Ch10 sets the bar: **10 strangers see the small capsule for 2 s and say the genre and "what you do". Pass at 6/10 at G3, 7/10 before Next Fest.**

| Step | How | Pass rule |
|---|---|---|
| 1. Offline 2-second test (per variant) | 20 people who haven't seen the game, split 10 A / 10 B. Show the **small capsule at 231×87 inside a mock Steam search list** (8 other horror capsules around it) for 2 s. Ask: "What kind of game?" and "What do you do in it?" Record words, not scores | Genre: any of horror / dream / nightmare / surreal. Job: any of protect / guard / keep safe / sleepwalker / thread / save her. **≥ 6/10 on both** |
| 2. Recall | After 10 more capsules, ask "Which one do you remember?" | Named or described by ≥ 4/10 |
| 3. Greyscale and colour-blind check | Run the same 2-s test on the greyscale and deuteranopia versions with 5 people each | The figure and the moon must still be found first |
| 4. Logo floor | Logo at 184×69 on a phone at arm's length | Read correctly by 9/10 |
| 5. Live test on Steam (after G3) | Don't count on a built-in Steam A/B tool for capsules; check Steamworks at the time. Otherwise run **A for 14 days, then B for 14 days, then A again for 7**, outside sales and festivals. Compare **impressions → visits click-through** in Steamworks traffic stats, per surface (search, discovery queue, More Like This) | Keep B only if its CTR beats **both** A periods by at least 10% (relative). Otherwise keep A, the stronger brand image, and test the trailer thumbnail next |
| 6. Hand-off | The winning framing becomes the brief for the commissioned human artist (ch10 B+ budget). Re-run steps 1–4 on the artist's final before it ships | Same rules |

**Decision rule for the art brief, before any test data:** use **A** for header, main, vertical, library and hero, because the curl round the moon is the brand image. Treat the **small capsule** as the open slot, where B may win.

---

## 5. Trailer storyboard and script (announce trailer, 70 s)

![Announce trailer storyboard: 12 panels with timecode, beat, shot and audio note, following ch10 §10.3. (old push rule in panel 1; image predates v1.4)](img/06c_storyboard.jpg)

**Rules for the cut:** first person for every shot (no camera taken away; ch01). Real gameplay capture from the Unity build. These panels are the target framing. The hook lands in the first 5 s (ch10). There is no voice-over narrator. Only three text cards appear (shots 9, 10 and 12). There is one line of dialogue, and it is canon (ch01 §11). Music and SFX follow ch08: FMOD stems, with the Tether hum as the motif.

| # | Time | Beat (ch10) | Shot | On screen | Audio |
|---|---|---|---|---|---|
| 1 | 0:00–0:02 | Cold open | Theo on the water beside the stair. The Bottomless Wardrobe's doors slam down over the sleeping girl with amber teeth; Theo lunges a step too late; the slam lands on her and the water heaves; a short smear | Nothing | 1 s of room tone, then a wet wooden slam and a sub hit. No music |
| 2 | 0:02–0:05 | Cold open | **Cut to the real house:** low on the floorboards, her body skids across her own bedroom toward the door | Nothing | Floorboard scrape; her breath catches; the slam's tail decays here |
| 3 | 0:05–0:09 | The rule in one shot | Close on a child's fingers on the Tether as it snaps **brink orange** and taut; she is on the stair beyond | Nothing | The Tether hum rises a semitone; a slow heartbeat enters |
| 4 | 0:09–0:15 | The rule in one shot | The Wardrobe winds up again. The Lull ring shows the forecast: one step, into the water. **Parry**: a white ring, the amber goes out, and she stops one step from the drop | Lull ring and outcome tag (real HUD) | Glass parry chime, then 0.5 s of held silence |
| 5 | 0:15–0:20 | The two layers | **Eyes shut (peek).** The dream drains of colour; her real landing appears in chalk, and her real stairs drop away exactly where the dream shows open water | Eyelid vignette (real effect) | Everything goes underwater; a real clock ticks; her real breathing, close |
| 6 | 0:20–0:25 | The two layers | The real bedroom at 3 a.m. with the Mere on the floorboards; her body stands ankle deep in it | Nothing | A drip, radio hiss; the first chord of the score |
| 7 | 0:25–0:32 | The dread | Wide: the stair rises out of the Mere and curls round the moon; she is a warm speck on it | Nothing | Near silence. Far off, a child whispers "go home" (the Undertow in Theo's voice; ch01) |
| 8 | 0:32–0:40 | The dread | Low on the water: the Wardrobe stands up out of the Mere, taller than the stair, its teeth lit amber | Nothing | **2 s of dead air**, then the sting: bowed metal and a slammed door |
| 9 | 0:40–0:46 | The day | Waking Hour: Theo's frosted, see-through hands drag her rug into her path in daylight | Card: **Prepare by day** (Gloock) | Daylight: kettle, radio murmur; the piano motif starts |
| 10 | 0:46–0:52 | The day | A see-through hand turns a key in her bedroom door at dusk | Card: **Keep them asleep till morning** | The key click lands on the beat; the motif builds |
| 11 | 0:52–1:02 | The heart | Dawn: the water has drained to its tide lines; she sleeps on the rug, which holds; the thread turns gold and goes slack | Subtitle: YOUNG WREN: *You're the lantern.* | The music drops to one piano line; a gull far off; her line dry and close |
| 12 | 1:02–1:10 | Title | The stair over the Mere, darker. The logo fades up; the thread in the A lights last | **SLEEPWALKER** · Wishlist on Steam · Windows · Coming 2029 | A low piano note; the Tether hum resolves; 1 s of silence at the end |

**Edit notes**
- Cuts: 12 shots in 70 s. The fast cuts are in 0–15 s (an average of 3.7 s a shot), and the slow ones are in 25–62 s. Shot 11 holds for 10 s.
- Shot 2 must be a **real-house** capture, not a dream one. The cut from the dream slam reaching her (1) to her real body skidding (2) **is** the hook (v1.4: the slam lands on her, not on Theo).
- Shots 4 and 5 should use the same moment and camera, so the peek reads as "the same place, eyes shut". The screenshots `06c_screen_push` and `06c_screen_peek` are that pair.
- Deliver a **30 s cut-down** (shots 1, 2, 3, 4, 5, 8, 11, 12), a **15 s bumper** (1, 2, 4, 12) for devlog posts, and a **6 s loop** of shots 1 and 2 for social. That loop is ch10's "hook in under 5 s".
- Photosensitivity: the parry ring is one flash, and there are no full-screen flashes (ch06 §12).
- The first frame and the thumbnail must not be black. Use a frame from shot 4 (sleeper, thread, ring) as the trailer thumbnail.

---

## 6. Screenshot-style marketing frames

These three images are each meant to explain the game in one glance. They show real HUD elements from ch02 in ch06's style. Each one is the target for a **real in-engine capture**: recapture them in Unity before they go on the store.

![The push. Theo stands on the water beside the stair. The Wardrobe winds up; the Lull ring forecasts one step, and the step is the open edge over the water, hatched red.](img/06c_screen_push.jpg)

![The peek. The same moment with eyes shut: the dream drains, and her real landing appears in chalk. Her real stairs drop away exactly where the dream shows water, which is why that edge is red.](img/06c_screen_peek.jpg)

![The rest. Dawn: the water has drained to its tide lines. She sleeps on the rug, the dry ground that holds, and the thread in Theo's hand has turned gold and slack.](img/06c_screen_rest.jpg)

| Frame | Sells | Store slot |
|---|---|---|
| The push | The core rule: they come for her, you stand in the way, and you can read where she will go if one gets through | Screenshot 1 (it is the hook) |
| The peek | The two layers: the dream is her house | Screenshot 2 |
| The rest | The heart: you help someone sleep | Screenshot 3, before any combat-heavy shots |

---

## 7. Rules: Steam, ch10 and AI disclosure

- **Ch10 §10.2 says the shipped capsule is drawn by a human artist with no AI tools.** These comps were built in code (three.js) by an AI agent, so they **must not ship as the capsule**. They are the art brief and the A/B material. The commissioned artist repaints from them (the B+ budget's "one commissioned capsule art").
- Steam capsule content (current rules): artwork, the logo and an official subtitle only. **No review quotes, awards, "Wishlist now", discount or launch text** on any capsule. These comps follow that. The trailer's end slate may say "Wishlist on Steam".
- **Steam screenshots must show the game.** The three frames above are targets. Ship real Unity captures that match them.
- Steam's content survey asks about AI use. If any comp, panel or frame here ships in any form, declare it there. The cleanest route is not to ship them: recapture in engine and commission the capsule.
- Fonts are all SIL OFL (ch06), so they are fine to embed in images and to outline in the logo.
- Everything is original: the stair, the Wardrobe and the logo. No real game's, film's or artist's work is copied.

---

## 8. How the images were made and how to re-render them

| File | What |
|---|---|
| `src/06c/06c_set.js` | The key-art set: the curling stair (`stairCurve`, steps, swept soffit, stringers and handrail, loose end steps), the mirror Mere, the far shore, the Sleeper with her glow, `lightMere` (the moon hung behind the curl along the camera's line, so every framing is rim-lit), and `tetherHand` (the thread lights the fingers that hold it) |
| `src/06c/06c_capsule.js`, `06c_capsules_cfg.js` | One renderer for every capsule, `?c=header|small|main|vertical|library|hero|headerB|smallB`, with the logo SVG over the canvas |
| `src/06c/06c_logo.js`, `06c_glyphs.js`, `mkglyphs.py` | The logotype as code (any size, colour, thread weight, reflection) and the glyph extraction |
| `src/06c/06c_shots.js` | Trailer panels `?s=t1…t12` (800×450) and screens `?s=s1…s3` (1600×900). Adds the Bottomless Wardrobe, chalk lines (fat screen-space lines), the forecast decals and HUD; reuses 07's bedroom for the real-house shots |
| `src/06c/06c_storyboard.js`, `06c_thumbs.js`, `06c_logo_sheet.js` | The sheets (HTML/SVG layout; they load the panel and capsule PNGs from the working folder) |
| `src/06c/*.svg` | The logo, vector, dark, light and small cut |

To re-render, copy `src/06c/*` and `src/06b/06b_lib.js` into `/home/user/render/scenes/` (07's `07_lib.js` must be there too), then from `/home/user/render/work06c/`:
`./caps.sh` (all capsules), `./panels.sh t1 … t12 s1 s2 s3`, then `./rend.sh storyboard 1600 900 "" storyboard`, `./rend.sh thumbs 1600 900 "" thumbs` and `./rend.sh logo_sheet 1600 900`. Files over 1.5 MB go through `src/06b/06b_shrink.py`, which keeps the signal colours pinned. The hero and screens 1 and 3 were shrunk; the capsules ship at full quality. Each frame takes about 10–20 s on the software GPU.

---

## Decisions made
1. One idea for all store art: a child's hand, the Tether, a sleepwalker on a stair over black water, and the stair curling round the moon.
2. Original logotype: Gloock capitals as outlines, with the A's crossbar replaced by the Tether. Dark, light, one-colour and small cuts exist as SVG.
3. Capsule set A for header, main, vertical, library and hero. Variant B ("haloed sleeper") goes into the A/B test, aimed mainly at the small capsule.
4. Library hero has no logo, and its left third stays quiet. The final must be delivered at 3840×1240, not upscaled.
5. The 70 s announce trailer follows ch10's beats in 12 first-person shots, with three text cards and one canon line ("You're the lantern.").
6. Three screenshot targets: the push, the peek and the rest, in that order on the store page.
7. All 06c images are comps and briefs. The shipped capsule is commissioned from a human artist (ch10), and the screenshots and trailer are captured in engine.

## Open questions
1. **Who paints the capsule, and when?** It must be booked before G3 (Dec 2027) so the 2-second test can run on the final art.
2. **Does the small capsule go to B?** That depends on the offline test (section 4, steps 1–2).
3. **The Wardrobe in the trailer** is Home 1's nightmare. Should the announce trailer show a later, bigger home instead? The demo is Home 1, so showing it is honest, but it is the least spectacular home.
4. **The trailer line.** "You're the lantern." is canon and quiet. Should a second, warmer line be recorded as a backup for the 30 s cut, where it may land too softly?
5. **Wren's age in shot 11.** The canon resolution has her twelve-year-old body lie down on the rug. Ch11's Wren model must exist for this shot before the trailer can be captured.
