import sys, math; sys.path.insert(0, '.')
from lib import *
im, d = canvas()
title(d, 'Real house <-> dream house mapping', 'Each real room maps to one dream zone: scale x2 (canon), quarter turns only. A dream push becomes one of 8 house steps through its zone.')
MAP = ['################','#b.....#.....kk#','#..ss..#.......#','#..ss..d.......#','#......#...t...#','####d####d######','#h.............#','#..............#','#c.....t.......#','#c.............#','######f#########']
T = 34; ox, oy = 60, 190
cols = {'#': (52, 55, 72), '.': (34, 37, 50), 'b': (94, 200, 192), 'c': (94, 200, 192), 's': RED, 'k': RED, 'h': RED, 'f': RED, 'd': AMBER, 't': (80, 70, 60)}
room = {}
for y, row in enumerate(MAP):
    for x, ch in enumerate(row):
        c = cols[ch]
        if ch == '.':
            c = mix((120, 140, 230), 0.30, (30, 32, 44)) if y < 5 and x < 7 else mix((180, 120, 220), 0.30, (30, 32, 44)) if y < 5 else mix((90, 170, 160), 0.30, (30, 32, 44))
        d.rectangle((ox + x * T, oy + y * T, ox + x * T + T - 2, oy + y * T + T - 2), fill=c)
        if ch in 'skhf': d.text((ox + x * T + T / 2 - 1, oy + y * T + 8), ch.upper(), font=font(14, 'Bold'), fill=INK, anchor='ma')
        if ch in 'bc': d.text((ox + x * T + T / 2 - 1, oy + y * T + 8), 'B', font=font(14, 'Bold'), fill=BG, anchor='ma')
d.text((ox, oy - 40), 'REAL HOUSE  (house.txt -> HouseMap, 1 cell = 0.8 m)', font=font(17, 'Bold'), fill=INK)
d.text((ox, oy + 11 * T + 10), 'S stairs  K stove  H hearth  F front door  B bed   amber = door', font=font(14), fill=DIM)
# sleeper + push
sx, sy = 3, 1
d.ellipse((ox + sx * T + 6, oy + sy * T + 6, ox + sx * T + T - 8, oy + sy * T + T - 8), fill=(230, 230, 255))
arrow(d, [(ox + sx * T + 16, oy + sy * T + 30), (ox + sx * T + 16, oy + (sy + 1) * T + 2)], (255, 255, 255), 3, 10)
# dream side zones (polygons)
def poly(cx, cy, w, h, ang, col, label, sub):
    a = math.radians(ang); pts = []
    for px, py in [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]:
        pts.append((cx + px * math.cos(a) - py * math.sin(a), cy + px * math.sin(a) + py * math.cos(a)))
    d.polygon(pts, fill=mix(col, 0.22, BG), outline=col, width=3)
    d.text((cx, cy - 18), label, font=font(17, 'Bold'), fill=INK, anchor='ma')
    d.text((cx, cy + 6), sub, font=font(14), fill=DIM, anchor='ma')
    return pts
dx0 = 820
d.text((dx0, 120), 'DREAM HOUSE  (H01 dream scene; zones listed in HomeAsset)', font=font(17, 'Bold'), fill=INK)
z1 = poly(930, 330, 112 * 1.6, 168 * 1.3, 0, (120, 140, 230), 'Loft', 'rot 90, x2')
z2 = poly(1330, 290, 196 * 1.4, 112 * 1.4, 0, (180, 120, 220), 'Kitchen', 'rot 0, x2')
z3 = poly(1180, 580, 392 * 1.55, 112 * 1.4, 0, (90, 170, 160), 'Lounge -> "The Long Hall"', 'rot 180, x2')
# links
def link(a, b, col):
    arrow(d, [a, b], col, 2, 10, dash=10)
link((ox + 5 * T + 17, oy + 3 * T + 17), (836, 340), (120, 140, 230))
arrow(d, [(ox + 11 * T, oy + 1 * T), (ox + 11 * T, 172), (1240, 172), (1268, 214)], (180, 120, 220), 2, 10, dash=10)
link((ox + 10 * T, oy + 8 * T + 17), (876, 600), (90, 170, 160))
# inside zone 1, show dream hit direction rotated
cx, cy = 930, 375
arrow(d, [(cx - 60, cy), (cx + 20, cy)], (255, 255, 255), 3, 10)
d.text((cx - 70, cy + 12), 'blow travels east', font=font(13), fill=INK)
d.text((cx - 70, cy + 30), '= SOUTH in the house', font=font(13, 'Bold'), fill=RED)
text_block(d, (dx0, 740), 'Worked example: the loft zone is turned a quarter (rot 90). A blow travelling east in the dream becomes one step SOUTH in the real loft, onto the stairs (tested: DreamZoneRotatesThePush). The Tether and notches show the HOUSE direction, so the player reads the result, not the maths. Quarter turns map the 8 directions onto themselves, so 8-way snapping survives every zone.', font(15), INK, 730, 1.45)
d.text((60, 640), 'Data, per zone:', font=font(16, 'Bold'), fill=AMBER)
for i, l in enumerate(['room_id = "loft"   zone_id = "landing"', 'cells = (1,1)-(6,4)   rotation_quarters = 1', 'scale = 2 (canon, fixed)   offset_dream = (0,0)', 'hazard_echoes = [{cell=(3,2), prop="sinking_rail"}]', 'peek_camera = LoftPeekCam (presentation)']):
    d.text((60, 672 + i * 30), l, font=MONO(15), fill=INK)
im.save('/mnt/project-files/sleepwalker/pack/img/09_house_dream_mapping.png', optimize=True)
