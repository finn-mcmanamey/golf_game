import sys; sys.path.insert(0, '/home/user/render/diag09')
from lib import *
im, d = canvas()
title(d, 'One hit, start to finish: Wardrobe slam -> 3-step push -> stairs', 'Ticks at 60 Hz. Rules decide in the core lane; Animator, camera, audio and saves only react to events.')
lanes = [('RULES\nCORE', VIOLET, 150, 310), ('EVENTS', AMBER, 322, 392), ('PRESEN-\nTATION', TEAL, 404, 584), ('RUN /\nSAVE', GREEN, 596, 700)]
for n, col, y0, y1 in lanes:
    d.rounded_rectangle((48, y0, 1552, y1), 12, fill=mix(col, 0.06, BG), outline=mix(col, 0.35, BG))
    text_block(d, (66, (y0 + y1) / 2 - (20 if '\n' in n else 10)), n, font(16, 'Bold'), col)
X = [330, 650, 975, 1310]
for x, lab in zip(X + [1470], ['t = 0  (wind-up starts)', 't + 51  (9 ticks before impact)', 't + 60  (impact)', 't + 60', '']):
    d.text((x, 122), lab, font=font(15, 'SemiBold'), fill=DIM, anchor='ma')
def node(x, y, w, h, col, head, body, fs=15):
    rbox(d, (x - w / 2, y, x + w / 2, y + h), col, 0.2, 10)
    d.text((x, y + 12), head, font=font(17, 'Bold'), fill=INK, anchor='ma')
    text_block(d, (x, y + 40), body, font(fs), (200, 202, 215), w - 24, 1.25, 'ma')
W = 290
node(X[0], 166, W, 128, VIOLET, 'EnemyBrain: WINDUP', 'Wardrobe in reach. 60-tick wind-up. Forecast runs every tick on live positions: you can still move to change the push.')
node(X[1], 166, W, 128, VIOLET, 'LOCKED', 'Direction freezes: snap8(you - slam centre), turned into house space by the Sleeper\'s dream zone.')
node(X[2], 166, W, 128, VIOLET, 'Hit + PushResolver', 'iframes? parry? block? Then 3 steps: wall bumps, rug or bed catches, hazard ends. Stir +6 a step, +8 heavy.')
node(X[3], 166, W, 128, VIOLET, 'Outcome: hazard', 'Stairs reached on step 2. The night ends; step 3 never runs. Checkpoint: this dream hour.')
for a, b in zip(X, X[1:]): arrow(d, [(a + W / 2 + 2, 230), (b - W / 2 - 4, 230)], VIOLET, 3)
evs = ['Telegraph(id, eta 60)', 'Lock(dir SE, steps 3)', 'Hit(heavy), Push(1), Push(2)', 'Hazard(stairs)']
for x, t in zip(X, evs):
    w = d.textlength(t, font=MONO(15)) + 24
    d.rounded_rectangle((x - w / 2, 340, x + w / 2, 374), 8, fill=mix(AMBER, 0.22, BG), outline=AMBER)
    d.text((x, 348), t, font=MONO(15), fill=INK, anchor='ma')
    arrow(d, [(x, 296), (x, 338)], AMBER, 2, 9); arrow(d, [(x, 376), (x, 418)], AMBER, 2, 9)
node(X[0], 420, W, 150, TEAL, 'Read the push early', 'Animator trigger Telegraph: clip time-scaled to 60 ticks. Forecast arrow and notches on the ghost house. Creak cue.')
node(X[1], 420, W, 150, TEAL, 'Commit', 'Tether snaps taut toward the stairs, arrow turns solid. Last chance: dash dodges the hit, but not the push direction.')
node(X[2], 420, W, 150, TEAL, 'Feel it, see the body move', 'Trigger Attack, hitstop (drawing only), camera kick. Sleeper plays pushed_heavy and slides 0.14 s a step. Stir pips fill.')
node(X[3], 420, W, 150, TEAL, 'Fall', 'Peek forced open: the real stairwell, Sleeper clip teeter then fall. FMOD sting, cut to black.')
node(X[2], 612, W, 76, GREEN, 'Replay log', 'Inputs per tick already recorded.')
node(X[3] - 40, 612, 210, 76, GREEN, 'RunState.Apply(sim)', 'injuries += 2 (1 if pillows)')
node(1470, 612, 130, 76, GREEN, 'Autosave', 'at dawn')
arrow(d, [(X[3] - 40, 586), (X[3] - 40, 610)], AMBER, 2, 9)
arrow(d, [(X[3] + 66, 650), (1403, 650)], GREEN, 2, 9)
foot = ['Readable before it happens: the forecast shows the push for the whole wind-up; it locks 9 ticks (0.15 s) before impact (ch02).',
        'The same events drive sound, rumble, subtitles ("[floorboards creak, left]") and telemetry, so accessibility hooks come for free.',
        'Animation never decides anything: an Animator event that fires late or never cannot change the hit. Tests assert the event list, not pixels.']
y = 728
for f_ in foot: d.text((60, y), '•  ' + f_, font=font(17), fill=INK); y += 36
im.save('/home/user/render/pass2/out/09_hit_push_hazard_flow.png', optimize=True)
