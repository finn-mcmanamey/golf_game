// Pack N03: chapter 02's three-pip Stir. Clusters set pips; spaced hits never build.
using NUnit.Framework;
using Sleepwalker;

public class StirTests
{
    static void Wait(Stir s, float seconds) { for (int i = 0; i < (int)(seconds * Clock.TicksPerSecond); i++) s.Tick(); }

    [Test] public void ThreeSlamsFourSecondsApartSetExactlyOnePip()
    {
        var s = new Stir();
        s.Pushed(3); Wait(s, 4); s.Pushed(3); Wait(s, 4); s.Pushed(3);
        Assert.AreEqual(1, s.Set);
        Assert.AreEqual(45, Stir.StepPoints * 3 + Stir.HeavyPoints, "a slam is 45");
    }

    [Test] public void EightLungesNineSecondsApartSetNone()
    {
        var s = new Stir();
        for (int i = 0; i < 8; i++) { s.Pushed(1); Wait(s, 9); }
        Assert.AreEqual(0, s.Set);
        Assert.AreEqual(0, s.Current, "each lunge drained away before the next");
    }

    [Test] public void ChimeEmptiesCurrentKeepsPips()
    {
        var s = new Stir();
        for (int i = 0; i < 3; i++) s.Pushed(3); // 135: one pip, 0 left over
        s.Pushed(3);                               // 45 in the current pip
        Assert.AreEqual(1, s.Set); Assert.AreEqual(45, s.Current);
        s.Chime();
        Assert.AreEqual(1, s.Set); Assert.AreEqual(0, s.Current);
    }

    [Test] public void ThirdPipWakes()
    {
        var s = new Stir(); int pips = 0; s.PipSet += () => pips++;
        s.Add(StirCause.Noise); s.Add(StirCause.Noise);
        Assert.IsFalse(s.Woke); Assert.IsTrue(s.Surfacing, "two pips set: surfacing");
        s.Add(StirCause.Knock); s.Add(StirCause.Knock); s.Add(StirCause.Knock); s.Add(StirCause.Knock);
        Assert.IsTrue(s.Woke); Assert.AreEqual(3, pips);
    }

    [Test] public void CalmFirstThenDecay()
    {
        var s = new Stir(); s.Pushed(1);
        Wait(s, 3); Assert.AreEqual(10, s.Current, "no drain in the first 3 s");
        Wait(s, 1); Assert.AreEqual(6, s.Current, "then 4 a second");
    }

    [Test] public void GuardStopsTheThirdPip()
    {
        var s = new Stir { Limit = 2 }; // Night 1 (teach-night guard b)
        for (int i = 0; i < 20; i++) s.Pushed(3);
        Assert.AreEqual(2, s.Set); Assert.IsFalse(s.Woke);
        Assert.IsTrue(s.Surfacing, "at 2 pips she turns over and the Surfacing dim shows");
        s.Add(StirCause.Noise); Assert.IsFalse(s.Woke, "not even a whole pip from the house");
    }
}
