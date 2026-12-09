// Pack T12: the playtest CSV has its header, one row per push and each "first" only once.
using NUnit.Framework;
using Sleepwalker;

public class PlaytestLogTests
{
    [Test] public void HeaderThenRows()
    {
        var r = new PlaytestRows("s1", "0.1", 7, 1);
        r.Add(0, "start");
        r.First(4.2f, "telegraph"); r.First(5f, "telegraph");
        r.Add(6.5f, "push", "An Unsent from behind", 1, "Stairs");
        Assert.AreEqual(PlaytestRows.Header, r.Lines[0]);
        Assert.AreEqual(4, r.Lines.Count, "header, start, one first_telegraph, one push");
        Assert.AreEqual("s1,0.1,7,1,6.50,push,An Unsent from behind,1,Stairs", r.Lines[3]);
    }

    [Test] public void CommasAreQuoted()
    {
        var r = new PlaytestRows("s", "b", 1, 1);
        r.Add(1, "push", "left, then right", 2, "x");
        StringAssert.Contains("\"left, then right\"", r.Lines[1]);
    }
}

public class PlaytestNoteTests
{
    // ch12 §8.3: cards, prompts and settings log through PlaytestLog.Note; with no night running it must do nothing
    [NUnit.Framework.Test] public void NoteWithoutANightIsHarmless() =>
        NUnit.Framework.Assert.DoesNotThrow(() => Sleepwalker.PlaytestLog.Note("setting_changed", "Fov"));
}
