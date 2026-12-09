# Draws the ELSEWHERE app icon: night sky, crescent moon, a train crossing a track.
import sys
from PIL import Image, ImageDraw, ImageFilter
S = 1024
img = Image.new("RGBA", (S, S))
sky = Image.new("RGBA", (S, S))
d = ImageDraw.Draw(sky)
for y in range(S):  # vertical gradient: deep navy -> dusk violet
    t = y / S
    d.line([(0, y), (S, y)], fill=(int(14 + 70*t), int(18 + 20*t), int(48 + 60*t), 255))
moon = Image.new("L", (S, S)); m = ImageDraw.Draw(moon)
m.ellipse((600, 160, 860, 420), fill=255); m.ellipse((540, 120, 790, 370), fill=0)  # crescent mask
glow = Image.new("RGBA", (S, S), (255, 214, 140, 0)); glow.putalpha(moon.filter(ImageFilter.GaussianBlur(40)).point(lambda a: a * 0.7))
sky = Image.alpha_composite(sky, glow)
sky.paste((255, 226, 160, 255), (0, 0), moon)
d = ImageDraw.Draw(sky)
for x, y, r in [(160,180,6),(300,110,4),(420,260,5),(220,380,3),(480,150,3),(120,520,4),(900,560,4)]:
    d.ellipse((x-r, y-r, x+r, y+r), fill=(255, 255, 240, 255))
ink = (8, 8, 20, 255)
d.polygon([(0, 700), (260, 600), (520, 690), (760, 590), (1024, 680), (1024, 1024), (0, 1024)], fill=(30, 26, 60, 255))  # hills
d.rectangle((0, 800, S, 1024), fill=ink)                              # ground
d.rectangle((0, 790, S, 806), fill=(200, 170, 120, 255))              # rail
# train: loco + two cars with lit windows
d.rounded_rectangle((150, 650, 420, 790), 18, fill=ink); d.rectangle((380, 600, 420, 650), fill=ink)
d.rounded_rectangle((440, 670, 640, 790), 14, fill=ink); d.rounded_rectangle((660, 670, 860, 790), 14, fill=ink)
for x0 in (190, 260, 470, 540, 690, 760):
    d.rectangle((x0, 690, x0 + 50, 730), fill=(255, 200, 110, 255))
d.polygon([(150, 790), (110, 790), (150, 740)], fill=ink)             # cow-catcher
mask = Image.new("L", (S, S)); ImageDraw.Draw(mask).rounded_rectangle((0, 0, S-1, S-1), 200, fill=255)
img.paste(sky, (0, 0), mask)
img.save(sys.argv[1])
