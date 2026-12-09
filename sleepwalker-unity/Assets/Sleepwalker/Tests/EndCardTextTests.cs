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
}
