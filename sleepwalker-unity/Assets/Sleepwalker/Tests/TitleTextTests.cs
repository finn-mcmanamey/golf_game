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
