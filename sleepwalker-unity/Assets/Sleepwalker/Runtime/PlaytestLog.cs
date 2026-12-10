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
        PlaytestRows rows; string path; int written; Vector3 startPos; bool moved;
        static PlaytestLog current;

        /// <summary>For events the director's cues don't carry (cards, prompts, journal, settings): ch12 §8.3.</summary>
        public static void Note(string ev, string cause = "", int steps = 0, string end = "")
        {
            if (current == null || current.rows == null || !NightDirector.I) return;
            current.rows.Add(NightDirector.I.T, ev, cause, steps, end); current.Flush();
        }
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
            var dir = Folder ?? (Progress.SaveDirArg is { } sd ? Path.Combine(sd, "playtests") : Path.Combine(Application.persistentDataPath, "playtests"));
            try { Directory.CreateDirectory(dir); } catch (Exception) { enabled = false; return; }
            path = Path.Combine(dir, $"night-{id}.csv");
            rows.Add(d.T, "start");
            d.Cued += OnCue; current = this;
            if (d.player) startPos = d.player.transform.position;
            Flush();
        }

        void OnDestroy() { if (NightDirector.I) NightDirector.I.Cued -= OnCue; Flush(); if (current == this) current = null; }

        void OnApplicationQuit() { if (rows != null) { rows.Add(NightDirector.I ? NightDirector.I.T : 0, "quit"); Flush(); } }

        readonly FrameStats frames = new();

        void Update()
        {
            var d = NightDirector.I;
            if (d && d.Phase == Phase.Night) frames.Add(Time.unscaledDeltaTime); // how smoothly this PC ran the hour
            // t_first_move: the first time the player has walked a metre from where control began
            if (moved || rows == null || !d || d.Phase != Phase.Night || !d.player) return;
            if ((d.player.transform.position - startPos).sqrMagnitude > 1f) { moved = true; rows.Add(d.T, "t_first_move"); Flush(); }
        }

        /// <summary>One row per hour: average frames a second and the worst frame in milliseconds.</summary>
        void Perf(float t)
        {
            if (frames.Count == 0) return;
            rows.Add(t, "perf", $"{frames.AverageFps:0} fps", frames.WorstMs, $"{frames.SlowFrames} slow");
            frames.Reset();
        }

        void OnCue(Cue c)
        {
            var d = NightDirector.I; float t = d.T;
            switch (c)
            {
                case Cue.Begin: rows.Add(t, "t_control"); if (d.player) startPos = d.player.transform.position; break;
                case Cue.Telegraph: rows.First(t, "windup"); break;
                case Cue.Hurt: rows.First(t, "hit"); break;
                case Cue.Parry: rows.First(t, "parry"); rows.Add(t, "parry", "success"); break;
                case Cue.Guide: rows.First(t, "steer"); rows.Add(t, "steer", "", 1, $"{d.House.Body.X}:{d.House.Body.Y}"); break;
                case Cue.Dash: rows.Add(t, "dash"); break;
                case Cue.DriftWarn: rows.Add(t, "drift_warned", d.DriftNext is { } w ? $"{w.X}:{w.Y}" : ""); break;
                case Cue.StirPip: rows.Add(t, "stir_pip", "", d.Stir.Set); break;
                case Cue.NearHazard: rows.Add(t, "hazard_near_miss", d.Nearest is { } n ? n.hazard.ToString() : ""); break;
                case Cue.Chime: rows.Add(t, "hour_end", "", d.Hour); Perf(t); break;
                case Cue.Push:
                    rows.First(t, "push");
                    if (d.History.Count > 0)
                    {
                        var p = d.History[^1];
                        string end = p.Hazard != Hazard.None ? p.Hazard.ToString() : d.House.Prep.Rugs.Contains(p.To) ? "rug" : $"{p.To.X}:{p.To.Y}";
                        rows.Add(t, "push", $"{p.Who} {p.Side}{(p.Heavy ? " heavy" : "")}{(p.OnScreen ? "" : " offscreen")}", p.Steps, end);
                    }
                    break;
                case Cue.Drift: rows.Add(t, "push", "drift", 1, $"{d.House.Body.X}:{d.House.Body.Y}"); break;
                case Cue.Dawn: rows.Add(t, "outcome", "dawn"); Perf(t); break;
                case Cue.Lost: rows.Add(t, "outcome", d.House.Outcome.ToString(), 0, d.House.HitHazard.ToString()); Perf(t); break;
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
