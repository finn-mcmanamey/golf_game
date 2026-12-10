// Pack T10: the Tether's colour is a pure function of how close she is to the red.
using NUnit.Framework;
using Sleepwalker;

public class TetherColourTests
{
    [Test] public void HeldIsTeal() => Assert.AreEqual(Palette.Tether, Palette.TetherColourFor(3, false));
    [Test] public void OneStepFromTheRedIsOrange() => Assert.AreEqual(Palette.Brink, Palette.TetherColourFor(1, false));
    [Test] public void ALockedBlowIntoTheRedIsRed()
    {
        Assert.AreEqual(Palette.Hazard, Palette.TetherColourFor(1, true));
        Assert.AreEqual(Palette.Hazard, Palette.TetherColourFor(5, true));
    }
    [Test] public void TheThreeColoursDiffer()
    {
        Assert.AreNotEqual(Palette.Tether, Palette.Brink);
        Assert.AreNotEqual(Palette.Brink, Palette.Hazard);
    }
}