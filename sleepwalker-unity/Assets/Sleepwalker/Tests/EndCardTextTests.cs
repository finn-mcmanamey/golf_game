// Pack T09 EndCardText: every ending has a headline, a cause and one thing to try.
using NUnit.Framework;
using Sleepwalker;

public class EndCardTextTests
{
    static readonly PushRecord Hit = new(118f, 1, new Tile(2, 2), new Tile(3, 2), 1, "An Unsent", "from behind", Hazard.Stairs);

    [Test] public void EveryEndingSaysWhatWhyAndNext(
        [Values(Outcome.Hazard, Outcome.Panic, Outcome.Dawn, Outcome.Stirred)] Outcome outcome,
        [Values(Hazard.Stairs, Hazard.Stove, Hazard.Hearth, Hazard.FrontDoor)] Hazard hazard,
        [Values(true, false)] bool byAHit)
    {
        var c = EndCardText.For(outcome, hazard, byAHit ? Hit : null, 2, 1, 3);
        foreach (var s in new[] { c.Kicker, c.Headline, c.What, c.Why, c.Next }) Assert.IsFalse(string.IsNullOrWhiteSpace(s));
        if (outcome == Outcome.Hazard) StringAssert.Contains(EndCardText.HazardWord(hazard), c.What);
    }

    [Test] public void TheWordsNameTheHit()
    {
        var c = EndCardText.For(Outcome.Hazard, Hazard.Stairs, Hit, 2, 1, 3);
        Assert.AreEqual("She fell on the stairs.", c.Headline);
        Assert.AreEqual("An Unsent hit you from behind. She went 1 step, into the stairs.", c.What);
        StringAssert.StartsWith("WREN WOKE · NIGHT 2 · HOUR 2 OF 3", c.Kicker);
    }

    [Test] public void ADriftLossSaysSheWalkedThere()
    {
        var c = EndCardText.For(Outcome.Hazard, Hazard.Hearth, null, 2, 0, 3);
        StringAssert.Contains("walked there in her sleep", c.Why);
        StringAssert.Contains("Steer her back", c.Next);
    }

    [Test] public void TheCauseTableOrder()
    {
        var slam = new PushRecord(5, 0, new Tile(2, 2), new Tile(3, 3), 3, "The Wardrobe", "from your left", Hazard.Stairs, heavy: true);
        StringAssert.Contains("The slam pushed her 3 steps", EndCardText.For(Outcome.Hazard, Hazard.Stairs, slam, 2, 0, 3).Why);
        var unseen = new PushRecord(5, 0, new Tile(2, 2), new Tile(3, 2), 1, "An Unsent", "from behind", Hazard.Stairs, onScreen: false);
        StringAssert.Contains("amber chevron", EndCardText.For(Outcome.Hazard, Hazard.Stairs, unseen, 2, 0, 3).Next);
        var front = new PushRecord(5, 0, new Tile(2, 2), new Tile(3, 2), 1, "An Unsent", "from in front", Hazard.Stairs);
        Assert.AreEqual("The red was behind you, so the hit pushed her toward it.", EndCardText.For(Outcome.Hazard, Hazard.Stairs, front, 2, 0, 3).Why);
    }

    [Test] public void StirAndNerveNameTheirCause()
    {
        StringAssert.Contains("4 hits in 6 s", EndCardText.For(Outcome.Stirred, Hazard.None, null, 2, 1, 3, new EndFacts(9, 4, 6)).Why);
        StringAssert.Contains("hit 14 times", EndCardText.For(Outcome.Panic, Hazard.None, null, 2, 1, 3, new EndFacts(14, 0, 0)).Why);
    }

    [TestCase("from in front", "behind you")] [TestCase("from behind", "in front of you")]
    [TestCase("from your left", "on your right")] [TestCase("from your right", "on your left")]
    public void ABlowPushesAwayFromWhereItCame(string side, string red) => Assert.AreEqual(red, EndCardText.SideOfRed(side));
}
