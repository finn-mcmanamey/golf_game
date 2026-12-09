// Feel numbers follow pack ch02 §17 and the hockey stick (§4); the swing has a draw-back, a strike and a recovery.
using NUnit.Framework;
using Sleepwalker;
using UnityEngine;
using Grid = Sleepwalker.Grid;

public class FightFeelTests
{
    [Test] public void MovementMatchesThePack()
    {
        var t = new Tune();
        Assert.AreEqual(FightFeel.WalkMps, t.moveSpeed * Grid.Size, 0.01f, "walk 4.0 m/s");
        Assert.AreEqual(FightFeel.SprintMps, t.moveSpeed * t.sprintMult * Grid.Size, 0.01f, "hurry 6.0 m/s");
        Assert.AreEqual(2.7f, t.dashSpeed * Grid.Size * t.dashTime, 0.05f, "a dash covers 2.7 m");
        Assert.AreEqual(0.18f, t.dashTime, 1e-4f);
        Assert.AreEqual(0.22f, t.dashIframes, 1e-4f);
        Assert.AreEqual(0.6f, t.dashCooldown, 1e-4f);
        Assert.AreEqual(FightFeel.StickReachM, t.swingRange * Grid.Size, 0.01f);
        Assert.AreEqual(FightFeel.StickCooldown, t.swingCooldown, 1e-4f);
    }

    [Test] public void FullSpeedInEightyMillisecondsAndStopsInSixty()
    {
        var v = Vector3.zero; var target = Vector3.forward * 4f;
        for (int f = 0; f < 4; f++) v = FightFeel.Accelerate(v, target, 4f, 1f / 60);
        Assert.Less(v.magnitude, 4f, "not instant");
        for (int f = 0; f < 2; f++) v = FightFeel.Accelerate(v, target, 4f, 1f / 60);
        Assert.AreEqual(4f, v.magnitude, 1e-3f, "full speed by 0.1 s");
        for (int f = 0; f < 4; f++) v = FightFeel.Accelerate(v, Vector3.zero, 4f, 1f / 60);
        Assert.AreEqual(0f, v.magnitude, 1e-3f, "stopped by 0.067 s");
    }

    [Test] public void ASwingDrawsBackStrikesAndRecovers()
    {
        Assert.AreEqual(FightFeel.SwingPart.Windup, FightFeel.Part(0.01f));
        Assert.AreEqual(FightFeel.SwingPart.Strike, FightFeel.Part(FightFeel.SwingWindup + 0.01f));
        Assert.AreEqual(FightFeel.SwingPart.Recover, FightFeel.Part(0.3f));
        Assert.AreEqual(FightFeel.SwingPart.Idle, FightFeel.Part(FightFeel.StickCooldown));
        Assert.Less(FightFeel.Sweep(FightFeel.SwingWindup - 0.001f), -0.9f, "drawn back");
        Assert.Greater(FightFeel.Sweep(FightFeel.SwingWindup + FightFeel.SwingActive - 0.001f), 0.9f, "swept through");
        Assert.AreEqual(0f, FightFeel.Sweep(FightFeel.StickCooldown), 1e-4f, "back at rest");
    }

    [Test] public void SwingAssistWidensTheArcByFifteenDegrees()
    {
        var fwd = Vector3.forward;
        Assert.IsTrue(FightFeel.InArc(fwd, Quaternion.Euler(0, 60, 0) * Vector3.forward * 1.5f, 2.3f));
        Assert.IsFalse(FightFeel.InArc(fwd, Quaternion.Euler(0, 70, 0) * Vector3.forward * 1.5f, 2.3f));
        Assert.IsFalse(FightFeel.InArc(fwd, Vector3.forward * 2.5f, 2.3f), "out of reach");
    }

    [Test] public void BeingHitLightlyFreezesNothing()
    {
        Assert.AreEqual(0, FightFeel.HitstopLightTaken);
        Assert.LessOrEqual(FightFeel.HitstopHeavyTaken, 4);
        Assert.AreEqual(3, FightFeel.HitstopYourHit);
    }
}
