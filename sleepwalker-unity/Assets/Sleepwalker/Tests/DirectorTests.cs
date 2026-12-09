// Pack N14 accept (part): over seeded bot hours the push budget holds, and no spawn lands near the bed or Theo.
using System.Collections.Generic;
using System.IO;
using NUnit.Framework;
using Sleepwalker.Rules;

public class DirectorTests
{
    static HouseMap GullLane() => new HouseMap(HouseMap.RowsFromText(File.ReadAllText("Assets/Sleepwalker/Content/Homes/H01_Unsent/Rules/house.txt")),
        new Cell[0], new Dictionary<string, Cell> { ["wren"] = new Cell(11, 3) });

    [Test] public void PushBudgetHolds()
    {
        for (uint seed = 1; seed <= 100; seed++) // 100 seeded "hours" of greedy attackers
        {
            var rng = new SwRng(seed); var budget = new PushBudget(); var landed = new List<(int t, int s)>();
            for (int t = 0; t < 10800; t++)
            {
                if (rng.Range(10) != 0) continue; // an attack wants to wind up on about one tick in ten
                int steps = 1 + rng.Range(3);
                if (budget.Allows(t, steps)) { budget.Spend(t, steps); landed.Add((t, steps)); }
            }
            foreach (var (t, _) in landed)
            {
                int inWindow = 0; foreach (var o in landed) if (o.t > t - PushBudget.WindowTicks && o.t <= t) inWindow += o.s;
                Assert.LessOrEqual(inWindow, PushBudget.Steps, $"seed {seed} tick {t}");
            }
            Assert.Greater(landed.Count, 60, "the budget still lets the fight happen (about one blow every 2 s)");
        }
    }

    [Test] public void NoSpawnNearBedOrTheo()
    {
        var h = GullLane(); var bed = new Cell(11, 3);
        var rng = new SwRng(42);
        for (int i = 0; i < 1000; i++)
        {
            var theo = new Cell(1 + rng.Range(h.W - 2), 1 + rng.Range(h.H - 2));
            var c = SpawnRules.Pick(h, new Prep(), bed, theo, rng);
            if (c == null) continue;
            int bx = System.Math.Abs(c.Value.X - bed.X), by = System.Math.Abs(c.Value.Y - bed.Y);
            Assert.GreaterOrEqual(System.Math.Max(bx, by), 3, $"{c} is right by the bed"); // path >= 5 implies at least 3 cells straight-line here
            int cheb = System.Math.Max(System.Math.Abs(c.Value.X - theo.X), System.Math.Abs(c.Value.Y - theo.Y));
            Assert.GreaterOrEqual(cheb, SpawnRules.TheoMin, $"{c} too close to Theo at {theo}");
            Assert.AreEqual(HazardKind.None, h.HazardAt(c.Value));
        }
    }

    [Test] public void ALockedDoorNextToTheBedIsNoSpawn()
    {
        var h = new HouseMap(new[] { "#######", "#b.d..#", "#######" }, new[] { new Cell(3, 1) }, new Dictionary<string, Cell> { ["wren"] = new Cell(1, 1) });
        var prep = new Prep(); prep.Locked.Add(new Cell(3, 1));
        var fromBed = DriftPlanner.Distances(h, prep, new Cell(1, 1));
        Assert.IsFalse(SpawnRules.Allowed(h, prep, fromBed, new Cell(1, 1), new Cell(3, 1), new Cell(6, 6)), "the locked door itself");
        Assert.IsFalse(SpawnRules.Allowed(h, prep, fromBed, new Cell(1, 1), new Cell(4, 1), new Cell(6, 6)), "behind it, 3 cells from the bed");
    }

    [Test] public void TwoWindupsCannotShareOneBudgetCheck()
    {
        var b = new PushBudget();
        Assert.IsTrue(b.Allows(0, 3)); b.Spend(0, 3);
        Assert.IsFalse(b.Allows(5, 3), "the second slam waits");
        b.Refund(0, 3);
        Assert.IsTrue(b.Allows(6, 3), "a miss gives the steps back");
    }

    [Test] public void MercyRestartsOnEachBrush()
    {
        var m = new HazardMercy();
        m.Tokens(0, 1, 1); m.Tokens(295, 1, 1);
        Assert.AreEqual(0, m.Tokens(590, 1, 3), "a fresh brush at 295 runs to 595");
    }

    [Test] public void MercyDropsATokenForFiveSeconds()
    {
        var m = new HazardMercy();
        Assert.AreEqual(1, m.Tokens(0, 1, 3));
        Assert.AreEqual(0, m.Tokens(10, 1, 1), "a step from the red: no wind-ups for a moment");
        Assert.AreEqual(0, m.Tokens(309, 1, 3));
        Assert.AreEqual(1, m.Tokens(310, 1, 3), "5 s later the pressure returns");
        Assert.AreEqual(1, m.Tokens(320, 2, 1), "the climax's two tokens drop to one");
    }
}
