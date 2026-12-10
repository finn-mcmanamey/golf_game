// Converts between house tiles (rules) and world metres (what you see). Tile y runs south = world -z.
using UnityEngine;

namespace Sleepwalker
{
    public static class Grid
    {
        public const float Size = 1.6f; // metres per tile: a doorway is one tile wide

        public static Vector3 ToWorld(Tile t, float y = 0f) => new((t.X + 0.5f) * Size, y, -(t.Y + 0.5f) * Size);

        public static Tile ToTile(Vector3 p) => new(Mathf.FloorToInt(p.x / Size), Mathf.FloorToInt(-p.z / Size));

        // World directions are rounded to whole 1/1024ths before the rules see them, so the rules stay integer-only.
        static long Q(float v) => (long)Mathf.Round(v * 1024f);

        /// <summary>A world direction snapped to one of 8 grid steps (ch02 axis bias): how a blow's travel becomes
        /// a step of the body. No direction at all counts as south, as in the greybox.</summary>
        public static Tile Dir(Vector3 worldDir)
        {
            var d = PushRules.Snap8(Q(worldDir.x), Q(-worldDir.z));
            return d.X == 0 && d.Y == 0 ? new Tile(0, 1) : d;
        }

        /// <summary>Where a diagonal push goes instead when a corner blocks it: the blow's stronger axis.</summary>
        public static Tile Fallback(Vector3 worldDir) => PushRules.LargerAxis(Q(worldDir.x), Q(-worldDir.z));

        /// <summary>A grid step as a unit world direction (diagonals too, so arrows and kicks stay the same length).</summary>
        public static Vector3 ToWorldDir(Tile d) => new Vector3(d.X, 0f, -d.Y).normalized;
    }
}
