// Pack N15 (rules part): three dream hours of 10,800 ticks, two chimes then dawn; and the teach-night guard as a
// night flag: whatever lands, a guarded night can't be lost (1,000 seeded nights of random blows).
using System.Collections.Generic;
using System.IO;
using NUnit.Framework;
using Sleepwalker.Rules;

public class NightClockTests
{
    static HouseMap GullLane() => new HouseMap(HouseMap.RowsFromText(File.ReadAllText("Assets/Sleepwalker/Content/Homes/H01_Unsent/Rules/house.txt")),
        new[] { new Cell(3, 7), new Cell(8, 7), new Cell(3, 9), new Cell(9, 10) }, new Dictionary<string, Cell> { ["wren"] = new Cell(11, 3) });

    static NightScript Night1() => new NightScript { Hours = 3, HourTicks = 10800, Drift = false, Guard = true };

    [Test] public void TwoChimesThenDawn()
    {
        var sim = new NightSim(GullLane(), new DreamZone[0], new NightScript { HourTicks = 10800, Drift = false }, new Prep(), "wren", 1, 1);
        int chimes = 0; bool dawn = false;
        for (int t = 0; t < 3 * 10800; t++)
        {
            sim.Step(default);
            foreach (var e in sim.Events) { if (e.Kind == EventKind.Chime) chimes++; if (e.Kind == EventKind.Dawn) dawn = true; }
        }
        Assert.AreEqual(2, chimes); Assert.IsTrue(dawn); Assert.AreEqual(Outcome.Dawn, sim.Outcome);
    }

    [Test] public void GuardNightCannotBeLost()
    {
        var house = GullLane();
        for (int seed = 1; seed <= 1000; seed++)
        {
            var sim = new NightSim(house, new DreamZone[0], Night1(), new Prep(), "wren", seed, 1);
            var rng = new SwRng((uint)seed * 2654435761u);
            for (int t = 0; t < 3 * 10800 && sim.Outcome == Outcome.None; t++)
            {
                sim.Step(default);
                if (t % 20 == 0) // a blow every third of a second, any way, light or heavy: far worse than any real night 1
                {
                    int steps = 1 + rng.Range(3);
                    sim.PushFromDream(rng.Range(2001) - 1000, rng.Range(2001) - 1000, steps, steps >= 2);
                }
            }
            Assert.AreEqual(Outcome.Dawn, sim.Outcome, $"seed {seed} lost night 1: {sim.Outcome} {sim.EndHazard}");
        }
    }

    [Test] public void WithoutTheGuardTheSameBlowsLose()
    {
        var house = GullLane(); int lost = 0;
        for (int seed = 1; seed <= 50; seed++)
        {
            var sim = new NightSim(house, new DreamZone[0], new NightScript { HourTicks = 10800, Drift = false }, new Prep(), "wren", seed, 2);
            var rng = new SwRng((uint)seed * 2654435761u);
            for (int t = 0; t < 3 * 10800 && sim.Outcome == Outcome.None; t++)
            {
                sim.Step(default);
                if (t % 20 == 0) { int steps = 1 + rng.Range(3); sim.PushFromDream(rng.Range(2001) - 1000, rng.Range(2001) - 1000, steps, steps >= 2); }
            }
            if (sim.Outcome != Outcome.Dawn) lost++;
        }
        Assert.Greater(lost, 40, "the test's blows really are dangerous, so the guard is what saves night 1");
    }

    [Test] public void DriftIsANightFlag()
    {
        var off = new NightSim(GullLane(), new DreamZone[0], new NightScript { Drift = false, DriftPeriodTicks = 60 }, new Prep(), "wren", 1, 1);
        for (int t = 0; t < 600; t++) off.Step(default);
        Assert.AreEqual(new Cell(11, 3), off.Sleeper.At, "nights 1-2: she stays in bed");
        var on = new NightSim(GullLane(), new DreamZone[0], new NightScript { Drift = true, DriftPeriodTicks = 60 }, new Prep(), "wren", 1, 3);
        for (int t = 0; t < 61; t++) on.Step(default);
        Assert.AreNotEqual(new Cell(11, 3), on.Sleeper.At, "night 3: she walks");
    }
}
