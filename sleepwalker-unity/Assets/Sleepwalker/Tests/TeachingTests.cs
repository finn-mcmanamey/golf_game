// Pack T07 TutorialDirectorTests: Rules 1-4 and Steer arrive in order, each once per save, never two at once.
using System.Collections.Generic;
using NUnit.Framework;
using Sleepwalker;

public class TeachingTests
{
    HashSet<int> save;
    Teaching T() { save = new HashSet<int>(); return new Teaching(save.Contains, n => save.Add(n)); }

    [Test] public void RulesArriveInOrderOncePerSave()
    {
        var t = T();
        Assert.AreEqual(0, t.On(TeachEvent.Telegraph, 0), "rule 2 waits for rule 1");
        Assert.AreEqual(1, t.On(TeachEvent.Hit, 0)); t.Close();
        Assert.AreEqual(0, t.On(TeachEvent.Hit, 0), "once per save");
        Assert.AreEqual(0, t.On(TeachEvent.Dodge, 0), "dodge to aim is an hour-2 lesson");
        Assert.AreEqual(2, t.On(TeachEvent.Telegraph, 0)); t.Close();
        Assert.AreEqual(0, t.On(TeachEvent.Parry, 1), "parry waits for dodge");
        Assert.AreEqual(3, t.On(TeachEvent.Dodge, 1)); t.Close();
        Assert.AreEqual(4, t.On(TeachEvent.Parry, 1)); t.Close();
        Assert.AreEqual(5, t.On(TeachEvent.LucidityFull, 1)); t.Close();
        CollectionAssert.AreEquivalent(new[] { 1, 2, 3, 4, 5 }, save);
    }

    [Test] public void NeverTwoCardsAtOnce()
    {
        var t = T();
        Assert.AreEqual(1, t.On(TeachEvent.Hit, 0));
        Assert.AreEqual(0, t.On(TeachEvent.Telegraph, 0), "card 1 is still up");
        Assert.IsFalse(save.Contains(2), "a skipped moment isn't marked seen");
        t.Close();
        Assert.AreEqual(2, t.On(TeachEvent.Telegraph, 0));
    }

    [Test] public void SteerWaitsForAFirstHit()
    {
        var t = T();
        Assert.AreEqual(0, t.On(TeachEvent.LucidityFull, 0));
        t.On(TeachEvent.Hit, 0); t.Close();
        Assert.AreEqual(5, t.On(TeachEvent.LucidityFull, 0));
    }
}
