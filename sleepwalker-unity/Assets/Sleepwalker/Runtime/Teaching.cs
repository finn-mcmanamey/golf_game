// Decides when a rule card appears (pack T07, ch12 beats B6-B11). Pure logic, so its order can be tested without
// a scene: each rule shows once per save, at the moment it matters, in order, and never two cards at once.
using System;

namespace Sleepwalker
{
    public enum TeachEvent { Hit, Telegraph, Dodge, Parry, LucidityFull }

    public sealed class Teaching
    {
        readonly Func<int, bool> seen;
        readonly Action<int> see;

        /// <summary>The rule card on screen now, or 0.</summary>
        public int Showing { get; private set; }

        public Teaching(Func<int, bool> seen, Action<int> see) { this.seen = seen; this.see = see; }

        /// <summary>Feeds one moment of play; returns the rule to show now, or 0.</summary>
        /// <param name="hour">The dream hour, from 0.</param>
        public int On(TeachEvent e, int hour)
        {
            if (Showing != 0) return 0; // one card at a time; the moment will come again
            int rule = e switch
            {
                TeachEvent.Hit => 1,                       // B6: a hit moves her
                TeachEvent.Telegraph => 2,                 // B7: the next wind-up after that, red and gold
                TeachEvent.Dodge when hour >= 1 => 3,      // B9: hour 2, dodge to aim
                TeachEvent.Parry => 4,                     // B10: the first parry
                TeachEvent.LucidityFull => 5,              // B11: Steer, the reward
                _ => 0,
            };
            if (rule == 0 || seen(rule)) return 0;
            if (rule > 1 && rule <= RuleBook.Taught && !seen(rule - 1)) return 0; // taught in order
            if (rule == 5 && !seen(1)) return 0;
            see(rule);
            Showing = rule;
            return rule;
        }

        public void Close() => Showing = 0;
    }
}
