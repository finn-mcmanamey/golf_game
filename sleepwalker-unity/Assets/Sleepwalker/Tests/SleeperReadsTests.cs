// Pack T11: the Sleeper reads at a glance: drawn about twice life size, candle white with her own light,
// stumbling 0.30 s per cell so every step of a shove can be counted.
using NUnit.Framework;
using Sleepwalker;
using UnityEditor.SceneManagement;
using UnityEngine;

public class SleeperReadsTests
{
    [Test] public void TheBuiltSleeperIsBigBrightAndSteps()
    {
        EditorSceneManager.OpenScene("Assets/Sleepwalker/Scenes/Night.unity", OpenSceneMode.Single);
        var view = Object.FindAnyObjectByType<SleeperView>();
        Assert.IsNotNull(view, "the Sleeper");
        Assert.GreaterOrEqual(view.drawScale, 1.8f, "drawn about twice life size");
        Assert.AreEqual(0.30f, view.secondsPerCell, 0.001f, "one cell every 0.30 s");
        Assert.IsNotNull(view.candle, "her own light");
        Assert.Greater(view.candle.color.r, 0.9f, "candle white, not the dream blue");
        Assert.Greater(view.candle.color.g, 0.85f);
    }
}