// Pack N17: Steer, the first lucidity power (ch02 §5, §12). 100 points buy one step toward the bed along the safe
// field; it never steps onto a hazard or the ladder gap, and it cools down for 2 s. Integer ticks only.
namespace Sleepwalker.Rules
{
    public sealed class Lucidity
    {
        public const int SteerCost = 100, SteerCooldownTicks = 120, Max = 300; // 2 s at 60 Hz; three diamonds
        public int Points;
        public int ReadyAt; // the tick Steer may next be used

        public void Gain(int points) { Points += points; if (Points > Max) Points = Max; }
        public bool CanSteer(int tick) => Points >= SteerCost && tick >= ReadyAt;

        /// <summary>Steers her one step home if it can: pays only when a step is taken. Returns the step's direction.</summary>
        public Cell? TrySteer(HouseMap house, Prep prep, Cell body, Cell bed, int tick)
        {
            if (!CanSteer(tick)) return null;
            var step = Powers.SteerStep(house, prep, body, bed);
            if (step == null) return null;
            Points -= SteerCost; ReadyAt = tick + SteerCooldownTicks;
            return step;
        }
    }

    public static class Powers
    {
        /// <summary>
        /// The direction of the one step from `body` that brings her closest to `bed` along the safe field (8-way, no corner cutting),
        /// or null if she is home already or the only ways closer are hazards or drops. Ties go in Dirs8 order.
        /// </summary>
        public static Cell? SteerStep(HouseMap house, Prep prep, Cell body, Cell bed)
        {
            if (body == bed) return null;
            var home = DriftPlanner.Distances(house, prep, bed); // walks stop at hazards, so the field is the safe one
            int here = home[house.Index(body)];
            Cell? best = null; int bestD = here < 0 ? int.MaxValue : here;
            foreach (var d in Cell.Dirs8)
            {
                var n = body + d;
                if (!house.InBounds(n) || house.BlocksBody(n, prep) || house.HazardAt(n) != HazardKind.None) continue;
                if (d.IsDiagonal && (house.BlocksBody(body + new Cell(d.X, 0), prep) || house.BlocksBody(body + new Cell(0, d.Y), prep))) continue;
                int nd = home[house.Index(n)];
                if (nd >= 0 && nd < bestD) { bestD = nd; best = d; }
            }
            return best;
        }
    }
}
