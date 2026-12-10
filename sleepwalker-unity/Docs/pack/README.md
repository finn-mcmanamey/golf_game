# SLEEPWALKER: Master Development Pack (v1.4, 10 December 2026)

> **Changes in v1.4: bodyguard rule (2026-12-10).** The core rule changed after the user's Unity playtests (canon ruling 18): the nightmares go for the dreamer, and Theo's job is to keep them off her.
> The one-line game, the canon row and chapters 02, 05, 12 and 14 are rewritten for it; the other chapters had small wording fixes. Each changed chapter opens with its own v1.4 note; [13](13_consistency_log.md) lists every change.

![Key art comp: a child's hand holds a teal thread to a sleepwalker on a staircase over black water](img/06c_capsule_main.jpg)

**The game in one line.** A first-person surreal horror game where you walk through the nightmares of sleeping strangers.
The nightmares go for the dreamer: every one that reaches them shoves their sleeping body through their real house, toward stairs, stoves, windows and the front door.
Stand in their way, hit them first and keep them asleep and safe until dawn, learn why they can't rest, and follow the thread home to your own bed.

**Who you are.** Theo Marsh, 12, three years in a coma after a winter crash on the Lowmere causeway. Seven townspeople each kept one piece
of that night quiet. Their grief, the Undertow, spreads from sleeper to sleeper. The eighth home is your mother Ruth's house, and then your own hospital bed.

**What's decided.** Unity 6 (URP, C#) on Windows/Steam · first person · 8 homes, 29 nights, about 12–13 hours · solo ·
characters built in code in Blender plus free CC0 assets (no paid Meshy) · launch target November 2029.

## Read in this order

| # | Chapter | What it settles |
|---|---|---|
| 00 | [Canon](00_CANON.md) | The binding rules every chapter follows, including 18 integration rulings (18: the bodyguard rule) |
| 12 | [Onboarding, goals and UX](12_onboarding_goals_and_ux.md) | **Top priority for v1.** Why the greybox confuses, the first 30 minutes beat by beat, the HUD and the 17 v1 changes |
| 01 | [Story, world and characters](01_story_world_characters.md) | Theo, Lowmere, the Undertow, all 8 dreamers, three acts, three endings, a script sample |
| 02 | [Core combat in first person](02_core_combat_first_person.md) | The bodyguard rule (who goes for her, how Theo stops them), how the shove reads in first person (want-lines, Lull ring, ghost-lite, Tether, Peek), verbs, weapons, tuning, the rules model |
| 03 | [The Waking Hour and house systems](03_waking_hour_and_house_systems.md) | Theo by day ("the Draught"), prep objects, household, Stir, real-to-dream mapping |
| 04 | [Campaign and level design](04_campaign_and_level_design.md) | 8 homes, 29 nights, pacing, floor plans, dream transformations, level metrics |
| 05 | [Bestiary and bosses](05_bestiary_and_bosses.md) | 29 enemies, 8 bosses, who each one targets and how Theo intercepts it, AI director, readability |
| 06 | [Art direction](06_art_direction.md) | "Soft Ruin": palettes, colour script, materials, HUD type, pipeline, budgets |
| 06b | [Visual showcase](06b_visual_showcase.md) | Best-in-pack target frames: every home, the vertical slice, the hub, the finale |
| 06c | [Key art and trailer](06c_key_art_and_trailer.md) | Logotype, Steam capsule comps, 12-panel trailer storyboard |
| 07 | [Graphics and rendering foundation](07_graphics_and_rendering_foundation.md) | URP pipeline, the 7 signature dream shaders, quality tiers, frame budgets |
| 08 | [Audio and music](08_audio_and_music.md) | Hearing the Sleeper, adaptive music, the lullaby, FMOD + Steam Audio. Example sounds in `audio/` |
| 09 | [Technical architecture](09_technical_architecture.md) | Pure C# rules core (25 passing tests in `src/09/`), saves, tests, CI, Steam |
| 10 | [Production roadmap](10_production_roadmap.md) | Gates G0–G8, risks, budget options, marketing. Full table in [10b](10b_phase_table.md) (152 phases, 468 tests) and [10c](10c_roadmap.json) |
| 11 | [Characters and animation](11_characters_and_animation.md) | Every character's rig and clips, frame timings, the Blender → Unity pipeline |
| 14 | [Unity build plan](14_unity_build_plan.md) | 64 work items in build order (about 138.75 h to v1), starting from tonight's Unity build, which already has the bodyguard rule. Tonight: 17 items, ~22.75 h |
| 13 | [Consistency log](13_consistency_log.md) | Every cross-chapter fix, and **the 17 open decisions for you**, each with a recommended default |

## Decisions waiting for you (defaults are already assumed)

1. **Art budget** (question 10). Default: about $1,500–4,500 for art, mostly free assets, plus one human-made Steam capsule.
2. **Hours a week** you can put in. The plan assumes about 31; at 20, launch moves from late 2029 to about mid-2031.
3. **Who owns the Steam account** (needed before the Steam page goes up, late 2027).
4. **Voice acting scope.** Default: about 12 small roles, $2k–6k.

The other 13 are in [13_consistency_log.md](13_consistency_log.md#open-decisions-for-the-user).

## What's in the folder

- `*.md`: the chapters. `img/`: 128 images (3D renders made with three.js as look-dev targets, plus diagrams). `img/BEFORE_AFTER.md` lists upgraded renders.
- `audio/`: synthesised lullaby (clean and corrupted) and a heavy-telegraph cue, with the script that makes them.
- `src/`: every scene, shader and diagram source, the C# rules core (`src/09/`) and the build-plan generator (`src/14/`).

**Honesty notes.** No human has playtested any of this yet; every playtest gate is marked "awaiting playtest". The images are three.js target frames,
not Unity captures: they set the bar the Unity build must reach. Costs and dates are estimates checked against public prices in December 2026.
