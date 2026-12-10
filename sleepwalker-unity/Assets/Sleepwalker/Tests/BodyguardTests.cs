// Pack T17 (ch02 §6.0): the bodyguard rule's decisions, checked without a scene.
using System.Collections.Generic;
using NUnit.Framework;
using Sleepwalker;
using UnityEngine;

public class BodyguardTests
{
    [Test] public void DiveThroughTheoLandsOnTheo()
    {
        // an Unsent dives from (0,0) at her at (4,0); Theo stands on the line at (2,0.3)
        Assert.IsTrue(Bodyguard.Intercepts(new Vector2(0, 0), new Vector2(4, 0), new Vector2(2, 0.3f), Bodyguard.TheoRadiusM, dodging: false));
        // a step off the line, he doesn't
        Assert.IsFalse(Bodyguard.Intercepts(new Vector2(0, 0), new Vector2(4, 0), new Vector2(2, 1.2f), Bodyguard.TheoRadiusM, dodging: false));
    }

    [Test] public void DodgeLetsDiveThrough() =>
        Assert.IsFalse(Bodyguard.Intercepts(new Vector2(0, 0), new Vector2(4, 0), new Vector2(2, 0), Bodyguard.TheoRadiusM, dodging: true),
            "i-frames never intercept: the shove carries on to her");

    [Test] public void OnePursuerOnNight1()
    {
        Assert.AreEqual(1, Bodyguard.Pursuers(1)); Assert.AreEqual(1, Bodyguard.Pursuers(2)); Assert.AreEqual(2, Bodyguard.Pursuers(3));
        var tokens = new PursuitTokens(Bodyguard.Pursuers(1));
        var waiting = new List<(int, float)> { (7, 5f), (3, 2f), (9, 8f) };
        tokens.Tick(1f / 60, waiting);
        Assert.AreEqual(1, tokens.Count, "one goes for her");
        Assert.IsTrue(tokens.Holds(3), "the one nearest her");
        tokens.Release(3); waiting.RemoveAt(1);
        tokens.Tick(0.5f, waiting);
        Assert.AreEqual(0, tokens.Count, "a freed token waits PURSUE_COOLDOWN");
        tokens.Tick(0.6f, waiting);
        Assert.IsTrue(tokens.Holds(7), "then passes to the next nearest");
    }

    [Test] public void TiesGoToTheLowerId()
    {
        var tokens = new PursuitTokens(1);
        tokens.Tick(0, new List<(int, float)> { (12, 3f), (4, 3f) });
        Assert.IsTrue(tokens.Holds(4));
    }

    [Test] public void HitTurnsUnsentFor3s()
    {
        Assert.AreEqual(Bodyguard.Tag.Seeker, Bodyguard.TagOf(Nightmare.Kind.Bill));
        Assert.AreEqual(3f, Bodyguard.AggroAfterHit(Bodyguard.TagOf(Nightmare.Kind.Bill)));
        Assert.AreEqual(0f, Bodyguard.AggroAfterHit(Bodyguard.TagOf(Nightmare.Kind.Wardrobe)), "the Wardrobe is Fixated: hits don't turn it");
    }

    [Test] public void ALightHitCancelsALightWindupButNotASlam()
    {
        Assert.IsTrue(Bodyguard.HitCancelsWindup(Nightmare.Kind.Bill, heavySwing: false));
        Assert.IsFalse(Bodyguard.HitCancelsWindup(Nightmare.Kind.Wardrobe, heavySwing: false));
        Assert.IsTrue(Bodyguard.HitCancelsWindup(Nightmare.Kind.Wardrobe, heavySwing: true));
    }
}
