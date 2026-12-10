# Sleepwalker art bible

Every colour in the game comes from `Assets/Sleepwalker/Runtime/Palette.cs`. Change it there and the whole game follows.

1. **Style:** a moonlit dream-house horror. Real family rooms have gone soft and wrong: walls lean, furniture floats,
   corridors stretch. Everything is quiet and cold except two things: the warm memory of lamps, and danger, which glows red.
2. **Palette** (each colour named for its job):

   | Role | Hex | Used for |
   |---|---|---|
   | night | `#0E1020` | fog, sky, the darkest shadow (never pure black) |
   | wall | `#4A5246` | faded sage wallpaper |
   | floor | `#3B2E2A` | worn walnut boards |
   | wood | `#5A3A26` | furniture, doors, the Lodger |
   | moon | `#8E9BFF` | cold violet moonlight, the moon on the dawn dial |
   | lamp | `#FFB070` | warm lamp pools, the sun on the dawn dial |
   | dream | `#8FE3FF` | the Sleeper, the Tether, lucidity, safe places |
   | bone | `#E6DCC6` | Mites, text, UI lines |
   | **danger (accent)** | `#FF3B4E` | hazards, wind-ups, warnings. Only things that hurt the Sleeper use it |

3. **Mood:** cold violet moonlight falls through tall windows into blue fog. Each room keeps one warm lamp, like a memory.
   Hazards pulse red from below, like a heartbeat. When danger gets close, the edges of the screen breathe red with it.

## Rules
- Red means "this hurts the Sleeper" and nothing else. UI accents for neutral things use bone or dream cyan.
- No default grey materials, no default skybox. The camera clears to `night`.
- Text: uppercase, letter-spaced, bone-coloured, on a `night` scrim at 70% alpha.
