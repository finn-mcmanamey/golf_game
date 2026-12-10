// Pack phases P003/P004: the 8-way push with axis bias (ch02 §6.2, §14.5), no corner cutting, integer RNG streams
// and the tick-based night plan.
using System;
using System.Collections.Generic;
using NUnit.Framework;
using Sleepwalker;

public class PushRulesTests
{
    static Tile At(int degrees)
    {
        // a unit vector at `degrees` (0 = east, 90 = south, as tiles count y southward), in whole 1/10000ths
        double r = degrees * Math.PI / 180;
        return PushRules.Snap8((long)Math.Round(Math.Cos(r) * 10000), (long)Math.Round(Math.Sin(r) * 10000));
    }

    /// <summary>The sector table worked out the slow way: within 17.5° of a diagonal is diagonal (35° sectors),
    /// everything else snaps to the nearest straight direction (55° sectors). Boundaries sit at 27.5° off each axis.</summary>
    static Tile Expected(int degrees)
    {
        int a = ((degrees % 360) + 360) % 360;
        int off = a % 90; // how far past the last axis
        if (off > 27 && off < 63) // 27.5 < off < 62.5, for whole degrees
        {
            int q = a / 90; // which quadrant's diagonal
            return new[] { new Tile(1, 1), new Tile(-1, 1), new Tile(-1, -1), new Tile(1, -1) }[q];
        }
        int axis = (int)Math.Round(a / 90.0) % 4;
        return new[] { new Tile(1, 0), new Tile(0, 1), new Tile(-1, 0), new Tile(0, -1) }[axis];
    }

    [Test] public void ThreeHundredSixtyAnglesSnapToTheAxisBiasTable() // T-PUSH-015-1's golden table
    {
        var wrong = new List<string>();
        for (int d = 0; d < 360; d++) if (!At(d).Equals(Expected(d))) wrong.Add($"{d}° → {At(d)} (want {Expected(d)})");
        Assert.IsEmpty(wrong, string.Join("\n", wrong));
    }

    [Test] public void StraightSectorsAreWiderThanDiagonalOnes()
    {
        int straight = 0, diag = 0;
        for (int d = 0; d < 360; d++) { if (PushRules.IsDiagonal(At(d))) diag++; else straight++; }
        Assert.AreEqual(4 * 35, diag);
        Assert.AreEqual(4 * 55, straight);
    }

    [Test] public void SnapCommutesWithQuarterTurns() // ch02 L795: snap(register(d)) == register(snap(d))
    {
        var rng = new Rng(11);
        for (int i = 0; i < 2000; i++)
        {
            long x = rng.Range(20001) - 10000, y = rng.Range(20001) - 10000;
            var s = PushRules.Snap8(x, y);
            Assert.AreEqual(new Tile(-s.Y, s.X), PushRules.Snap8(-y, x), $"({x},{y}) turned a quarter");
            Assert.AreEqual(new Tile(-s.X, s.Y), PushRules.Snap8(-x, y), $"({x},{y}) mirrored");
        }
    }

    [Test] public void NoDirectionIsNoStep() => Assert.AreEqual(new Tile(0, 0), PushRules.Snap8(0, 0));

    [Test] public void DiagonalPushMovesBothWaysInTheOpen()
    {
        var h = new House(new Prep(), new Tile(9, 7));
        h.Push(new Tile(1, 1), 2);
        Assert.AreEqual(new Tile(11, 9), h.Body);
    }

    [Test] public void DiagonalIntoACornerFallsBackToTheStrongerAxis() // ch02 L796
    {
        // Pushed north-east from (11,1) against the north wall: north is wall, so it goes east, the blow's stronger axis.
        var h = new House(new Prep(), new Tile(11, 1));
        h.Push(new Tile(1, -1), 1, "push", fallback: new Tile(1, 0));
        Assert.AreEqual(new Tile(12, 1), h.Body);
    }

    [Test] public void DiagonalIntoACornerWithNoOpenFallbackBumps()
    {
        var h = new House(new Prep(), new Tile(14, 4)); // kitchen's south-east corner: east and south are walls
        h.Push(new Tile(1, 1), 2, "push", fallback: new Tile(0, 1));
        Assert.AreEqual(new Tile(14, 4), h.Body);
    }

    [Test] public void DiagonalNeverSlipsBetweenTwoBlockedTiles()
    {
        // From (12,3) south-west: both straight neighbours are open, but the diagonal tile (11,4) is a table.
        var h = new House(new Prep(), new Tile(12, 3));
        h.Push(new Tile(-1, 1), 1);
        Assert.AreEqual(new Tile(12, 3), h.Body, "a table on the diagonal stops it");
        var locked = new Prep(); locked.Locked.Add(new Tile(7, 3));
        var h2 = new House(locked, new Tile(6, 2)); // locked door at (7,3) and wall at (7,2): no squeezing past
        h2.Push(new Tile(1, 1), 1);
        Assert.AreEqual(new Tile(6, 2), h2.Body);
    }

    [Test] public void RngMatchesTheChapterNineGoldenValues()
    {
        var r = new Rng(7919);
        Assert.AreEqual(new uint[] { 2963954777, 3185336596, 1619560377, 3470510072 },
            new[] { r.NextU32(), r.NextU32(), r.NextU32(), r.NextU32() });
    }

    [Test] public void RangeStaysInBoundsAndNightStreamsDiffer()
    {
        var r = new Rng(3);
        for (int i = 0; i < 10000; i++) Assert.That(r.Range(7), Is.InRange(0, 6));
        Assert.AreNotEqual(Rng.ForNight(1, 1).NextU32(), Rng.ForNight(1, 2).NextU32());
        Assert.AreEqual(Rng.ForNight(5, 3).NextU32(), Rng.ForNight(5, 3).NextU32());
    }

    [Test] public void NightPlanTimesAreWholeTicksAndKeepTheirSeconds()
    {
        var waves = NightPlan.For(2, 75);
        Assert.AreEqual(Clock.Ticks(5), waves[0].Tick);
        Assert.IsTrue(waves.TrueForAll(w => w.Tick % 6 == 0), "ticks land on 0.1 s steps, as authored");
    }
}
