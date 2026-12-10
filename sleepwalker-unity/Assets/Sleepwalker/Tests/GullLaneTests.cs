// Pack N06 (part): 14 Gull Lane's upper floor, read from its house.txt, against the rules core:
// the distances ch04 §5.1 promises, the bed invariant (§8.1) and the bedside rug catching her first step.
using System.Collections.Generic;
using System.IO;
using NUnit.Framework;
using Sleepwalker.Rules;

public class GullLaneTests
{
    const string File_ = "Assets/Sleepwalker/Content/Homes/H01_Unsent/Rules/house.txt";
    static readonly Cell Bed = new Cell(11, 3);

    static HouseMap Load() => new HouseMap(HouseMap.RowsFromText(File.ReadAllText(File_)),
        new[] { new Cell(3, 7), new Cell(8, 7), new Cell(3, 9), new Cell(9, 10) },
        new Dictionary<string, Cell> { ["wren"] = Bed });

    [Test] public void TheFileReadsAsTheDraft()
    {
        var h = Load();
        Assert.AreEqual(13, h.W); Assert.AreEqual(14, h.H);
        Assert.IsEmpty(h.Validate(), "rows, bed and doors check out");
    }

    [Test] public void GullLaneDistances()
    {
        var h = Load(); var d = DriftPlanner.Distances(h, new Prep(), Bed);
        Assert.AreEqual(3, d[h.Index(new Cell(8, 1))], "bed to ladder gap, 8-way");
        Assert.AreEqual(7, d[h.Index(new Cell(7, 10))], "bed to stair head, 8-way");
    }

    [Test] public void GullLaneMeetsBedInvariant() => Assert.IsEmpty(Load().CheckBed(Bed));

    [Test] public void TheInvariantCatchesABadBed()
    {
        var h = new HouseMap(new[] { "#####", "#bs.#", "#####" }, new Cell[0], new Dictionary<string, Cell>());
        Assert.IsNotEmpty(h.CheckBed(new Cell(1, 1)), "stairs one step from the bed is too close");
    }

    [Test] public void BedsideRugCatchesFirstDriftStep()
    {
        var h = Load(); var prep = new Prep();
        foreach (var c in new[] { new Cell(9, 2), new Cell(10, 2), new Cell(9, 3), new Cell(10, 3) }) prep.Rugs.Add(c);
        var first = DriftPlanner.FirstStep(h, prep, Bed);
        Assert.IsTrue(first.HasValue && prep.Rugs.Contains(Bed + first.Value));
    }
}
