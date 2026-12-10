// The save file (pack P009 / ch09): a small JSON envelope with a magic word, a save version, the game version and a
// checksum around the data. Writes are atomic: the new file is written and flushed beside the old one, then swapped
// in with File.Replace, so a crash or power cut mid-write leaves the previous save intact. A save from an older
// version is migrated; one from a newer game is refused with a clear message instead of being misread.
// No Unity here, so it can be tested by killing writes at random points.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Text;

namespace Sleepwalker.Saves
{
    /// <summary>What a save holds. Flat on purpose: whole numbers and short text only.</summary>
    public sealed class SaveData
    {
        public int Night = 1;   // the night to play next
        public int Best;        // the highest night survived to dawn
        public int Dawns;       // nights survived in total
        public int Losses;      // nights lost in total
        public string LastPlayed = "";
        public string Rules = "";  // rule cards already shown, e.g. "1,2" (pack T07): each is shown once per save
        public string Hour = "";     // the last chime's checkpoint (HourCheckpoint), so Continue resumes there; optional
        public string LastTime = ""; // the title menu's "Last time" (ch12 §5.7): how the last night ended and the tip; optional, so v2 still

        public Dictionary<string, string> ToFields() => new()
        {
            ["night"] = Night.ToString(CultureInfo.InvariantCulture), ["best"] = Best.ToString(CultureInfo.InvariantCulture),
            ["dawns"] = Dawns.ToString(CultureInfo.InvariantCulture), ["losses"] = Losses.ToString(CultureInfo.InvariantCulture),
            ["last_played"] = LastPlayed, ["rules"] = Rules, ["last_time"] = LastTime, ["hour"] = Hour,
        };

        public static SaveData FromFields(Dictionary<string, string> f)
        {
            int I(string k, int d) => f.TryGetValue(k, out var v) && int.TryParse(v, NumberStyles.Integer, CultureInfo.InvariantCulture, out var n) ? n : d;
            return new SaveData
            {
                Night = Math.Max(1, I("night", 1)), Best = Math.Max(0, I("best", 0)),
                Dawns = Math.Max(0, I("dawns", 0)), Losses = Math.Max(0, I("losses", 0)),
                LastPlayed = f.TryGetValue("last_played", out var lp) ? lp : "",
                Rules = f.TryGetValue("rules", out var r) ? r : "",
                LastTime = f.TryGetValue("last_time", out var lt) ? lt : "",
                Hour = f.TryGetValue("hour", out var hr) ? hr : "",
            };
        }
    }

    public sealed class SaveRefused : Exception { public SaveRefused(string m) : base(m) { } }

    public static class SaveStore
    {
        public const string Magic = "SLEEPWALKER";
        /// <summary>v1 was PlayerPrefs (no file). v2 adds dawns/losses. Bump this and add a step to Migrate.</summary>
        public const int Version = 2;

        public static string FileIn(string folder) => Path.Combine(folder, "progress.sav");
        static string BackupIn(string folder) => Path.Combine(folder, "last_good.bak");

        // ---- writing ----------------------------------------------------------------------------------------
        public static string Encode(SaveData data, string gameVersion)
        {
            string body = Json(data.ToFields());
            return "{\"magic\":\"" + Magic + "\",\"save_version\":" + Version + ",\"game_version\":\"" + Esc(gameVersion) +
                   "\",\"crc\":" + Fnv(body) + ",\"data\":" + body + "}";
        }

        /// <summary>Writes atomically: temp file, flush to disk, then swap. The old save becomes the backup.</summary>
        public static void Save(string folder, SaveData data, string gameVersion)
        {
            Directory.CreateDirectory(folder);
            string path = FileIn(folder), tmp = path + ".tmp";
            var bytes = Encoding.UTF8.GetBytes(Encode(data, gameVersion));
            using (var fs = new FileStream(tmp, FileMode.Create, FileAccess.Write, FileShare.None))
            {
                fs.Write(bytes, 0, bytes.Length);
                fs.Flush(true); // really on disk before the swap
            }
            // the old save becomes the backup only if it reads: a damaged one must never push out the good backup
            // it was rescued from, or a second bad write loses everything (playtest 2026-12-10)
            if (File.Exists(path) && Readable(path)) File.Replace(tmp, path, BackupIn(folder));
            else { if (File.Exists(path)) File.Delete(path); File.Move(tmp, path); }
        }

        static bool Readable(string path)
        {
            try { Decode(File.ReadAllText(path, Encoding.UTF8)); return true; }
            catch (SaveRefused) { return true; } // a newer game's save is whole: keep it as the backup
            catch (Exception) { return false; }
        }

        // ---- reading ----------------------------------------------------------------------------------------
        /// <summary>Loads the save, falling back to the backup if the main file is damaged. No save at all gives a
        /// fresh start. A save from a newer game throws SaveRefused so it is never overwritten by mistake.</summary>
        public static SaveData Load(string folder, out string note)
        {
            note = null;
            foreach (var path in new[] { FileIn(folder), BackupIn(folder) })
            {
                if (!File.Exists(path)) continue;
                try
                {
                    var data = Decode(File.ReadAllText(path, Encoding.UTF8));
                    if (path != FileIn(folder)) note = "The last save was damaged, so the one before it was loaded.";
                    return data;
                }
                catch (SaveRefused) { throw; }
                catch (Exception) { /* damaged: try the backup */ }
            }
            if (File.Exists(FileIn(folder))) note = "The save file was damaged and no backup could be read. Starting fresh.";
            return new SaveData();
        }

        public static SaveData Decode(string text)
        {
            var top = ParseObject(text, out var data);
            if (!top.TryGetValue("magic", out var magic) || magic != Magic) throw new FormatException("not a Sleepwalker save");
            int version = int.Parse(top["save_version"], CultureInfo.InvariantCulture);
            if (version > Version)
                throw new SaveRefused($"This save is from a newer version of Sleepwalker (save v{version}, this game reads up to v{Version}). Update the game to keep playing it.");
            if (data == null || !top.TryGetValue("crc", out var crc) || uint.Parse(crc, CultureInfo.InvariantCulture) != Fnv(Json(data)))
                throw new FormatException("checksum mismatch");
            return SaveData.FromFields(Migrate(data, version));
        }

        /// <summary>Brings older data up to date, one version at a time.</summary>
        public static Dictionary<string, string> Migrate(Dictionary<string, string> f, int from)
        {
            if (from < 2) { if (!f.ContainsKey("dawns")) f["dawns"] = f.TryGetValue("best", out var b) ? b : "0"; if (!f.ContainsKey("losses")) f["losses"] = "0"; }
            return f;
        }

        // ---- a tiny JSON for flat objects (no dependency; keys sorted so the checksum is stable) ----------------
        static string Esc(string s)
        {
            var sb = new StringBuilder();
            foreach (char c in s)
                sb.Append(c switch { '"' => "\\\"", '\\' => "\\\\", '\n' => "\\n", '\r' => "\\r", '\t' => "\\t", _ => c < ' ' ? $"\\u{(int)c:x4}" : c.ToString() });
            return sb.ToString();
        }

        static string Json(Dictionary<string, string> f)
        {
            var keys = new List<string>(f.Keys); keys.Sort(StringComparer.Ordinal);
            var sb = new StringBuilder("{");
            for (int i = 0; i < keys.Count; i++) sb.Append(i > 0 ? "," : "").Append('"').Append(Esc(keys[i])).Append("\":\"").Append(Esc(f[keys[i]])).Append('"');
            return sb.Append('}').ToString();
        }

        public static uint Fnv(string s)
        {
            uint h = 0x811C9DC5;
            foreach (byte b in Encoding.UTF8.GetBytes(s)) { h ^= b; unchecked { h *= 0x01000193; } }
            return h;
        }

        /// <summary>Reads the envelope's top-level fields, and the "data" object's fields into `data`.</summary>
        static Dictionary<string, string> ParseObject(string s, out Dictionary<string, string> data)
        {
            int i = 0; data = null;
            var top = Obj(s, ref i, ref data, true);
            Skip(s, ref i);
            if (i != s.Length) throw new FormatException("trailing text");
            return top;
        }

        static Dictionary<string, string> Obj(string s, ref int i, ref Dictionary<string, string> data, bool isTop)
        {
            var o = new Dictionary<string, string>();
            Skip(s, ref i); Expect(s, ref i, '{'); Skip(s, ref i);
            if (Peek(s, i) == '}') { i++; return o; }
            while (true)
            {
                Skip(s, ref i); string key = Str(s, ref i); Skip(s, ref i); Expect(s, ref i, ':'); Skip(s, ref i);
                char c = Peek(s, i);
                if (c == '{')
                {
                    if (!isTop || key != "data") throw new FormatException("unexpected object");
                    Dictionary<string, string> none = null;
                    data = Obj(s, ref i, ref none, false);
                }
                else if (c == '"') o[key] = Str(s, ref i);
                else { int start = i; while (i < s.Length && (char.IsDigit(s[i]) || s[i] == '-')) i++; if (i == start) throw new FormatException("bad value"); o[key] = s.Substring(start, i - start); }
                Skip(s, ref i);
                char n = Peek(s, i); i++;
                if (n == '}') return o;
                if (n != ',') throw new FormatException("expected , or }");
            }
        }

        static string Str(string s, ref int i)
        {
            Expect(s, ref i, '"');
            var sb = new StringBuilder();
            while (true)
            {
                char c = Peek(s, i); i++;
                if (c == '"') return sb.ToString();
                if (c != '\\') { sb.Append(c); continue; }
                char e = Peek(s, i); i++;
                switch (e)
                {
                    case 'n': sb.Append('\n'); break; case 'r': sb.Append('\r'); break; case 't': sb.Append('\t'); break;
                    case 'u': sb.Append((char)int.Parse(s.Substring(i, 4), NumberStyles.HexNumber, CultureInfo.InvariantCulture)); i += 4; break;
                    default: sb.Append(e); break;
                }
            }
        }

        static char Peek(string s, int i) => i < s.Length ? s[i] : throw new FormatException("unexpected end");
        static void Expect(string s, ref int i, char c) { if (Peek(s, i) != c) throw new FormatException($"expected '{c}'"); i++; }
        static void Skip(string s, ref int i) { while (i < s.Length && char.IsWhiteSpace(s[i])) i++; }
    }
}
