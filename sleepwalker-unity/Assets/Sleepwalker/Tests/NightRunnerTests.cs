// N08: the runner gives the same night at any frame rate, hitstop never slows the clock, and a replay re-runs exactly.
using System.IO;
using NUnit.Framework;
using TickPump = Sleepwalker.TickPump;
using Sleepwalker.Rules;
using InputFrame = Sleepwalker.Rules.InputFrame;

public class NightRunnerTests
{
    static HomeData Home() => HomeLoader.Load(
        f => File.ReadAllText(Path.Combine("Assets/Sleepwalker/Content/Homes/H01_Unsent/Rules", f)),
        File.ReadAllText("Assets/Sleepwalker/Content/Shared/Rules/tune.json"));

    // A scripted player: walks in a slow circle and swings every 40 ticks, keyed by tick so frame rate can't change it.
    static InputFrame Scripted(int tick) => new InputFrame
    {
        MoveX = (sbyte)(tick % 120 < 60 ? 90 : -90), MoveY = 40, Yaw = (ushort)(tick * 311),
        Buttons = tick % 40 == 0 ? InputFrame.Swing : (byte)0,
    };

    static uint RunAt(int fps, int ticks)
    {
        var r = NightRunner.ForHome(Home(), 3, runSeed: 7);
        var pump = new TickPump();
        while (r.Sim.Tick < ticks)
        {
            int n = System.Math.Min(pump.Advance(1.0 / fps), ticks - r.Sim.Tick);
            r.Pump(n, () => Scripted(r.Sim.Tick + 1), null);
        }
        return r.Sim.StateHash();
    }

    [Test] public void SameHashAt30And144Fps() => Assert.AreEqual(RunAt(30, 600), RunAt(144, 600));

    [Test] public void HitstopDoesNotSlowTheClock()
    {
        var r = NightRunner.ForHome(Home(), 2, runSeed: 1);
        r.Hitstop(30);
        r.Pump(60, () => default, null);
        Assert.AreEqual(60, r.Sim.Tick, "every tick ran");
        Assert.AreEqual(0, r.HitstopLeft, "hitstop spent in rules ticks");
    }

    [Test] public void ARecordedNightRerunsToTheSameHash()
    {
        var r = NightRunner.ForHome(Home(), 3, runSeed: 42);
        r.Pump(3000, () => Scripted(r.Sim.Tick + 1), null);
        var fresh = NightRunner.ForHome(Home(), 3, runSeed: 42).Sim;
        Assert.AreEqual(r.Sim.StateHash(), NightRunner.Rerun(fresh, r.Replay));
    }

    [Test] public void NightOneIsShortAndGuarded()
    {
        var r = NightRunner.ForHome(Home(), 1, runSeed: 3);
        Assert.IsTrue(r.Sim.Night.Guard); Assert.IsFalse(r.Sim.Night.Drift);
        r.Sim.Director = null; // the clock alone: with nightmares, an idle Theo now loses his Nerve
        r.Pump(3 * 5400, () => default, null);
        Assert.AreEqual(Outcome.Dawn, r.Sim.Outcome, "three 90 s hours reach dawn");
    }
}
