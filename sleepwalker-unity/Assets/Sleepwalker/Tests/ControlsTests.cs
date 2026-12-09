// T-ACC-008-1 (in part): every rebindable action has a button on both devices, prompts name it, and a clash is
// flagged. Rebinding by hand (press a key) is checked in the player.
using NUnit.Framework;
using Sleepwalker;
using UnityEngine.InputSystem;

public class ControlsTests
{
    [Test] public void DefaultKeysAndPromptText()
    {
        Assert.AreEqual("Q", Controls.Key(Act.Peek));
        Assert.AreEqual("E", Controls.Key(Act.Lucid));
        Assert.AreEqual("RMB", Controls.Key(Act.Block));
        Assert.AreEqual("Hold Q to peek, E to guide", Controls.Fill("Hold {Peek} to peek, {Lucid} to guide"));
    }

    [Test] public void EveryRebindableActionHasKeyboardAndGamepadBindings()
    {
        foreach (var a in Controls.Rebindable)
        {
            var b = Controls.Get(a).bindings;
            Assert.IsTrue(b.Count >= 2, $"{a} needs a binding per device");
            bool kbm = false, pad = false;
            foreach (var x in b) { kbm |= x.groups == Controls.Kbm; pad |= x.groups == Controls.Pad; }
            Assert.IsTrue(kbm && pad, $"{a}: keyboard {kbm}, gamepad {pad}");
        }
    }

    [Test] public void AClashIsFlagged()
    {
        var dash = Controls.Get(Act.Dash);
        try
        {
            Assert.IsEmpty(Controls.Conflicts(Act.Dash));
            dash.ApplyBindingOverride(0, "<Keyboard>/q"); // dash on the peek key
            CollectionAssert.Contains(Controls.Conflicts(Act.Dash), Act.Peek);
            CollectionAssert.Contains(Controls.Conflicts(Act.Peek), Act.Dash);
        }
        finally { dash.RemoveBindingOverride(0); }
    }
}
