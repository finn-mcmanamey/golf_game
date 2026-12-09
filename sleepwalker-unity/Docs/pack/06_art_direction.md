# 06 · Art Direction: the visual bible

*SLEEPWALKER master development pack, chapter 06, **v1.1** with the v1.2 consistency pass (chapter 13). Agrees with `00_CANON.md` v1.2. Home titles, dreamers and nightmares follow chapter 01 (story).
HUD content, telegraphs and Tether states follow chapter 02 (combat). Budgets match chapters 07, 09 and 10. Character bodies and motion follow chapter 11
(characters and animation); finished showcase frames live in chapter 06b (visual showcase). This chapter owns how all of it **looks**.*

## Changes in v1.1

| Area | v1.0 | v1.1 |
|---|---|---|
| Engine | Godot 4 (glTF into Godot, Godot shaders, Material Maker) | **Unity 6 LTS, URP, C#** (canon v1.1). Materials are URP Shader Graph; import settings, texture compression and Addressables are in the new section 13.2 |
| Characters | MakeHuman/MPFB bodies + Quaternius clips | **Meshy** generates characters, enemies and some hero props; Blender cleans them; Unity imports them as Humanoid or Generic rigs. New section 13.3 says how Meshy output is made to fit Soft Ruin. Motion is chapter 11's |
| Home list and order | Followed ch01, with a conflict logged against ch02/ch04 | Ruling 1: **ch01 owns it**. The conflict is closed; per-home budgets drop v1.0's two-Sleeper home (ch01 gives no home two Sleepers; the rule is dormant in ch02) |
| Geometry | ×2 footprint | Same, now stated as canon: real grid **0.8 m**, dream ×2 (1 step = **1.6 m** of dream floor), rooms rotate only in quarter turns. The architecture kit snaps to 1.6 m |
| Nights | "Night 2/3" on the HUD sheet | Nights per home 3,3,4,4,4,4,4,3; each night 3–5 dream hours. The HUD sheet is re-rendered for Home 5 (*Six Minutes*, 4 nights) |
| Wake meter | "Stir eye" on the HUD | One meter, **Stir** (3 pips), as canon ruling 4 |
| Lighting | Realtime-leaning, AgX-style tone map | **Baked lightmaps + Adaptive Probe Volumes** on every tier; URP Neutral tone map + a per-home LUT; quality tiers Low (Steam Deck 800p/40) to Ultra |
| Water reflections | SSR at Medium | URP has no built-in SSR: **box-projected reflection probes** on Low/Medium, a planar reflection pass on the one main water plane at High/Ultra |
| Images | `06_hud_type.png` showed a placeholder home name ("The Boathouse") | Re-rendered as *Six Minutes*. No other image names Godot or a placeholder dreamer; all others are unchanged |

**v1.2 consistency pass (chapter 13):** characters are **code-built in Blender plus CC0** (canon ruling 9), not generated on a paid Meshy plan, so sections 9, 10, 13 and 14 now say so; the editor is **Unity 6000.6.12f1** (ruling 10, with 6.3 LTS as the fallback); Theo's ageing follows ch01; the dream weapons follow ch02 §4.

![Key art. Home 1, The Unsent. Theo reaches for Wren's sleeping body with the Tether while the Wardrobe winds up a slam in a doorway seven metres tall. Its teeth glow amber, which is the attack tell. The real stairs show through the water as chalk lines, and their top edge is red.](img/06_key_art.jpg)

*All images in this chapter are three.js stand-in renders and PIL boards. They fix intent, not final quality. The game itself is built in **Unity 6000.6.12f1 (URP)** (canon ruling 10; 6.3 LTS is the fallback); the first in-engine frames are chapter 06b's job.*

## Decisions first

| Question | Decision |
|---|---|
| Name of the look | **Soft Ruin.** The house is a real, lived-in house at true scale, and the dream bends it: stretched upward, sagging, floating and wet. It is surreal by deformation, not by invention. Every strange thing started as a real thing in that home. |
| Day vs night | **Day (Waking Hour) is plausible realism**: golden light, level verticals, CC0 photo materials, and a house that is a little too large (chapter 03's style sentence). **Night (the dream) is the same house pushed**: same floor plan at ×2 (chapter 02 registration), walls 2–5× taller, no ceiling, water on the floor, and colour graded to the home's nightmare. |
| The Undertow's look | **Water that writes.** It has five visible stages: damp, stain, drip, pool and flood. It always moves **downward**, toward the lowest point of the room and toward the hazards. When a home rests, it drains, and the tide lines stay behind as a scar. |
| Shape language | Real house: rectangles and true verticals. Dream: the same rectangles stretched, sagging and leaning 3–8°. Undertow: drips, rings and tide lines. Sleeper: ovals only. Nightmares: a household object with **one** wrong proportion, sharp only at the part that hurts. Theo: small, rounded, never sharp. |
| Colour | Each home has a six-colour palette tied to its nightmare (see the colour script). Gameplay owns ten signal colours at full strength. **Environments stay below 60% saturation in those hue bands.** |
| Readability palette | Sleeper **candle white #FFE9C4** · Tether held **blue-green #5FD3D0**, brink **orange #FF7A2E**, rested **gold #FFC46B** · hazard **red #FF4F45** · catch/rug **gold #FFC46B** · enemy tell **amber #FFA23A** · parry **white** · ghost-lite **chalk #B8C8E0** · Lucidity **lavender #CDB8FF**. Theo is never emissive. |
| Lighting | Warm small lights mean care and safety. Cold large spaces mean threat. A practical light is never brighter than the Sleeper. Hazards keep ≥ 3:1 luminance against their surroundings (chapter 10's T-ART-054-3). |
| Materials | The real house uses **realistic PBR** from CC0 scans (Poly Haven, ambientCG) and free Megascans, through one URP Shader Graph master material. The dream uses the **same shader pushed**: wetter, softer, sagging, with stain decals. Characters and enemies are **stylised simplified forms** on realistic materials. |
| Theo's hands | Child hands in a flannel pyjama sleeve, with a hospital ID band on the wrist. **They age from 9 to 12 over the campaign** (chapter 01), and a gold thread is wound on the wrist after each rested home. |
| HUD | Chapter 02 decides what the HUD shows. It looks like chalk lines and mono capitals, with nothing in boxes and four signal colours. Fonts are all OFL: **Gloock** (display), **Instrument Sans** (UI), **DM Mono** (data), **Nothing You Could Do** (Theo's notes), and **Instrument Serif Italic** (dream whispers). |
| Asset source | Budget option **B+** (canon ruling 8, chapter 10): CC0 + free Megascans + **code-built characters** (the Blender generator, canon ruling 9) + ~$1–2k of paid packs + one commissioned capsule art. A **procedural surreal-architecture kit** (P072) makes the dream geometry, so the impossible part of the look is made in code and owned by us. The character generator makes bodies, never rooms. |
| Budgets | Medium at 1080p on a GTX 1060: **≤ 2,000 draw calls (URP batches), ≤ 3.5 GB VRAM** (10b P055), a kit room ≤ 300 draw calls (P072), and **≤ 1.2 M visible triangles**. Low (Steam Deck, 800p/40) and High/Ultra are in section 14. |

## Contents
1. The look in one page · 2. Day and night · 3. Dream logic toolkit · 4. The Undertow's visual grammar · 5. Shape language ·
6. Colour and the colour script · 7. Lighting moods · 8. Readability palette · 9. Materials and textures · 10. Characters and the viewmodel ·
11. UI, HUD and typography · 12. VFX language · 13. Asset pipeline (sources, Unity import, code-built characters) · 14. LOD and budgets · 15. Do and don't · 16. Art review checklist ·
17. Image index · Decisions made · Open questions

---

## 1. The look in one page: Soft Ruin

Soft Ruin is a way of making horror out of a home without leaving it. **Space and form**: rooms keep their real floor plans and lose their ceilings. Verticals stretch until doors are seven metres tall, and the tops of walls sag like wet paper. **Colour**: each home is painted in the colours of one fear and lit by small warm lights in big cold dark. **Material**: everything is a real material, but wet, swollen and stained. **Scale and rhythm**: the dreamer's world is huge (the ×2 child's-eye registration), and the player's hands are small. **Hierarchy**: three things always read first: the warm-white Sleeper, the glowing thread, and the red edge of danger. Everything else is mood.

Five pillars. Every art decision is checked against them.

| # | Pillar | In practice | Failure looks like |
|---|---|---|---|
| P1 | **The house is true; the dream bends it** | The dream keeps the real footprint (chapter 02, ×2). Bending is vertical, by sag, lean, float and stretch. Every object in the dream is recognisable as the real object it came from | Generic hellscape; rooms the player can't map back to the day |
| P2 | **Domestic, not demonic** | Every nightmare is a household thing with one wrong property: a wardrobe with legs, a coat with nobody in it, a letter that flies | Tentacles, gore, pentagrams, skulls, flesh walls |
| P3 | **Water writes the story** | The Undertow shows as damp, stains, drips, tide lines and black water, always running downward toward hazards | Purple smoke, green slime, "evil particles" |
| P4 | **Light means care** | Warm small lights (lamps, lanterns, the Sleeper) are what Theo protects. Cold big spaces are what threatens | Even, flat lighting; warm light used for threats |
| P5 | **Read first, frighten second** | The Sleeper, the Tether and hazards read in greyscale at a glance. Fear lives in the shapes and the dark around them | A beautiful frame where the player can't find the body |

**Craft bar.** Soft Ruin depends on care. Deformation must look deliberate, as if a hand pulled the room, never like a broken mesh. Stains must follow gravity and the water table. Every scene gets a greyscale check and a colour-blind check before it counts as done (section 16).

---

## 2. Day and night: the same room, twice

![Real vs dream, same camera. Left: the Waking Hour at 14:20, at true scale. Right: 03:10 in the dream. Same floor plan, walls 11 m high, no ceiling, a water floor, and the real ceiling and door drawn in chalk.](img/06_real_vs_dream.jpg)

![The Waking Hour: a lived-in home at golden hour, slightly too large. Sun through one window, dust in the beam, level verticals.](img/06_room_day.jpg)

![The dream of the same room: the window is 4.4× taller and looks onto a lake, the wardrobe has grown legs and eyes, furniture floats, the wallpaper is damp, and the door to the landing has a red threshold (the stairs).](img/06_room_night.jpg)

| Property | Waking Hour (day) | Dream (night) |
|---|---|---|
| Scale | True: 2.6 m ceilings, 2.0 m doors, a body 0.8 m per step on the real grid (canon ruling 2) | Floor plan ×2 (1 step = 1.6 m of dream floor, chapter 02 `REG_SCALE`), rooms rotated only in quarter turns; verticals ×2–×5; ceiling removed or lost in fog |
| Verticals | Plumb. Camera never rolls | Lean 3–8°, sag at the top, bow inward so the room closes overhead like a throat |
| Light | One sun or overcast sky through real windows. Warm, 4,500–5,500 K. Soft baked shadows (lightmaps + Adaptive Probe Volumes). URP **Neutral** tone map with a gentle warm LUT | One cold key (moon, doorway, window), one or two warm practicals, the Sleeper's glow. Heavy height fog. Home-specific grade |
| Air | Clean, with a few dust motes in sunbeams | Fog, drifting motes or spores, drips, paper or snow by home |
| Floor | Real floorboards, rugs and tiles | The same floor under 0–40 cm of still water that mirrors (P3). Rugs float or stay dry islands |
| Colour | Natural, lightly warm. Saturation 70–90% of the source photos | The home palette. Saturation compressed, except gameplay signals |
| Materials | Realistic CC0 PBR | The same materials: wetter (roughness −0.3), darker (albedo −25%), stained |
| Sound of the image | Ordinary, lived-in, slightly lonely | Familiar and wrong |
| Frost at the edges | Chapter 03's day style: frost creeps in from the frame edges as the dusk timer runs out (a screen-space frost mask, 0 → 25% of the frame) | Frost becomes damp: the same mask becomes the Undertow creep (section 12) |

**The bridge between them is the ghost house.** In the dream, the real house appears as thin chalk lines (ghost-lite, chapter 02): hazards, rugs, beds and the body always, and walls only during Peek. The chalk is the day's geometry, so every player learns that **the lines are the truth**.

---

## 3. Dream logic toolkit

The dream bends the real house with a small set of moves, each with numbers. A level designer picks two or three per room. **A rule for every move: the fight floor keeps its registration** (chapter 02). Bending happens above 1.0 m (dream scale) or away from fight floors.

| Move | What it does | Range | Where | Example |
|---|---|---|---|---|
| **Stretch** | Verticals grow; doors, windows and wardrobes get taller | ×2–×5 height | Walls, doors, windows, tall furniture | The key art's 7 m doorway |
| **Sag** | Tops of walls, headboards and lampshades droop as if wet | 0.1–0.6 of the top quarter | Anything soft or papered | Melting headboard |
| **Lean** | Verticals tilt | 3–8° (never more, or players feel sick) | Walls, door frames | Bowed hallway walls |
| **Bow** | Walls curve inward above head height | 0.5–3 m at the top | Long corridors | The tiled throat of Home 3 |
| **Float** | Loose objects drift up and tilt | 0.5–6 m up, 6–25° tilt, slow 0.02 Hz bob | Chairs, frames, books, the bed | The floating bed and chair |
| **Wrong view** | Windows show a place the house can't see | Any | Windows only | The lake outside a bedroom; 18:38 on the Causeway in every window of Home 3 |
| **Weather inside** | Paper, snow, rain or lake water indoors | Particle budgets, section 12 | Per home | Letters pouring from a letterbox |
| **Fold and loop** | A room opens into itself or a corridor never ends | Chapter 04 owns layout | Corridors, doorways | The Unsent's pop-up rooms |
| **Material swap** | A surface becomes the fear's material | Whole surfaces | Walls, floors | Walls of letters (Home 1), a ledger floor (Home 2), a blackboard wall (Home 3) |
| **Hazard echo** | A dream prop marks each real hazard (chapter 09) | One per hazard | Stairs, hearths, doors, baths | A sinking banister, a glowing oven door, a red bath rim |

**Impossible scale has one direction.** The dreamer's world is big and Theo is small. Furniture at ×2 is the floor of every frame. Never shrink the room around Theo; it reads as comedy.

**Uncanny domestic objects, the rule of one.** Each object gets *one* wrong property: legs, eyes, too tall, too many, wet, breathing or floating. Two wrong properties on one object reads as a cartoon. Count them in reviews.

---

## 4. The Undertow's visual grammar

The Undertow is grief stuck in the Mere, and it seeps into houses through the water table (chapter 01). It has no shape of its own and borrows the dreamer's fear. **Its own visual signature is water on domestic surfaces.** It is the one thing that looks the same in every home, so players learn to read it.

| Stage | Visual | When it shows | Gameplay link |
|---|---|---|---|
| 0 · Dry | Clean surfaces; the home at rest | After a home's Rest Beat | Rested dreamers are cut off (gold thread) |
| 1 · Damp | Darkened patches with soft edges; wallpaper slightly glossy (roughness 0.9 → 0.6) | Dusk of the first night | Ambient only |
| 2 · Stain | Tide-ringed brown stains, 3 rings, spreading from corners and ceilings | As the night's Undertow pressure rises | Grows toward the nearest hazard (it points the way) |
| 3 · Drip | Drip streaks down walls; drops falling from sills and ceilings; ripples where they land | Waves start | Drips fall faster near the drift path |
| 4 · Pool | Still mirror water on the floor, 0–40 cm, black in the shadows | The night's climax or a strong home | Rugs stay dry islands (chapter 01: it can't cross dry ground) |
| 5 · Flood | Waist-high black water; furniture floats; the far wall opens onto the Mere | Climax nights (Homes 5, 7, 8) | Fight floors stay registered and readable |

**Rules of the grammar**

1. **Always downward.** Stains drip down, water pools low, and tide lines are level. Nothing Undertow-made rises, except the dead paper lanterns, which glow black-green (Home 7).
2. **It points at hazards.** Stains and drips are densest on the side of the room where the nearest hazard is. This makes the danger readable before the HUD says so.
3. **Tide lines are memory.** Each surge leaves a horizontal line. After a home rests and drains, the lines stay on the walls for the rest of the campaign, in the dream and faintly in the Waking Hour. The town remembers.
4. **Black, not green.** Undertow water is near-black (#0A1414) with an oily thin-film sheen. No slime green, no purple smoke.
5. **Lanterns are its opposite.** The paper lantern (Lantern Night) is the game's warm motif: a soft amber glow, paper texture, and it floats *up*. Drowned lanterns are the same object glowing black-green and sinking.

The boathouse keyframe below shows stage 5. The HUD sheet (section 11) shows the screen-space Undertow creep.

---

## 5. Shape language

![Shape language: the real house starts true and bends; the Undertow only runs downward; characters read by silhouette alone.](img/06_shape_language.jpg)

| Family | Primary shapes | Edges | Proportion | Motion |
|---|---|---|---|---|
| Real house | Rectangles, true verticals | Crisp, bevelled 1–2 cm | Human scale | Still |
| Dream architecture | The same rectangles, stretched and sagging | Soft, wavering at the top | ×2 footprint, ×2–5 height | Very slow breathing (0.5% scale at 0.05 Hz), sway |
| Undertow | Drips, rings, level tide lines, puddle ellipses | Feathered | Small marks, big spread | Down, always |
| Sleeper | Ovals and a tapered column | No corners anywhere | Real adult or child proportions, simplified | Slow, heavy, head bowed |
| Nightmares | A household silhouette plus one wrong proportion (long legs, too tall, empty inside) | Soft body; **sharp only on the striking part** (teeth, hinges, nib, blade) | Taller than the Sleeper, thinner than real | Still until they move, then fast; the tell is a pose and a glow |
| Theo | Rounded child hands, a soft flannel cuff | Round | Small in frame (see section 10) | Light, quick, slightly clumsy |
| UI | Thin circles, short lines, diamonds | Round caps | Small | Fades, never pops |

**Silhouette test.** Every enemy must be named correctly from a flat-black shape at 8 m (10b T-ART-056-1), and at 32 px for the bestiary sheet. Every dream object must still be recognisable as the real object it came from.

---

## 6. Colour and the colour script

![Colour script: seven homes and the last one (titles from chapter 01), each with a light key, a six-colour palette and its place on the campaign's temperature curve.](img/06_colour_script.jpg)

**How colour works in SLEEPWALKER**

1. **Three layers.** The *home palette* sets the mood (six colours, below). The *signal palette* (section 8) is reserved for gameplay. The *Undertow* layer (near-black water, brown stains) is the same everywhere.
2. **Temperature carries the story.** The campaign swings warm → cold → warm. Home 7 is the coldest, darkest point, and Home 8 ends in dawn. This is the curve on the colour script.
3. **Saturation is rationed.** Environments sit at 25–60% saturation. Only signals, the Sleeper's glow and a home's one accent colour go higher.
4. **Warm white belongs to the Sleeper.** Practicals are amber or orange, never candle white.
5. **Day is the control.** The Waking Hour uses natural colour for all homes, warmed slightly. Each home's palette only leaks into the day through one object (the letters on the mat, Mo's ledger, Edith's chalk).

### Per-home palettes (hex)

| # | Home (ch. 01) | Key | 1 | 2 | 3 | 4 | 5 | 6 | Beat |
|---|---|---|---|---|---|---|---|---|---|
| 1 | The Unsent · Wren Ashby | Letters | Letter paper #E6DCC6 | Ink run #3A5A8A | Ink black #1E2433 | Scribble #0C0C10 | Lamp amber #FFB070 | Night indigo #1C2048 | blame |
| 2 | Last Orders · Mo Pike | Brass and ale | Bar mahogany #4A2418 | Brass rail #B8913F | Ale amber #D9963A | Ledger green #C9D3B0 | Stamp red #B8322A | Cellar black #120A08 | debt |
| 3 | Chalk · Edith Saltonstall | Blackboard | Blackboard #2E3B33 | Chalk #E8E6DC | School ochre #C9A24A | Enamel #F1EBDD | Gum pink #D98A8F | Window fog #8FA3B0 | doubt |
| 4 | A Deer on the Road · Gordon Dace | Headlamps | Fog #8A97A6 | Night blue #1A2230 | Black ice #0E1418 | Headlamp #FFF6E8 | Cat's-eye #F2B33A | Stag white #E8ECEE | guilt |
| 5 | Six Minutes · Marta Kowal | Under the ice | Under-ice teal #2E5A5E | Crack light #CFE8EC | Mere black #0A1414 | Medal gold #D9B44A | Silt #5A4A33 | Flashbulb #F4F6FF | false heroism |
| 6 | The Report · Frank Ibbotson | Station | Station cream #D8D2BE | Filing grey #6E7478 | Redaction #08080A | Blue lamp #3A5AC8 | Frosted glass #B8C4C8 | Corridor green #4A5A4C | duty |
| 7 | The Sluice · Neville Crane | Drawdown | Wet concrete #6A6E6A | Sluice iron #3A3430 | Drowned lantern #3F8A5E | Silt #5A4A33 | Lock water #1A2E2E | Kit orange #D8682A | control |
| 8 | Home · Ruth Marsh, then Theo | Oven to dawn | Oven gold #FFB45A | Nightdress #EDE8DE | Causeway fog #8A97A6 | Ward mint #CFE3DA | Mere black #0A1414 | Dawn pink #F2B8A0 | release |

Rules for these palettes: Stamp red (Home 2) and kit orange (Home 7) are kept below 60% saturation in large areas, so they never compete with hazard red. Medal gold (Home 5) is never used on floors, so it never reads as a rug catch. Home 8's nightdress white must stay cooler than the Sleeper's candle white, because the Walkers are copies of Ruth and must read differently from her body.

### Keyframes

![Home 1, The Unsent: a hall of Wren's letters that never reaches the front door. Paper towers, a river of envelopes, the letterbox burning amber at the end, and a figure of stacked paper waiting (silhouette placeholder; chapter 05 owns enemies).](img/06_home_letterbox.jpg)

![Home 3, Chalk: Edith's oldest dream of falling apart. The bathroom is a jaw of teeth on mint tile, the real bath is drawn in chalk with a red rim, and the mirror at the end has a bite out of its fog.](img/06_home_teeth.jpg)

![Home 5, Six Minutes, the Undertow at stage 5: the living room is under the Mere. Black mirror water, a lamp still lit below the surface, an empty coat standing in the water (mood placeholder), and Marta knee-deep by the torn wall, the Tether still blue-green.](img/06_home_boathouse.jpg)

![Home 4, A Deer on the Road: the hall carpet frays into the Causeway. Snow, sodium lamps, headlamps in the fog, and the Sleeper walking toward them. The Tether has turned brink orange because she is one step from the hazard.](img/06_home_snowroad.jpg)

---

## 7. Lighting moods

**General rules**

| Rule | Value | Why |
|---|---|---|
| Key-to-fill ratio in the dream | 6:1 to 12:1 | Deep shadows for fear, but never pure black on fight floors |
| Fight-floor minimum | Average floor luminance ≥ 3% of the brightest signal | You can always see your feet |
| Hazard contrast | ≥ 3:1 luminance against surround (T-ART-054-3) | Darkness never hides a hazard |
| Practical cap | No practical light or emissive is brighter than the Sleeper on screen | The Sleeper is the brightest warm thing; the readability board shows the stand-in lamp failing this |
| Shadow-casting lights | ≤ 4 realtime per room at Medium (1 key + up to 3 practicals); everything else baked | Budget (section 14) |
| Fog | Height fog in every dream, coloured by the key light, never neutral grey | Fog is the cheapest "not greybox" cue (the earlier visual research) |
| Exposure | Driven per home and dream hour from a table (a Volume blend), not baked into lights | Lets dawn brighten a scene without re-baking |
| Global illumination | **Baked** lightmaps for static geometry + **Adaptive Probe Volumes** for moving things (Sleeper, enemies, floating furniture). No realtime GI on any tier | Canon ruling 6; the Steam Deck must look like the same game |
| Bloom | Threshold just above white, strength low (stand-ins used 0.5–0.9) | Glows read, the image doesn't smear |
| Vignette, grain | Vignette 0.85–0.95 in the dream, 0.45 by day; grain 1–2% | Grain hides banding in dark fog |

**Per-home light keys** (starting values marked [start]; tune in Unity with one URP Volume profile per home and dream hour)

| # | Key light | Fill | Practicals | Fog colour · density [start] | Exposure feel | Dawn transition |
|---|---|---|---|---|---|---|
| 1 | Moon through a tall window, blue #9FB4FF | Ink-blue sky | Desk lamp, the letterbox slot (amber) | #141826 · 0.03 | Low, warm pools | Letters settle; sun through the letterbox |
| 2 | Bar back-light, ale amber | Brass reflections | Optics, bell, a cellar hatch glow | #2A1810 · 0.025 | The warmest dream; dread from the endless rail | Lights go out bottle by bottle |
| 3 | Flat fluorescent mint, overhead | Grey window light | A dying strip-light, chalk dust in beams | #1A221E · 0.04 | Clinical, overexposed whites | Windows finally show morning, not 18:38 |
| 4 | Headlamps from far, white | Sodium lamps #F29A3A | Cat's-eyes, a dashboard glow | #1A2230 · 0.05 | Silhouettes against glare | Fog lifts off the road |
| 5 | Crack light from above the ice, teal-white | Under-ice teal | One gold medal glint, flashbulbs | #0B1A1A · 0.06 | Dark, cold; light comes from the ceiling | The ice cracks open into sky |
| 6 | Strip lights, cream-green | Frosted-glass glow | The dead blue lamp (it lights at dawn) | #2A3230 · 0.02 | Flat and airless | The blue lamp comes on |
| 7 | Black-green lantern glow from below | Wet concrete bounce | Emergency-kit orange torch | #0E1414 · 0.07 | The darkest home | Water goes *out*; grey daylight through the gate |
| 8 | Bakery ovens (gold), then ward strip lights, then dawn | Causeway fog | The bedside lamp, monitors | #22303A → #F2B8A0 | Warm to cold to warm | The game's only full sunrise |

---

## 8. Readability palette

![Readability palette on the key art, with the value check. Gameplay owns these hues at full strength; environments stay below 60% saturation in those hue bands.](img/06_readability.jpg)

| Signal | Colour | Hex | Form (never colour alone) | Source rule |
|---|---|---|---|---|
| Sleeper | Candle white | #FFE9C4 (glow #FFD9A0) | Soft glow 1.0–1.4 m, eyes closed, ovals | Canon; 02 "pale giant Sleeper" |
| Tether, held | Thread blue-green | #5FD3D0 | Thin glowing thread, slight sag, slow ripple | 01: blue-green while the Undertow holds the dreamer |
| Tether, brink | Strain orange | #FF7A2E | Thread tightens, straightens, flickers at 0.5 Hz | 02: Brink state, Tether orange |
| Tether, into a hazard | Hazard red | #FF4F45 | Thread straight and taut | 02 |
| Tether, rested | Gold | #FFC46B | Thread slackens and winds onto Theo's wrist | 01 Rest Beat |
| Hazard | The red | #FF4F45 | Edges, stains and notches, always **hatched** and with a glyph | 02 R4 |
| Catch (rug) | Gold | #FFC46B | **Dotted** outline | 02 |
| Wall bump | Grey | #8C8C8C | Short tick | 02 |
| Enemy tell | Tell amber | #FFA23A | Glow on the striking part + amber timer arc + edge chevron | 02 §6.4 |
| Parry window | White | #FFFFFF | Ring segment and flash (≤ 1 a second) | 02 |
| Ghost-lite | Chalk blue-white | #B8C8E0 | 1–2 px lines drawn over everything, no fill | 02 ghost-lite |
| Lucidity | Lucid lavender | #CDB8FF | Diamonds (HUD) and the ID-band window (world) | 02 §10 |
| Theo | Skin #E9B99A, flannel #3B5A7A | n/a | Never emissive, lit only by the world | this chapter |

**Rules**

1. **Ranking in greyscale:** the Sleeper, then the Tether, then active tells, then hazards, are the brightest four things in any fight frame. Check this with a greyscale capture of every fight room (chapter 04 step 6).
2. **Enemies are dark until they warn.** Idle enemies are silhouettes with low-saturation detail, and they light up only to telegraph.
3. **Tell amber vs brink orange** are close in hue. They are told apart by *where* they are: amber is always on an enemy body or the HUD ring, orange only ever on the thread. Colour-blind presets swap the brink state to a dashed thread.
4. **Colour-blind presets** (deuteranopia, protanopia, tritanopia; chapter 02 owns the switch). Hazard red becomes magenta #E040A0, the held Tether becomes pale blue #8EC8FF, and tell amber becomes yellow #FFE04A. Forms stay the same.
5. **Reserved hues in environments:** no environment emissive uses the Sleeper's candle white, the Tether's blue-green or Lucidity's lavender at more than 60% saturation. This is why the stand-in hearth and bath glows were desaturated.

---

## 9. Materials and textures

![Material board. Top: the real house, physically plausible. Bottom: the dream, with the same shaders pushed wetter, softer and sagging.](img/06_material_board.jpg)

### What is realistic and what is stylised

| Realistic (PBR, scanned or procedural) | Stylised (simplified form, realistic material) | Purely stylised (shader-made) |
|---|---|---|
| Floors, walls, wallpaper, tiles, fabrics, wood, metal, glass, water | Characters (Sleepers, Walkers), enemies, Theo's hands, dream architecture shapes | Ghost-lite lines, Tether, tells, HUD, Peek drain, stains (decal shader), fog shapes |

The look is **realistic surfaces on simplified forms**. A wardrobe has real wood grain on a shape that's 3.8 m tall and leaning, and a Sleeper has real cotton on a body with no fingers modelled.

### Material rules

| Rule | Value |
|---|---|
| Texel density, house | 512 px/m (1024 px/m for surfaces inside 1 m of the camera's usual path; floors stay 512) |
| Texel density, dream architecture | 256–512 px/m. It's ×2 scale and mostly in fog |
| Texel density, hands and weapons | 2048 px for the hands set, 1024 per weapon |
| Texture sizes | 2K maximum for environment sets, 1K standard, 512 for small props. BC7 (albedo, ORM), BC5 (normals); see the Unity import table in 13.2 |
| Wetness (dream) | One shared "wet" parameter on the master material: roughness × 0.6, albedo × 0.75, plus a puddle mask by height |
| Stains | Decals from a 12-stain atlas (procedural, tide-ringed) plus a drip-streak atlas; placed by script toward hazards |
| De-tiling | Every tiling texture uses stochastic or hex de-tiling, plus a macro variation map |
| Palette remap | Every imported asset (CC0, packs and **code-built characters**) passes a home-palette LUT check, so mixed sources sit in one world |
| Emissive | Only signals, practicals and the Sleeper. Nothing else glows |

### Procedural vs CC0, per surface

| Surface | Source | Notes |
|---|---|---|
| Wallpaper patterns | **Procedural** (shader: stripe, damask, flower and diamond; colours from the palette) | Infinite variety per home; matches the stand-ins |
| Plaster, paint, wood floors, tiles, fabrics | **CC0 scans** (ambientCG, Poly Haven), free Megascans (Fab Standard License) | De-tiled, palette-remapped |
| Stains, drips, tide lines | **Procedural** decals and a world-space shader | Must obey gravity and the hazard rule |
| Paper (letters, envelopes, ledgers, reports) | **Procedural** texture atlas with real handwriting scans we make ourselves | Handwriting is story (01: Wren's letters), so we own it |
| Water | **Shader Graph**: reflection probes (planar pass at High/Ultra), thin-film sheen, ripple normals, depth darkening | One water material, per-home tint |
| Teeth, enamel | Clearcoat PBR, procedural | |
| Dream architecture geometry | **Procedural kit** (P072): stretch, sag, lean, bow and float as vertex functions on modular pieces snapped to the 1.6 m dream grid | Our unique silhouette (chapter 10 risk R03). Never generated |
| Furniture and props | Kenney (CC0), Quaternius (CC0), Poly Haven models (CC0), free Megascans, paid packs (B+) | One hero prop per home made in Blender or bought to match |
| Characters, enemies, bosses | **Code-built** in the Blender generator plus CC0 bases, detailed in Blender (section 13.3) | Theo's viewmodel hands are the exception: built by hand |

### Shader list (art requirements; chapter 07 owns the implementation in URP)

All of these are **URP Shader Graph** shaders or URP Renderer Features. There is one master surface graph (`SW_Surface`) instead of URP Lit, so the wet parameter, stain receiver and palette tint behave the same on every asset, whatever its source.

1. **Master surface** (`SW_Surface`, Shader Graph, Lit target) with a wet parameter, URP decal receiving, palette tint and dream-deform vertex functions. Reads glTF-style **ORM** (R occlusion, G roughness, B metallic), which is also what Blender and glTF exports use.
2. **Dream deform**: stretch, sag, lean and bow on vertices, driven by per-object parameters and a slow breathing time. Presentation only (canon: rules never read it).
3. **Water**: mirror reflections, depth darkening to Mere black, ripples where drips land.
4. **Ghost-lite lines**: screen-space-width lines in a Renderer Feature drawn after transparents, chalk colour, with a soft flicker at 0.2 Hz.
5. **Tether**: an emissive ribbon with a pulse that travels from Theo to the Sleeper, and colour by state.
6. **Tell glow**: a fresnel plus emissive ramp on the enemy's tagged striking part.
7. **Undertow creep**: a full-screen Renderer Feature pass, the damp mask (section 12).
8. **Paper**: two-sided, translucent backlight, curl in the vertex shader.

---

## 10. Characters and the viewmodel

### The Sleeper

- **Body:** realistic proportions for each dreamer (a 12-year-old, an 84-year-old, a 51-year-old man), simplified to soft forms. No modelled fingers in the dream: mitten-hands and closed eyes. Nightclothes are each dreamer's own (01).
- **Glow:** candle white #FFE9C4, emissive 0.2–0.3 with a 1.0–1.4 m soft light. It is the only warm white in a dream.
- **Pose language:** head bowed, arms loose, slow steps, feet bare. At Brink one arm dangles (02).
- **In the day** the same person appears awake, realistic, in daylight, never glowing.
- **Source (v1.2):** **code-built** in the Blender generator from a front/side reference sheet per dreamer (an MPFB CC0 body where a realistic base helps), detailed in Blender (section 13.3), imported as a **Humanoid** rig so chapter 11's shared sleepwalk and push library plays on every body. The dream version gets mitten hands and closed eyes in Blender; the day version keeps fingers and open eyes. Clip fallback: the Quaternius Universal Animation Library (CC0). Meshy's free plan is optional for look tests only (CC BY).
- **Cast (ch01):** Wren Ashby 12, Mo Pike 63, Edith Saltonstall 84, Gordon Dace 51, Marta Kowal 38, Sgt Frank Ibbotson 58, Neville Crane 44, Ruth Marsh 41, and in Ward 3 Theo's own body, 12. The **Walkers** in Home 8 are copies of Ruth in white nightdresses, kept cooler-white than her Sleeper glow.

### Nightmares (art rules for chapter 05)

1. Start from a real object in the dreamer's real house (01 and 04 list them). Chapter 05 owns which enemies exist; chapter 11 owns how they move.
2. Add **one** wrong proportion or property. Keep the rest true.
3. Sharp only at the striking part, and that part carries the amber tell.
4. Idle colour: the home palette's darkest two values. No reserved hues.
5. Materials: the real object's material, wet.
6. Distinct flat-black silhouette at 8 m (T-ART-056-1). Reads "unsettling, not goofy" with 4 of 5 testers (T-ART-056-2).
7. Death and dispersal: back into the Undertow (it collapses into water, ink or paper; section 12). No gore.
8. **Modelled true, then broken on purpose.** Model the clean household object in Blender (or start from a CC0 model); the one wrong property (legs, height, emptiness) is added deliberately so the silhouette is ours (section 13.3).

### Theo's hands (the viewmodel)

| Item | Decision |
|---|---|
| Style | Small, rounded, slightly soft child hands. Realistic skin shading with a subtle subsurface (Shader Graph wrap lighting; URP has no true SSS), simplified knuckles, short nails. **Built by hand in Blender, not from the body generator**: they are on screen every second and must age on cue |
| Ageing (01) | Homes 1–3 age 9, Homes 4–5 age 10, Homes 6–7 age 11, Home 8 age 12. Hand length [start] 14.5 → 15.2 → 16.0 → 16.8 cm; knuckles get more defined; the sleeve cuff rides up as he grows |
| Sleeve | Blue flannel pyjama #3B5A7A with a cream check, a soft rolled cuff. It never changes, because it's what he wore in hospital |
| Wrist | A white hospital ID band (Ward 3, Bed 4). Its window glows lavender per Lucidity pip. **Gold threads wound above the band, one per rested home** (01). By Home 8 the wrist holds seven |
| Light | Never emissive. Lit by the world plus a faint camera-attached fill (≤ 5% of key) so they never go fully black |
| Handedness | Tether in the left hand, weapon in the right (chapter 02's mockups). A setting mirrors it. The key art shows the default. Hand poses and swings are chapter 11's |
| Field of view | Chapter 02 sets 90° horizontal for the world. Hands and weapons render with a separate **viewmodel FOV of 70°** (a URP Render Objects pass with its own FOV on a Viewmodel layer), so they don't distort at the edges |
| Screen share | Hands and weapon fill ≤ 18% of the frame at rest, ≤ 30% mid-swing |

### Dream weapons (look notes for 02's list)

Each weapon is a **real object from the dreamer's house**, made heroic only by how Theo holds it. Real materials, wet in the dream, no glow except the tell-free light of the bedside lamp.

| Weapon (02) | Look |
|---|---|
| Hockey stick (Theo's own) | Scuffed wood, navy grip tape, a gold band; the one object that is dry in every dream |
| Drinks tray (The Heron) | Dented chrome, wet rings from old glasses, a beer-mat stuck to the underside |
| Reading lamp on its flex (Edith's) | A real warm practical; its light is the only practical Theo carries, capped below the Sleeper's brightness |
| Tyre iron (Dace Motors) | Black iron, worn bright at the socket, road grit in the cross |
| Mooring rope (Wharf House quay) | Blue nylon gone grey, a frayed eye splice, wet and heavy |
| Police whistle (Frank's) | Chromed brass on a worn leather lanyard; frost breath when blown |
| Engineer's steel rule (Neville's) | A long steel rule, etched markings, one bent corner |

---

## 11. UI, HUD and typography

![HUD and typography: chapter 02's HUD drawn in this chapter's style over the Home 5 keyframe, with the type system, UI colours and icon set.](img/06_hud_type.jpg)

**Look rules**

1. **Chalk and mono.** HUD lines are 2 px chalk-white (#E8E2D4) on nothing. No panels, no boxes, no bevels. Where a backing is needed for legibility, use a soft 70% #0E0F14 blur behind the text, not a box.
2. **Four signal colours in the HUD only:** hazard red, gold, tell amber and Lucidity lavender (plus white for parry). Everything else is ink or dim.
3. **Motion:** fade in 0.25 s, fade out 0.6 s, nothing slides or bounces. The home title fades after 4 s.
4. **Scale:** every HUD text is ≥ 18 px at 1080p (02); UI scale 75–150%.
5. **Diegetic first.** The Tether, the ID band, the gold threads and ghost-lite carry information in the world. The screen HUD repeats only what must be read in combat.
6. **Menus** are pages from the town: paper, a typed form for settings, Wren's handwriting for the journal. The pause menu dims the dream to Peek-style lines behind it.

**Type system** (all fonts SIL Open Font License, fine to ship and embed)

| Role | Font | Sizes at 1080p | Use |
|---|---|---|---|
| Display | **Gloock** | 48–96 px | Title, home names, chapter cards, the Rest Beat line |
| Interface | **Instrument Sans** (Regular, Bold) | 18–28 px | Menus, objectives, subtitles, captions |
| Data | **DM Mono** | 18–22 px, capitals, +4% tracking | Clock, outcome tag, prompts ("[F] ANCHOR"), debug |
| Notes | **Nothing You Could Do** | 26–36 px | Theo's own notes in the Waking Hour plan sheet only |
| Whispers | **Instrument Serif Italic** | 24–34 px, chalk blue-white | Dreamers' thoughts written into the dream (01's murmur lines) |

**Icons:** 36 px grid, 2 px chalk line, round caps, no fills. Colour only when the meaning is a signal (red stairs = hazard; blue-green thread = Tether).

---

## 12. VFX language

Effects follow the same grammar: **paper, ink, water, light**. No fire-and-sparks fantasy effects, no generic magic swirls.

| Event | Effect | Colour | Budget [start] |
|---|---|---|---|
| Hit landed on Theo | Ink-and-water splash on the screen edge in the hit's direction; a short damp bloom | Undertow brown-black | 1 screen decal, 40 particles |
| Push (body moves) | The Sleeper's glow smears along the path for 0.3 s; chalk footprints on the ghost-lite floor | Candle white, chalk | 6 decals |
| Parry | A white ring flash at the Lull ring (≤ 1 a second, photosensitivity-safe), the enemy's tell snuffs out | White | 1 sprite |
| Enemy tell | Amber glow ramps up on the striking part over the wind-up; amber slam ring or grab line on the floor | Tell amber | 1 decal, 0 particles |
| Enemy spawn ("rift") | A damp stain blooms on a wall or the floor, then opens like a wet page; the enemy steps out | Undertow | 1 decal, 60 particles |
| Enemy death | Collapses into its material: paper scatters (Home 1), coins and receipts (2), chalk dust (3), fog (4), water (5), black ink (6), silt (7), ash (8) | Home palette | ≤ 150 particles |
| Steer (Lucidity) | The Tether pulls bright, a lavender ripple runs along it | Lavender over blue-green | Shader only |
| Anchor | A ring of dry floor appears under the Sleeper; water draws back | Gold dotted edge | 1 decal |
| Hush | Sound drops; frozen enemies' tells turn grey; dust stops mid-air | Lavender tint | Time-scale on particles |
| Call | Chalk footprints lead from the Sleeper to Theo | Chalk | 6 decals |
| Peek (eyes shut) | The dream drains to 10% saturation and slows to 40%; the full real house appears as chalk lines; eyelid vignette top and bottom | Chalk | Post effect |
| Undertow creep | Damp stains grow in from the screen corners as Nerve falls; tide-ring edges | Undertow | Post mask |
| Stir rises | One pip of the Stir meter fills (ch02/ch03): the Sleeper's glow flickers once and the ceiling-lamp chalk line in the ghost house sways | Candle white | Shader only |
| Surfacing | Dream lights dim and pulse slowly (0.3 Hz), colour drains 30% | n/a | Post |
| Rest Beat | The Tether warms from blue-green to gold, slackens, and winds onto Theo's wrist; water drains from the floor down to the tide lines | Gold | Shader + decal fade |
| Dawn | Light floods from the windows; fog lifts from the top; floating objects settle | Home dawn colour | Exposure table |

**Photosensitivity:** no full-screen flash, ≤ 3 flashes a second anywhere, and a reduced-flash option that replaces flashes with outline pulses.

**Unity notes:** particles are the built-in Particle System by default (CPU, cheap at our counts, works headless-free in tests); VFX Graph only for the paper and snow storms on High/Ultra, with a Particle System fallback on Low/Medium, since VFX Graph needs compute and costs more on the Steam Deck. Decals are URP Decal Projectors (DBuffer on Medium and up, screen-space on Low).

---

## 13. Asset pipeline (art side)

### 13.1 Sources and licences

| Source | Supplies | Licence | Use |
|---|---|---|---|
| **Poly Haven** | Textures, HDRIs, photoreal props | CC0 | Yes. Download by hand or through the official API, never scrape |
| **ambientCG** | PBR textures (wood, plaster, tile, metal, fabric) | CC0 | Yes. Primary texture source |
| **Kenney** | Furniture and interior kits, UI bits | CC0 | Yes, as blockout and background props, re-materialed |
| **Quaternius** | Characters, animals, the Universal Animation Library (120+ clips, one rig) | CC0 (free tiers) | Yes. Use the free CC0 files, not the paid source tiers |
| **Character generator** (ours, `characters/src/`) | Skeletons, bodies and base clips for every person-shaped character | Our own code and output | **Yes: the primary character source** (canon ruling 9). Log the generator commit per asset |
| **MakeHuman / MPFB core assets** | Base human bodies | Core assets CC0 (code is GPL/AGPL, which we don't ship) | Yes: realistic bases for dreamers, bound to the generator's skeleton |
| **Meshy** (free plan only) | Optional look tests or a one-off prop | Free plan: **CC BY 4.0** (credit "Model created with Meshy", output public); no paid plan (ruling 9) | Optional, never on the critical path; credit in the game and the ledger |
| **Free Megascans on Fab** | Photoreal surfaces and props | Fab Standard License (commercial use, no redistribution) | Yes in the game, **not** in a public repo. Keep them in the private asset bucket (09 LFS note) |
| **Paid packs** (B+) | 4–8 interior, prop or creature packs | Each EULA; Unity Asset Store packs use the Asset Store EULA (fine for a Unity game, no source redistribution) | The Unity switch removes v1.0's worry about Unity-only EULAs. Still no raw pack files in a public repo |
| Mixamo | Rigged humans and animations | Free for use in games, but raw files can't be redistributed | **Not used**: the generator, Quaternius and chapter 11 cover motion. If ever used, raw files stay out of the public repo |
| ShareTextures | Textures | "Custom CC0" with redistribution limits | **Do not use** |

Every file gets a row in the licence ledger (ID, source URL, author, licence, date; for generator output the commit; for Meshy free output the task id and its CC BY credit). CI fails on any gap (10: QG-15).

### Workflow per home (fits chapter 10's 18 art and audio days per home)

| Step | Output | Days [start] |
|---|---|---|
| 1. Palette and light key | The colour script entry, a LUT and a lighting rig preset | 1 |
| 2. Day dressing | Furnished real house from CC0 and Megascans, palette-checked | 3 |
| 3. Dream kit pass | Procedural kit (P072) applied: stretch, sag, float and fold, with registration kept | 3 |
| 4. Hero props and material swap | The home's fear material (letters, ledger, chalk...) and 1–2 hero props | 3 |
| 5. Undertow pass | Stains toward hazards, drips, water levels for each night | 1.5 |
| 6. Characters | The dreamer's Sleeper, Walkers and the home's enemy variants from the character generator (with 05 and 11). In the v1.1 roadmap this step moved to the batch phases P079a and P126a, so the per-home art pass is 3 days shorter | (3, in P079a/P126a) |
| 7. Lighting and grade | Final lights, fog and exposure table, dawn | 2 |
| 8. Readability captures | Greyscale, blur, colour-blind and silhouette checks; art checklist (section 16) | 1 |
| 9. Performance | LODs, occlusion culling bake, draw-call (Frame Debugger) and VRAM (Memory Profiler) check | 0.5 |

**Tools:** Blender (the character generator, modelling, retopology, rigging checks), Unity Shader Graph for procedural surfaces, Material Maker (free) for baked procedural textures, Krita for decals and handwriting. FBX into Unity for rigged meshes; glTF through glTFast for static props where that is simpler.

**Naming:** `H{n}_{room}_{object}_{variant}` (for example `H1_bedroom_wardrobe_dream`), with textures suffixed `_A` albedo, `_N` normal, `_ORM` and `_E` emissive. Materials are `M_` + the asset name; characters are `CH_{name}_{day|dream}` (for example `CH_Wren_dream`). Folders: `Assets/Art/H{n}/{Models,Textures,Materials,Prefabs}`, `Assets/Art/Characters/{name}`, `Assets/Art/Shared`.

### 13.2 Unity import and material settings

Import is automatic: an `AssetPostprocessor` applies these presets by folder and suffix (10b P011), so nobody sets them by hand.

| Asset | Setting | Value | Why |
|---|---|---|---|
| Albedo `_A` | sRGB, compression | sRGB on; **BC7** (Windows platform override); max 2K env / 1K standard / 512 props; mipmaps + **mipmap streaming** on; aniso 4 | BC7 keeps the subtle wallpaper gradients that DXT1 bands |
| ORM `_ORM` | sRGB, compression | sRGB **off**; **BC7**; packed R occlusion, G roughness, B metallic | Matches `SW_Surface`, glTF and Blender exports |
| Normal `_N` | Type, compression | Texture Type **Normal map**; **BC5**; OpenGL (+Y) convention, as Blender exports | Two-channel normals compress best in BC5 |
| Emissive `_E` | sRGB, compression | sRGB on, BC7, 1K max | Only signals, practicals and the Sleeper glow (section 9) |
| Decal atlases | Compression | BC7 with alpha; 2K | Stains and drips need soft alpha |
| UI and fonts | Compression | Uncompressed or BC7; TextMeshPro SDF font assets | Text must stay sharp at 200 % scale |
| Static meshes | Model | Scale factor 1 (1 unit = 1 m), Read/Write **off**, mesh compression **Off**, **Generate Lightmap UVs** on unless UV2 is authored, import cameras/lights off, materials **remapped** to project materials (no embedded ones) | Baked lighting needs clean UV2; embedded materials break the palette pass |
| Characters (generator and others) | Rig | **Humanoid** with a project Avatar for people (all Sleepers, Walkers, Ruth, Theo's body); **Generic** for household-object enemies (the Wardrobe, Unpaid Bills); root motion **off** for Sleepers (rules drive position) | Chapter 11's clip library retargets across all Humanoid bodies |
| Animation clips | Compression | Optimal, errors 0.5 / 0.5 / 0.5; loop pose checked on cycles | Saves memory without foot pop |
| LODs | LOD Group | Screen-relative heights 0.30 / 0.10 / 0.03, cross-fade off (dither on High+) | Matches section 14 |
| Addressables | Groups | One group **per home** (its textures, meshes and audio banks are loaded with the home and released after), one **Shared** group (Theo, UI, Undertow, VFX), local only (no remote content) | Keeps texture memory ≤ 900 MB per home on Medium (section 14) |

**Quality tiers** (canon ruling 6) as URP Asset + Renderer pairs: **Low** (Steam Deck 800p/40: no realtime shadows beyond the key, shadow map 1K, screen-space decals, render scale 0.85 with upscaling), **Medium** (GTX 1060 1080p/60, the art target), **High** (RTX 3070 1440p/60: planar water, VFX Graph storms, soft shadows), **Ultra** (higher shadow resolution and fog samples). Art is approved on **Medium**; every home also gets a Low capture on Deck before its art checklist (section 16) counts.

### 13.3 Code-built characters: making the generator's bodies look like Soft Ruin

**Canon ruling 9 (v1.2).** No paid Meshy. Characters are **code-built in Blender** by the generator in `/mnt/project-files/sleepwalker/characters/src/`
(chapter 11 §11.1: a shared skeleton with Unity Humanoid bone names, parametric bodies, base clips, FBX and GLB export), with CC0 bases
(MakeHuman/MPFB core assets) and CC0 clips (Quaternius). Meshy's free plan is optional; its output is **CC BY 4.0** (credit "Model created with Meshy",
and the output is public), and nothing on the critical path depends on it.

**What the generator is for.** The eight dreamers (dream and day versions), the Walkers, Theo's body in Ward 3 and Theo aged nine in the car, the household
kit and the person-shaped enemies (chapter 05). Household-object enemies and bosses are modelled in Blender from the real object. **What it is not for:**
rooms and dream architecture (the procedural kit owns the silhouette), Theo's hands (hand-built), tiling surfaces (CC0 scans), and anything that must
look like a real, named person.

**The pipeline, one character** (10b P011a proves it; P056, P079a and P126a use it):

| Step | Tool | Rule |
|---|---|---|
| 1. Reference sheet | Krita (our own drawing or a blockout render) | Front and side views in the home palette, proportions from the table below. One sheet style per home: it is the main lever for consistency |
| 2. Build the base | Blender generator (`cast.py`, `build.py`) | One function per character, proportions as parameters; realistic people may start from an MPFB core-asset body bound to the shared skeleton. Pick by flat-black silhouette at thumbnail size first |
| 3. Detail | Blender | Sculpt and retopologise over the base to the section 14 budget (Sleeper 25k, small enemy 4–8k, large 20–35k); simplify: no modelled fingers on dream Sleepers (mittens), eyes closed, no fine wrinkles |
| 4. Surface | Blender + `SW_Surface` | Real materials (cotton, wool, oak, enamel) come from our CC0 scans; bake normals from the sculpt; pack ORM. Desaturate to the home palette and check it under the LUT |
| 5. Add the wrong property | Blender | For enemies: the one wrong proportion (legs, height, emptiness, teeth) is a generator parameter or modelled by hand, sharp only on the striking part, tagged for the tell glow |
| 6. Rig | Generator skeleton for people; hand rig for objects | Humanoid bone naming; weights checked at the shoulders and hips, where sleepwalk poses bend most |
| 7. Import and test | Unity | Import validator (P011a), Humanoid Avatar valid, chapter 11 clips play, flat-black silhouette at 8 m (enemies) and 12 m through ghost-lite (Sleepers) |

If Meshy's free plan is used for a look test, the same rules hold: our own reference sheet, never an artist, film or game named in a prompt, never a photo
of a real person as a reference.

**Consistency rules** (the checklist item 11 in section 16 scores these):

1. **One reference sheet set per home**, drawn before any modelling, with the home palette on it. Every character in that home is built from sheets in the same style.
2. **Shared proportions.** Sleepers are real proportions simplified to ovals and a tapered column (section 5); head size, hand mitten size and eye treatment are the same across all eight. In the generator these are shared parameters.
3. **Same surface rules as everything else:** `SW_Surface`, the wet parameter, palette LUT, no emissive except the Sleeper glow and tells.
4. **Silhouette before detail.** A base that fails the flat-black test is re-parameterised in `cast.py`, not repainted.
5. **Rule of one** for enemies (section 3) is a deliberate parameter or a hand-modelled change, never left to chance.
6. **Line-up check** after every batch: all Sleepers side by side in greyscale (10b T-ART-079a-2). Anyone who reads as from "another game" is redone.

**Licence and disclosure.**

- The generator is our own code and its output is ours; record the generator commit in each ledger row. MPFB core assets and Quaternius clips are CC0.
- Optional Meshy free-plan output is **CC BY 4.0**: usable commercially with the credit "Model created with Meshy" in the game's credits and the ledger, and public. Use it only where losing it costs nothing.
- **Steam AI disclosure** is needed only if AI-generated content ships (for example a Meshy free-plan prop). With the code-built pipeline the default is none; confirm in the Steamworks content survey at G3.
- Re-check MPFB, Quaternius and (if used) Meshy terms before G2 and before launch. Terms change.

### What an artist would add if the budget allows

| Option (10) | What it buys for the look | Priority |
|---|---|---|
| **B+ key art** (recommended) | One painted capsule and hero image that sets the target, from the key-art composition above | 1 |
| Concept painter, 8–10 pieces (C) | One finished keyframe per home, done before step 3, to lock each home's mood | 2 |
| Character artist | Polish passes on the code-built bodies (faces, hands, cloth) and the bosses; the generator covers the base bodies | 3 |
| Animator | Hand-keyed tells, the Walkers and Ruth's recognition scene, on top of chapter 11's library | 4 |
| Hand-made handwriting and paper | Wren's 156 letters and Edith's diary, written by a person (cheap, and big for the story) | Do it anyway |

---

## 14. LOD and budgets

Targets from canon and chapters 07, 09 and 10: **GTX 1060 6 GB, 1080p, Medium, p99 ≤ 16.7 ms; draw calls ≤ 2,000; VRAM ≤ 3.5 GB; a kit room ≤ 300 draw calls.** Chapter 07 owns the URP renderer and may revise these numbers. Draw calls are counted as URP batches in the Frame Debugger; the SRP Batcher and GPU Resident Drawer (Unity 6) are on, so repeated props cost little.

### Per frame (Medium, 1080p)

| Item | Budget |
|---|---|
| Visible triangles | ≤ 1.2 M (Low ≤ 0.8 M, High ≤ 2.5 M) |
| Draw calls | ≤ 2,000 (aim for 1,200 to leave headroom) |
| Shadow-casting lights | ≤ 4 realtime (1 key + 3 point or spot at 1K maps; Low: key only); all other light baked |
| Non-shadow lights | ≤ 24 |
| Particles alive | ≤ 6,000 (paper and snow homes; Low ≤ 2,500) |
| Decals | ≤ 120 |
| Transparent overdraw | ≤ 3 layers over 25% of the screen |
| Post | URP Volume: bloom, Neutral tone map, LUT, vignette, film grain; ghost-lite and creep as Renderer Features |

### Per home

| Item | Budget |
|---|---|
| Unique props | 80–140 (real house 60–90, dream-only 20–50) |
| Hero props | 1–2 per home (made or bought) |
| Unique materials | ≤ 60 |
| Texture memory | ≤ 900 MB per home at Medium (one Addressables group, mipmap streaming), ≤ 600 MB at Low, ≤ 1.6 GB at High |
| Characters | 1 Sleeper (ch02 keeps the two-Sleeper rule dormant: no home uses it), ≤ 8 enemies on screen; Home 8 adds up to 6 Walkers (shared mesh, instanced) |

### Per asset

| Asset | LOD0 triangles | LODs | Notes |
|---|---|---|---|
| Theo's hands + sleeve | 18 k | None (always close) | 2K texture set |
| Weapon | 3–6 k | None | 1K |
| Sleeper (code-built, detailed) | 25 k | 3 (25k / 10k / 3k) | Readable through ghost-lite at 12 m (T-ART-056-3); ≤ 2 materials, one 2K set |
| Enemy, small | 4–8 k | 2 | Swarms are instanced |
| Enemy, large / boss | 20–35 k | 3 | Bosses up to 50k at LOD0 if alone on screen |
| Furniture | 1–8 k | 2–3 | Screen-size switches at 30% / 10% / 3% |
| Small props | 100–1,500 | 1–2 | Instanced where repeated |
| Kit wall piece | 200–2,000 (subdivided for deform) | 2 | Deform needs vertices: subdivide only where it bends |

**LOD rules:** switch by screen size, not distance. Dream geometry keeps its silhouette in every LOD, because the bend is the art. Use impostors only for exterior views (the Mere, the town through windows).

---

## 15. Do and don't

| Do | Don't |
|---|---|
| Start every dream room from the real room's plan and keep the fight floor registered | Invent a dream space the player can't map back to the house |
| Give each uncanny object exactly one wrong property | Stack teeth, eyes and legs on one prop |
| Make the Undertow wet, stained and downward | Use purple smoke, green slime or glowing runes |
| Keep the Sleeper the brightest warm thing on screen | Let a lamp, a fire or an effect out-shine her |
| Keep enemies dark until they warn, then light only the striking part | Make enemies glow all the time |
| Use red only for "the real house can hurt" | Use red for decoration, blood or UI flourish |
| Hatch hazards and dot rugs, so colour is never alone | Rely on red vs gold alone |
| Light with small warm practicals in big cold dark | Light evenly; flat light kills the house |
| Grade each home to its palette, with fog coloured by the key | Use neutral grey fog |
| Use real, wet, scanned materials on simplified forms | Mix photoreal props with flat low-poly props in one frame without a palette remap |
| Age Theo's hands across the campaign and wind the gold threads on | Swap hand models without the story beat |
| Keep camera roll at zero; lean the world, not the view | Tilt the camera for "dream" effect (02 bans roll) |
| Check every fight room in greyscale, blur and colour-blind views | Ship a room that only reads in full colour |
| Log every asset in the ledger | Use Mixamo or ShareTextures files, or anything without a licence |
| Make the horror domestic and the grief visible | Use gore, body horror or jump-scare faces |
| Keep everything original | Imitate any named living artist, film or game |

---

## 16. Art review checklist (chapter 10's art-checklist gate)

Score each item 0 or 1 on a capture sweep of the home. **v1.1: eleven items; pass at 9 or more** (8 of 10 in v1.0), and items 1–3 are mandatory.

1. In greyscale, the Sleeper, Tether, active tells and hazards are the four brightest elements in every fight frame.
2. Every real hazard has a dream hazard echo and a ghost-lite edge with ≥ 3:1 contrast.
3. Every enemy is named from a flat-black silhouette at 8 m.
4. Every dream object can be traced to its real object in the Waking Hour.
5. The home palette holds: no off-palette colour above 10% of any frame, and reserved hues stay below 60% saturation in the environment.
6. The Undertow stages are visible and point toward hazards; tide lines persist after rest.
7. No practical light out-shines the Sleeper.
8. Day and night of the same room are recognisable side by side (the split test, as in section 2).
9. No repeated hero prop twice in one frame (T-ART-055-2); no visible texture tiling at 2 m.
10. Performance: draw calls, VRAM and frame time within section 14 on min spec, and the Low tier holds 40 fps on Steam Deck.
11. Character consistency: every code-built character passes the section 13.3 rules (line-up, silhouette, palette, rule of one) and has its ledger row.

---

## 17. Image index

| Image | What it shows |
|---|---|
| `06_key_art.png` | The core moment: Theo's hands, the Tether, the Sleeper drifting to the real stairs, and the Wardrobe's amber tell |
| `06_real_vs_dream.png` | The same camera split between day and dream, with the six transformations listed |
| `06_room_day.png`, `06_room_night.png` | The before/after pair at full frame |
| `06_home_letterbox.png` | Home 1 keyframe: letters |
| `06_home_teeth.png` | Home 3 keyframe: teeth and tile |
| `06_home_boathouse.png` | Home 5 keyframe: the Undertow at stage 5 |
| `06_home_snowroad.png` | Home 4 keyframe: the road, and the Tether at the brink |
| `06_colour_script.png` | Light keys, palettes and the temperature curve for all eight homes |
| `06_material_board.png` | Real vs dream materials |
| `06_readability.png` | Signal palette on the key art, with a greyscale value check |
| `06_hud_type.png` | HUD look, type system and icons, over the Home 5 *Six Minutes* keyframe (re-rendered in v1.1) |
| `06_shape_language.png` | Architecture, Undertow and character shapes |

Render sources: `/home/user/render/scenes/06_*.js` (three.js, shared harness) and `/home/user/render/boards/*.py` (PIL); the v1.1 HUD board is `/home/user/render/work06/hud_v11.py`. Chapter 06b replaces these stand-ins with in-engine Unity frames as they exist.

---

## Decisions made

1. The look is **Soft Ruin**: a true house bent by the dream through stretch, sag, lean, bow, float, wrong views and indoor weather. It is never replaced by an invented hellscape.
2. **Day is plausible realism** (golden hour, true scale, CC0 PBR). **Night is the same house** at ×2 footprint and ×2–5 height, with no ceiling, water on the floor and a home grade.
3. The Undertow has **one visual grammar in every home**: five stages (damp, stain, drip, pool, flood). It always runs downward, points at hazards and leaves tide lines that persist.
4. **Shape rules:** rectangles bend; Sleepers are ovals; nightmares are domestic objects with one wrong property, sharp only at the striking part; Theo is round.
5. **Eight home palettes** (six hex colours each), a light key per home and a warm → cold → warm temperature curve with Home 7 coldest and Home 8 ending at dawn.
6. **Signal palette:** Sleeper candle white #FFE9C4; Tether blue-green #5FD3D0 (held), orange #FF7A2E (brink), red (hazard), gold #FFC46B (rested); hazard red #FF4F45 hatched; catch gold dotted; tell amber #FFA23A; parry white; ghost-lite chalk #B8C8E0; Lucidity lavender #CDB8FF. Environments stay below 60% saturation in those hues.
7. **Lighting rules:** practicals never out-shine the Sleeper; hazards ≥ 3:1; ≤ 4 shadow casters; fog coloured by the key light; exposure from a table.
8. **Realistic materials on simplified forms**, with one URP Shader Graph master material (`SW_Surface`, ORM-packed) that has a wet parameter, decal receiving and dream-deform vertex functions.
9. **Theo's viewmodel:** child hands that age 9 → 12, a flannel sleeve, a hospital ID band with a lavender Lucidity window, gold threads wound per rested home, never emissive, viewmodel FOV 70°.
10. **HUD look:** chalk lines, mono capitals, no boxes. Fonts are Gloock, Instrument Sans, DM Mono, Nothing You Could Do and Instrument Serif Italic (all OFL).
11. **VFX** use paper, ink, water and light only. Enemies die back into their material. Photosensitivity limits apply.
12. **Sources:** Poly Haven, ambientCG, Kenney, Quaternius, MPFB core (CC0), free Megascans (Fab Standard License, kept out of the public repo), Asset Store packs, and **code-built characters** from the Blender generator (canon ruling 9); Meshy only on the free plan for optional tests, with CC BY credit. ShareTextures is banned; Mixamo is not used. Every asset goes in the ledger.
13. **Budgets:** ≤ 1.2 M triangles, ≤ 2,000 draw calls, ≤ 3.5 GB VRAM, ≤ 4 realtime shadow casters at Medium; Low tier for the Steam Deck; per-home and per-asset budgets in section 14.
14. An eleven-item **art review checklist** (pass at 9) defines chapter 10's art gate.
15. **Unity pipeline (v1.1):** import presets applied by script (BC7 albedo/ORM, BC5 normals, mipmap streaming, Humanoid rigs for people), one Addressables group per home, baked lightmaps + Adaptive Probe Volumes on every tier, URP Neutral tone map + per-home LUT.
16. **Character rules (v1.2):** code-built bases from our own reference sheets, detailed to budget, our CC0 surfaces where a real material exists, the wrong property added on purpose, no paid generation; Steam AI disclosure only if AI content ships.

## Open questions

| # | Question | Owner | Recommendation |
|---|---|---|---|
| 1 | ~~Home list and order~~ **Closed** by canon ruling 1: chapter 01 owns it, and chapters 02 and 04 now use ch01's cast (ch13 log). | — | — |
| 2 | Chapter 03 says hazard landmarks are "the only saturated warm colour in the dream", but 02 uses amber tells and gold catches, and the Sleeper is warm white. | 03, 02 | Read 03's rule as "the only saturated warm colour in the **environment**". Signals are exempt (section 8) |
| 3 | Tell amber (#FFA23A) and brink orange (#FF7A2E) are close. | 02 | Keep both, split by place (amber on enemies and the ring, orange only on the thread), and test in the G1 readability playtest. Fallback: make brink a dashed thread |
| 4 | Lucidity colour: 02 doesn't set one. Lavender is proposed here because blue-green, gold, amber and red are taken. | 02 | Adopt lavender #CDB8FF |
| 5 | Does Home 4's Causeway get snow, or only freezing fog (01 says fog)? The keyframe shows both. | 01 | Fog always, snow on the climax night only |
| 6 | The boathouse keyframe's empty coat and the letter hall's paper figure are mood placeholders, not designed enemies. | 05, 06b, 11 | Replace them with 05's designs made through the code-built pipeline (section 13.3); 06b shows the in-engine versions |
| 7 | Viewmodel FOV 70° and hand sizes per age are starting guesses. | 02, 07 | Test at G1 alongside the push read |
| 8 | Megascans under the Fab Standard License can't sit in a public repo. | 09, 10 | Keep them in the private asset bucket; ship only cooked exports |
| 9 | Dream-water reflections in URP (no built-in SSR). | 07 | Box-projected reflection probes on Low/Medium, a planar pass on the main water plane only at High/Ultra; chapter 07 confirms the cost |
| 10 | Should the commissioned key art (B+) use this chapter's key-art composition? | 10 | Yes: brief the artist with `06_key_art.png`, the palettes and the do/don't list. The capsule artist must not use AI tools, so the store's first impression is a human hand |
| 11 | Can code-built bodies reach the look across eight dreamers without a sculptor? | 11, this chapter | Prove it at P011a with two dreamers from the same sheet style; if the line-up check fails twice, start every dreamer from an MPFB CC0 base, or commission a character polish pass (option C) |
| 12 | ~~How much of each Meshy texture survives?~~ **Closed by canon ruling 9:** no Meshy textures on the critical path; real materials come from CC0 scans through `SW_Surface` | — | — |
| 13 | Steam's AI-content disclosure: needed only if AI-generated content ships (ruling 9 makes the default none). | 10 (marketing) | Ship no AI-generated assets; if a CC BY Meshy prop ever ships, disclose it plainly |
| 14 | The sibling Unity project (`sleepwalker-unity/`) holds six code-made stand-ins from the generator (ch11 §11.6). | 10 (P000), 11 | Audit them at P000 against section 13.3 and keep them as the pipeline's first test cases |
