// Pack T04: night 1 is a gentle teaching script.
using NUnit.Framework;
using Sleepwalker;

public class Night1ScriptTests
{
    static readonly NightScript S = NightScript.For(1);

    [Test] public void ThreeHoursOfNinetySeconds()
    {
        Assert.AreEqual(3, S.Hours);
        Assert.AreEqual(Clock.Ticks(90), S.HourTicks);
        Assert.AreEqual(Clock.Ticks(270), S.TotalTicks);
        Assert.IsNull(NightScript.For(2), "later nights keep the wave plan until N14");
    }

    [Test] public void NoDriftNoWardrobeOneAttackerAtATime()
    {
        Assert.IsFalse(S.Drift);
        Assert.IsFalse(S.WardrobeAttacks);
        Assert.AreEqual(1, S.MaxAttacking);
    }

    [Test] public void FirstWindupsAreSlower()
    {
        var tune = new Tune();
        Assert.AreEqual(0.45f * 1.3f, tune.billWindup * S.WindupPercent(0) / 100f, 1e-4f);
        Assert.AreEqual(130, S.WindupPercent(2));
        Assert.AreEqual(100, S.WindupPercent(3));
    }

    [Test] public void EachHourOpensQuietThenGrows()
    {
        for (int h = 0; h < 3; h++)
        {
            int start = h * S.HourTicks;
            Assert.AreEqual(0, S.WantedAlive(start + Clock.Ticks(19)), $"hour {h + 1} quiet");
            Assert.AreEqual(h + 1, S.WantedAlive(start + Clock.Ticks(21)), $"hour {h + 1} Unsent");
            Assert.AreEqual(h, S.Hour(start + 1));
        }
        Assert.IsTrue(S.IsChime(S.HourTicks)); Assert.IsTrue(S.IsChime(2 * S.HourTicks));
        Assert.IsFalse(S.IsChime(S.TotalTicks), "the last strike is dawn, not a chime");
    }

    [Test] public void TheRugCatchesTheShortestFallFromTheBed()
    {
        var prep = new Prep(); prep.Rugs.Add(NightDirector.TeachingRug);
        var house = new House(prep, House.LoftBed);
        house.Push(new Tile(1, 1), 3); // south-east, straight at the stairs
        Assert.AreEqual(Outcome.None, house.Outcome);
        Assert.AreEqual(NightDirector.TeachingRug, house.Body);
    }
}
