# How the PC build plays the bodyguard rule (pack T17, against ch02 §6.0)

Written 2026-12-10 after merging pack v1.4. Each row of ch02 §6.0 says what the PC build does, and the class and field
that does it. The numbers live in `Assets/Sleepwalker/Runtime/Bodyguard.cs` (ch02's names in its comments) and
`Runtime/Tune.cs`. Rows marked **differs** keep the PC's playtested choice; DECISIONS row 106 explains each one.

| ch02 §6.0 row | The PC does | Where |
|---|---|---|
| **Targets** | Unsent are **Seekers**: they go for her; a hit from Theo turns one on him for `AGGRO_TIME` 3 s (it gives up its pursue token), then it goes back for her. The Wardrobe is **Fixated**: hits never turn it. No Hunters in Home 1. Area attacks: none yet in the greybox (the Crossings-Out strokes are in the rules core only) | `Bodyguard.TagOf`, `Bodyguard.AggroAfterHit`, `Nightmare.aggroT`, `Nightmare.Damage` |
| **Reaching her** | A pursuing Unsent flies to her bedside (orbit 0.75 of a step) and starts its wind-up once within `SHOVE_REACH` (1.6 m) plus half her body; its dive reaches her on touching her tile's edge (0.9 of a step from her centre). The Wardrobe slams when within `wardrobeReach` 1.6 steps; the slam reaches her within `wardrobeRadius` 1.8 steps | `Bodyguard.ShoveReachM`, `Nightmare.Bill`, `Nightmare.Wardrobe`, `Tune.wardrobeReach/Radius` |
| **What a shove does** (§6.1) | **differs:** a landed shove drags her toward the nearest red along her own drift path (1 step, the Wardrobe 3), not AWAY along the attacker's line. Her bed is in a corner, so AWAY only pushed her into the wall | `Nightmare.Travel`, `NightDirector.BlowLanded`, `House.DriftStep` |
| **Pursuit cap** | `PURSUERS` 1 on nights 1-2, 2 on night 3 (the climax). The others **loiter** at `LOITER_DIST` 6 m from her and fight Theo if he comes within `LOITER_ENGAGE` 3 m. A token frees when its holder dies or is turned on Theo; after `PURSUE_COOLDOWN` 1 s it goes to the waiting enemy nearest her (ties: lower spawn id). `SHOVE_TOKENS` 1: one shove wind-up on her at a time. **Not yet:** freeing a token when its holder is knocked beyond `LOITER_DIST` | `PursuitTokens`, `NightDirector.Pursuit`, `NightDirector.TickPursuit`, `NightDirector.MayWindUp`, `Nightmare.Loitering` |
| **Body-block** | **differs in width:** Theo stops a dive that comes within 0.8 m of him (ch02 `THEO_RADIUS` 0.45 m): it lands on him (Nerve; half when blocking; a parry takes none and stuns it), she doesn't move, and he gains `LUC_INTERCEPT` 10. Dash i-frames never intercept: the dive goes through him to her. The Wardrobe's slam can't be body-blocked: Theo inside the ring takes it too, and only a parry from inside stops it | `Bodyguard.Intercepts`, `Bodyguard.TheoRadiusM`, `Nightmare.Bill` (dive), `DreamPlayer.Dodging`, `DreamPlayer.TakeBlow` |
| **Hit-stagger** | A hit on an Unsent in its wind-up cancels it and stuns it `ENEMY_STAGGER` 0.5 s. A light hit doesn't cancel the Wardrobe's Slam (it needs a heavy swing, which the PC doesn't have yet, or a parry) | `Bodyguard.HitCancelsWindup`, `Nightmare.Damage` |
| **Knockback** | **differs:** every hit knocks the enemy along Theo → enemy: an Unsent 0.9 m (2.2 m on a kill), the Wardrobe 0.3 m (0.6 m). ch02 has `KNOCK_LIGHT` 1.2 m / `KNOCK_HEAVY` 3.0 m; the PC has no heavy swing. Walls stop it, and so does her body | `Nightmare.Damage`, `Nightmare.Feel` |
| **Swallowed** | An enemy knocked onto a hazard's tile (stairs, stove, hearth) dies at once and pays `LUC_HAZARD_KILL` 10 on top of the kill's 10. The Wardrobe instead staggers and loses `HAZARD_BOSS_DMG` 25% of its health | `Nightmare.Swallowed`, `Bodyguard.LucHazardKill` |
| **Never through her** | A hit on Theo never calls the push (`TakeBlow` only costs Nerve). A knockback stops at her body. Only a dive or slam that reaches her calls `BlowLanded`; drift, Steer and the guided walk are unchanged | `DreamPlayer.TakeBlow`, `Nightmare.Feel`, `Nightmare.Bill/Wardrobe` |
| **Want-lines** | Each pursuer draws an ink line on the dream floor to her: dashed pale violet while it closes, solid amber from its wind-up, white at the lock. Loiterers and ones fighting Theo draw none; at most `PURSUERS` lines. (The threat line from the last build is gone: the want-lines replace it) | `WantLine` |
| **Stir** | Fed only by shoves on her. Running out of Nerve no longer adds a Stir pip (T15's rule): it is ch02's Nerve wake and ends the night | `NightDirector.BlowLanded` (`Stir.Pushed`), `DreamPlayer.TakeBlow` |
| **Forecast** | The ring, the lock and the Tether read the shove on her: `NextPush` only considers pursuers, timed by how soon each could reach her | `NightDirector.NextPush`, `Nightmare.EtaToHer` |

## New numbers

| Name | PC value | ch02 §12 |
|---|---|---|
| `SHOVE_REACH` | 1.6 m | 1.6 m |
| `AGGRO_TIME` | 3 s | 3 s |
| `PURSUERS` (Home 1) | 1, 2 on night 3 | 1 (2 in the climax) |
| `SHOVE_TOKENS` | 1 | 1 |
| `LOITER_DIST` / `LOITER_ENGAGE` | 6 m / 3 m | 6 m / 3 m |
| `PURSUE_COOLDOWN` | 1 s | 1 s |
| `THEO_RADIUS` | **0.8 m** | 0.45 m |
| `ENEMY_STAGGER` | 0.5 s | 0.5 s |
| `KNOCK_LIGHT` / `KNOCK_HEAVY` | **0.9 m (Unsent), 0.3 m (Wardrobe); kills 2.2 / 0.6 m** | 1.2 m / 3.0 m |
| `LUC_INTERCEPT` / `LUC_HAZARD_KILL` | 10 / 10 | 10 / 10 |
| `HAZARD_BOSS_DMG` | 25% | 25% |
| Shove direction | **toward the nearest red** | AWAY along the line |

Tests: `Tests/BodyguardTests.cs` (EditMode: `DiveThroughTheoLandsOnTheo`, `DodgeLetsDiveThrough`, `OnePursuerOnNight1`,
`TiesGoToTheLowerId`, `HitTurnsUnsentFor3s`, `ALightHitCancelsALightWindupButNotASlam`) and `PlayTests/BodyguardPlayTests.cs`
(`AHitOnTheoNeverMovesHer` with 100 blows, `LeftAloneTheyReachHer`, `EveryPursuerHasAWantLineAndNoLoitererDoes`,
`TheThreatIsMeasuredToHerNotToYou`). `HitsOnTheoNeverMoveHer` is a PlayMode test, not EditMode: the blow runs through
the scene's `DreamPlayer`. Playing it: awaiting playtest.
