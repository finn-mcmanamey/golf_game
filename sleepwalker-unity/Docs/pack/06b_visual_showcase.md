# 06b · Visual Showcase: the best-in-pack frames

*SLEEPWALKER master development pack, chapter 06b, **v1.1**. Agrees with `00_CANON.md` v1.1. Look and palette follow chapter 06 (art direction).
HUD content, telegraphs and Tether states follow chapter 02. The Waking Hour follows chapter 03. Homes, dreamers and nightmares follow chapters 01, 04 and 05.
The rendering stack (HDR, volumetric fog, AgX, grade) is chapter 07's prototype pipeline.*

This chapter holds the pack's showcase frames: ten finished images that show what *Soft Ruin* should look like at its best.
Each image has a caption, what it proves, the lighting and post recipe that made it, and the path to its scene source.

## Decisions at a glance

- **These are target frames, not in-engine captures.** They are rendered in three.js through chapter 07's prototype pipeline
  (HDR, SSAO, ray-marched volumetric fog with key-light shadows, mip bloom, AgX, split-tone grade, grain). The Unity 6 URP build
  has to match them. Chapter 06 hands 06b the job of in-engine frames. Until the Unity build exists, these frames are the bar it must clear.
- **Ten frames:** the four homes chapter 06 did not key (2, 6, 7, 8); the vertical slice target; the hub; the Night Town; the final scene;
  a Waking Hour frame with live prompts; and a three-panel falling-asleep strip.
- **One recipe for every frame.** There is one cold or warm key with fog shadow, a few practical lights that also scatter in the fog,
  and a camera-side fill on Theo's hands kept to no more than 5% of the key. The grade is AgX plus a split tone: shadows lean cool, highlights warm.
  Exposure sits between 1.05 and 1.6. All the numbers are in the tables below.
- **Signal colours never drift.** Tether teal `#5FD3D0`, hazard red `#FF4F45`, enemy amber `#FFA23A`, lucidity lavender `#CDB8FF`,
  Sleeper candle `#FFE9C4` / glow `#FFD9A0`, chalk `#B8C8E0` and HUD ink `#E8E2D4` are as chapter 06 sets them, in every frame.
  The PNGs are cut to a 256-colour palette to stay under 1.5 MB. Twenty entries of that palette are pinned to these signal colours, so a thin
  thread or a small hazard tag keeps its exact hue (`src/06b/06b_shrink.py`).
- **The first-person rules from 02 and 03 hold in every frame.** The camera is at Theo's believed eye height.
  He has a child's hands with the hospital ID band, the lucidity window and the gold threads. The Tether runs from his left hand.
  The Sleeper is drawn at exactly ×2. By day, his hands are frosted and see-through.

## How the frames were made

| Step | What | Where |
|---|---|---|
| Scene | One ES module per frame on the shared three.js harness, built on `06b_lib.js` (figures, Theo's hands, Tether, water, HUD helpers), which imports chapter 07's `07_lib.js` (Pipeline, renderer, keyLight) | `src/06b/`, `src/07/07_lib.js` |
| Render | `./mkstub.sh <name>` writes the HTML stub. `./mk6b.sh <name> [w h] [query] [suffix]` runs `node render.mjs` at 1600×900 on the software GPU, about 15 s a frame | `src/06b/mkstub.sh`, `src/06b/mk6b.sh` |
| HUD | DOM and SVG over the canvas, in the pack's OFL fonts (Gloock, DM Mono, Instrument Sans, Instrument Serif Italic, Nothing You Could Do). Fonts load before any canvas text is drawn | `06b_lib.js` `hud()`, `lullRing()` |
| Size | 256-colour palette: 236 entries from the image's own median cut + 20 pinned signal colours, Floyd–Steinberg dither. Mean error is under one level a channel. Each file is 0.8–1.0 MB | `src/06b/06b_shrink.py` |
| Strip | Three 534×900 renders of one scene at `?t=0`, `0.5`, `1`, joined with labels in PIL | `src/06b/06b_fall_asleep_strip.py` |

To re-render, copy `src/06b/*` and `src/07/07_lib.js` into `/home/user/render/scenes/`, then run `./mkstub.sh home2_last_orders && ./mk6b.sh home2_last_orders`
and `python3 06b_shrink.py in.png out.png`.

**Lessons from the renders (apply them in URP too).**
- Metals and wet floors go black without something to reflect: every frame has a dim neutral environment (`env` 0.03–0.04). Above about 0.05 it flattens the shadows.
- A forward-scattering key light (high `g`) turns fog sky white. Keep the key's fog colour low and clip the fog volume to the playable space (`box`).
- Glow sprites drawn without a depth test show through walls. Put glows that must sit *in* the scene on real geometry, such as the drowned windows in the hub.
- The viewmodel and the Tether are hidden from water reflections, or the mirror shows a floating hand.

---

## 1. Home 2 · Last Orders (Mo Pike)

![The endless bar of The Heron: brass rail into fog, Mo sleepwalking toward the red-hatched cellar trapdoor, an Unpaid Bill diving with its amber edge.](img/06b_home2_last_orders.png)
*The bar that never ends. The Tether runs from Theo's hand to Mo, who is drifting toward the cellar trapdoor.*

**Shows.** Home 2's dream language. Mahogany and brass lead the eye down one long axis. The ledger floor sits under a film of still water and carries the reflections.
The optics drip lake water. The Tab receipt coils overhead. The diving Unpaid Bill carries the amber enemy edge, with motion echoes, and the trapdoor reads in hazard red with hatching, so it survives a greyscale or colour-blind check.

| Recipe | Value |
|---|---|
| Key | Cold moon `#9FB4FF` through the tall windows, intensity 1.1, dir (−0.78, −0.5, −0.36). Fog colour [2.6, 3.2, 4.4], g 0.55, so the window shafts read as cold blades across the warm room |
| Practicals | Bar pendants `#FFB060` (1.4–2.4), trapdoor red `#FF4F45` 2.2, Sleeper glow `#FFD9A0` 2.0, Bill amber `#FFA23A` 0.9. Hemisphere `#3A2A20`/`#100806` 0.5 |
| Fog | density 0.085, falloff 0.18, ambient [0.36, 0.17, 0.07] (the room's whisky haze), noise 0.8 at scale 0.45 |
| Post | exposure 1.25, bloom 0.035, sat 1.0, punch 1.06, vignette 0.6, grain 0.035 |
| Source | `src/06b/06b_home2_last_orders.js` |

## 2. Home 6 · The Report (Sgt Frank Ibbotson)

![The endless police station: typed Report walls with redactions, Witnesses pointing behind frosted glass, Frank in striped pyjamas at the stairwell hatch, the Duty waiting at the far desk.](img/06b_home6_the_report.png)
*The endless station. A Redaction bar slides across the corridor with its amber edge and a dashed floor tell. Far away, the Duty waits at the desk.*

**Shows.** Cold institutional green with one warm exception: Frank's Sleeper glow. Typed text works as wall texture, and redaction blocks as moving walls.
Frosted doors carry pointing Witness silhouettes. The dead blue lamp hangs over the door. The stairwell hatch near Frank is hatched red. Strip lights recede in rhythm to sell the length of the corridor.

| Recipe | Value |
|---|---|
| Key | Weak overhead `#D8E4D0` 0.25, dir (0.05, −0.95, −0.3). Fog colour [0.5, 0.6, 0.5], g 0.3: the light comes from the fittings, not the sky |
| Practicals | Strip lights `#DBE8D0` 2.2. Lit far door `#D8E6D0` 6 (the vanishing point). Amber edge 1.1, hazard 1.4, Sleeper 1.8, desk lamp `#FFC27A` 1.2. Hemisphere `#5A6A5C`/`#141614` 0.55 |
| Fog | density 0.034, falloff 0.06, ambient [0.2, 0.26, 0.22] |
| Post | exposure 1.2, bloom 0.03, sat 0.92, punch 1.08, vignette 0.62, grain 0.035 |
| Source | `src/06b/06b_home6_the_report.js` |

## 3. Home 7 · The Sluice (Neville Crane)

![A flooded lock chamber: the front door set into a sluice gate with glowing seams and jets, drowned lanterns glowing green under the water, Neville on the open-tread stairs, the Keeper standing on the water by the gate.](img/06b_home7_the_sluice.png)
*The house as a flooded lock. The whole Mere presses on a front door numbered 9. Drowned Lanterns glow black-green from below.*

**Shows.** The deepest, darkest palette in the pack: teal-black, with light that comes *up* from the water rather than down.
The gate's seams are the brightest thing in frame, so the threat reads first. Neville's orange emergency kit is his warm accent. The Keeper is a still vertical shape on the water.
The open-tread stairs carry a hazard mark. This hand carries six gold threads, its count by Home 7.

| Recipe | Value |
|---|---|
| Key | Overcast `#8AAAA4` 0.9, dir (0.1, −0.85, −0.5). Fog colour [0.35, 0.5, 0.5], g 0.55 |
| Practicals | Gate seam fill `#9FE0D0` 6. Drowned-lantern green `#46A070` 4.5 from under the water. Gate spotlight `#9AB8B4` 18 (cone 0.45). Warm kit spot `#FFB070` 6. Hazard 1.2, Sleeper 2.4. Hemisphere `#2A3A3A`/`#0A2A18` 0.7 |
| Fog | density 0.05, falloff 0.1, ambient [0.01, 0.025, 0.024], noise 0.85 |
| Post | exposure 1.6 (dark scene, lifted in the tone curve rather than by lights), bloom 0.04, sat 0.95, vignette 0.7, grain 0.04 |
| Source | `src/06b/06b_home7_the_sluice.js` |

## 4. Home 8 · Home (Ruth Marsh)

![Ruth's hall tipped toward the open front door; white Walkers sleepwalk out onto the Causeway, headlamps burn in the fog, the Tide comes in under the threshold, Ruth's Sleeper glows by the stairs.](img/06b_home8_home.png)
*Every door opens onto the Causeway at 18:38. The Walkers, copies of Ruth, drift toward headlamps. The Tether burns brink orange.*

**Shows.** The finale's inversion. The cold light comes *toward* Theo from outside, through the open door, and the house behind him is warm (the bakery ovens' spill).
The hall floor tilts −0.07 rad toward the door, so the whole frame leans. The Walkers are cool white against Ruth's warm Sleeper glow.
The Tether is in its brink state (`#FF7A2E`), and Theo's right hand is up to block. He is twelve here, with seven threads.

| Recipe | Value |
|---|---|
| Key | Headlamp-and-fog key `#E8EEF8` 1.2, dir (0.06, −0.2, 1), pointing *into* the house. Fog colour [0.45, 0.5, 0.58], g 0.7, which makes the doorway a glowing wall of fog |
| Practicals | Oven spill `#FFA040` 30 (range 9, decay 1.4). Sleeper `#FFD9A0` 2.6. Scarf glow 2.5. Hemisphere 0.12 (kept low so the doorway owns the frame) |
| Fog | density 0.07, falloff 0.12, ambient [0.03, 0.038, 0.048], clipped below y 4.6 so the sky stays dark |
| Post | exposure 1.2, bloom 0.04, sat 0.95, vignette 0.65, grain 0.035 |
| Source | `src/06b/06b_home8_home.js` |

## 5. Vertical slice target frame (Home 1, night 2, hour 2)

![The full first-person read: Theo's hand on the Tether, the hockey stick wound up, Wren's giant ghost Sleeper on the water floor, the Wardrobe rising into its slam with amber edges and a reach ring, the push forecast chevrons toward the hatched stairs, and the final HUD.](img/06b_vertical_slice.png)
*The frame the vertical slice must hit. Everything the player needs in one look: who to protect, what is coming, where she will slide, and what Theo is holding.*

**Shows.** The whole combat read from chapter 02 in one frame:
- **The dream space.** Walls folded out of Wren's letters, sagging at the top (Soft Ruin). A moon window, the floor under still water, and the bedside rug as a gold dotted catch ring.
- **The Sleeper.** Wren's real body drawn ×2 as a candle-and-chalk ghost, a fresnel shader with chalk rim, lying on the floor.
- **The threat and the forecast.** The Bottomless Wardrobe rising into its slam: amber edges, a reach ring and leg back-light. The push forecast: three chevrons, the second and third red because they end at the hatched real stairwell. A paper-bat Unsent swarm sits overhead.
- **The hands.** Theo's left hand pinches the Tether; his right holds the hockey stick wound up over the shoulder.
- **The HUD**, all in 02's final layout:
  - home and hour title;
  - Lull ring with the hazard notch at 112° and the catch at 250°, and the amber wind-up timer;
  - off-screen amber chevron;
  - the red outcome tag "2 steps · stairs at 2" on a dark pill;
  - Nerve, the Stir eye with pips, and injuries;
  - lavender Steer diamonds;
  - the weapon label;
  - directional captions.

| Recipe | Value |
|---|---|
| Key | Moon `#9FB4FF` 1.3 through the window, dir (−0.8, −0.45, 0.3). Fog colour [1.4, 1.7, 2.8], g 0.55 |
| Practicals | Fog lamps: the Wardrobe's amber back-light [3.2, 1.7, 0.45], Sleeper [1.4, 1.1, 0.7], bedside lamp `#FFB070` 2.0 standing on the rug. Sleeper point `#FFD9A0` 4. Hemisphere `#2A3060`/`#0A0A14` 0.35 |
| Fog | density 0.06, falloff 0.1, ambient [0.04, 0.045, 0.11] (the dream's blue-violet air) |
| Post | exposure 1.3, bloom 0.04, sat 1.0, punch 1.05, vignette 0.6, grain 0.03 |
| Source | `src/06b/06b_vertical_slice.js` |

## 6. The hub · Ward 3 at night

![Ward 3, Bed 4: Theo's own sleeping body under the blanket, the monitor trace, postcards; through the tall window, Lowmere drowned under black water with lit windows glowing beneath it and lanterns drifting; the Tether runs out of the window.](img/06b_hub_ward3.png)
*Ward 3, Bed 4. Theo stands beside his own body. Through the window, Lowmere is drowned, and the Tether runs out toward tonight's home.*

**Shows.** The hub's quiet. The mint-green ward is lit by the moon and the warm spill from the corridor door, with a soft green monitor glow.
His own head and hand on the pillow is the story beat. Outside, the drowned town shows its lit windows as glows *on* the black water (the Undertow's signature), with lanterns, Heron Island and the moon.
The teal Tether leaving through the glass ties the hub to the night.

| Recipe | Value |
|---|---|
| Key | Moon `#B8C8FF` 1.6 through the window, dir (−0.35, −0.3, 0.88). Fog colour [0.35, 0.42, 0.6], g 0.15 (low, so the sky does not bloom) |
| Practicals | Monitor `#7DFFB0` 0.7. Corridor door spill `#FFC48A` 4.0. Fog lamps for both. Hemisphere `#5A7A8A`/`#1A2220` 0.25 |
| Fog | density 0.012 (thin: the town must read 100 m out), ambient [0.03, 0.05, 0.06], max distance 160 |
| Post | exposure 1.4, bloom 0.05, sat 0.95, vignette 0.6, grain 0.03 |
| Source | `src/06b/06b_hub_ward3.js` |

## 7. The Night Town · Gull Lane in fog

![Gull Lane dropping steeply to the Mere: terraces with lit sash windows, black damp climbing the walls, sodium lamps, the wet lane reflecting, lanterns drifting off the Lantern Steps; the Tether runs down to the door of No. 14.](img/06b_night_town.png)
*Every lit window is a sleeper. The Tether runs down the lane to No. 14.*

**Shows.** The between-homes walk.
- **Depth.** The steep lane is built on a real slope, so its rooflines fall away. The fog swallows the far terraces in steps.
- **Light.** Warm windows and sodium lamps set against the blue night, with their reflections on the wet lane.
- **Damp.** Black stains on the houses the Undertow has reached, a quiet map of where the danger is.
- **The goal.** A teal glow at No. 14's door marks the destination without any HUD.

| Recipe | Value |
|---|---|
| Key | Night sky `#B8C8E0` 0.8, dir (0.15, −0.28, 0.95), a 30 m shadow frustum. Fog colour [0.3, 0.34, 0.45], g 0.5 |
| Practicals | Sodium lamps `#F29A3A` 9 (range 14, decay 1.6). The door's Tether glow `#5FD3D0` 8 plus a 5 m sprite. Windows are emissive panes. Hemisphere `#3A4A5A`/`#141210` 0.25 |
| Fog | density 0.03, falloff 0.05 from the bottom of the lane, ambient [0.03, 0.036, 0.05], noise 0.85 at scale 0.18 (big slow banks) |
| Post | exposure 1.3, bloom 0.045, sat 0.95, punch 1.06, vignette 0.6, grain 0.035 |
| Source | `src/06b/06b_night_town.js` |

## 8. The final scene · the car under the ice

![Under the ice of the Mere: Gordon's car in the silt, nine-year-old Theo buckled in the back seat holding a paper lantern with DAD written on it; twelve-year-old Theo's hand flat on the window; the Keeper's keys hanging from the door lock; light falling through cracks in the ice.](img/06b_final_car.png)
*The end of the Long Walk. Theo, twelve, presses his hand to the glass. Inside, Theo at nine sits buckled in with the lantern he made for his dad. The Keeper's keys hang in the lock.*

**Shows.** The emotional peak, staged with restraint.
- **Composition.** The window is a warm, lit frame inside a cold, murky one. The boy's face and the DAD lantern are the only warm skin-tones in the image.
- **The hand.** The flat hand on the glass carries all seven gold threads and the ID band.
- **The key.** The ring of keys at the lock is the action the scene asks for.
- **The ice.** Irregular broken floes, not a grid, with wider leads over the car. They cast light shafts through the fog. A spotlight projects caustics on the silt and the roof.

| Recipe | Value |
|---|---|
| Key | Under-ice light `#CFE8EC` 2.4 from straight above, dir (0.18, −1, −0.12). Fog colour [2.2, 3.4, 3.4], g 0.55, so every gap in the ice becomes a visible shaft |
| Caustics | SpotLight `#CFEEEA` 26 (cone 0.75) above the ice, with a Voronoi-edge texture as its `map` (drawing only) |
| Practicals | The boy's warmth `#FFD9A0` 0.9 inside the car (fog lamp [0.9, 0.7, 0.45]). The same warmth on Theo's palm, 0.35. A cool camera fill on the hand, 1.4. Hemisphere `#2E5A5E`/`#0A1414` 0.55 |
| Fog | density 0.12 (water, not air), ambient [0.03, 0.09, 0.095], clipped under the ice |
| Post | exposure 1.4, bloom 0.05, sat 0.95, vignette 0.75 (the heaviest in the pack: tunnel vision), grain 0.035 |
| Source | `src/06b/06b_final_car.js` |

## 9. The Waking Hour · the front hall of 14 Gull Lane, 8:47 pm

![Wren's front hall at sunset: steep carpeted stairs turning at the bottom, low sun through the fanlight and door panes, letters frosted on the doormat, the hall lamp on; Theo's frosted see-through hands; four prompts anchored to objects with cost and dream effect; clock, Weight and household panel.](img/06b_waking_hour.png)
*Home 1, day 2. Forty-three minutes until Wren sleeps. Every prompt says what it costs now and what it becomes tonight.*

**Shows.** Chapter 03's day layer in first person, at the 1.25 m eye height of a nine-year-old.
- **The house.** Warm ambers and wood, plus Victorian hall tiles. The low sun throws warm patches through the door panes, and dust hangs in the shafts.
- **Theo.** Frosted, see-through hands, and frost creeping in from the frame edges: the dream's pale cyan bleeding into the day.
- **The HUD**, as 03 §2.3 lays it out:
  - top left: the clock, minutes left, Wren's bedtime and Weight pips (3 of 4);
  - top right: the household panel (Wren can't see Theo at twelve; Jo looks in at 10:00, Home 1's fixed check);
  - in the world: rounded tags anchored to their objects with a leader line and dot.
- **The prompts:**

| Prompt | Cost | Dream effect | Source row |
|---|---|---|---|
| **E** Close the front-room door (the faced object, drawn larger) | 1 Weight · 1 min | a wall of stacked doors | 03 §5.1 row 1 |
| **E** Leave the hall light on | 0 Weight · 1 min | lit ground, no spawns | 03 §5.1 row 7 |
| **hold R** Read the letters (frosted: an Impression) | 4 min | may show a Comfort or a Trigger | 03 §2.2 Read, §3 |
| ⚠ Steep stairs, turning (hazard: red, dashed ring plus a solid dot) | a fall is 2 injuries | — | 04 §5.1 plan check |

| Recipe | Value |
|---|---|
| Key | Low sun `#FFB070` 7.5 from up the lane, dir (−0.12, −0.52, 1). The light enters only through the fanlight and two door panes (the front wall is solid geometry with holes). Fog colour [2.6, 1.55, 0.75], g 0.55 |
| Practicals | Hall pendant `#FFC890` 1.5 with a shadow. Front-room lamp `#FFB468` 3.2 spilling through the half-open door. A dim landing bulb. Hemisphere 0.08 |
| Fog | density 0.09 (dust), ambient [0.018, 0.012, 0.007], clipped to the hall and front room |
| Post | exposure 1.05, bloom 0.06, sat 1.04, punch 1.06, vignette 0.5 (lightest in the pack: day is safer), grain 0.03 |
| Overlay | Frost: 60 branching crystals seeded on the frame edges, screen-blended at 0.75 with a faint cyan edge vignette. Hands: frost material with depth write on, so the overlapping fingers don't stack |
| Source | `src/06b/06b_waking_hour.js` |

## 10. Falling asleep · the three-frame strip

![Three portrait frames: lights out in Wren's real room with Theo's frosted hand; the hand-over, eyelids closing as the room stretches, wallpaper peeling to her letters and the Tether appearing; the dream, the room at x2 over still water, Wren as the candle-and-chalk Sleeper, the title card "The Unsent".](img/06b_fall_asleep_strip.png)
*From lights-out to the first dream hour in three beats. The room grows to ×2 around Theo, the frost leaves his hand, and the Tether takes its place.*

**Shows.** The moment that links chapter 03's day to chapter 02's night. It is one scene driven by a single `t`, and each element has its own easing:

| Element | t = 0 (lights out) | t = 0.5 (falling) | t = 1 (Night 1, Hour 1) |
|---|---|---|---|
| Room scale (around Theo's feet) | ×1 | ×1.5 wide, ×1.8 tall (the ceiling lifts first) | ×2 (`REG_SCALE`) |
| Walls | Wren's pale star paper | pages tear away to show her letters | letters everywhere, sagging at the top, tide stains |
| Floor | dry boards | boards wet to a dark gloss | still black water (mirror) |
| Wren | asleep under a yellow duvet | warming toward candle glow | the Sleeper: candle-and-chalk shader, ×2, under a duvet that is now a letter |
| Theo | frosted hand, no Tether | frost hand, faint thin Tether | solid hand with the ID band, full Tether |
| Light | moon, plus the landing light under the door behind him; the lamp filament dying | the landing light fades | moon plus the Sleeper's candle light |
| Overlay | frost on the frame edges | eyelids (blurred top and bottom lids) | title card in Gloock, "Dear Theo," whisper |

It is different from chapter 07's transition strip, which shows the *rendering* technique (a meniscus front and a flood dissolve).
This strip shows what the *player* reads in the hand-over: scale, letters, water, Sleeper and Tether. It is the visual half of chapter 08's 4-second "Falling asleep" crossfade.

| Recipe | Value |
|---|---|
| Key | Moon `#A8B8FF` 2.6 → 2.2, dir (0.15, −0.55, 1). The shadow frustum scales with the room |
| Practicals | Landing light under the door `#FFB070` 1.6 → 0. Sleeper `#FFD9A0` 0 → 3.5 with a glow sprite. Hemisphere 0.22 → 0.35, shifting from blue `#3A4870` toward violet `#4A4078` |
| Fog | density 0.03 → 0.05, ambient [0.01, 0.012, 0.025] → [0.02, 0.02, 0.05] |
| Post | exposure 1.35 → 1.3, bloom 0.04 → 0.06, sat 0.92 → 1.0, vignette 0.55 → 0.65 |
| Source | `src/06b/06b_fall_asleep.js` (render with `?t=`), composed by `src/06b/06b_fall_asleep_strip.py` |

---

## Decisions made

1. **06b's frames are three.js target frames through chapter 07's prototype pipeline**, not Unity captures. They are the quality bar for URP.
   When in-engine frames exist they replace these one for one under the same names, and these become the comparison set.
2. **The ten frames are the ones listed above.** Homes 1, 3, 4 and 5 keep their chapter 06 keyframes. 06b adds Homes 2, 6, 7 and 8, so all eight homes now have one.
3. **The lighting recipe is fixed.** Every frame has:
   - one key with fog shadow;
   - a few practical lights, each also a fog lamp;
   - a dim neutral environment (0.03–0.04);
   - a camera fill on the hands of no more than 5% of the key;
   - AgX with a split-tone grade (shadows cool, highlights warm), exposure 1.05–1.6, grain 0.03–0.04.

   Vignette rises with dread, from 0.5 in the Waking Hour to 0.75 under the ice.
4. **The fog volume is always clipped** to the playable or visible space, and the key's fog colour stays low wherever the sky is in shot.
5. **Shipping images use a pinned-signal palette** (`06b_shrink.py`): 236 adaptive colours plus 20 signal colours. A plain median-cut palette shifted the
   hazard red and dream cyan in the warm Waking Hour frame, which breaks the "signal colours never drift" rule.
6. **Waking Hour prompts** are rounded tags joined to their object by a leader line and a dot. The faced prompt is drawn larger with a ring.
   Each has three lines: verb and object, cost, dream effect in cyan italic. Hazard tags are red with a dashed ring, so they read without colour.
7. **The falling-asleep hand-over** scales the room around Theo's feet with the aim held fixed, lifting the ceiling first. So the room *grows away* from him,
   rather than the frame simply zooming. The frost leaves his hand at the same moment the Tether appears.

## Open questions

1. **Prompt cone and range.** The Waking Hour frame shows all four prompts the hall offers. The letters on the mat are about 5 m away, which is beyond 03's
   `PROMPT_RANGE` of 2.5 m, and four tags exceed what a 20° cone would show at once. Recommendation: keep 03's rule in game, and treat this frame as the tag family.
   Or show prompts outside the cone as collapsed key-only chips. Owner: 03.
2. **Home 1's household panel shows Unease pips** for Wren and Jo, empty, but Home 1 runs the *Alone* tutorial rule with no Unease. Recommendation: hide the pips
   in Home 1 and show "Mum's checks" instead. Owner: 03.
3. **Where Wren sleeps at lights-out.** 02's night 1 timeline puts her on the top bunk at 0:00. 04 says she sleeps in the single bed and climbs the bunk while asleep.
   The strip follows 04. Owners: 02 and 04 to align.
4. **The ghost Sleeper shader** (fresnel candle plus chalk rim, additive) reads well lying down but loses detail seen end-on. A URP version should add a soft
   inner volume (a depth-fade fill) so the body holds its shape from any side. Owner: 07.
5. **Caustics and the ice.** The final scene's caustics are a projected texture on a spotlight. In URP, use a light cookie or decal with a scrolling Voronoi.
   Confirm its cost on the Steam Deck tier. Owner: 07 and 09.
6. **The Duty in Home 6** is small in frame at this distance. If 05 wants it to read as the boss from the first look, it needs a closer second keyframe. Owner: 05 and 06b.
