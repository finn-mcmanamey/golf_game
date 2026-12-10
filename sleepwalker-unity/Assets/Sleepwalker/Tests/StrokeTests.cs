// Pack N13 accept: StrokeBlocksTheoNotSleeper, SwingErasesOneMetre, PushFollowsTheDrawDirection.
using System.Collections.Generic;
using NUnit.Framework;
using Sleepwalker.Rules;

public class StrokeTests
{
    [Test] public void StrokeBlocksTheoNotSleeper()
    {
        var g = new DreamGrid(); g.Draw(0, -2000, 0, 2000, 0); // a vertical line through the origin
        Assert.IsTrue(g.BlocksTheo(-500, 0, 500, 0, 10), "Theo can't walk through ink");
        Assert.IsFalse(g.BlocksTheo(-500, 2500, 500, 2500, 10), "but can walk round its end");
        Assert.IsFalse(g.BlocksTheo(-500, 0, -100, 0, 10), "or up to it");
        Assert.IsFalse(g.BlocksSleeper(new Cell(1, 1), new Cell(2, 1)), "the Sleeper never meets dream ink");

        // and the real-house push is untouched by strokes: the same blow moves her the same with or without ink
        var h = new HouseMap(new[] { "#######", "#b....#", "#######" }, new Cell[0], new Dictionary<string, Cell> { ["wren"] = new Cell(1, 1) });
        var sim = new NightSim(h, new DreamZone[0], new NightScript(), new Prep(), "wren", 1, 3);
        var r = sim.PushFromDream(1000, 0, 1, false);
        Assert.AreEqual(PushEnd.Moved, r.End);
    }

    [Test] public void StandingOnTheInkYouCanStepOff()
    {
        var g = new DreamGrid(); g.Draw(0, -2000, 0, 2000, 0);
        Assert.IsFalse(g.BlocksTheo(0, 0, 500, 0, 10));
        Assert.IsFalse(g.BlocksTheo(0, 0, -500, 0, 10));
        Assert.IsNull(g.Draw(100, 100, 100, 100, 20), "a dab is not a stroke");
        Assert.AreEqual(1, g.Strokes.Count);
    }

    [Test] public void SwingErasesOneMetre()
    {
        var g = new DreamGrid(); g.Draw(0, -2000, 0, 2000, 0);
        Assert.AreEqual(0, g.Swing(1500, 0, 5), "a swing too far away rubs nothing out");
        Assert.AreEqual(1, g.Swing(300, 0, 5));
        Assert.IsFalse(g.BlocksTheo(-500, 0, 500, 0, 10), "a gap where the swing landed");
        Assert.IsFalse(g.BlocksTheo(-500, 400, 500, 400, 10), "0.4 m along: still gone");
        Assert.IsTrue(g.BlocksTheo(-500, 600, 500, 600, 10), "0.6 m along: ink again (1 m rubbed out)");
        Assert.IsTrue(g.BlocksTheo(-500, -600, 500, -600, 10));
    }

    [Test] public void PushFollowsTheDrawDirection()
    {
        var east = new Stroke(0, 0, 3000, 0, 0); var west = new Stroke(3000, 0, 0, 0, 0); var diag = new Stroke(0, 0, 2000, 2000, 0);
        Assert.AreEqual(new Cell(1, 0), Fix.Snap8(east.Push.dx, east.Push.dy));
        Assert.AreEqual(new Cell(-1, 0), Fix.Snap8(west.Push.dx, west.Push.dy), "the same line drawn the other way pushes the other way");
        Assert.AreEqual(new Cell(1, 1), Fix.Snap8(diag.Push.dx, diag.Push.dy));
    }

    [Test] public void ThreeStrokesAtMostTenSecondsEach()
    {
        var g = new DreamGrid();
        for (int i = 0; i < 4; i++) g.Draw(i * 1000, 0, i * 1000, 9000, i);
        Assert.AreEqual(3, g.Strokes.Count, "the oldest goes when a fourth is drawn");
        Assert.AreEqual(4000, g.Strokes[0].Len, "clamped to 4 m");
        Assert.IsTrue(g.BlocksTheo(500, 1000, 1500, 1000, 599));
        Assert.IsFalse(g.BlocksTheo(500, 1000, 1500, 1000, 601), "gone after 10 s");
        g.Draw(0, 0, 0, 3000, 700); g.NibKilled(710);
        Assert.IsTrue(g.BlocksTheo(-500, 1000, 500, 1000, 820));
        Assert.IsFalse(g.BlocksTheo(-500, 1000, 500, 1000, 830), "killing the nib fades its lines in 2 s");
    }
}
