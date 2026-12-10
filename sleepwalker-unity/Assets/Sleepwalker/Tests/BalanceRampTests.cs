// Balance pass (10 Dec, decisions A-F): nights 2-4 ramp in shove spacing and rug strength, the rug truly holds her,
// night 1 is short with one catch, cards read long enough, and Try again rolls a different night on the same house.
using NUnit.Framework;
using Sleepwalker;

public class BalanceRampTests
{
    [Test] public void ShovesAreSpacedLessEachNight()
    {
        Assert.AreEqual(0f, Bodyguard.ShoveRest(1));
        Assert.Greater(Bodyguard.ShoveRest(2), Bodyguard.ShoveRest(3));
        Assert.Greater(Bodyguard.ShoveRest(3), Bodyguard.ShoveRest(4));
        Assert.Greater(Bodyguard.ShoveRest(4), 0f, "night 4 still leaves time to answer");
    }

    [Test] public void RugsWearOutSoonerEachNight()
    {
        Assert.AreEqual(0, Bodyguard.RugHolds(1), "night 1 keeps its teaching rug rules");
        Assert.GreaterOrEqual(Bodyguard.RugHolds(2), Bodyguard.RugHolds(3));
        Assert.GreaterOrEqual(Bodyguard.RugHolds(3), Bodyguard.RugHolds(4));
        Assert.Greater(Bodyguard.RugHolds(4), 0);
    }

    [Test] public void ARugHoldsHerThroughShovesThenWearsFlat()
    {
        var rug = new Tile(2, 2);
        var prep = new Prep(); prep.Rugs.Add(rug);
        var h = new House(prep, rug) { RugHolds = 2 };
        string last = null; h.BodyMoved += (_, why) => last = why;
        h.Drag(2, new Tile(1, 0));
        Assert.AreEqual(rug, h.Body); Assert.AreEqual("held", last); Assert.AreEqual(1, h.RugHoldsLeft(rug));
        h.Drag(2, new Tile(1, 0));
        Assert.AreEqual(rug, h.Body); Assert.AreEqual(0, h.RugHoldsLeft(rug));
        h.Drag(1, new Tile(1, 0));
        Assert.AreNotEqual(rug, h.Body, "worn flat: the next shove moves her");
    }

    [Test] public void WithNoHoldsARugOnlyStopsALanding()
    {
        var rug = new Tile(2, 2);
        var prep = new Prep(); prep.Rugs.Add(rug);
        var h = new House(prep, rug); // RugHolds 0: the old rule
        Assert.AreEqual(0, h.RugHoldsLeft(rug));
        h.Drag(1, new Tile(1, 0));
        Assert.AreNotEqual(rug, h.Body);
    }

    [Test] public void NightOneIsShortAndCatchesOnce()
    {
        var s = NightScript.For(1);
        Assert.LessOrEqual(s.TotalTicks, Clock.Ticks(5 * 60), "night 1 is about 4-5 minutes");
        Assert.GreaterOrEqual(s.TotalTicks, Clock.Ticks(4 * 60));
        var h = new House(new Prep(), new Tile(2, 2)) { Graces = 1 }; // a step west of the stairs at (3,2)
        h.Push(new Tile(1, 0), 1);
        Assert.AreEqual(Outcome.None, h.Outcome, "the first fall is caught");
        h.Body = new Tile(2, 2);
        h.Push(new Tile(1, 0), 1);
        Assert.AreNotEqual(Outcome.None, h.Outcome, "the second is real");
    }

    [Test] public void RuleCardsStayUpLongEnoughToRead() => Assert.GreaterOrEqual(Hud.CardDeaf, 1.5f);

    [Test] public void TryAgainRollsADifferentNightOnTheSameSeed()
    {
        Assert.AreNotEqual(NightDirector.SeedFor(7, 2, 0), NightDirector.SeedFor(7, 2, 1));
        Assert.AreEqual(NightDirector.SeedFor(7, 2, 1), NightDirector.SeedFor(7, 2, 1), "the same try is the same night");
    }

    [Test] public void CardsCountTheNightsThatExist()
    {
        Assert.AreEqual(4, Bodyguard.HomeNights);
        StringAssert.Contains("rug", EndCardText.NextNight(1));
        StringAssert.Contains("last night", EndCardText.NextNight(Bodyguard.HomeNights));
    }
}
