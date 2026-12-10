// N10/N11: the Unsent under the bodyguard rule. They go for Wren, a capped few at a time; Theo's body blocks.
using System.Collections.Generic;
using NUnit.Framework;
using Sleepwalker.Rules;
using InputFrame = Sleepwalker.Rules.InputFrame;

public class EnemyBrainsTests
{
    // A wide open room; Wren's bed in the middle, far from the one hazard (stairs, bottom right).
    static readonly HouseMap Room = new HouseMap(new[] {
        "###############", "#.............#", "#.............#", "#.............#", "#.............#", "#.............#",
        "#.............#", "#......b......#", "#.............#", "#.............#", "#.............#", "#.............#",
        "#.............#", "#............s#", "###############" },
        new Cell[0], new Dictionary<string, Cell> { ["wren"] = new Cell(7, 7) });

    static NightSim Sim(Cell theo, int cap = 1)
    {
        var s = new NightSim(Room, new DreamZone[0], new NightScript { Drift = false, Hours = 99, HourTicks = 100000 }, new Prep(), "wren", 1, 2);
        s.Dreamer = new DreamerSim(theo); s.Enemies = new EnemyBrains { PursuerCap = cap };
        return s;
    }

    /// <summary>Theo 0.7 m below her bed: right in the line of anything coming from below.</summary>
    static NightSim Guarded() { var s = Sim(new Cell(7, 7)); s.Dreamer.Y += 700_000; return s; }

    static void Run(NightSim s, int ticks, System.Action<SimEvent> onEvent = null)
    {
        for (int i = 0; i < ticks && s.Outcome == Outcome.None; i++) { s.Step(default); if (onEvent != null) foreach (var e in s.Events) onEvent(e); }
    }

    [Test] public void EveryWindupAtLeast21Ticks()
    {
        var s = Sim(new Cell(1, 1));
        for (int i = 0; i < 4; i++) s.Enemies.Spawn(new Cell(1 + i * 3, 12));
        int checkedOnes = 0;
        for (int t = 0; t < 3000 && s.Outcome == Outcome.None; t++)
        {
            s.Step(default);
            foreach (var u in s.Enemies.Unsent) if (u.Busy) { Assert.GreaterOrEqual(u.Windup, Attacks.TelegraphFloor); checkedOnes++; }
        }
        Assert.Greater(checkedOnes, 0, "some wind-ups happened");
    }

    [Test] public void PursuerCapHolds([Values(1, 2)] int cap)
    {
        var s = Sim(new Cell(1, 1), cap);
        for (int i = 0; i < 5; i++) s.Enemies.Spawn(new Cell(1 + i * 3, 12));
        for (int t = 0; t < 2000 && s.Outcome == Outcome.None; t++)
        {
            s.Step(default);
            int n = 0; foreach (var u in s.Enemies.Unsent) if (u.State == UnsentState.Pursue || (u.Busy && !u.OnTheo)) n++;
            Assert.LessOrEqual(n, cap);
        }
    }

    [Test] public void NoMoreTelegraphsThanTokens()
    {
        var s = Sim(new Cell(7, 6), 2);
        for (int i = 0; i < 5; i++) s.Enemies.Spawn(new Cell(2 + i * 2, 4));
        for (int t = 0; t < 2000 && s.Outcome == Outcome.None; t++)
        {
            s.Step(default);
            int n = 0; foreach (var u in s.Enemies.Unsent) if (u.Busy) n++;
            Assert.LessOrEqual(n, EnemyBrains.Tokens);
        }
    }

    [Test] public void TokenGoesToNearestLoiterer()
    {
        var s = Sim(new Cell(1, 1));
        var far = s.Enemies.Spawn(new Cell(13, 1)); var near = s.Enemies.Spawn(new Cell(7, 11));
        s.Step(default);
        Assert.AreEqual(UnsentState.Pursue, near.State); Assert.AreEqual(UnsentState.Loiter, far.State);
    }

    [Test] public void TiesGoToTheLowerId()
    {
        var s = Sim(new Cell(1, 1));
        var a = s.Enemies.Spawn(new Cell(7, 11)); var b = s.Enemies.Spawn(new Cell(7, 3)); // both 4 cells from her
        s.Step(default);
        Assert.AreEqual(UnsentState.Pursue, a.State); Assert.AreEqual(UnsentState.Loiter, b.State);
    }

    [Test] public void AShoveMovesHerOneStepAway()
    {
        var s = Sim(new Cell(1, 1));
        s.Enemies.Spawn(new Cell(7, 11)); // comes from below, so shoves her up
        Run(s, 200); // one dive: about 90 ticks to arrive and a 36-tick first-seen wind-up
        Assert.AreEqual(new Cell(7, 6), s.Sleeper.At);
    }

    [Test] public void BodyBlockSavesHerAndTurnsItOnTheo()
    {
        var s = Guarded();
        s.Enemies.Spawn(new Cell(7, 12));
        int nerve = s.Dreamer.Nerve;
        Run(s, 250);
        Assert.AreEqual(new Cell(7, 7), s.Sleeper.At, "she never moved");
        Assert.Less(s.Dreamer.Nerve, nerve, "he took it");
    }

    [Test] public void AggroReturnsAfter3s()
    {
        var s = Guarded();
        var u = s.Enemies.Spawn(new Cell(7, 12));
        int interceptAt = -1;
        for (int t = 0; t < 600 && interceptAt < 0; t++) { s.Step(default); if (u.AggroUntil > 0) interceptAt = s.Tick; }
        Assert.Greater(interceptAt, 0);
        Assert.AreEqual(interceptAt + EnemyBrains.AggroTicks, u.AggroUntil);
    }

    [Test] public void OneSwingKills()
    {
        var s = Sim(new Cell(7, 4));
        var u = s.Enemies.Spawn(new Cell(7, 5)); // 1.6 m in front (yaw 0 faces +y)
        s.Step(new InputFrame { Buttons = InputFrame.Swing });
        Assert.AreEqual(UnsentState.Dead, u.State);
        Assert.AreEqual(DreamerSim.LucSwarmKill, s.Dreamer.Lucidity.Points);
    }

    [Test] public void SwingMissesBehindHim()
    {
        var s = Sim(new Cell(7, 4));
        var u = s.Enemies.Spawn(new Cell(7, 3));
        s.Step(new InputFrame { Buttons = InputFrame.Swing });
        Assert.AreNotEqual(UnsentState.Dead, u.State);
    }

    [Test] public void LockedForecastEqualsRealisedPath()
    {
        for (int seed = 0; seed < 200; seed++)
        {
            var s = Sim(new Cell(1, 1));
            var rng = new SwRng((uint)seed + 1);
            var u = s.Enemies.Spawn(new Cell(1 + rng.Range(13), 9 + rng.Range(4)));
            PushResult? forecast = null; var before = s.Sleeper.At;
            for (int t = 0; t < 1500 && s.Sleeper.At == before && s.Outcome == Outcome.None; t++)
            {
                s.Step(default);
                if (forecast == null && u.Locked && u.Busy)
                    forecast = s.Forecast(Fix.Snap8(u.LockDx, u.LockDy), 1, System.Math.Abs(u.LockDx) >= System.Math.Abs(u.LockDy));
            }
            Assert.IsNotNull(forecast, $"seed {seed}: a shove locked");
            Assert.AreEqual(forecast.Value.Path[forecast.Value.Path.Count - 1], s.Sleeper.At, $"seed {seed}");
        }
    }

    [Test] public void HitsOnTheoNeverMoveHer()
    {
        for (int seed = 0; seed < 50; seed++)
        {
            var s = Sim(new Cell(3, 3));
            s.Enemies.PursuerCap = 0; // nobody goes for her: only loiterers that fight Theo
            var rng = new SwRng((uint)seed + 7);
            for (int i = 0; i < 3; i++) s.Enemies.Spawn(new Cell(1 + rng.Range(5), 1 + rng.Range(5)));
            Run(s, 1200);
            Assert.AreEqual(new Cell(7, 7), s.Sleeper.At, $"seed {seed}");
        }
    }

    [Test] public void DriftWaitsForTheLock()
    {
        var s = new NightSim(Room, new DreamZone[0], new NightScript { Drift = true, DriftPeriodTicks = 1, Hours = 99, HourTicks = 100000 }, new Prep(), "wren", 1, 3);
        s.Dreamer = new DreamerSim(new Cell(1, 1)); s.Enemies = new EnemyBrains();
        var u = s.Enemies.Spawn(new Cell(7, 9));
        u.State = UnsentState.WindUp; u.Locked = true; u.Windup = 1000; u.WindupStart = 0; // a long locked wind-up
        var at = s.Sleeper.At;
        for (int t = 0; t < 120; t++) s.Step(default);
        Assert.AreEqual(at, s.Sleeper.At, "no drift step while a line is locked");
    }
}
