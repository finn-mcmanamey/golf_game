// Pack N17: Steer moves her one step home, never onto the ladder gap or a hazard, costs 100 and cools down 2 s.
using System.Collections.Generic;
using System.IO;
using NUnit.Framework;
using Sleepwalker.Rules;

public class SteerTests
{
    static HouseMap Map(params string[] rows) => new HouseMap(rows, new Cell[0], new Dictionary<string, Cell>());

    [Test] public void SteerMovesOneStepHome()
    {
        var h = new HouseMap(HouseMap.RowsFromText(File.ReadAllText("Assets/Sleepwalker/Content/Homes/H01_Unsent/Rules/house.txt")), new Cell[0], new Dictionary<string, Cell>());
        var bed = new Cell(11, 3); var body = new Cell(8, 5);
        var field = DriftPlanner.Distances(h, new Prep(), bed);
        var step = Powers.SteerStep(h, new Prep(), body, bed);
        Assert.IsTrue(step.HasValue);
        Assert.AreEqual(field[h.Index(body)] - 1, field[h.Index(body + step.Value)], "exactly one step closer");
        Assert.IsNull(Powers.SteerStep(h, new Prep(), bed, bed), "already home");
    }

    [Test] public void SteerRefusesTheLadder()
    {
        var h = Map("#####", "#bL.#", "#####"); // the only way home is across the gap
        Assert.IsNull(Powers.SteerStep(h, new Prep(), new Cell(3, 1), new Cell(1, 1)));
        var stairs = Map("#####", "#bs.#", "#####");
        Assert.IsNull(Powers.SteerStep(stairs, new Prep(), new Cell(3, 1), new Cell(1, 1)), "nor any hazard");
    }

    [Test] public void SteerCosts100AndCoolsDown()
    {
        var h = Map("#######", "#b....#", "#######");
        var luc = new Lucidity(); luc.Gain(250);
        Assert.AreEqual(new Cell(-1, 0), luc.TrySteer(h, new Prep(), new Cell(5, 1), new Cell(1, 1), 0));
        Assert.AreEqual(150, luc.Points);
        Assert.IsNull(luc.TrySteer(h, new Prep(), new Cell(4, 1), new Cell(1, 1), 119), "still cooling down");
        Assert.IsNotNull(luc.TrySteer(h, new Prep(), new Cell(4, 1), new Cell(1, 1), 120));
        Assert.AreEqual(50, luc.Points);
        Assert.IsNull(luc.TrySteer(h, new Prep(), new Cell(3, 1), new Cell(1, 1), 1000), "not enough lucidity");
        Assert.AreEqual(50, luc.Points, "a refused Steer costs nothing");
        luc.Gain(1000); Assert.AreEqual(Lucidity.Max, luc.Points, "three diamonds at most");
    }
}
