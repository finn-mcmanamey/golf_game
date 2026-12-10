// N09: Theo inside the rules. Speeds, walls, dash and the bodyguard rule's intercepts, all in whole ticks.
using System.Collections.Generic;
using NUnit.Framework;
using Sleepwalker.Rules;
using InputFrame = Sleepwalker.Rules.InputFrame;

public class DreamerSimTests
{
    // An open 9×9 room with a wall ring, so walls are only at the edges.
    static readonly HouseMap Room = new HouseMap(new[] {
        "#########", "#.......#", "#.......#", "#.......#", "#.......#", "#.......#", "#.......#", "#.......#", "#########" },
        new Cell[0], new Dictionary<string, Cell> { ["x"] = new Cell(4, 6) });

    static InputFrame Forward(byte buttons = 0) => new InputFrame { MoveY = 127, Buttons = buttons };

    [Test] public void WalkReaches4MetresASecond()
    {
        var d = new DreamerSim(new Cell(1, 1));
        long y0 = d.Y;
        for (int t = 1; t <= 65; t++) d.Step(t, Forward(), Room, new Prep());
        long metresPerSecondTimes1000 = (d.Y - y0) * 60 / 65 / 1000;
        Assert.That(metresPerSecondTimes1000, Is.InRange(3600, 4000), "about 4 m/s once up to speed (5 ticks to accelerate)");
        Assert.AreEqual(DreamerSim.WalkUmPerTick, d.Vy);
    }

    [Test] public void SprintIsFaster()
    {
        var d = new DreamerSim(new Cell(1, 1));
        for (int t = 1; t <= 10; t++) d.Step(t, Forward(InputFrame.Sprint), Room, new Prep());
        Assert.AreEqual(DreamerSim.SprintUmPerTick, d.Vy);
    }

    [Test] public void StopsIn4Ticks()
    {
        var d = new DreamerSim(new Cell(1, 1));
        for (int t = 1; t <= 10; t++) d.Step(t, Forward(), Room, new Prep());
        for (int t = 11; t <= 14; t++) d.Step(t, default, Room, new Prep());
        Assert.AreEqual(0, d.Vy);
    }

    [Test] public void WallsStopHim()
    {
        var d = new DreamerSim(new Cell(4, 4));
        for (int t = 1; t <= 600; t++) d.Step(t, Forward(), Room, new Prep());
        Assert.LessOrEqual(d.Y + DreamerSim.RadiusUm, 8 * DreamerSim.CellUm, "his circle never enters the wall row");
    }

    [Test] public void DashCovers2Point7MetresIn11Ticks()
    {
        var d = new DreamerSim(new Cell(4, 1));
        long y0 = d.Y;
        d.Step(1, new InputFrame { Buttons = InputFrame.Dash }, Room, new Prep()); // no stick: dashes the way he faces
        for (int t = 2; t <= 11; t++) d.Step(t, default, Room, new Prep());
        Assert.That(d.Y - y0, Is.InRange(2_690_000L, 2_700_000L));
    }

    [Test] public void HitOnTheoNeverCallsPush()
    {
        var sim = new NightSim(Room, new DreamZone[0], new NightScript { Drift = false }, new Prep(), "x", 1, 1);
        sim.Dreamer = new DreamerSim(new Cell(4, 4));
        var before = sim.Sleeper.At;
        sim.Dreamer.TakeHit(10, 20);
        Assert.AreEqual(80, sim.Dreamer.Nerve); Assert.AreEqual(before, sim.Sleeper.At);
    } 

    [Test] public void BodyBlockInTheLineStopsTheShove()
    {
        var d = new DreamerSim(new Cell(4, 4)); // between an Unsent at (4,2) and Wren at (4,6)
        Assert.IsFalse(d.ShoveReachesHer(DreamerSim.Centre(4), DreamerSim.Centre(2), DreamerSim.Centre(4), DreamerSim.Centre(6), 100, 10));
        Assert.AreEqual(90, d.Nerve, "he takes it instead");
        Assert.AreEqual(DreamerSim.LucIntercept, d.Lucidity.Points);
    }

    [Test] public void BlockInTheLineHalvesIt()
    {
        var d = new DreamerSim(new Cell(4, 4));
        d.Step(1, new InputFrame { Buttons = InputFrame.Block }, Room, new Prep());
        for (int t = 2; t <= 40; t++) d.Step(t, new InputFrame { Buttons = InputFrame.Block }, Room, new Prep()); // parry press long gone
        d.ShoveReachesHer(DreamerSim.Centre(4), DreamerSim.Centre(2), DreamerSim.Centre(4), DreamerSim.Centre(6), 40, 10);
        Assert.AreEqual(95, d.Nerve);
    }

    [Test] public void OutOfTheLineTheShoveGetsThrough()
    {
        var d = new DreamerSim(new Cell(2, 4));
        Assert.IsTrue(d.ShoveReachesHer(DreamerSim.Centre(4), DreamerSim.Centre(2), DreamerSim.Centre(4), DreamerSim.Centre(6), 100, 10));
        Assert.AreEqual(100, d.Nerve);
    }

    [Test] public void DodgeLetsTheShoveThrough()
    {
        var d = new DreamerSim(new Cell(4, 4));
        d.Step(95, new InputFrame { Buttons = InputFrame.Dash, MoveX = 127 }, Room, new Prep()); // i-frames from tick 95
        Assert.IsTrue(d.ShoveReachesHer(d.X, DreamerSim.Centre(2), d.X, DreamerSim.Centre(6), 100, 10), "i-frames never intercept");
    }

    [Test] public void SineTableIsSymmetric()
    {
        Assert.AreEqual(1024, DreamerSim.Sin(64)); Assert.AreEqual(-1024, DreamerSim.Sin(192));
        Assert.AreEqual(1024, DreamerSim.Cos(0)); Assert.AreEqual(0, DreamerSim.Sin(128));
    }
}
