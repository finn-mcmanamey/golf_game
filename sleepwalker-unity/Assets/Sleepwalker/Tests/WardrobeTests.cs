// N12: the Wardrobe under the bodyguard rule. Silent on nights 1-2; a radial slam from its centre through her;
// a parry from inside the ring lands it on no one; two swings in the wind-up cancel it.
using System.Collections.Generic;
using NUnit.Framework;
using Sleepwalker.Rules;
using InputFrame = Sleepwalker.Rules.InputFrame;

public class WardrobeTests
{
    static readonly HouseMap Room = new HouseMap(new[] {
        "###############", "#.............#", "#.............#", "#.............#", "#.............#", "#.............#",
        "#.............#", "#......b......#", "#.............#", "#.............#", "#.............#", "#.............#",
        "#.............#", "#............s#", "###############" },
        new Cell[0], new Dictionary<string, Cell> { ["wren"] = new Cell(7, 7) });

    static (NightSim sim, Wardrobe w) Setup(int night, Cell wardrobe, Cell theo)
    {
        var s = new NightSim(Room, new DreamZone[0], new NightScript { Drift = false, Hours = 99, HourTicks = 100000 }, new Prep(), "wren", 1, night);
        s.Dreamer = new DreamerSim(theo); s.Enemies = new EnemyBrains { Night = night, PursuerCap = 0 };
        var w = new Wardrobe(wardrobe); s.Enemies.Wardrobes.Add(w);
        return (s, w);
    }

    [Test] public void NeverAttacksOnNights1And2([Values(1, 2)] int night)
    {
        var (s, w) = Setup(night, new Cell(7, 8), new Cell(1, 1));
        for (int t = 0; t < 1200; t++) { s.Step(default); Assert.IsFalse(w.Busy); }
        Assert.AreEqual(new Cell(7, 7), s.Sleeper.At);
    }

    [Test] public void SlamIsRadialFromCentreThroughHer()
    {
        var (s, w) = Setup(3, new Cell(6, 7), new Cell(1, 1)); // west of her, 1.6 m: inside the ring, outside door reach
        while (s.Sleeper.At == new Cell(7, 7) && s.Tick < 600) s.Step(default);
        Assert.AreEqual(new Cell(10, 7), s.Sleeper.At, "3 steps east, away from its centre");
    }

    [Test] public void ParriedSlamLandsOnNoOne()
    {
        var (s, w) = Setup(3, new Cell(6, 7), new Cell(6, 8)); // Theo inside the ring, 1.6 m from its centre
        while (!w.Busy) s.Step(default);
        int impact = w.WindupStart + w.Windup;
        while (s.Tick < impact - 5) s.Step(default);
        s.Step(new InputFrame { Buttons = InputFrame.Block }); // tap of block 4 ticks before impact
        while (s.Tick < impact + 3) s.Step(default);
        Assert.AreEqual(new Cell(7, 7), s.Sleeper.At); Assert.AreEqual(DreamerSim.NerveMax, s.Dreamer.Nerve);
    }

    [Test] public void TwoSwingsInTheWindupCancelIt()
    {
        var (s, w) = Setup(3, new Cell(6, 7), new Cell(6, 6)); // Theo north of it, facing south (yaw 0 faces +y)
        while (!w.Busy) s.Step(default);
        s.Step(new InputFrame { Buttons = InputFrame.Swing });
        for (int i = 0; i < 23; i++) s.Step(default); // swing cooldown
        s.Step(new InputFrame { Buttons = InputFrame.Swing });
        Assert.IsFalse(w.Busy, "staggered out of the slam");
        Assert.AreEqual(Wardrobe.Hp0 - 2, w.Hp);
        for (int t = 0; t < 30; t++) s.Step(default);
        Assert.AreEqual(new Cell(7, 7), s.Sleeper.At);
    }
}
