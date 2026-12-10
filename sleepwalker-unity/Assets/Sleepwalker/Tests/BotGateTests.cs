// Pack N19 (first gate): 20 seeds x 3 nights on Gull Lane in the core, with the director's push budget.
// A careful bot (dashes a blow whose forecast ends on the red, Steers home with full diamonds) must almost always
// reach dawn; a bot that does nothing must lose some nights 2-3, so the nights have teeth. The real bots and the
// full gates (N19) wait for the enemy runner; this keeps the numbers honest meanwhile.
using System.Collections.Generic;
using System.IO;
using NUnit.Framework;
using Sleepwalker.Rules;

public class BotGateTests
{
    static HouseMap GullLane() => new HouseMap(HouseMap.RowsFromText(File.ReadAllText("Assets/Sleepwalker/Content/Homes/H01_Unsent/Rules/house.txt")),
        new[] { new Cell(3, 7), new Cell(8, 7), new Cell(3, 9), new Cell(9, 10) }, new Dictionary<string, Cell> { ["wren"] = new Cell(11, 3) });

    static NightScript Script(int night) => new NightScript { Hours = 3, HourTicks = 10800, Drift = night >= 3, Guard = night == 1 };

    /// <summary>Plays one night; returns the outcome.</summary>
    static int stirLosses, losses;

    /// <summary>`skill` is the share of blows parried (60 a fighter, 30 sloppy); sloppy bots also see the red only half the time.</summary>
    static Outcome Play(HouseMap house, int seed, int night, bool careful, bool prepped, int skill = 60)
    {
        var prep = new Prep();
        if (prepped) prep.Rugs.Add(new Cell(9, 1)); // the careful player's Waking Hour: one rug in front of the ladder gap
        var sim = new NightSim(house, new DreamZone[0], Script(night), prep, "wren", seed, night);
        var rng = new SwRng((uint)(seed * 7919 + night));
        var budget = new PushBudget(); var guard = new Defence(); var luc = new Lucidity();
        var bed = new Cell(11, 3);
        int nextBlow = 300;
        for (int t = 0; t < 3 * 10800 && sim.Outcome == Outcome.None; t++)
        {
            sim.Step(default);
            if (careful && sim.Sleeper.At != bed && luc.CanSteer(t))
            {
                var to = luc.TrySteer(house, prep, sim.Sleeper.At, bed, t);
                if (to is { } d) sim.Sleeper.At = sim.Sleeper.At + d; // Steer gives a direction
            }
            if (t < nextBlow) continue;
            nextBlow = t + 90 + rng.Range(90); // an attack wants to land every 1.5-3 s
            int steps = night >= 3 && rng.Range(5) == 0 ? 3 : 1;
            if (!budget.Allows(t, steps)) continue;
            budget.Spend(t, steps);
            long dx = rng.Range(2001) - 1000, dy = rng.Range(2001) - 1000;
            if (careful)
            {
                var f = sim.Forecast(Fix.Snap8(dx, dy), steps, System.Math.Abs(dx) >= System.Math.Abs(dy));
                bool sees = skill >= 60 || rng.Range(2) == 0;
                if (sees && f.End == PushEnd.Hazard && guard.Dash(t)) { budget.Refund(t, steps); continue; } // dodged: nobody moves
                if (rng.Range(100) < skill) { budget.Refund(t, steps); luc.Gain(50); continue; }        // parried (ch02: +50 lucidity)
            }
            sim.PushFromDream(dx, dy, steps, steps >= 2);
        }
        if (sim.Outcome != Outcome.Dawn) TestContext.Out.WriteLine($"n{night} s{seed} {(careful ? (prepped ? "fighter+prep" : "fighter") : "idle")}: {sim.Outcome} {sim.EndHazard} at {sim.Tick} stir {sim.Sleeper.Meter.Set}");
        if (sim.Outcome != Outcome.Dawn) { losses++; if (sim.Outcome == Outcome.Woke) stirLosses++; }
        return sim.Outcome;
    }

    static (int won, int total) Run(bool careful, bool prepped, int fromNight, int toNight, int skill = 60)
    {
        var house = GullLane(); int won = 0, total = 0;
        for (int seed = 1; seed <= 20; seed++)
            for (int n = fromNight; n <= toNight; n++) { total++; if (Play(house, seed, n, careful, prepped, skill) == Outcome.Dawn) won++; }
        return (won, total);
    }

    // Pack N19 gates that make sense before the real director exists. The others (fighter 10-50%, prep lift >= 25
    // points, sloppy+prep 40-75%) depend on the real waves, so they are printed here, not asserted yet.
    [Test] public void NightOneGuardLosesNoSeed() => Assert.AreEqual(20, Run(false, false, 1, 1).won, "even doing nothing reaches dawn on night 1");

    [Test] public void IdleIsAtMostTenPercentClean()
    {
        var (won, total) = Run(false, false, 2, 3);
        TestContext.Out.WriteLine($"idle: {won}/{total} on nights 2-3");
        Assert.LessOrEqual(won * 100, total * 10);
    }

    [Test] public void FighterWithPrepAtLeastEightyPercent()
    {
        var (won, total) = Run(true, true, 2, 3);
        var (bare, _) = Run(true, false, 2, 3);
        stirLosses = losses = 0;
        var (sloppy, _) = Run(true, true, 2, 3, 30);
        TestContext.Out.WriteLine($"fighter+prep: {won}/{total}; fighter alone: {bare}/{total}; prep lift {(won - bare) * 100 / total} points; sloppy+prep: {sloppy}/{total}, Stir woke her in {stirLosses} of its {losses} losses");
        Assert.GreaterOrEqual(won * 100, total * 80);
    }
}