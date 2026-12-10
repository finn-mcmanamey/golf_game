// N19 (part): a bot for the rules core under the bodyguard rule. It stands between Wren and the nightmare going
// for her and swings when one is in reach. `skill` (0-100) is how often it reacts on a given tick, so a low skill
// is the "sloppy" player the director is tuned for (ch12: 40-75% of its nights should reach dawn).
using Sleepwalker.Rules;
using CoreInput = Sleepwalker.Rules.InputFrame;


namespace Sleepwalker.Bots.Core
{
    public sealed class GuardBot
    {
        public const long GuardOffsetUm = 800_000, SwingAtUm = 2_000_000, CloseEnoughUm = 150_000;
        readonly int skill; readonly SwRng rng;
        CoreInput last;
        public string Name => $"guard{skill}";

        public GuardBot(int skill, int seed) { this.skill = skill; rng = new SwRng(unchecked((uint)(seed * 2654435761u + 17))); }

        public CoreInput Think(NightSim sim)
        {
            if (rng.Range(100) >= skill) return new CoreInput { Yaw = last.Yaw }; // a slow tick: stands still, keeps looking
            var theo = sim.Dreamer;
            long wx = DreamerSim.Centre(sim.Sleeper.At.X), wy = DreamerSim.Centre(sim.Sleeper.At.Y);
            var threat = Threat(sim, wx, wy);
            long tx = threat?.X ?? wx, ty = threat?.Y ?? wy + 1;
            // guard point: a step from her, toward the threat
            long dx = tx - wx, dy = ty - wy, d = Fix.Isqrt((dx / 1000) * (dx / 1000) + (dy / 1000) * (dy / 1000)) * 1000;
            long gx = d > 0 ? wx + dx * GuardOffsetUm / d : wx, gy = d > 0 ? wy + dy * GuardOffsetUm / d : wy + GuardOffsetUm;
            var yaw = threat != null ? Face(threat.X - theo.X, threat.Y - theo.Y) : last.Yaw;
            var input = Stick(gx - theo.X, gy - theo.Y, yaw);
            if (threat != null && EnemyBrains.Dist2(threat.X, threat.Y, theo.X, theo.Y) <= SwingAtUm * SwingAtUm && (last.Buttons & CoreInput.Swing) == 0)
                input.Buttons |= CoreInput.Swing;
            last = input;
            return input;
        }

        /// <summary>The Unsent going for her (pursuing or winding up on her), else the nearest one to her.</summary>
        static Unsent Threat(NightSim sim, long wx, long wy)
        {
            Unsent best = null; long bd = long.MaxValue; bool bestHunts = false;
            foreach (var u in sim.Enemies.Unsent)
            {
                if (!u.Alive) continue;
                bool hunts = u.State == UnsentState.Pursue || (u.Busy && !u.OnTheo);
                long dd = EnemyBrains.Dist2(u.X, u.Y, wx, wy);
                if ((hunts && !bestHunts) || (hunts == bestHunts && dd < bd)) { best = u; bd = dd; bestHunts = hunts; }
            }
            return best;
        }

        /// <summary>The binary angle that best faces (dx, dy): checks all 256 steps, so no atan in the rules.</summary>
        public static ushort Face(long dx, long dy)
        {
            int bestA = 0; long best = long.MinValue; dx /= 1000; dy /= 1000;
            for (int a = 0; a < 256; a++) { long dot = dx * DreamerSim.Sin(a) + dy * DreamerSim.Cos(a); if (dot > best) { best = dot; bestA = a; } }
            return (ushort)(bestA << 8);
        }

        /// <summary>A world move (dx, dy) as a view-space stick for the given yaw (the inverse of DreamerSim.Rotate).</summary>
        static CoreInput Stick(long dx, long dy, ushort yaw)
        {
            var f = new CoreInput { Yaw = yaw };
            dx /= 1000; dy /= 1000;
            long d = Fix.Isqrt(dx * dx + dy * dy);
            if (d * 1000 < CloseEnoughUm) return f;
            int a = yaw >> 8; long s = DreamerSim.Sin(a), c = DreamerSim.Cos(a);
            long fwd = (dx * s + dy * c) * 127 / (d * 1024), right = (-dx * c + dy * s) * 127 / (d * 1024);
            f.MoveX = (sbyte)System.Math.Max(-127, System.Math.Min(127, right));
            f.MoveY = (sbyte)System.Math.Max(-127, System.Math.Min(127, fwd));
            return f;
        }
    }
}

namespace Sleepwalker.Bots.Core
{
    /// <summary>Plays whole seeded nights of a home with a GuardBot and tallies how they end (the N19 balance table).</summary>
    public static class CoreRunner
    {
        public static global::Sleepwalker.Rules.Outcome Night(HomeData home, int night, int seed, int skill)
        {
            var r = NightRunner.ForHome(home, night, seed);
            var bot = new GuardBot(skill, seed);
            int end = r.Sim.Night.Hours * r.Sim.Night.HourTicks + 1;
            while (r.Sim.Outcome == global::Sleepwalker.Rules.Outcome.None && r.Sim.Tick < end) r.Pump(1, () => bot.Think(r.Sim), null);
            return r.Sim.Outcome;
        }

        /// <summary>One markdown row: skill, then "dawns/seeds" and the losses by cause for each night.</summary>
        public static string Table(HomeData home, int seeds, int[] skills)
        {
            var sb = new System.Text.StringBuilder("| bot | " + string.Join(" | ", Nights(home)) + " |\n|---|" + new string('-', 0));
            foreach (var _ in home.Nights) sb.Append("---|");
            sb.Append('\n');
            foreach (var skill in skills)
            {
                sb.Append($"| guard{skill} |");
                for (int n = 1; n <= home.Nights.Length; n++)
                {
                    int dawn = 0, hazard = 0, woke = 0;
                    for (int s = 1; s <= seeds; s++)
                        switch (Night(home, n, s, skill)) { case global::Sleepwalker.Rules.Outcome.Dawn: dawn++; break; case global::Sleepwalker.Rules.Outcome.Hazard: hazard++; break; default: woke++; break; }
                    sb.Append($" {dawn}/{seeds} (fell {hazard}, woke {woke}) |");
                }
                sb.Append('\n');
            }
            return sb.ToString();
        }

        static System.Collections.Generic.IEnumerable<string> Nights(HomeData home) { foreach (var n in home.Nights) yield return $"night {n.Night}"; }
    }
}
