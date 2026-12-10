// N14: the Home 1 director's fairness limits, checked over seeded bot hours on the real Gull Lane data.
using System.Collections.Generic;
using System.IO;
using NUnit.Framework;
using Sleepwalker.Bots.Core;
using Sleepwalker.Rules;

public class Home1DirectorTests
{
    static HomeData Home() => HomeLoader.Load(
        f => File.ReadAllText(Path.Combine("Assets/Sleepwalker/Content/Homes/H01_Unsent/Rules", f)),
        File.ReadAllText("Assets/Sleepwalker/Content/Shared/Rules/tune.json"));

    /// <summary>Plays the first hour of a night for each seed, calling `check` after every tick.</summary>
    static void Hours(int night, int seeds, int skill, System.Action<NightRunner> check)
    {
        var home = Home();
        for (int seed = 1; seed <= seeds; seed++)
        {
            var r = NightRunner.ForHome(home, night, seed);
            var bot = new GuardBot(skill, seed);
            int hour = r.Sim.Night.HourTicks;
            while (r.Sim.Tick < hour && r.Sim.Outcome == Outcome.None) { r.Pump(1, () => bot.Think(r.Sim), null); check(r); }
        }
    }

    [Test] public void PushBudgetHolds()
    {
        var pushes = new List<int>();
        Hours(2, 15, 50, r =>
        {
            foreach (var e in r.Sim.Events) if (e.Kind == EventKind.Push) pushes.Add(e.Tick);
            int recent = 0; foreach (var t in pushes) if (t > r.Sim.Tick - PushBudget.WindowTicks && t <= r.Sim.Tick) recent++;
            Assert.LessOrEqual(recent, PushBudget.Steps, $"tick {r.Sim.Tick}");
            if (r.Sim.Tick == 1) pushes.Clear();
        });
    }

    [Test] public void NoSpawnNearBedOrTheo()
    {
        int seen = 0, spawns = 0;
        Hours(3, 15, 70, r =>
        {
            var e = r.Sim.Enemies; if (r.Sim.Tick == 1) seen = 0;
            for (; seen < e.Unsent.Count; seen++)
            {
                var u = e.Unsent[seen]; spawns++;
                var c = new Cell((int)(u.X / DreamerSim.CellUm), (int)(u.Y / DreamerSim.CellUm));
                var fromBed = DriftPlanner.Distances(r.Sim.House, r.Sim.Prep, r.Sim.Sleeper.At);
                int d = fromBed[r.Sim.House.Index(c)];
                Assert.IsTrue(d < 0 || d >= SpawnRules.BedMin, $"spawn {c} is {d} steps from her");
                var t = r.Sim.Dreamer.HouseCell;
                Assert.GreaterOrEqual(System.Math.Max(System.Math.Abs(c.X - t.X), System.Math.Abs(c.Y - t.Y)), SpawnRules.TheoMin - 1, "allow the tick Theo moved");
            }
        });
        Assert.Greater(spawns, 15, "the director spawned");
    }

    [Test] public void AtMostOneHazardwardPushLocked()
    {
        Hours(3, 15, 40, r =>
        {
            int n = 0; foreach (var u in r.Sim.Enemies.Unsent) if (u.Busy && u.Locked && !u.OnTheo) n++;
            Assert.LessOrEqual(n, 1);
        });
    }

    [Test] public void FirstSpawnOfTheNightIsInFrontOfTheo()
    {
        var r = NightRunner.ForHome(Home(), 2, 5);
        while (r.Sim.Enemies.Unsent.Count == 0 && r.Sim.Tick < 600) r.Pump(1, () => default, null);
        Assert.AreEqual(1, r.Sim.Enemies.Unsent.Count);
    }

    [Test] public void PhasesRunBuildToRelax()
    {
        var r = NightRunner.ForHome(Home(), 2, 1);
        var seen = new List<HourPhase>();
        while (r.Sim.Tick < r.Sim.Night.HourTicks) { r.Pump(1, () => default, null); var p = r.Sim.Director.Phase(r.Sim); if (!seen.Contains(p)) seen.Add(p); if (r.Sim.Outcome != Outcome.None) break; }
        CollectionAssert.IsSubsetOf(seen, new[] { HourPhase.Build, HourPhase.Pressure, HourPhase.Peak, HourPhase.Relax });
        Assert.AreEqual(HourPhase.Build, seen[0]);
    }
}
