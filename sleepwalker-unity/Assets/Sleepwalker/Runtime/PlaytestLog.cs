// Playtest probe (pack T12; 10b P010): one CSV per session in persistentDataPath/playtests, so a playtest can be
// read afterwards without watching over someone's shoulder. Times of the first telegraph, hit, parry and Steer,
// every push (cause, steps, where it ended) and the outcome. Nothing leaves the machine.
using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using UnityEngine;

namespace Sleepwalker
{
    /// <summary>The rows and their text. Plain C# so the format is tested.</summary>
    public class PlaytestRows
    {
        public const string Header = "session,build,seed,night,t,event,cause,steps,end";
        readonly string session, build; readonly int seed, night;
        readonly HashSet<string> firsts = new();
        public readonly List<string> Lines = new() { Header };

        public PlaytestRows(string session, string build, int seed, int night) { this.session = session; this.build = build; this.seed = seed; this.night = night; }

        public void Add(float t, string ev, string cause = "", int steps = 0, string end = "") =>
            Lines.Add(string.Join(",", Csv(session), Csv(build), seed, night, t.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture), Csv(ev), Csv(cause), steps, Csv(end)));

        /// <summary>Logs an event only the first time it happens this session ("first_hit").</summary>
        public void First(float t, string ev) { if (firsts.Add(ev)) Add(t, "first_" + ev); }

        static string Csv(string s) => s.IndexOfAny(new[] { ',', '"', '\n' }) >= 0 ? "\"" + s.Replace("\"", "\"\"") + "\"" : s;
    }

    public class PlaytestLog : MonoBehaviour
    {
        PlaytestRows rows; string path; int written;
        /// <summary>Where logs go. Tests point it at a temp folder so the real playtest folder stays clean.</summary>
        public static string Folder;
        /// <summary>The file this session writes (tests read it back).</summary>
        public string FilePath => path;

        void Start()
        {
            var d = NightDirector.I;
            if (!d || Array.IndexOf(Environment.GetCommandLineArgs(), "-shot") >= 0) { enabled = false; return; } // screenshot runs leave no logs
            string id = DateTime.Now.ToString("yyyyMMdd-HHmmss");
            rows = new PlaytestRows(id, Application.version, d.seed, NightDirector.NightNumber);
            var dir = Folder ?? Path.Combine(Application.persistentDataPath, "playtests");
            try { Directory.CreateDirectory(dir); } catch (Exception) { enabled = false; return; }
            path = Path.Combine(dir, $"night-{id}.csv");
            rows.Add(d.T, "start");
            d.Cued += OnCue;
            Flush();
        }

        void OnDestroy() { if (NightDirector.I) NightDirector.I.Cued -= OnCue; Flush(); }

        void OnCue(Cue c)
        {
            var d = NightDirector.I; float t = d.T;
            switch (c)
            {
                case Cue.Telegraph: rows.First(t, "telegraph"); break;
                case Cue.Hurt: rows.First(t, "hit"); break;
                case Cue.Parry: rows.First(t, "parry"); break;
                case Cue.Guide: rows.First(t, "steer"); break;
                case Cue.Chime: rows.Add(t, "chime"); break;
                case Cue.Push:
                    rows.First(t, "push");
                    if (d.History.Count > 0)
                    {
                        var p = d.History[^1];
                        string end = p.Hazard != Hazard.None ? p.Hazard.ToString() : d.House.Prep.Rugs.Contains(p.To) ? "rug" : $"{p.To.X}:{p.To.Y}";
                        rows.Add(t, "push", $"{p.Who} {p.Side}", p.Steps, end);
                    }
                    break;
                case Cue.Drift: rows.Add(t, "push", "drift", 1, $"{d.House.Body.X}:{d.House.Body.Y}"); break;
                case Cue.Dawn: rows.Add(t, "outcome", "dawn"); break;
                case Cue.Lost: rows.Add(t, "outcome", d.House.Outcome.ToString(), 0, d.House.HitHazard.ToString()); break;
                default: return;
            }
            Flush();
        }

        void Flush()
        {
            if (rows == null || path == null || written == rows.Lines.Count) return;
            try
            {
                var sb = new StringBuilder();
                for (int i = written; i < rows.Lines.Count; i++) sb.Append(rows.Lines[i]).Append('\n');
                File.AppendAllText(path, sb.ToString());
                written = rows.Lines.Count;
            }
            catch (Exception) { } // a full disk must never stop the night
        }
    }
}
