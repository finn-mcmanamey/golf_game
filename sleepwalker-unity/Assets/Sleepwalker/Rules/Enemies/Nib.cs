// N13: a Crossing-Out under the bodyguard rule (pack ch05 §3 Home 1 #2, ch02 §6.1 Sweep, WORLD). Micrometres for
// bodies, millimetres for ink (DreamGrid). The nib seeks her at 2.0 m/s; from 5 m it inks a 4 m line through her,
// across its own approach, then fires it 0.60 s later: she is pushed 1 step along the way it was drawn (toward the
// nearer hazard of the two ways), unless Theo stands on the crossing (8 Nerve, parryable) or a swing rubbed it out
// there. Lines are walls for Theo only and last 10 s; killing the nib fades its lines in 2 s. HP 2.
namespace Sleepwalker.Rules
{
    public sealed class Nib
    {
        public const long SpeedUmPerTick = 33_333, InkFromUm = 5_000_000, HalfLineMm = 2000, CrossingMm = 1000;
        public const int Hp0 = 2;
        /// <summary>Ticks between its strokes (nights.json `nibRestTicks`).</summary>
        public int RestTicks = 600;
        static readonly AttackData Stroke = Attacks.Home1[1];

        public long X, Y;
        public int Hp = Hp0, WindupStart, Windup, RestUntil, Token = -1;
        public bool Busy, Dead;
        public Stroke Line;
        long herMmX, herMmY;

        public Nib(Cell at, int restTicks = 600) { RestTicks = restTicks; X = DreamerSim.Centre(at.X); Y = DreamerSim.Centre(at.Y); }

        public void Step(NightSim sim, EnemyBrains e, long wx, long wy)
        {
            if (Dead) return;
            if (Busy) { Fire(sim, e); return; }
            long d2 = EnemyBrains.Dist2(X, Y, wx, wy);
            if (d2 > InkFromUm * InkFromUm) { Walk(wx, wy); return; }
            if (sim.Tick < RestUntil || e.LockedOnHer(null) || !e.Budget.Allows(sim.Tick, Stroke.Steps)) return;
            int token = e.Pool.Take(sim.Tick, Stroke.Heavy);
            if (token < 0) return;
            Token = token; Busy = true; WindupStart = sim.Tick; Windup = Attacks.Windup(Stroke, e.TeleMult, e.Seen++);
            e.Budget.Spend(sim.Tick, Stroke.Steps);
            Line = Draw(sim, e, wx, wy);
            sim.Events.Add(new SimEvent(EventKind.Telegraph, sim.Tick, sim.Sleeper.At, default, -2));
        }

        /// <summary>A line through her, across the nib's approach, drawn the way that sends her nearer the red.</summary>
        Stroke Draw(NightSim sim, EnemyBrains e, long wx, long wy)
        {
            herMmX = wx / 1000; herMmY = wy / 1000;
            long ax = herMmX - X / 1000, ay = herMmY - Y / 1000, len = Fix.Isqrt(ax * ax + ay * ay);
            if (len == 0) { ax = 1; len = 1; }
            long px = -ay * HalfLineMm / len, py = ax * HalfLineMm / len; // a quarter turn of the approach, 2 m long
            if (Toward(sim, -px, -py) < Toward(sim, px, py)) { px = -px; py = -py; }
            return e.Ink.Draw(herMmX - px, herMmY - py, herMmX + px, herMmY + py, sim.Tick);
        }

        /// <summary>Steps to the nearest hazard after one push this way (lower is worse for her).</summary>
        static int Toward(NightSim sim, long dx, long dy)
        {
            var dir = Fix.Snap8(dx, dy); var at = sim.Sleeper.At + dir;
            if (sim.House.BlocksBody(at, sim.Prep)) return int.MaxValue;
            int d = DriftPlanner.NearestHazardDistance(sim.House, sim.Prep, at);
            return d < 0 ? int.MaxValue : d;
        }

        void Fire(NightSim sim, EnemyBrains e)
        {
            if (sim.Tick - WindupStart < Windup) return;
            bool inked = Line.Alive(sim.Tick) && InkAtHer();
            var theo = sim.Dreamer; bool onTheo = false;
            if (inked && theo != null && !theo.Defence.Invulnerable(sim.Tick))
            {
                long tx = theo.X / 1000 - herMmX, ty = theo.Y / 1000 - herMmY, r = DreamerSim.RadiusUm / 1000;
                long lx = Line.Bx - Line.Ax, ly = Line.By - Line.Ay, cross = tx * ly - ty * lx;
                onTheo = tx * tx + ty * ty <= CrossingMm * CrossingMm && cross * cross <= r * r * Line.Len * Line.Len;
            }
            if (onTheo) { theo.TakeHit(sim.Tick, Stroke.Nerve); e.Budget.Refund(WindupStart, Stroke.Steps); }
            else if (inked) { var p = Line.Push; sim.PushFromDream(p.dx, p.dy, Stroke.Steps, Stroke.Heavy); }
            else e.Budget.Refund(WindupStart, Stroke.Steps);
            e.Pool.Give(Token, sim.Tick, Stroke.Heavy); Token = -1; Busy = false; RestUntil = sim.Tick + RestTicks;
        }

        /// <summary>Is there still ink where the line crosses her (a swing may have rubbed it out)?</summary>
        bool InkAtHer() => Line.InkAt(Line.Len / 2);

        public void Hit(NightSim sim, EnemyBrains e)
        {
            if (Dead || --Hp > 0) return;
            Dead = true;
            e.Ink.NibKilled(sim.Tick);
            if (Busy) { e.Budget.Refund(WindupStart, Stroke.Steps); e.Pool.Give(Token, sim.Tick, Stroke.Heavy); Token = -1; Busy = false; }
        }

        void Walk(long tx, long ty)
        {
            long dx = tx - X, dy = ty - Y, d = Fix.Isqrt((dx / 1000) * (dx / 1000) + (dy / 1000) * (dy / 1000)) * 1000;
            if (d == 0) return;
            long s = SpeedUmPerTick > d ? d : SpeedUmPerTick;
            X += dx * s / d; Y += dy * s / d;
        }
    }
}
