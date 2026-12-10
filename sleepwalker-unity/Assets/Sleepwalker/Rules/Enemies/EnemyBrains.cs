// N10 + N11: the Unsent as live rules under the bodyguard rule (canon ruling 18, ch02 §6.0). Micrometres and ticks.
// They go for Wren, not Theo. Only `PursuerCap` pursue her at a time (nearest to her first, ties by id); the rest
// loiter 6 m off and fight Theo if he comes within 3 m. Pursuers circle her at 2-4 m and dive from there, 0.25 s
// apart, with only one locked line on her at a time. The line locks 9 ticks before impact; at impact Theo's circle is tested first (body-block), then she is shoved one step AWAY.
// They fly straight (dream things); pathing round furniture is a view concern for now.
using System;
using System.Collections.Generic;

namespace Sleepwalker.Rules
{
    public enum UnsentState { Loiter, Pursue, WindUp, Recover, Dead }

    public sealed class Unsent
    {
        public readonly int Id;
        public long X, Y;
        public UnsentState State = UnsentState.Loiter;
        public bool OnTheo;                 // this wind-up is aimed at Theo, not her
        public int WindupStart, Windup, AggroUntil = -1, RecoverUntil, RestUntil, Token = -1;
        public long LockDx, LockDy; public bool Locked;
        public Unsent(int id, long x, long y) { Id = id; X = x; Y = y; }
        public bool Alive => State != UnsentState.Dead;
        public bool Busy => State == UnsentState.WindUp;
    }

    public sealed class EnemyBrains
    {
        public const long SpeedUmPerTick = 60_000;                     // 3.6 m/s
        public const long LoiterUm = 6_000_000, FightTheoUm = 3_000_000, ReachUm = 1_200_000;
        public const long OrbitUm = 3_000_000, DiveReachUm = 4_000_000;    // circle her bed at 2-4 m; dive from there (ch05)
        public const int AggroTicks = 180, RecoverTicks = 60, Tokens = 3, StaggerTicks = 15;
        /// <summary>After a dive an Unsent rejoins the loiterers for this long before it may hunt her again.</summary>
        public int RestTicks = 240;
        /// <summary>The least time between two dives at her, whoever makes them: the night's pace (nights.json). Never under the 0.25 s stagger.</summary>
        public int DiveGapTicks = StaggerTicks;
        public const int SwingArcCos = 657;                            // cos 50° ×1024: the stick's 100° arc

        public readonly List<Unsent> Unsent = new List<Unsent>();
        public readonly List<Wardrobe> Wardrobes = new List<Wardrobe>();
        public readonly List<Nib> Nibs = new List<Nib>();
        /// <summary>The home's boss on its last night (B1), or null.</summary>
        public BottomlessWardrobe Boss;
        /// <summary>Crossings-Out ink: walls for Theo only (N13).</summary>
        public readonly DreamGrid Ink = new DreamGrid();
        /// <summary>Which night of the home (the Wardrobe only attacks from night 3).</summary>
        public int Night = 1;
        public readonly TokenPool Pool = new TokenPool(Tokens);
        public readonly PushBudget Budget = new PushBudget();
        public int PursuerCap = 1, TeleMult = 1000, Seen;
        int nextId;

        static readonly AttackData Dive = Attacks.Home1[0];

        /// <summary>True while any shove's line is locked: drift waits so the forecast stays true (ch02 §14.4).</summary>
        public bool AnyLocked => LockedOnHer(null);

        public Unsent Spawn(Cell at) { var u = new Unsent(nextId++, DreamerSim.Centre(at.X), DreamerSim.Centre(at.Y)); Unsent.Add(u); return u; }

        public void Step(NightSim sim)
        {
            int tick = sim.Tick; var theo = sim.Dreamer;
            long wx = DreamerSim.Centre(sim.Sleeper.At.X), wy = DreamerSim.Centre(sim.Sleeper.At.Y);
            if (theo != null && theo.SwungAt == tick) Swing(sim, theo);
            ChoosePursuers(tick, wx, wy);
            foreach (var w in Wardrobes) w.Step(sim, this, wx, wy);
            foreach (var n in Nibs) n.Step(sim, this, wx, wy);
            Boss?.Step(sim, this, wx, wy);
            foreach (var u in Unsent)
            {
                if (!u.Alive) continue;
                if (u.State == UnsentState.WindUp) { WindUp(sim, u, wx, wy); continue; }
                if (u.State == UnsentState.Recover) { if (tick >= u.RecoverUntil) u.State = UnsentState.Loiter; else Move(u, wx, wy, -SpeedUmPerTick / 2); continue; }
                bool nearTheo = theo != null && Dist2(u.X, u.Y, theo.X, theo.Y) <= FightTheoUm * FightTheoUm;
                if (theo != null && (tick < u.AggroUntil || (u.State == UnsentState.Loiter && nearTheo)))
                    Approach(sim, u, theo.X, theo.Y, onTheo: true);
                else if (u.State == UnsentState.Pursue) Circle(sim, u, wx, wy);
                else Hover(u, wx, wy);
            }
        }

        void ChoosePursuers(int tick, long wx, long wy)
        {
            int n = 0;
            foreach (var u in Unsent) if (u.Alive && (u.State == UnsentState.Pursue || (u.Busy && !u.OnTheo))) n++;
            while (n < PursuerCap)
            {
                Unsent best = null; long bd = long.MaxValue;
                foreach (var u in Unsent)
                {
                    if (u.State != UnsentState.Loiter || tick < u.AggroUntil || tick < u.RestUntil) continue;
                    long d = Dist2(u.X, u.Y, wx, wy);
                    if (d < bd) { bd = d; best = u; } // list is in id order, so ties keep the lower id
                }
                if (best == null) break;
                best.State = UnsentState.Pursue; n++;
            }
        }

        void Approach(NightSim sim, Unsent u, long tx, long ty, bool onTheo)
        {
            if (Dist2(u.X, u.Y, tx, ty) > ReachUm * ReachUm) { Move(u, tx, ty, SpeedUmPerTick); return; }
            int token = Pool.Take(sim.Tick, Dive.Heavy);
            if (token < 0) return;
            u.Token = token; u.OnTheo = onTheo; u.State = UnsentState.WindUp; u.WindupStart = sim.Tick; u.Locked = false;
            u.Windup = Attacks.Windup(Dive, TeleMult, Seen++);
            if (!onTheo) Budget.Spend(sim.Tick, Dive.Steps);
            sim.Events.Add(new SimEvent(EventKind.Telegraph, sim.Tick, sim.Sleeper.At, default, u.Id));
        }

        /// <summary>A pursuer flies to 3 m from her and circles; with a token, and 0.25 s after the last dive began, it winds up.</summary>
        void Circle(NightSim sim, Unsent u, long wx, long wy)
        {
            long d2 = Dist2(u.X, u.Y, wx, wy);
            if (d2 > DiveReachUm * DiveReachUm) { Move(u, wx, wy, SpeedUmPerTick); return; }
            if (d2 < (OrbitUm - 1_000_000) * (OrbitUm - 1_000_000)) Move(u, wx, wy, -SpeedUmPerTick);
            else { long dx = u.X - wx, dy = u.Y - wy; Move(u, u.X - dy, u.Y + dx, SpeedUmPerTick); } // a quarter turn: circle
            if (sim.Tick < lastDiveStart + DiveGapTicks || !Budget.Allows(sim.Tick, Dive.Steps)) return;
            int token = Pool.Take(sim.Tick, Dive.Heavy);
            if (token < 0) return;
            u.Token = token; u.OnTheo = false; u.State = UnsentState.WindUp; u.WindupStart = sim.Tick; u.Locked = false;
            u.Windup = Attacks.Windup(Dive, TeleMult, Seen++); lastDiveStart = sim.Tick;
            Budget.Spend(sim.Tick, Dive.Steps);
            sim.Events.Add(new SimEvent(EventKind.Telegraph, sim.Tick, sim.Sleeper.At, default, u.Id));
        }

        int lastDiveStart = int.MinValue / 2;
        /// <summary>Is any shove's line on her locked (other than `except`'s)?</summary>
        public bool LockedOnHer(Unsent except, BottomlessWardrobe exceptBoss = null)
        {
            if (Boss != null && Boss != exceptBoss && Boss.Busy && Boss.Locked) return true;
            foreach (var o in Unsent) if (o != except && o.Busy && o.Locked && !o.OnTheo) return true;
            foreach (var w in Wardrobes) if (w.Busy && w.Locked) return true;
            foreach (var n in Nibs) if (n.Busy) return true; // a stroke is locked from the moment it is inked
            return false;
        }

        void WindUp(NightSim sim, Unsent u, long wx, long wy)
        {
            var theo = sim.Dreamer; int age = sim.Tick - u.WindupStart;
            long tx = u.OnTheo ? theo.X : wx, ty = u.OnTheo ? theo.Y : wy;
            if (!u.Locked && age >= Attacks.LockTick(u.Windup))
            {
                if (!u.OnTheo && LockedOnHer(u)) { u.Windup++; return; } // one locked line on her at a time: hold the fold a tick
                u.LockDx = tx - u.X; u.LockDy = ty - u.Y; u.Locked = true;
            }
            if (age < u.Windup) return;
            if (u.OnTheo) theo.TakeHit(sim.Tick, Dive.Nerve);
            else if (theo == null || theo.ShoveReachesHer(u.X, u.Y, u.X + u.LockDx, u.Y + u.LockDy, sim.Tick, Dive.Nerve))
                sim.PushFromDream(u.LockDx, u.LockDy, Dive.Steps, Dive.Heavy);
            else { u.AggroUntil = sim.Tick + AggroTicks; Budget.Refund(u.WindupStart, Dive.Steps); } // he took it: it turns on him
            Release(sim.Tick, u); u.State = UnsentState.Recover; u.RecoverUntil = sim.Tick + RecoverTicks; u.RestUntil = sim.Tick + RestTicks;
        }

        void Release(int tick, Unsent u) { Pool.Give(u.Token, tick, Dive.Heavy); u.Token = -1; }

        /// <summary>The hockey stick: kills every Unsent within 2.3 m and 50° either side of where he faces (HP 1).</summary>
        void Swing(NightSim sim, DreamerSim theo)
        {
            var (fx, fy) = DreamerSim.Rotate(0, 127, theo.Yaw);
            long fl = Fix.Isqrt(fx * fx + fy * fy);
            foreach (var u in Unsent)
            {
                if (!u.Alive) continue;
                long dx = u.X - theo.X, dy = u.Y - theo.Y, d = Fix.Isqrt(dx * dx + dy * dy);
                if (d > DreamerSim.SwingReachUm) continue;
                if (d > 0 && (dx / 1000 * fx + dy / 1000 * fy) * 1024 < SwingArcCos * (d / 1000) * fl) continue; // outside the arc
                if (u.Token >= 0) { if (!u.OnTheo) Budget.Refund(u.WindupStart, Dive.Steps); Release(sim.Tick, u); }
                u.State = UnsentState.Dead; theo.Lucidity.Gain(DreamerSim.LucSwarmKill);
                sim.Events.Add(new SimEvent(EventKind.Hit, sim.Tick, theo.HouseCell, default, u.Id));
            }
            foreach (var n in Nibs)
                if (!n.Dead && InArc(theo, fx, fy, fl, n.X, n.Y)) { n.Hit(sim, this); sim.Events.Add(new SimEvent(EventKind.Hit, sim.Tick, theo.HouseCell, default, -2)); }
            // the stick lands 1.5 m ahead: it rubs out 1 m of any ink there
            Ink.Swing(theo.X / 1000 + fx * 1500 / fl, theo.Y / 1000 + fy * 1500 / fl, sim.Tick);
            foreach (var w in Wardrobes)
                if (!w.Dead && InArc(theo, fx, fy, fl, w.X, w.Y)) { w.Hit(sim, this); sim.Events.Add(new SimEvent(EventKind.Hit, sim.Tick, theo.HouseCell, default, -1)); }
            if (Boss != null && !Boss.Done && InArc(theo, fx, fy, fl, Boss.X, Boss.Y, BottomlessWardrobe.ReachExtraUm)) { Boss.Hit(sim); sim.Events.Add(new SimEvent(EventKind.Hit, sim.Tick, theo.HouseCell, default, -3)); }
        }

        static bool InArc(DreamerSim theo, long fx, long fy, long fl, long x, long y, long extra = 400_000)
        {
            long dx = x - theo.X, dy = y - theo.Y, d = Fix.Isqrt((dx / 1000) * (dx / 1000) + (dy / 1000) * (dy / 1000)) * 1000;
            if (d > DreamerSim.SwingReachUm + extra) return false; // the Wardrobe is big: reach its near face
            return d == 0 || (dx / 1000 * fx + dy / 1000 * fy) * 1024 >= SwingArcCos * (d / 1000) * fl;
        }

        /// <summary>Loiterers hold a ring about 6 m from her.</summary>
        void Hover(Unsent u, long wx, long wy)
        {
            long d2 = Dist2(u.X, u.Y, wx, wy), lo = LoiterUm - 500_000, hi = LoiterUm + 500_000;
            if (d2 > hi * hi) Move(u, wx, wy, SpeedUmPerTick);
            else if (d2 < lo * lo) Move(u, wx, wy, -SpeedUmPerTick);
        }

        static void Move(Unsent u, long tx, long ty, long speed)
        {
            long dx = tx - u.X, dy = ty - u.Y, d = Fix.Isqrt(dx * dx + dy * dy);
            if (d == 0) return;
            if (speed > d) speed = d;
            u.X += dx * speed / d; u.Y += dy * speed / d;
        }

        public static long Dist2(long ax, long ay, long bx, long by) { long dx = (ax - bx) / 1000, dy = (ay - by) / 1000; return (dx * dx + dy * dy) * 1_000_000; }

        public void Hash(ref Fnv h)
        {
            foreach (var u in Unsent) { h.Add(u.Id); h.Add((int)u.State); h.Add((int)(u.X >> 10)); h.Add((int)(u.Y >> 10)); }
            foreach (var w in Wardrobes) { h.Add(w.Hp); h.Add((int)(w.X >> 10)); h.Add((int)(w.Y >> 10)); h.Add(w.Busy ? 1 : 0); }
            Boss?.Hash(ref h);
            foreach (var n in Nibs) { h.Add(n.Hp); h.Add((int)(n.X >> 10)); h.Add((int)(n.Y >> 10)); h.Add(n.Busy ? 1 : 0); }
        }
    }
}
