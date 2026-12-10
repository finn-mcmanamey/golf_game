// Pack T07 TutorialDirectorTests (v1.1): Rules 1-5, the danger note and the Steer note arrive in ch12's order,
// each once per save, never two cards at once.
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
        Assert.AreEqual(0, t.On(TeachEvent.Telegraph, 0), "nothing before the first hit");
        Assert.AreEqual(1, t.On(TeachEvent.Hit, 0)); t.Close();
        Assert.AreEqual(0, t.On(TeachEvent.Hit, 0), "once per save; rule 2 needs the wind-up note first");
        Assert.AreEqual(Teaching.DangerNote, t.On(TeachEvent.Telegraph, 0), "B7: a note during the live attack");
        Assert.AreEqual(0, t.On(TeachEvent.Telegraph, 0), "the note shows once");
        Assert.AreEqual(2, t.On(TeachEvent.Hit, 0), "then the card after that hit"); t.Close();
        Assert.AreEqual(0, t.On(TeachEvent.TurnedSafe, 0), "turning a forecast safe is an hour-2 lesson");
        Assert.AreEqual(0, t.On(TeachEvent.Parry, 1), "parry waits for rule 3");
        Assert.AreEqual(3, t.On(TeachEvent.TurnedSafe, 1)); t.Close();
        Assert.AreEqual(4, t.On(TeachEvent.Parry, 1)); t.Close();
        Assert.AreEqual(Teaching.SteerNote, t.On(TeachEvent.LucidityFull, 1));
        Assert.AreEqual(0, t.On(TeachEvent.StirRising, 1), "Stir is the hour-3 lesson");
        Assert.AreEqual(5, t.On(TeachEvent.StirRising, 2)); t.Close();
        CollectionAssert.AreEquivalent(new[] { 1, 2, 3, 4, 5, Teaching.SteerNote }, save);
    }

    [Test] public void NeverTwoCardsAtOnce()
    {
        var t = T();
        Assert.AreEqual(1, t.On(TeachEvent.Hit, 0));
        Assert.AreEqual(0, t.On(TeachEvent.Parry, 0), "card 1 is still up");
        Assert.IsFalse(save.Contains(4), "a skipped moment isn't marked seen");
        t.Close();
        Assert.AreEqual(Teaching.DangerNote, t.On(TeachEvent.Telegraph, 0));
    }

    [Test] public void SteerNoteWaitsForAFirstHit()
    {
        var t = T();
        Assert.AreEqual(0, t.On(TeachEvent.LucidityFull, 0));
        t.On(TeachEvent.Hit, 0); t.Close();
        Assert.AreEqual(Teaching.SteerNote, t.On(TeachEvent.LucidityFull, 0));
        Assert.AreEqual(0, t.Showing, "a note is not a card: the dream doesn't slow");
    }

    [Test] public void AQuietFirstHourIsTaughtAtTheChime()
    {
        var t = T();
        Assert.IsTrue(t.TeachAtChime());
        Assert.IsFalse(t.TeachAtChime(), "only once");
        Assert.AreEqual(0, t.On(TeachEvent.Hit, 1), "rule 1 already learned at the chime");
    }

    [Test] public void AWithdrawnCardIsTaughtNextTime()
    {
        save = new HashSet<int>(); var t = new Teaching(save.Contains, n => save.Add(n), n => save.Remove(n));
        Assert.AreEqual(1, t.On(TeachEvent.Hit, 0));
        t.Withdraw(); // the night ended before the card could open
        Assert.IsFalse(save.Contains(1));
        Assert.AreEqual(1, t.On(TeachEvent.Hit, 0), "the same lesson comes again");
    }

    [Test] public void ACardCarriedOverAChimeCanStillBeWithdrawn()
    {
        save = new HashSet<int>(); var t = new Teaching(save.Contains, n => save.Add(n), n => save.Remove(n));
        Assert.AreEqual(1, t.On(TeachEvent.Hit, 0));
        t.Close();     // the chime closed it, but the HUD kept it waiting
        t.Withdraw(1); // then the night ended before it opened
        Assert.IsFalse(save.Contains(1));
    }}
