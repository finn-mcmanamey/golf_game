// Pack N09 accept tests for Theo's defence, in ticks (ch02 §12).
using NUnit.Framework;
using Sleepwalker.Rules;

public class DefenceTests
{
    [Test] public void DashIframesAre13Ticks()
    {
        var d = new Defence();
        Assert.IsTrue(d.Dash(100));
        Assert.IsTrue(d.Invulnerable(100), "from frame 1");
        Assert.IsTrue(d.Invulnerable(112));
        Assert.IsFalse(d.Invulnerable(113));
        Assert.IsFalse(d.Dash(135), "no chaining: the cooldown outlasts the i-frames");
        Assert.IsTrue(d.Dash(136));
        Assert.AreEqual(Guard.Dodged, d.Judge(140, 20, false).Kind);
    }

    [Test] public void ParryAt12TicksBeforeImpactNot13()
    {
        var a = new Defence(); a.PressParry(88);
        Assert.AreEqual(Guard.Parried, a.Judge(100, 20, false).Kind);
        var b = new Defence(); b.PressParry(87);
        var r = b.Judge(100, 20, false);
        Assert.AreEqual(Guard.Hit, r.Kind); Assert.IsTrue(r.Pushes);
    }

    [Test] public void ParryLateGraceTwoTicks()
    {
        Assert.IsTrue(Defence.InParryWindow(102, 100));
        Assert.IsFalse(Defence.InParryWindow(103, 100));
        var d = new Defence(); d.PressParry(102); // judged at impact + ParryLate
        Assert.AreEqual(Guard.Parried, d.Judge(100, 20, false).Kind);
    }

    [Test] public void WhiffLockStopsMashing()
    {
        var d = new Defence();
        Assert.IsTrue(d.PressParry(0));
        d.Expire(15); // nothing came by the end of the window and its grace: a whiff
        Assert.IsFalse(d.PressParry(15), "locked out");
        Assert.IsFalse(d.PressParry(20));
        Assert.IsTrue(d.PressParry(21), "the lock lasts 0.35 s");
        Assert.AreEqual(Guard.Parried, d.Judge(30, 20, false).Kind, "and a fair press after it still parries");
    }

    [Test] public void BlockStillPushes()
    {
        var r = new Defence().Judge(100, 21, true);
        Assert.AreEqual(Guard.Blocked, r.Kind);
        Assert.AreEqual(10, r.Damage, "half, rounded down");
        Assert.IsTrue(r.Pushes, "block saves Theo, not the body");
    }

    [Test] public void OnePressParriesOneBlow()
    {
        var d = new Defence(); d.PressParry(95);
        Assert.AreEqual(Guard.Parried, d.Judge(100, 20, false).Kind);
        Assert.AreEqual(Guard.Hit, d.Judge(101, 20, false).Kind, "a second blow needs a second press");
    }

    // the review's case: Expire runs every tick, and the blow is judged ParryLate ticks after it lands
    [Test] public void TheFullWindowHoldsWhenTicked()
    {
        var d = new Defence(); d.PressParry(88);
        for (int t = 89; t <= 102; t++) d.Expire(t);
        Assert.AreEqual(Guard.Parried, d.Judge(100, 20, false).Kind, "12 ticks early still parries");
    }

    [Test] public void APressOnTheWhiffTickIsLocked()
    {
        var d = new Defence(); d.PressParry(0);
        Assert.IsFalse(d.PressParry(15), "the press at 0 whiffed by 15: locked till 21");
        Assert.IsTrue(d.PressParry(21));
    }}
