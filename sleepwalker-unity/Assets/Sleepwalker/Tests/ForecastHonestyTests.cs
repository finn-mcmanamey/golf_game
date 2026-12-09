// Pack T05: once an enemy's push locks (0.15 s before impact), moving can't change where the Sleeper goes,
// and the forecast and the blow read the same direction. Tells are amber, not red.
using NUnit.Framework;
using Sleepwalker;
using UnityEngine;
using Grid = Sleepwalker.Grid;

public class ForecastHonestyTests
{
    [Test] public void ALockedPushIgnoresWhereYouMoveAfterwards()
    {
        var go = new GameObject("Wardrobe");
        try
        {
            var n = go.AddComponent<Nightmare>(); n.kind = Nightmare.Kind.Wardrobe;
            var rng = new Rng(50);
            for (int i = 0; i < 50; i++)
            {
                var atLock = new Vector3(rng.Range(9) - 4, 0, rng.Range(9) - 4);
                if (atLock == Vector3.zero) atLock = Vector3.right;
                n.LockNow(atLock);
                var shown = Grid.Dir(n.Travel(atLock));                         // what the ring shows at the lock
                var movedTo = atLock + new Vector3(rng.Range(7) - 3, 0, rng.Range(7) - 3); // Theo dodges after the lock
                Assert.AreEqual(shown, Grid.Dir(n.Travel(movedTo)), $"hit {i}");
                Assert.IsTrue(n.Locked);
            }
        }
        finally { Object.DestroyImmediate(go); }
    }

    [Test] public void BeforeTheLockTheForecastFollowsYou()
    {
        var go = new GameObject("Wardrobe");
        try
        {
            var n = go.AddComponent<Nightmare>(); n.kind = Nightmare.Kind.Wardrobe;
            Assert.IsFalse(n.Locked);
            Assert.AreEqual(new Tile(1, 0), Grid.Dir(n.Travel(new Vector3(3, 0, 0))));
            Assert.AreNotEqual(new Tile(1, 0), Grid.Dir(n.Travel(new Vector3(-3, 0, 0))));
        }
        finally { Object.DestroyImmediate(go); }
    }

    [Test] public void TheLockIsNineTicksAndTheTellIsAmber()
    {
        Assert.AreEqual(9, Mathf.RoundToInt(Nightmare.LockLead * Clock.TicksPerSecond));
        Assert.AreEqual("FFA23A", ColorUtility.ToHtmlStringRGB(Palette.Tell));
    }
}
