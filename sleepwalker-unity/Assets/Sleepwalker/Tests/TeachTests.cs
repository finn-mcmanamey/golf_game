// Onboarding reads: the landing the views show once a line locks is where she really ends up, and the guard spot
// sits between her and the hunter, so standing there body-blocks the dive.
using System.Collections.Generic;
using NUnit.Framework;
using Sleepwalker.Rules;

public class TeachTests
{
    static readonly HouseMap Room = new HouseMap(new[] {
        "###############", "#.............#", "#.............#", "#.............#", "#.............#", "#.............#",
        "#.............#", "#......b......#", "#.............#", "#.............#", "#.............#", "#.............#",
        "#.............#", "#............s#", "###############" },
        new Cell[0], new Dictionary<string, Cell> { ["wren"] = new Cell(7, 7) });

    static NightSim Sim(Cell theo)
    {
        var s = new NightSim(Room, new DreamZone[0], new NightScript { Drift = false, Hours = 99, HourTicks = 100000 }, new Prep(), "wren", 1, 2);
        s.Dreamer = new DreamerSim(theo); s.Enemies = new EnemyBrains { PursuerCap = 1 };
        return s;
    }

    [Test] public void ShownLandingIsTheRealLanding()
    {
        var s = Sim(new Cell(1, 1)); s.Enemies.Spawn(new Cell(10, 11));
        Cell? shown = null;
        while (s.Sleeper.At == new Cell(7, 7) && s.Tick < 1000) { s.Step(default); var t = Teach.OnHer(s); if (t?.Lands != null) shown = t.Value.Lands; }
        Assert.IsNotNull(shown); Assert.AreEqual(shown.Value, s.Sleeper.At);
    }

    [Test] public void StandingOnTheGuardSpotSavesHer()
    {
        var s = Sim(new Cell(1, 1)); s.Enemies.Spawn(new Cell(7, 11));
        while (Teach.OnHer(s) == null && s.Tick < 1000) s.Step(default);
        var g = Teach.GuardSpot(s); Assert.IsNotNull(g);
        s.Dreamer.X = g.Value.x; s.Dreamer.Y = g.Value.y; // the player steps into the ring
        while (Teach.OnHer(s) != null) s.Step(default);
        Assert.AreEqual(new Cell(7, 7), s.Sleeper.At, "the dive hit Theo instead");
        Assert.Less(s.Dreamer.Nerve, DreamerSim.NerveMax);
    }
}
