// A night's teaching script as data (pack T04; ch12 first-30-minutes flow, ch04 §5.1 night 1 "Teach").
// Night 1 is three dream hours of 90 s (decision B; it was 3 minutes). Each hour opens with 20 quiet seconds, then the Unsent come one at a
// time (two alive in hour 2, three in hour 3), but only ever one winds up at once, and the first three wind-ups
// are 30% slower so a new player can read them. No drift, and the Wardrobe only creaks: it never attacks.
// Nights after the first still use NightPlan until the Home 1 director (N14) replaces both.
using System;

namespace Sleepwalker
{
    public sealed class NightScript
    {
        public int Hours { get; private set; }
        public int HourTicks { get; private set; }
        public int QuietTicks { get; private set; }
        public bool Drift { get; private set; }
        public bool WardrobeAttacks { get; private set; }
        /// <summary>How many Unsent may be alive in each hour, after the quiet.</summary>
        public int[] AlivePerHour { get; private set; }
        /// <summary>How many may wind up or dive at the same moment.</summary>
        public int MaxAttacking { get; private set; }
        public int SlowWindups { get; private set; }
        /// <summary>The first <see cref="SlowWindups"/> wind-ups last this percentage of normal (ch02 §6.4 FIRST_SEEN_MULT).</summary>
        public int SlowPercent { get; private set; }
        /// <summary>Ticks between one Unsent leaving (killed) and the next arriving.</summary>
        public int RespawnGapTicks { get; private set; }

        public int TotalTicks => Hours * HourTicks;

        public static NightScript Teaching => new()
        {
            Hours = 3, HourTicks = Clock.Ticks(90), QuietTicks = Clock.Ticks(20), // decision B (10 Dec): 4.5 minutes, was 9
            Drift = false, WardrobeAttacks = false,
            AlivePerHour = new[] { 1, 2, 3 }, MaxAttacking = 1,
            SlowWindups = 3, SlowPercent = 130, RespawnGapTicks = Clock.Ticks(4),
        };

        /// <summary>The script for a night, or null when the night runs on the older wave plan.</summary>
        public static NightScript For(int night) => night <= 1 ? Teaching : null;

        /// <summary>Which dream hour a tick falls in, from 0.</summary>
        public int Hour(int tick) => Math.Min(Hours - 1, Math.Max(0, tick) / HourTicks);
        public int TickInHour(int tick) => tick - Hour(tick) * HourTicks;
        public bool IsQuiet(int tick) => TickInHour(tick) < QuietTicks;
        /// <summary>True on the tick an hour ends (not the last: that is dawn).</summary>
        public bool IsChime(int tick) => tick > 0 && tick < TotalTicks && tick % HourTicks == 0;
        public int WantedAlive(int tick) => IsQuiet(tick) ? 0 : AlivePerHour[Hour(tick)];
        /// <summary>Wind-up length in percent for the n-th wind-up of the night (0-based).</summary>
        public int WindupPercent(int windupsSoFar) => windupsSoFar < SlowWindups ? SlowPercent : 100;
    }
}
