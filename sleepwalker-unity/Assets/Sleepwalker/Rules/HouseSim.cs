// A whole night of the house rules with no Unity at all (pack P005/P006): a seeded stream of telegraphed blows,
// the sleepwalk drift and dawn, driven one 60 Hz tick at a time by an input frame. Bots play it in bulk to check
// balance, and the same seed + the same input tape always gives the same state hash, so any night can be replayed.
// The fight itself is abstract here (a blow either lands or is parried); the Unity scene plays the real fight.
using System.Collections.Generic;

namespace Sleepwalker
{
    /// <summary>One tick of player input, packed into 64 bits the way ch09 lays it out (buttons at bit 32).</summary>
    public readonly struct InputFrame
    {
        public const ulong Block = 4, Lucid = 8;
        public readonly ulong Bits;
        public InputFrame(ulong bits) { Bits = bits; }
        /// <summary>`turn` is -1, 0 or +1: stepping round the attacker so its blow travels one octant (45°) anticlockwise
        /// or clockwise of where it was heading. Packed in the yaw field (bits 16-31).</summary>
        public static InputFrame Of(bool parry, bool steer, int turn = 0) =>
            new((((parry ? Block : 0) | (steer ? Lucid : 0)) << 32) | ((ulong)(turn + 1) & 0x3) << 16);
        public int Turn => (int)((Bits >> 16) & 0x3) - 1;
        public bool Parry => ((Bits >> 32) & Block) != 0;
        public bool Steer => ((Bits >> 32) & Lucid) != 0;
        public static readonly InputFrame None = Of(false, false);
    }

    /// <summary>A blow on its way: it shows from WarnTick, its direction locks at LockTick, and it lands on Tick.
    /// Until the lock the player can still turn it one octant by moving round the attacker (ch02 FORECAST_LOCK).</summary>
    public readonly struct Blow
    {
        public readonly int WarnTick, Tick, Steps, Origin, TurnBy;
        public readonly bool Heavy, Locked, FallbackX;
        public Blow(int warn, int tick, int origin, bool fallbackX, int steps, bool heavy, int turnBy = 0, bool locked = false)
        { WarnTick = warn; Tick = tick; Origin = origin; FallbackX = fallbackX; Steps = steps; Heavy = heavy; TurnBy = turnBy; Locked = locked; }
        public int LockTick => Tick - HouseSim.ForecastLockTicks;
        public Tile Dir => PushRules.Dirs8[(Origin + TurnBy + 8) % 8];
        /// <summary>Where a diagonal goes if a corner is in the way: one of its two axes, chosen when it spawned.</summary>
        public Tile Fallback => PushRules.IsDiagonal(Dir) ? (FallbackX ? new Tile(Dir.X, 0) : new Tile(0, Dir.Y)) : Dir;
        /// <summary>The same blow turned one octant from where it started (never further).</summary>
        public Blow Turned(int turn) => new(WarnTick, Tick, Origin, FallbackX, Steps, Heavy, System.Math.Sign(turn), Locked);
        public Blow Lock() => new(WarnTick, Tick, Origin, FallbackX, Steps, Heavy, TurnBy, true);
    }

    public sealed class HouseSim
    {
        /// <summary>Bumped whenever a rules change would make an old tape replay differently.</summary>
        public const int RulesVersion = 2;
        public const int TelegraphTicks = 30;          // 0.5 s of glow before a Mite's blow (Lodgers get twice that)
        public const int LucidityPerParry = 34, LucidityCost = 100;
        public const int ParryWindowTicks = 12;
        public const int ForecastLockTicks = 9;         // FORECAST_LOCK 0.15 s: after this the push direction is fixed        // PARRY_WINDOW 0.20 s: block must start this close to impact

        public readonly House House;
        public readonly int Seed, Night, NightTicks, DriftTicks;
        public int Tick { get; private set; }
        public int Lucidity { get; private set; }
        public int Parries { get; private set; }
        public int Landed { get; private set; }
        readonly Rng rng;
        readonly Queue<Wave> waves;
        readonly List<Blow> blows = new();
        int driftCount;
        bool blockHeld; int blockStart = int.MinValue / 2;

        public HouseSim(int seed, int night, Prep prep, int nightSeconds = 75, int driftSeconds = 20)
        {
            Seed = seed; Night = night;
            rng = Rng.ForNight(seed, night);
            House = new House(prep, House.LoftBed) { Graces = night <= 1 ? 1 : 0 };
            NightTicks = Clock.Ticks(nightSeconds);
            DriftTicks = Clock.Ticks(driftSeconds);
            waves = new Queue<Wave>(NightPlan.For(night, nightSeconds));
        }

        public bool Over => House.Outcome != Outcome.None;
        public IReadOnlyList<Blow> Blows => blows;

        /// <summary>The blow landing soonest that is already glowing, if any: what the Tether would show.</summary>
        public Blow? Incoming()
        {
            Blow? best = null;
            foreach (var b in blows) if (b.WarnTick <= Tick && (best == null || b.Tick < best.Value.Tick)) best = b;
            return best;
        }

        public void Step(InputFrame input)
        {
            if (Over) return;
            Tick++;
            if (input.Parry && !blockHeld) blockStart = Tick; // holding block from long ago is a block, not a parry
            blockHeld = input.Parry;
            bool parrying = input.Parry && Tick - blockStart <= ParryWindowTicks;
            while (waves.Count > 0 && waves.Peek().Tick <= Tick) Arrive(waves.Dequeue());

            // a blow still winding up can be turned one octant; at its lock tick the direction is fixed
            for (int i = 0; i < blows.Count; i++)
            {
                var b = blows[i];
                if (b.Locked || b.WarnTick > Tick) continue;
                if (input.Turn != 0 && !b.Locked) b = b.Turned(input.Turn);
                if (Tick >= b.LockTick) b = b.Lock();
                blows[i] = b;
            }

            // blows that land this tick, in the order they were scheduled
            for (int i = 0; i < blows.Count && !Over;)
            {
                var b = blows[i];
                if (b.Tick != Tick) { i++; continue; }
                blows.RemoveAt(i);
                if (parrying) { Parries++; Lucidity = System.Math.Min(LucidityCost, Lucidity + LucidityPerParry); }
                else { Landed++; House.Push(b.Dir, b.Steps, "push", b.Fallback); }
            }

            if (input.Steer && Lucidity >= LucidityCost && !Over && House.GuideHome(House.LoftBed)) Lucidity -= LucidityCost;

            if (!Over && !House.Prep.Rugs.Contains(House.Body) && ++driftCount >= DriftTicks) { driftCount = 0; House.Drift(); }
            if (!Over && Tick >= NightTicks) House.Finish(Outcome.Dawn);
        }

        /// <summary>A wave's nightmares each strike once, somewhere in the next few seconds, from a seeded side.</summary>
        void Arrive(Wave w)
        {
            for (int n = 0; n < w.Count; n++)
            {
                bool heavy = w.Foe == Foe.Lodger;
                int warn = heavy ? TelegraphTicks * 2 : TelegraphTicks;
                int lands = Tick + Clock.Ticks(1) + rng.Range(Clock.Ticks(heavy ? 3 : 4));
                blows.Add(new Blow(lands - warn, lands, rng.Range(8), rng.Range(2) == 0, heavy ? 3 : 1, heavy));
            }
        }

        /// <summary>FNV-1a over everything that decides the night (ch09 StateHash). Equal hashes = identical nights.</summary>
        public uint Hash()
        {
            uint h = 0x811C9DC5;
            void Add(int v) { unchecked { for (int i = 0; i < 4; i++) { h ^= (byte)(v >> (8 * i)); h *= 0x01000193; } } }
            Add(RulesVersion); Add(Tick); Add((int)House.Outcome); Add((int)House.HitHazard);
            Add(House.Body.X); Add(House.Body.Y); Add(House.Pushes); Add(House.Graces);
            Add(Lucidity); Add(Parries); Add(Landed); Add(driftCount); Add(blockHeld ? 1 : 0); Add(blockStart); Add(unchecked((int)rng.State)); Add(blows.Count);
            return h;
        }
    }
}
