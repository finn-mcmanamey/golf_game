# SLEEPWALKER 07 v1.1: GPU frame budget per tier for Unity 6 URP (stacked horizontal bars). PIL only.
# Numbers are the chapter's starting targets [G], to be replaced by measured captures at gate G2.
from PIL import Image, ImageDraw, ImageFont
import sys
W, H = 1600, 900
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f = lambda s, b=False: ImageFont.truetype(FB if b else F, s)
passes = ['Depth + opaque', 'Shadows', 'GI sampling (lightmap + APV)', 'SSAO', 'Volumetric fog', 'Dream FX', 'Post + upscale']
cols = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2']
tiers = [  # name, hardware line, target ms, per-pass ms
  ('Low', 'Steam Deck · 800p · 40 fps · FSR 1 at 0.75', 25.0, [9.0, 2.6, 0.8, 0.0, 2.4, 2.2, 2.6]),
  ('Medium (min spec)', 'GTX 1060 6 GB · 1080p · 60 fps', 16.7, [5.8, 2.2, 0.8, 0.9, 1.6, 1.4, 1.3]),
  ('High (target)', 'RTX 3070 · 1440p · 60 fps', 16.7, [5.0, 1.8, 1.0, 1.1, 1.6, 1.2, 1.6]),
  ('Ultra', 'RTX 4080 · 1440p native / 4K STP · 60 fps', 16.7, [4.6, 2.0, 1.2, 1.3, 2.0, 1.2, 1.8]),
]
im = Image.new('RGB', (W, H), '#ffffff'); d = ImageDraw.Draw(im)
d.text((70, 44), 'GPU frame budget per tier: Unity 6 URP (v1.1)', font=f(34, True), fill='#191919')
d.text((70, 92), 'Milliseconds per frame by render pass. Grey = headroom to the tier\'s frame-time target (dashed). [start] targets; gate G2 replaces them with Profiler/PIX captures.', font=f(17), fill='#666666')
x0, x1 = 420, 1530; scale = (x1 - x0) / 26.0; X = lambda ms: x0 + ms * scale
top, bh, gap = 200, 92, 52
# grid
for ms in range(0, 27, 2):
  d.line([(X(ms), top - 18), (X(ms), top + 4 * (bh + gap) - gap + 8)], fill='#ececec', width=1)
  d.text((X(ms), top + 4 * (bh + gap) - gap + 16), f'{ms}', font=f(16), fill='#666666', anchor='mt')
d.text(((x0 + x1) / 2, top + 4 * (bh + gap) - gap + 44), 'GPU time (ms)', font=f(17), fill='#666666', anchor='mt')
for i, (name, hw, target, ms) in enumerate(tiers):
  y = top + i * (bh + gap)
  d.text((70, y + 18), name, font=f(22, True), fill='#191919'); d.text((70, y + 52), hw, font=f(15), fill='#666666')
  x = X(0)
  for k, v in enumerate(ms):
    if v <= 0: continue
    xe = X(sum(ms[:k + 1]))
    d.rounded_rectangle([x, y, xe - 2, y + bh], radius=4 if k in (0, 6) else 0, fill=cols[k])
    if xe - x > 44: d.text(((x + xe - 2) / 2, y + bh / 2), f'{v:.1f}', font=f(16, True), fill='#ffffff' if k in (0, 5, 6) else '#191919', anchor='mm')
    x = xe
  tot = sum(ms); xt = X(target)
  # headroom
  d.rectangle([x, y + 10, xt, y + bh - 10], fill='#e3e3e3')
  if xt - x > 70: d.text(((x + xt) / 2, y + bh / 2), f'+{target - tot:.1f}', font=f(16), fill='#555555', anchor='mm')
  for yy in range(int(y - 12), int(y + bh + 12), 8): d.line([(xt, yy), (xt, yy + 4)], fill='#191919', width=2)
  if xt > 1400:
    d.text((xt - 8, y - 14), f'{target:.1f} ms target', font=f(15, True), fill='#191919', anchor='ra'); d.text((xt - 8, y + bh + 2), f'used {tot:.1f}', font=f(14), fill='#666666', anchor='ra')
  else:
    d.text((xt + 8, y - 14), f'{target:.1f} ms target', font=f(15, True), fill='#191919'); d.text((xt + 8, y + bh - 4), f'used {tot:.1f}', font=f(14), fill='#666666')
# legend
lx, ly = 70, 820
for k, p in enumerate(passes):
  d.rounded_rectangle([lx, ly, lx + 22, ly + 22], radius=4, fill=cols[k]); d.text((lx + 30, ly + 11), p, font=f(17), fill='#191919', anchor='lm')
  lx += 52 + d.textlength(p, font=f(17))
d.rounded_rectangle([lx, ly, lx + 22, ly + 22], radius=4, fill='#e3e3e3'); d.text((lx + 30, ly + 11), 'Headroom', font=f(17), fill='#191919', anchor='lm')
im.save(sys.argv[1] if len(sys.argv) > 1 else '/tmp/fb.png', optimize=True)
