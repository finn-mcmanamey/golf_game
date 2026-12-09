// How a blow's direction becomes a step of the Sleeper (pack ch02 §6.2 and §14.5). Integers only, so it is the
// same on every machine. Directions are tile steps: x runs east, y runs south.
namespace Sleepwalker
{
    public static class PushRules
    {
        /// <summary>DIAG_RATIO = tan 27.5° as 5206/10000: diagonal sectors are 35° wide, straight ones 55°.
        /// The bias toward straight pushes keeps most hits easy to read.</summary>
        public const int DiagRatio = 5206;

        public static readonly Tile[] Dirs8 =
        {
            new(1, 0), new(1, 1), new(0, 1), new(-1, 1), new(-1, 0), new(-1, -1), new(0, -1), new(1, -1),
        };

        static int Sign(long v) => v > 0 ? 1 : v < 0 ? -1 : 0;

        /// <summary>ch02 snap8: one of 8 steps, or (0,0) for no direction (callers substitute the view direction).
        /// Diagonal only when the smaller axis is more than DiagRatio of the larger; on a tie between axes, x wins.</summary>
        public static Tile Snap8(long dx, long dy)
        {
            long ax = dx < 0 ? -dx : dx, ay = dy < 0 ? -dy : dy;
            if (ax == 0 && ay == 0) return new Tile(0, 0);
            if (ay * 10000 > ax * DiagRatio && ax * 10000 > ay * DiagRatio) return new Tile(Sign(dx), Sign(dy));
            return ax >= ay ? new Tile(Sign(dx), 0) : new Tile(0, Sign(dy));
        }

        /// <summary>Rules v1 (the greybox): the stronger axis only. Kept so old tests and replays still read the same.</summary>
        public static Tile Snap4(long dx, long dy)
        {
            if (dx == 0 && dy == 0) return new Tile(0, 1);
            long ax = dx < 0 ? -dx : dx, ay = dy < 0 ? -dy : dy;
            return ax >= ay ? new Tile(Sign(dx), 0) : new Tile(0, Sign(dy));
        }

        /// <summary>The straight step along the larger axis of the original direction: where a diagonal push goes
        /// when a corner is in the way (ch02 §14.5, "no corner cutting").</summary>
        public static Tile LargerAxis(long dx, long dy) => Snap4(dx, dy);

        public static bool IsDiagonal(Tile d) => d.X != 0 && d.Y != 0;
    }
}
