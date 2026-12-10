// The art bible's colours (Docs/ART_BIBLE.md). Every material, light, particle and UI colour reads from here.
using UnityEngine;

namespace Sleepwalker
{
    public static class Palette
    {
        public static readonly Color Night = Hex(0x0E1020);
        public static readonly Color Wall = Hex(0x4A5246);
        public static readonly Color Floor = Hex(0x3B2E2A);
        public static readonly Color Wood = Hex(0x5A3A26);
        public static readonly Color Moon = Hex(0x8E9BFF);
        public static readonly Color Lamp = Hex(0xFFB070);
        public static readonly Color Dream = Hex(0x8FE3FF);
        public static readonly Color Bone = Hex(0xE6DCC6);
        public static readonly Color Danger = Hex(0xFF3B4E);
        /// <summary>Tells: an enemy winding up glows this amber, solid once its push direction locks (canon 12).</summary>
        public static readonly Color Tell = Hex(0xFFA23A);
        /// <summary>Hazard red for floor hatching and outcome text (ch06).</summary>
        public static readonly Color Hazard = Hex(0xFF4F45);
        public static readonly Color Catch = Hex(0xFFC46B);
        public static readonly Color Tether = Hex(0x5FD3D0), Brink = Hex(0xFF7A2E);
        public static readonly Color Sleeper = Hex(0xFFE9C4);

        /// <summary>The Tether's colour (pack T10): teal while she's held safe, orange when she is one step
        /// from the red, red when a locked blow is about to push her into it.</summary>
        public static Color TetherColourFor(int stepsToHazard, bool lockedIntoHazard) =>
            lockedIntoHazard ? Hazard : stepsToHazard <= 1 ? Brink : Tether;

        public static Color Hex(int rgb, float a = 1f) =>
            new(((rgb >> 16) & 0xFF) / 255f, ((rgb >> 8) & 0xFF) / 255f, (rgb & 0xFF) / 255f, a);

        public static Color With(this Color c, float a) => new(c.r, c.g, c.b, a);
    }
}
