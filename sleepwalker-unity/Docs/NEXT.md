# What's next (after the night of 9–10 December)

The order the pack's chapter 14 gives, with what's already done and what's left. "Core" means the
pack's rules core in `Assets/Sleepwalker/Rules` (whole numbers, 60 ticks a second), which the game doesn't use yet.

## First: play tonight's build

Everything below changes how the game plays. Play `Builds/Windows/Sleepwalker.exe` first and say what feels off.
The questions are in [MORNING.md](MORNING.md#what-to-watch-for-when-you-play).

## The "Next" list

| Item | Done tonight | Still to do | Needs |
|---|---|---|---|
| N01 core drop-in | Core files, tests run in Unity | `SaveCodec` (`SaveStore` covers saves today) | Newtonsoft package (a download) |
| N02 dotnet + lint | Purity lint as a Unity test | dotnet test project | .NET SDK (a licence to accept) |
| N03 Stir in the core | Done | none | none |
| N04 8-way drift | Done (rules v2 only) | none | none |
| N05 content as text | none | JSON loaders, `tune.json`, `TuneAsset` | Newtonsoft package |
| N06 Gull Lane data | `house.txt`, bed invariant, distances | `home.json`, `nights.json`, `zones.json` | N05 |
| N07 input frames | Done (`FrameSampler`) | none | none |
| N08 NightRunner | `TickPump` clock | the runner itself; the game switches onto the core | N05 |
| N09 DreamerSim | Defence timings (dash, parry, block) | movement on the Q10 plane, swing, Nerve | N08 |
| N10 enemy brains | Attack data, wind-up floor, tokens | the state machine; `LockedForecastEqualsRealisedPath` | N09 |
| N11–N13 enemies | Brains for the Unsent (N11) and the Wardrobe (N12); Crossings-Out ink (N13) | movement and views; the nib's own brain | N10 |
| N14 rules director | Push budget, hazard mercy, spawn rules | hour phases, waves: Home 1's director (replaces the old wave plan; fixes the night-2 jump) | N10 |
| N15 hours and guard | Hours, chimes, guard flag, 1,000-night test | checkpoints by re-simulation, Nerve refill | N08, N09 |
| N16 views read the core | `PreviewTruth` (10,000 hits) | ring, ghost-lite, Tether and maps read the core | N06, N10 |
| N17 Steer | Done in the core (HUD exists) | the game's Q uses the core's Steer | N08 |
| N18 views follow the rules | none | retire the old MonoBehaviour rules | N08–N17 |
| N19 bots and gates | Idle, fighter, fighter+prep bots; 3 of the gates (core, toy waves) | sloppy bot, the other gates against the real director, dotnet runner | N14, N15 |
| N20–N24 Home 1 | none | real house and dream scenes, Waking Hour, prep, the night-3 climax | N18 |
| N25 drift warning | Done (greybox) | move it onto the core with N08 | N08 |

## Two downloads would unblock a lot

- **Newtonsoft.Json for Unity** (`com.unity.nuget.newtonsoft-json`, Unity's own package): unblocks N01's codec,
  N05, N06 and so N08. Say "add Newtonsoft" and Claude can add it.
- **The .NET SDK** (Microsoft, needs its licence accepted): lets the core's tests run outside Unity (N02), which
  is faster and is what the cloud checks would use. Only if you want it.
