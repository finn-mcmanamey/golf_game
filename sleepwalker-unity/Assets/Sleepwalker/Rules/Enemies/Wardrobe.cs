// N12: the Wardrobe under the bodyguard rule (pack ch05 §3 Home 1 #3). Micrometres and ticks.
// Fixated: it always walks at her (1.3 m/s) and hits never turn it. Close to her (under 1.2 m) it shoves its door:
// 0.50 s, 1 step AWAY. With her inside its 1.8 m ring it slams: 0.90 s, 3 steps RADIAL from its centre through her,
// and 16 Nerve to Theo if he is inside the ring too. A parry from inside the ring lands the slam on no one.
// Two swings in a wind-up stagger it and cancel the slam (stands in for ch05's heavy swing until heavies exist).
// It never attacks on nights 1 and 2: it is only heard and glimpsed there.
namespace Sleepwalker.Rules
{
    public sealed class Wardrobe
    {
        public const long SpeedUmPerTick = 21_667, RingUm = 1_800_000, ShoveUm = 1_200_000, StopUm = 1_000_000;
        public const int Hp0 = 6, CancelHits = 2, RecoverTicks = 72, FirstNight = 3;
        static readonly AttackData Slam = Attacks.Home1[2], Door = Attacks.Home1[3];

        public long X, Y;
        public int Hp = Hp0, WindupStart, Windup, HitsInWindup, RecoverUntil, Token = -1;
        public bool Busy, Locked, Dead;
        public AttackData Current;
        public long LockDx, LockDy;

        public Wardrobe(Cell at) { X = DreamerSim.Centre(at.X); Y = DreamerSim.Centre(at.Y); }

        public void Step(NightSim sim, EnemyBrains e, long wx, long wy)
        {
            if (Dead || e.Night < FirstNight) return; // nights 1-2: DORMANT / LURK, heard and glimpsed only
            if (Busy) { WindUp(sim, e, wx, wy); return; }
            if (sim.Tick < RecoverUntil) return;
            long d2 = EnemyBrains.Dist2(X, Y, wx, wy);
            if (d2 > StopUm * StopUm) Walk(wx, wy);
            if (d2 > RingUm * RingUm) return;
            var a = d2 < ShoveUm * ShoveUm ? Door : Slam;
            if (!e.Budget.Allows(sim.Tick, a.Steps) || e.LockedOnHer(null)) return;
            int token = e.Pool.Take(sim.Tick, a.Heavy);
            if (token < 0) return;
            Token = token; Current = a; Busy = true; Locked = false; HitsInWindup = 0; WindupStart = sim.Tick;
            Windup = Attacks.Windup(a, e.TeleMult, e.Seen++);
            e.Budget.Spend(sim.Tick, a.Steps);
            sim.Events.Add(new SimEvent(EventKind.Telegraph, sim.Tick, sim.Sleeper.At, default, -1));
        }

        void WindUp(NightSim sim, EnemyBrains e, long wx, long wy)
        {
            int age = sim.Tick - WindupStart;
            if (!Locked && age >= Attacks.LockTick(Windup))
            {
                if (e.LockedOnHer(null)) { Windup++; return; } // one locked line on her at a time
                LockDx = wx - X; LockDy = wy - Y; if (LockDx == 0 && LockDy == 0) LockDy = 1; Locked = true;
            }
            if (age < Windup) return;
            var theo = sim.Dreamer; bool landed = true;
            long reach = Current.Heavy ? RingUm : ShoveUm;
            if (Current.Heavy)
            {
                bool theoInside = theo != null && EnemyBrains.Dist2(X, Y, theo.X, theo.Y) <= RingUm * RingUm;
                if (theoInside && theo.TakeHit(sim.Tick, Current.Nerve) == Guard.Parried) landed = false; // a parry from inside: on no one
            }
            else if (theo != null && !theo.ShoveReachesHer(X, Y, X + LockDx, Y + LockDy, sim.Tick, Current.Nerve)) landed = false;
            if (landed && EnemyBrains.Dist2(X, Y, wx, wy) <= reach * reach) sim.PushFromDream(LockDx, LockDy, Current.Steps, Current.Heavy);
            else e.Budget.Refund(WindupStart, Current.Steps);
            End(sim.Tick, e);
        }

        void End(int tick, EnemyBrains e)
        {
            e.Pool.Give(Token, tick, Current.Heavy); Token = -1; Busy = false; Locked = false; RecoverUntil = tick + RecoverTicks;
        }

        /// <summary>A swing connected. Two in one wind-up stagger it and cancel the attack; six kill it.</summary>
        public void Hit(NightSim sim, EnemyBrains e)
        {
            if (Dead) return;
            if (--Hp <= 0) { Dead = true; if (Busy) { e.Budget.Refund(WindupStart, Current.Steps); End(sim.Tick, e); } return; }
            if (Busy && ++HitsInWindup >= CancelHits) { e.Budget.Refund(WindupStart, Current.Steps); End(sim.Tick, e); }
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
