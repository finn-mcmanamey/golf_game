import sys; sys.path.insert(0, '.')
from lib import *
im, d = canvas()
title(d, 'Saves: slots, autosave at dusk, versioning and migration', 'A bad or old save never overwrites a good one. Every load goes through the same five checks.')
# left: folder layout
rbox(d, (48, 124, 520, 560), STEEL, 0.08)
d.text((68, 140), 'persistentDataPath/saves/   (Steam Auto-Cloud syncs it)', font=font(16, 'Bold'), fill=STEEL)
files = [('slot_1/', ''), ('  manual.sav', 'player save (Waking Hour only)'), ('  auto_0.sav', 'newest autosave (dusk)'), ('  auto_1.sav', 'previous (ring of 3)'), ('  auto_2.sav', ''),
         ('  last_good.bak', 'copy of the last save that loaded'), ('  meta.json', 'thumbnail, home, hours, version'),
         ('slot_2/  slot_3/', 'same layout'), ('replays/', 'inputs; tonight = checkpoint'), ('../settings.json', 'NOT in saves: per machine'), ('../telemetry/', 'local only, opt-in')]
y = 178
for n, why in files:
    col = INK if not n.startswith('../settings') else DIM
    d.text((72, y), n, font=MONO(16), fill=col); d.text((270, y + 1), why, font=font(14), fill=DIM); y += 33
# envelope
rbox(d, (48, 580, 520, 860), VIOLET, 0.10)
d.text((68, 596), 'Envelope (JSON, gzip)  Sleepwalker.Saves, pure C#', font=font(17, 'Bold'), fill=VIOLET)
env = ['magic: "SLPW"', 'save_version: 4', 'game_version: "0.9.2"', 'data.homes.h01_unsent.rules_version: 2', 'content_hash: "a91f..."', 'written_at: tick + UTC', 'crc: FNV-1a of data', 'data: { run, homes, prep, journal }']
y = 630
for e in env: d.text((72, y), e, font=MONO(15), fill=INK); y += 27
# right: load pipeline
x0 = 570
d.text((x0, 124), 'LOAD PIPELINE', font=font(17, 'Bold'), fill=AMBER)
steps = [('1  read + crc', 'cut short or bit-rot?', 'try auto_1, auto_2, last_good.bak'),
         ('2  magic + version', 'newer than this build?', 'refuse: "made by a newer version"'),
         ('3  migrate chain', 'v1 -> v2 -> v3 -> v4', 'pure functions, one per step, tested'),
         ('4  validate', 'invariants hold?', 'reject with a plain reason, keep old'),
         ('5  go live', 'copy to last_good.bak', 'note shown if migrated')]
y = 156
for i, (h, q, fail) in enumerate(steps):
    col = GREEN if i == 4 else AMBER
    rbox(d, (x0, y, x0 + 330, y + 98), col, 0.16, 10)
    d.text((x0 + 16, y + 12), h, font=font(18, 'Bold'), fill=INK)
    d.text((x0 + 16, y + 42), q, font=font(15), fill=(200, 202, 215))
    d.text((x0 + 16, y + 66), fail if i == 2 or i == 4 else '', font=font(14), fill=DIM)
    if i not in (2, 4):
        arrow(d, [(x0 + 332, y + 49), (x0 + 400, y + 49)], RED, 2, 9)
        d.text((x0 + 408, y + 38), 'fail: ' + fail, font=font(14), fill=RED)
    if i < 4: arrow(d, [(x0 + 165, y + 100), (x0 + 165, y + 128)], INK, 2, 9)
    y += 130
# migration detail
rbox(d, (1000, 412, 1552, 530), VIOLET, 0.08)
d.text((1020, 424), 'Migration rule', font=font(16, 'Bold'), fill=VIOLET)
text_block(d, (1020, 452), 'Saves migrate forward. Rules never do: a home keeps the rules_version it was started with, so its replays stay exact.', font(15), INK, 510)
ty = 668
rbox(d, (1000, 640, 1552, 860), GREEN, 0.06)
d.text((1020, 652), 'WHEN WE SAVE', font=font(17, 'Bold'), fill=GREEN)
pts = [(1075, 'Waking Hour', 'manual save'), (1210, 'Dusk', 'AUTOSAVE'), (1345, 'Each chime', 'inputs checkpoint'), (1480, 'Dawn', 'result + save')]
d.line([(1075, ty + 70), (1480, ty + 70)], fill=FAINT, width=4)
for x, n, w in pts:
    col = AMBER if 'inputs' in w else GREEN
    d.ellipse((x - 10, ty + 60, x + 10, ty + 80), fill=col)
    d.text((x, ty + 26), n, font=font(16, 'Bold'), fill=INK, anchor='ma')
    d.text((x, ty + 90), w, font=font(14, 'SemiBold'), fill=col, anchor='ma')
text_block(d, (1020, ty + 124), 'Quit mid-night: resume at the last chime by re-simulating the dusk save + saved inputs (deterministic, < 1 s). Cloud conflict: newest written_at wins; the other is kept as conflict.sav.', font(14), INK, 510)
im.save('/mnt/project-files/sleepwalker/pack/img/09_save_versioning.png', optimize=True)
