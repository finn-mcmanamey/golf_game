// N19 gate: Home 1's nights 2 and 3 on the rules core, 30 seeded nights each. A sloppy guard reaches dawn 40-75% of
// the time (pack ch12's band). A good one wins 90%+ of night 2 and 70%+ of the climax, night 3 (ch05: about 1.5
// attempts on a home's last night). Deterministic, so a change that moves these is a real change.
using System.IO;
using NUnit.Framework;
using Sleepwalker.Bots.Core;
using Sleepwalker.Rules;

public class Home1BalanceGateTests
{
    const int Seeds = 30;

    static HomeData Home() => HomeLoader.Load(
        f => File.ReadAllText(Path.Combine("Assets/Sleepwalker/Content/Homes/H01_Unsent/Rules", f)),
        File.ReadAllText("Assets/Sleepwalker/Content/Shared/Rules/tune.json"));

    static int Dawns(int night, int skill)
    {
        var home = Home(); int n = 0;
        for (int s = 1; s <= Seeds; s++) if (CoreRunner.Night(home, night, s, skill) == Sleepwalker.Rules.Outcome.Dawn) n++;
        return n;
    }

    [Test] public void SloppyGuardWinsSomeNights([Values(2, 3)] int night)
    {
        int d = Dawns(night, 40);
        Assert.That(d * 100 / Seeds, Is.InRange(40, 75), $"night {night}: {d}/{Seeds}");
    }

    [TestCase(2, 90)] [TestCase(3, 70)]
    public void GoodGuardWinsMost(int night, int percent)
    {
        int d = Dawns(night, 70);
        Assert.GreaterOrEqual(d * 100 / Seeds, percent, $"night {night}: {d}/{Seeds}");
    }

    [Test] public void IdleLosesEveryNight([Values(1, 2, 3)] int night) => Assert.AreEqual(0, Dawns(night, 0));
}
