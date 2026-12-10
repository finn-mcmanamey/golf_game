// Pack N25: every drift step is warned exactly 180 ticks (3 s) ahead; nights 1 and 2 never drift, so never warn.
using NUnit.Framework;
using Sleepwalker;

public class DriftWarnTests
{
    [Test] public void EveryDriftStepWarned180TicksAhead()
    {
        int period = 20 * 60, counter = 0, warnedAt = -1, steps = 0;
        for (int tick = 1; tick <= period * 3; tick++)
        {
            counter++;
            if (DriftWarn.Due(counter, period)) warnedAt = tick;
            if (counter >= period)
            {
                counter = 0; steps++;
                Assert.AreEqual(tick - 180, warnedAt, $"drift step {steps} was warned 3 s ahead");
                warnedAt = -1;
            }
        }
        Assert.AreEqual(3, steps);
    }

    [Test] public void NoWarningOnNights1And2()
    {
        Assert.IsFalse(DriftWarn.DriftOn(1)); Assert.IsFalse(DriftWarn.DriftOn(2));
        Assert.IsTrue(DriftWarn.DriftOn(3));
        Assert.IsFalse(NightScript.For(1).Drift);
    }
}
