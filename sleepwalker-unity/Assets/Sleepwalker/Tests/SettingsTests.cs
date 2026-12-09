// T-ACC-007-1 / ch12 §5.8 (v1.3): FOV 70-110 (default 90), head-bob 0-100 % (default 50), camera shake 0-100 %
// (default 60), pad sensitivity separate from the mouse, tutorial prompts full by default; all persist.
using NUnit.Framework;
using Sleepwalker;
using UnityEngine;

public class SettingsTests
{
    float fov, shake, bob, pad; PromptMode tips;
    [SetUp] public void Keep() { fov = Settings.Fov; shake = Settings.Shake; bob = Settings.HeadBob; pad = Settings.PadSensitivity; tips = Settings.Prompts; }
    [TearDown] public void Restore() { Settings.Fov = fov; Settings.Shake = shake; Settings.HeadBob = bob; Settings.PadSensitivity = pad; Settings.Prompts = tips; }

    [Test] public void DefaultsFollowThePack()
    {
        foreach (var k in new[] { "fov", "shake", "headBobAmount", "padSensitivity", "sw.prompts" }) PlayerPrefs.DeleteKey(k);
        Assert.AreEqual(90f, Settings.Fov);
        Assert.AreEqual(0.6f, Settings.Shake, 1e-6);
        Assert.AreEqual(0.5f, Settings.HeadBob, 1e-6, "head-bob 50 % (ch12 §5.8)");
        Assert.AreEqual(1f, Settings.PadSensitivity);
        Assert.AreEqual(PromptMode.Full, Settings.Prompts);
    }

    [Test] public void ValuesClampAndPersist()
    {
        Settings.Fov = 200; Assert.AreEqual(110f, Settings.Fov);
        Settings.Fov = 10; Assert.AreEqual(70f, Settings.Fov);
        Settings.Shake = 2; Assert.AreEqual(1f, Settings.Shake);
        Settings.Shake = 0; Assert.AreEqual(0f, Settings.Shake, "0 % removes every kick");
        Settings.HeadBob = 0; Assert.AreEqual(0f, PlayerPrefs.GetFloat("headBobAmount"), "saved, not just held in memory");
        Settings.Prompts = PromptMode.Off; Assert.AreEqual(2, PlayerPrefs.GetInt("sw.prompts"));
    }
}

public class TextSizeTests
{
    // ch12 §5.8: subtitles S / M / L / XL, default M; stored and clamped
    [NUnit.Framework.Test] public void DefaultIsMediumAndClamps()
    {
        int keep = Sleepwalker.Settings.TextSize;
        UnityEngine.PlayerPrefs.DeleteKey("textSize");
        NUnit.Framework.Assert.AreEqual("M", Sleepwalker.Settings.TextSizes[Sleepwalker.Settings.TextSize]);
        Sleepwalker.Settings.TextSize = 9; NUnit.Framework.Assert.AreEqual(3, Sleepwalker.Settings.TextSize);
        Sleepwalker.Settings.TextSize = keep;
    }

    [Test] public void AStrayPromptValueReadsInRange()
    {
        var keep = PlayerPrefs.GetInt("sw.prompts", 0);
        PlayerPrefs.SetInt("sw.prompts", 9); Assert.AreEqual(PromptMode.Off, Settings.Prompts);
        PlayerPrefs.SetInt("sw.prompts", -3); Assert.AreEqual(PromptMode.Full, Settings.Prompts);
        PlayerPrefs.SetInt("sw.prompts", keep);
    }
}
