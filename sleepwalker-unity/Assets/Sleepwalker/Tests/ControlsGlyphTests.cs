// Pack T02: prompts name the button on the pad in hand: letters on Xbox, shapes on PlayStation.
using NUnit.Framework;
using Sleepwalker;

public class ControlsGlyphTests
{
    [TestCase("buttonSouth", "A", "CROSS")] [TestCase("buttonEast", "B", "CIRCLE")]
    [TestCase("leftShoulder", "LB", "L1")] [TestCase("rightShoulder", "RB", "R1")]
    [TestCase("select", "VIEW", "CREATE")] [TestCase("start", "MENU", "OPTIONS")]
    public void GlyphsFollowThePad(string control, string xbox, string ps)
    {
        Assert.AreEqual(xbox, Controls.PadName(control, false));
        Assert.AreEqual(ps, Controls.PadName(control, true));
    }

    [Test] public void EveryDreamVerbHasAPadName()
    {
        foreach (Act a in new[] { Act.Swing, Act.Block, Act.Dash, Act.Sprint, Act.Peek, Act.Lucid, Act.Interact, Act.Journal, Act.Pause, Act.Restart })
        {
            var b = Controls.Get(a).bindings;
            bool found = false;
            foreach (var x in b) if (x.path.StartsWith("<Gamepad>")) { found = true; Assert.IsFalse(Controls.PadName(x.path.Substring(x.path.IndexOf('/') + 1), true).Contains("<"), a.ToString()); }
            Assert.IsTrue(found, a + " has a pad binding");
        }
    }
}
