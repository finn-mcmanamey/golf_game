import sys; sys.path.insert(0, '/home/user/render/pass2')
from PIL import Image, ImageDraw, ImageFont
from timing_v11 import ROWS, TICK
W, H = 1600, 900
BG = (12, 13, 20); INK = (232, 222, 208); DIM = (140, 134, 140); AMBER = (255, 162, 58); WHITE = (255, 255, 255)
F = lambda s, b=False: ImageFont.truetype(f"/usr/share/fonts/opentype/inter/Inter-{'Bold' if b else 'Regular'}.otf", s)
im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
d.text((40, 24), "Telegraph → lock → impact, per attack (aligned on the impact tick)", font=F(30, True), fill=INK)
d.text((40, 64), "Anticipation stretches with difficulty and first-sighting multipliers. The 9-tick lock hold, the strike and the parry window never stretch.", font=F(16), fill=DIM)
X0 = 1060; PX = 300  # impact x, px per second
L, R = X0 - 2.05 * PX, X0 + 1.25 * PX
top, rh = 118, 28
# grid
for s10 in range(-20, 13, 1):
    s = s10 / 10; x = X0 + s * PX
    d.line([(x, top - 6), (x, top + rh * len(ROWS) + 26)], fill=(30, 32, 44) if s10 % 5 else (48, 50, 66), width=1)
    if s10 % 5 == 0: d.text((x, top + rh * len(ROWS) + 30), f"{s:+.1f} s" if s else "impact", font=F(14), fill=DIM, anchor="mt")
CLS = {"Strike": (255, 200, 150), "Sweep": (200, 220, 255), "Slam": (255, 140, 110), "Thrown": (180, 255, 220), "Grab": (220, 180, 255), "Fall": (255, 240, 170)}
prev = None
for i, r in enumerate(ROWS):
    y = top + i * rh; cy = y + rh // 2
    if r['cls'] != prev and i: d.line([(40, y - 1), (W - 40, y - 1)], fill=(40, 42, 58), width=1)
    prev = r['cls']
    d.text((40, cy), r['name'], font=F(15, r['no'].startswith('B')), fill=INK, anchor="lm")
    d.rounded_rectangle([300, cy - 9, 360, cy + 9], 4, outline=CLS[r['cls']], width=1); d.text((330, cy), r['cls'], font=F(11), fill=CLS[r['cls']], anchor="mm")
    w = r['w']; xs = X0 - w * PX; xl = X0 - 9 / TICK * PX
    # anticipation: amber ramp 20% -> 100%
    for x in range(int(xs), int(xl)):
        k = 0.2 + 0.8 * (x - xs) / max(1, xl - xs); c = tuple(int(BG[j] + (AMBER[j] - BG[j]) * k) for j in range(3))
        d.line([(x, cy - 7), (x, cy + 7)], fill=c)
    # lock hold: solid amber + white hatch
    d.rectangle([xl, cy - 9, X0, cy + 9], fill=AMBER)
    for hx in range(int(xl) - 18, int(X0), 6): d.line([(max(hx, xl), cy + 9 - (max(hx, xl) - hx)), (min(hx + 18, X0), cy - 9 + (hx + 18 - min(hx + 18, X0)))], fill=(90, 40, 10), width=2)
    # parry window
    if r['par']:
        pw = 0.40 if r['no'] == 'B4' else 0.20
        px0, px1 = X0 - pw * PX, X0 + 2 / TICK * PX
        d.line([(px0, cy - 12), (px1, cy - 12)], fill=WHITE, width=2); d.line([(px0, cy - 12), (px0, cy - 7)], fill=WHITE, width=2); d.line([(px1, cy - 12), (px1, cy - 7)], fill=WHITE, width=2)
    # active + recovery
    xa = X0 + min(r['A'] / TICK, 1.2) * PX
    d.rectangle([X0, cy - 7, xa, cy + 7], fill=(250, 250, 250))
    if r['A'] / TICK > 1.2: d.text((xa - 4, cy), "…", font=F(14, True), fill=BG, anchor="rm")
    xr = min(xa + r['R'] / TICK * PX, R)
    if xr > xa: d.rectangle([xa, cy - 5, xr, cy + 5], fill=(58, 70, 96))
    d.line([(X0, cy - 13), (X0, cy + 13)], fill=WHITE, width=2)
    d.text((xs - 8, cy), f"{w:.2f}s", font=F(12), fill=DIM, anchor="rm")
    d.text((R + 30, cy), r['push'], font=F(15, True), fill=INK, anchor="lm")
d.text((X0 - 4.5 / TICK * PX, top - 22), "LOCK", font=F(12, True), fill=AMBER, anchor="mm"); d.text((X0 - 0.2 * PX, top - 8), "parry", font=F(11), fill=WHITE, anchor="mm")
d.text((R + 30, top - 22), "push", font=F(13), fill=DIM)
# legend
ly = H - 52; lx = 40
def key(x, draw, label):
    draw(x); d.text((x + 70, ly + 8), label, font=F(14), fill=INK, anchor="lm"); return x + 90 + d.textlength(label, font=F(14))
lx = key(lx, lambda x: [d.line([(x + i, ly + 1), (x + i, ly + 15)], fill=tuple(int(BG[j] + (AMBER[j] - BG[j]) * (0.2 + 0.8 * i / 60)) for j in range(3))) for i in range(60)], "anticipation (elastic, glow 20→100 %)")
lx = key(lx, lambda x: d.rectangle([x, ly, x + 60, ly + 16], fill=AMBER), "lock hold: 0.15 s / 9 ticks, push frozen")
lx = key(lx, lambda x: d.line([(x, ly + 4), (x + 60, ly + 4)], fill=WHITE, width=2), "parry window 0.20 s + 2 ticks")
lx = key(lx, lambda x: d.rectangle([x, ly + 1, x + 60, ly + 15], fill=(250, 250, 250)), "active")
lx = key(lx, lambda x: d.rectangle([x, ly + 3, x + 60, ly + 13], fill=(58, 70, 96)), "recovery = punish window")
d.text((40, H - 22), "Grabs and falls cannot be parried (ch02 §6.1): dash out. Thrown attacks lock at release. Sources: ch05 v1.1 stat lines (roster names and boss numbers), ch02 §12 class defaults for active and recovery. B4's final charge: parry 0.40 s.", font=F(13), fill=DIM, anchor="lm")
im.save('/home/user/render/pass2/out/11_telegraph_timing.png', optimize=True)
