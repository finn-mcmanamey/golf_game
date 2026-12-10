// One night of rules: the Sleeper, pushes, drift, Stir and the dream-hour clock.
// Pure: no UnityEngine, no clocks, no floats. Presentation reads State and Events and never writes them.
// Adopted from pack src/09 (N03, ruling 15): Stir is now ch02's three-pip meter (Rules/Stir.cs), shared with the greybox.
using System;
using System.Collections.Generic;

namespace Sleepwalker.Rules
{
    /// <summary>Rules numbers (ch02 tuning table). The TuneAsset ScriptableObject copies its fields into one of these.</summary>
    public sealed class RulesTune
    {
        public int DiagRatio = 5206;                 // DIAG_RATIO·10000
        // Stir numbers (+10 a step, +15 heavy, +6 a bump, drain 4/s after 3 s, three pips) live in Sleepwalker.Stir (ch02 §7.4)
        public int DriftWarnTicks = 90;
    }

    /// <summary>One dream night: 3 to 5 dream hours with a chime checkpoint after each (canon ruling 3).</summary>
    public sealed class NightScript
    {
        public int Hours = 3;
        public int HourTicks = 3 * 60 * 60;          // ~3 minutes per dream hour at 60 Hz
        public int DriftPeriodTicks = 1200;
        /// <summary>Does she sleepwalk tonight? Home 1: off on nights 1-2, on (45 s) on night 3 (N06).</summary>
        public bool Drift = true;
        /// <summary>The teach-night guard (ch12 §3, N15): an ending push stops a step short and the third pip can't set.</summary>
        public bool Guard;
    }

    public enum Outcome { None, Dawn, Hazard, Woke, Panic }

    public enum EventKind { Telegraph, Hit, Parry, Push, Bump, Caught, Drift, Stirring, Hazard, Woke, Chime, Dawn, Steer }

    /// <summary>Everything the core tells the outside world. Views, audio, subtitles, Animator triggers, telemetry and tests read these.</summary>
    public readonly struct SimEvent
    {
        public readonly EventKind Kind;
        public readonly int Tick, Data;
        public readonly Cell At, Dir;
        public SimEvent(EventKind k, int tick, Cell at, Cell dir = default, int data = 0) { Kind = k; Tick = tick; At = at; Dir = dir; Data = data; }
        public override string ToString() => $"{Kind}@{Tick} {At} dir{Dir} {Data}";
    }

    /// <summary>One tick of player intent, already quantised, so a replay is just a list of these (40 bits a tick).</summary>
    public struct InputFrame
    {
        public sbyte MoveX, MoveY;  // -127..127
        public ushort Yaw;          // binary angle 0..65535
        public byte Buttons;
        public const byte Swing = 1, Dash = 2, Block = 4, Lucid = 8, Peek = 16, Sprint = 32;

        public ulong Pack() => (ulong)(byte)(MoveX + 128) | ((ulong)(byte)(MoveY + 128) << 8) | ((ulong)Yaw << 16) | ((ulong)Buttons << 32);

        public static InputFrame Unpack(ulong v) => new InputFrame
        {
            MoveX = (sbyte)((int)(v & 0xFF) - 128), MoveY = (sbyte)((int)((v >> 8) & 0xFF) - 128),
            Yaw = (ushort)((v >> 16) & 0xFFFF), Buttons = (byte)((v >> 32) & 0xFF),
        };
    }

    /// <summary>The dreamer's real body and her Stir meter (ch02's three pips).</summary>
    public sealed class Sleeper
    {
        public Cell At;
        public int DriftT;
        public global::Sleepwalker.Stir Meter = new global::Sleepwalker.Stir();
        /// <summary>A dry-run copy: the forecast never touches the real meter.</summary>
        public Sleeper Clone() { var c = (Sleeper)MemberwiseClone(); c.Meter = new global::Sleepwalker.Stir(); return c; }
        /// <summary>All Stir points so far: set pips × 100 + the current pip.</summary>
        public int Stir => Meter.Set * global::Sleepwalker.Stir.Pip + Meter.Current;
    }

    public enum PushEnd { Moved, Bump, Caught, Hazard }

    public struct PushResult
    {
        public PushEnd End;
        public HazardKind Hazard;
        public List<Cell> Path;
    }

    public sealed class NightSim
    {
        public readonly HouseMap House;
        public readonly Prep Prep;
        public readonly NightScript Night;
        public readonly RulesTune Tune;
        public readonly DreamZone[] Zones;
        public readonly int RulesVersion;
        public readonly SwRng Rng;
        public readonly Sleeper Sleeper;
        /// <summary>Her bed: where Steer leads her back to.</summary>
        public readonly Cell Bed;
        /// <summary>Theo (N09). Null in rules-only tests and the old greybox bots.</summary>
        public DreamerSim Dreamer;
        /// <summary>The nightmares (N10). Null in rules-only tests.</summary>
        public EnemyBrains Enemies;
        /// <summary>Spawns and caps (N14). Null in rules-only tests.</summary>
        public Home1Director Director;

        public int Tick { get; private set; }
        public Outcome Outcome { get; private set; }
        public HazardKind EndHazard { get; private set; }
        /// <summary>Cleared at the start of every Step. The bridge copies them out after each tick.</summary>
        public readonly List<SimEvent> Events = new List<SimEvent>();

        public NightSim(HouseMap house, DreamZone[] zones, NightScript night, Prep prep, string bed,
                        int runSeed, int nightIndex, RulesTune tune = null, int rulesVersion = 2)
        {
            House = house; Zones = zones; Night = night; Prep = prep; Tune = tune ?? new RulesTune(); RulesVersion = rulesVersion;
            Rng = SwRng.ForNight(runSeed, nightIndex);
            Sleeper = new Sleeper { At = house.Beds[bed] }; Bed = house.Beds[bed];
            if (night.Guard) Sleeper.Meter.Limit = global::Sleepwalker.Stir.Pips - 1; // she turns over at two pips instead of waking
        }

        /// <summary>Advances one 60 Hz tick. Enemy brains and the dreamer (Theo) plug in at the marked line.</summary>
        public void Step(InputFrame input)
        {
            Events.Clear();
            if (Outcome != Outcome.None) return;
            Tick++;
            Dreamer?.Step(Tick, input, House, Prep, Enemies?.Ink);
            if (Dreamer != null && Dreamer.LucidPressed) Steer();
            Director?.Step(this);
            Enemies?.Step(this);
            if (Dreamer != null && Dreamer.Nerve <= 0 && Outcome == Outcome.None) Outcome = Outcome.Panic; // thrown out of the dream (ch02 §9)
            UpdateDrift();
            UpdateStir();
            UpdateClock();
        }

        /// <summary>N17: Steer spends 100 lucidity to walk her one step home along the safe field. Never adds Stir.</summary>
        void Steer()
        {
            var step = Dreamer.Lucidity.TrySteer(House, Prep, Sleeper.At, Bed, Tick);
            if (step == null) return;
            Sleeper.At += step.Value;
            Events.Add(new SimEvent(EventKind.Steer, Tick, Sleeper.At, step.Value));
        }

        // ---- Pushes -------------------------------------------------------------------------------

        /// <summary>A blow that landed in the dream. The vector is in dream space (any length); the Sleeper's zone turns it into a house step.</summary>
        public PushResult PushFromDream(long dreamDx, long dreamDy, int steps, bool heavy)
        {
            var dir = RulesVersion >= 2 ? Fix.Snap8(dreamDx, dreamDy, Tune.DiagRatio) : Fix.Snap4(dreamDx, dreamDy);
            var zone = ZoneFor(Sleeper.At);
            bool xMajor = Math.Abs(dreamDx) >= Math.Abs(dreamDy);
            if (zone != null)
            {
                dir = zone.DreamToHouse(dir);
                if ((zone.RotationQuarters & 1) == 1) xMajor = !xMajor; // a quarter turn swaps which house axis was stronger
            }
            return Resolve(Sleeper, dir, steps, heavy, xMajor, dryRun: false, addStir: true, why: EventKind.Push);
        }

        /// <summary>What a push would do, without doing it. The Tether, notches and bots call this every tick.</summary>
        public PushResult Forecast(Cell houseDir, int steps, bool xMajor = true) =>
            Resolve(Sleeper.Clone(), houseDir, steps, heavy: steps >= 2, xMajor, dryRun: true, addStir: false, why: EventKind.Push);

        /// <summary>ch02 §14.5 resolve_push. Walls bump, rugs and beds catch, hazards end the night, slippery floors add one step.</summary>
        PushResult Resolve(Sleeper s, Cell dir, int steps, bool heavy, bool xMajor, bool dryRun, bool addStir, EventKind why)
        {
            var r = new PushResult { End = PushEnd.Moved, Path = new List<Cell>() };
            bool slid = false;
            while (steps > 0)
            {
                var next = s.At + dir;
                if (dir.IsDiagonal && !(Open(s.At + new Cell(dir.X, 0)) && Open(s.At + new Cell(0, dir.Y))))
                {
                    var alt = xMajor ? new Cell(dir.X, 0) : new Cell(0, dir.Y); // no cutting corners: slide along the stronger axis
                    if (Open(s.At + alt)) next = s.At + alt; else { Bump(s, dir, dryRun, addStir, ref r); break; }
                }
                if (!Open(next)) { Bump(s, dir, dryRun, addStir, ref r); break; }
                if (!dryRun && Night.Guard && House.HazardAt(next) != HazardKind.None)
                {
                    // the teach night: she stops a step short of the red (the forecast still shows where it would have gone)
                    r.End = PushEnd.Caught;
                    Events.Add(new SimEvent(EventKind.Caught, Tick, s.At, dir, -1));
                    break;
                }
                s.At = next; r.Path.Add(next); steps--;
                if (!dryRun) Events.Add(new SimEvent(why, Tick, next, dir, r.Path.Count));
                var hz = House.HazardAt(next);
                if (hz != HazardKind.None)
                {
                    r.End = PushEnd.Hazard; r.Hazard = hz;
                    if (!dryRun) { Outcome = Outcome.Hazard; EndHazard = hz; Events.Add(new SimEvent(EventKind.Hazard, Tick, next, dir, (int)hz)); }
                    break;
                }
                if (Prep.Rugs.Contains(next) || House.IsBed(next))
                {
                    r.End = PushEnd.Caught;
                    if (!dryRun) Events.Add(new SimEvent(EventKind.Caught, Tick, next, dir));
                    break;
                }
                if (House.IsSlippery(next) && !slid) { steps++; slid = true; }
            }
            if (!dryRun && addStir && r.Path.Count > 0) s.Meter.Pushed(r.Path.Count); // ch02: +10 a step, +15 more for 2+
            return r;
        }

        void Bump(Sleeper s, Cell dir, bool dryRun, bool addStir, ref PushResult r)
        {
            r.End = PushEnd.Bump;
            if (dryRun) return;
            Events.Add(new SimEvent(EventKind.Bump, Tick, s.At, dir));
            if (addStir) s.Meter.Add(global::Sleepwalker.StirCause.Bump);
        }

        bool Open(Cell c) => !House.BlocksBody(c, Prep);

        public DreamZone ZoneFor(Cell c)
        {
            foreach (var z in Zones) if (z.Contains(c)) return z; // array order is authored order: deterministic
            return null;
        }

        // ---- Stir, drift and the clock --------------------------------------------------------------

        /// <summary>Household noise (ch03) adds Stir through here too: a whole pip at a time.</summary>
        public void AddStir(Sleeper s, global::Sleepwalker.StirCause cause) => s.Meter.Add(cause);

        void UpdateStir()
        {
            var s = Sleeper;
            s.Meter.Tick();
            if (Outcome == Outcome.None && s.Meter.Woke)
            {
                Outcome = Outcome.Woke;
                Events.Add(new SimEvent(EventKind.Woke, Tick, s.At));
            }
        }

        void UpdateDrift()
        {
            var s = Sleeper;
            if (Outcome != Outcome.None || !Night.Drift || Prep.Rugs.Contains(s.At)) return;
            if (Enemies != null && Enemies.AnyLocked) return; // drift waits while a shove's line is locked, so the forecast holds
            s.DriftT++;
            if (s.DriftT == Night.DriftPeriodTicks - Tune.DriftWarnTicks) Events.Add(new SimEvent(EventKind.Stirring, Tick, s.At));
            if (s.DriftT < Night.DriftPeriodTicks) return;
            s.DriftT = 0;
            var step = DriftPlanner.FirstStep(House, Prep, s.At, eightWay: RulesVersion >= 2); // rules v1 keeps its 4-way drift
            if (step != null) Resolve(s, step.Value, 1, heavy: false, xMajor: true, dryRun: false, addStir: false, why: EventKind.Drift);
        }

        void UpdateClock()
        {
            if (Outcome != Outcome.None || Tick % Night.HourTicks != 0) return;
            int hour = Tick / Night.HourTicks;
            if (hour < Night.Hours) { Sleeper.Meter.Chime(); if (Dreamer != null) Dreamer.Nerve = DreamerSim.NerveMax; /* N15: a fresh hour, fresh Nerve */ Events.Add(new SimEvent(EventKind.Chime, Tick, Sleeper.At, default, hour)); return; }
            if (Enemies?.Boss != null && !Enemies.Boss.Done) return; // the boss hour lasts until the boss is beaten
            EndAtDawn();
        }

        /// <summary>The night ends well: the clock ran out, or the home's boss fell.</summary>
        public void EndAtDawn()
        {
            if (Outcome != Outcome.None) return;
            Outcome = Outcome.Dawn;
            Events.Add(new SimEvent(EventKind.Dawn, Tick, Sleeper.At));
        }

        /// <summary>FNV-1a over the state that decides outcomes. Replays, checkpoints and CI compare this.</summary>
        public uint StateHash()
        {
            var h = Fnv.Start();
            h.Add(Tick); h.Add((int)Outcome); h.Add((int)EndHazard); h.Add(Rng.State);
            h.Add(Sleeper.At.X); h.Add(Sleeper.At.Y); h.Add(Sleeper.DriftT); h.Add(Sleeper.Meter.Set); h.Add(Sleeper.Meter.Current);
            Dreamer?.Hash(ref h);
            Enemies?.Hash(ref h);
            return h.H;
        }
    }

    /// <summary>Where the sleepwalking body heads on its own: the nearest hazard (breadth-first over flat arrays, fixed neighbour order).</summary>
    public static class DriftPlanner
    {
        /// <summary>The first step toward the nearest reachable hazard; ties go stairs, water, fire, window, door, then scan order.</summary>
        public static Cell? FirstStep(HouseMap house, Prep prep, Cell from, bool eightWay = true)
        {
            var dist = Distances(house, prep, from, eightWay);
            int best = -1, bestD = int.MaxValue; var bestKind = HazardKind.None;
            for (int y = 0; y < house.H; y++)
                for (int x = 0; x < house.W; x++)
                {
                    var c = new Cell(x, y); int d = dist[house.Index(c)]; var k = house.HazardAt(c);
                    if (d <= 0 || k == HazardKind.None) continue;
                    if (d < bestD || (d == bestD && (eightWay ? HazardRank.Of(k) < HazardRank.Of(bestKind) : k < bestKind))) { best = house.Index(c); bestD = d; bestKind = k; }
                }
            if (best < 0) return null;
            var at = new Cell(best % house.W, best / house.W);
            while (dist[house.Index(at)] > 1) // walk back down the field to the cell next to the body (8-way, as the search went)
                foreach (var dir in eightWay ? Cell.Dirs8 : Cell.Dirs4)
                {
                    var n = at + dir;
                    if (house.InBounds(n) && dist[house.Index(n)] == dist[house.Index(at)] - 1 && !CutsCorner(house, prep, n, at - n)) { at = n; break; }
                }
            return at - from;
        }

        /// <summary>A diagonal step may not squeeze past a blocked corner: both side cells must be open.</summary>
        static bool CutsCorner(HouseMap house, Prep prep, Cell from, Cell d) =>
            d.IsDiagonal && (Shut(house, prep, from + new Cell(d.X, 0)) || Shut(house, prep, from + new Cell(0, d.Y)));
        static bool Shut(HouseMap house, Prep prep, Cell c) => !house.InBounds(c) || house.BlocksBody(c, prep);

        public static int NearestHazardDistance(HouseMap house, Prep prep, Cell from)
        {
            var dist = Distances(house, prep, from); int best = -1;
            for (int i = 0; i < dist.Length; i++)
                if (dist[i] > 0 && house.HazardAt(new Cell(i % house.W, i / house.W)) != HazardKind.None && (best < 0 || dist[i] < best)) best = dist[i];
            return best;
        }

        /// <summary>Steps from `from` to every cell; -1 if unreachable. Paths stop at hazards: the body never walks through one.</summary>
        public static int[] Distances(HouseMap house, Prep prep, Cell from, bool eightWay = true)
        {
            var dist = new int[house.W * house.H];
            for (int i = 0; i < dist.Length; i++) dist[i] = -1;
            var queue = new Cell[dist.Length]; int head = 0, tail = 0;
            dist[house.Index(from)] = 0; queue[tail++] = from;
            while (head < tail)
            {
                var cur = queue[head++];
                if (cur != from && house.HazardAt(cur) != HazardKind.None) continue;
                foreach (var d in eightWay ? Cell.Dirs8 : Cell.Dirs4) // ch03 §14.1: the grid is 8-connected (N04, ruling 15); rules v1 was 4-way
                {
                    var n = cur + d;
                    if (!house.InBounds(n) || dist[house.Index(n)] >= 0 || house.BlocksBody(n, prep) || CutsCorner(house, prep, cur, d)) continue;
                    dist[house.Index(n)] = dist[house.Index(cur)] + 1; queue[tail++] = n;
                }
            }
            return dist;
        }
    }

    /// <summary>A recorded night: header plus one packed InputFrame per tick, run-length encoded for storage.</summary>
    public sealed class Replay
    {
        public int Format = 1, RulesVersion, RunSeed, Night;
        public string HomeId = "", Bed = "";
        public uint ContentHash, FinalHash;
        public readonly List<ulong> Inputs = new List<ulong>();

        public List<(ulong value, int count)> Encode()
        {
            var runs = new List<(ulong, int)>();
            foreach (var v in Inputs)
                if (runs.Count > 0 && runs[runs.Count - 1].Item1 == v) runs[runs.Count - 1] = (v, runs[runs.Count - 1].Item2 + 1);
                else runs.Add((v, 1));
            return runs;
        }

        public static List<ulong> Decode(List<(ulong value, int count)> runs)
        {
            var list = new List<ulong>();
            foreach (var (v, n) in runs) for (int i = 0; i < n; i++) list.Add(v);
            return list;
        }
    }
}
