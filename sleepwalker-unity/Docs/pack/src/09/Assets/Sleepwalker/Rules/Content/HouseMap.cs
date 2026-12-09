// The real house as a cell grid (0.8 m cells). Authored as text rows so diffs are readable and Claude can edit it.
using System.Collections.Generic;

namespace Sleepwalker.Rules
{
    /// <summary>Hazard kinds, in drift tie-break order: stairs first, front door last (ch02 §14.6).</summary>
    public enum HazardKind { None = 0, Stairs = 1, Water = 2, Fire = 3, Window = 4, FrontDoor = 5, Drop = 6 }

    /// <summary>Drift tie-breaks by an explicit rank, not enum order (N04, ch02 §7.2): a fall first, then water, fire, window, door.</summary>
    public static class HazardRank
    {
        public static int Of(HazardKind k) => k switch
        {
            HazardKind.Stairs or HazardKind.Drop => 0, HazardKind.Water => 1, HazardKind.Fire => 2,
            HazardKind.Window => 3, HazardKind.FrontDoor => 4, _ => 9,
        };
    }

    public sealed class HouseMap
    {
        // # wall  . floor  b bed  c couch (a bed too)  s stairs  k stove  h hearth  f front door
        // d door  w window  ~ bath  t table  = slippery floor (ice, wet tiles)
        public const int CellMillimetres = 800; // presentation converts; rules only count cells (no floats in Rules/)

        public readonly int W, H;
        public readonly string[] Rows;
        /// <summary>Door cells that prep can lock, in a stable order (index = save id).</summary>
        public readonly Cell[] Doors;
        public readonly IReadOnlyDictionary<string, Cell> Beds;

        public HouseMap(string[] rows, Cell[] doors, IReadOnlyDictionary<string, Cell> beds)
        {
            Rows = rows; W = rows.Length > 0 ? rows[0].Length : 0; H = rows.Length; Doors = doors; Beds = beds;
        }

        public bool InBounds(Cell c) => c.X >= 0 && c.Y >= 0 && c.Y < H && c.X < Rows[c.Y].Length;
        public char At(Cell c) => InBounds(c) ? Rows[c.Y][c.X] : '#';
        public int Index(Cell c) => c.Y * W + c.X;

        public HazardKind HazardAt(Cell c)
        {
            switch (At(c))
            {
                case 's': return HazardKind.Stairs;
                case '~': return HazardKind.Water;
                case 'k': case 'h': return HazardKind.Fire;
                case 'w': return HazardKind.Window;
                case 'f': return HazardKind.FrontDoor;
                case 'L': return HazardKind.Drop; // the bunk-ladder gap (ch03 §8.3): ends the night, wakes her, no injury
                default: return HazardKind.None;
            }
        }

        public bool IsBed(Cell c) { char t = At(c); return t == 'b' || t == 'c'; }
        public bool IsSlippery(Cell c) => At(c) == '=';

        /// <summary>Walls, tables and locked doors stop the body. Hazards do not: the body can stumble into them.</summary>
        public bool BlocksBody(Cell c, Prep prep)
        {
            char t = At(c);
            return t == '#' || t == 't' || (t == 'd' && prep.Locked.Contains(c));
        }

        /// <summary>Returns a list of problems; empty means the map is usable. CI runs this on every home.</summary>
        public List<string> Validate(int maxStepsToHazard = 6)
        {
            var errs = new List<string>();
            for (int y = 0; y < H; y++)
                if (Rows[y].Length != W) errs.Add($"row {y} has length {Rows[y].Length}, expected {W}");
            foreach (var kv in Beds)
            {
                if (!IsBed(kv.Value)) { errs.Add($"bed {kv.Key} at {kv.Value} is not on a bed or couch cell"); continue; }
                // Greybox invariant: no prep makes a night unlosable, so a hazard must be within reach of every bed.
                int d = DriftPlanner.NearestHazardDistance(this, new Prep(), kv.Value);
                if (d < 0 || d > maxStepsToHazard) errs.Add($"bed {kv.Key} has no hazard within {maxStepsToHazard} steps");
            }
            for (int i = 0; i < Doors.Length; i++)
                if (At(Doors[i]) != 'd') errs.Add($"door {i} at {Doors[i]} is not on a 'd' cell");
            return errs;
        }
    }

    /// <summary>What was set up in the Waking Hour. Sets are only asked "contains?", never iterated, so order can't leak into outcomes.</summary>
    public sealed class Prep
    {
        public readonly HashSet<Cell> Locked = new HashSet<Cell>();
        public readonly HashSet<Cell> Rugs = new HashSet<Cell>();
        public bool Pillows;
    }

    /// <summary>Joins one real room to one dream zone. Only the quarter-turn rotation matters to rules; scale is fixed at ×2 by canon.</summary>
    public sealed class DreamZone
    {
        public string RoomId = "", ZoneId = "";
        public int X0, Y0, X1, Y1;          // the real room in house cells, inclusive
        public int RotationQuarters;        // 0..3

        public bool Contains(Cell c) => c.X >= X0 && c.X <= X1 && c.Y >= Y0 && c.Y <= Y1;

        /// <summary>Turns a dream-space direction into a house-space direction. Works for all 8 directions.</summary>
        public Cell DreamToHouse(Cell dir)
        {
            var d = dir;
            for (int i = 0; i < (RotationQuarters & 3); i++) d = d.RotateQuarter();
            return d;
        }
    }
}
