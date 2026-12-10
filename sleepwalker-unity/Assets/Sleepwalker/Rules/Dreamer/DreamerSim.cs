// N09: Theo inside the rules (pack ch02 §3, §12, §14.3). Micrometres and ticks, integers only.
// Under the bodyguard rule (canon ruling 18) a hit on Theo only costs Nerve; it never moves Wren.
// A shove whose line crosses Theo's circle lands on him instead (body-block), unless he is mid-dash.
using System;

namespace Sleepwalker.Rules
{
    public sealed class DreamerSim
    {
        // Dream plane: one house cell (0.8 m) is 1.6 m in the dream (×2 by canon). Positions are in µm.
        public const long CellUm = 1_600_000, RadiusUm = 450_000;
        public const long WalkUmPerTick = 66_667, SprintUmPerTick = 100_000;          // 4.0 and 6.0 m/s
        public const int AccelTicks = 5, StopTicks = 4;                                // full speed in 0.08 s, stop in 0.06 s
        public const long DashUmPerTick = 2_700_000 / Defence.DashTicks;               // 2.7 m in 0.18 s
        public const int SwingCooldown = 23;                                           // 0.38 s
        public const long SwingReachUm = 2_300_000;                                    // the hockey stick: 2.3 m
        public const int NerveMax = 100, LucParry = 50, LucDodge = 25, LucIntercept = 10, LucSwarmKill = 5;

        public long X, Y, Vx, Vy;
        public ushort Yaw;
        public int Nerve = NerveMax;
        public bool Blocking;
        public readonly Defence Defence = new Defence();
        public readonly Lucidity Lucidity = new Lucidity();
        /// <summary>The tick of the last swing (enemy brains read it to resolve hits), or -1.</summary>
        public int SwungAt = -1;
        /// <summary>Lucid was pressed this tick (the sim spends it on Steer).</summary>
        public bool LucidPressed;
        DreamGrid ink; int tick;
        int swingReady, dashLeft; long dashX, dashY; byte lastButtons;

        public DreamerSim(Cell start) { X = Centre(start.X); Y = Centre(start.Y); }

        public static long Centre(int cell) => cell * CellUm + CellUm / 2;
        public Cell HouseCell => new Cell((int)(X / CellUm), (int)(Y / CellUm));

        public void Step(int tick, InputFrame input, HouseMap house, Prep prep, DreamGrid ink = null)
        {
            Yaw = input.Yaw;
            bool pressed(byte b) => (input.Buttons & b) != 0 && (lastButtons & b) == 0;
            Blocking = (input.Buttons & InputFrame.Block) != 0;
            if (pressed(InputFrame.Block)) Defence.PressParry(tick); // a tap of block is the parry
            LucidPressed = pressed(InputFrame.Lucid);
            Defence.Expire(tick);

            var (wx, wy) = Rotate(input.MoveX, input.MoveY, Yaw); // stick in view space → world, ×1024 per 127
            if (pressed(InputFrame.Dash) && Defence.Dash(tick)) StartDash(wx, wy);
            if (pressed(InputFrame.Swing) && tick >= swingReady) { SwungAt = tick; swingReady = tick + SwingCooldown; }

            if (dashLeft > 0) { dashLeft--; Vx = dashX; Vy = dashY; }
            else
            {
                long top = (input.Buttons & InputFrame.Sprint) != 0 ? SprintUmPerTick : WalkUmPerTick;
                long tx = wx * top / (127 * 1024), ty = wy * top / (127 * 1024);
                Vx = Approach(Vx, tx, top); Vy = Approach(Vy, ty, top);
            }
            this.ink = ink; this.tick = tick;
            MoveAxis(house, prep, Vx, 0); MoveAxis(house, prep, 0, Vy);
            lastButtons = input.Buttons;
        }

        void StartDash(long wx, long wy)
        {
            if (wx == 0 && wy == 0) (wx, wy) = Rotate(0, 127, Yaw); // no stick: dash the way he faces
            long len = Fix.Isqrt(wx * wx + wy * wy);
            dashX = wx * DashUmPerTick / len; dashY = wy * DashUmPerTick / len; dashLeft = Defence.DashTicks;
        }

        static long Approach(long v, long target, long top)
        {
            long step = target == 0 ? (top + StopTicks - 1) / StopTicks : (top + AccelTicks - 1) / AccelTicks; // rounded up so the tick counts hold
            return v < target ? Math.Min(v + step, target) : Math.Max(v - step, target);
        }

        /// <summary>Moves along one axis unless his circle would enter a wall or furniture (house walls, scaled ×2).</summary>
        void MoveAxis(HouseMap house, Prep prep, long dx, long dy)
        {
            long nx = X + dx, ny = Y + dy;
            for (int c = 0; c < 4; c++)
            {
                long px = nx + ((c & 1) == 0 ? -RadiusUm : RadiusUm), py = ny + ((c & 2) == 0 ? -RadiusUm : RadiusUm);
                if (px < 0 || py < 0 || house.BlocksBody(new Cell((int)(px / CellUm), (int)(py / CellUm)), prep)) return;
            }
            if (ink != null && ink.BlocksTheo(X / 1000, Y / 1000, nx / 1000, ny / 1000, tick)) return; // Crossings-Out ink is a wall to him
            X = nx; Y = ny;
        }

        /// <summary>A blow aimed at Theo lands on `impact`. Costs Nerve only; never pushes Wren (ruling 18).</summary>
        public Guard TakeHit(int impact, int damage)
        {
            var r = Defence.Judge(impact, damage, Blocking);
            Nerve = Math.Max(0, Nerve - r.Damage);
            if (r.Kind == Guard.Parried) Lucidity.Gain(LucParry);
            if (r.Kind == Guard.Dodged) Lucidity.Gain(LucDodge);
            return r.Kind;
        }

        /// <summary>
        /// A shove from (ax, ay) toward Wren at (bx, by) lands on `impact`. If its line crosses Theo's circle he takes it
        /// (block halves it, parry stops it) and she does not move. Mid-dash i-frames never intercept: the shove goes through.
        /// Returns true if the shove still reaches her.
        /// </summary>
        public bool ShoveReachesHer(long ax, long ay, long bx, long by, int impact, int damage)
        {
            if (Defence.Invulnerable(impact) || !OnSegment(ax, ay, bx, by)) return true;
            TakeHit(impact, damage);
            Lucidity.Gain(LucIntercept);
            return false;
        }

        /// <summary>Does his circle cover the shove's line, between the attacker and her? Worked in mm so squares fit a long.</summary>
        bool OnSegment(long ax, long ay, long bx, long by)
        {
            long x = X / 1000, y = Y / 1000, r = RadiusUm / 1000;
            ax /= 1000; ay /= 1000; bx /= 1000; by /= 1000;
            long rx = bx - ax, ry = by - ay, len2 = rx * rx + ry * ry;
            if (len2 == 0) return false;
            long t = (x - ax) * rx + (y - ay) * ry;            // projection × length
            if (t < 0 || t > len2) return false;                // not between them
            long cross = (x - ax) * ry - (y - ay) * rx;         // distance × length
            return cross * cross <= r * r * len2;
        }

        // Quarter-wave sine ×1024 for a 256-step circle (binary angle >> 8). Generated once; never Math.Sin in rules.
        static readonly short[] Sin64 = { 0, 25, 50, 75, 100, 125, 150, 175, 200, 224, 249, 273, 297, 321, 345, 369, 392, 415, 438,
            460, 483, 505, 526, 548, 569, 590, 610, 630, 650, 669, 688, 706, 724, 742, 759, 775, 792, 807, 822, 837, 851, 865, 878,
            891, 903, 915, 926, 936, 946, 955, 964, 972, 980, 987, 993, 999, 1004, 1009, 1013, 1016, 1019, 1021, 1023, 1024, 1024 };

        public static int Sin(int a256) { a256 &= 255; int q = a256 >> 6, i = a256 & 63;
            return q switch { 0 => Sin64[i], 1 => Sin64[64 - i], 2 => -Sin64[i], _ => -Sin64[64 - i] }; }
        public static int Cos(int a256) => Sin(a256 + 64);

        /// <summary>View-space stick (right, forward) to world (x east, y south... the house's y grows down the text rows).</summary>
        public static (long x, long y) Rotate(int right, int forward, ushort yaw)
        {
            int a = yaw >> 8; long s = Sin(a), c = Cos(a);
            // yaw 0 faces +y (down the rows); right is −x at yaw 0, so the frame stays right-handed like the greybox
            return (forward * s - right * c, forward * c + right * s);
        }

        public void Hash(ref Fnv h) { h.Add((int)(X >> 10)); h.Add((int)(Y >> 10)); h.Add(Nerve); h.Add(Lucidity.Points); }
    }
}
