// Converts between house tiles (rules) and world metres (what you see). Tile y runs south = world -z.
using UnityEngine;

namespace Sleepwalker
{
    public static class Grid
    {
        public const float Size = 1.6f; // metres per tile: a doorway is one tile wide

        public static Vector3 ToWorld(Tile t, float y = 0f) => new((t.X + 0.5f) * Size, y, -(t.Y + 0.5f) * Size);

        public static Tile ToTile(Vector3 p) => new(Mathf.FloorToInt(p.x / Size), Mathf.FloorToInt(-p.z / Size));

        /// <summary>A world direction snapped to one grid step: how a blow's travel becomes one step of the body.</summary>
        public static Tile Dir(Vector3 worldDir) => House.Snap(worldDir.x, -worldDir.z);

        public static Vector3 ToWorldDir(Tile d) => new(d.X, 0f, -d.Y);
    }
}
