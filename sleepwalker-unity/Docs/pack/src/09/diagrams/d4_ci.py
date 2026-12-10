import sys; sys.path.insert(0, '.')
from lib import *
im, d = canvas()
title(d, 'CI/CD: from a push to Steam', 'GitHub Actions + GameCI. Every box is one job; a red gate stops everything to its right. Job 1 needs no Unity licence.')
def job(x, y, w, h, col, head, lines, gate=None):
    rbox(d, (x, y, x + w, y + h), col, 0.16, 12)
    d.text((x + 16, y + 12), head, font=font(18, 'Bold'), fill=INK)
    yy = y + 42
    for ln in lines: yy = text_block(d, (x + 16, yy), ln, font(14), (200, 202, 215), w - 30, 1.22) + 3
    if gate: d.text((x + 16, y + h - 26), gate, font=font(13, 'SemiBold'), fill=RED)
# trigger lane 1: every push / PR
d.text((48, 120), 'ON EVERY PUSH AND PULL REQUEST  (ubuntu-latest; job 1 ~1 min, Unity jobs ~15-25 min with Library cache)', font=font(16, 'Bold'), fill=TEAL)
y = 150; h = 200
pill(d, (40, y + 80), 'git push / PR', TEAL, font(16, 'SemiBold'))
xs = [210, 480, 750, 1020, 1290]
job(xs[0], y, 232, h, VIOLET, '1  rules (dotnet)', ['purity lint on Rules/', 'dotnet test: NUnit on Rules, Saves, content validators, golden replays', 'no Unity, no licence'], 'gate: 0 failures')
job(xs[1], y, 232, h, VIOLET, '2  bot nights', ['dotnet: 20 seeds, changed homes', 'idle / fighter / fighter+prep / sloppy', 'gate table posted on the PR'], 'gate: threshold table')
job(xs[2], y, 232, h, TEAL, '3  Unity tests', ['game-ci/unity-test-runner', 'EditMode + PlayMode', 'Personal licence secrets'], 'gate: 0 failures')
job(xs[3], y, 232, h, TEAL, '4  Windows build', ['game-ci/unity-builder', 'StandaloneWindows64, Mono', 'size budget check'], 'gate: build ok, size')
job(xs[4], y, 262, h, GREEN, '5  artifact', ['Zip kept 14 days', 'PR comment: bot table, build size', 'screenshots: nightly job'])
for a, b in zip(xs, xs[1:]): arrow(d, [(a + 236, y + 100), (b - 4, y + 100)], INK, 2, 10)
arrow(d, [(180, y + 92), (206, y + 92)], INK, 2, 8)
# lane 2: tags
y2 = 420
d.text((48, y2 - 30), 'ON A VERSION TAG  v*.*.*  (Unity build on ubuntu; signing + installer on windows-latest)', font=font(16, 'Bold'), fill=AMBER)
pill(d, (40, y2 + 70), 'git tag v0.4.0', AMBER, font(16, 'SemiBold'))
xs2 = [210, 480, 750, 1020, 1290]
job(xs2[0], y2, 232, 180, VIOLET, 'jobs 1 - 4', ['same as above, must all pass', 'plus long bot run (100 seeds)', 'release build, symbols kept'])
job(xs2[1], y2, 232, 180, AMBER, 'sign', ['Azure Artifact Signing (or OV cert)', 'signs Sleepwalker.exe + installer', 'skipped if no secret'])
job(xs2[2], y2, 232, 180, AMBER, 'package', ['Inno Setup installer', 'Steam depot folder', 'symbols to Sentry (if on)'])
job(xs2[3], y2, 232, 180, GREEN, 'GitHub Release', ['Sleepwalker-Setup.exe + zip', 'stable link:', '.../releases/latest/download/', '    Sleepwalker-Setup.exe'])
job(xs2[4], y2, 262, 180, GREEN, 'Steam upload', ['game-ci/steam-deploy (steamcmd)', 'sets branch "internal" live', 'you press Set Live on default'])
for a, b in zip(xs2, xs2[1:]): arrow(d, [(a + 236, y2 + 90), (b - 4, y2 + 90)], INK, 2, 10)
arrow(d, [(184, y2 + 82), (206, y2 + 82)], INK, 2, 8)
# lane 3: nightly perf
y3 = 650
d.text((48, y3 - 30), 'NIGHTLY  (self-hosted Windows runner on the developer PC: real GPU, Unity activated by Hub, only when idle)', font=font(16, 'Bold'), fill=PINK)
job(210, y3, 520, 130, PINK, 'perf + screenshots + soak', ['Player fly-through of every home per quality tier: p50 / p99 frame time, VRAM, draw calls; golden screenshots', 'CSV to perf/ history; fail if > 10% worse than the 7-day median'])
job(760, y3, 520, 130, STEEL, 'secrets (GitHub > Settings > Secrets)', ['UNITY_LICENSE, UNITY_EMAIL, UNITY_PASSWORD; STEAM_USERNAME, STEAM_CONFIG_VDF', 'SIGNING_*, SENTRY_AUTH_TOKEN. Release secrets only in environment: release.'])
d.text((48, 812), 'One-click for the developer: bookmark the stable Release link, or open Steam and pick the "internal" beta branch. Both update on every tag.', font=font(17, 'SemiBold'), fill=INK)
d.text((48, 846), 'Steam blocks a public release until the store page has been "coming soon" for 2 weeks; a new developer\'s first titles also wait 30 days after the $100 app fee.', font=font(16), fill=DIM)
im.save('/mnt/project-files/sleepwalker/pack/img/09_ci_cd_pipeline.png', optimize=True)
