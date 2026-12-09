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
            set { PlayerPrefs.SetFloat("sensitivity", Mathf.Clamp(value, 0.25f, 3f)); PlayerPrefs.Save(); Changed(); }
        }

        /// <summary>Master volume, 0 to 1.</summary>
        public static float Volume
        {
            get => PlayerPrefs.GetFloat("volume", 0.8f);
            set { PlayerPrefs.SetFloat("volume", Mathf.Clamp01(value)); AudioListener.volume = Volume; PlayerPrefs.Save(); Changed(); }
        }

        public static bool InvertY
        {
            get => PlayerPrefs.GetInt("invertY", 0) == 1;
            set { PlayerPrefs.SetInt("invertY", value ? 1 : 0); PlayerPrefs.Save(); Changed(); }
        }

        /// <summary>Horizontal field of view in degrees, 70 to 110 (pack ch02 / P007: default 90).</summary>
        public static float Fov
        {
            get => PlayerPrefs.GetFloat("fov", 90f);
            set { PlayerPrefs.SetFloat("fov", Mathf.Clamp(value, 70f, 110f)); PlayerPrefs.Save(); Changed(); }
        }

        /// <summary>How much the camera lurches, kicks and pulses, 0 to 1 (pack default 60 %; 0 removes every kick).</summary>
        public static float Shake
        {
            get => PlayerPrefs.GetFloat("shake", 0.6f);
            set { PlayerPrefs.SetFloat("shake", Mathf.Clamp01(value)); PlayerPrefs.Save(); Changed(); }
        }

        /// <summary>Walking head-bob, 0 to 1. Ch12 §5.8 / T03 (v1.3): default 50 %, replacing P007's off-by-default switch.</summary>
        public static float HeadBob
        {
            get => PlayerPrefs.GetFloat("headBobAmount", 0.5f);
            set { PlayerPrefs.SetFloat("headBobAmount", Mathf.Clamp01(value)); PlayerPrefs.Save(); Changed(); }
        }

        /// <summary>Gamepad look sensitivity, separate from the mouse (ch12 §5.8), 0.25 to 3.</summary>
        public static float PadSensitivity
        {
            get => PlayerPrefs.GetFloat("padSensitivity", 1f);
            set { PlayerPrefs.SetFloat("padSensitivity", Mathf.Clamp(value, 0.25f, 3f)); PlayerPrefs.Save(); Changed(); }
        }

        /// <summary>Caption and prompt text size: 0 S, 1 M (default), 2 L, 3 XL (ch12 §5.8 Text row).</summary>
        public static int TextSize
        {
            get => Mathf.Clamp(PlayerPrefs.GetInt("textSize", 1), 0, 3);
            set { PlayerPrefs.SetInt("textSize", Mathf.Clamp(value, 0, 3)); PlayerPrefs.Save(); Changed(); }
        }
        public static readonly string[] TextSizes = { "S", "M", "L", "XL" };

        /// <summary>Tutorial prompts: full, reduced (only re-shows on evidence) or off (ch12 §5.3).</summary>
        public static PromptMode Prompts
        {
            get => (PromptMode)Mathf.Clamp(PlayerPrefs.GetInt("sw.prompts", 0), 0, 2); // a stray stored value never breaks the menu
            set { PlayerPrefs.SetInt("sw.prompts", (int)value); PlayerPrefs.Save(); Changed(); }
        }

        static void Changed([System.Runtime.CompilerServices.CallerMemberName] string name = "") => PlaytestLog.Note("setting_changed", name);

        [RuntimeInitializeOnLoadMethod]
        static void Apply() => AudioListener.volume = Volume;
    }
}
