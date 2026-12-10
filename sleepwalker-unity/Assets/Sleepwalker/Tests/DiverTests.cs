// Pack N11 accept: DiveLocksItsLine, GroupSharesOneToken, OneSwingKills.
using NUnit.Framework;
using Sleepwalker.Rules;

public class DiverTests
{
    static AttackData Dive => Attacks.Home1[0];

    static DiverGroup Group(int n)
    {
        var g = new DiverGroup(Dive);
        for (int i = 0; i < n; i++) g.Members.Add(new Diver { X = 3000 + i * 500, Y = 0 });
        return g;
    }

    [Test] public void DiveLocksItsLine()
    {
        var g = Group(1); var pool = new TokenPool(1); var d = g.Members[0];
        int tx = 0, ty = 0, lockedAt = -1;
        for (int t = 0; t < 60; t++)
        {
            g.Step(t, tx, ty, pool, 1000, 5);
            if (d.Locked && lockedAt < 0) { lockedAt = t; Assert.AreEqual(-3000, d.LockX); Assert.AreEqual(0, d.LockY); }
            if (lockedAt >= 0) { tx += 400; ty += 700; } // Theo dodges sideways after the lock
            if (lockedAt >= 0 && d.State != DiverState.Circling) { Assert.AreEqual(-3000, d.LockX); Assert.AreEqual(0, d.LockY, "the line never follows him"); }
        }
        Assert.AreEqual(Attacks.LockTick(Dive.WindupTicks), lockedAt, "locks 9 ticks before impact");
    }

    [Test] public void GroupSharesOneToken()
    {
        var g = Group(4); var pool = new TokenPool(2); int maxHeld = 0, firstDive = -1, lastStart = -1; bool released = false;
        for (int t = 0; t < 200; t++)
        {
            g.Step(t, 0, 0, pool, 1000, 5);
            if (pool.Held > maxHeld) maxHeld = pool.Held;
            if (t > 0 && !g.HoldsToken) released = true;
            if (t == 0) { firstDive = g.Members[0].WindupStart; lastStart = g.Members[3].WindupStart; }
        }
        Assert.AreEqual(1, maxHeld, "four divers, one token");
        Assert.AreEqual(3 * DiverGroup.Stagger, lastStart - firstDive, "they dive 0.25 s apart");
        Assert.IsTrue(released, "and hand it back when the last dive is done");
    }

    [Test] public void OneSwingKills()
    {
        var d = new Diver();
        Assert.IsTrue(d.Hit(1));
        Assert.IsFalse(d.Alive);
        Assert.IsFalse(d.Hit(1), "dead stays dead");
        var g = new DiverGroup(Dive); g.Members.Add(d); var pool = new TokenPool(1);
        g.Step(0, 0, 0, pool, 1000, 5);
        Assert.AreEqual(0, pool.Held, "a group with no one left never takes a token");
    }
}
