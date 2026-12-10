// Rules-core tests. Plain NUnit 3, so the same file runs in Unity's Test Runner (EditMode) and under `dotnet test` in CI.
// Adopted from pack src/09 (N03). The two Stir tests now use ch02's three-pip numbers.
using System.Collections.Generic;
using System.Linq;
using NUnit.Framework;
using Sleepwalker.Rules;

public class RulesCoreTests
{
    // The greybox house (rules.ts MAP), now on 0.8 m cells. A window (w) is added on the loft's north wall for 8-way cases.
    static readonly string[] Rows =
    {
        "################",
        "#b.....#.....kk#",
        "#..ss..#.......#",
        "#..ss..d.......#",
        "#......#...t...#",
        "####d####d######",
        "#h.............#",
        "#..............#",
        "#c.....t.......#",
        "#c.............#",
        "######f#########",
    };

    static HouseMap Greybox() => new HouseMap(Rows,
        new[] { new Cell(7, 3), new Cell(4, 5), new Cell(9, 5) },
        new Dictionary<string, Cell> { ["loft"] = new Cell(1, 1), ["couch"] = new Cell(1, 8) });

    static NightSim Night(Prep prep = null, string bed = "loft", DreamZone[] zones = null, NightScript night = null) =>
        new NightSim(Greybox(), zones ?? new DreamZone[0], night ?? new NightScript { DriftPeriodTicks = 1_000_000 }, prep ?? new Prep(), bed, runSeed: 7, nightIndex: 0);

    [Test] public void RngMatchesTheGreyboxBitForBit()
    {
        var r = new SwRng(7919);
        Assert.AreEqual(new uint[] { 2963954777, 3185336596, 1619560377, 3470510072 }, new[] { r.NextU32(), r.NextU32(), r.NextU32(), r.NextU32() });
    }

    [Test] public void Snap8LeansTowardTheHouseAxes()
    {
        Assert.AreEqual(new Cell(1, 0), Fix.Snap8(100, 50));   // 26.6°: still cardinal (bias)
        Assert.AreEqual(new Cell(1, 1), Fix.Snap8(100, 53));   // 27.9°: diagonal
        Assert.AreEqual(new Cell(-1, -1), Fix.Snap8(-7, -7));  // exact tie goes diagonal
        Assert.AreEqual(new Cell(0, -1), Fix.Snap8(1, -9));
        Assert.AreEqual(Cell.Zero, Fix.Snap8(0, 0));
    }

    [Test] public void WallBumpsAndCostsStir()
    {
        var sim = Night(bed: "loft");
        var r = sim.PushFromDream(-1, 0, 3, heavy: true);
        Assert.AreEqual(PushEnd.Bump, r.End);
        Assert.AreEqual(new Cell(1, 1), sim.Sleeper.At);
        Assert.AreEqual(6, sim.Sleeper.Stir, "a bump is +6 (ch02)");
    }

    [Test] public void StairsEndTheNight()
    {
        var sim = Night();
        sim.Sleeper.At = new Cell(1, 2);
        sim.PushFromDream(1, 0, 3, heavy: true);
        Assert.AreEqual(Outcome.Hazard, sim.Outcome);
        Assert.AreEqual(HazardKind.Stairs, sim.EndHazard);
        Assert.AreEqual(new Cell(3, 2), sim.Sleeper.At);
    }

    [Test] public void RugCatchesAHeavyPush()
    {
        var prep = new Prep(); prep.Rugs.Add(new Cell(2, 2));
        var sim = Night(prep); sim.Sleeper.At = new Cell(1, 2);
        var r = sim.PushFromDream(1, 0, 3, heavy: true);
        Assert.AreEqual(PushEnd.Caught, r.End);
        Assert.AreEqual(Outcome.None, sim.Outcome);
    }

    [Test] public void LockedDoorBlocksTheBody()
    {
        var prep = new Prep(); prep.Locked.Add(new Cell(7, 3));
        var sim = Night(prep); sim.Sleeper.At = new Cell(6, 3);
        sim.PushFromDream(1, 0, 2, heavy: true);
        Assert.AreEqual(new Cell(6, 3), sim.Sleeper.At);
    }

    [Test] public void DiagonalNeverCutsAWallCorner()
    {
        // From (6,4) a south-east push would cut between the wall at (7,4) and the wall row at y=5.
        var sim = Night(); sim.Sleeper.At = new Cell(6, 4);
        var r = sim.PushFromDream(10, 9, 1, heavy: false); // x is the stronger axis -> slide east, but (7,4) is wall
        Assert.AreEqual(PushEnd.Bump, r.End);
        sim.Sleeper.At = new Cell(5, 2);
        r = sim.PushFromDream(9, 10, 1, heavy: false);      // (6,2)->(6,3) both open: a real diagonal step
        Assert.AreEqual(new Cell(6, 3), sim.Sleeper.At);
    }

    [Test] public void DreamZoneRotatesThePush()
    {
        // The loft is a quarter-turned dream zone: a blow travelling east in the dream pushes the body south.
        var loft = new DreamZone { RoomId = "loft", X0 = 1, Y0 = 1, X1 = 6, Y1 = 4, RotationQuarters = 1 };
        var sim = Night(zones: new[] { loft }); sim.Sleeper.At = new Cell(3, 1);
        sim.PushFromDream(1, 0, 1, heavy: false);
        Assert.AreEqual(new Cell(3, 2), sim.Sleeper.At);
        Assert.AreEqual(HazardKind.Stairs, sim.EndHazard);
    }

    [Test] public void ClusteredSlamsWakeTheDreamerButSpreadOnesDoNot()
    {
        // ch02 §7.4: a 3-step slam costs 3×10+15 = 45; three in a cluster set a pip, so nine set all three and wake her.
        // Spread 10 s apart, each slam drains 28 before the next (3 s calm, then 4 a second), so no pip ever sets.
        var sim = Night(bed: "couch");
        for (int i = 0; i < 9 && sim.Outcome == Outcome.None; i++)
        {
            sim.Sleeper.At = new Cell(5, 7);
            sim.PushFromDream(i % 2 == 0 ? 1 : -1, 0, 3, heavy: true);
            for (int t = 0; t < 60; t++) sim.Step(default);
        }
        Assert.AreEqual(Outcome.Woke, sim.Outcome);

        var calm = Night(bed: "couch");
        for (int i = 0; i < 4; i++)
        {
            calm.Sleeper.At = new Cell(5, 7);
            calm.PushFromDream(i % 2 == 0 ? 1 : -1, 0, 3, heavy: true);
            for (int t = 0; t < 600; t++) calm.Step(default); // 10 s apart: 3 s calm, then 7 s × 3 = 21 decays
        }
        Assert.AreEqual(Outcome.None, calm.Outcome);
        Assert.Less(calm.Sleeper.Stir, 80);
    }

    [Test] public void IdleSleeperDriftsIntoAHazardBeforeDawn()
    {
        var sim = Night(night: new NightScript { Hours = 3, HourTicks = 3 * 3600, DriftPeriodTicks = 1200 });
        var kinds = new List<EventKind>();
        while (sim.Outcome == Outcome.None) { sim.Step(default); kinds.AddRange(sim.Events.Select(e => e.Kind)); }
        Assert.AreEqual(Outcome.Hazard, sim.Outcome);
        Assert.AreEqual(HazardKind.Stairs, sim.EndHazard);
        Assert.Contains(EventKind.Stirring, kinds); // the drift is always warned before it happens
    }

    [Test] public void RugOnTheBedKeepsTheSleeperSafeUntilDawnWithChimes()
    {
        var prep = new Prep(); prep.Rugs.Add(new Cell(1, 1));
        var sim = Night(prep, night: new NightScript { Hours = 3, HourTicks = 600, DriftPeriodTicks = 120 });
        int chimes = 0;
        while (sim.Outcome == Outcome.None) { sim.Step(default); chimes += sim.Events.Count(e => e.Kind == EventKind.Chime); }
        Assert.AreEqual(Outcome.Dawn, sim.Outcome);
        Assert.AreEqual(2, chimes);
        Assert.AreEqual(1800, sim.Tick);
    }

    [Test] public void ForecastDoesNotChangeState()
    {
        var sim = Night(); sim.Sleeper.At = new Cell(1, 2);
        uint before = sim.StateHash();
        var f = sim.Forecast(new Cell(1, 0), 3);
        Assert.AreEqual(PushEnd.Hazard, f.End);
        Assert.AreEqual(before, sim.StateHash());
        Assert.IsEmpty(sim.Events);
    }

    [Test] public void InputFramesPackAndReplayExactly()
    {
        var f = new InputFrame { MoveX = -127, MoveY = 64, Yaw = 40000, Buttons = InputFrame.Swing | InputFrame.Peek };
        var g = InputFrame.Unpack(f.Pack());
        Assert.AreEqual((f.MoveX, f.MoveY, f.Yaw, f.Buttons), (g.MoveX, g.MoveY, g.Yaw, g.Buttons));

        uint RunOnce(List<ulong> recorded, int seed)
        {
            var src = new SwRng((uint)seed);
            var sim = Night(night: new NightScript { Hours = 3, HourTicks = 1200, DriftPeriodTicks = 300 }, bed: "couch");
            var rec = new Replay();
            for (int t = 0; t < 3600 && sim.Outcome == Outcome.None; t++)
            {
                ulong packed = recorded != null ? recorded[t] : new InputFrame { MoveX = (sbyte)(src.Range(255) - 127), Buttons = (byte)src.Range(32) }.Pack();
                rec.Inputs.Add(packed);
                var input = InputFrame.Unpack(packed);
                sim.Step(input);
                if ((input.Buttons & InputFrame.Swing) != 0 && t % 97 == 0) sim.PushFromDream(input.MoveX, 3, 1, false); // stand-in for a landed blow
            }
            if (recorded == null) { Recorded = Replay.Decode(rec.Encode()); }
            return sim.StateHash();
        }

        uint a = RunOnce(null, 99);
        uint b = RunOnce(Recorded, 0);
        Assert.AreEqual(a, b);
        Assert.AreNotEqual(a, RunOnce(null, 100));
    }

    static List<ulong> Recorded;

    [Test] public void ValidatorCatchesABedOffItsTile()
    {
        Assert.IsEmpty(Greybox().Validate());
        var bad = new HouseMap(Rows, new[] { new Cell(7, 3) }, new Dictionary<string, Cell> { ["couch"] = new Cell(2, 8) });
        Assert.AreEqual(1, bad.Validate().Count);
    }
}
