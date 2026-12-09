// What the player has achieved, kept between sessions: the night they're on and the most nights they've survived.
using UnityEngine;

namespace Sleepwalker
{
    public static class Progress
    {
        /// <summary>Screenshot runs (-shot) must never change a real player's progress.</summary>
        static readonly bool Frozen = System.Array.IndexOf(System.Environment.GetCommandLineArgs(), "-shot") >= 0;

        /// <summary>The night to play next. Surviving to dawn moves it on; losing replays it.</summary>
        public static int CurrentNight
        {
            get => Mathf.Max(1, PlayerPrefs.GetInt("night", 1));
            set { if (Frozen) return; PlayerPrefs.SetInt("night", Mathf.Max(1, value)); PlayerPrefs.Save(); }
        }

        /// <summary>The highest night ever survived to dawn (0 = none yet).</summary>
        public static int BestNight => PlayerPrefs.GetInt("best", 0);

        /// <summary>Records surviving a night. Returns true if it beats the old best.</summary>
        public static bool RecordDawn(int night)
        {
            if (night <= BestNight) return false;
            if (Frozen) return true;
            PlayerPrefs.SetInt("best", night); PlayerPrefs.Save();
            return true;
        }
    }
}
