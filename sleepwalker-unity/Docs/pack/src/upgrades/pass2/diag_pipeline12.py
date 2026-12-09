import sys; sys.path.insert(0, '/home/user/render/work11')
from diag import *
g = D(); g.title("Blender generator → Blender → Unity: one character, ten steps",
                 "Code builds the body and the common moves. Blender makes it game-ready and adds the moves that sell the game. Unity only draws what the rules decide.")
d = g.d
GEN = (150, 120, 255); BLEN = (255, 150, 60); UNI = (120, 200, 255); QA = (120, 230, 160)
cols = {"Brief": INK, "Generator": GEN, "Blender": BLEN, "Unity": UNI, "QA": QA}
row1 = [("1 Brief", "Brief", ["concept sheet: front + side,", "A-pose, true scale, 06 rules", "one wrong proportion", "→ C_<Name>_brief.png"]),
        ("2 Build base", "Generator", ["cast.py parameters,", "build.py in Blender, headless;", "MPFB CC0 body if needed", "→ pick by silhouette at 8 m"]),
        ("3 Rig", "Generator", ["rig.py: Unity Humanoid", "bone names, fingers for", "close-ups; objects get", "Generic bones in Blender"]),
        ("4 Animate", "Generator", ["moves.py clips at 30 fps:", "walk, idle, hit, stagger,", "phase blocks; Quaternius CC0", "fallback → raw/, untouched"]),
        ("5 Detail", "Blender", ["sculpt + retopo to budget,", "3 LODs, _E tell mask,", "eyes-shut shape key,", "extra Generic bones"])]
row2 = [("6 Author", "Blender", ["custom keys: telegraph,", "active, recovery, stagger,", "lock marker at W−9 ticks", "split + rename clips"]),
        ("7 Export", "Blender", ["FBX: scale 1, +Y up,", "apply transforms, bake", "anim, no leaf bones", "→ <Name>.fbx + clips"]),
        ("8 Import", "Unity", ["ModelImporter preset:", "Humanoid or Generic,", "root locked, compression", "Optimal, loops flagged"]),
        ("9 Wire", "Unity", ["Override Controller of", "the family base, AttackData", "timings, cosmetic events", "prefab + LODGroup"]),
        ("10 QA + ledger", "QA", ["QA checklist (§11), timing", "lint, silhouette shot,", "licence ledger row", "→ ready for a night"])]
bw, bh = 260, 150; gap = 46; x0 = 40
for r, (row, y) in enumerate([(row1, 140), (row2, 430)]):
    for i, (t, k, lines) in enumerate(row):
        x = x0 + i * (bw + gap) if r == 0 else x0 + (4 - i) * (bw + gap)
        d.rounded_rectangle([x, y, x + bw, y + bh], 10, fill=(22, 24, 34), outline=cols[k], width=2)
        d.rounded_rectangle([x, y, x + bw, y + 30], 10, fill=cols[k]); d.rectangle([x, y + 20, x + bw, y + 30], fill=cols[k])
        g.text((x + 12, y + 6), t, 15, BG, True); g.text((x + bw - 12, y + 7), k.upper(), 12, BG, True, anchor="ra")
        for j, l in enumerate(lines): g.text((x + 14, y + 42 + j * 24), l, 14, INK)
        if i < 4:
            if r == 0: g.arrow((x + bw + 4, y + bh / 2), (x + bw + gap - 4, y + bh / 2), DIM)
            else: g.arrow((x - 4, y + bh / 2), (x - gap + 4, y + bh / 2), DIM)
# down arrow from 5 to 6
xr = x0 + 4 * (bw + gap) + bw / 2; g.arrow((xr, 140 + bh + 4), (xr, 430 - 4), DIM)
# branch note: non-humanoid
d.rounded_rectangle([40, 315, 560, 405], 8, outline=(70, 72, 90), width=1)
g.text((54, 325), "Branch at step 3", 14, GEN, True)
g.text((54, 347), "Humanoid (Theo, Sleepers, NPCs, Seepling, Mirror You, the Walkers):", 13, INK)
g.text((54, 367), "generator skeleton + shared clips. Objects (Wardrobe, the Tab, Register): Generic", 13, INK)
g.text((54, 387), "rig in Blender. Swarms, floors, beams: no rig (shader + procedural).", 13, INK)
d.rounded_rectangle([600, 315, 1360, 405], 8, outline=(70, 72, 90), width=1)
g.text((614, 325), "Invisible wearer trick", 14, BLEN, True)
g.text((614, 347), "Empty clothes (the Duty's uniform) are built with the generator's body inside,", 13, INK)
g.text((614, 367), "rigged as Humanoid; Blender deletes the body mesh but keeps the skeleton,", 13, INK)
g.text((614, 387), "so the shared clips still retarget. Shape keys sag the cloth.", 13, INK)
# naming band
y = 610
d.rounded_rectangle([40, y, 1560, 860], 10, outline=(40, 42, 58), width=1)
g.text((60, y + 14), "Names and folders", 16, INK, True)
names = [("Assets/Sleepwalker/Characters/<Name>/", "one folder per character (e.g. Wardrobe/, Sleeper_Wren/)"),
         ("<Name>.fbx, <Name>@<clip>.fbx", "model; extra clip files use Unity's @ convention"),
         ("<clip> = <verb> | <attack>_<phase>", "idle, walk, run, strafe_l, slam_telegraph, slam_active, slam_recovery, stagger, hit_l, death"),
         ("raw/<Name>_gen_<commit>.fbx", "generator and CC0 originals, read-only, for the licence ledger (Meshy free output: CC BY)"),
         ("<Name>.overrideController, <Name>_AttackData.asset", "per-character animator and timing data (rules read AttackData, not clips)"),
         ("M_<Name>_Body, T_<Name>_A / _N / _ORM / _E", "materials and textures; _E = emissive tell mask (amber channel)")]
for i, (a, b) in enumerate(names):
    g.text((60, y + 46 + i * 33), a, 14, AMBER, m=True); g.text((640, y + 48 + i * 33), b, 14, INK)
g.save('/home/user/render/pass2/out/11_pipeline.png')
