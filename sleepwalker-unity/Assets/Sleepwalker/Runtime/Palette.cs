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

        public static Color Hex(int rgb, float a = 1f) =>
            new(((rgb >> 16) & 0xFF) / 255f, ((rgb >> 8) & 0xFF) / 255f, (rgb & 0xFF) / 255f, a);

        public static Color With(this Color c, float a) => new(c.r, c.g, c.b, a);
    }
}
