// Pack N04: the 8-way snap matches its table, turning a dream zone commutes with the snap, drift never cuts
// a corner, and a fall beats water when two hazards are equally near.
using System;
using NUnit.Framework;
using Sleepwalker.Rules;

public class PushTableTests
{
    // a test may use floats to build its inputs; the rules under test stay integer
    static (long dx, long dy) At(int degrees) => ((long)Math.Round(Math.Cos(degrees * Math.PI / 180) * 1_000_000), (long)Math.Round(Math.Sin(degrees * Math.PI / 180) * 1_000_000));

    [Test] public void Snap8MatchesThe360Table()
    {
        for (int a = 0; a < 360; a++)
        {
            var (dx, dy) = At(a);
            double m = a % 90; // degrees past the last axis
            bool diagonal = m > 27.5 && m < 62.5;
            Cell want;
            if (diagonal) want = new Cell(Math.Sign(dx), Math.Sign(dy));
            else { int axis = (int)Math.Round(a / 90.0) % 4; want = axis switch { 0 => new Cell(1, 0), 1 => new Cell(0, 1), 2 => new Cell(-1, 0), _ => new Cell(0, -1) }; }
            Assert.AreEqual(want, Fix.Snap8(dx, dy), $"{a} degrees");
        }
    }

    [Test] public void RegisterCommutesWithSnap()
    {
        for (int turns = 0; turns < 4; turns++) // theta 0/90/180/270
            for (int a = 0; a < 360; a += 7)
            {
                var (dx, dy) = At(a);
                long rx = dx, ry = dy; var snapped = Fix.Snap8(dx, dy);
                for (int t = 0; t < turns; t++) { (rx, ry) = (-ry, rx); snapped = snapped.RotateQuarter(); }
                Assert.AreEqual(snapped, Fix.Snap8(rx, ry), $"{a} degrees turned {turns * 90}");
            }
    }

    static HouseMap Map(params string[] rows) => new HouseMap(rows, new Cell[0], new System.Collections.Generic.Dictionary<string, Cell>());

    [Test] public void DriftNeverCutsCorners()
    {
        // the stairs are diagonal from the body, but both side cells are wall: the only way round is the long one
        var h = Map(
            "######",
            "#.#..#",
            "##s..#",
            "#....#",
            "######");
        var d = DriftPlanner.Distances(h, new Prep(), new Cell(1, 1));
        Assert.AreEqual(-1, d[h.Index(new Cell(2, 2))], "boxed in: no squeezing past the corner");

        var open = Map(
            "######",
            "#....#",
            "#.#s.#",
            "#....#",
            "######");
        Assert.AreEqual(1, DriftPlanner.Distances(open, new Prep(), new Cell(4, 1))[open.Index(new Cell(3, 2))], "an open diagonal is one step");
        // from (1,1) the diagonal past the post at (2,2) is shut: the way round takes three steps, not two
        Assert.AreEqual(3, DriftPlanner.Distances(open, new Prep(), new Cell(1, 1))[open.Index(new Cell(3, 2))]);
        var first = DriftPlanner.FirstStep(open, new Prep(), new Cell(1, 1));
        Assert.AreEqual(new Cell(1, 0), first, "first step east along the top, round the post");
    }

    [Test] public void DropBeatsWaterOnATie()
    {
        // water east, the ladder gap west, both two steps from the body
        var h = Map(
            "#######",
            "#L...~#",
            "#######");
        Assert.AreEqual(HazardKind.Drop, h.HazardAt(new Cell(1, 1)));
        var first = DriftPlanner.FirstStep(h, new Prep(), new Cell(3, 1));
        Assert.AreEqual(new Cell(-1, 0), first, "the fall wins the tie");
    }

    [Test] public void RulesVersionOneKeepsFourWayDrift()
    {
        var h = Map("#####", "#...#", "#..s#", "#####");
        Assert.AreEqual(1, DriftPlanner.Distances(h, new Prep(), new Cell(2, 1))[h.Index(new Cell(3, 2))], "v2: one diagonal step");
        Assert.AreEqual(2, DriftPlanner.Distances(h, new Prep(), new Cell(2, 1), eightWay: false)[h.Index(new Cell(3, 2))], "v1: two straight steps");
    }}
