import sys; sys.path.insert(0, '.')
from lib import *
im, d = canvas()
title(d, 'Character pipeline: Meshy -> Blender -> FBX -> Unity Animator',
      'Data flows left to right, and at runtime from rules to Animator only. Animation never tells the rules anything.')
def stage(x, y, w, h, col, n, head, lines):
    rbox(d, (x, y, x + w, y + h), col, 0.15, 12)
    d.ellipse((x + 14, y + 14, x + 42, y + 42), fill=col)
    d.text((x + 28, y + 18), str(n), font=font(16, 'Bold'), fill=BG, anchor='ma')
    d.text((x + 52, y + 16), head, font=font(19, 'Bold'), fill=INK)
    yy = y + 56
    for ln in lines: yy = text_block(d, (x + 16, yy), ln, font(14), (205, 207, 220), w - 30, 1.24) + 6
W, H, Y = 286, 310, 130
xs = [48, 352, 656, 960, 1264]
stage(xs[0], Y, W, H, VIOLET, 1, 'Meshy', ['Text or image to 3D, A-pose, refine PBR 2K.', 'Rigging API: biped, height_meters, textured, <= 380k tris. Gives FBX + GLB with walk and run.', 'Animation API: up to 10 library actions per call, one merged FBX/GLB, 24-60 fps.', 'Paid plan: assets private and yours. Free: CC BY 4.0, credit Meshy; API rigging refused.'])
stage(xs[1], Y, W, H, AMBER, 2, 'Blender (scripted)', ['bpy script, run headless in CI or locally: same every time.', 'Metres, Y-up, Humanoid bone names, no leaf bones.', 'Decimate to budget (enemy 15-30k tris, Theo arms 10k).', 'Split attacks into _telegraph / _active / _recovery takes. Strip root motion.'])
stage(xs[2], Y, W, H, TEAL, 3, 'FBX in Unity', ['Characters/<Name>/<Name>.fbx, takes "Armature|<clip>". Git LFS.', 'MeshyImport (AssetPostprocessor): Humanoid for human rigs; Generic for Lodger, Reacher, Mite.', 'Loop idle/walk/run; root XZ locked.'])
stage(xs[3], Y, W, H, TEAL, 4, 'Animator', ['One base controller, an Override Controller per enemy.', 'Params: Speed + triggers Telegraph, Attack, Hit, Stagger, Die.', 'Clip speed = clip length / phase ticks from the rules (AttackData), so tuning never re-animates.'])
stage(xs[4], Y, W, H, GREEN, 5, 'Runtime', ['SimEvent Telegraph -> EnemyView -> Animator.SetTrigger.', 'Animation Events only cue cosmetics: FMOD footstep, dust VFX, cloth.', 'An event that fires late, twice or never changes nothing that is scored.'])
for a, b in zip(xs, xs[1:]): arrow(d, [(a + W + 2, Y + 160), (b - 4, Y + 160)], INK, 3, 11)
# runtime arrow rules -> animator, and crossed-out back arrow
ry = 520
rbox(d, (352, ry, 1248, ry + 120), VIOLET, 0.10, 12)
rbox(d, (48, ry, 330, ry + 120), STEEL, 0.08, 12)
d.text((64, ry + 14), 'Today (no paid plan)', font=font(16, 'Bold'), fill=STEEL)
text_block(d, (64, ry + 42), 'Code-built dolls from Blender (ch13) use the same rig, clip names and takes, so Meshy models drop in later.', font(14), INK, 252)
d.text((372, ry + 14), 'Sleepwalker.Rules (pure C#): attack timings, hits, pushes', font=font(18, 'Bold'), fill=VIOLET)
text_block(d, (372, ry + 48), 'Wind-up, lock, active and recovery are counted in ticks in the rules. The Animator is told what phase it is in and for how long.', font(15), INK, 860)
arrow(d, [(1248, ry + 40), (1400, ry + 40), (1400, Y + H + 4)], GREEN, 3, 11)
d.text((1260, ry + 6), 'events', font=font(14, 'SemiBold'), fill=GREEN)
arrow(d, [(1330, Y + H + 4), (1330, ry + 80), (1252, ry + 80)], RED, 3, 11, dash=10)
d.line([(1300, ry + 62), (1360, ry + 98)], fill=RED, width=5); d.line([(1300, ry + 98), (1360, ry + 62)], fill=RED, width=5)
d.text((1262, ry + 104), 'never', font=font(15, 'Bold'), fill=RED)
# checks
d.text((48, 676), 'CI checks (EditMode, every push):', font=font(17, 'Bold'), fill=AMBER)
checks = ['every EnemyAsset has a clip for each attack phase it uses, and each clip stays within 0.5x-2x speed when fitted to its phase length',
          'triangle and bone budgets per character; textures <= 2K; no clip has root motion on XZ',
          'no AnimationEvent function name appears in the rules call list (a search over the .anim and .fbx.meta files)']
y = 708
for c in checks: d.text((60, y), '•  ' + c, font=font(15), fill=INK); y += 30
im.save('/mnt/project-files/sleepwalker/pack/img/09_meshy_pipeline.png', optimize=True)
