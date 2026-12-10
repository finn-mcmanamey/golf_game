# Composes the three 534x900 falling-asleep panels into one 1600x900 strip with labels (06b).
# usage: python3 06b_fall_asleep_strip.py <dir with 06b_fall_asleep_t{0,0.5,1}.png> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
F = '/home/user/render/fonts/'
mono = ImageFont.truetype(F + 'DMMono-Regular.ttf', 15)
serif = ImageFont.truetype(F + 'InstrumentSerif-Italic.ttf', 21)
labels = [('1 · LIGHTS OUT, 9:30 PM', 'the real room; Theo is frost, no Tether yet'),
          ('2 · FALLING', 'the room grows toward x2, her letters show through'),
          ('3 · NIGHT 1, HOUR 1', 'the dream: still water, the Sleeper, the Tether')]
strip = Image.new('RGB', (1600, 900), (6, 7, 10))
for i, t in enumerate(['0', '0.5', '1']):
    im = Image.open(f'{src}/06b_fall_asleep_t{t}.png').convert('RGB').crop((1, 0, 533, 900))
    # a soft dark band at the foot of each panel for the label
    band = Image.new('L', (532, 900), 0); d = ImageDraw.Draw(band)
    for y in range(760, 900): d.line([(0, y), (532, y)], fill=int(210 * min(1, (y - 760) / 90)))
    im = Image.composite(Image.new('RGB', (532, 900), (8, 9, 14)), im, band)
    dr = ImageDraw.Draw(im)
    dr.text((28, 834), labels[i][0], font=mono, fill=(232, 226, 212))
    dr.text((28, 856), labels[i][1], font=serif, fill=(184, 200, 224))
    strip.paste(im, (i * 534, 0))
strip.save(out)
