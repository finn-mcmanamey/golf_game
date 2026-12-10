// Turns bytes into a live save, or a plain-words reason why not. Pure (no UnityEngine), so CI fuzzes it under dotnet test.
// Same rules as the greybox's saves.ts: migrate forward, validate, never overwrite a good save with a bad one.
using System;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Text;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace Sleepwalker.Saves
{
    public sealed class LoadResult
    {
        public bool Ok, Migrated;
        public string Reason = "";
        public JObject Data;
    }

    public static class SaveCodec
    {
        public const string Magic = "SLPW";
        public const int SaveVersion = 4;

        public static byte[] Encode(JObject data, string gameVersion)
        {
            string body = Canonical(data);
            var env = new JObject
            {
                ["magic"] = Magic, ["save_version"] = SaveVersion, ["game_version"] = gameVersion,
                ["crc"] = Crc(body), ["data"] = body,
            };
            var raw = Encoding.UTF8.GetBytes(env.ToString(Formatting.None));
            using var ms = new MemoryStream();
            using (var gz = new GZipStream(ms, CompressionLevel.Optimal)) gz.Write(raw, 0, raw.Length);
            return ms.ToArray();
        }

        public static LoadResult Decode(byte[] bytes)
        {
            string text;
            try
            {
                using var gz = new GZipStream(new MemoryStream(bytes), CompressionMode.Decompress);
                using var rd = new StreamReader(gz, Encoding.UTF8);
                text = rd.ReadToEnd();
            }
            catch (Exception) { return Fail("the file is damaged or cut short"); }

            JObject env;
            try { env = JObject.Parse(text); } catch (Exception) { return Fail("it is not a SLEEPWALKER save (or it was cut short)"); }
            if ((string)env["magic"] != Magic) return Fail("it is not a SLEEPWALKER save");
            string body = (string)env["data"] ?? "";
            if (Crc(body) != (uint?)env["crc"]) return Fail("the file is damaged");
            int v = (int?)env["save_version"] ?? 0;
            if (v > SaveVersion) return Fail("it was made by a newer version of the game");

            var data = JObject.Parse(body);
            for (int from = v; from < SaveVersion; from++) data = MigrateOnce(from, data);
            string bad = Validate(data);
            if (bad != "") return Fail(bad);
            return new LoadResult { Ok = true, Data = data, Migrated = v < SaveVersion };
        }

        /// <summary>One step per version. Each only adds or moves fields; none deletes player progress.</summary>
        public static JObject MigrateOnce(int v, JObject d)
        {
            var homes = d["homes"] as JObject ?? new JObject();
            switch (v)
            {
                case 1: // v2: sleep debt per home instead of global
                    foreach (var p in homes.Properties()) p.Value["debt"] = (int?)d["debt"] ?? 0;
                    d.Remove("debt"); break;
                case 2: // v3: prep stored as ids, not tile indexes
                    foreach (var p in homes.Properties()) p.Value["prep_ids"] = p.Value["prep_ids"] ?? new JArray(); break;
                case 3: // v4: rules_version recorded per home; everything before v4 used rules 1
                    foreach (var p in homes.Properties()) p.Value["rules_version"] = p.Value["rules_version"] ?? 1; break;
            }
            return d;
        }

        /// <summary>Invariants a save must hold before it may become the live game.</summary>
        public static string Validate(JObject d)
        {
            if (!(d["homes"] is JObject homes)) return "it has no home progress";
            foreach (var p in homes.Properties())
            {
                if (((int?)p.Value["injuries"] ?? 0) < 0 || ((int?)p.Value["debt"] ?? 0) < 0) return $"home {p.Name} has impossible numbers";
                if (p.Value["rules_version"] == null) return $"home {p.Name} does not say which rules it uses";
            }
            return "";
        }

        /// <summary>FNV-1a over UTF-8: stable across runtimes, unlike string.GetHashCode().</summary>
        public static uint Crc(string s)
        {
            uint h = 0x811C9DC5u;
            foreach (var b in Encoding.UTF8.GetBytes(s)) unchecked { h = (h ^ b) * 0x01000193u; }
            return h;
        }

        /// <summary>Sorted keys, no whitespace: the same save always gives the same bytes.</summary>
        static string Canonical(JToken t) => Sort(t).ToString(Formatting.None);

        static JToken Sort(JToken t)
        {
            if (t is JObject o) return new JObject(o.Properties().OrderBy(p => p.Name, StringComparer.Ordinal).Select(p => new JProperty(p.Name, Sort(p.Value))));
            if (t is JArray a) return new JArray(a.Select(Sort));
            return t.DeepClone();
        }

        static LoadResult Fail(string why) => new LoadResult { Ok = false, Reason = why };
    }
}
