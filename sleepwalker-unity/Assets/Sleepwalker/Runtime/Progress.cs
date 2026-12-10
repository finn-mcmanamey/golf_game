// What the player has achieved, kept between sessions: the night they're on and the most nights they've survived.
// Stored in a versioned save file with atomic writes (Saves/SaveStore.cs, pack P009); older PlayerPrefs progress
// (save v1) is carried over the first time.
using System;
using Sleepwalker.Saves;
using UnityEngine;

namespace Sleepwalker
{
    public static class Progress
    {
        /// <summary>Screenshot runs (-shot) must never change a real player's progress.</summary>
        /// <remarks>PlayMode tests set it too, so a test run never marks a rule as seen in the real save.</remarks>
        public static bool Frozen { get; set; } = Array.IndexOf(Environment.GetCommandLineArgs(), "-shot") >= 0;

        static SaveData data;
        /// <summary>Set if loading had to fall back or refuse; the title card can show it.</summary>
        public static string Note { get; private set; }
        static bool refused;

        // -saveDir lets several copies of the game run side by side (agent playtests) without sharing one save
        static string Folder => SaveDirArg ?? System.IO.Path.Combine(Application.persistentDataPath, "saves");
        public static string SaveDirArg
        {
            get { var a = Environment.GetCommandLineArgs(); int i = Array.IndexOf(a, "-saveDir"); return i >= 0 && i + 1 < a.Length ? a[i + 1] : null; }
        }

        static SaveData Data
        {
            get
            {
                if (data != null) return data;
                try { data = SaveStore.Load(Folder, out var note); Note = note; }
                catch (SaveRefused e) { Note = e.Message; refused = true; data = new SaveData(); }
                if (!refused && !System.IO.File.Exists(SaveStore.FileIn(Folder)) && PlayerPrefs.HasKey("night"))
                {
                    // save v1 lived in PlayerPrefs: bring it across once
                    data.Night = Mathf.Max(1, PlayerPrefs.GetInt("night", 1));
                    data.Best = PlayerPrefs.GetInt("best", 0);
                    data.Dawns = data.Best;
                    Write();
                }
                return data;
            }
        }

        static void Write()
        {
            if (Frozen || refused) return; // never overwrite a newer game's save
            data.LastPlayed = DateTime.UtcNow.ToString("yyyy-MM-dd");
            try { SaveStore.Save(Folder, data, Application.version); }
            catch (Exception e) { Debug.LogWarning("Couldn't save progress: " + e.Message); }
        }

        /// <summary>The night to play next. Surviving to dawn moves it on; losing replays it.</summary>
        public static int CurrentNight
        {
            get => Mathf.Max(1, Data.Night);
            set { Data.Night = Mathf.Max(1, value); Write(); }
        }

        /// <summary>The highest night ever survived to dawn (0 = none yet).</summary>
        public static int BestNight => Data.Best;

        /// <summary>Records surviving a night. Returns true if it beats the old best.</summary>
        public static bool RecordDawn(int night)
        {
            Data.Dawns++;
            bool best = night > Data.Best;
            if (best) Data.Best = night;
            Write();
            return best;
        }

        public static void RecordLoss() { Data.Losses++; Write(); }

        /// <summary>Two short lines for the title menu: how the last night ended, and what to try.</summary>
        public static string LastTime
        {
            get => Data.LastTime;
            set { Data.LastTime = value ?? ""; Write(); }
        }

        /// <summary>The checkpoint at the last chime of the current night, if any (Continue resumes there).</summary>
        public static HourCheckpoint? Hour => HourCheckpoint.Decode(Data.Hour) is { } c && c.Night == CurrentNight ? c : null;
        public static void SaveHour(HourCheckpoint c) { Data.Hour = c.Encode(); Write(); }
        public static void ClearHour() { if (Data.Hour.Length == 0) return; Data.Hour = ""; Write(); }

        /// <summary>Has this save been played at all? The title menu then says Continue instead of Begin.</summary>
        public static bool Returning => Data.Night > 1 || Data.Dawns + Data.Losses > 0 || Data.Rules.Length > 0;

        /// <summary>The title menu's New game: back to night 1 with no rules seen. The best night is kept.</summary>
        public static void NewGame() { Data.Night = 1; Data.Rules = ""; Data.LastTime = ""; Data.Hour = ""; Data.Dawns = 0; Data.Losses = 0; Write(); }

        /// <summary>Rule cards this save has already seen (pack T07), so each is taught once and kept in the journal.</summary>
        public static bool HasSeenRule(int n) => Array.IndexOf(Data.Rules.Split(','), n.ToString()) >= 0;
        /// <summary>Un-marks a rule whose card never got the chance to open.</summary>
        public static void ForgetRule(int n)
        {
            if (!HasSeenRule(n)) return;
            Data.Rules = string.Join(",", Array.FindAll(Data.Rules.Split(','), r => r != n.ToString()));
            Write();
        }
        public static void SeeRule(int n)
        {
            if (HasSeenRule(n)) return;
            Data.Rules = Data.Rules.Length == 0 ? n.ToString() : Data.Rules + "," + n;
            Write();
        }
    }
}
