#!/usr/bin/env python3
"""Gantt + risk heat map pages (SVG in HTML) for chapter 10 v1.1, in the v1.0 visual style.
Usage: python3 svg10.py <10c json> <scenes dir>"""
import json, sys, datetime as dt
from xml.sax.saxutils import escape

d = json.load(open(sys.argv[1]))
SC = sys.argv[2]
BG, FG, DIM, FAINT = '#15161b', '#efefef', '#a3a3a8', '#6f7280'
COL = {'sys': '#3b8eea', 'content': '#06a88a', 'ship': '#e8662a', 'mkt': '#9b87f5'}
KIND = {'FND': 'sys', 'PSH': 'sys', 'CMB': 'sys', 'DAY': 'sys', 'PRD': 'sys', 'VS1': 'content', 'HMB': 'content',
        'ART': 'content', 'STP': 'ship', 'DMO': 'ship', 'REL': 'ship'}


def t(x, y, s, size=13, fill=FG, anchor='start', weight=400, extra=''):
    return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" font-weight="{weight}" {extra}>{escape(s)}</text>'


def page(svg):
    return ('<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:%s} '
            "text{font-family:Inter,'DejaVu Sans',sans-serif}</style></head><body>\n"
            '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">%s</svg>'
            '<script>window.__done=true</script></body></html>') % (BG, svg)


def diamond(x, y, r=9, fill='#f4f4f4'):
    return f'<path d="M{x} {y-r} L{x+r} {y} L{x} {y+r} L{x-r} {y} Z" fill="{fill}" stroke="#15161b" stroke-width="2"/>'


# ---------------- Gantt ----------------
D0, D1 = dt.date(2026, 12, 1), dt.date(2029, 12, 31)
X0, X1 = 320, 1540


def X(date):
    if isinstance(date, str): date = dt.date.fromisoformat(date)
    return X0 + (date - D0).days / (D1 - D0).days * (X1 - X0)


tot = d['totals']
launch = dt.date.fromisoformat(d['launch'])
s = [f'<rect width="1600" height="900" fill="{BG}"/>',
     t(60, 62, f"SLEEPWALKER roadmap v1.2 (Unity 6000.6): {tot['phases']} phases, Dec 2026 to launch {launch.strftime('%b %Y')}", 30, weight=700),
     t(60, 94, f"{tot['devDays']} dev-days at 4.4 focused days a week with 15 % contingency. Diamonds are gates; dots on bars mark the new Unity and character phases.", 17, DIM)]
for y in (2027, 2028, 2029):
    for m in (1, 4, 7, 10):
        x = X(dt.date(y, m, 1))
        if m == 1:
            s.append(f'<line x1="{x:.1f}" y1="120" x2="{x:.1f}" y2="808" stroke="#3a3d47" stroke-width="1.5"/>')
            s.append(t(x + 6, 136, str(y), 15, DIM, weight=600))
        else:
            s.append(f'<line x1="{x:.1f}" y1="144" x2="{x:.1f}" y2="808" stroke="#2c2e36" stroke-width="1"/>')
            s.append(t(x + 4, 136, {4: 'Apr', 7: 'Jul', 10: 'Oct'}[m], 13, FAINT))
newph = {p['id']: p for p in d['phases'] if p['id'] in ('P000', 'P011a', 'P079a', 'P126a')}
rowy = {}
for i, b in enumerate(d['blocks']):
    y = 150 + i * 54
    rowy[b['code']] = y
    if i % 2 == 0:
        s.append(f'<rect x="40" y="{y}" width="1520" height="54" fill="#1b1c22"/>')
    s.append(t(60, y + 22, b['name'], 16, weight=600))
    s.append(t(60, y + 41, f"{b['code']} · {b['phaseCount']} phases · {b['devDays']} dev-days", 13, DIM))
    if b['code'] == 'REL':
        # REL is split by the pinned Fest week: draw each phase as its own small bar
        for p in d['phases']:
            if p['block'] != 'REL': continue
            xa, xb = X(p['start']), X(p['end'])
            s.append(f'<rect x="{xa:.1f}" y="{y+15}" width="{max(3, xb-xa-1):.1f}" height="24" rx="3" fill="{COL["ship"]}"/>')
    else:
        xa, xb = X(b['start']), X(b['end'])
        s.append(f'<rect x="{xa:.1f}" y="{y+15}" width="{xb-xa:.1f}" height="24" rx="4" fill="{COL[KIND[b["code"]]]}"/>')
    for p in newph.values():
        if p['block'] == b['code']:
            xm = (X(p['start']) + X(p['end'])) / 2
            s.append(f'<circle cx="{xm:.1f}" cy="{y+27}" r="5" fill="#ffd166" stroke="#15161b" stroke-width="1.5"/>')
# gates
late = []
for g in d['gates']:
    code = next(p['block'] for p in d['phases'] if p['id'] == g['phase'])
    y = rowy[code] + 27
    x = X(g['date'])
    s.append(diamond(x, y))
    name = g['gate'].split(' ')[0]
    if code == 'REL':
        late.append((g, x, y))
    else:
        s.append(t(x + 14, y - 10, name, 13, weight=700))
labels = [('G6 Next Fest', 649), ('G7 RC', 681), ('G8 Launch', 715)]
for (g, x, y), (lab, ly) in zip(late, labels):
    lx = 1488 if lab != 'G8 Launch' else 1500
    s.append(f'<line x1="{x:.1f}" y1="{y:.1f}" x2="{lx-4}" y2="{ly-4}" stroke="#bdbdbd" stroke-width="1"/>')
    s.append(t(lx, ly, lab, 12.5, weight=700))
# marketing track
s.append(f'<line x1="40" y1="748" x2="1570" y2="748" stroke="#3a3d47" stroke-width="1"/>')
s.append(t(60, 778, 'Marketing track', 16, weight=600))
s.append(t(60, 797, 'page live to launch: devlog 2×/month', 13, DIM))
g = {x['gate'].split(' ')[0]: x['date'] for x in d['gates']}
ev = [('Page + trailer', g['G3'], 'up'), ('Scream Fest 28', '2028-10-26', 'up'), ('Public demo', g['G4b'], 'down'),
      ('Next Fest', d['nextFest'][0], 'down'), (f"Launch {launch.strftime('%d %b')}", d['launch'], 'up')]
xa, xb = X(g['G3']), X(d['launch'])
s.append(f'<line x1="{xa:.1f}" y1="774" x2="{xb:.1f}" y2="774" stroke="#5b4f9a" stroke-width="6" stroke-linecap="round"/>')
for lab, date, pos in ev:
    x = X(date)
    s.append(f'<circle cx="{x:.1f}" cy="774" r="7" fill="{COL["mkt"]}" stroke="#15161b" stroke-width="2"/>')
    s.append(t(x, 758 if pos == 'up' else 804, lab, 12.5, anchor='middle', weight=600))
# legend
lx = 300
for lab, c in [('Systems', COL['sys']), ('Content (homes, art, audio)', COL['content']), ('Ship and market', COL['ship']), ('Marketing events', COL['mkt'])]:
    s.append(f'<rect x="{lx}" y="853" width="18" height="14" rx="3" fill="{c}"/>')
    s.append(t(lx + 26, 866, lab, 14, DIM))
    lx += 26 + len(lab) * 7.6 + 40
s.append(f'<circle cx="{lx+8}" cy="860" r="6" fill="#ffd166"/>')
s.append(t(lx + 22, 866, 'New in v1.1 (P000, P011a, P079a, P126a)', 14, DIM))
lx += 22 + 40 * 7.4 + 30
s.append(diamond(lx + 8, 860, 8))
s.append(t(lx + 24, 866, 'Gate', 14, DIM))
open(f'{SC}/10_gantt_roadmap.html', 'w').write(page(''.join(s)))

# ---------------- risk heat map ----------------
R = [('R01', 'Push does not read in first person', 4, 5), ('R02', 'Scope of 8 homes / 29 nights', 4, 5),
     ('R03', 'Art quality: CC0 + code-built characters', 4, 4), ('R07', 'Too few wishlists', 4, 4), ('R06', 'Solo burnout or illness', 3, 5),
     ('R04', 'Scare fatigue over 10 h', 3, 4), ('R05', 'Combat + Tether overload', 3, 4), ('R11', 'Story emotion misses', 3, 4),
     ('R09', 'Unity URP perf / PSO stutter', 3, 3), ('R12', 'AI-written code drifts', 3, 3), ('R15', 'Not enough fresh testers', 3, 3),
     ('R17', 'Code-built characters off-model', 3, 3), ('R13', 'Asset licence problem', 2, 4), ('R08', 'Next Fest slot changes', 2, 3),
     ('R10', 'Determinism breaks', 2, 3), ('R14', 'Motion sickness', 2, 3), ('R16', 'Unity terms or price change', 2, 3)]


def heat(score):
    stops = [(1, (42, 35, 32)), (5, (125, 60, 29)), (10, (194, 79, 23)), (15, (228, 102, 32)), (20, (247, 143, 76)), (25, (255, 164, 99))]
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        if a <= score <= b:
            f = (score - a) / (b - a)
            return '#%02x%02x%02x' % tuple(int(ca[i] + (cb[i] - ca[i]) * f) for i in range(3))


s = [f'<rect width="1600" height="900" fill="{BG}"/>',
     t(60, 62, f'Risk heat map: {len(R)} risks by likelihood and impact (v1.2)', 30, weight=700),
     t(60, 94, 'Score = likelihood × impact (1-5 each). R16 and R17 are new with Unity and the code-built characters; R09 is now about Unity. Full register in section 7.', 17, DIM)]
CW, GX, GY = 132, 230, 140
for L in range(1, 6):
    for I in range(1, 6):
        x, y = GX + (I - 1) * CW, GY + (5 - L) * CW
        sc = L * I
        s.append(f'<rect x="{x}" y="{y}" width="129" height="129" rx="6" fill="{heat(sc)}"/>')
        s.append(t(x + 120, y + 22, str(sc), 13, '#2a1608' if sc >= 15 else '#ffffff', 'end', 600, 'opacity="0.55"'))
for i in range(1, 6):
    s.append(t(GX + (i - 1) * CW + 66, 824, str(i), 15, DIM, 'middle'))
    s.append(t(214, GY + (5 - i) * CW + 71, str(i), 15, DIM, 'end'))
s.append(t(GX + 330, 852, 'Impact →', 16, anchor='middle', weight=600))
s.append(t(180, 470, 'Likelihood →', 16, anchor='middle', weight=600, extra='transform="rotate(-90 180 470)"'))
cells = {}
for rid, name, L, I in R:
    cells.setdefault((L, I), []).append(rid)
for (L, I), ids in cells.items():
    x0, y0 = GX + (I - 1) * CW + 10, GY + (5 - L) * CW + 30
    for k, rid in enumerate(ids):
        x, y = x0 + (k % 2) * 56, y0 + (k // 2) * 34
        dark = L * I >= 15
        bg, fg = ('#1b1209', FG) if dark else (FG, '#1b1209')
        if rid in ('R16', 'R17'):
            bg, fg = '#ffd166', '#1b1209'
        s.append(f'<rect x="{x}" y="{y}" width="52" height="27" rx="13" fill="{bg}"/>')
        s.append(t(x + 26, y + 19, rid, 14, fg, 'middle', 700))
s.append(t(960, 150, 'Ranked by score', 18, weight=700))
for k, (rid, name, L, I) in enumerate(sorted(R, key=lambda r: -r[2] * r[3])):
    y = 166 + k * 38
    sc = L * I
    s.append(f'<rect x="960" y="{y}" width="44" height="28" rx="14" fill="{heat(sc)}"/>')
    s.append(t(982, y + 20, str(sc), 14, '#1b1209' if sc >= 15 else '#ffffff', 'middle', 700))
    s.append(t(1018, y + 20, rid, 15, '#ffd166' if rid in ('R16', 'R17') else FG, weight=700))
    s.append(t(1068, y + 20, name, 15, '#c9cad0'))
    s.append(t(1530, y + 20, f'L{L} I{I}', 13, DIM, 'end'))
open(f'{SC}/10_risk_heatmap.html', 'w').write(page(''.join(s)))
print('ok')
