// Decides when a rule card appears (pack T07/T15, ch12 beats B6-B12). Pure logic, so its order can be tested
// without a scene: each rule shows once per save, at the moment it matters, never two cards at once.
//   B6  first landed hit                 -> Rule 1
//   B7  next wind-up                     -> a side note (no slow-down); the hit after it -> Rule 2
//   B9  hour 2: a red forecast turned safe by the player -> Rule 3
//   B10 first parry                      -> Rule 4
//   B11 first full diamond               -> the Steer note (not a card)
//   B12 hour 3: the current Stir pip reaches 30 -> Rule 5
using System;

namespace Sleepwalker
{
    public enum TeachEvent { Hit, Telegraph, Dodge, TurnedSafe, Parry, LucidityFull, StirRising }

    public sealed class Teaching
    {
        /// <summary>Not a card: B7's "Red is where she gets hurt" note during a live attack.</summary>
        public const int DangerNote = -2;
        /// <summary>Not a card: B11's Steer note beside the diamonds.</summary>
        public const int SteerNote = 6;
        public const int StirTeachAt = 30; // ch12 §5.12 STIR_TEACH_AT

        readonly Func<int, bool> seen;
        readonly Action<int> see, unsee;
        bool dangerNoted;

        /// <summary>The rule card on screen (or waiting to show) now, or 0.</summary>
        public int Showing { get; private set; }

        public Teaching(Func<int, bool> seen, Action<int> see, Action<int> unsee = null) { this.seen = seen; this.see = see; this.unsee = unsee; }

        /// <summary>Feeds one moment of play; returns the rule card to show, a note code, or 0.</summary>
        /// <param name="hour">The dream hour, from 0.</param>
        public int On(TeachEvent e, int hour)
        {
            if (Showing != 0) return 0; // one card at a time; the moment will come again
            switch (e)
            {
                case TeachEvent.Telegraph when seen(1) && !seen(2) && !dangerNoted:
                    dangerNoted = true;
                    return DangerNote;
                case TeachEvent.LucidityFull when seen(1) && !seen(SteerNote):
                    see(SteerNote);
                    return SteerNote;
            }
            int rule = e switch
            {
                TeachEvent.Hit => !seen(1) ? 1 : dangerNoted ? 2 : 0,
                TeachEvent.TurnedSafe when hour >= 1 => 3,
                TeachEvent.Parry => 4,
                TeachEvent.StirRising when hour >= 2 => 5,
                _ => 0,
            };
            if (rule == 0 || seen(rule)) return 0;
            if (rule is > 1 and <= 4 && !seen(rule - 1)) return 0; // 1-4 are taught in order
            if (rule == 5 && !seen(1)) return 0;
            see(rule);
            Showing = rule;
            return rule;
        }

        /// <summary>The chime card teaches Rule 1 itself if hour 1 passed without a hit (B8).</summary>
        public bool TeachAtChime() { if (seen(1)) return false; see(1); return true; }

        public void Close() => Showing = 0;

        /// <summary>The night ended before the waiting card could open: un-mark it, so it's taught next time.</summary>
        /// <param name="rule">The card still waiting (it may have been carried over a chime, which clears Showing).</param>
        public void Withdraw(int rule = 0) { int r = rule != 0 ? rule : Showing; if (r > 0) unsee?.Invoke(r); Showing = 0; }
    }
}
