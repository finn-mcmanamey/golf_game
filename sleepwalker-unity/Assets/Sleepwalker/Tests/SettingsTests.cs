// T-ACC-007-1: FOV 70-110 (default 90), head-bob off by default, camera shake 0-100 %; all persist.
using NUnit.Framework;
using Sleepwalker;
using UnityEngine;

public class SettingsTests
{
    float fov, shake; bool bob;
    [SetUp] public void Keep() { fov = Settings.Fov; shake = Settings.Shake; bob = Settings.HeadBob; }
    [TearDown] public void Restore() { Settings.Fov = fov; Settings.Shake = shake; Settings.HeadBob = bob; }

    [Test] public void DefaultsFollowThePack()
    {
        PlayerPrefs.DeleteKey("fov"); PlayerPrefs.DeleteKey("shake"); PlayerPrefs.DeleteKey("headBob");
        Assert.AreEqual(90f, Settings.Fov);
        Assert.AreEqual(0.6f, Settings.Shake, 1e-6);
        Assert.IsFalse(Settings.HeadBob, "head-bob is off until the player turns it on");
    }

    [Test] public void ValuesClampAndPersist()
    {
        Settings.Fov = 200; Assert.AreEqual(110f, Settings.Fov);
        Settings.Fov = 10; Assert.AreEqual(70f, Settings.Fov);
        Settings.Shake = 2; Assert.AreEqual(1f, Settings.Shake);
        Settings.Shake = 0; Assert.AreEqual(0f, Settings.Shake, "0 % removes every kick");
        Settings.HeadBob = true; Assert.IsTrue(PlayerPrefs.GetInt("headBob") == 1, "saved, not just held in memory");
    }
}
