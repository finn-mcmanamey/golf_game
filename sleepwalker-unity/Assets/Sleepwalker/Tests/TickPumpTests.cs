// Pack N08 (part): the same night at 30 fps and 144 fps reaches the same state; a hitch never runs more than 6 ticks;
// the slow dream runs at a tenth.
using System.Collections.Generic;
using NUnit.Framework;
using Sleepwalker.Rules;

public class TickPumpTests
{
    static NightSim Sim()
    {
        var h = new HouseMap(new[] { "#########", "#b.....s#", "#.......#", "#########" }, new Cell[0], new Dictionary<string, Cell> { ["wren"] = new Cell(1, 1) });
        return new NightSim(h, new DreamZone[0], new NightScript { DriftPeriodTicks = 90 }, new Prep(), "wren", 7, 3);
    }

    static uint RunAt(double fps)
    {
        var sim = Sim(); var pump = new Sleepwalker.TickPump();
        while (sim.Tick < 600)
        {
            int n = pump.Advance(1.0 / fps);
            for (int i = 0; i < n && sim.Tick < 600; i++)
            {
                sim.Step(default);
                if (sim.Tick % 97 == 0) sim.PushFromDream(-1000, 0, 1, false); // a blow now and then, on fixed ticks
            }
        }
        return sim.StateHash();
    }

    [Test] public void SameHashAt30And144Fps()
    {
        Assert.AreEqual(RunAt(30), RunAt(144));
        Assert.AreEqual(RunAt(30), RunAt(59.94), "and at an awkward rate");
    }

    [Test] public void AHitchNeverFastForwards()
    {
        var pump = new Sleepwalker.TickPump();
        Assert.AreEqual(Sleepwalker.TickPump.MaxTicksPerFrame, pump.Advance(2.0), "a 2 s freeze runs 6 ticks, not 120");
        Assert.AreEqual(1, pump.Advance(1.0 / 60), "and the backlog is dropped");
    }

    [Test] public void SixtyTicksASecondWhateverTheFrameRate()
    {
        foreach (var fps in new[] { 30.0, 60.0, 144.0, 240.0 })
        {
            var pump = new Sleepwalker.TickPump(); int total = 0;
            for (int f = 0; f < (int)fps * 10; f++) total += pump.Advance(1.0 / fps);
            Assert.That(total, Is.InRange(599, 600), $"{fps} fps");
        }
    }

    [Test] public void TheSlowDreamRunsAtATenth()
    {
        var pump = new Sleepwalker.TickPump { SpeedPerMille = 100 }; int total = 0;
        for (int f = 0; f < 600; f++) total += pump.Advance(1.0 / 60);
        Assert.That(total, Is.InRange(59, 60));
        pump.SpeedPerMille = 0; Assert.AreEqual(0, pump.Advance(1), "held under a chime card");
    }
}
