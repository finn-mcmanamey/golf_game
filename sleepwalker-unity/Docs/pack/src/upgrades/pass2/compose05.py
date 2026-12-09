# Compose the chapter 05 bestiary sheets: title band (40 px) + two 1600x430 strips, divider at y=470.
import sys
from PIL import Image, ImageDraw, ImageFont
top, bot, out, title, sub = sys.argv[1:6]
im = Image.new('RGB', (1600, 900), (14, 12, 20))
im.paste(Image.open(top).convert('RGB'), (0, 40)); im.paste(Image.open(bot).convert('RGB'), (0, 470))
d = ImageDraw.Draw(im)
d.rectangle([0, 0, 1600, 39], fill=(14, 12, 20)); d.rectangle([0, 470, 1600, 471], fill=(58, 46, 52))
T = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', 24); S = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
d.text((40, 7), title, font=T, fill=(239, 226, 210)); x = 40 + d.textlength(title, font=T) + 24
d.text((x, 15), sub, font=S, fill=(184, 168, 160))
im.save(out)
