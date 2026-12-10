// Pack N10 (part): every wind-up is readable, new attacks are slower, and tokens cap the pressure.
using NUnit.Framework;
using Sleepwalker.Rules;

public class FairnessTests
{
    static readonly int[] TeleMults = { 950, 1000, 1050, 1100, 1150 }; // every home's TELE_MULT (ch02 §11.1)

    [Test] public void EveryWindupAtLeast21Ticks()
    {
        foreach (var a in Attacks.Home1)
            foreach (var m in TeleMults)
                for (int seen = 0; seen < 5; seen++)
                {
                    int w = Attacks.Windup(a, m, seen);
                    Assert.GreaterOrEqual(w, Attacks.TelegraphFloor, $"{a.Id} x{m} seen {seen}");
                    Assert.Greater(Attacks.LockTick(w), 0, "the lock comes after the wind-up starts");
                }
        var flash = new AttackData("tiny", PushClass.Strike, 10, 1, 1, PushAim.Away);
        Assert.AreEqual(Attacks.TelegraphFloor, Attacks.Windup(flash, 950, 10), "the floor holds even for a quick attack");
    }

    [Test] public void NewAttacksAreTaughtSlowly()
    {
        var dive = Attacks.Home1[0];
        Assert.AreEqual(32, Attacks.Windup(dive, 1150, 3), "Home 1: 27 x 1.15 = 31.05, rounded up in the player's favour");
        Assert.AreEqual(41, Attacks.Windup(dive, 1150, 0), "first three sightings: x 1.3 more (40.4, rounded up)");
        Assert.AreEqual(41, Attacks.Windup(dive, 1150, 2));
    }

    [Test] public void NoMoreTelegraphsThanTokens()
    {
        var pool = new TokenPool(1); // Home 1 outside the climax
        int a = pool.Take(0, false);
        Assert.AreEqual(0, a);
        Assert.AreEqual(-1, pool.Take(0, false), "a second Unsent waits its turn");
        pool.Give(a, 30, false);
        Assert.AreEqual(-1, pool.Take(53, false), "0.4 s before the token is used again");
        Assert.AreEqual(0, pool.Take(54, false));
        Assert.AreEqual(1, pool.Held);
    }

    [Test] public void OneHeavyAtATime()
    {
        var pool = new TokenPool(2); // the climax night
        int slam = pool.Take(0, true);
        Assert.AreEqual(-1, pool.Take(0, true), "never two slams at once");
        Assert.AreNotEqual(-1, pool.Take(0, false), "a light attack may join it");
        pool.Give(slam, 10, true);
        Assert.AreEqual(-1, pool.Take(10, true), "both tokens busy or cooling");
    }
}
