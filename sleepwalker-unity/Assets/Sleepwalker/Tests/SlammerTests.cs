// Pack N12 accept: SlamIsRadialFromCentreThroughTheo, NeverAttacksOnNights1And2, BedsideRugCatchesTheSlam.
using System.Collections.Generic;
using System.IO;
using NUnit.Framework;
using Sleepwalker.Rules;

public class SlammerTests
{
    [Test] public void SlamIsRadialFromCentreThroughTheo()
    {
        foreach (var (tx, ty, ex, ey) in new[] { (1000, 0, 1, 0), (0, -1000, 0, -1), (-700, 700, -1, 1), (800, 800, 1, 1) })
        {
            var w = new Slammer { X = 0, Y = 0 }; var pool = new TokenPool(2);
            (long dx, long dy, int steps, AttackData atk)? hit = null;
            for (int t = 0; t < 200 && hit == null; t++) hit = w.Step(t, 3, tx * 3 / 2, ty * 3 / 2, pool, 1000, 5);
            Assert.IsNotNull(hit, $"Theo at {tx},{ty} inside the ring is hit");
            Assert.AreEqual("wardrobe.slam", hit.Value.atk.Id);
            Assert.AreEqual(3, hit.Value.steps);
            Assert.AreEqual(new Cell(ex, ey), Fix.Snap8(hit.Value.dx, hit.Value.dy), "out from the centre, through Theo");
        }
    }

    [Test] public void CloseInItShovesItsDoor()
    {
        var w = new Slammer(); var pool = new TokenPool(2);
        (long dx, long dy, int steps, AttackData atk)? hit = null;
        for (int t = 0; t < 200 && hit == null; t++) hit = w.Step(t, 3, 800, 0, pool, 1000, 5);
        Assert.AreEqual("wardrobe.shove", hit.Value.atk.Id);
        Assert.AreEqual(1, hit.Value.steps);
    }

    [Test] public void DyingMidWindupHandsTheTokenBack()
    {
        var w = new Slammer(); var pool = new TokenPool(2);
        w.Step(0, 3, 1500, 0, pool, 1000, 5);
        Assert.AreEqual(1, pool.Held);
        w.Hit(6); w.Step(10, 3, 1500, 0, pool, 1000, 5);
        Assert.AreEqual(0, pool.Held, "dead wardrobes hold no tokens");
        Assert.GreaterOrEqual(pool.Take(40, true), 0, "and the heavy slot is free again");
    }

    [Test] public void OutOfReachItHoldsNoToken()
    {
        var w = new Slammer(); var pool = new TokenPool(2);
        for (int t = 0; t < 300; t++) Assert.IsNull(w.Step(t, 3, 20000, 0, pool, 1000, 5));
        Assert.AreEqual(0, pool.Held);
    }

    [Test] public void NeverAttacksOnNights1And2()
    {
        foreach (int night in new[] { 1, 2 })
        {
            var w = new Slammer(); var pool = new TokenPool(2);
            for (int t = 0; t < 3600; t++) Assert.IsNull(w.Step(t, night, 500, 0, pool, 1000, 5), $"night {night}");
            Assert.AreEqual(SlammerState.Lurk, w.State);
            Assert.AreEqual(0, pool.Held, "and never even takes a token");
        }
    }

    [Test] public void BedsideRugCatchesTheSlam()
    {
        // Gull Lane: Wren out of bed at (10,1); a slam from the bed side pushes her 3 steps west, toward the ladder gap at (8,1).
        HouseMap Map() => new HouseMap(HouseMap.RowsFromText(File.ReadAllText("Assets/Sleepwalker/Content/Homes/H01_Unsent/Rules/house.txt")),
            new Cell[0], new Dictionary<string, Cell> { ["wren"] = new Cell(11, 3) });
        var slam = Attacks.Home1[2];

        var bare = new NightSim(Map(), new DreamZone[0], new NightScript(), new Prep(), "wren", 1, 3);
        bare.Sleeper.At = new Cell(10, 1);
        var r = bare.PushFromDream(-1000, 0, slam.Steps, slam.Heavy);
        Assert.AreEqual(PushEnd.Hazard, r.End, "with no rug she reaches the ladder");
        Assert.AreEqual(HazardKind.Drop, r.Hazard);

        var prep = new Prep(); prep.Rugs.Add(new Cell(9, 1));
        var rugged = new NightSim(Map(), new DreamZone[0], new NightScript(), prep, "wren", 1, 3);
        rugged.Sleeper.At = new Cell(10, 1);
        r = rugged.PushFromDream(-1000, 0, slam.Steps, slam.Heavy);
        Assert.AreEqual(PushEnd.Caught, r.End, "the bedside rug catches her");
        Assert.AreEqual(new Cell(9, 1), rugged.Sleeper.At, "short of the ladder");
    }
}
