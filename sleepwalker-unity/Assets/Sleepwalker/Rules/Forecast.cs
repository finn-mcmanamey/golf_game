// What the Lull ring shows (pack T08, ch02 §6.4, §10): for each of the 8 directions, what a 3-step push that way
// would do to her (red: ends in a hazard; gold: a rug catches her; grey: a wall stops her at once), and the words
// for the push that is actually coming. Dry runs only: nothing here moves the body or ends the night.
namespace Sleepwalker
{
    public enum Notch { Open, Hazard, Catch, Wall }

    public static class Forecast
    {
        public const int NotchSteps = 3;

        /// <summary>One notch per direction in <see cref="PushRules.Dirs8"/> order (E, SE, S, SW, W, NW, N, NE).</summary>
        public static Notch[] Notches(House house)
        {
            var result = new Notch[8];
            for (int i = 0; i < 8; i++) result[i] = NotchFor(house, PushRules.Dirs8[i]);
            return result;
        }

        public static Notch NotchFor(House house, Tile dir)
        {
            var p = house.Preview(dir, NotchSteps);
            if (p.moved == 0) return Notch.Wall;
            if (p.hazard != Hazard.None) return Notch.Hazard;
            return p.caught ? Notch.Catch : Notch.Open;
        }

        /// <summary>The outcome tag under the ring, in words (never colour alone), e.g. "1 STEP · ONTO THE RUG (IT CATCHES HER)".</summary>
        public static (string text, Notch kind) Describe(House house, Tile dir, int steps, Tile? fallback = null)
        {
            var p = house.Preview(dir, steps, fallback);
            string n = p.moved == 1 ? "1 STEP" : $"{p.moved} STEPS";
            if (p.moved == 0) return ("NO STEP · A WALL STOPS HER", Notch.Wall);
            if (p.hazard != Hazard.None) return ($"{n} · INTO THE {Name(p.hazard)}", Notch.Hazard);
            if (p.caught) return ($"{n} · ONTO THE RUG (IT CATCHES HER)", Notch.Catch);
            if (p.landing.Equals(House.LoftBed)) return ($"{n} · BACK ONTO HER BED", Notch.Catch);
            return ($"{n} · OPEN FLOOR", Notch.Open);
        }

        public static string Name(Hazard h) => h switch
        {
            Hazard.Stairs => "STAIRS", Hazard.Stove => "STOVE", Hazard.Hearth => "HEARTH", Hazard.FrontDoor => "FRONT DOOR", _ => "RED",
        };

        /// <summary>The closest hazard square to her as the crow flies, for "STAIRS: AHEAD AND RIGHT".</summary>
        public static (Hazard hazard, Tile at)? NearestHazardCell(House house)
        {
            (Hazard, Tile)? best = null; long bestD = long.MaxValue;
            for (int y = 0; y < House.H; y++)
                for (int x = 0; x < House.W; x++)
                {
                    var t = new Tile(x, y); var hz = House.HazardAt(t);
                    if (hz == Hazard.None) continue;
                    long dx = x - house.Body.X, dy = y - house.Body.Y, d = dx * dx + dy * dy;
                    if (d < bestD) { bestD = d; best = (hz, t); }
                }
            return best;
        }
    }
}
