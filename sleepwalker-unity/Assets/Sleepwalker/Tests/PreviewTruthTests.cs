// Pack N16 B accept (rules part): the forecast is the truth. Over 10,000 seeded blows, from random cells, in random
// directions and strengths, the dry run lands exactly where the real push does and ends the same way.
using System.Collections.Generic;
using System.IO;
using NUnit.Framework;
using Sleepwalker.Rules;

public class PreviewTruthTests
{
    static HouseMap GullLane() => new HouseMap(HouseMap.RowsFromText(File.ReadAllText("Assets/Sleepwalker/Content/Homes/H01_Unsent/Rules/house.txt")),
        new[] { new Cell(3, 7), new Cell(8, 7), new Cell(3, 9), new Cell(9, 10) }, new Dictionary<string, Cell> { ["wren"] = new Cell(11, 3) });

    static HouseMap Slippy() => new HouseMap(new[]
    {
        "##########",
        "#b..==..k#",
        "#..t==...#",
        "#........#",
        "#~..s..w.#",
        "##########",
    }, new Cell[0], new Dictionary<string, Cell> { ["wren"] = new Cell(1, 1) });

    [Test] public void PreviewTruth()
    {
        int checkedBlows = 0;
        foreach (var house in new[] { GullLane(), Slippy() })
        {
            var open = new List<Cell>();
            for (int y = 0; y < house.H; y++)
                for (int x = 0; x < house.W; x++)
                {
                    var c = new Cell(x, y);
                    if (!house.BlocksBody(c, new Prep()) && house.HazardAt(c) == HazardKind.None) open.Add(c);
                }
            var prep = new Prep(); prep.Rugs.Add(open[open.Count / 2]); // a rug somewhere, to catch some pushes
            var rng = new SwRng(20261210);
            for (int i = 0; i < 5000; i++)
            {
                var sim = new NightSim(house, new DreamZone[0], new NightScript { Drift = false }, prep, "wren", 1, 1);
                sim.Sleeper.At = open[rng.Range(open.Count)];
                long dx = rng.Range(2001) - 1000, dy = rng.Range(2001) - 1000;
                if (dx == 0 && dy == 0) dx = 1;
                int steps = 1 + rng.Range(3);
                var dir = Fix.Snap8(dx, dy, sim.Tune.DiagRatio);
                bool xMajor = System.Math.Abs(dx) >= System.Math.Abs(dy);
                var start = sim.Sleeper.At;
                var preview = sim.Forecast(dir, steps, xMajor);
                var real = sim.PushFromDream(dx, dy, steps, steps >= 2);
                var previewEnd = preview.Path.Count > 0 ? preview.Path[preview.Path.Count - 1] : start;
                Assert.AreEqual(previewEnd, sim.Sleeper.At, $"blow {i} from {start} dir {dir} x{steps}");
                Assert.AreEqual(preview.End, real.End, $"blow {i}: same ending");
                Assert.AreEqual(preview.Hazard, real.Hazard);
                checkedBlows++;
            }
        }
        Assert.AreEqual(10000, checkedBlows);
    }
}
