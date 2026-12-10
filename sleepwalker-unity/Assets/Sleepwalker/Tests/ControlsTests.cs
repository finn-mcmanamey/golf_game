// T-ACC-008-1 (in part): every rebindable action has a button on both devices, prompts name it, and a clash is
// flagged. Rebinding by hand (press a key) is checked in the player.
using NUnit.Framework;
using Sleepwalker;
using UnityEngine.InputSystem;

public class ControlsTests
{
    [Test] public void DefaultKeysAndPromptText()
    {
        Assert.AreEqual("R", Controls.Key(Act.Peek));
        Assert.AreEqual("Q", Controls.Key(Act.Lucid));
        Assert.AreEqual("E", Controls.Key(Act.Interact));
        Assert.AreEqual("RMB", Controls.Key(Act.Block));
        Assert.AreEqual("Hold R to peek, Q to guide", Controls.Fill("Hold {Peek} to peek, {Lucid} to guide"));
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

    [Test] public void DreamMapHasEveryVerbBound() // pack T02
    {
        foreach (Act a in System.Enum.GetValues(typeof(Act)))
        {
            bool kbm = false, pad = false;
            foreach (var x in Controls.Get(a).bindings)
            {
                if (x.groups == null) continue;
                kbm |= x.groups.Contains(Controls.Kbm); pad |= x.groups.Contains(Controls.Pad);
            }
            Assert.IsTrue(kbm && pad, $"{a}: keyboard {kbm}, gamepad {pad}");
        }
    }

    [Test] public void NoDirectDeviceReads() // pack T02: every read goes through Controls
    {
        var dir = System.IO.Path.Combine(UnityEngine.Application.dataPath, "Sleepwalker", "Runtime");
        foreach (var file in System.IO.Directory.GetFiles(dir, "*.cs", System.IO.SearchOption.AllDirectories))
        {
            if (System.IO.Path.GetFileName(file) == "Controls.cs") continue;
            var text = System.IO.File.ReadAllText(file);
            foreach (var bad in new[] { "Keyboard.current", "Mouse.current", "Gamepad.current", "Input.GetKey", "Input.GetMouse" })
                StringAssert.DoesNotContain(bad, text, $"{System.IO.Path.GetFileName(file)} reads a device directly");
        }
    }

    [Test] public void AClashIsFlagged()
    {
        var dash = Controls.Get(Act.Dash);
        try
        {
            Assert.IsEmpty(Controls.Conflicts(Act.Dash));
            dash.ApplyBindingOverride(0, "<Keyboard>/r"); // dash on the peek key
            CollectionAssert.Contains(Controls.Conflicts(Act.Dash), Act.Peek);
            CollectionAssert.Contains(Controls.Conflicts(Act.Peek), Act.Dash);
        }
        finally { dash.RemoveBindingOverride(0); }
    }
}
