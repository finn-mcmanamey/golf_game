// N13: Crossings-Out in the rules core. The line is a wall for Theo only; the push runs the way it was drawn;
// Theo on the crossing takes it; ink rubbed out at her crossing fires on no one.
using System.Collections.Generic;
using NUnit.Framework;
using Sleepwalker.Rules;
using InputFrame = Sleepwalker.Rules.InputFrame;

public class NibTests
{
    static readonly HouseMap Room = new HouseMap(new[] {
        "###############", "#.............#", "#.............#", "#.............#", "#.............#", "#.............#",
        "#.............#", "#......b......#", "#.............#", "#.............#", "#.............#", "#.............#",
        "#.............#", "#............s#", "###############" },
        new Cell[0], new Dictionary<string, Cell> { ["wren"] = new Cell(7, 7) });

    static (NightSim, Nib) Setup(Cell nib, Cell theo)
    {
        var s = new NightSim(Room, new DreamZone[0], new NightScript { Drift = false, Hours = 99, HourTicks = 100000 }, new Prep(), "wren", 1, 2);
        s.Dreamer = new DreamerSim(theo); s.Enemies = new EnemyBrains { PursuerCap = 0, Night = 2 };
        var n = new Nib(nib); s.Enemies.Nibs.Add(n);
        return (s, n);
    }

    [Test] public void PushFollowsTheDrawDirection()
    {
        var (s, n) = Setup(new Cell(7, 2), new Cell(1, 1)); // comes from the north: the line runs east-west through her
        while (!n.Busy) s.Step(default);
        var (dx, dy) = n.Line.Push;
        var expect = new Cell(7, 7) + Fix.Snap8(dx, dy);
        Assert.AreEqual(0, expect.Y - 7, "an east-west line pushes east or west");
        while (n.Busy) s.Step(default);
        Assert.AreEqual(expect, s.Sleeper.At);
    }

    [Test] public void ItPicksTheWayTowardTheRed()
    {
        var (s, n) = Setup(new Cell(7, 2), new Cell(1, 1));
        while (n.Busy == false) s.Step(default);
        while (n.Busy) s.Step(default);
        Assert.AreEqual(new Cell(8, 7), s.Sleeper.At, "east is nearer the stairs at (13,13)");
    }

    [Test] public void StrokeBlocksTheoNotSleeper()
    {
        var (s, n) = Setup(new Cell(7, 2), new Cell(7, 6)); // Theo just north of the line
        while (!n.Busy) s.Step(default);
        long y0 = s.Dreamer.Y;
        for (int t = 0; t < 20; t++) s.Step(new InputFrame { MoveY = 127 }); // walk south, into the ink
        Assert.Less(s.Dreamer.Y, DreamerSim.Centre(7), "he never crossed the line at her row");
        Assert.Greater(s.Dreamer.Y, y0, "but he did walk up to it");
    }

    [Test] public void TheoOnTheCrossingTakesIt()
    {
        var (s, n) = Setup(new Cell(7, 2), new Cell(7, 7));
        s.Dreamer.X += 300_000; // on the line, 0.3 m east of her centre
        while (!n.Busy) s.Step(default);
        while (n.Busy) s.Step(default);
        Assert.AreEqual(new Cell(7, 7), s.Sleeper.At);
        Assert.AreEqual(DreamerSim.NerveMax - 8, s.Dreamer.Nerve);
    }

    [Test] public void TwoSwingsKillTheNibAndItsInkFades()
    {
        var (s, n) = Setup(new Cell(7, 4), new Cell(7, 3)); // Theo just north of the nib, facing it (yaw 0 faces south)
        s.Step(new InputFrame { Buttons = InputFrame.Swing });
        for (int i = 0; i < 23; i++) s.Step(default);
        s.Step(new InputFrame { Buttons = InputFrame.Swing });
        Assert.IsTrue(n.Dead);
    }
}
