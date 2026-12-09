// Pack N14 (part): the Home 1 director's fairness limits, as pure rules (ch05 §6.2, ch04 §8.1):
// a push budget of 3 enemy steps per 4 s, hazard mercy (one token fewer for 5 s when she is a step from the red),
// and where a spawn may go (at least 5 steps of path from the bed, 3 cells from Theo). Hour phases and the waves
// themselves come with nights.json (N05/N06).
using System.Collections.Generic;

namespace Sleepwalker.Rules
{
    public sealed class PushBudget
    {
        public const int Steps = 3, WindowTicks = 240; // 3 enemy steps per 4 s
        readonly List<(int tick, int steps)> spent = new List<(int tick, int steps)>();

        /// <summary>Steps enemies have pushed her inside the window ending at `tick`.</summary>
        public int Used(int tick)
        {
            int n = 0;
            foreach (var s in spent) if (s.tick > tick - WindowTicks) n += s.steps;
            return n;
        }

        /// <summary>May an attack worth `steps` wind up now? The director holds it back if not. Spend at the wind-up
        /// (not the landing) so two wind-ups can't both pass the same check; Refund if the attack misses.</summary>
        public bool Allows(int tick, int steps) => Used(tick) + steps <= Steps;

        public void Refund(int spentAt, int steps)
        {
            int i = spent.FindIndex(s => s.tick == spentAt && s.steps == steps);
            if (i >= 0) spent.RemoveAt(i);
        }

        public void Spend(int tick, int steps)
        {
            spent.RemoveAll(s => s.tick <= tick - WindowTicks); // forget what has left the window
            spent.Add((tick, steps));
        }
    }

    public sealed class HazardMercy
    {
        public const int Ticks = 300; // 5 s
        int until = -1;

        /// <summary>Call each tick with her distance to the nearest hazard; returns the tokens to use now.</summary>
        public int Tokens(int tick, int baseTokens, int stepsFromHazard)
        {
            if (stepsFromHazard == 1) until = tick + Ticks; // every fresh brush with the red earns the full 5 s
            int t = tick < until ? baseTokens - 1 : baseTokens;
            return t < 0 ? 0 : t;
        }
    }

    public static class SpawnRules
    {
        public const int BedMin = 5, TheoMin = 3; // ch04 SPAWN_BED_MIN; cells from Theo

        public static bool Allowed(HouseMap house, Prep prep, int[] fromBed, Cell bed, Cell at, Cell theo)
        {
            if (!house.InBounds(at) || house.BlocksBody(at, prep) || house.HazardAt(at) != HazardKind.None) return false;
            int d = fromBed[house.Index(at)];
            if (d >= 0 && d < BedMin) return false;
            if (d < 0 && Cheb(at, bed) < BedMin) return false; // no path (behind a locked door): fall back to straight-line cells
            return Cheb(at, theo) >= TheoMin;
        }

        static int Cheb(Cell a, Cell b)
        {
            int dx = a.X - b.X, dy = a.Y - b.Y; if (dx < 0) dx = -dx; if (dy < 0) dy = -dy;
            return dx > dy ? dx : dy; // 8-way (Chebyshev) cells
        }

        /// <summary>A seeded spawn cell that passes, scanning from a random start in a fixed order; null if none.</summary>
        public static Cell? Pick(HouseMap house, Prep prep, Cell bed, Cell theo, SwRng rng)
        {
            var fromBed = DriftPlanner.Distances(house, prep, bed);
            int n = house.W * house.H, start = rng.Range(n);
            for (int k = 0; k < n; k++)
            {
                int i = (start + k) % n; var c = new Cell(i % house.W, i / house.W);
                if (Allowed(house, prep, fromBed, bed, c, theo)) return c;
            }
            return null;
        }
    }
}
