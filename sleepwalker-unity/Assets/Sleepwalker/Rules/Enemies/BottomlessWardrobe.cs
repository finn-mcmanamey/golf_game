// B1, The Bottomless Wardrobe (pack ch05 §B1), cut to what the rules preview can show. Micrometres and ticks.
// It fills the wall beside her bed, never moves and is Fixated: hits never turn it. 60 HP in three phases with a
// 4 s breath between them (no attacks, Theo's Nerve refills). Doors (60-41): a slam, 3 RADIAL from its centre if she is within 2.4 m,
// 16 Nerve to Theo inside that ring (a parry from inside, or two hits in its wind-up, stops it), alternating with a
// door sweep, 1 WORLD toward the door, which Theo body-blocks. Inside (40-21): hangers strike her from either side
// in turn, 1 step AWAY; body-block them. Tips (20-): it rears to fall on her, 2 RADIAL and 16 Nerve to Theo under
// it (only a parry or Steer saves her); between falls its back panel glows, and 3 hits on it end the night at dawn.
namespace Sleepwalker.Rules
{
    public enum BossPhase { Doors, Inside, Tips, Breath, Done }

    public sealed class BottomlessWardrobe
    {
        public const int Hp0 = 60, InsideAt = 40, TipsAt = 20, BreathTicks = 240, GapTicks = 150, CancelHits = 2, PanelHits = 3;
        public const long RingUm = 2_400_000, HangerFromUm = 2_500_000, ReachExtraUm = 800_000;
        public static readonly AttackData Slam = new AttackData("b1.slam", PushClass.Slam, 60, 16, 3, PushAim.Radial, heavy: true);
        public static readonly AttackData Door = new AttackData("b1.door", PushClass.Sweep, 48, 8, 1, PushAim.World);
        public static readonly AttackData Hanger = new AttackData("b1.hanger", PushClass.Strike, 60, 5, 1, PushAim.Away);
        public static readonly AttackData Tip = new AttackData("b1.tip", PushClass.Fall, 90, 16, 2, PushAim.Radial, heavy: true);

        public readonly long X, Y;
        readonly Cell doorDir;
        public int Hp = Hp0, Panel = PanelHits, WindupStart, Windup, HitsInWindup, NextAttack, BreathUntil, Count;
        public BossPhase Phase = BossPhase.Doors, After;
        public bool Busy, Locked;
        public AttackData Current;
        public long FromX, FromY, LockDx, LockDy; // where the blow comes from, and its locked line

        /// <summary>`wall` is the cell it stands in (its back to the wall); `door` is where door sweeps push her.</summary>
        public BottomlessWardrobe(Cell wall, Cell doorDir, int tick)
        {
            X = DreamerSim.Centre(wall.X); Y = DreamerSim.Centre(wall.Y); this.doorDir = doorDir; NextAttack = tick + GapTicks;
        }

        public bool Done => Phase == BossPhase.Done;
        public bool PanelOpen => Phase == BossPhase.Tips && !Busy;

        public void Step(NightSim sim, EnemyBrains e, long wx, long wy)
        {
            if (Done) return;
            if (Phase == BossPhase.Breath) { if (sim.Tick >= BreathUntil) { Phase = After; NextAttack = sim.Tick + GapTicks / 2; } return; }
            if (Busy) { WindUp(sim, e, wx, wy); return; }
            if (sim.Tick < NextAttack) return;
            Current = Phase == BossPhase.Doors ? (Count % 2 == 0 ? Slam : Door) : Phase == BossPhase.Inside ? Hanger : Tip;
            (FromX, FromY) = Origin(wx, wy);
            Busy = true; Locked = false; HitsInWindup = 0; WindupStart = sim.Tick; Count++;
            Windup = Attacks.Windup(Current, e.TeleMult, e.Seen++);
            sim.Events.Add(new SimEvent(EventKind.Telegraph, sim.Tick, sim.Sleeper.At, default, -3));
        }

        /// <summary>The slam and the fall come from its centre; a door sweep from the side away from the door; hangers from her left or right in turn.</summary>
        (long, long) Origin(long wx, long wy)
        {
            if (Current.Id == Door.Id) return (wx - doorDir.X * HangerFromUm, wy - doorDir.Y * HangerFromUm);
            if (Current.Id != Hanger.Id) return (X, Y);
            long ax = wx - X, ay = wy - Y, d = Fix.Isqrt((ax / 1000) * (ax / 1000) + (ay / 1000) * (ay / 1000)) * 1000;
            if (d == 0) { ax = 0; ay = 1; d = 1; }
            long side = Count % 2 == 0 ? 1 : -1; // perpendicular to the line from the wardrobe to her
            return (wx - ay * HangerFromUm / d * side, wy + ax * HangerFromUm / d * side);
        }

        void WindUp(NightSim sim, EnemyBrains e, long wx, long wy)
        {
            int age = sim.Tick - WindupStart;
            if (!Locked && age >= Attacks.LockTick(Windup))
            {
                if (e.LockedOnHer(null, this)) { Windup++; return; } // one locked line on her at a time
                LockDx = Current.Aim == PushAim.World ? doorDir.X * 1000 : wx - FromX; LockDy = Current.Aim == PushAim.World ? doorDir.Y * 1000 : wy - FromY;
                if (LockDx == 0 && LockDy == 0) LockDy = 1;
                Locked = true;
            }
            if (age < Windup) return;
            if (Lands(sim, wx, wy)) sim.PushFromDream(LockDx, LockDy, Current.Steps, Current.Heavy);
            End(sim.Tick);
        }

        bool Lands(NightSim sim, long wx, long wy)
        {
            var theo = sim.Dreamer;
            if (!Current.Heavy) return theo == null || theo.ShoveReachesHer(FromX, FromY, wx, wy, sim.Tick, Current.Nerve);
            if (EnemyBrains.Dist2(X, Y, wx, wy) > RingUm * RingUm) return false;           // she is out of its reach
            bool theoInside = theo != null && EnemyBrains.Dist2(wx, wy, theo.X, theo.Y) <= RingUm * RingUm;
            return !(theoInside && theo.TakeHit(sim.Tick, Current.Nerve) == Guard.Parried); // a parry from inside: on no one
        }

        void End(int tick) { Busy = false; Locked = false; NextAttack = tick + GapTicks; }

        /// <summary>A swing connected. Two in a heavy wind-up stop it; HP thresholds start the next phase after a breath; in Tips the panel takes the hit.</summary>
        public void Hit(NightSim sim)
        {
            if (Done || Phase == BossPhase.Breath) return;
            if (Phase == BossPhase.Tips)
            {
                if (!PanelOpen) return;
                if (--Panel <= 0) { Phase = BossPhase.Done; sim.EndAtDawn(); }
                return;
            }
            Hp--;
            if (Busy && Current.Heavy && ++HitsInWindup >= CancelHits) End(sim.Tick);
            var next = Phase == BossPhase.Doors && Hp <= InsideAt ? BossPhase.Inside : Phase == BossPhase.Inside && Hp <= TipsAt ? BossPhase.Tips : Phase;
            if (next == Phase) return;
            if (Busy) End(sim.Tick);
            After = next; Phase = BossPhase.Breath; BreathUntil = sim.Tick + BreathTicks;
            if (sim.Dreamer != null) sim.Dreamer.Nerve = DreamerSim.NerveMax; // the breath is the checkpoint: a fresh Nerve, like a chime
        }

        public void Hash(ref Fnv h) { h.Add(Hp); h.Add(Panel); h.Add((int)Phase); h.Add(Busy ? 1 : 0); h.Add(WindupStart); }
    }
}
