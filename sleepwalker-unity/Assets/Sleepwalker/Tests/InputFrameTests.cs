// Pack N07: yaw quantises to a binary angle, and mouse deltas and taps between two ticks are never lost.
using NUnit.Framework;
using Sleepwalker;
using Sleepwalker.Rules;
using InputFrame = Sleepwalker.Rules.InputFrame;

public class InputFrameTests
{
    [Test] public void YawQuantisesToBinaryAngle()
    {
        Assert.AreEqual(0, FrameSampler.YawToBinary(0));
        Assert.AreEqual(16384, FrameSampler.YawToBinary(90));
        Assert.AreEqual(32768, FrameSampler.YawToBinary(180));
        Assert.AreEqual(49152, FrameSampler.YawToBinary(270));
        Assert.AreEqual(0, FrameSampler.YawToBinary(360), "a whole turn wraps");
        Assert.AreEqual(49152, FrameSampler.YawToBinary(-90), "negative angles wrap too");
        Assert.AreEqual(0, FrameSampler.YawToBinary(359.999f), "rounds up into the wrap, never to 65536");
        Assert.AreEqual(16384 + 16384, FrameSampler.YawToBinary(90 + 90 + 720));
    }

    [Test] public void MouseDeltaAccumulatesBetweenTicks()
    {
        var s = new FrameSampler();
        s.AddLook(10); s.AddLook(20); s.AddLook(15); // three frames before the tick
        var f = s.Sample(0, 0, 0);
        Assert.AreEqual(FrameSampler.YawToBinary(45), f.Yaw);
        Assert.AreEqual(f.Yaw, s.Sample(0, 0, 0).Yaw, "no new deltas: the view holds");
    }

    [Test] public void ATapBetweenTicksIsLatchedOnce()
    {
        var s = new FrameSampler();
        s.Hold(InputFrame.Swing); s.Hold(0); // pressed for one frame, released before the tick
        Assert.AreEqual(InputFrame.Swing, s.Sample(0, 0, 0).Buttons, "the tap still lands");
        Assert.AreEqual(0, s.Sample(0, 0, 0).Buttons, "and only once");
    }

    [Test] public void SticksPackAndRoundTrip()
    {
        var f = new FrameSampler().Sample(1.5f, -0.5f, InputFrame.Block);
        Assert.AreEqual(127, f.MoveX, "clamped");
        Assert.AreEqual(-64, f.MoveY);
        var back = InputFrame.Unpack(f.Pack());
        Assert.AreEqual(f.MoveX, back.MoveX); Assert.AreEqual(f.MoveY, back.MoveY); Assert.AreEqual(f.Yaw, back.Yaw); Assert.AreEqual(f.Buttons, back.Buttons);
    }
}
