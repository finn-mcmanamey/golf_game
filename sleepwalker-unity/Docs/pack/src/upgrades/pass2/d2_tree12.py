import sys; sys.path.insert(0, '/home/user/render/diag09')
from lib import *
im, d = canvas()
title(d, 'Unity scenes during a night', 'Boot scene services live all session. Each home is one additive scene. Only NightRunner touches the rules core.')
# autoloads panel
ax0, ax1 = 48, 440
rbox(d, (ax0, 124, ax1, 860), STEEL, 0.07)
d.text((ax0 + 20, 140), 'Boot.unity  (DontDestroyOnLoad)', font=font(19, 'Bold'), fill=STEEL)
autos = [('Game', 'run state, home progress, scene loads'), ('SimEvents', 'C# events: telegraph, push, hazard'),
         ('SaveService', 'slots, autosave ring, migration'), ('Settings', 'JSON file; video, audio, a11y'),
         ('InputRouter', 'Input System actions, rebinding'), ('Loc', 'Unity Localization string tables'),
         ('SteamService', 'Steamworks.NET, no-op if absent'), ('Audio', 'FMOD wrapper + Steam Audio'),
         ('Crash + Telemetry', 'breadcrumbs, opt-in, local'), ('Mods', 'data-only packs at boot')]
y = 180
for n, why in autos:
    d.rounded_rectangle((ax0 + 18, y, ax1 - 18, y + 58), 9, fill=mix(STEEL, 0.18), outline=mix(STEEL, 0.55))
    d.text((ax0 + 32, y + 8), n, font=font(17, 'Bold'), fill=INK)
    d.text((ax0 + 32, y + 32), why, font=font(14), fill=DIM); y += 66
# scene tree
tx = 490
rows = [
 (0, 'Night.unity', 'scene', INK, 'shared night shell, loaded per night'),
 (1, 'NightRunner', 'MonoBehaviour', AMBER, 'owns NightSim, own 60 Hz loop, fans out events'),
 (1, 'H01_Unsent_Dream.unity', 'additive', TEAL, 'the home\'s dream: art, lights, APV'),
 (2, 'Global Volume + fog', 'URP', TEAL, 'baked lightmaps + probe volumes'),
 (2, 'DreamGeometry', 'static', TEAL, 'meshes; colliders are NOT rules'),
 (2, 'EnemyViews', 'pool', TEAL, 'one view per sim enemy id'),
 (3, 'Wardrobe (prefab)', 'Animator', TEAL, 'triggers from SimEvents only'),
 (1, 'PlayerRig', 'CharacterController', TEAL, 'follows the sim position'),
 (2, 'Cinemachine cam + FP arms', '', TEAL, 'pitch, bob, shake: drawing only'),
 (1, 'GhostHouse', 'GameObject', TEAL, 'real house drawn faint in the dream'),
 (2, 'SleeperView, HazardMarkers', '', TEAL, 'Sleeper prefab, Humanoid'),
 (2, 'PushNotches', 'GameObject', RED, '8 notches + forecast arrow'),
 (1, 'Tether', 'LineRenderer', TEAL, 'thread from hand to Sleeper'),
 (1, 'HUD', 'UIDocument', PINK, 'Stir pips, lucidity, subtitles'),
 (1, 'AudioEmitters', 'FMOD', PINK, 'events keyed off SimEvents'),
 (1, 'DebugOverlay', 'UIDocument', DIM, 'F3: tick, seed, hash (dev builds)'),
]
y0, lh, ind = 132, 42, 34
prev = {}
for i, (lv, name, typ, col, note) in enumerate(rows):
    y = y0 + i * lh; x = tx + lv * ind
    if lv > 0:
        px, py = prev[lv - 1]
        d.line([(px + 8, py + 30), (px + 8, y + 15)], fill=FAINT, width=2)
        d.line([(px + 8, y + 15), (x - 4, y + 15)], fill=FAINT, width=2)
    prev[lv] = (x, y)
    d.ellipse((x - 2, y + 9, x + 10, y + 21), fill=col)
    d.text((x + 18, y + 4), name, font=font(18, 'Bold'), fill=INK)
    w = d.textlength(name, font=font(18, 'Bold'))
    if typ: d.text((x + 28 + w, y + 7), typ, font=font(14), fill=col)
    if note: d.text((1120, y + 6), note, font=font(15), fill=DIM)
d.line([(1100, 140), (1100, 840)], fill=FAINT, width=1)
# legend
lx = 490; ly = 862
for col, lab in [(AMBER, 'bridge (touches rules)'), (TEAL, '3D presentation'), (RED, 'push readability'), (PINK, 'UI + audio'), (DIM, 'dev only')]:
    d.ellipse((lx, ly + 4, lx + 12, ly + 16), fill=col); d.text((lx + 18, ly), lab, font=font(15), fill=INK); lx += d.textlength(lab, font=font(15)) + 46
im.save('/home/user/render/pass2/out/09_scene_tree.png', optimize=True)
