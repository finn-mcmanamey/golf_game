// The Waking Hour's first choice (step 4, ch03 §9 cut down): before nights 2 and 3 the player lays one extra rug.
// The offer is the floor cells round her bed, nearest the red first, so every option guards a real way to fall.
using System.Collections.Generic;

namespace Sleepwalker.Rules
{
    public static class WakingHour
    {
        public const int Choices = 3;

        /// <summary>Up to three cells for a rug: open floor round her bed, the inner ring first, then closest to a hazard.</summary>
        public static List<Cell> RugOptions(HouseMap house, Prep prep, Cell bed)
        {
            var scored = new List<(int ring, int d, int i, Cell c)>();
            for (int ring = 1, i = 0; ring <= 2; ring++)
                for (int dy = -ring; dy <= ring; dy++)
                    for (int dx = -ring; dx <= ring; dx++, i++)
                    {
                        if (System.Math.Max(System.Math.Abs(dx), System.Math.Abs(dy)) != ring) continue;
                        var c = new Cell(bed.X + dx, bed.Y + dy);
                        if (!house.InBounds(c) || house.At(c) != '.' || prep.Rugs.Contains(c)) continue;
                        int d = DriftPlanner.NearestHazardDistance(house, prep, c);
                        scored.Add((ring, d < 0 ? int.MaxValue : d, i, c));
                    }
            scored.Sort((a, b) => a.ring != b.ring ? a.ring.CompareTo(b.ring) : a.d != b.d ? a.d.CompareTo(b.d) : a.i.CompareTo(b.i));
            var list = new List<Cell>();
            for (int k = 0; k < scored.Count && k < Choices; k++) list.Add(scored[k].c);
            return list;
        }

        /// <summary>The night's prep: the home's fixed rugs plus the one the player chose.</summary>
        public static Prep With(Prep fixedPrep, Cell? rug)
        {
            var p = new Prep { Pillows = fixedPrep.Pillows };
            foreach (var c in fixedPrep.Rugs) p.Rugs.Add(c);
            foreach (var c in fixedPrep.Locked) p.Locked.Add(c);
            if (rug != null) p.Rugs.Add(rug.Value);
            return p;
        }
    }
}
