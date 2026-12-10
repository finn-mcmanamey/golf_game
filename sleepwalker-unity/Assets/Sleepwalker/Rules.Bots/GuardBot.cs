// N19 (part): a bot for the rules core under the bodyguard rule. It stands between Wren and the nightmare going
// for her and swings when one is in reach. `skill` (0-100) sets how late it reacts (a fresh look every 1-31 ticks)
// and how far its aim strays, so a low skill is the "sloppy" player the director is tuned for (ch12: 40-75% of its
// nights should reach dawn). Skill 0 never acts.
using Sleepwalker.Rules;
using CoreInput = Sleepwalker.Rules.InputFrame;


namespace Sleepwalker.Bots.Core
{
    public sealed class GuardBot
    {
        public const long GuardOffsetUm = 800_000, SwingAtUm = 2_200_000, CloseEnoughUm = 150_000;
        readonly int skill; readonly SwRng rng;
        CoreInput last, plan; int nextLook;
        public string Name => $"guard{skill}";

        public GuardBot(int skill, int seed) { this.skill = skill; rng = new SwRng(unchecked((uint)(seed * 2654435761u + 17))); }

        public CoreInput Think(NightSim sim)
        {
            if (skill <= 0) return default;
            if (sim.Tick < nextLook) { last = plan; plan.Buttons = 0; return last; } // still acting on its last look
            nextLook = sim.Tick + 1 + (100 - skill) * 30 / 100;
            var theo = sim.Dreamer;
            long wx = DreamerSim.Centre(sim.Sleeper.At.X), wy = DreamerSim.Centre(sim.Sleeper.At.Y);
            var threat = Threat(sim, wx, wy);
            long tx = threat?.X ?? wx, ty = threat?.Y ?? wy + 1;
            // guard point: out from her toward the threat (meet them away from the bed), never more than 1.6 m out
            long dx = tx - wx, dy = ty - wy, d = Fix.Isqrt((dx / 1000) * (dx / 1000) + (dy / 1000) * (dy / 1000)) * 1000;
            long off = System.Math.Max(GuardOffsetUm, System.Math.Min(1_600_000, d - 1_500_000));
            long gx = d > 0 ? wx + dx * off / d : wx, gy = d > 0 ? wy + dy * off / d : wy + off;
            int stray = (100 - skill) / 3;
            var near = Nearest(sim, theo.X, theo.Y); // anything in reach gets swung at first, the way a person would
            bool inReach = near != null && EnemyBrains.Dist2(near.X, near.Y, theo.X, theo.Y) <= SwingAtUm * SwingAtUm;
            long ax = inReach ? near.X : threat?.X ?? 0, ay = inReach ? near.Y : threat?.Y ?? 0; bool aiming = inReach || threat != null;
            foreach (var n in sim.Enemies.Nibs) // swing a nib that comes close; Steer undoes the steps its lines cost her
            {
                if (n.Dead) continue;
                if (EnemyBrains.Dist2(n.X, n.Y, theo.X, theo.Y) <= SwingAtUm * SwingAtUm) { ax = n.X; ay = n.Y; aiming = inReach = true; }
            }
            foreach (var w in sim.Enemies.Wardrobes) // a winding-up Wardrobe in reach comes first: two hits cancel the slam
                if (!w.Dead && w.Busy && EnemyBrains.Dist2(w.X, w.Y, theo.X, theo.Y) <= 2_600_000L * 2_600_000L) { ax = w.X; ay = w.Y; aiming = inReach = true; gx = w.X; gy = w.Y; }
            var b = sim.Enemies.Boss; // B1: block its sweeps and hangers, chop its heavy wind-ups, hit it when nothing else is near
            if (b != null && !b.Done && b.Phase != BossPhase.Breath)
            {
                bool bossReach = EnemyBrains.Dist2(b.X, b.Y, theo.X, theo.Y) <= 3_000_000L * 3_000_000L;
                if (b.Busy && !b.Current.Heavy) { long ox = b.FromX - wx, oy = b.FromY - wy, od = Fix.Isqrt((ox / 1000) * (ox / 1000) + (oy / 1000) * (oy / 1000)) * 1000; if (od > 0) { gx = wx + ox * GuardOffsetUm / od; gy = wy + oy * GuardOffsetUm / od; } }
                else if (b.Busy || b.PanelOpen || !inReach) { gx = (wx + b.X) / 2; gy = (wy + b.Y) / 2; if (bossReach) { ax = b.X; ay = b.Y; aiming = inReach = true; } }
            }
            var yaw = aiming ? (ushort)(Face(ax - theo.X, ay - theo.Y) + ((rng.Range(2 * stray + 1) - stray) << 8)) : last.Yaw;
            var input = Stick(gx - theo.X, gy - theo.Y, yaw);
            if (inReach && (last.Buttons & CoreInput.Swing) == 0) input.Buttons |= CoreInput.Swing;
            if (ParryDue(sim) && rng.Range(100) < skill) input.Buttons |= CoreInput.Block; // a tap of block on the beat
            if (sim.Sleeper.At != sim.Bed && theo.Lucidity.CanSteer(sim.Tick)) input.Buttons |= CoreInput.Lucid; // walk her home
            last = plan = input;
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

        static Unsent Nearest(NightSim sim, long x, long y)
        {
            Unsent best = null; long bd = long.MaxValue;
            foreach (var u in sim.Enemies.Unsent) { if (!u.Alive) continue; long d = EnemyBrains.Dist2(u.X, u.Y, x, y); if (d < bd) { bd = d; best = u; } }
            return best;
        }

        /// <summary>Is a blow aimed at Theo, or at her through him, due to land in the parry window?</summary>
        static bool ParryDue(NightSim sim)
        {
            foreach (var u in sim.Enemies.Unsent)
            {
                if (!u.Busy) continue;
                int left = u.WindupStart + u.Windup - sim.Tick;
                if (left >= 1 && left <= 10) return true;
            }
            var b = sim.Enemies.Boss;
            if (b != null && b.Busy && b.Current.Heavy) { int left = b.WindupStart + b.Windup - sim.Tick; if (left >= 1 && left <= 10) return true; }
            return false;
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
            int end = (r.Sim.Night.Hours + 2) * r.Sim.Night.HourTicks + 1; // a boss hour may run on past dawn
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
                    int dawn = 0, hazard = 0, woke = 0, panic = 0;
                    for (int s = 1; s <= seeds; s++)
                        switch (Night(home, n, s, skill)) { case global::Sleepwalker.Rules.Outcome.Dawn: dawn++; break; case global::Sleepwalker.Rules.Outcome.Hazard: hazard++; break; case global::Sleepwalker.Rules.Outcome.Panic: panic++; break; default: woke++; break; }
                    sb.Append($" {dawn}/{seeds} (fell {hazard}, woke {woke}, nerve {panic}) |");
                }
                sb.Append('\n');
            }
            return sb.ToString();
        }

        static System.Collections.Generic.IEnumerable<string> Nights(HomeData home) { foreach (var n in home.Nights) yield return $"night {n.Night}"; }
    }
}
