# 06b: shrink renders under 1.5 MB. A 256-colour palette from the image's own median cut (236 entries) plus 20 fixed
# signal colours from 06 (Tether, hazard, enemy amber, lucidity, Sleeper candle, chalk, HUD ink) so small signals keep their hue.
# usage: python3 06b_shrink.py in.png out.png
import sys
from PIL import Image
SIGNAL = ['5fd3d0', '9fe6e8', '3a8a88', 'ff4f45', 'ff9a8a', 'a03030', '2a0c0a', 'ffa23a', 'c87a2a', 'cdb8ff', '7a6a9a',
          'ffe9c4', 'ffd9a0', 'b8c8e0', 'e8e2d4', 'cfe9f4', 'ffc46b', 'ff7a2e', 'ffffff', '000000']
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
base = im.quantize(colors=256 - len(SIGNAL), method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
pal = base.getpalette()[:3 * (256 - len(SIGNAL))]
for h in SIGNAL: pal += [int(h[i:i + 2], 16) for i in (0, 2, 4)]
pimg = Image.new('P', (1, 1)); pimg.putpalette(pal)
im.quantize(palette=pimg, dither=Image.Dither.FLOYDSTEINBERG).save(out, optimize=True)
