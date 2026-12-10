# Agent playtest: how to run one

The build has an autopilot (`Assets/Sleepwalker/Runtime/Pilot.cs`). Started with `-pilot <style>`, it plays the real
`Builds/Windows/Sleepwalker.exe` through a virtual keyboard and mouse (every press goes through `Controls.cs`, on real
frames), from the title screen through every night up to `-pilotNights` (default 4), and quits. The person's own
mouse and keyboard are switched off inside that copy of the game, so it can run in the background.

```powershell
$out = "C:\Users\61403\Downloads\New folder\golf_game\sleepwalker-unity\Docs\playtest\runs\fighter-1"
& "C:\Users\61403\Downloads\New folder\golf_game\sleepwalker-unity\Builds\Windows\Sleepwalker.exe" -screen-width 1280 -screen-height 720 -screen-fullscreen 0 -pilot fighter -pilotOut $out -saveDir "$out\save" -logFile "$out\Player.log" -pilotNights 4
```

| Argument | Meaning |
|---|---|
| `-pilot` | `newbie`, `fighter`, `guardian` or `exploit` |
| `-pilotOut` | folder for `events.jsonl` and `shots\*.png` |
| `-saveDir` | its own save folder: copies must never share one (an empty folder = a brand-new player) |
| `-logFile` | its own Player.log |
| `-pilotNights` / `-pilotMinutes` / `-pilotSeed` | stop after this night / this many minutes (default 45); the pilot's own dice |

Night 1 lasts 9 minutes (three 3-minute hours), nights 2+ 75 s each, so a 4-night run takes about 15-25 minutes.

## What it writes

`events.jsonl`, one JSON object a line: `start`, `scene`, `phase`, `cue` (every gameplay cue: Push, Kill, Parry,
Hurt, Chime, StirPip, DriftWarn, Dawn, Lost...), `snap` (every second: fps, worst frame ms, Nerve `hp`, lucidity,
Wren's tile `body`, Stir pips, enemies, pursuers, Theo's tile, kills, parries), `night-end` (outcome, hazard, verdict,
stats), `anomaly` (things that should never happen: out of the world, inside a wall, clock stuck, stuck in a menu,
hitch over 250 ms, end card ignoring keys), `probe-*` (the exploit tour), `warning`/`error` (Unity log), `shot`.

Screenshots are named `NNNN_n<night>_<seconds>s_<tag>.png`: one every 5 s plus one at every event
(`push`, `stirpip`, `endcard`, `card`, `phase-*`, `probe-*`, `error`...). Open them with the Read tool and look.

The pilot is a bot, not a person: if it does something silly, that's the pilot. Report what the **game** did.
