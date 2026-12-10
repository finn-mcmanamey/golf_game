// An input tape (pack P005): the night's seed, the day's prep and every tick's input. Replaying it gives the same
// final state hash, so a bug report or a playtest can be watched again exactly. Stored as short text lines:
// a header, then run-length frames "bits*count" (most ticks repeat the one before).
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Sleepwalker.Bots
{
    public sealed class Tape
    {
        public int RulesVersion = HouseSim.RulesVersion, Seed, Night;
        public List<Tile> Rugs = new(), Locked = new();
        public readonly List<ulong> Frames = new();
        public uint FinalHash;

        public Prep MakePrep()
        {
            var p = new Prep();
            foreach (var r in Rugs) p.Rugs.Add(r);
            foreach (var l in Locked) p.Locked.Add(l);
            return p;
        }

        static string Tiles(IEnumerable<Tile> ts) => string.Join(" ", ts.Select(t => $"{t.X},{t.Y}"));
        static List<Tile> ParseTiles(string s) => s.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries)
            .Select(p => { var xy = p.Split(','); return new Tile(int.Parse(xy[0]), int.Parse(xy[1])); }).ToList();

        public string Encode()
        {
            var sb = new StringBuilder();
            sb.Append("sleepwalker-tape 1\n");
            sb.Append($"rules {RulesVersion}\nseed {Seed}\nnight {Night}\n");
            sb.Append($"rugs {Tiles(Rugs)}\nlocked {Tiles(Locked)}\nhash {FinalHash}\nframes\n");
            for (int i = 0; i < Frames.Count;)
            {
                int j = i; while (j < Frames.Count && Frames[j] == Frames[i]) j++;
                sb.Append($"{Frames[i]}*{j - i}\n");
                i = j;
            }
            return sb.ToString();
        }

        public static Tape Decode(string text)
        {
            var lines = text.Replace("\r", "").Split('\n');
            if (lines[0] != "sleepwalker-tape 1") throw new FormatException("not a Sleepwalker tape");
            var t = new Tape();
            int i = 1;
            string Field(string name)
            {
                var l = lines[i++];
                if (!l.StartsWith(name + " ") && l != name) throw new FormatException($"tape: expected '{name}', got '{l}'");
                return l.Length > name.Length ? l.Substring(name.Length + 1) : "";
            }
            t.RulesVersion = int.Parse(Field("rules"));
            t.Seed = int.Parse(Field("seed")); t.Night = int.Parse(Field("night"));
            t.Rugs = ParseTiles(Field("rugs")); t.Locked = ParseTiles(Field("locked"));
            t.FinalHash = uint.Parse(Field("hash"));
            Field("frames");
            for (; i < lines.Length; i++)
            {
                if (lines[i].Length == 0) continue;
                var parts = lines[i].Split('*');
                ulong bits = ulong.Parse(parts[0]); int n = int.Parse(parts[1]);
                for (int k = 0; k < n; k++) t.Frames.Add(bits);
            }
            return t;
        }

        /// <summary>Plays the tape back and returns the final hash. A tape from other rules is refused, never
        /// silently replayed into a different night (T-SIM-005-3).</summary>
        public uint Replay()
        {
            if (RulesVersion != HouseSim.RulesVersion)
                throw new InvalidOperationException($"tape was recorded with rules v{RulesVersion}; this build plays v{HouseSim.RulesVersion}");
            var sim = new HouseSim(Seed, Night, MakePrep());
            foreach (var f in Frames) { if (sim.Over) break; sim.Step(new InputFrame(f)); }
            return sim.Hash();
        }
    }

    public readonly struct NightResult
    {
        public readonly int Seed, Night, Ticks, Landed, Parries, Pushes;
        public readonly Outcome Outcome; public readonly Hazard Hazard; public readonly uint Hash;
        public NightResult(HouseSim s)
        {
            Seed = s.Seed; Night = s.Night; Ticks = s.Tick; Landed = s.Landed; Parries = s.Parries;
            Pushes = s.House.Pushes; Outcome = s.House.Outcome; Hazard = s.House.HitHazard; Hash = s.Hash();
        }
        public bool Clean => Outcome == Outcome.Dawn;
        public static string CsvHeader => "seed,night,outcome,hazard,ticks,landed,parries,pushes,hash";
        public string Csv => $"{Seed},{Night},{Outcome},{Hazard},{Ticks},{Landed},{Parries},{Pushes},{Hash:x8}";
    }

    public static class BotRunner
    {
        /// <summary>Plays one night with a bot and records it to a tape. Throws if the night never ends (soft-lock).</summary>
        public static (NightResult result, Tape tape) Play(int seed, int night, IBot bot)
        {
            var prep = new Prep();
            bot.PrepareDay(prep, night);
            var tape = new Tape { Seed = seed, Night = night, Rugs = prep.Rugs.OrderBy(t => t.Y).ThenBy(t => t.X).ToList(),
                                  Locked = prep.Locked.OrderBy(t => t.Y).ThenBy(t => t.X).ToList() };
            var sim = new HouseSim(seed, night, tape.MakePrep());
            int limit = sim.NightTicks + Clock.Ticks(60);
            while (!sim.Over)
            {
                if (sim.Tick > limit) throw new InvalidOperationException($"soft-lock: seed {seed} night {night} never ended");
                var f = bot.Think(sim);
                tape.Frames.Add(f.Bits);
                sim.Step(f);
            }
            tape.FinalHash = sim.Hash();
            return (new NightResult(sim), tape);
        }

        public static List<NightResult> Many(IBot bot, int seeds, int night)
        {
            var list = new List<NightResult>(seeds);
            for (int s = 1; s <= seeds; s++) list.Add(Play(s, night, bot).result);
            return list;
        }

        public static string Csv(IEnumerable<NightResult> rows) =>
            NightResult.CsvHeader + "\n" + string.Join("\n", rows.Select(r => r.Csv)) + "\n";
    }
}
