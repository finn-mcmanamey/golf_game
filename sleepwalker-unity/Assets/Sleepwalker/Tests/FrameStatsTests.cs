// The playtest log's perf row: average fps, the worst frame and the count of frames slower than 30 fps.
using NUnit.Framework;
using Sleepwalker;

public class FrameStatsTests
{
    [Test] public void SummarisesAnHour()
    {
        var f = new FrameStats();
        for (int i = 0; i < 59; i++) f.Add(1f / 60);
        f.Add(0.1f); // one hitch
        Assert.AreEqual(60, f.Count);
        Assert.AreEqual(100, f.WorstMs);
        Assert.AreEqual(1, f.SlowFrames);
        Assert.That(f.AverageFps, Is.InRange(55.0, 56.0)); // 60 frames in 59/60 + 0.1 = 1.083 s
        f.Reset(); Assert.AreEqual(0, f.Count); Assert.AreEqual(0, f.AverageFps);
        for (int i = 0; i < 30; i++) f.Add(1f / 30);
        Assert.AreEqual(0, f.SlowFrames, "a steady 30 fps is not slow");
    }
}
