# Chapter 14 diagram: dependency graph of the Tonight + Next work items, laid out by dependency depth.
# Reads items14.py (the same list the chapter's tables come from). Usage: python3 d14_build_order.py OUT.png
import sys, math
from PIL import Image, ImageDraw, ImageFont
from items14 import ITEMS, CH12_MAP, BY_ID, critical_path

S = 2                                   # supersample factor for smooth curves
W, H = 1600, 900
F = '/usr/share/fonts/opentype/inter/'
def font(px, w='Regular'): return ImageFont.truetype(F + f'Inter-{w}.otf', int(px * S))
BG = (16, 17, 25); INK = (232, 230, 240); DIM = (150, 152, 170)
TONIGHT = (236, 170, 72); NEXT = (94, 200, 192); CRIT = (240, 96, 84); STAR = (255, 214, 120)
def mix(c, a, base=BG): return tuple(int(base[i] * (1 - a) + c[i] * a) for i in range(3))

sel = [i for i in ITEMS if i['g'] in ('Tonight', 'Next')]
by = {i['id']: i for i in sel}
depth = {}
for it in sel: depth[it['id']] = 1 + max([depth[d] for d in it['deps'] if d in by] or [-1])
ncol = max(depth.values()) + 1

crit, crit_h = critical_path(('Tonight', 'Next'))
crit_edges = {(crit[i], crit[i + 1]) for i in range(len(crit) - 1)}
# ch12's must-haves: its first five v1 changes, plus the safety net and the build that always runs last
must = {'T01', 'T12'} | {i for n in range(1, 6) for i in CH12_MAP[n] if BY_ID[i]['g'] == 'Tonight'}

# layout: Tonight in the upper band, Next in the lower band, columns by depth, rows ordered by parents' rows
x0, colw, nodew, nodeh, gap = 40, 172, 140, 46, 10
bands = {'Tonight': (124, 458), 'Next': (494, 806)}
pos = {}
for c in range(ncol):
    for g, (top, bot) in bands.items():
        col = [i for i in sel if depth[i['id']] == c and i['g'] == g]
        def bary(it):
            ys = [pos[d][1] for d in it['deps'] if d in pos]
            return sum(ys) / len(ys) if ys else 0
        col.sort(key=bary)
        n = len(col)
        if not n: continue
        span = n * nodeh + (n - 1) * gap
        assert span <= bot - top - 8, f"column {c} of {g} does not fit"
        y = (top + bot) / 2 - span / 2 + 4
        for it in col:
            pos[it['id']] = (x0 + c * colw, y); y += nodeh + gap

im = Image.new('RGB', (W * S, H * S), BG); d = ImageDraw.Draw(im)
def P(x, y): return (x * S, y * S)

# title and band labels
d.text(P(40, 24), 'Chapter 14 · build order: Tonight and Next (v1.1)', font=font(32, 'Bold'), fill=INK)
d.text(P(40, 68), 'Each box is one small, testable work item; arrows run from a prerequisite to the item that needs it. Columns are dependency depth. '
       'Dashed boxes upgrade something the PC build already has.', font=font(15.5), fill=DIM)
for g, (top, bot), col in (('TONIGHT  ·  onboarding v1 (ch12 §7) on the existing greybox, in priority order', bands['Tonight'], TONIGHT),
                           ('NEXT  ·  deterministic rules core, Home 1, Waking Hour v0', bands['Next'], NEXT)):
    d.rounded_rectangle((P(22, top - 24) + P(W - 22, bot + 4)), 12 * S, fill=mix(col, 0.05), outline=mix(col, 0.25), width=S)
    d.text(P(W - 36, top - 19), g, font=font(13, 'SemiBold'), fill=mix(col, 0.9), anchor='ra')

def bez(p0, p3, n=40):
    dx = max(16, (p3[0] - p0[0]) * 0.5)
    p1, p2 = (p0[0] + dx, p0[1]), (p3[0] - dx, p3[1])
    pts = []
    for k in range(n + 1):
        t = k / n; u = 1 - t
        pts.append((u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0],
                    u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1]))
    return pts

def edge(a, b, colr, w):
    (ax, ay), (bx, by_) = pos[a], pos[b]
    p0 = (ax + nodew, ay + nodeh / 2); p3 = (bx - 6, by_ + nodeh / 2)
    pts = bez(p0, p3)
    d.line([P(*p) for p in pts], fill=colr, width=int(w * S), joint='curve')
    (qx, qy), (rx, ry) = pts[-2], pts[-1]; ang = math.atan2(ry - qy, rx - qx); h = 9
    tip = (rx + 6, ry)
    d.polygon([P(*tip), P(tip[0] - h * math.cos(ang - 0.45), tip[1] - h * math.sin(ang - 0.45)),
               P(tip[0] - h * math.cos(ang + 0.45), tip[1] - h * math.sin(ang + 0.45))], fill=colr)

for it in sel:                                  # ordinary edges first, critical chain on top
    for dep in it['deps']:
        if dep in by and (dep, it['id']) not in crit_edges:
            src = by[dep]['g']; colr = mix(TONIGHT if src == 'Tonight' else NEXT, 0.40)
            edge(dep, it['id'], colr, 1.5)
for a, b in crit_edges: edge(a, b, CRIT, 3.2)

def dashes(x, y, w, h, fill, lw):
    """Cut gaps into a box outline so it reads as dashed (gaps painted in the box's fill)."""
    seg, gapl, r = 7, 5, 10
    for xx in range(int(x + r), int(x + w - r), seg + gapl):
        for yy in (y, y + h):
            d.line([P(xx + seg, yy), P(min(xx + seg + gapl, x + w - r), yy)], fill=fill, width=int((lw + 2) * S))
    for yy in range(int(y + r), int(y + h - r), seg + gapl):
        for xx in (x, x + w):
            d.line([P(xx, yy + seg), P(xx, min(yy + seg + gapl, y + h - r))], fill=fill, width=int((lw + 2) * S))

def star(cx, cy, r, fill):
    pts = []
    for k in range(10):
        a = -math.pi / 2 + k * math.pi / 5; rr = r if k % 2 == 0 else r * 0.45
        pts.append(P(cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d.polygon(pts, fill=fill)

for it in sel:
    x, y = pos[it['id']]; col = TONIGHT if it['g'] == 'Tonight' else NEXT
    oncrit = it['id'] in crit
    fill = mix(col, 0.20); lw = 3 if oncrit else 2
    d.rounded_rectangle((P(x, y) + P(x + nodew, y + nodeh)), 9 * S, fill=fill, outline=CRIT if oncrit else col, width=int(lw * S))
    if it['status'] == 'upgrade': dashes(x, y, nodew, nodeh, BG, lw)
    d.text(P(x + 10, y + 5), it['id'], font=font(15, 'Bold'), fill=INK)
    if it['id'] in must: star(x + 52, y + 14, 6.5, STAR)
    d.text(P(x + nodew - 10, y + 7), f"{it['hours']:g} h", font=font(12, 'Medium'), fill=mix(INK, 0.6), anchor='ra')
    d.text(P(x + 10, y + 25), it['short'], font=font(13, 'Medium'), fill=mix(INK, 0.92))

# legend
ly = 830
def chip(x, col, label, outline=None, dashed=False):
    d.rounded_rectangle((P(x, ly) + P(x + 26, ly + 18)), 5 * S, fill=mix(col, 0.2), outline=outline or col, width=2 * S)
    if dashed: dashes(x, ly, 26, 18, BG, 2)
    d.text(P(x + 36, ly + 1), label, font=font(14), fill=INK)
    return x + 36 + d.textlength(label, font=font(14)) / S + 26
tn = [i for i in sel if i['g'] == 'Tonight']; nx = [i for i in sel if i['g'] == 'Next']
x = chip(40, TONIGHT, f"Tonight: {len(tn)} items, {sum(i['hours'] for i in tn):g} h")
x = chip(x, NEXT, f"Next: {len(nx)} items, {sum(i['hours'] for i in nx):g} h")
x = chip(x, (120, 120, 130), "Upgrade of a PC feature", dashed=True)
star(x + 8, ly + 9, 8, STAR); d.text(P(x + 24, ly + 1), "ch12 must-have", font=font(14), fill=INK)
x += 24 + d.textlength("ch12 must-have", font=font(14)) / S + 26
x = chip(x, (90, 90, 100), f"Longest chain: {' > '.join(crit)} ({crit_h:g} h)", outline=CRIT)
d.text(P(40, 864), 'Hours are focused estimates for Claude working on the PC with Unity open, tests included; human playtests excluded. '
       'Source: pack/src/14/items14.py.', font=font(13), fill=DIM)

im = im.resize((W, H), Image.LANCZOS)
im.save(sys.argv[1] if len(sys.argv) > 1 else 'out.png', optimize=True)
print('critical', crit, crit_h, 'legend ends at', round(x))
