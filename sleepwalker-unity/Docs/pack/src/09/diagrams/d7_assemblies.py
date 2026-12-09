import sys; sys.path.insert(0, '.')
from lib import *
im, d = canvas()
title(d, 'Unity assemblies (asmdefs) and who may reference whom',
      'Arrows mean "references". Nothing points into Rules from the engine side of the wall, and Rules points at nothing but .NET.')
def box(x, y, w, h, col, name, lines, tag=None):
    rbox(d, (x, y, x + w, y + h), col, 0.15, 12)
    d.text((x + 16, y + 12), name, font=font(19, 'Bold'), fill=INK)
    if tag: pill(d, (x + w - d.textlength(tag, font=font(13, 'SemiBold')) - 36, y + 12), tag, col, font(13, 'SemiBold'))
    yy = y + 44
    for ln in lines: yy = text_block(d, (x + 16, yy), ln, font(14), (200, 202, 215), w - 30, 1.22) + 4
    return (x, y, x + w, y + h)
# the wall
d.rectangle((60, 530, 1540, 534), fill=mix(AMBER, 0.8, BG))
d.text((60, 482), 'ENGINE WALL', font=font(16, 'Bold'), fill=AMBER)
d.text((60, 504), 'below it: "noEngineReferences": true', font=font(14), fill=AMBER)
# engine side
ed = box(60, 126, 330, 150, PINK, 'Sleepwalker.Editor', ['NightSceneBuilder, MeshyImport, validators menu', 'Editor platform only'], 'editor')
pm = box(60, 300, 330, 150, VIOLET, 'Tests.PlayMode', ['scene smoke, Animator-event audit, screenshot rigs, perf', 'refs: Sleepwalker, TestRunner'], 'tests')
pres = box(440, 126, 380, 190, TEAL, 'Sleepwalker', ['Runtime: NightRunner, views, HUD, services', 'refs: Rules, Saves, InputSystem, URP, Cinemachine, Localization, FMODUnity'], 'runtime')
steam = box(870, 126, 290, 150, STEEL, 'Sleepwalker.Steam', ['Steamworks.NET wrapper', 'refs: com.rlabrecque.steamworks.net'], 'runtime')
em = box(1210, 126, 330, 150, VIOLET, 'Sleepwalker.Tests', ['EditMode, pure NUnit 3', 'refs: Rules, Saves, Bots only'], 'tests')
# rules side
bots = box(60, 590, 330, 170, AMBER, 'Rules.Bots', ['idle / fighter / fighter+prep / sloppy; gate table per home', 'refs: Rules'], 'pure C#')
rules = box(440, 590, 380, 170, AMBER, 'Sleepwalker.Rules', ['NightSim, PushResolver (snap8), Stir, Drift, EnemyBrains, Director, Replay, SwRng', 'refs: nothing'], 'pure C#')
saves = box(870, 590, 290, 170, AMBER, 'Sleepwalker.Saves', ['SaveCodec: gzip JSON, migrations', 'refs: Newtonsoft.Json only'], 'pure C#')
dn = box(1210, 590, 330, 170, GREEN, 'dotnet/  (CI)', ['3 .csproj files outside Assets glob the SAME .cs files of Rules, Bots, Saves, Tests', 'dotnet test: no Unity, no licence'], 'no Unity')
def ar(a, b, col=INK, dash=0): arrow(d, [a, b], col, 2, 10, dash=dash)
ar((390, 200), (436, 200), PINK)                 # editor -> runtime
ar((390, 375), (436, 290), VIOLET)               # playmode -> runtime
ar((820, 200), (866, 200), STEEL)                # runtime -> steam
ar((630, 318), (630, 586), TEAL)                 # runtime -> rules
ar((780, 318), (930, 586), TEAL)                 # runtime -> saves
ar((1260, 278), (1110, 586), VIOLET)             # tests -> saves
ar((1230, 278), (800, 586), VIOLET)              # tests -> rules
ar((390, 675), (436, 675), AMBER)                # bots -> rules
ar((1210, 675), (1164, 675), GREEN, 8)           # dotnet compiles
foot = ['Unity 6 compiles C# 9 against .NET Standard 2.1. The dotnet projects pin LangVersion 9 so anything Unity cannot build fails in CI first.',
        'Tests are NUnit 3 (Unity Test Framework uses NUnit 3), not NUnit 4: one test file, two runners.']
y = 800
for f_ in foot: d.text((60, y), '•  ' + f_, font=font(15), fill=INK); y += 28
im.save('/mnt/project-files/sleepwalker/pack/img/09_unity_assemblies.png', optimize=True)
