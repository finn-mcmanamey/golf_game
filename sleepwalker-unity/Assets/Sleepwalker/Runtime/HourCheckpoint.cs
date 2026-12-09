// Where a night stood at its last chime, kept in the save so Continue really continues (ch12 §5.7:
// "Wren · Night 1 · Hour 2 of 3"). One short text field: night, tick, Wren's cell, lucidity (in hundredths), Stir pips.
using System.Globalization;

namespace Sleepwalker
{
    public readonly struct HourCheckpoint
    {
        public readonly int Night, Tick, Lucidity100, Pips; public readonly Tile Body;
        public HourCheckpoint(int night, int tick, Tile body, int lucidity100, int pips) { Night = night; Tick = tick; Body = body; Lucidity100 = lucidity100; Pips = pips; }

        public string Encode() => string.Join(",", Night, Tick, Body.X, Body.Y, Lucidity100, Pips);

        /// <summary>Reads a saved checkpoint; anything malformed or empty is simply no checkpoint.</summary>
        public static HourCheckpoint? Decode(string s)
        {
            if (string.IsNullOrEmpty(s)) return null;
            var p = s.Split(',');
            if (p.Length != 6) return null;
            var n = new int[6];
            for (int i = 0; i < 6; i++) if (!int.TryParse(p[i], NumberStyles.Integer, CultureInfo.InvariantCulture, out n[i])) return null;
            if (n[0] < 1 || n[1] <= 0) return null;
            return new HourCheckpoint(n[0], n[1], new Tile(n[2], n[3]), n[4], n[5]);
        }
    }
}
