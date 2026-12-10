// Onboarding reads (ch12, step 3 of the Home 1 slice): what the views draw to teach "stand between them and her".
// Pure reads of the sim, never writes, so a view can call them every frame and bots can use the same answers.
namespace Sleepwalker.Rules
{
    public readonly struct Threat
    {
        public readonly long FromX, FromY;   // the attacker, µm
        public readonly bool Locked;         // its line on her can't change any more
        public readonly Cell? Lands;         // where she ends up if it lands (only once locked)
        public Threat(long x, long y, bool locked, Cell? lands) { FromX = x; FromY = y; Locked = locked; Lands = lands; }
    }

    public static class Teach
    {
        public const long GuardOffsetUm = 800_000;

        /// <summary>The shove winding up on her right now, if any (at most one line on her is locked at a time).</summary>
        public static Threat? OnHer(NightSim sim)
        {
            var e = sim.Enemies; if (e == null) return null;
            foreach (var u in e.Unsent)
                if (u.Busy && !u.OnTheo) return new Threat(u.X, u.Y, u.Locked, u.Locked ? Land(sim, u.LockDx, u.LockDy, 1) : null);
            foreach (var w in e.Wardrobes)
                if (w.Busy) return new Threat(w.X, w.Y, w.Locked, w.Locked ? Land(sim, w.LockDx, w.LockDy, w.Current.Steps) : null);
            var b = e.Boss;
            if (b != null && b.Busy) return new Threat(b.FromX, b.FromY, b.Locked, b.Locked ? Land(sim, b.LockDx, b.LockDy, b.Current.Steps) : null);
            foreach (var n in e.Nibs)
                if (n.Busy) { var p = n.Line.Push; return new Threat(n.X, n.Y, true, Land(sim, p.dx, p.dy, 1)); }
            return null;
        }

        /// <summary>The cell a push along (dx, dy) would leave her on, by the same forecast the core resolves with.</summary>
        public static Cell? Land(NightSim sim, long dx, long dy, int steps)
        {
            var r = sim.Forecast(Fix.Snap8(dx, dy), steps, System.Math.Abs(dx) >= System.Math.Abs(dy));
            return r.Path.Count > 0 ? r.Path[r.Path.Count - 1] : (Cell?)null;
        }

        /// <summary>Where Theo should stand: a step out from her toward whatever hunts her (the winding-up one first).</summary>
        public static (long x, long y)? GuardSpot(NightSim sim)
        {
            long wx = DreamerSim.Centre(sim.Sleeper.At.X), wy = DreamerSim.Centre(sim.Sleeper.At.Y);
            long tx, ty;
            var t = OnHer(sim);
            if (t != null) { tx = t.Value.FromX; ty = t.Value.FromY; }
            else
            {
                Unsent best = null; long bd = long.MaxValue;
                foreach (var u in sim.Enemies?.Unsent ?? new System.Collections.Generic.List<Unsent>())
                    if (u.State == UnsentState.Pursue) { long d = EnemyBrains.Dist2(u.X, u.Y, wx, wy); if (d < bd) { bd = d; best = u; } }
                if (best == null) return null;
                tx = best.X; ty = best.Y;
            }
            long dx = (tx - wx) / 1000, dy = (ty - wy) / 1000, d0 = Fix.Isqrt(dx * dx + dy * dy);
            if (d0 == 0) return null;
            return (wx + dx * GuardOffsetUm / d0, wy + dy * GuardOffsetUm / d0);
        }
    }
}
