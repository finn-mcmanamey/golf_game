import sys; sys.path.insert(0, '.')
from lib import *
im, d = canvas()
title(d, 'SLEEPWALKER runtime layers', 'Unity 6 URP. Arrows show how data may flow. The rules assembly has noEngineReferences: it cannot even see UnityEngine.')
L, R = 48, 1150  # main stack x-range
layers = [
  ('PRESENTATION  (assembly Sleepwalker: MonoBehaviours, URP, Animator)', TEAL, 'Reads snapshots + events. Never writes rules state.',
   ['Dream scene (URP)', 'Ghost house', 'Tether + notches', 'SleeperView', 'Enemy views + Animator', 'UI Toolkit HUD', 'Camera + peek']),
  ('BRIDGE  (NightRunner MonoBehaviour, SimEvents)', AMBER, 'Samples input once per tick, steps the core at 60 Hz, interpolates for drawing.',
   ['InputFrame sampler (Input System)', 'Own 60 Hz accumulator', 'Event fan-out', 'Snapshot interpolation', 'Replay recorder']),
  ('RULES CORE  (assembly Sleepwalker.Rules: pure C#, deterministic)', VIOLET, 'Integer maths, own RNG (mulberry32), no PhysX, no NavMesh. Same .cs files build under plain dotnet.',
   ['NightSim', 'DreamerSim', 'Sleeper + Stir', 'PushResolver (snap8)', 'DriftPlanner', 'EnemyBrains', 'RulesDirector', 'SwRng, Fix, Fnv']),
  ('CONTENT  (ScriptableObjects for authoring, text/JSON rules data)', GREEN, 'HomeAsset, EnemyAsset, PrepAsset hold art refs + a rules block. Rules see plain C# defs only.',
   ['HomeAsset', 'house.txt -> HouseMap', 'DreamZones', 'EnemyAsset', 'PrepAsset', 'NightScript', 'TuneAsset -> RulesTune']),
]
y = 124; H = 180
for name, col, note, chips in layers:
    rbox(d, (L, y, R, y + H - 32), col, 0.10)
    d.text((L + 22, y + 16), name, font=font(20, 'Bold'), fill=col)
    d.text((L + 22, y + 46), note, font=font(16), fill=DIM)
    x = L + 22; cy = y + 84
    for c in chips:
        f = font(15, 'SemiBold'); w = d.textlength(c, font=f) + 24
        if x + w > R - 20: x = L + 22; cy += 38
        d.rounded_rectangle((x, cy, x + w, cy + 32), 9, fill=mix(col, 0.28), outline=mix(col, 0.7))
        d.text((x + 12, cy + 7), c, font=f, fill=INK); x += w + 8
    y += H
# arrows between layers (down = commands / data in, up = state out)
for i, (lbl_up, lbl_dn) in enumerate([('snapshots + events', 'nothing (read only)'), ('state, events', 'InputFrame per tick'), ('definitions', 'loads once')]):
    yb = 124 + (i + 1) * H - 32; yt = yb + 32
    xm = 330 + i * 0
    arrow(d, [(L + 600, yt + 2), (L + 600, yb - 2)], INK, 2, 9)
    d.text((L + 612, yb + 7), lbl_up, font=font(13, 'SemiBold'), fill=INK)
    if i > 0:
        arrow(d, [(L + 380, yb - 2), (L + 380, yt + 2)], DIM, 2, 9)
        d.text((L + 368 - d.textlength(lbl_dn, font=font(13)), yb + 7), lbl_dn, font=font(13), fill=DIM)
# platform services column
px0, px1 = 1190, 1552
rbox(d, (px0, 124, px1, 124 + 3 * H - 32), STEEL, 0.08)
d.text((px0 + 20, 144), 'PLATFORM SERVICES', font=font(20, 'Bold'), fill=STEEL)
d.text((px0 + 20, 174), 'Services (one Boot scene). Talk to', font=font(15), fill=DIM)
d.text((px0 + 20, 194), 'presentation and bridge, never the core.', font=font(15), fill=DIM)
svcs = ['SaveService (Sleepwalker.Saves)', 'Settings', 'InputRouter (rebinding)', 'Loc (Unity Localization)', 'SteamService (Steamworks.NET)', 'Audio (FMOD wrapper)', 'Telemetry + Crash (opt-in)', 'ModLoader (data only)']
yy = 226
for s in svcs:
    d.rounded_rectangle((px0 + 20, yy, px1 - 20, yy + 34), 9, fill=mix(STEEL, 0.22), outline=mix(STEEL, 0.6))
    d.text((px0 + 36, yy + 8), s, font=font(16, 'SemiBold'), fill=INK); yy += 42
arrow(d, [(px0, 230), (R + 4, 230)], STEEL, 2, 9)
arrow(d, [(px0, 400), (R + 4, 400)], STEEL, 2, 9)
# test harness box
ty = 124 + 3 * H
rbox(d, (px0, ty, px1, ty + H - 32), PINK, 0.10)
d.text((px0 + 20, ty + 16), 'HEADLESS TESTS + BOTS', font=font(20, 'Bold'), fill=PINK)
text_block(d, (px0 + 20, ty + 48), 'dotnet test runs NUnit suites and bot nights on the core: no Unity, no licence. Unity Test Runner adds EditMode + PlayMode.', font(15), DIM, px1 - px0 - 40)
arrow(d, [(px0, ty + 40), (R + 4, ty - 90)], PINK, 2, 10)
arrow(d, [(px0, ty + 90), (R + 4, ty + 80)], PINK, 2, 10)
d.text((48, 852), 'Rule of thumb: if Rules/ mentions UnityEngine, System.Random, DateTime, float, double or Math.Sin, CI fails (asmdef + lint step).', font=font(16, 'SemiBold'), fill=AMBER)
im.save('/mnt/project-files/sleepwalker/pack/img/09_architecture_layers.png', optimize=True)
