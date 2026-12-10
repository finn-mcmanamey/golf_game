// Pack T14 PromptQueueTests: one prompt at a time, retire and re-show rules, Peek waits for night 2,
// nothing under a card, and Reduced shows only re-shows.
using NUnit.Framework;
using Sleepwalker;

public class PromptQueueTests
{
    [Test] public void NeverTwoAtOnce()
    {
        var q = new PromptQueue();
        q.Trigger(PromptId.Dash, 1); q.Trigger(PromptId.Parry, 1);
        Assert.AreEqual(PromptId.Dash, q.Current.Value.id);
        q.Tick(PromptQueue.ShowSeconds + 0.1f);
        Assert.AreEqual(PromptId.Parry, q.Current.Value.id, "the next waits its turn");
        q.Tick(PromptQueue.ShowSeconds + 0.1f);
        Assert.IsNull(q.Current);
    }

    [Test] public void RetireAndReshow()
    {
        var q = new PromptQueue();
        q.Trigger(PromptId.Dash, 1);
        q.Did(PromptId.Dash); Assert.IsNotNull(q.Current, "two dashes retire it, not one");
        q.Did(PromptId.Dash); Assert.IsNull(q.Current); Assert.IsTrue(q.Retired(PromptId.Dash));
        q.Trigger(PromptId.Dash, 1); Assert.IsNull(q.Current, "a retired prompt doesn't come back on its trigger");
        q.Evidence(PromptId.Dash); Assert.AreEqual(PromptId.Dash, q.Current.Value.id, "but evidence brings it back once");
        q.Tick(PromptQueue.ShowSeconds + 0.1f);
        q.Evidence(PromptId.Dash); Assert.IsNull(q.Current, "only once");
        q.Evidence(PromptId.Parry); StringAssert.StartsWith("Wait for the white", q.Current.Value.text);
    }

    [Test] public void PeekNeverFiresOnNightOne()
    {
        var q = new PromptQueue();
        q.Trigger(PromptId.Peek, 1); Assert.IsNull(q.Current);
        var q2 = new PromptQueue();
        q2.Trigger(PromptId.Peek, 2); Assert.AreEqual(PromptId.Peek, q2.Current.Value.id);
    }

    [Test] public void NothingShowsUnderACard()
    {
        var q = new PromptQueue { CardUp = true };
        q.Trigger(PromptId.Parry, 1);
        Assert.IsFalse(q.Visible);
        q.Tick(30); Assert.IsNotNull(q.Current, "it waits; the card holds its clock");
        q.CardUp = false; Assert.IsTrue(q.Visible);
    }

    [Test] public void ReducedShowsOnlyReshows()
    {
        var q = new PromptQueue { Mode = PromptMode.Reduced };
        q.Trigger(PromptId.Steer, 1); Assert.IsNull(q.Current);
        q.Evidence(PromptId.Steer); Assert.AreEqual(PromptId.Steer, q.Current.Value.id);
        var off = new PromptQueue { Mode = PromptMode.Off };
        off.Trigger(PromptId.Steer, 1); off.Evidence(PromptId.Steer); Assert.IsNull(off.Current);
    }
}
