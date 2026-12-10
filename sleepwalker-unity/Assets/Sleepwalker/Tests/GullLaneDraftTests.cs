// Checks chapter 14's draft of 14 Gull Lane (upper floor) against the rules core.
// DraftIsUsableToday fails on the src/09 core as shipped: 'L' is unknown and drift is 4-way, so no hazard is within 6 steps.
// Both tests pass once N04 lands (8-way drift with no corner cutting, 'L' = HazardKind.Drop); see N04_drift8_prototype.diff.
using System.Collections.Generic;
using NUnit.Framework;
using Sleepwalker.Rules;

public class GullLaneDraftTests
{
    static readonly string[] Rows =
    {
        "#############",
        "#.....#tL..t#",
        "#.t...#t....#",
        "#.t...#t...b#",
        "#.....#....b#",
        "#.....#.....#",
        "#.....#.....#",
        "###d####d####",
        "#..#.......##",
        "#..d.......##",
        "#..####s#d###",
        "#..####s#...#",
        "#..####s#...#",
        "#############",
    };
    static readonly Cell Bed = new Cell(11, 3);

    static HouseMap GullLane() => new HouseMap(Rows,
        new[] { new Cell(3, 7), new Cell(8, 7), new Cell(3, 9), new Cell(9, 10) },
        new Dictionary<string, Cell> { ["wren"] = Bed });

    [Test] public void DraftIsUsableToday()
    {
        Assert.IsEmpty(GullLane().Validate());
    }

    [Test] public void LadderIsThreeStepsStairsSevenAndTheBedsideRugCatchesDrift()
    {
        var h = GullLane();
        var d = DriftPlanner.Distances(h, new Prep(), Bed);
        Assert.AreEqual(3, d[h.Index(new Cell(8, 1))], "bed to ladder gap");
        Assert.AreEqual(7, d[h.Index(new Cell(7, 10))], "bed to stair head");

        var prep = new Prep();
        foreach (var c in new[] { new Cell(9, 2), new Cell(10, 2), new Cell(9, 3), new Cell(10, 3) }) prep.Rugs.Add(c);
        var first = DriftPlanner.FirstStep(h, prep, Bed);
        Assert.IsTrue(first.HasValue && prep.Rugs.Contains(Bed + first.Value), "the first drift step lands on the bedside rug");
    }
}
