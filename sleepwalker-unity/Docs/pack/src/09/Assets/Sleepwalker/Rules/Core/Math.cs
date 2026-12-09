// Integer maths, cells and the seeded RNG for the rules core.
// Pure C#: no UnityEngine, no System.Random, no floats, so a night replays bit for bit on every PC and in CI.
using System;

namespace Sleepwalker.Rules
{
    /// <summary>A real-house cell (0.8 m) or a direction between cells. X runs east, Y runs south.</summary>
    public readonly struct Cell : IEquatable<Cell>
    {
        public readonly int X, Y;
        public Cell(int x, int y) { X = x; Y = y; }

        public static readonly Cell Zero = new Cell(0, 0);
        /// <summary>Fixed neighbour order (E, W, S, N). Breadth-first searches use it so ties always break the same way.</summary>
        public static readonly Cell[] Dirs4 = { new Cell(1, 0), new Cell(-1, 0), new Cell(0, 1), new Cell(0, -1) };
        /// <summary>The 8 push directions, clockwise from east.</summary>
        public static readonly Cell[] Dirs8 =
        {
            new Cell(1, 0), new Cell(1, 1), new Cell(0, 1), new Cell(-1, 1),
            new Cell(-1, 0), new Cell(-1, -1), new Cell(0, -1), new Cell(1, -1),
        };

        public bool IsDiagonal => X != 0 && Y != 0;
        public static Cell operator +(Cell a, Cell b) => new Cell(a.X + b.X, a.Y + b.Y);
        public static Cell operator -(Cell a, Cell b) => new Cell(a.X - b.X, a.Y - b.Y);
        public static bool operator ==(Cell a, Cell b) => a.X == b.X && a.Y == b.Y;
        public static bool operator !=(Cell a, Cell b) => !(a == b);
        public bool Equals(Cell o) => this == o;
        public override bool Equals(object o) => o is Cell c && this == c;
        public override int GetHashCode() => unchecked(X * 73856093 ^ Y * 19349663);
        public override string ToString() => $"({X},{Y})";

        /// <summary>Turns a direction 90 degrees clockwise (Y points south), the only rotation dream zones may use.</summary>
        public Cell RotateQuarter() => new Cell(-Y, X);
    }

    public static class Fix
    {
        /// <summary>1.0 in Q10 fixed point (1/1024 of a dream cell).</summary>
        public const int One = 1024;

        /// <summary>Integer square root (floor). Same answer on every CPU, unlike Math.Sqrt on some edge cases.</summary>
        public static long Isqrt(long n)
        {
            if (n <= 0) return 0;
            long x = n, y = (x + 1) >> 1;
            while (y < x) { x = y; y = (x + n / x) >> 1; }
            return x;
        }

        /// <summary>
        /// Snaps a vector to one of 8 directions with a bias toward the house's own axes (ch02 §14.5).
        /// Diagonal only if both |minor|·10000 &gt; |major|·k, with k = DIAG_RATIO·10000 = 5206 (tan 27.5°).
        /// Returns Zero for a zero vector: callers substitute the view direction first.
        /// </summary>
        public static Cell Snap8(long dx, long dy, int diagRatio = 5206)
        {
            long ax = Math.Abs(dx), ay = Math.Abs(dy);
            if (ax == 0 && ay == 0) return Cell.Zero;
            if (ay * 10000 > ax * diagRatio && ax * 10000 > ay * diagRatio) return new Cell(Math.Sign(dx), Math.Sign(dy));
            return ax >= ay ? new Cell(Math.Sign(dx), 0) : new Cell(0, Math.Sign(dy));
        }

        /// <summary>The greybox's 4-way snap. Kept only for rules version 1 replays; never used by new homes.</summary>
        public static Cell Snap4(long dx, long dy)
        {
            if (dx == 0 && dy == 0) return new Cell(0, 1);
            return Math.Abs(dx) >= Math.Abs(dy) ? new Cell(Math.Sign(dx), 0) : new Cell(0, Math.Sign(dy));
        }
    }

    /// <summary>mulberry32, bit-identical to the three.js greybox. Never use System.Random or UnityEngine.Random in rules.</summary>
    public sealed class SwRng
    {
        public uint State;
        public SwRng(uint seed) { State = seed; }

        /// <summary>The stream for one night: the greybox formula seed·7919 + night·104729, wrapped to 32 bits.</summary>
        public static SwRng ForNight(int runSeed, int night) => new SwRng(unchecked((uint)(runSeed * 7919 + night * 104729)));

        public uint NextU32()
        {
            unchecked
            {
                State += 0x6D2B79F5u;
                uint t = State;
                t = (t ^ (t >> 15)) * (t | 1u);
                t ^= t + (t ^ (t >> 7)) * (t | 61u);
                return t ^ (t >> 14);
            }
        }

        /// <summary>Integer in [0, n). Rules never need floats from the RNG.</summary>
        public int Range(int n) => (int)(((ulong)NextU32() * (ulong)n) >> 32);
    }

    /// <summary>FNV-1a over 32-bit values. Replays, saves and CI compare this, never .GetHashCode() (which can change between runtimes).</summary>
    public struct Fnv
    {
        public uint H;
        public static Fnv Start() => new Fnv { H = 0x811C9DC5u };
        public void Add(int v) { unchecked { H = (H ^ (uint)v) * 0x01000193u; } }
        public void Add(uint v) { unchecked { H = (H ^ v) * 0x01000193u; } }
        public void AddBytes(byte[] bytes) { foreach (var b in bytes) Add((uint)b); }
    }
}
