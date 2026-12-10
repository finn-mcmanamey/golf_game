// N05: every home folder loads through the one loader and passes its validator; tune seconds become ticks rounded up.
using System.IO;
using NUnit.Framework;
using Sleepwalker.Rules;

public class HomeLoaderTests
{
    const string Homes = "Assets/Sleepwalker/Content/Homes", Tune = "Assets/Sleepwalker/Content/Shared/Rules/tune.json";

    static HomeData Load(string homeDir) =>
        HomeLoader.Load(f => File.ReadAllText(Path.Combine(homeDir, "Rules", f)), File.ReadAllText(Tune));

    [Test] public void LoadsHomeFolder()
    {
        var h = Load(Path.Combine(Homes, "H01_Unsent"));
        Assert.AreEqual("14 Gull Lane", h.Name);
        Assert.AreEqual(new Cell(11, 3), h.Map.Beds["wren"]);
        Assert.AreEqual(4, h.Map.Doors.Length);
        Assert.AreEqual(3, h.Nights.Length);
        Assert.IsTrue(h.Nights[0].TeachGuard && !h.Nights[0].PlayerPrep, "night 1 teaches, with no prep");
        Assert.IsFalse(h.Nights[1].Drifts); Assert.IsTrue(h.Nights[2].Drifts);
        Assert.AreEqual(27, h.Tune["billWindup"]);
    }

    [Test] public void TuneSecondsBecomeTicksRoundedUp()
    {
        Assert.AreEqual(27, HomeLoader.SecondsTextToTicks("0.45"), "exact stays exact");
        Assert.AreEqual(3, HomeLoader.SecondsTextToTicks("0.05"));
        Assert.AreEqual(8, HomeLoader.SecondsTextToTicks("0.13"), "7.8 ticks rounds up, never shorter than authored");
        Assert.AreEqual(165, HomeLoader.SecondsTextToTicks("2.75"));
        Assert.AreEqual(60, HomeLoader.SecondsTextToTicks("1"));
        Assert.AreEqual(1, HomeLoader.MillisecondsToTicks(1));
    }

    [Test] public void ValidatorRunsOnEveryHome()
    {
        foreach (var dir in Directory.GetDirectories(Homes))
        {
            if (!File.Exists(Path.Combine(dir, "Rules", "home.json"))) continue;
            Assert.IsEmpty(HomeLoader.Validate(Load(dir)), dir);
        }
    }

    [Test] public void ValidatorCatchesPrepOnNightOne()
    {
        var h = Load(Path.Combine(Homes, "H01_Unsent"));
        h.Nights[0].PlayerPrep = true;
        CollectionAssert.Contains(HomeLoader.Validate(h), "night 1 must have no player prep (ruling 13)");
    }
}
