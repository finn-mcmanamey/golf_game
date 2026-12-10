// B1, the Bottomless Wardrobe: a radial slam from the wall, two hits stop it, phases change after a breath that
// refills Nerve, the glowing panel ends the night at dawn, and the clock waits for it. Home 1's night 3 brings it.
using System.Collections.Generic;
using System.IO;
using NUnit.Framework;
using Sleepwalker.Rules;
using InputFrame = Sleepwalker.Rules.InputFrame;

public class BottomlessWardrobeTests
{
    static readonly HouseMap Room = new HouseMap(new[] {
        "###############", "#.............#", "#.............#", "#.............#", "#.............#", "#.............#",
        "#.............#", "#......b......#", "#.............#", "#.............#", "#.............#", "#.............#",
        "#.............#", "#............s#", "###############" },
        new Cell[0], new Dictionary<string, Cell> { ["wren"] = new Cell(7, 7) });

    static (NightSim sim, BottomlessWardrobe b) Setup(Cell theo, int hours = 99)
    {
        var s = new NightSim(Room, new DreamZone[0], new NightScript { Drift = false, Hours = hours, HourTicks = 600 }, new Prep(), "wren", 1, 3);
        s.Dreamer = new DreamerSim(theo); s.Enemies = new EnemyBrains { Night = 3, PursuerCap = 0 };
        var b = new BottomlessWardrobe(new Cell(6, 7), new Cell(0, 1), 0); s.Enemies.Boss = b; // west of her, 1.6 m
        return (s, b);
    }

    static void Swing(NightSim s) { s.Step(new InputFrame { Buttons = InputFrame.Swing }); for (int i = 0; i < 23; i++) s.Step(default); }

    [Test] public void SlamThrowsHerThreeStepsFromItsCentre()
    {
        var (s, b) = Setup(new Cell(1, 1));
        while (s.Sleeper.At == new Cell(7, 7) && s.Tick < 600) s.Step(default);
        Assert.AreEqual(BottomlessWardrobe.Slam.Id, b.Current.Id);
        Assert.AreEqual(new Cell(10, 7), s.Sleeper.At);
    }

    [Test] public void TwoHitsInTheSlamStopIt()
    {
        var (s, b) = Setup(new Cell(6, 6)); // north of it, facing south
        while (!b.Busy) s.Step(default);
        Swing(s); s.Step(new InputFrame { Buttons = InputFrame.Swing });
        Assert.IsFalse(b.Busy);
        for (int t = 0; t < 60; t++) s.Step(default);
        Assert.AreEqual(new Cell(7, 7), s.Sleeper.At);
    }

    [Test] public void ThePhaseTurnsAfterABreathThatRefillsNerve()
    {
        var (s, b) = Setup(new Cell(6, 6));
        b.Hp = BottomlessWardrobe.InsideAt + 1; s.Dreamer.Nerve = 30;
        s.Step(new InputFrame { Buttons = InputFrame.Swing });
        Assert.AreEqual(BossPhase.Breath, b.Phase);
        Assert.AreEqual(DreamerSim.NerveMax, s.Dreamer.Nerve);
        for (int t = 0; t < BottomlessWardrobe.BreathTicks; t++) { s.Step(default); Assert.IsFalse(b.Busy, "no attacks in the breath"); }
        Assert.AreEqual(BossPhase.Inside, b.Phase);
    }

    [Test] public void ThreeHitsOnThePanelEndTheNightAtDawn()
    {
        var (s, b) = Setup(new Cell(6, 6));
        b.Phase = BossPhase.Tips; b.NextAttack = int.MaxValue;
        for (int i = 0; i < BottomlessWardrobe.PanelHits; i++) Swing(s);
        Assert.IsTrue(b.Done);
        Assert.AreEqual(Outcome.Dawn, s.Outcome);
    }

    [Test] public void TheClockWaitsForTheBoss()
    {
        var (s, b) = Setup(new Cell(1, 1), hours: 1);
        b.NextAttack = int.MaxValue;
        for (int t = 0; t < 900; t++) s.Step(default);
        Assert.AreEqual(Outcome.None, s.Outcome, "no dawn while it stands");
    }

    [Test] public void GullLaneNightThreeBringsItInTheLastHour()
    {
        var home = HomeLoader.Load(
            f => File.ReadAllText(Path.Combine("Assets/Sleepwalker/Content/Homes/H01_Unsent/Rules", f)),
            File.ReadAllText("Assets/Sleepwalker/Content/Shared/Rules/tune.json"));
        Assert.IsTrue(home.Nights[2].Boss); Assert.IsFalse(home.Nights[1].Boss);
        var r = NightRunner.ForHome(home, 3, 1);
        var n = r.Sim.Night; int last = (n.Hours - 1) * n.HourTicks;
        var bot = new Sleepwalker.Bots.Core.GuardBot(70, 1); // a good guard reaches the last hour on seed 1
        while (r.Sim.Tick < last && r.Sim.Outcome == Outcome.None) { Assert.IsNull(r.Sim.Enemies.Boss); r.Sim.Step(bot.Think(r.Sim)); }
        Assert.AreEqual(Outcome.None, r.Sim.Outcome);
        r.Sim.Step(bot.Think(r.Sim));
        Assert.IsNotNull(r.Sim.Enemies.Boss);
        foreach (var w in r.Sim.Enemies.Wardrobes) Assert.IsTrue(w.Dead, "the small Wardrobe makes way for it");
    }
}
