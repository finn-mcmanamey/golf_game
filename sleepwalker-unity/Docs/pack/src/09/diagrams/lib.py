from PIL import Image, ImageDraw, ImageFont
import math
F = '/usr/share/fonts/opentype/inter/'
def font(size, w='Regular'):
    return ImageFont.truetype(F + f'Inter-{w}.otf', size)
MONO = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', s)
BG = (16, 17, 25); PANEL = (26, 28, 40); INK = (232, 230, 240); DIM = (150, 152, 170); FAINT = (70, 74, 92)
TEAL = (94, 200, 192); AMBER = (230, 180, 80); VIOLET = (167, 139, 250); GREEN = (127, 176, 105)
STEEL = (138, 164, 200); RED = (229, 83, 75); PINK = (220, 120, 180)
def canvas(w=1600, h=900):
    im = Image.new('RGB', (w, h), BG); return im, ImageDraw.Draw(im)
def mix(c, a, base=PANEL):
    return tuple(int(base[i] * (1 - a) + c[i] * a) for i in range(3))
def rbox(d, box, col, fill_a=0.14, r=14, w=2, fill=None):
    d.rounded_rectangle(box, r, fill=fill or mix(col, fill_a), outline=col, width=w)
def wrap(d, text, f, maxw):
    out = []
    for para in text.split('\n'):
        words, line = para.split(' '), ''
        for wd in words:
            t = (line + ' ' + wd).strip()
            if d.textlength(t, font=f) <= maxw or not line: line = t
            else: out.append(line); line = wd
        out.append(line)
    return out
def text_block(d, xy, text, f, col=INK, maxw=10000, lh=1.25, anchor='la'):
    x, y = xy; lines = wrap(d, text, f, maxw); s = f.size * lh
    for i, ln in enumerate(lines):
        if anchor == 'ma': d.text((x, y + i * s), ln, font=f, fill=col, anchor='ma')
        else: d.text((x, y + i * s), ln, font=f, fill=col)
    return y + len(lines) * s
def text_center(d, box, text, f, col=INK, lh=1.2):
    x0, y0, x1, y1 = box; lines = wrap(d, text, f, x1 - x0 - 16); s = f.size * lh
    y = (y0 + y1) / 2 - len(lines) * s / 2 + (s - f.size) / 2
    for i, ln in enumerate(lines): d.text(((x0 + x1) / 2, y + i * s), ln, font=f, fill=col, anchor='ma')
def arrow(d, pts, col, w=3, head=13, dash=0):
    pts = [tuple(p) for p in pts]
    for a, b in zip(pts, pts[1:]):
        if dash:
            L = math.dist(a, b); n = int(L // dash)
            for i in range(0, n, 2):
                t0, t1 = i / n, min(1, (i + 1) / n)
                d.line([(a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0), (a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1)], fill=col, width=w)
        else: d.line([a, b], fill=col, width=w)
    a, b = pts[-2], pts[-1]; ang = math.atan2(b[1] - a[1], b[0] - a[0])
    p1 = (b[0] - head * math.cos(ang - 0.42), b[1] - head * math.sin(ang - 0.42))
    p2 = (b[0] - head * math.cos(ang + 0.42), b[1] - head * math.sin(ang + 0.42))
    d.polygon([b, p1, p2], fill=col)
def title(d, t, sub=None):
    d.text((48, 34), t, font=font(34, 'Bold'), fill=INK)
    if sub: d.text((48, 80), sub, font=font(18), fill=DIM)
def pill(d, xy, text, col, f=None):
    f = f or font(14, 'SemiBold'); x, y = xy; w = d.textlength(text, font=f) + 20
    d.rounded_rectangle((x, y, x + w, y + 24), 12, fill=mix(col, 0.3), outline=col, width=1)
    d.text((x + 10, y + 4), text, font=f, fill=INK); return x + w
