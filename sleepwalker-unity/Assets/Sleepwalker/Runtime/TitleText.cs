// The title menu's words (pack T16, ch12 §5.7): Begin on a first launch, Continue with the save's place and what
// comes next when returning, and the comfort line. Pure strings, so the wording is tested headless.
namespace Sleepwalker
{
    public static class TitleText
    {
        /// <summary>"Begin" on a first launch, "Continue" once there is anything to continue.</summary>
        public static string MainButton(bool returning) => returning ? "Continue" : "Begin";

        /// <summary>Where the save is. A night always starts at hour 1 after the game is closed.</summary>
        public static string Place(int night, bool scripted, int hour = 1) =>
            scripted ? $"Wren · Night {night} · Hour {hour} of 3" : $"Wren · Night {night}";

        /// <summary>What comes next: the first rule not yet seen, in teaching order; otherwise the next home.</summary>
        public static string Next(System.Func<int, bool> seen)
        {
            if (!seen(1)) return "next: the first push";
            if (!seen(3)) return "next: hitting them first";
            if (!seen(4)) return "next: the white flash";
            if (!seen(5)) return "next: the Stir eye";
            return "next: a longer night";
        }

        /// <summary>ch12 §5.7's "Last time": at most two lines, how the night ended and the one thing to try.</summary>
        public static string LastTime(int night, int hour, string headline, string next)
        {
            string when = hour > 0 ? $"Night {night}, hour {hour}" : $"Night {night}";
            return $"{when}: {headline}\n{next}"; // {Act} names stay, filled with the device in use when shown
        }

        /// <summary>ch12 §5.7's bottom line: the comfort settings as they are now.</summary>
        public static string Comfort(PromptMode prompts, float shake, float headBob, float fov) =>
            $"Prompts {prompts} · Shake {UnityEngine.Mathf.RoundToInt(shake * 100)}% · Head bob {UnityEngine.Mathf.RoundToInt(headBob * 100)}% · FOV {UnityEngine.Mathf.RoundToInt(fov)}°   ·   change any of these at any time";
    }
}
