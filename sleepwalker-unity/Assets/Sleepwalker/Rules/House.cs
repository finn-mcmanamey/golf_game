// The real house the Sleeper walks through. Pure C# (no UnityEngine), tile-based and deterministic,
// so tests and bots can replay a night exactly. Ported from the three.js greybox (rules.ts).
using System;
using System.Collections.Generic;

namespace Sleepwalker
{
    public enum Hazard { None, Stairs, Stove, Hearth, FrontDoor }
    public enum Outcome { None, Dawn, Hazard, Panic, Stirred } // Stirred: the third Stir pip woke her (pack N03); appended so old values keep their numbers

    /// <summary>A tile position. x runs east, y runs south.</summary>
    public readonly struct Tile : IEquatable<Tile>
    {
        public readonly int X, Y;
        public Tile(int x, int y) { X = x; Y = y; }
        public Tile Step(Tile dir) => new Tile(X + dir.X, Y + dir.Y);
        public bool Equals(Tile o) => X == o.X && Y == o.Y;
        public override bool Equals(object o) => o is Tile t && Equals(t);
        public override int GetHashCode() => X * 73856093 ^ Y;
        public override string ToString() => $"({X},{Y})";
        public static readonly Tile[] Dirs = { new(1, 0), new(-1, 0), new(0, 1), new(0, -1) };
    }

    /// <summary>What the family set up during the day: locked doors, rugs that stop a push, pillows at the stairs.</summary>
    public sealed class Prep
    {
        public readonly HashSet<Tile> Locked = new(), Rugs = new();
        public bool Pillows;
    }

    public sealed class House
    {
        // # wall · . floor · b loft bed · c couch · s stairs · k stove · h hearth · f front door · d door · t table
        public static readonly string[] Map =
        {
            "################",
            "#b.....#.....kk#",
            "#..ss..#.......#",
            "#..ss..d.......#",
            "#......#...t...#",
            "####d####d######",
            "#h.............#",
            "#..............#",
            "#c.....t.......#",
            "#c.............#",
            "######f#########",
        };
        public static int W => Map[0].Length;
        public static int H => Map.Length;
        public static readonly Tile LoftBed = new(1, 1);
        public static readonly Tile[] Doors = { new(7, 3), new(4, 5), new(9, 5) };

        public readonly Prep Prep;
        public Tile Body;
        public Outcome Outcome { get; private set; }
        public Hazard HitHazard { get; private set; }
        public int Pushes { get; private set; }

        /// <summary>Times the dream will still catch the body at the edge of a hazard. The teaching night gets one.</summary>
        public int Graces;

        /// <summary>Raised for every tile the body moves, so the view can animate it.</summary>
        public event Action<Tile, string> BodyMoved;

        public House(Prep prep, Tile bed) { Prep = prep; Body = bed; }

        public static char At(int x, int y) => x < 0 || y < 0 || x >= W || y >= H ? '#' : Map[y][x];
        public static char At(Tile t) => At(t.X, t.Y);

        public static Hazard HazardAt(Tile t) => At(t) switch
        {
            's' => Hazard.Stairs, 'k' => Hazard.Stove, 'h' => Hazard.Hearth, 'f' => Hazard.FrontDoor, _ => Hazard.None,
        };

        /// <summary>Solid for walking: walls, tables, the front door's frame and locked doors.</summary>
        public bool Solid(Tile t)
        {
            char c = At(t);
            return c == '#' || c == 't' || c == 'f' || (c == 'd' && Prep.Locked.Contains(t));
        }

        /// <summary>The body can shuffle out of the front door, but never through walls, tables or locked doors.</summary>
        public bool BodyBlocked(Tile t) => At(t) != 'f' && Solid(t);

        /// <summary>The step a push really takes from `from`. A diagonal needs both straight neighbours open (no corner
        /// cutting, ch02 §14.5); otherwise it falls back to `fallback` (the larger axis of the blow), or null for a bump.</summary>
        public Tile? StepFor(Tile from, Tile dir, Tile? fallback)
        {
            if (PushRules.IsDiagonal(dir) &&
                (BodyBlocked(new Tile(from.X + dir.X, from.Y)) || BodyBlocked(new Tile(from.X, from.Y + dir.Y))))
            {
                if (fallback is Tile alt && !PushRules.IsDiagonal(alt) && !BodyBlocked(from.Step(alt))) return alt;
                return null;
            }
            return BodyBlocked(from.Step(dir)) ? null : dir;
        }

        /// <summary>Pushes the body up to `steps` tiles. Walls stop it, a rug catches it, a hazard ends the night.
        /// `fallback` is where a diagonal goes when a corner is in the way; without one, the corner stops it.</summary>
        public void Push(Tile dir, int steps, string why = "push", Tile? fallback = null)
        {
            for (int i = 0; i < steps && Outcome == Outcome.None; i++)
            {
                var step = StepFor(Body, dir, fallback);
                if (step == null) { BodyMoved?.Invoke(Body, "bump"); return; }
                var next = Body.Step(step.Value);
                if (Graces > 0 && HazardAt(next) != Hazard.None) { Graces--; BodyMoved?.Invoke(Body, "caught"); GuideHome(LoftBed); return; } // stopped at the edge and pulled back a step, once
                Body = next; Pushes++;
                BodyMoved?.Invoke(Body, why);
                var hz = HazardAt(next);
                if (hz != Hazard.None) { Outcome = Outcome.Hazard; HitHazard = hz; return; }
                if (Prep.Rugs.Contains(next)) { BodyMoved?.Invoke(Body, "rug"); return; }
            }
        }

        /// <summary>Where a push would leave the body, without moving it: the landing tile, the hazard it would hit
        /// (or None), and whether a rug would catch it. The push-preview marker and the bots read this (pack P019).
        /// It ignores graces on purpose: the warning should show the fall the dream would have to rescue.</summary>
        public (Tile landing, Hazard hazard, bool caught, int moved) Preview(Tile dir, int steps, Tile? fallback = null)
        {
            var at = Body; int moved = 0;
            for (int i = 0; i < steps; i++)
            {
                var step = StepFor(at, dir, fallback);
                if (step == null) break;
                at = at.Step(step.Value); moved++;
                var hz = HazardAt(at);
                if (hz != Hazard.None) return (at, hz, false, moved);
                if (Prep.Rugs.Contains(at)) return (at, Hazard.None, true, moved);
            }
            return (at, Hazard.None, false, moved);
        }

        /// <summary>Breadth-first distances from a tile. Paths stop at hazards when asked: the body never walks through one.</summary>
        public int[,] Distances(Tile from, Func<Tile, bool> open, bool stopAtHazards = false)
        {
            var dist = new int[W, H];
            for (int x = 0; x < W; x++) for (int y = 0; y < H; y++) dist[x, y] = -1;
            var q = new Queue<Tile>();
            dist[from.X, from.Y] = 0; q.Enqueue(from);
            while (q.Count > 0)
            {
                var cur = q.Dequeue();
                if (stopAtHazards && !cur.Equals(from) && HazardAt(cur) != Hazard.None) continue;
                foreach (var d in Tile.Dirs)
                {
                    var n = cur.Step(d);
                    if (n.X < 0 || n.Y < 0 || n.X >= W || n.Y >= H || dist[n.X, n.Y] >= 0 || !open(n)) continue;
                    dist[n.X, n.Y] = dist[cur.X, cur.Y] + 1; q.Enqueue(n);
                }
            }
            return dist;
        }

        static int D(int[,] dist, Tile t) => t.X < 0 || t.Y < 0 || t.X >= W || t.Y >= H ? -1 : dist[t.X, t.Y];

        /// <summary>The first step of the sleepwalk toward the nearest reachable hazard, or null if none.</summary>
        public Tile? DriftStep()
        {
            var dist = Distances(Body, t => !BodyBlocked(t), true);
            Tile? best = null;
            for (int y = 0; y < H; y++)
                for (int x = 0; x < W; x++)
                {
                    var t = new Tile(x, y);
                    if (dist[x, y] > 0 && HazardAt(t) != Hazard.None && (best == null || dist[x, y] < dist[best.Value.X, best.Value.Y])) best = t;
                }
            if (best == null) return null;
            var k = best.Value; // walk back down the distance field to the step next to the body
            while (dist[k.X, k.Y] > 1)
                foreach (var d in Tile.Dirs) { var n = k.Step(d); if (D(dist, n) == dist[k.X, k.Y] - 1) { k = n; break; } }
            return new Tile(k.X - Body.X, k.Y - Body.Y);
        }

        /// <summary>The closest hazard the body could walk to, and how many steps away it is. Null if none is reachable.</summary>
        public (Hazard hazard, int steps)? NearestHazard()
        {
            var dist = Distances(Body, t => !BodyBlocked(t), true);
            (Hazard, int)? best = null;
            for (int y = 0; y < H; y++)
                for (int x = 0; x < W; x++)
                {
                    var hz = HazardAt(new Tile(x, y));
                    if (hz != Hazard.None && dist[x, y] >= 0 && (best == null || dist[x, y] < best.Value.Item2)) best = (hz, dist[x, y]);
                }
            return best;
        }

        /// <summary>A sleepwalk tick: one step toward danger, unless the body lies on a rug.</summary>
        public void Drift()
        {
            if (Outcome != Outcome.None || Prep.Rugs.Contains(Body)) return;
            var step = DriftStep();
            if (step != null) Push(step.Value, 1, "drift");
        }

        /// <summary>The bodyguard shove (ch02 §6.1 as the PC plays it, STATE.md): each of the `steps` follows her own drift
        /// path toward the nearest red, re-read after every step, so a 3-step Wardrobe slam turns corners with the path
        /// instead of sliding down a wall in the first step's direction. Walls, rugs, graces and hazards stop it as in
        /// <see cref="Push"/>. With no reachable red it pushes along `otherwise`.</summary>
        public void Drag(int steps, Tile otherwise, string why = "push", Tile? fallback = null)
        {
            // on a rug with holds left, the rug takes the whole shove and wears a little (raised as "held")
            if (Prep.Rugs.Contains(Body) && RugHoldsLeft(Body) > 0)
            {
                rugWear[Body] = RugWorn(Body) + 1;
                BodyMoved?.Invoke(Body, "held");
                return;
            }
            for (int i = 0; i < steps && Outcome == Outcome.None; i++)
            {
                int before = Pushes; var at = Body;
                Push(DriftStep() ?? otherwise, 1, why, fallback);
                if (Pushes == before || Body.Equals(at) || Prep.Rugs.Contains(Body)) return; // stopped: wall, rug or a caught fall
            }
        }

        /// <summary>Shoves a rug can hold her through (bodyguard drags only; <see cref="Push"/> and the tapes are unchanged).</summary>
        public int RugHolds;
        readonly Dictionary<Tile, int> rugWear = new();
        int RugWorn(Tile t) => rugWear.TryGetValue(t, out var w) ? w : 0;
        /// <summary>How many more shoves the rug on `t` will hold her through (0 off a rug or once it's worn flat).</summary>
        public int RugHoldsLeft(Tile t) => Prep.Rugs.Contains(t) ? Math.Max(0, RugHolds - RugWorn(t)) : 0;

        /// <summary>Spending lucidity: one deliberate step back toward bed. Returns false if no step helps.</summary>
        public bool GuideHome(Tile bed)
        {
            var dist = Distances(bed, t => !BodyBlocked(t) && HazardAt(t) == Hazard.None);
            int here = dist[Body.X, Body.Y];
            foreach (var d in Tile.Dirs)
            {
                var n = Body.Step(d);
                int v = D(dist, n);
                if (v >= 0 && (here < 0 || v < here)) { Body = n; BodyMoved?.Invoke(Body, "lucid"); return true; }
            }
            return false;
        }

        public void Finish(Outcome o) { if (Outcome == Outcome.None) Outcome = o; }
    }

    /// <summary>mulberry32 (pack ch09 SwRng): the same seeded random numbers on every machine. Integers only;
    /// the game turns them into fractions outside the rules (Runtime/RngExtensions.cs).</summary>
    public sealed class Rng
    {
        uint s;
        public Rng(int seed) { s = unchecked((uint)seed); }
        public uint State => s;

        public uint NextU32()
        {
            unchecked
            {
                s += 0x6d2b79f5;
                uint t = s;
                t = (t ^ (t >> 15)) * (t | 1);
                t ^= t + (t ^ (t >> 7)) * (t | 61);
                return t ^ (t >> 14);
            }
        }

        /// <summary>A whole number in [0, n), without modulo bias.</summary>
        public int Range(int n) => (int)(((ulong)NextU32() * (ulong)n) >> 32);

        /// <summary>One stream per night (ch09): seed runSeed·7919 + night·104729.</summary>
        public static Rng ForNight(int runSeed, int night) => new Rng(unchecked(runSeed * 7919 + night * 104729));
    }
}
