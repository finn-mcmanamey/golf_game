// Edit-mode tests for the house rules. Run: unity CLI test runner, or Window > General > Test Runner.
using NUnit.Framework;
using Sleepwalker;

public class HouseTests
{
    static House Fresh(Tile body) => new(new Prep(), body);

    [Test] public void WallStopsThePush()
    {
        var h = Fresh(new Tile(1, 1));
        h.Push(new Tile(-1, 0), 3);
        Assert.AreEqual(new Tile(1, 1), h.Body);
        Assert.AreEqual(Outcome.None, h.Outcome);
    }

    [Test] public void StairsEndTheNight()
    {
        var h = Fresh(new Tile(1, 2));
        h.Push(new Tile(1, 0), 3); // (2,2) then the stairs at (3,2)
        Assert.AreEqual(Outcome.Hazard, h.Outcome);
        Assert.AreEqual(Hazard.Stairs, h.HitHazard);
    }

    [Test] public void RugCatchesAHeavyPush()
    {
        var prep = new Prep(); prep.Rugs.Add(new Tile(2, 2));
        var h = new House(prep, new Tile(1, 2));
        h.Push(new Tile(1, 0), 3);
        Assert.AreEqual(new Tile(2, 2), h.Body);
        Assert.AreEqual(Outcome.None, h.Outcome);
    }

    [Test] public void LockedDoorBlocksTheBody()
    {
        var prep = new Prep(); prep.Locked.Add(new Tile(7, 3));
        var h = new House(prep, new Tile(6, 3));
        h.Push(new Tile(1, 0), 2);
        Assert.AreEqual(new Tile(6, 3), h.Body);
    }

    [Test] public void DriftHeadsForTheNearestHazard()
    {
        var h = Fresh(new Tile(1, 2));
        Assert.AreEqual(new Tile(1, 0), h.DriftStep()); // stairs at (3,2) are two steps east
    }

    [Test] public void SnapPicksTheStrongerAxis()
    {
        Assert.AreEqual(new Tile(1, 0), House.Snap(0.9f, 0.3f));
        Assert.AreEqual(new Tile(0, -1), House.Snap(0.2f, -0.8f));
    }

    [Test] public void SameSeedSameNumbers()
    {
        var a = new Rng(42); var b = new Rng(42);
        for (int i = 0; i < 100; i++) Assert.AreEqual(a.Next(), b.Next());
    }
}
