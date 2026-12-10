// Pack T08 NotchTests on the greybox map: the ring's notches and words come from dry runs that never move her.
using NUnit.Framework;
using Sleepwalker;

public class NotchTests
{
    static readonly Tile E = new(1, 0), W = new(-1, 0), S = new(0, 1);

    [Test] public void EastIsRedWestIsGrey()
    {
        var house = new House(new Prep(), new Tile(1, 2));
        Assert.AreEqual(Notch.Hazard, Forecast.NotchFor(house, E), "stairs at 2");
        Assert.AreEqual(Notch.Wall, Forecast.NotchFor(house, W), "wall at step 1");
        Assert.AreEqual("2 STEPS · INTO THE STAIRS", Forecast.Describe(house, E, 3).text);
    }

    [Test] public void ARugTurnsSouthGold()
    {
        var prep = new Prep(); prep.Rugs.Add(new Tile(1, 3));
        var house = new House(prep, new Tile(1, 2));
        Assert.AreEqual(Notch.Catch, Forecast.NotchFor(house, S));
        Assert.AreEqual(("1 STEP · ONTO THE RUG (IT CATCHES HER)", Notch.Catch), Forecast.Describe(house, S, 1));
    }

    [Test] public void DryRunsNeverMoveHer()
    {
        var house = new House(new Prep(), new Tile(1, 2));
        var notches = Forecast.Notches(house);
        Assert.AreEqual(8, notches.Length);
        Assert.AreEqual(new Tile(1, 2), house.Body);
        Assert.AreEqual(Outcome.None, house.Outcome);
        Assert.AreEqual(0, house.Pushes);
    }

    [Test] public void NearestHazardIsTheStairs()
    {
        var house = new House(new Prep(), House.LoftBed);
        Assert.AreEqual(Hazard.Stairs, Forecast.NearestHazardCell(house).Value.hazard);
    }
}
