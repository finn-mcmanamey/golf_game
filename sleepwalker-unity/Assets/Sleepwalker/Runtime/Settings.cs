// The player's own settings, kept between sessions. Changed on the pause card.
using UnityEngine;

namespace Sleepwalker
{
    public static class Settings
    {
        /// <summary>Mouse sensitivity as a multiplier of the default (0.25 to 3).</summary>
        public static float Sensitivity
        {
            get => PlayerPrefs.GetFloat("sensitivity", 1f);
            set { PlayerPrefs.SetFloat("sensitivity", Mathf.Clamp(value, 0.25f, 3f)); PlayerPrefs.Save(); }
        }

        /// <summary>Master volume, 0 to 1.</summary>
        public static float Volume
        {
            get => PlayerPrefs.GetFloat("volume", 0.8f);
            set { PlayerPrefs.SetFloat("volume", Mathf.Clamp01(value)); AudioListener.volume = Volume; PlayerPrefs.Save(); }
        }

        public static bool InvertY
        {
            get => PlayerPrefs.GetInt("invertY", 0) == 1;
            set { PlayerPrefs.SetInt("invertY", value ? 1 : 0); PlayerPrefs.Save(); }
        }

        [RuntimeInitializeOnLoadMethod]
        static void Apply() => AudioListener.volume = Volume;
    }
}
