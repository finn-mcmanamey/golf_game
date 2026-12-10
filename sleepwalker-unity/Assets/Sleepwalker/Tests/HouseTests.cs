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

    // playtest 2026-12-10: a 3-step Wardrobe slam from the loft bed slid her (1,1)->(1,4) down the wall, because the
    // first step's direction was repeated. The bodyguard drag follows her drift path, so it reaches the stairs.
    [Test] public void ADragFollowsTheDriftPathRoundCorners()
    {
        var straight = Fresh(House.LoftBed);
        straight.Push(new Tile(0, 1), 3);
        Assert.AreEqual(new Tile(1, 4), straight.Body, "the old straight push, for contrast");

        var h = Fresh(House.LoftBed);
        h.Drag(3, new Tile(0, 1));
        Assert.AreEqual(Outcome.Hazard, h.Outcome);
        Assert.AreEqual(Hazard.Stairs, h.HitHazard);
    }

    [Test] public void ADragStopsOnARug()
    {
        var prep = new Prep(); prep.Rugs.Add(new Tile(1, 2)); prep.Rugs.Add(new Tile(2, 1));
        var h = new House(prep, House.LoftBed);
        h.Drag(3, new Tile(0, 1));
        Assert.AreEqual(Outcome.None, h.Outcome);
        Assert.AreEqual(1, h.Pushes, "one step onto the rug, then it holds");
    }

    [Test] public void StairsEndTheNight()
    {
        var h = Fresh(new Tile(1, 2));
        h.Push(new Tile(1, 0), 3); // (2,2) then the stairs at (3,2)
        Assert.AreEqual(Outcome.Hazard, h.Outcome);
        Assert.AreEqual(Hazard.Stairs, h.HitHazard);
    }

    [Test] public void AGraceCatchesTheBodyAtTheEdgeOnlyOnce()
    {
        var h = Fresh(new Tile(1, 2));
        h.Graces = 1;
        var seen = new System.Collections.Generic.List<string>(); h.BodyMoved += (_, why) => seen.Add(why);
        h.Push(new Tile(1, 0), 3); // (2,2), then caught before the stairs and pulled back toward bed
        Assert.Contains("caught", seen);
        Assert.IsTrue(h.Body.Equals(new Tile(1, 2)) || h.Body.Equals(new Tile(2, 1)), "pulled one step back toward the loft bed, got " + h.Body);
        Assert.AreEqual(Outcome.None, h.Outcome);
        Assert.AreEqual(0, h.Graces);
        h.Body = new Tile(2, 2);
        h.Push(new Tile(1, 0), 1); // no grace left
        Assert.AreEqual(Outcome.Hazard, h.Outcome);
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
        Assert.AreEqual(new Tile(1, 0), PushRules.Snap4(900, 300));
        Assert.AreEqual(new Tile(0, -1), PushRules.Snap4(200, -800));
    }

    [Test] public void NearestHazardCountsSteps()
    {
        var h = Fresh(new Tile(1, 2));
        Assert.AreEqual((Hazard.Stairs, 2), h.NearestHazard()); // (2,2) then the stairs at (3,2)
    }

    [Test] public void FirstNightStartsWithOneMiteAndTeachesBeforeTheLodger()
    {
        var waves = NightPlan.For(1, 75);
        Assert.AreEqual(Foe.Mite, waves[0].Foe);
        Assert.AreEqual(1, waves[0].Count);
        var lodger = waves.Find(w => w.Foe == Foe.Lodger);
        Assert.Greater(lodger.Tick, Clock.Ticks(40), "the Lodger waits until Mites have been learned");
        Assert.IsTrue(waves.TrueForAll(w => w.Tick < Clock.Ticks(75)));
        for (int i = 1; i < waves.Count; i++) Assert.LessOrEqual(waves[i - 1].Tick, waves[i].Tick);
    }

    [Test] public void LaterNightsAreHarder()
    {
        int Count(int night) { int n = 0; foreach (var w in NightPlan.For(night, 75)) n += w.Count; return n; }
        Assert.Greater(Count(2), Count(1));
        Assert.Greater(Count(3), Count(2), "every night after the second keeps ramping");
        Assert.Greater(Count(6), Count(4));
        var late = NightPlan.For(50, 75); // the ramp levels off instead of growing forever
        Assert.IsTrue(late.TrueForAll(w => w.Count <= 5 && w.Tick < Clock.Ticks(75)));
        Assert.Less(Count(50), 80);
    }

    [Test] public void SameSeedSameNumbers()
    {
        var a = new Rng(42); var b = new Rng(42);
        for (int i = 0; i < 100; i++) Assert.AreEqual(a.NextU32(), b.NextU32());
    }
}
