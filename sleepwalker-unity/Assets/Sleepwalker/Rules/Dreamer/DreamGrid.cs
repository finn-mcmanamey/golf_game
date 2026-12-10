// Pack N13 (part): Crossings-Out strokes as pure rules (ch05 §3 Home 1 #2, ch02 §6.1). Millimetres and ticks.
// A nib draws up to 3 strokes of at most 4 m that last 10 s. A stroke is a wall for Theo only: it never blocks
// the Sleeper (she's in the real house; strokes are dream ink). A swing rubs out 1 m of line around where it lands.
// When a stroke fires (0.6 s wind-up) its push runs WORLD-aligned, the way the line was drawn.
using System.Collections.Generic;

namespace Sleepwalker.Rules
{
    public sealed class Stroke
    {
        public const int MaxLength = 4000, LifeTicks = 600, EraseHalf = 500, EraseReach = 1000;
        public readonly long Ax, Ay, Bx, By, Len;
        public readonly int Born;
        public int Dies;
        readonly List<(long from, long to)> gaps = new List<(long, long)>();

        public Stroke(long ax, long ay, long bx, long by, int born)
        {
            long dx = bx - ax, dy = by - ay, len = Fix.Isqrt(dx * dx + dy * dy);
            if (len > MaxLength) { bx = ax + dx * MaxLength / len; by = ay + dy * MaxLength / len; len = MaxLength; } // clamp to 4 m
            Ax = ax; Ay = ay; Bx = bx; By = by; Len = len; Born = born; Dies = born + LifeTicks;
        }

        public bool Alive(int tick) => tick < Dies;

        /// <summary>Is there ink at `s` mm along the line?</summary>
        public bool InkAt(long s)
        {
            if (s < 0 || s > Len) return false;
            foreach (var g in gaps) if (s >= g.from && s <= g.to) return false;
            return true;
        }

        /// <summary>Does Theo's step from p0 to p1 cross live ink?</summary>
        public bool Crosses(long x0, long y0, long x1, long y1, int tick)
        {
            if (!Alive(tick) || Len == 0) return false;
            long rx = Bx - Ax, ry = By - Ay, sx = x1 - x0, sy = y1 - y0;
            long den = rx * sy - ry * sx;
            if (den == 0) return false; // parallel: walking along a line never crosses it
            long qx = x0 - Ax, qy = y0 - Ay;
            long tNum = qx * sy - qy * sx, uNum = qx * ry - qy * rx; // t along the stroke, u along the step, both over den
            if (den < 0) { den = -den; tNum = -tNum; uNum = -uNum; }
            if (tNum < 0 || tNum > den || uNum <= 0 || uNum > den) return false; // a step that starts on the ink may leave it
            return InkAt(Len * tNum / den);
        }

        /// <summary>A swing landing at (px, py): if within reach of the line, rub out 1 m centred on the nearest point.</summary>
        public bool Erase(long px, long py)
        {
            if (Len == 0) return false;
            long rx = Bx - Ax, ry = By - Ay;
            long s = ((px - Ax) * rx + (py - Ay) * ry) / Len; // projection, mm along
            if (s < 0) s = 0; if (s > Len) s = Len;
            long nx = Ax + rx * s / Len - px, ny = Ay + ry * s / Len - py;
            if (nx * nx + ny * ny > (long)EraseReach * EraseReach) return false;
            gaps.Add((s - EraseHalf, s + EraseHalf));
            return true;
        }

        /// <summary>The push when this stroke fires: the draw direction, as a dream vector.</summary>
        public (long dx, long dy) Push => (Bx - Ax, By - Ay);
    }

    public sealed class DreamGrid
    {
        public const int MaxStrokes = 3, FadeOnDeath = 120; // killing the nib fades its lines in 2 s
        public readonly List<Stroke> Strokes = new List<Stroke>();

        public Stroke Draw(long ax, long ay, long bx, long by, int tick)
        {
            if (ax == bx && ay == by) return null; // a dab, not a line: it never costs a real stroke
            Strokes.RemoveAll(s => !s.Alive(tick));
            if (Strokes.Count >= MaxStrokes) Strokes.RemoveAt(0); // the oldest line goes first
            var st = new Stroke(ax, ay, bx, by, tick); Strokes.Add(st); return st;
        }

        public bool BlocksTheo(long x0, long y0, long x1, long y1, int tick)
        {
            foreach (var s in Strokes) if (s.Crosses(x0, y0, x1, y1, tick)) return true;
            return false;
        }

        /// <summary>Strokes are dream ink: the Sleeper never meets them.</summary>
        public bool BlocksSleeper(Cell from, Cell to) => false;

        public int Swing(long px, long py, int tick)
        {
            int n = 0; foreach (var s in Strokes) if (s.Alive(tick) && s.Erase(px, py)) n++;
            return n;
        }

        public void NibKilled(int tick)
        {
            foreach (var s in Strokes) if (s.Dies > tick + FadeOnDeath) s.Dies = tick + FadeOnDeath;
        }
    }
}
