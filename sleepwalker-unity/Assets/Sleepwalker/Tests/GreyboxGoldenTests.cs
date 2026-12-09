// Golden cases ported from the three.js greybox (branch claude/project-thread-phrhoq, elsewhere/test/sleepwalker.test.mjs
// and elsewhere/src/sleepwalker/rules.ts). The Unity rules must give the same answers on the same map (pack P000 / P003).
using System.Collections.Generic;
using NUnit.Framework;
using Sleepwalker;

public class GreyboxGoldenTests
{
    static readonly Tile Loft = new(1, 1), Couch = new(1, 8);

    [Test] public void MapMatchesTheGreybox()
    {
        string[] greybox =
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
        CollectionAssert.AreEqual(greybox, House.Map);
        CollectionAssert.AreEqual(new[] { new Tile(7, 3), new Tile(4, 5), new Tile(9, 5) }, House.Doors);
    }

    // greybox: 'a push into a wall does nothing, a rug catches a multi-step push, a hazard ends the night'
    [Test] public void WallRugAndHazard()
    {
        var prep = new Prep();
        var h = new House(prep, Loft);
        h.Push(new Tile(-1, 0), 1);
        Assert.AreEqual(Loft, h.Body, "push into a wall does nothing");
        prep.Rugs.Add(new Tile(2, 1));
        h.Push(new Tile(1, 0), 3);
        Assert.AreEqual(new Tile(2, 1), h.Body, "a rug catches a multi-step push");
        h.Push(new Tile(0, 1), 3);
        Assert.AreEqual(new Tile(2, 4), h.Body);
        Assert.AreEqual(Outcome.None, h.Outcome, "(2,2), (2,3), (2,4) are floor");

        var h2 = new House(new Prep(), Loft);
        h2.Push(new Tile(1, 0), 2);
        h2.Push(new Tile(0, 1), 1);
        Assert.AreEqual(Outcome.Hazard, h2.Outcome);
        Assert.AreEqual(Hazard.Stairs, h2.HitHazard);
    }

    // greybox: 'every bed has a hazard within reach, so no prep makes a night unlosable'
    [Test] public void EveryBedHasAHazardWithinFourStepsEvenWithEveryDoorLocked()
    {
        foreach (var bed in new[] { Loft, Couch })
        {
            var prep = new Prep();
            foreach (var d in House.Doors) prep.Locked.Add(d);
            var h = new House(prep, bed);
            var dist = h.Distances(bed, t => !h.BodyBlocked(t), stopAtHazards: true);
            int best = -1;
            for (int y = 0; y < House.H; y++)
                for (int x = 0; x < House.W; x++)
                    if (dist[x, y] > 0 && House.HazardAt(new Tile(x, y)) != Hazard.None && (best < 0 || dist[x, y] < best)) best = dist[x, y];
            Assert.That(best, Is.InRange(1, 4), $"bed {bed}: nearest hazard path {best}");
        }
    }

    // More golden pushes from the greybox's pushBody, one per hazard and blocker type.
    static IEnumerable<TestCaseData> Pushes()
    {
        TestCaseData C(int bx, int by, int dx, int dy, int steps, int ex, int ey, Outcome o, Hazard hz, string name) =>
            new TestCaseData(bx, by, dx, dy, steps, ex, ey, o, hz).SetName("Golden_" + name);
        yield return C(1, 1, 0, -1, 1, 1, 1, Outcome.None, Hazard.None, "NorthWallStops");
        yield return C(5, 3, 1, 0, 1, 6, 3, Outcome.None, Hazard.None, "OneStepEast");
        yield return C(6, 3, 1, 0, 2, 8, 3, Outcome.None, Hazard.None, "ThroughOpenDoor");
        yield return C(11, 3, 0, 1, 1, 11, 3, Outcome.None, Hazard.None, "TableBlocks");
        yield return C(12, 2, 0, -1, 1, 12, 1, Outcome.None, Hazard.None, "BesideStove");
        yield return C(13, 2, 0, -1, 1, 13, 1, Outcome.Hazard, Hazard.Stove, "IntoStove");
        yield return C(3, 6, -1, 0, 2, 1, 6, Outcome.Hazard, Hazard.Hearth, "IntoHearthAfterOneStep");
        yield return C(6, 9, 0, 1, 1, 6, 10, Outcome.Hazard, Hazard.FrontDoor, "OutTheFrontDoor");
        yield return C(5, 9, 0, 1, 1, 5, 9, Outcome.None, Hazard.None, "SouthWallStops");
        yield return C(5, 3, -1, 0, 3, 4, 3, Outcome.Hazard, Hazard.Stairs, "StairsStopTheChain");
        yield return C(4, 4, 0, 1, 1, 4, 5, Outcome.None, Hazard.None, "IntoDoorway");
        yield return C(2, 7, 0, 1, 5, 2, 9, Outcome.None, Hazard.None, "LongPushStopsAtWall");
    }

    [TestCaseSource(nameof(Pushes))]
    public void GoldenPush(int bx, int by, int dx, int dy, int steps, int ex, int ey, Outcome o, Hazard hz)
    {
        var h = new House(new Prep(), new Tile(bx, by));
        h.Push(new Tile(dx, dy), steps);
        Assert.AreEqual(new Tile(ex, ey), h.Body);
        Assert.AreEqual(o, h.Outcome);
        if (o == Outcome.Hazard) Assert.AreEqual(hz, h.HitHazard);
    }

    [Test] public void LockedDoorBlocksTheBodyLikeAWall()
    {
        var prep = new Prep(); prep.Locked.Add(new Tile(7, 3));
        var h = new House(prep, new Tile(6, 3));
        h.Push(new Tile(1, 0), 2);
        Assert.AreEqual(new Tile(6, 3), h.Body);
    }
}
