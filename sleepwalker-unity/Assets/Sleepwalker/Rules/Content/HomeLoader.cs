// N05: one loader for a home's rules files, used by both Unity and the dotnet tests and bots.
// Files are passed in as text so the loader never touches the disk (Unity reads TextAssets, dotnet reads files).
using System;
using System.Collections.Generic;
using Newtonsoft.Json.Linq;

namespace Sleepwalker.Rules
{
    /// <summary>One night of a home, as authored in nights.json. Times are in 60 Hz ticks.</summary>
    public sealed class NightSpec
    {
        public int Night, Hours, HourTicks, DriftPeriodTicks; // DriftPeriodTicks 0 = no drift tonight
        public bool PlayerPrep, TeachGuard;
        /// <summary>Unsent alive per hour phase: BUILD, PRESSURE, PEAK, RELAX (N14).</summary>
        public int[] Population = { 2, 3, 4, 1 };
        public int Pursuers = 1;
        /// <summary>Ticks an Unsent rests among the loiterers after a dive before it may hunt her again.</summary>
        public int RestTicks = 240;
        /// <summary>Least ticks between two dives at her (the night's pace).</summary>
        public int DiveGapTicks = 15;
        /// <summary>Wardrobes placed at the start of the night (Home 1: one on night 3).</summary>
        public int Wardrobes;
        /// <summary>Crossings-Out nibs kept alive through the night (Home 1: from night 2).</summary>
        public int Nibs, NibRestTicks = 600;
        /// <summary>The home's boss fights in this night's last hour (B1 on Home 1's night 3).</summary>
        public bool Boss;
        public bool Drifts => DriftPeriodTicks > 0;
    }

    /// <summary>A whole home's rules: the map, the fixed prep, its nights and the shared tune.</summary>
    public sealed class HomeData
    {
        public string Id, Name;
        public HouseMap Map;
        public Prep FixedPrep;
        public NightSpec[] Nights;
        /// <summary>Where the boss stands, and which way its door sweeps push her (home.json "boss").</summary>
        public Cell BossAt, BossDoorPush;
        public TuneTicks Tune;
    }

    /// <summary>Gameplay numbers in ticks, keyed by name. Unity's TuneAsset edits these in seconds.</summary>
    public sealed class TuneTicks
    {
        public readonly SortedDictionary<string, int> Values = new SortedDictionary<string, int>(StringComparer.Ordinal);
        public int this[string key] => Values.TryGetValue(key, out var v) ? v : throw new KeyNotFoundException($"tune.json has no '{key}'");
    }

    public static class HomeLoader
    {
        public const int TicksPerSecond = 60;

        /// <summary>Seconds written as text ("0.45") to ticks, rounded up so a wind-up is never shorter than authored.
        /// Integer maths only, so every machine agrees.</summary>
        public static int SecondsTextToTicks(string seconds)
        {
            var parts = seconds.Trim().Split('.');
            int whole = int.Parse(parts[0]);
            string frac = parts.Length > 1 ? (parts[1] + "000").Substring(0, 3) : "000";
            int ms = whole * 1000 + int.Parse(frac);
            return MillisecondsToTicks(ms);
        }

        public static int MillisecondsToTicks(int ms) => (ms * TicksPerSecond + 999) / 1000;

        /// <summary>Loads a home from its files: house.txt, home.json, nights.json, plus the shared tune.json.</summary>
        public static HomeData Load(Func<string, string> readHomeFile, string tuneJson)
        {
            var home = JObject.Parse(readHomeFile("home.json"));
            var map = new HouseMap(HouseMap.RowsFromText(readHomeFile("house.txt")),
                Cells(home["doors"]).ToArray(), Beds(home["beds"]));
            var prep = new Prep();
            foreach (var c in Cells(home["fixedRugs"])) prep.Rugs.Add(c);
            return new HomeData
            {
                Id = (string)home["id"], Name = (string)home["name"], Map = map, FixedPrep = prep,
                Nights = Nights(JArray.Parse(readHomeFile("nights.json"))), Tune = Tune(tuneJson),
                BossAt = home["boss"] != null ? ToCell(home["boss"]["at"]) : default, BossDoorPush = home["boss"] != null ? ToCell(home["boss"]["doorPush"]) : default,
            };
        }

        public static TuneTicks Tune(string json)
        {
            var t = new TuneTicks();
            foreach (var p in JObject.Parse(json).Properties())
                if (!p.Name.StartsWith("_")) t.Values[p.Name] = (int)p.Value; // "_note" keys are comments
            return t;
        }

        /// <summary>Everything wrong with a home; empty means it can ship. CI runs it on every home folder.</summary>
        public static List<string> Validate(HomeData h)
        {
            var errs = h.Map.Validate();
            foreach (var kv in h.Map.Beds) errs.AddRange(h.Map.CheckBed(kv.Value));
            foreach (var r in h.FixedPrep.Rugs) if (h.Map.At(r) != '.') errs.Add($"fixed rug at {r} is not on floor");
            for (int i = 0; i < h.Nights.Length; i++)
            {
                var n = h.Nights[i];
                if (n.Night != i + 1) errs.Add($"night {i + 1} is numbered {n.Night}");
                if (n.Hours < 1 || n.HourTicks < TicksPerSecond) errs.Add($"night {n.Night} has no playable hours");
                if (n.Population == null || n.Population.Length != 4) errs.Add($"night {n.Night} needs 4 phase populations");
            }
            if (h.Nights.Length > 0 && h.Nights[0].PlayerPrep) errs.Add("night 1 must have no player prep (ruling 13)");
            return errs;
        }

        static Cell ToCell(JToken c) => new Cell((int)c[0], (int)c[1]);

        static List<Cell> Cells(JToken arr)
        {
            var list = new List<Cell>();
            if (arr != null) foreach (var c in arr) list.Add(new Cell((int)c[0], (int)c[1]));
            return list;
        }

        static Dictionary<string, Cell> Beds(JToken obj)
        {
            var beds = new Dictionary<string, Cell>();
            foreach (var p in ((JObject)obj).Properties()) beds[p.Name] = new Cell((int)p.Value[0], (int)p.Value[1]);
            return beds;
        }

        static NightSpec[] Nights(JArray arr)
        {
            var list = new List<NightSpec>();
            foreach (var n in arr)
                list.Add(new NightSpec
                {
                    Night = (int)n["night"], Hours = (int)n["hours"], HourTicks = (int)n["hourTicks"],
                    DriftPeriodTicks = (int?)n["driftPeriodTicks"] ?? 0,
                    PlayerPrep = (bool?)n["playerPrep"] ?? true, TeachGuard = (bool?)n["teachGuard"] ?? false,
                    Population = n["population"] != null ? n["population"].ToObject<int[]>() : new[] { 2, 3, 4, 1 },
                    Pursuers = (int?)n["pursuers"] ?? 1, RestTicks = (int?)n["restTicks"] ?? 240,
                    DiveGapTicks = System.Math.Max(15, (int?)n["diveGapTicks"] ?? 15), Wardrobes = (int?)n["wardrobes"] ?? 0, Nibs = (int?)n["nibs"] ?? 0, NibRestTicks = (int?)n["nibRestTicks"] ?? 600, Boss = (bool?)n["boss"] ?? false,
                });
            return list.ToArray();
        }
    }
}
