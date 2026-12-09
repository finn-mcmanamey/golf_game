#!/usr/bin/env python3
"""v1.2 step after build10.py: copy the v1.2 wording of 10b_phase_table.md (goal, deliverable, test checks)
into 10c_roadmap.json. IDs, deps, days, tiers, dates, gates and test IDs/kinds must already match; the script stops if not.
Usage: python3 sync10c_v12.py <10b.md> <10c.json in> <10c.json out>"""
import json, sys, re, datetime as dt

MD, JIN, JOUT = sys.argv[1:4]
d = json.load(open(JIN))
ABBR = {'automated': 'A', 'bot': 'B', 'capture+review': 'C', 'human playtest': 'H', 'manual check': 'M'}
fd = lambda s: dt.date.fromisoformat(s).strftime('%d %b %y')

rows = {}
for line in open(MD, encoding='utf-8'):
    if not re.match(r'^\| P\d', line):
        continue
    cells = line.rstrip('\n').strip('|').split(' | ')
    assert len(cells) == 8, (len(cells), line[:80])
    rows[cells[0].strip()] = [c.strip() for c in cells]

assert len(rows) == len(d['phases']), (len(rows), len(d['phases']))
gate_phases = {g['phase'] for g in d['gates']}
changed = []
for p in d['phases']:
    pid, goal, deps, deliv, days, tier, dates, tests = rows[p['id']]
    # structural fields must be identical: this step only changes wording
    assert deps == (', '.join(p['deps']) or 'none'), pid
    assert int(days) == p['devDays'] and tier == p['tier'], pid
    assert dates == f"{fd(p['start'])}-{fd(p['end'])}", pid
    if pid in gate_phases:
        assert goal.startswith('**') and goal.endswith('**'), pid
        goal = goal[2:-2]
    tl = tests.split('<br>')
    assert len(tl) == len(p['tests']), pid
    new_tests = []
    for t, cell in zip(p['tests'], tl):
        m = re.match(r'^`([^`]+)` ([ABCHM]): (.*)$', cell)
        assert m and m.group(1) == t['id'] and m.group(2) == ABBR[t['kind']], (pid, cell[:60])
        if t['check'] != m.group(3):
            changed.append((t['id'], 'check'))
        new_tests.append({**t, 'check': m.group(3)})
    for k, v in (('goal', goal), ('deliverable', deliv)):
        if p[k] != v:
            changed.append((pid, k))
        p[k] = v
    p['tests'] = new_tests

d['version'] = '1.2'
d['canon'] = '00_CANON.md v1.2'
d['engine'] = ('Unity 6000.6.12f1 (URP; 6.3 LTS fallback), C#, Steamworks.NET, FMOD for Unity + Steam Audio; '
               'characters code-built in Blender + CC0 (no paid Meshy)')
d['wordingNote'] = 'v1.2 changed wording only (synced from 10b_phase_table.md); phase IDs, days, dates and test IDs are as in v1.1.'
json.dump(d, open(JOUT, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print(len(changed), 'fields changed')
for c in changed:
    print(' ', *c)
