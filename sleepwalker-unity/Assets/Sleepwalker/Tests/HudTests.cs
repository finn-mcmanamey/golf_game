// Pack T06: the HUD is UI Toolkit only, and the journal's rule list comes from one rule book.
using System.IO;
using NUnit.Framework;
using Sleepwalker;
using UnityEngine;

public class HudTests
{
    [Test] public void NoOnGuiLeft()
    {
        var dir = Path.Combine(Application.dataPath, "Sleepwalker", "Runtime");
        foreach (var file in Directory.GetFiles(dir, "*.cs", SearchOption.AllDirectories))
            StringAssert.DoesNotContain("OnGUI(", File.ReadAllText(file), Path.GetFileName(file));
    }

    [Test] public void RuleBookIsNumberedInOrder()
    {
        for (int i = 0; i < RuleBook.All.Length; i++) Assert.AreEqual(i + 1, RuleBook.All[i].Number);
        Assert.AreEqual(5, RuleBook.Taught, "ch12 v1.3: five rules on night 1, Rule 5 is Stir");
        StringAssert.StartsWith("They want her.", RuleBook.All[0].Headline);
    }

    // playtest 2026-12-10: only E closed the chime card, so a mouse-only player sat under it for good
    [Test] public void TheChimeCardClosesOnAClickOrSpaceToo()
    {
        Assert.IsTrue(Hud.ChimeCloses(true, false, 0f), "E closes it at once");
        Assert.IsTrue(Hud.ChimeCloses(false, true, Hud.ChimeDeaf), "a click, Space or Enter closes it");
        Assert.IsFalse(Hud.ChimeCloses(false, true, 0.1f), "but not a swing that was already on its way");
        Assert.IsFalse(Hud.ChimeCloses(false, false, 60f), "nothing pressed: it waits");
    }

    [Test] public void TheUxmlHasEveryNamedPiece()
    {
        var uxml = File.ReadAllText(Path.Combine(Application.dataPath, "Sleepwalker", "UI", "Hud.uxml"));
        foreach (var n in new[] { "objectiveText", "nightText", "hourFill", "hourLeft", "nerve", "diamond0", "diamond2", "goalLadder", "rulesList", "houseMap", "btnResume", "btnRestart", "btnQuit" })
            StringAssert.Contains($"name=\"{n}\"", uxml, n);
    }
}
