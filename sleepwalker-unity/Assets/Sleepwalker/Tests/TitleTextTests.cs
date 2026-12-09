// Pack T16: one press from menu to control; Continue names the place and what comes next.
using NUnit.Framework;
using Sleepwalker;

public class TitleTextTests
{
    [Test] public void FirstLaunchSaysBegin() => Assert.AreEqual("Begin", TitleText.MainButton(false));

    [Test] public void ContinueNamesThePlace()
    {
        Assert.AreEqual("Continue", TitleText.MainButton(true));
        Assert.AreEqual("Wren · Night 1 · Hour 1 of 3", TitleText.Place(1, true));
        Assert.AreEqual("Wren · Night 4", TitleText.Place(4, false));
    }

    [Test] public void NextIsTheFirstUnseenRule()
    {
        Assert.AreEqual("next: the first push", TitleText.Next(_ => false));
        Assert.AreEqual("next: the white flash", TitleText.Next(n => n <= 3));
        Assert.AreEqual("next: a longer night", TitleText.Next(_ => true));
    }

    [Test] public void ComfortLineShowsTheDefaults() =>
        StringAssert.StartsWith("Prompts Full · Shake 60% · Head bob 50% · FOV 90°", TitleText.Comfort(PromptMode.Full, 0.6f, 0.5f, 90));
}

public class LastTimeTests
{
    [NUnit.Framework.Test] public void TwoLinesAtMost()
    {
        var s = Sleepwalker.TitleText.LastTime(2, 2, "She fell on the stairs.", "Step round until the red is in front of you.");
        NUnit.Framework.Assert.AreEqual("Night 2, hour 2: She fell on the stairs.\nStep round until the red is in front of you.", s);
        NUnit.Framework.Assert.AreEqual(1, s.Split('\n').Length - 1);
    }

    [NUnit.Framework.Test] public void TheSaveKeepsIt()
    {
        var d = new Sleepwalker.Saves.SaveData { LastTime = "Night 1: Wren slept through.\nTomorrow, get the house ready." };
        var back = Sleepwalker.Saves.SaveData.FromFields(d.ToFields());
        NUnit.Framework.Assert.AreEqual(d.LastTime, back.LastTime);
        NUnit.Framework.Assert.AreEqual("", Sleepwalker.Saves.SaveData.FromFields(new System.Collections.Generic.Dictionary<string, string>()).LastTime, "older saves have none");
    }
}
