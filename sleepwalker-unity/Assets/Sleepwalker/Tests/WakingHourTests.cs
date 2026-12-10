// The Waking Hour rug: three real choices round her bed on Gull Lane, and a chosen rug really goes into the night.
using System.IO;
using NUnit.Framework;
using Sleepwalker.Rules;

public class WakingHourTests
{
    static HomeData Home() => HomeLoader.Load(
        f => File.ReadAllText(Path.Combine("Assets/Sleepwalker/Content/Homes/H01_Unsent/Rules", f)),
        File.ReadAllText("Assets/Sleepwalker/Content/Shared/Rules/tune.json"));

    [Test] public void GullLaneOffersThreeOpenCells()
    {
        var h = Home(); var opts = WakingHour.RugOptions(h.Map, h.FixedPrep, h.Map.Beds["wren"]);
        Assert.AreEqual(3, opts.Count);
        foreach (var c in opts) { Assert.AreEqual('.', h.Map.At(c)); Assert.IsFalse(h.FixedPrep.Rugs.Contains(c)); }
    }

    [Test] public void TheChosenRugIsInTheNight()
    {
        var h = Home(); var c = WakingHour.RugOptions(h.Map, h.FixedPrep, h.Map.Beds["wren"])[0];
        var r = NightRunner.ForHome(h, 2, 1, WakingHour.With(h.FixedPrep, c));
        Assert.IsTrue(r.Sim.Prep.Rugs.Contains(c));
        Assert.IsFalse(h.FixedPrep.Rugs.Contains(c), "the home's own prep is never changed");
    }
}
